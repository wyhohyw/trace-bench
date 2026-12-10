"""Run the trace benchmark against isolated instances of an installed DigitalMate Hive server."""

import argparse
import asyncio
import json
import os
import sys
import time
import tomllib
import uuid
from pathlib import Path

bench = Path(__file__).resolve().parents[2]
task_ids = sorted(
    json.loads(card.read_text(encoding="utf-8"))["id"]
    for card in (bench / "tasks").glob("*/*/task.json")
)
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--server-env", required=True, type=Path)
parser.add_argument(
    "--out", required=True, type=Path, help="new directory for evidence"
)
parser.add_argument(
    "--task", action="append", choices=task_ids
)
args = parser.parse_args()
env = json.loads(args.server_env.read_text())
src = Path(env["source_checkout"])
sys.path.insert(0, str(src / "tests/eval/hive-live"))
from livelib.client import LocalCli, GatewayClient
from livelib.model_proxy import ModelProxy
from livelib.store import make_observer, turn_details

cfg = tomllib.loads((src / "tests/eval/config/hive-live.toml").read_text())

model_base = os.environ["HIVE_QA_API_BASE"].rstrip("/")
model_name = os.environ["HIVE_QA_MODEL_NAME"]
model_key = os.environ["HIVE_QA_API_KEY"]


