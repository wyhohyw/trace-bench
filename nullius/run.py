"""Run Trace Challenge 100 with the pinned Nullius runtime on Linux or WSL."""
import argparse
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
PIN = "5abe412bc1778a22e2295f50661ee09fb29920c9"
BENCH = "trace-challenge100"
AGENTS = {"codex": "codex@2.12.1", "claude-code": "claude-code@2.1.333",
          "digitalmate": "digitalmate-main@main", "dsh": "dsh@0.2.2-rc.5"}


# These Nullius outcomes end the agent's attempt. The original verifier can
# grade its retained work, including zero when the agent delivered nothing.
AGENT_INTERRUPTION_TYPES = {
    "AgentTimeoutError", "NonZeroAgentExitCodeError",
    "ContextWindowExceededError", "AgentSafetyRefusalError",
}


def replay_retained(trial_dir, unit):
    """Grade turns acknowledged by the next benchmark prompt after a client exit."""
    path = trial_dir / "agent/trajectory.json"
    if not path.is_file():
        return None
    steps = json.loads(path.read_text(encoding="utf-8"))["steps"]
    turns = []
    answer = None
    for step in steps:
        message = step.get("message")
        if step.get("source") == "user":
            if answer is not None:
                turns.append({"answer": answer, "nextPrompt": message})
            answer = ""
        elif step.get("source") == "agent" and answer is not None and isinstance(message, str):
            if message and not step.get("tool_calls"):
                answer = message
    if not any(turn["answer"] for turn in turns):
        return None

    # The original workspace path seeds the verifier's receipt IDs.
    request = {"op": "score_retained", "unit": unit, "dir": str(trial_dir.resolve() / "workspace"),
               "turns": turns}
    run = subprocess.run(["node", str(ROOT / "nullius/driver.mjs")],
                         input=json.dumps(request) + "\n", capture_output=True,
                         encoding="utf-8", check=True)
    result = json.loads(run.stdout)
    if "error" in result:
        raise ValueError(result["error"])
    return result


def gateway_failure(trial_dir, exception):
    """Identify a terminal gateway failure, including one wrapped by the client."""
    kind = exception.get("exception_type")
    if kind == "AgentAuthenticationError":
        return {"reason": "gateway_authentication", "retryable": False}
    if kind == "ModelNotFoundError":
        return {"reason": "model_not_found", "retryable": False}
    calls = trial_dir / "agent/calls.jsonl"
    last = {}
    if calls.is_file():
        last_line = ""
        with calls.open(encoding="utf-8") as stream:
            for line in stream:
                if line.strip():
                    last_line = line
        if last_line:
            try:
                last = json.loads(last_line)
            except json.JSONDecodeError:
                pass  # The explicit Nullius exception still applies to a truncated log.
    status = last.get("status")
    if status in (401, 403):
        return {"reason": "gateway_authentication", "retryable": False}
    if status == 404:
        model_error = last.get("error_code") == "model_not_found" or "model" in str(last.get("error", "")).lower()
        reason = "model_not_found" if model_error else "gateway_endpoint_not_found"
        return {"reason": reason, "retryable": False}
    if kind == "ApiUsageLimitError" or (status == 429 and last.get("error_code") == "insufficient_quota"):
        return {"reason": "quota_exhausted", "retryable": False}
    if kind == "RateLimitError" or status == 429:
        reason = "rate_limit"
    elif kind in ("NetworkConnectionError", "ServiceUnavailableError") or status in (500, 502, 503, 504):
        reason = "gateway_unavailable"
    else:
        return None
    failure = {"reason": reason, "retryable": exception.get("retryable") is not False}
    ended, delay = last.get("t1"), last.get("retry_after")
    if isinstance(ended, (float, int)) and isinstance(delay, (float, int)) and delay > 0:
        failure["retry_after_until"] = ended + delay
    return failure


