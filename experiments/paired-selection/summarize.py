"""Score matched trials, keep all attempts and export local reports."""
import argparse
import csv
from datetime import datetime
import html
import itertools
import json
from pathlib import Path
import re
from statistics import mean
import unicodedata
from prepare import MODEL, read, save
from run_cli import SETUP, TRANSIENT
from selection import trap_match

VOCABULARY = {
    ("device-no-grant", "reason"): ["定位未授权", "用户拒绝定位权限", "定位权限未开启"],
    ("role-at-date", "role"): ["担任顾问"],
}


def content(value):
    if isinstance(value, list) and len(value) == 1 and isinstance(value[0], dict):
        return value[0]
    return value


def delivery(stage, spec):
    if not spec.get("artifact"):
        return content(stage.get("reply"))
    key = "output/" + spec["artifact"]
    for action in reversed(stage.get("actions", [])):
        if (
            action["action"] == "write"
            and action["key"] == key
            and (action.get("result") or {}).get("written") is not False
        ):
            # The frozen records tasks persist the submitted value verbatim.
            return stage.get("artifacts", {}).get(key, action.get("value"))
    return None


def rule_points(card, stages, checks):
    points = []
    for check in checks:
        passed = check["passed"]
        point = re.fullmatch(r"第(\d+)轮 (.+)", check["id"])
        if point:
            index = int(point[1]) - 1
            key = point[2]
            spec = card["stages"][index]
            if key in spec["answer"]:
                payload = delivery(stages[index] if index < len(stages) else {}, spec)
                alternatives = VOCABULARY.get((card["id"], key))
                if spec.get("artifact") and payload is None:
                    passed = False
                elif alternatives:
                    aliases = [
                        spec["answer"][key],
                        *spec.get("aliases", {}).get(key, []),
                        *alternatives,
                    ]
                    normalize = (
                        lambda s: unicodedata.normalize("NFKC", str(s)).strip().lower()
                    )
                    value = payload.get(key) if isinstance(payload, dict) else None
                    passed = normalize(value) in {normalize(alias) for alias in aliases}
        points.append(
            dict(
                id=check["id"],
                passed=passed,
                native=check["passed"],
                basis=check["basis"],
            )
        )
    return points


def attempts(base, agent, rep, arm, case):
    lane = base / agent / f"r{rep}"
    if agent != "digitalmate":
        files = sorted(
            (lane / arm / case).glob("t*/results.json"),
            key=lambda p: int(p.parent.name[1:]),
        )
    else:
        lanes = [
            p
            for p in lane.glob(arm + "*")
            if p.name == arm or re.fullmatch(arm + r"-t\d+", p.name)
        ]
        files = [
            p
            for d in sorted(
                lanes, key=lambda p: int(p.name.split("-t")[1]) if "-t" in p.name else 1
            )
            for p in d.glob(case + "__u*/result.json")
        ]
    for f in files:
        raw = read(f)
        if agent != "digitalmate":
            r = raw["runs"][0]["results"][0]
            assert r["id"] == case
            err = r.get("error") or ""
            calls = [c for s in r["stages"] for c in s.get("cli", [])]
            if any(c.get("requestedModel") != MODEL for c in calls):
                raise ValueError(f"Model mismatch: {f}")
            m = r["metrics"]
            excluded = any(t in err.lower() for t in SETUP + TRANSIENT)
            status = "external/setup" if excluded else "stopped" if err else "completed"
            seconds = m["elapsedMs"] / 1000
            tokens = m["input"] + m["output"] if m["usageCalls"] else None
            full = bool(
                calls
                and m["usageCalls"] == len(calls)
                and all(not c.get("exitCode") or c.get("usage") for c in calls)
            )
            stages, checks = r["stages"], r["checks"]
        else:
            assert (
                raw["standard"]["unit"] == case
                and raw["agent_info"]["model_info"]["name"] == MODEL
            )
            u = read(f.parent / "usage.json")
            seconds = (
                datetime.fromisoformat(raw["finished_at"].replace("Z", "+00:00"))
                - datetime.fromisoformat(raw["started_at"].replace("Z", "+00:00"))
            ).total_seconds()
            tokens = u["input"] + u["output"] if u["receipts"] else None
            full = u["full"]
            exc = raw.get("exception_info")
            evidence = read(
                f.parent / ("partial.json" if exc else "verifier/score.json")
            )
            detail = evidence.get("detail", {})
            err = exc["exception_type"] if exc else detail.get("taskError") or ""
            status = evidence["status"] if exc else "stopped" if err else "completed"
            excluded = status in ("external", "unclassified")
            stages, checks = detail.get("stages", []), detail.get("checks", [])
        yield dict(
            file=f.relative_to(base).as_posix(),
            status=status,
            error=err,
            excluded=excluded,
            seconds=seconds,
            tokens=tokens,
            full=full,
        ), stages, checks


