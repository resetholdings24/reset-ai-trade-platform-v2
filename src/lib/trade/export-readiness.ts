// Export readiness on the common 1-4 levels. Plain rules, no AI.
// Wraps the existing assessment result without changing its Green/Amber/Red rating.

export type ExportLevel = 1 | 2 | 3 | 4;

export const EXPORT_LABELS = {
  1: "Pre-Export Foundation",
  2: "Developing",
  3: "Near-Ready",
  4: "Export-Ready",
} as const;

// Proposal: minimum overall score (0-100) for each level.
export const EXPORT_CUTOFFS = { 2: 35, 3: 50, 4: 75 } as const;

export const EXPORT_RULE = {
  financialKey: "financial",
  minFinancial: 3,
  minAnyDimension: 2,
} as const;

export type ExportDimension = { key: string; name: string; score: number };

export type ExportReadiness = {
  level: ExportLevel;
  label: string;
  score: number;
  /** True when the score alone would reach a higher level than the gates allow. */
  cappedByGate: boolean;
  /** Plain-language requirements for the next level. */
  toReachNext: string[];
  nextFocus: string | null;
};

function show(n: number): string {
  return (Math.floor(n * 10) / 10).toFixed(1);
}

export function assessExportReadiness(input: {
  overallScore: number;
  dimensions: ExportDimension[];
}): ExportReadiness {
  const { overallScore: score, dimensions } = input;

  let scoreLevel: ExportLevel = 1;
  if (score >= EXPORT_CUTOFFS[4]) scoreLevel = 4;
  else if (score >= EXPORT_CUTOFFS[3]) scoreLevel = 3;
  else if (score >= EXPORT_CUTOFFS[2]) scoreLevel = 2;

  const gateIssues: string[] = [];
  if (dimensions.length > 0) {
    const financial = dimensions.find((d) => d.key === EXPORT_RULE.financialKey);
    if (!financial) {
      gateIssues.push("Financial Readiness has not been assessed.");
    } else if (financial.score < EXPORT_RULE.minFinancial) {
      gateIssues.push(
        `${financial.name} is ${show(financial.score)}; it needs to be at least ${EXPORT_RULE.minFinancial}.`,
      );
    }
    for (const d of dimensions) {
      if (d.key === EXPORT_RULE.financialKey) continue;
      if (d.score < EXPORT_RULE.minAnyDimension) {
        gateIssues.push(
          `${d.name} is ${show(d.score)}; every dimension needs to be at least ${EXPORT_RULE.minAnyDimension}.`,
        );
      }
    }
  }

  const cappedByGate = scoreLevel === 4 && gateIssues.length > 0;
  const level: ExportLevel = cappedByGate ? 3 : scoreLevel;

  const toReachNext: string[] = [];
  if (level < 4) {
    const next = (level + 1) as 2 | 3 | 4;
    if (scoreLevel < next) {
      toReachNext.push(`Raise your overall score from ${show(score)} to ${EXPORT_CUTOFFS[next]}.`);
    }
    if (next === 4) toReachNext.push(...gateIssues);
  }

  const lowest =
    dimensions.length === 0 ? null : dimensions.reduce((a, b) => (b.score < a.score ? b : a));

  return {
    level,
    label: EXPORT_LABELS[level],
    score,
    cappedByGate,
    toReachNext,
    nextFocus: lowest ? `${lowest.name} (${show(lowest.score)})` : null,
  };
}