def summarize(job, units, *, expected_retries=()):
    # If a rerun ends before producing its replacement receipt, the original
    # external fault is still unresolved.
    pending = {unit: {"reason": "missing_retry_receipt", "retryable": False} for unit in expected_retries}
    received = set()
    rewards = {}
    replayed = {}
    replay_errors = {}
    pending_review = {}
    for path in job.glob("*__u*/result.json"):
        trial = json.loads(path.read_text(encoding="utf-8"))
        unit = trial.get("standard", {}).get("unit")
        result = trial.get("verifier_result") or {}
        score = (result.get("rewards") or {}).get("score")
        if unit not in units:
            continue
        received.add(unit)
        exception = trial.get("exception_info") or {}
        if not exception and type(score) in (float, int) and 0 <= score <= 1:
            pending.pop(unit, None)
            rewards[unit] = score
            continue
        failure = gateway_failure(path.parent, exception)
        if failure:
            pending[unit] = failure
            continue
        kind = exception.get("exception_type")
        if kind not in AGENT_INTERRUPTION_TYPES:
            pending_review[unit] = kind or "missing_valid_verdict"
            if unit in pending:
                pending[unit] = {"reason": "unverified_retry", "retryable": False}
            continue
        try:
            retained = replay_retained(path.parent, unit)
        except (OSError, ValueError, KeyError, subprocess.SubprocessError) as exc:
            replay_errors[unit] = str(exc)
            if unit in pending:
                pending[unit] = {"reason": "unverifiable_retry", "retryable": False}
            continue
        pending.pop(unit, None)
        if retained:
            replayed[unit] = retained
    missing = [unit for unit in units if unit not in received]
    total = sum(rewards.values()) + sum(r["score"] for r in replayed.values())
    return {"planned": len(units), "scored": len(rewards),
            "unscored": [unit for unit in units if unit not in rewards],
            "replayed": replayed, "replay_errors": replay_errors,
            "pending_external": pending, "pending_review": pending_review, "missing_trials": missing,
            "mean": None if pending or pending_review or replay_errors or missing else total / len(units)}