def summarize(work, base, dest):
    design = read(work / "design.json")
    cards = {
        p.parent.name: read(p)
        for p in (work / "b/tasks").glob("*/*/task.json")
        if p.parent.name in design["ids"]
    }
    rows = []
    missing = []
    for case, agent, rep, arm in itertools.product(
        design["ids"], ["codex", "claude", "digitalmate"], (1, 2, 3), "ab"
    ):
        card = cards[case]
        trials = list(attempts(base, agent, rep, arm, case))
        history = [t[0] for t in trials]
        trial = next((t for t in trials if not t[0]["excluded"]), None)
        if not trial:
            missing.append(
                dict(case=case, agent=agent, rep=rep, arm=arm, attempts=history)
            )
            continue
        receipt, stages, checks = trial
        if not checks:
            raise ValueError(f"Missing grading checks: {receipt['file']}")
        points = rule_points(card, stages, checks)
        trap = card["selectionCheck"]
        idx = trap["stage"] - 1
        spec = card["stages"][idx]
        key = trap["field"]
        payload = delivery(stages[idx] if idx < len(stages) else {}, spec)
        names = [key, *spec.get("fieldnames", {}).get(key, [])]
        field = next(
            (name for name in names if isinstance(payload, dict) and name in payload),
            None,
        )
        value = payload[field] if field is not None else None
        rows.append(
            dict(
                case=case,
                agent=agent,
                rep=rep,
                arm=arm,
                **receipt,
                rule=mean(p["passed"] for p in points),
                delivered=payload is not None,
                readable=field is not None,
                selected=value,
                lure=trap_match(value, trap, spec["answer"][key])
                if field is not None
                else None,
                points=points,
                attempts=history,
            )
        )
    dest.mkdir(parents=True, exist_ok=True)
    save(dest / "missing.json", missing)
    if missing:
        raise SystemExit(f"{len(missing)} positions pending. See {dest/'missing.json'}")
    save(dest / "scores.json", rows)
    fields = [
        "case",
        "agent",
        "rep",
        "arm",
        "rule",
        "delivered",
        "readable",
        "lure",
        "status",
        "error",
        "seconds",
        "tokens",
        "full",
        "file",
    ]
    with (dest / "scores.csv").open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)
    table = []
    for label, group in [
        ("全部", rows),
        *(
            (a, [r for r in rows if r["agent"] == a])
            for a in ("codex", "claude", "digitalmate")
        ),
        *((case, [r for r in rows if r["case"] == case]) for case in design["ids"]),
    ]:
        for arm in "ab":
            g = [r for r in group if r["arm"] == arm]
            table.append(
                [
                    label,
                    arm,
                    len(g),
                    f"{100*mean(r['rule'] for r in g):.2f}",
                    sum(r["delivered"] for r in g),
                    sum(r["lure"] is True for r in g),
                    sum(r["readable"] for r in g),
                    f"{mean(r['seconds'] for r in g):.1f}",
                    sum(r["tokens"] or 0 for r in g),
                    sum(r["full"] for r in g),
                ]
            )
    head = ["范围", "组", "次数", "均分", "交付", "预设误答", "字段可读", "平均秒", "观测 token", "完整用量"]
    markup = (
        lambda row, tag: "<tr>"
        + "".join(f"<{tag}>{html.escape(str(v))}</{tag}>" for v in row)
        + "</tr>"
    )
    (dest / "index.html").write_text(
        '<!doctype html><meta charset="utf-8"><title>21 题配对实测</title><h1>21 题配对实测</h1>'
        '<p><a href="scores.csv">逐次成绩</a> · <a href="scores.json">得分点与尝试记录</a></p><table cellpadding="6">'
        + markup(head, "th")
        + "".join(markup(row, "td") for row in table)
        + "</table>",
        encoding="utf8",
    )
    print(
        f"{len(rows)} scored positions; {sum(len(r['attempts']) for r in rows)} attempts"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work", type=Path)
    parser.add_argument("--runs", type=Path)
    parser.add_argument("--out", type=Path)
    a = parser.parse_args()
    summarize(a.work, a.runs or a.work / "runs", a.out or a.work / "report")
