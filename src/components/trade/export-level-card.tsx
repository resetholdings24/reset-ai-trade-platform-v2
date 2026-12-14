import { assessExportReadiness, type ExportDimension } from "@/lib/trade/export-readiness";

export function ExportLevelCard({
  overallScore,
  dimensions,
}: {
  overallScore: number;
  dimensions: ExportDimension[];
}) {
  const a = assessExportReadiness({ overallScore, dimensions });
  const tone =
    a.level >= 3
      ? "text-status-green border-status-green/40"
      : a.level === 2
        ? "text-status-amber border-status-amber/40"
        : "text-status-red border-status-red/40";

  return (
    <section className="mt-5 rounded-lg border border-border p-4" aria-label="Export readiness level">
      <p className="text-xs font-medium tracking-wide text-subtle uppercase">Export readiness level</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <p className="font-display text-2xl font-medium tabular-nums">
          Level {a.level} <span className="text-base text-muted">of 4</span>
        </p>
        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${tone}`}>{a.label}</span>
      </div>
      {a.cappedByGate ? (
        <p className="mt-3 text-sm leading-relaxed">
          Your score would support Export-Ready, but a requirement below is holding you at Near-Ready.
        </p>
      ) : null}
      {a.toReachNext.length > 0 ? (
        <div className="mt-3">
          <p className="text-sm font-medium">To reach the next level:</p>
          <ul className="mt-2 space-y-2 text-sm leading-relaxed">
            {a.toReachNext.map((m) => (
              <li key={m} className="flex gap-2">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-3 text-sm leading-relaxed">You meet the export readiness requirements.</p>
      )}
      {a.nextFocus ? <p className="mt-3 text-xs text-muted">Best next focus: {a.nextFocus}</p> : null}
    </section>
  );
}