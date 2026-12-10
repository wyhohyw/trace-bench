"""Run paired trials with the benchmark's own Codex and Claude Code adapters."""
import argparse
import concurrent.futures
from pathlib import Path
import subprocess
import time
from prepare import read

ADAPTERS = {"codex": "codex-deepseek", "claude": "claude-code"}
TRANSIENT = (
    "429",
    "502",
    "503",
    "network",
    "stream disconnected",
    "rate limit",
    "gateway",
    "cli exit 1; diagnostics: timeout",
)
SETUP = (
    "401",
    "403",
    "not logged in",
    "missing dedicated",
    "authentication",
    "model not found",
    "cli launch error",
    "set the model gateway",
)


def run_pair(work, agent, rep, index, case):
    arms = "ab" if (rep + index + (agent == "claude")) % 2 == 0 else "ba"
    for arm in arms:
        for attempt in range(1, 4):
            dest = work / "runs" / agent / f"r{rep}" / arm / case / f"t{attempt}"
            receipt = dest / "results.json"
            if not receipt.exists():
                subprocess.run(
                    [
                        "node",
                        "run.mjs",
                        "--task",
                        case,
                        "--agent",
                        f"./agents/live/{ADAPTERS[agent]}.mjs",
                        "--out",
                        str(dest),
                    ],
                    cwd=work / arm,
                )
            row = read(receipt)["runs"][0]["results"][0]
            error = (row.get("error") or "").lower()
            if any(term in error for term in SETUP):
                raise RuntimeError(f"Check client setup: {agent}/{case}: {error}")
            if not any(term in error for term in TRANSIENT):
                break
            if attempt < 3:
                time.sleep(5 * attempt)


def lane(agent, work, jobs):
    with concurrent.futures.ThreadPoolExecutor(max_workers=jobs) as pool:
        for rep in (1, 2, 3):
            cases = (work / f"ids{rep}.txt").read_text().splitlines()
            pending = [
                pool.submit(run_pair, work, agent, rep, n, case)
                for n, case in enumerate(cases)
            ]
            for result in pending:
                result.result()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work", type=Path)
    parser.add_argument(
        "--jobs", type=int, default=3, help="concurrent cases per client"
    )
    parser.add_argument("--agent", choices=list(ADAPTERS), action="append")
    args = parser.parse_args()
    work = args.work.resolve()
    read(work / "design.json")
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        pending = [
            pool.submit(lane, a, work, args.jobs)
            for a in dict.fromkeys(args.agent or ADAPTERS)
        ]
        for result in pending:
            result.result()
