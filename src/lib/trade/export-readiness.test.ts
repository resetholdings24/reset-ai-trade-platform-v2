import { test } from "node:test";
import assert from "node:assert/strict";
import { assessExportReadiness } from "./export-readiness.ts";

const KEYS = [
  ["product_quality", "Product Quality"],
  ["supply_capacity", "Supply Capacity"],
  ["compliance", "Compliance & Documentation"],
  ["financial", "Financial Readiness"],
  ["management", "Management Capability"],
] as const;

function dims(scores: number[]) {
  return KEYS.map(([key, name], i) => ({ key, name, score: scores[i] }));
}

test("everything strong is Export-Ready", () => {
  const r = assessExportReadiness({ overallScore: 100, dimensions: dims([5, 5, 5, 5, 5]) });
  assert.equal(r.level, 4);
  assert.equal(r.label, "Export-Ready");
  assert.deepEqual(r.toReachNext, []);
});

test("score boundaries at 35, 50 and 75", () => {
  const d = dims([4, 4, 4, 4, 4]);
  assert.equal(assessExportReadiness({ overallScore: 75, dimensions: d }).level, 4);
  const just = assessExportReadiness({ overallScore: 74.9, dimensions: d });
  assert.equal(just.level, 3);
  assert.ok(just.toReachNext.some((m) => /75/.test(m)));
  assert.equal(assessExportReadiness({ overallScore: 50, dimensions: d }).level, 3);
  assert.equal(assessExportReadiness({ overallScore: 49.9, dimensions: d }).level, 2);
  assert.equal(assessExportReadiness({ overallScore: 35, dimensions: d }).level, 2);
  assert.equal(assessExportReadiness({ overallScore: 34.9, dimensions: d }).level, 1);
});

test("a high score with Financial Readiness of 2 is capped at Near-Ready", () => {
  const r = assessExportReadiness({ overallScore: 88, dimensions: dims([5, 5, 5, 2, 5]) });
  assert.equal(r.level, 3);
  assert.equal(r.cappedByGate, true);
  assert.ok(r.toReachNext.some((m) => /Financial Readiness/.test(m)));
});

test("another dimension of 1 also caps at Near-Ready", () => {
  const r = assessExportReadiness({ overallScore: 82, dimensions: dims([1, 5, 5, 5, 5]) });
  assert.equal(r.level, 3);
  assert.ok(r.toReachNext.some((m) => /Product Quality/.test(m)));
});

test("a dimension of 2 and Financial Readiness of 3 are allowed", () => {
  const r = assessExportReadiness({ overallScore: 76, dimensions: dims([2, 4, 4, 3, 4]) });
  assert.equal(r.level, 4);
  assert.equal(r.cappedByGate, false);
});

test("next focus is the lowest dimension", () => {
  const r = assessExportReadiness({ overallScore: 70, dimensions: dims([4, 4, 2, 4, 4]) });
  assert.equal(r.nextFocus, "Compliance & Documentation (2.0)");
});

test("no dimensions is level 1", () => {
  const r = assessExportReadiness({ overallScore: 0, dimensions: [] });
  assert.equal(r.level, 1);
  assert.equal(r.nextFocus, null);
});