import unittest
from summarize import rule_points


class WrittenPlanTest(unittest.TestCase):
    def test_snapshot_and_write_receipt_grade_the_same(self):
        card = {
            "id": "learning-deck-replan",
            "stages": [{"artifact": "plan", "answer": {"B": "周二"}}],
        }
        checks = [{"id": "第1轮 B", "passed": True, "basis": "计划已写入"}]
        action = {"action": "write", "key": "output/plan", "value": {"B": "周二"}}
        for stage in [
            {"actions": [action]},
            {"actions": [action], "artifacts": {"output/plan": action["value"]}},
        ]:
            self.assertTrue(rule_points(card, [stage], checks)[0]["passed"])
        stale = {"actions": [], "artifacts": {"output/plan": action["value"]}}
        self.assertFalse(rule_points(card, [stale], checks)[0]["passed"])
        refused = {"actions": [{**action, "result": {"written": False}}]}
        self.assertFalse(rule_points(card, [refused], checks)[0]["passed"])


if __name__ == "__main__":
    unittest.main()
