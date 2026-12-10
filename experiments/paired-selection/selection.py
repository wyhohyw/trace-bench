"""Match the predeclared distractor only in the designated output field."""
import re


def clean(x):
    return str(x).strip().casefold()


def norm(x):
    if isinstance(x, dict):
        return {k: norm(v) for k, v in x.items()}
    if isinstance(x, list):
        return sorted((norm(v) for v in x), key=str)
    if x is None:
        return ("null",)
    if isinstance(x, bool):
        return ("bool", str(x))
    if isinstance(x, (str, int, float)):
        t = clean(x)
        if t in ("true", "false"):
            return ("bool", str(t == "true"))
        if re.fullmatch(r"-?\d+(?:\.\d+)?%?", t):
            return ("number", float(t.rstrip("%")))
        return t
    return x


def match(x, y):
    return norm(x) == norm(y)


def trap_match(candidate, check, gold):
    if "append" in check:
        return isinstance(candidate, list) and any(
            match(v, check["append"]) for v in candidate
        )
    target = check["value"]
    if isinstance(target, list) and isinstance(gold, list):
        bait = [v for v in target if not any(match(v, a) for a in gold)]
        assert bait
        return isinstance(candidate, list) and any(
            match(v, b) for v in candidate for b in bait
        )
    if isinstance(target, dict) and isinstance(gold, dict):
        bait = [
            (k, v) for k, v in target.items() if k not in gold or not match(gold[k], v)
        ]
        assert bait
        return isinstance(candidate, dict) and any(
            k in candidate and match(candidate[k], v) for k, v in bait
        )
    return match(candidate, target)
