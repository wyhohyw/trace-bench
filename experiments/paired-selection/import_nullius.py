"""Import only grading and usage evidence from a completed local Nullius job."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
from prepare import MODEL, read, save


def import_job(work, arm, rep, attempt, job):
    read(job / "result.json")
    ids = set(read(work / "design.json")["ids"])
    lane = arm if attempt == 1 else f"{arm}-t{attempt}"
    for receipt in sorted(job.glob("*__u*/result.json")):
        trial = read(receipt)
        case = trial["standard"]["unit"]
        if case not in ids or trial["agent_info"]["model_info"]["name"] != MODEL:
            raise ValueError(f"Unexpected trial: {case}")
        source = receipt.parent
        dest = work / "runs/digitalmate" / f"r{rep}" / lane / source.name
        dest.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(receipt, dest / "result.json")
        log = source / "agent/calls.jsonl"
        calls = (
            [
                json.loads(line)
                for line in log.read_text(encoding="utf8").splitlines()
                if line.strip()
            ]
            if log.exists()
            else []
        )
        counts = [(c.get("reply") or {}).get("usage") for c in calls]
        counts = [
            v
            for v in counts
            if v and all(isinstance(v.get(k), int) for k in ("input", "output"))
        ]
        ins, outs = [sum(v[k] for v in counts) for k in ("input", "output")]
        reported = trial.get("agent_result") or {}
        save(
            dest / "usage.json",
            dict(
                input=ins,
                output=outs,
                receipts=len(counts),
                calls=len(calls),
                full=bool(
                    calls
                    and len(counts) == len(calls)
                    and reported.get("n_input_tokens") == ins
                    and reported.get("n_output_tokens") == outs
                ),
            ),
        )
        exc = trial.get("exception_info")
        if not exc:
            (dest / "verifier").mkdir(exist_ok=True)
            shutil.copyfile(
                source / "verifier/score.json", dest / "verifier/score.json"
            )
            continue
        kind = exc["exception_type"]
        msg = exc.get("exception_message") or ""
        statuses = [c.get("status") for c in calls]
        child_failed = False
        marker = "BEE_TASK_FAILED_NO_REPORT:"
        if marker in msg:
            payload, _ = json.JSONDecoder().raw_decode(msg.split(marker, 1)[1].lstrip())
            child_failed = payload.get("done_count") == 0 and any(
                t.get("status") == "failed" for t in payload.get("tasks", [])
            )
        state = "unclassified"
        if kind == "AgentTimeoutError":
            state = "whole_task_timeout"
        elif (
            statuses
            and all(s == 200 for s in statuses)
            and (child_failed or "TOO_LARGE: TOO_LARGE" in msg)
        ):
            state = "product_failure"
        elif kind in (
            "RateLimitError",
            "NetworkConnectionError",
            "ProviderError",
            "ServiceUnavailableError",
            "AgentSetupTimeoutError",
        ) or any(s in (429, 502, 503) for s in statuses):
            state = "external"
        partial = dict(status=state, kind=kind, statuses=statuses)
        if state in ("product_failure", "whole_task_timeout"):
            steps = read(source / "agent/trajectory.json")["steps"]
            req = dict(
                op="score",
                unit=case,
                dir="paired-replay",
                transcript=[
                    {"role": s["source"], "text": s["message"]}
                    for s in steps
                    if s.get("source") in ("user", "agent")
                    and isinstance(s.get("message"), str)
                ],
            )
            result = subprocess.run(
                ["node", str(work / arm / "nullius/driver.mjs")],
                input=json.dumps(req) + "\n",
                capture_output=True,
                encoding="utf8",
                check=True,
            )
            score = json.loads(result.stdout)
            if "reward" not in score:
                raise ValueError(f"Replay failed: {case}")
            partial.update(score)
        save(dest / "partial.json", partial)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work", type=Path)
    parser.add_argument("arm", choices=["a", "b"])
    parser.add_argument("rep", type=int, choices=[1, 2, 3])
    parser.add_argument("attempt", type=int)
    parser.add_argument("job", type=Path)
    a = parser.parse_args()
    import_job(a.work.resolve(), a.arm, a.rep, a.attempt, a.job)