async def one(task, proxy, root):
    folder = root / task
    folder.mkdir()
    config = {
        "HIVE_QA_API_KEY": model_key,
        "HIVE_QA_API_BASE": model_base,
        "HIVE_QA_MODEL_NAME": model_name,
    }
    server = LocalCli(
        cfg,
        config,
        folder / "workspace",
        folder / "server.log",
        env["python"],
        "product",
        proxy.url(task),
        env["pythonpath"],
    )
    ws = GatewayClient(server.url(), server.token, connect_timeout=20)
    observer = make_observer(cfg, server.workspace)
    child = None
    child_env = {
        k: v for k, v in os.environ.items() if k not in ("HIVE_QA_API_KEY", "API_KEY")
    }
    sampler = None
    samples = {}
    peak = 0
    n = 0

    async def sample():
        nonlocal peak, n
        import psutil

        parent = psutil.Process(server.process.pid)
        while True:
            rss = 0
            for proc in [parent, *parent.children(recursive=True)]:
                try:
                    cpu = proc.cpu_times()
                    uid = (proc.pid, proc.create_time())
                    total = cpu.user + cpu.system
                    if uid not in samples:
                        samples[uid] = [total if n == 0 else 0, total]
                    samples[uid][1] = total
                    rss += proc.memory_info().rss
                except psutil.Error:
                    continue
            n += 1
            peak = max(peak, rss)
            await asyncio.sleep(0.5)

    try:
        await server.start()
        await ws.connect()
        sampler = asyncio.create_task(sample())
        print(task, "product websocket connected", flush=True)
        child = await asyncio.create_subprocess_exec(
            "node",
            str(bench / "run.mjs"),
            "--task",
            task,
            "--agent",
            str(Path(__file__).with_name("digitalmate.mjs")),
            "--out",
            str(folder / "result"),
            stdin=asyncio.subprocess.PIPE,
            stdout=asyncio.subprocess.PIPE,
            limit=2**22,
            env=child_env,
        )
        while True:
            if (folder / "result/results.json").exists():
                break
            try:
                line = await asyncio.wait_for(child.stdout.readline(), 3)
            except asyncio.TimeoutError:
                continue
            if not line:
                break
            if not line.startswith(b"TURN "):
                print(line.decode().rstrip(), flush=True)
                if (folder / "result/results.json").exists():
                    break
                continue
            turn = json.loads(line[5:])
            prompt = turn["prompt"]
            remaining_seconds = turn["remainingMs"] / 1000
            mid = "bench-" + uuid.uuid4().hex
            first = len(proxy.calls)
            status = None
            answer = error = None
            started = time.monotonic()
            try:
                async with asyncio.timeout(remaining_seconds):
                    reply = await ws.request(
                        "hive.message.send", {"message_id": mid, "text": prompt}, remaining_seconds
                    )
                    record = reply.get("result") or {}
                    status = record.get("status")
                    print(
                        task,
                        "receipt",
                        status,
                        "has_error",
                        bool(reply.get("error")),
                        flush=True,
                    )
                    if reply.get("error"):
                        raise RuntimeError(
                            "Product RPC error: "
                            + str(reply["error"].get("code", "unknown"))
                        )
                    if record.get("status") in (
                        "FAILED",
                        "failed",
                        "REJECTED",
                        "rejected",
                    ):
                        raise RuntimeError("Product receipt " + record["status"])
                    if record.get("status") in ("COMPLETED", "committed"):
                        answer = record.get("answer")
                    while not answer:
                        for item in ws.frames:
                            f = item["frame"]
                            if (
                                f.get("event") == "hive.beebou.reply"
                                and f.get("source_message_id") == mid
                                and f.get("text")
                            ):
                                answer = f["text"]
                        for r in turn_details(observer, mid).get("context_run") or []:
                            if r.get("state") == "COMPLETED" and r.get("answer"):
                                answer = r["answer"]
                            if r.get("state") == "FAILED":
                                raise RuntimeError("Product context run FAILED")
                        if not answer:
                            await asyncio.sleep(1)
            except TimeoutError:
                error = "Whole-task timeout waiting for product reply"
            except Exception as exc:
                error = str(exc)
            observed = []
            for c in proxy.calls[first:]:
                if c.get("tag") != task or not c.get("model"):
                    continue
                u = c.get("usage") or {}
                usage = (
                    {
                        "input": u["prompt_tokens"],
                        "output": u["completion_tokens"],
                        "cached": u.get("cache_read_tokens"),
                    }
                    if isinstance(u.get("prompt_tokens"), int)
                    and isinstance(u.get("completion_tokens"), int)
                    else None
                )
                observed.append(
                    {
                        "client": "DigitalMate",
                        "elapsedMs": c.get("latency_ms"),
                        "usage": usage,
                        "local": None,
                        "status": c.get("status"),
                    }
                )
            print(
                task,
                "turn seconds",
                round(time.monotonic() - started, 1),
                "model calls",
                len(observed),
                "error",
                error,
                flush=True,
            )
            with (folder / "product-turns.jsonl").open("a") as evidence:
                evidence.write(
                    json.dumps(
                        {
                            "message_id": mid,
                            "status": status,
                            "answer": answer,
                            "error": error,
                            "elapsed_ms": int((time.monotonic() - started) * 1000),
                            "provider_calls": observed,
                        },
                        ensure_ascii=False,
                    )
                    + "\n"
                )
            child.stdin.write(
                (
                    json.dumps({"answer": answer, "error": error, "calls": observed})
                    + "\n"
                ).encode()
            )
            await child.stdin.drain()
        child.stdin.close()
        await asyncio.wait_for(child.wait(), 10)
        if not (folder / "result/results.json").exists():
            raise RuntimeError(
                f"No benchmark result for {task} (Node exit {child.returncode})"
            )
    finally:
        if child and child.returncode is None:
            child.kill()
            await child.wait()
        if sampler:
            sampler.cancel()
            await asyncio.gather(sampler, return_exceptions=True)
            (folder / "resources.json").write_text(
                json.dumps(
                    {
                        "scope": "WSL DigitalMate server process tree after handshake (sampled every 0.5s)",
                        "samples": n,
                        "cpu_seconds_observed": round(
                            sum(end - start for start, end in samples.values()), 3
                        )
                        if n
                        else None,
                        "peak_sum_rss_mib": round(peak / 1048576, 1) if n else None,
                    }
                )
            )
        await ws.close()
        await server.stop()


async def main():
    root = args.out.resolve()
    root.mkdir(mode=0o700, parents=True, exist_ok=False)
    (root / "run-info.json").write_text(
        json.dumps(
            {"revision": env["sha"], "model": model_name, "entry": "hive.message.send"},
            indent=2,
        )
    )
    proxy = await ModelProxy(
        model_base,
        max_concurrent=4,
        stop_statuses=[429],
        stop_codes=["budget_exceeded", "throttling"],
        timeout_seconds=json.loads((bench / "nullius/standard.json").read_text())["limits"]["turn_seconds"],
        max_total_tokens=1500000,
    ).start()
    try:
        for task in dict.fromkeys(args.task or task_ids):
            if proxy.stopped:
                raise RuntimeError(proxy.stopped)
            try:
                await one(task, proxy, root)
            finally:
                calls = [call for call in proxy.calls if call.get("tag") == task]
                (root / task / "gateway-summary.json").write_text(
                    json.dumps(proxy.totals(calls), indent=2)
                )
    finally:
        (root / "gateway-summary.json").write_text(json.dumps(proxy.totals(), indent=2))
        await proxy.stop()


if __name__ == "__main__":
    asyncio.run(main())
