"""Regression checks for scoring an interrupted Nullius job without model calls."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

from run import ROOT, summarize


class InterruptedRunTest(unittest.TestCase):
    def test_summary_credits_only_confirmed_turns(self):
        unit = "financial-consolidation"
        report = {"hardware": 75, "services": 45, "total": 130, "eliminated": 10, "entities": ["P", "S"]}
        answer = json.dumps({"actions": [{"op": "write", "key": "output/report", "value": report}]})
        with tempfile.TemporaryDirectory() as tmp:
            job = Path(tmp)
            trial = job / (unit + "__u0000")
            (trial / "agent").mkdir(parents=True)
            receipt = {"standard": {"unit": unit}, "exception_info": {"exception_type": "AgentTimeoutError"}}
            (trial / "result.json").write_text(json.dumps(receipt))
            request = {"op": "turn", "unit": unit, "dir": str(trial / "workspace"),
                       "transcript": [{"role": "agent", "text": answer}]}
            res = subprocess.run(["node", str(ROOT / "nullius/driver.mjs")], input=json.dumps(request),
                                 capture_output=True, encoding="utf-8", check=True)
            following = json.loads(res.stdout)["message"]
            steps = [{"source": "user", "message": "start"}, {"source": "agent", "message": answer}]
            path = trial / "agent/trajectory.json"
            path.write_text(json.dumps({"steps": steps}))
            self.assertEqual(summarize(job, [unit])["mean"], 0)
            steps.append({"source": "user", "message": following})
            path.write_text(json.dumps({"steps": steps}))
            summary = summarize(job, [unit, "missing"])
            score = summary["replayed"][unit]["score"]
            self.assertGreater(score, 0)
            self.assertLess(score, 1)  # the consolidated total is incorrect
            self.assertEqual(summary["mean"], score / 2)
            self.assertEqual(summary["scored"], 0)

            corrected = answer.replace('"total": 130', '"total": 120')
            steps += [{"source": "agent", "message": corrected}, {"source": "user", "message": "mismatch"}]
            path.write_text(json.dumps({"steps": steps}))
            partial = summarize(job, [unit])["replayed"][unit]
            self.assertEqual((partial["score"], partial["turns"]), (score, 1))
            self.assertIn("warning", partial)

            receipt.pop("exception_info")
            receipt["verifier_result"] = {"rewards": {"score": 0}}
            (trial / "result.json").write_text(json.dumps(receipt))
            online = summarize(job, [unit])
            self.assertEqual((online["scored"], online["mean"], online["replayed"]), (1, 0, {}))


if __name__ == "__main__":
    unittest.main()
