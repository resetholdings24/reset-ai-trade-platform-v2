import { assessCapability, type DomainScore } from "@/lib/trade/capability-level";

export function CapabilityCard({ domains }: { domains: DomainScore[] }) {
  const a = assessCapability(domains);
  const tone =
    a.level >= 3
      ? "text-status-green border-status-green/40"
      : a.level === 2
        ? "text-status-amber border-status-amber/40"
        : "text-status-red border-status-red/40";

  return (
    <section className="mt-5 rounded-lg border border-border p-4" aria-label="Capability level">
      <p className="text-xs font-medium tracking-wide text-subtle uppercase">Capability level</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <p className="font-display text-2xl font-medium tabular-nums">
          Level {a.level} <span className="text-base text-muted">of 4</span>
        </p>
        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${tone}`}>{a.label}</span>
      </div>
      {a.certificationReady ? (
        <p className="mt-3 text-sm leading-relaxed">
          You meet the certification rule: an average of 3.0 or higher, Financial Capability of at least 3, and no
          domain below 2.
        </p>
      ) : (
        <div className="mt-3">
          <p className="text-sm font-medium">Not yet certification-ready. What stands in the way:</p>
          <ul className="mt-2 space-y-2 text-sm leading-relaxed">
            {a.blockers.map((b) => (
              <li key={b} className="flex gap-2">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {a.nextFocus ? <p className="mt-3 text-xs text-muted">Best next focus: {a.nextFocus}</p> : null}
    </section>
  );
}