def retry_gateway_units(cli, env, job, units, first, first_exit):
    pending = first["pending_external"]
    retryable = {unit for unit, issue in pending.items() if issue["retryable"]}
    if not retryable or first_exit not in (0, 3):
        return {"exit_code": first_exit, **first}

    # A refusing gateway may halt the job before some planned units start.
    # Nullius treats those as first attempts when included in the same rerun.
    selected = retryable.union(first["missing_trials"])
    retry_units = [unit for unit in units if unit in selected]
    unit_file = job.parent / f"{job.name}-gateway-retry.txt"
    unit_file.write_text("\n".join(retry_units) + "\n", encoding="utf-8")
    retry_at = max(pending[unit].get("retry_after_until", 0) for unit in retryable)
    delay = retry_at - time.time()
    print(f"Running {len(retry_units)} pending unit(s) for {job.name} after gateway failure", flush=True)
    if delay > 0:
        time.sleep(delay)
    # Nullius reuses the job configuration, archives prior attempts in
    # retried/, and installs the selected receipt at the original trial path.
    code = subprocess.call([*cli, "rerun", str(job), "--units", str(unit_file),
                            "--reason", "terminal gateway failure", "--retries", "0", "-j", "1"], env=env)
    return {"exit_code": code, "first_exit_code": first_exit, "gateway_retry": pending,
            "retry_units": retry_units, **summarize(job, units, expected_retries=pending)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("participant", choices=[*AGENTS, "all", "fit", "oracle"])
    scope = parser.add_mutually_exclusive_group()
    scope.add_argument("--task", default="travel", help="one task ID (default: travel)")
    scope.add_argument("--all-tasks", action="store_true", help="run the frozen 100 tasks")
    parser.add_argument("--model")
    parser.add_argument("--provider")
    parser.add_argument("--jobs", type=Path, default=Path.home() / "nullius-jobs")
    args = parser.parse_args()
    live = args.participant not in ("fit", "oracle")
    if live and not (args.model and args.provider):
        parser.error("live runs require both --model and --provider")
    if not live and (args.model or args.provider):
        parser.error("fit and oracle do not use a model or provider")

    src = Path(os.environ.get("TRACE_NULLIUS_SRC", "")).expanduser().resolve()
    if not (src / "app/nullius").is_dir() or subprocess.check_output(
            ["git", "-C", src, "rev-parse", "HEAD"], text=True).strip() != PIN:
        parser.error(f"set TRACE_NULLIUS_SRC to the ThinkFlowLab/nullius checkout at {PIN}")
    sys.path.insert(0, str(src / "app"))
    from nullius.paths import catalogue_dir

    agent_dirs = {"digitalmate": Path(catalogue_dir()) / "agents/digitalmate-main",
                  "dsh": ROOT / "nullius/agents/dsh"}
    participants = list(AGENTS) if args.participant == "all" else [args.participant]
    for name in participants:
        if name in agent_dirs and not (agent_dirs[name] / "agent.json").is_file():
            parser.error(f"{name} definition missing at {agent_dirs[name]}; set NULLIUS_CATALOGUE")
    manifest = json.loads((ROOT / "tasks/manifest.json").read_text(encoding="utf-8"))
    units = [Path(folder).name for folder in manifest]
    if not args.all_tasks:
        if args.task not in units:
            parser.error(f"unknown task: {args.task}")
        units = [args.task]

    args.jobs = args.jobs.expanduser().resolve()
    args.jobs.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    run = Path(tempfile.mkdtemp(dir=args.jobs, prefix=f"trace-{stamp}-"))
    catalogue = run / "catalogue"
    (catalogue / "benchmarks").mkdir(parents=True)
    (catalogue / "benchmarks" / BENCH).symlink_to(ROOT / "nullius", target_is_directory=True)
    (catalogue / "agents").mkdir()
    for path in agent_dirs.values():
        if (path / "agent.json").is_file():
            (catalogue / "agents" / path.name).symlink_to(path.resolve(), target_is_directory=True)
    env = dict(os.environ, PYTHONPATH=str(src / "app"), NULLIUS_CATALOGUE=str(catalogue))
    cli = [sys.executable, "-m", "nullius", "standard"]
    print(f"Run directory: {run}", flush=True)
    if args.participant == "fit":
        return subprocess.call([*cli, "fit", BENCH], env=env)

    common = ["--dataset", "frozen", "--jobs", str(run), "-j", "1"]
    unit_file = run / "units.txt"
    unit_file.write_text("\n".join(units) + "\n", encoding="utf-8")
    common += ["--units", str(unit_file)]
    if live:
        common += ["--backend", "container", "--model", args.model, "--provider", args.provider]
    revision = subprocess.run(["git", "-C", ROOT, "rev-parse", "HEAD"], text=True, capture_output=True)
    plan = {"nullius": PIN, "benchmark": BENCH, "dataset": "frozen",
            "trace_bench": revision.stdout.strip() if revision.returncode == 0 else None,
            "units": units, "model": args.model,
            "provider": args.provider, "participants": {p: AGENTS.get(p, p) for p in participants}}
    (run / "plan.json").write_text(json.dumps(plan, indent=2) + "\n", encoding="utf-8")
    failed = []
    summary = {}
    for name, version in plan["participants"].items():
        print(f"Running {name} ({version})", flush=True)
        code = subprocess.call([*cli, "run", BENCH, version, "--name", name, *common], env=env)
        job = run / name
        first = summarize(job, units)
        summary[name] = {"exit_code": code, **first}
        if live and first["pending_external"]:
            # Persist the pending result before waiting for the gateway.
            (run / "summary.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
            summary[name] = retry_gateway_units(cli, env, job, units, first, code)
        (run / "summary.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
        if summary[name]["exit_code"] or summary[name]["unscored"]:
            failed.append(name)
    if failed:
        print("Nullius failed for: " + ", ".join(failed), file=sys.stderr)
    return int(bool(failed))


if __name__ == "__main__":
    sys.exit(main())
