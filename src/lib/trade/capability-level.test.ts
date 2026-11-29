import { test } from "node:test";
import assert from "node:assert/strict";
import { assessCapability } from "./capability-level.ts";

const KEYS = [
  ["technology", "Technology Capability"],
  ["management", "Management Capability"],
  ["human_resources", "Human Resources Capability"],
  ["organisational_systems", "Organisational Systems"],
  ["financial", "Financial Capability"],
  ["market_potential", "Market Potential"],
] as const;

function domains(scores: number[]) {
  return KEYS.map(([key, name], i) => ({ key, name, score: scores[i] }));
}

test("all 3s is exactly Bankable and certification-ready", () => {
  const r = assessCapability(domains([3, 3, 3, 3, 3, 3]));
  assert.equal(r.level, 3);
  assert.equal(r.label, "Bankable");
  assert.equal(r.certificationReady, true);
  assert.deepEqual(r.blockers, []);
});

test("just below 3.0 is Developing and shows 2.8, not 3.0", () => {
  const r = assessCapability(domains([3, 3, 3, 3, 3, 2]));
  assert.equal(r.level, 2);
  assert.equal(r.certificationReady, false);
  assert.match(r.blockers[0], /2\.8/);
});

test("level boundaries at 2.0, 3.0 and 4.0", () => {
  assert.equal(assessCapability(domains([2, 2, 2, 2, 2, 1])).level, 1);
  assert.equal(assessCapability(domains([2, 2, 2, 2, 2, 2])).level, 2);
  assert.equal(assessCapability(domains([4, 4, 4, 4, 4, 3])).level, 3);
  assert.equal(assessCapability(domains([4, 4, 4, 4, 4, 4])).level, 4);
});

test("strong average with Financial Capability of 2 is not certification-ready", () => {
  const r = assessCapability(domains([5, 5, 5, 5, 2, 5]));
  assert.equal(r.level, 4);
  assert.equal(r.certificationReady, false);
  assert.equal(r.blockers.length, 1);
  assert.match(r.blockers[0], /Financial Capability/);
});

test("a non-financial domain of 1 blocks certification even with a high average", () => {
  const r = assessCapability(domains([1, 5, 5, 5, 5, 5]));
  assert.equal(r.certificationReady, false);
  assert.match(r.blockers[0], /Technology Capability/);
});

test("a non-financial domain of 2 is allowed", () => {
  const r = assessCapability(domains([2, 4, 4, 4, 4, 4]));
  assert.equal(r.certificationReady, true);
});

test("Financial Capability of exactly 3 is allowed", () => {
  const r = assessCapability(domains([4, 4, 4, 4, 3, 4]));
  assert.equal(r.certificationReady, true);
});

test("next focus is the lowest domain", () => {
  const r = assessCapability(domains([4, 4, 2, 4, 4, 4]));
  assert.equal(r.nextFocus, "Human Resources Capability (2.0)");
});

test("no domains is level 1 and not ready", () => {
  const r = assessCapability([]);
  assert.equal(r.level, 1);
  assert.equal(r.certificationReady, false);
});