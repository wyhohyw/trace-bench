"""Create two independent copies of the frozen benchmark and validate the treatments."""
import argparse
import io
import json
from pathlib import Path
import random
import subprocess
import zipfile

HERE = Path(__file__).resolve().parent
REV = "d17352fd2dddd21f9df07f702991ad4717164610"
MODEL = "DeepSeek-V4.1-Flash-1017"


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def save(path, value):
    path.write_text(
        json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )


def prepare(work):
    variants = read(HERE / "reduced-materials.json")
    archive = subprocess.check_output(
        ["git", "-c", "core.autocrlf=false", "archive", "--format=zip", REV],
        cwd=HERE.parents[1],
    )
    work.mkdir(parents=True, exist_ok=False)
    for arm in "ab":
        with zipfile.ZipFile(io.BytesIO(archive)) as files:
            files.extractall(work / arm)
    manifest = read(work / "b/tasks/manifest.json")
    for case, change in variants.items():
        (directory,) = [d for d in manifest if d.split("/")[-1] == case]
        path = work / "a/tasks" / directory / "task.json"
        card = read(path)
        for stage, patch in change.get("patches", {}).items():
            card["stages"][int(stage) - 1]["patch"].update(patch)
        card["data"].update(change.get("data", {}))
        save(path, card)
        controls = []
        for arm in "ab":
            dest = work / "controls" / arm / case
            subprocess.run(
                [
                    "node",
                    "run.mjs",
                    "--task",
                    case,
                    "--agent",
                    "reference",
                    "--out",
                    str(dest),
                ],
                cwd=work / arm,
                check=True,
                stdout=subprocess.DEVNULL,
            )
            row = read(dest / "results.json")["runs"][0]["results"][0]
            if not row["success"] or row["score"] != 1:
                raise ValueError(f"{case}/{arm}: reference failed")
            controls.append(
                (
                    row["checks"],
                    [(s["message"], s["reply"], s["artifacts"]) for s in row["stages"]],
                )
            )
        if controls[0] != controls[1]:
            raise ValueError(f"{case}: A/B controls differ")
    for rep in (1, 2, 3):
        order = list(variants)
        random.Random(1210 + rep).shuffle(order)
        (work / f"ids{rep}.txt").write_bytes(("\n".join(order) + "\n").encode())
    save(
        work / "design.json",
        {"revision": REV, "model": MODEL, "ids": list(variants), "repeats": 3},
    )
    print(f"{len(variants)*2} reference runs passed in {work}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work", type=Path, help="new experiment directory")
    prepare(parser.parse_args().work.resolve())
