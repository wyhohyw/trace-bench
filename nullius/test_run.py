"""Regression checks for scoring an interrupted Nullius job without model calls."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

from run import ROOT, retry_gateway_units, summarize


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
            no_answer = job / "no-answer__u0001"
            no_answer.mkdir()
            (no_answer / "result.json").write_text(json.dumps({
                "standard": {"unit": "no-answer"}, "exception_info": {"exception_type": "AgentTimeoutError"}
            }))
            summary = summarize(job, [unit, "no-answer"])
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


class GatewayRetryTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.job = Path(tmp.name) / "digitalmate"
        self.unit = "fitness-availability-replan"
        self.units = ["complete", self.unit]
        self.receipt("complete", score=1)

    def receipt(self, unit, *, error=None, score=None, calls=()):
        trial = self.job / (unit + "__u0000")
        (trial / "agent").mkdir(parents=True, exist_ok=True)
        data = {"standard": {"unit": unit}}
        if error:
            data["exception_info"] = {"exception_type": error}
        if score is not None:
            data["verifier_result"] = {"rewards": {"score": score}}
        (trial / "result.json").write_text(json.dumps(data))
        (trial / "agent/calls.jsonl").write_text("".join(json.dumps(c) + "\n" for c in calls))
        return trial

    def test_terminal_gateway_fault_gets_one_replacement_even_after_two_turns(self):
        calls = [{"status": 200}, {"status": 200}, {"status": 429, "t1": 100, "retry_after": 60}]
        self.receipt(self.unit, error="RateLimitError", calls=calls)

        def rerun(command, env):
            selected = Path(command[command.index("--units") + 1]).read_text().splitlines()
            self.assertEqual(selected, [self.unit])
            self.assertEqual(command[:3], ["nullius", "rerun", str(self.job)])
            self.assertEqual(command[command.index("--retries") + 1], "0")
            self.receipt(self.unit, score=2/3)
            return 0

        with patch("run.replay_retained", side_effect=AssertionError("external failure replayed")), \
                patch("run.subprocess.call", side_effect=rerun) as launch, \
                patch("run.time.time", return_value=150), patch("run.time.sleep") as wait:
            first = summarize(self.job, self.units)
            self.assertIsNone(first["mean"])
            self.assertEqual(first["scored"], 1)
            self.assertEqual(first["replayed"], {})
            final = retry_gateway_units(["nullius"], {}, self.job, self.units, first, 3)
            wait.assert_called_once_with(10)
            launch.assert_called_once()
        self.assertEqual(final["exit_code"], 0)
        self.assertEqual(final["scored"], 2)
        self.assertEqual(final["pending_external"], {})
        self.assertAlmostEqual(final["mean"], (1 + 2/3) / 2)

    def test_gateway_configuration_fault_never_becomes_an_agent_score(self):
        for kind, calls, reason in (
            ("AgentAuthenticationError", [], "gateway_authentication"),
            ("ModelNotFoundError", [], "model_not_found"),
            ("NonZeroAgentExitCodeError", [{"status": 401}], "gateway_authentication"),
            ("ApiError", [{"status": 404, "error_code": "model_not_found"}], "model_not_found"),
            ("NonZeroAgentExitCodeError", [{"status": 404}], "gateway_endpoint_not_found"),
        ):
            with self.subTest(kind=kind, calls=calls):
                self.receipt(self.unit, error="RateLimitError")
                first = summarize(self.job, [self.unit])

                def rerun(command, env):
                    self.receipt(self.unit, error=kind, calls=calls)
                    return 0

                with patch("run.subprocess.call", side_effect=rerun) as launch, \
                        patch("run.replay_retained") as replay:
                    final = retry_gateway_units(["nullius"], {}, self.job, [self.unit], first, 3)
                    launch.assert_called_once()
                    replay.assert_not_called()
                for outcome in [final, summarize(self.job, [self.unit])]:
                    self.assertEqual(outcome["pending_external"][self.unit],
                                     {"reason": reason, "retryable": False})
                    self.assertEqual(outcome["scored"], 0)
                    self.assertIsNone(outcome["mean"])
                    with patch("run.subprocess.call") as launch:
                        retry_gateway_units(["nullius"], {}, self.job, [self.unit], outcome, 0)
                        launch.assert_not_called()

    def test_replacement_requires_a_valid_verdict_or_an_attributable_agent_failure(self):
        for error, score in [("VerifierError", None), ("UnfamiliarError", None),
                             (None, None), (None, False), (None, -1), (None, float("nan"))]:
            with self.subTest(error=error, score=score):
                self.receipt(self.unit, error=error, score=score)
                with patch("run.replay_retained") as replay:
                    result = summarize(self.job, [self.unit], expected_retries=[self.unit])
                    replay.assert_not_called()
                self.assertIn(self.unit, result["pending_review"])
                self.assertIn(self.unit, result["pending_external"])
                self.assertIsNone(result["mean"])

        self.receipt(self.unit, error="AgentTimeoutError")
        attributed = summarize(self.job, [self.unit], expected_retries=[self.unit])
        self.assertEqual(attributed["mean"], 0)
        self.assertFalse(attributed["pending_external"])
        with patch("run.replay_retained", side_effect=ValueError("unverifiable trace")):
            broken = summarize(self.job, [self.unit], expected_retries=[self.unit])
        self.assertIn(self.unit, broken["replay_errors"])
        self.assertIsNone(broken["mean"])
        self.receipt(self.unit, score=0)
        graded = summarize(self.job, [self.unit], expected_retries=[self.unit])
        self.assertEqual((graded["scored"], graded["mean"], graded["pending_external"]), (1, 0, {}))

    def test_wrapped_429_and_missing_retry_remain_pending(self):
        path = self.receipt(self.unit, error="NonZeroAgentExitCodeError", calls=[{"status": 429}])
        with patch("run.replay_retained", side_effect=AssertionError("external failure replayed")):
            first = summarize(self.job, self.units)
            with patch("run.subprocess.call", return_value=0) as launch:
                final = retry_gateway_units(["nullius"], {}, self.job, self.units, first, 0)
                launch.assert_called_once()
            self.assertEqual(final["pending_external"][self.unit]["reason"], "rate_limit")
            self.assertIsNone(final["mean"])
            (path / "result.json").unlink()
            missing = summarize(self.job, self.units, expected_retries=[self.unit])
            self.assertEqual(missing["pending_external"][self.unit]["reason"], "missing_retry_receipt")
            self.assertIsNone(missing["mean"])

    def test_run_stopped_before_units_started_has_no_official_mean(self):
        self.assertIsNone(summarize(self.job, self.units)["mean"])
        self.receipt(self.unit, error="RateLimitError")
        planned = self.units + ["never-started"]
        first = summarize(self.job, planned)
        self.assertEqual(first["missing_trials"], ["never-started"])

        def rerun(command, env):
            selected = Path(command[command.index("--units") + 1]).read_text().splitlines()
            self.assertEqual(selected, [self.unit, "never-started"])
            self.receipt(self.unit, score=0)
            self.receipt("never-started", score=0.5)
            return 0

        with patch("run.subprocess.call", side_effect=rerun):
            final = retry_gateway_units(["nullius"], {}, self.job, planned, first, 3)
        self.assertEqual(final["missing_trials"], [])
        self.assertEqual(final["mean"], 0.5)

    def test_quota_is_pending_and_a_recovered_429_does_not_trigger_retry(self):
        self.receipt(self.unit, error="ApiUsageLimitError", calls=[{"status": 429}])
        first = summarize(self.job, self.units)
        with patch("run.subprocess.call") as launch:
            final = retry_gateway_units(["nullius"], {}, self.job, self.units, first, 0)
            launch.assert_not_called()
        self.assertIsNone(final["mean"])
        self.receipt(self.unit, error="AgentTimeoutError", calls=[{"status": 429}, {"status": 200}])
        with patch("run.replay_retained", return_value={"score": 0.25, "turns": 1}) as replay:
            recovered = summarize(self.job, self.units)
            replay.assert_called_once()
        self.assertEqual(recovered["pending_external"], {})
        self.assertEqual(recovered["mean"], 0.625)


if __name__ == "__main__":
    unittest.main()
