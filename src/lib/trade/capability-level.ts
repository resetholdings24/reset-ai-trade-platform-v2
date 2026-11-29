// Common capability level (1-4) and the certification rule.
// Plain rules, no AI. Same input always gives the same output.

export type CapabilityLevel = 1 | 2 | 3 | 4;

export const LEVEL_LABELS = {
  1: "Not Ready",
  2: "Developing",
  3: "Bankable",
  4: "Strong",
} as const;

// Certification rule (decisions D11, D12, D13).
export const CERTIFICATION_RULE = {
  minAverage: 3,
  financialKey: "financial",
  minFinancial: 3,
  minAnyDomain: 2,
} as const;

export type DomainScore = { key: string; name: string; score: number };

export type CapabilityAssessment = {
  level: CapabilityLevel;
  label: string;
  average: number;
  certificationReady: boolean;
  /** Plain-language reasons the business is not yet certification-ready. */
  blockers: string[];
  /** The lowest-scoring domain, as a sensible next focus. */
  nextFocus: string | null;
};

// Show one decimal without ever rounding up across a boundary (2.99 must not read 3.0).
function show(n: number): string {
  return (Math.floor(n * 10) / 10).toFixed(1);
}

export function assessCapability(domains: DomainScore[]): CapabilityAssessment {
  const n = domains.length;
  const sum = domains.reduce((acc, d) => acc + d.score, 0);
  const average = n === 0 ? 0 : sum / n;

  // Compare sums, not averages, so boundaries are exact.
  let level: CapabilityLevel = 1;
  if (n > 0) {
    if (sum >= 4 * n) level = 4;
    else if (sum >= 3 * n) level = 3;
    else if (sum >= 2 * n) level = 2;
  }

  const blockers: string[] = [];
  if (n === 0) {
    blockers.push("No domains have been assessed yet.");
  } else {
    if (sum < CERTIFICATION_RULE.minAverage * n) {
      blockers.push(
        `Overall average is ${show(average)} out of 5; certification needs ${CERTIFICATION_RULE.minAverage.toFixed(1)} or higher.`,
      );
    }
    const financial = domains.find((d) => d.key === CERTIFICATION_RULE.financialKey);
    if (!financial) {
      blockers.push("Financial Capability has not been assessed.");
    } else if (financial.score < CERTIFICATION_RULE.minFinancial) {
      blockers.push(
        `${financial.name} is ${show(financial.score)}; it needs to be at least ${CERTIFICATION_RULE.minFinancial}.`,
      );
    }
    for (const d of domains) {
      if (d.key === CERTIFICATION_RULE.financialKey) continue;
      if (d.score < CERTIFICATION_RULE.minAnyDomain) {
        blockers.push(
          `${d.name} is ${show(d.score)}; every domain needs to be at least ${CERTIFICATION_RULE.minAnyDomain}.`,
        );
      }
    }
  }

  const lowest = n === 0 ? null : domains.reduce((a, b) => (b.score < a.score ? b : a));

  return {
    level,
    label: LEVEL_LABELS[level],
    average,
    certificationReady: n > 0 && blockers.length === 0,
    blockers,
    nextFocus: lowest ? `${lowest.name} (${show(lowest.score)})` : null,
  };
}