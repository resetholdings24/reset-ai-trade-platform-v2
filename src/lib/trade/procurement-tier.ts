// Procurement tier (1-4). Plain rules, no AI. Weights from the Procurement Engine
// specification; cut-offs and checklist scales are proposals to confirm.
import { assessCapability, type DomainScore } from "./capability-level.ts";

export type ProcurementProfile = {
  businessRegistered: boolean;
  hasTRN: boolean;
  hasOperatingLicences: boolean;
  taxCertificate: boolean;
  integrityDeclaration: boolean;
  regulatoryPermits: boolean;
  insuranceInPlace: boolean;
  contractsWon: number;
  referencesCount: number;
  describedProducts: boolean;
  ownersRecorded: boolean;
  capacityRecorded: boolean;
  customersRecorded: boolean;
  certificationsRecorded: boolean;
};

export const EMPTY_PROFILE: ProcurementProfile = {
  businessRegistered: false,
  hasTRN: false,
  hasOperatingLicences: false,
  taxCertificate: false,
  integrityDeclaration: false,
  regulatoryPermits: false,
  insuranceInPlace: false,
  contractsWon: 0,
  referencesCount: 0,
  describedProducts: false,
  ownersRecorded: false,
  capacityRecorded: false,
  customersRecorded: false,
  certificationsRecorded: false,
};

export const TIER_LABELS = {
  1: "Emerging",
  2: "Developing",
  3: "Established",
  4: "Procurement-Ready",
} as const;

export const WEIGHTS = {
  registration: 0.15,
  compliance: 0.2,
  financial: 0.2,
  technicalManagement: 0.2,
  trackRecord: 0.15,
  profile: 0.1,
} as const;

// Proposal: minimum composite score (0-100) for each tier.
export const TIER_CUTOFFS = { 2: 40, 3: 60, 4: 80 } as const;

export type Tier = 1 | 2 | 3 | 4;

export type Dimension = { key: string; name: string; weight: number; score: number };

export type ProcurementAssessment = {
  tier: Tier;
  label: string;
  score: number;
  scoreTier: Tier;
  gateTier: Tier;
  dimensions: Dimension[];
  nextTier: Tier | null;
  /** Plain-language requirements for the next tier. */
  toReachNext: string[];
  biggestGap: string | null;
};

function checklist(items: boolean[]): number {
  return (items.filter(Boolean).length / items.length) * 100;
}

// 1-5 domain score to 0-100.
function domainToPercent(domains: DomainScore[], keys: string[]): number {
  const found = domains.filter((d) => keys.includes(d.key));
  if (found.length === 0) return 0;
  const avg = found.reduce((a, d) => a + d.score, 0) / found.length;
  return Math.max(0, Math.min(100, ((avg - 1) / 4) * 100));
}

function floorOne(n: number): number {
  return Math.floor(n * 10) / 10;
}

export function assessProcurementTier(domains: DomainScore[], p: ProcurementProfile): ProcurementAssessment {
  const capability = domains.length > 0 ? assessCapability(domains) : null;

  const trackRecord =
    (Math.min(p.contractsWon, 5) / 5) * 100 * 0.7 + (Math.min(p.referencesCount, 3) / 3) * 100 * 0.3;

  const dimensions: Dimension[] = [
    {
      key: "registration",
      name: "Registration and legal",
      weight: WEIGHTS.registration,
      score: checklist([p.businessRegistered, p.hasTRN, p.hasOperatingLicences]),
    },
    {
      key: "compliance",
      name: "Compliance",
      weight: WEIGHTS.compliance,
      score: checklist([p.taxCertificate, p.integrityDeclaration, p.regulatoryPermits, p.insuranceInPlace]),
    },
    {
      key: "financial",
      name: "Financial capability",
      weight: WEIGHTS.financial,
      score: domainToPercent(domains, ["financial"]),
    },
    {
      key: "technicalManagement",
      name: "Technical and management capacity",
      weight: WEIGHTS.technicalManagement,
      score: domainToPercent(domains, ["technology", "management", "organisational_systems"]),
    },
    { key: "trackRecord", name: "Procurement track record", weight: WEIGHTS.trackRecord, score: trackRecord },
    {
      key: "profile",
      name: "Business profile completeness",
      weight: WEIGHTS.profile,
      score: checklist([
        p.describedProducts,
        p.ownersRecorded,
        p.capacityRecorded,
        p.customersRecorded,
        p.certificationsRecorded,
      ]),
    },
  ];

  const total = dimensions.reduce((acc, d) => acc + d.score * d.weight, 0);

  let scoreTier: Tier = 1;
  if (total >= TIER_CUTOFFS[4]) scoreTier = 4;
  else if (total >= TIER_CUTOFFS[3]) scoreTier = 3;
  else if (total >= TIER_CUTOFFS[2]) scoreTier = 2;

  const gates: { tier: 2 | 3 | 4; ok: boolean; message: string }[] = [
    {
      tier: 2,
      ok: p.businessRegistered && p.taxCertificate,
      message: "Register the business and hold a valid tax compliance certificate.",
    },
    {
      tier: 3,
      ok: capability !== null && capability.level >= 3,
      message: "Complete the BSC evaluation and reach Bankable (an average of 3.0 or higher).",
    },
    { tier: 3, ok: p.contractsWon >= 2, message: "Win at least 2 contracts." },
    {
      tier: 4,
      ok: capability?.certificationReady === true,
      message: "Meet the full BSC certification rule (Financial Capability at least 3, no domain below 2).",
    },
    { tier: 4, ok: p.contractsWon >= 5, message: "Win at least 5 contracts." },
  ];

  let gateTier: Tier = 1;
  for (const t of [2, 3, 4] as const) {
    if (gates.filter((g) => g.tier === t).every((g) => g.ok)) gateTier = t;
    else break;
  }

  const tier = Math.min(scoreTier, gateTier) as Tier;
  const nextTier: Tier | null = tier < 4 ? ((tier + 1) as Tier) : null;

  const toReachNext: string[] = [];
  if (nextTier) {
    for (const g of gates) if (g.tier === nextTier && !g.ok) toReachNext.push(g.message);
    const needed = TIER_CUTOFFS[nextTier as 2 | 3 | 4];
    if (total < needed) {
      toReachNext.push(`Raise your overall score from ${floorOne(total).toFixed(1)} to ${needed}.`);
    }
  }

  const gap = dimensions.reduce((a, d) => ((100 - d.score) * d.weight > (100 - a.score) * a.weight ? d : a));
  const biggestGap = gap.score < 100 ? gap.name : null;

  return {
    tier,
    label: TIER_LABELS[tier],
    score: floorOne(total),
    scoreTier,
    gateTier,
    dimensions,
    nextTier,
    toReachNext,
    biggestGap,
  };
}