import { useEffect, useState } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { AccountPanel } from "@/components/auth/account-panel";
import { loadUserState } from "@/lib/app-data/user-state";
import { assessCapability } from "@/lib/trade/capability-level";
import type { BSCEvaluationResult } from "@/lib/trade/types";

const linkClass =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-accent/40 bg-elevated px-4 text-sm font-medium text-fg transition-colors hover:bg-surface";

function oneDecimal(n: number): string {
  return (Math.floor(n * 10) / 10).toFixed(1);
}

function Card({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-surface p-5">
      <p className="text-xs font-medium tracking-wide text-subtle uppercase">{label}</p>
      <div className="mt-2">{children}</div>
    </section>
  );
}

export function Today() {
  const { user, isPending } = useCurrentUserState();
  const userId = user?.id ?? null;
  const [result, setResult] = useState<BSCEvaluationResult | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!userId) {
      setResult(null);
      setLoaded(false);
      return;
    }
    let cancelled = false;
    loadUserState({ data: { key: "bscResult" } })
      .then(({ json }) => {
        if (cancelled) return;
        const parsed = json ? (JSON.parse(json) as BSCEvaluationResult | null) : null;
        setResult(parsed && Array.isArray(parsed.domains) ? parsed : null);
        setLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

    const rawFirst = user?.displayName?.split(" ")[0] ?? null;
  const firstName = rawFirst && rawFirst === rawFirst.toUpperCase() ? rawFirst.charAt(0) + rawFirst.slice(1).toLowerCase() : rawFirst;
  const a = result ? assessCapability(result.domains) : null;

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8 text-fg lg:py-12">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">RESET</h1>
          <p className="text-sm text-muted">Sustainable Small Business Support</p>
        </div>
        <a href="/ask" className="text-sm text-muted underline underline-offset-4 hover:text-fg">
          Ask
        </a>
      </header>

      <div className="mt-8 space-y-4">
        {isPending ? <p className="text-sm text-muted">Checking sign-in…</p> : null}

        {!isPending && !user ? (
          <Card label="Welcome">
            <p className="font-display text-xl font-medium">Let us help your business grow.</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Sign in to save your progress and see exactly where you stand and what to do next. Everything starts
              from where you are today.
            </p>
                       <div className="mt-4">
              <AccountPanel />
            </div>
          </Card>
        ) : null}

        {user ? (
          <p className="font-display text-xl font-medium">Hello{firstName ? `, ${firstName}` : ""}.</p>
        ) : null}

        {user && !loaded ? <p className="text-sm text-muted">Loading your progress…</p> : null}

        {user && loaded && !a ? (
          <Card label="Your next step">
            <p className="font-display text-xl font-medium">Find out where your business stands</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              A short evaluation across six areas of your business. About ten minutes. There are no wrong answers, and
              it shows you what to work on first.
            </p>
            <a href="/ask" className={`${linkClass} mt-4`}>
              Start in Ask
            </a>
          </Card>
        ) : null}

        {a && result ? (
          <>
            <Card label="Your next step">
              {a.certificationReady ? (
                <>
                  <p className="font-display text-xl font-medium">You meet the certification rule</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Why: your average is {oneDecimal(a.average)} out of 5, Financial Capability is at least 3, and no
                    area is below 2. Next comes monitoring: repeating your evaluation over 3 to 6 months with
                    independent verification.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display text-xl font-medium">Work on {a.nextFocus}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">Why: {a.blockers[0]}</p>
                </>
              )}
              <a href="/ask" className={`${linkClass} mt-4`}>
                Open your pathway in Ask
              </a>
            </Card>

            <Card label="My progress">
              <p className="font-display text-2xl font-medium tabular-nums">
                Level {a.level} <span className="text-base text-muted">of 4 · {a.label}</span>
              </p>
              <div className="mt-4 space-y-3">
                {result.domains.map((d) => (
                  <div key={d.key}>
                    <div className="mb-1 flex justify-between text-xs text-muted">
                      <span>{d.name}</span>
                      <span className="tabular-nums">{d.score}/5</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-border">
                      <div className="h-full bg-accent" style={{ width: `${(d.score / 5) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card label="My credentials">
              <p className="text-sm font-medium">BSC Bankability Certificate</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {a.certificationReady
                  ? "Eligible. Issuing it needs the monitoring phase and RESET's certification process."
                  : "Not yet eligible. Your next step above shows what stands in the way."}
              </p>
            </Card>
          </>
        ) : null}
        {user ? (
          <Card label="Procurement readiness">
            <p className="text-sm leading-relaxed text-muted">
              See your procurement tier and exactly what it takes to reach the next one.
            </p>
            <a href="/procurement" className={`${linkClass} mt-4`}>
              Open procurement tier
            </a>
          </Card>
        ) : null}
                {user ? (
          <Card label="Skills">
            <p className="text-sm leading-relaxed text-muted">
              Plan your learning path and build your digital confidence.
            </p>
            <a href="/skills" className={`${linkClass} mt-4`}>
              Open my skills path
            </a>
          </Card>
        ) : null}
        {user ? (
      <Card label="Have a question?">
            <a href="/ask" className={linkClass}>
              Ask anything
            </a>
          </Card>
        ) : null}
      </div>
          {user ? (
        <div className="mt-4 rounded-xl border border-border bg-surface p-4">
          <AccountPanel />
        </div>
      ) : null}
    </main>
  );
}