import { test } from "node:test";
import assert from "node:assert/strict";
import { assessProcurementTier, EMPTY_PROFILE, WEIGHTS, type ProcurementProfile } from "./procurement-tier.ts";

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

const STRONG: ProcurementProfile = {
  businessRegistered: true,
  hasTRN: true,
  hasOperatingLicences: true,
  taxCertificate: true,
  integrityDeclaration: true,
  regulatoryPermits: true,
  insuranceInPlace: true,
  contractsWon: 5,
  referencesCount: 3,
  describedProducts: true,
  ownersRecorded: true,
  capacityRecorded: true,
  customersRecorded: true,
  certificationsRecorded: true,
};

test("weights add up to 1", () => {
  const sum = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9);
});

test("nothing filled in is Tier 1 with a score of 0", () => {
  const r = assessProcurementTier([], EMPTY_PROFILE);
  assert.equal(r.tier, 1);
  assert.equal(r.score, 0);
  assert.equal(r.nextTier, 2);
  assert.ok(r.toReachNext.some((m) => /tax compliance certificate/.test(m)));
});

test("everything strong is Tier 4 with a score of 100", () => {
  const r = assessProcurementTier(domains([5, 5, 5, 5, 5, 5]), STRONG);
  assert.equal(r.score, 100);
  assert.equal(r.tier, 4);
  assert.equal(r.nextTier, null);
  assert.deepEqual(r.toReachNext, []);
});

test("a high score is held back by the contracts gate", () => {
  const r = assessProcurementTier(domains([5, 5, 5, 5, 5, 5]), { ...STRONG, contractsWon: 1 });
  assert.equal(r.scoreTier, 4);
  assert.equal(r.gateTier, 2);
  assert.equal(r.tier, 2);
  assert.ok(r.toReachNext.some((m) => /at least 2 contracts/.test(m)));
});

test("registered without a tax certificate cannot pass Tier 1", () => {
  const r = assessProcurementTier(domains([5, 5, 5, 5, 5, 5]), { ...STRONG, taxCertificate: false });
  assert.equal(r.gateTier, 1);
  assert.equal(r.tier, 1);
});

test("a financial score of 2 blocks Tier 4 through the certification rule", () => {
  const r = assessProcurementTier(domains([5, 5, 5, 5, 2, 5]), STRONG);
  assert.equal(r.gateTier, 3);
  assert.equal(r.tier, 3);
  assert.ok(r.toReachNext.some((m) => /certification rule/.test(m)));
});

test("financial and technical scores come from the BSC evaluation", () => {
  const r = assessProcurementTier(domains([3, 3, 3, 3, 3, 3]), EMPTY_PROFILE);
  assert.equal(r.score, 20);
  assert.equal(r.tier, 1);
});

test("the biggest gap is the dimension with the most weighted room to improve", () => {
  const r = assessProcurementTier(domains([5, 5, 5, 5, 5, 5]), { ...STRONG, taxCertificate: false });
  assert.equal(r.biggestGap, "Compliance");
});