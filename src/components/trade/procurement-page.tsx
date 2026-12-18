import { useEffect, useMemo, useState } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { loadUserState, saveUserState } from "@/lib/app-data/user-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TedFeed } from "@/components/trade/ted-feed";
import { MdbFeed } from "@/components/trade/mdb-feed";
import { assessProcurementTier, EMPTY_PROFILE, type ProcurementProfile } from "@/lib/trade/procurement-tier";
import type { BSCEvaluationResult } from "@/lib/trade/types";

type BoolKey = Exclude<keyof ProcurementProfile, "contractsWon" | "referencesCount">;

const GROUPS: { title: string; items: { key: BoolKey; label: string }[] }[] = [
  {
    title: "Registration",
    items: [
      { key: "businessRegistered", label: "My business is registered" },
      { key: "hasTRN", label: "I have a Taxpayer Registration Number (TRN)" },
      { key: "hasOperatingLicences", label: "I hold the licences my sector requires" },
    ],
  },
  {
    title: "Compliance",
    items: [
      { key: "taxCertificate", label: "I have a valid tax compliance certificate" },
      { key: "integrityDeclaration", label: "I can sign an integrity and conflict-of-interest declaration" },
      { key: "regulatoryPermits", label: "My regulatory permits are in place (health, safety, environment)" },
      { key: "insuranceInPlace", label: "I have the insurance buyers ask for" },
    ],
  },
  {
    title: "Business profile",
    items: [
      { key: "describedProducts", label: "I can describe my products and services clearly" },
      { key: "ownersRecorded", label: "Owner and director details are recorded" },
      { key: "capacityRecorded", label: "I know my staff numbers, equipment and capacity" },
      { key: "customersRecorded", label: "I can name my key customers and markets" },
      { key: "certificationsRecorded", label: "My certifications and standards are listed" },
    ],
  },
];

function Card({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-surface p-5">
      <p className="text-xs font-medium tracking-wide text-subtle uppercase">{label}</p>
      <div className="mt-2">{children}</div>
    </section>
  );
}

export function ProcurementPage() {
  const { user, isPending } = useCurrentUserState();
  const userId = user?.id ?? null;
  const [bsc, setBsc] = useState<BSCEvaluationResult | null>(null);
  const [profile, setProfile] = useState<ProcurementProfile>(EMPTY_PROFILE);
  const [loaded, setLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [showTenders, setShowTenders] = useState(false);

  useEffect(() => {
    if (!userId) {
      setLoaded(false);
      return;
    }
    let cancelled = false;
    Promise.all([
      loadUserState({ data: { key: "bscResult" } }),
      loadUserState({ data: { key: "procurementProfile" } }),
    ])
      .then(([b, p]) => {
        if (cancelled) return;
        const parsedB = b.json ? (JSON.parse(b.json) as BSCEvaluationResult | null) : null;
        setBsc(parsedB && Array.isArray(parsedB.domains) ? parsedB : null);
        const parsedP = p.json ? (JSON.parse(p.json) as Partial<ProcurementProfile> | null) : null;
        setProfile({ ...EMPTY_PROFILE, ...(parsedP ?? {}) });
        setLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadFailed(true);
        setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const result = useMemo(() => assessProcurementTier(bsc?.domains ?? [], profile), [bsc, profile]);

  function setBool(key: BoolKey, value: boolean) {
    setProfile((p) => ({ ...p, [key]: value }));
    setStatus("idle");
  }

  function setCount(key: "contractsWon" | "referencesCount", raw: string) {
    const n = Math.max(0, Math.floor(Number(raw) || 0));
    setProfile((p) => ({ ...p, [key]: n }));
    setStatus("idle");
  }

  async function save() {
    setStatus("saving");
    try {
      await saveUserState({ data: { key: "procurementProfile", json: JSON.stringify(profile) } });
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  const tone =
    result.tier >= 3
      ? "text-status-green border-status-green/40"
      : result.tier === 2
        ? "text-status-amber border-status-amber/40"
        : "text-status-red border-status-red/40";

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8 text-fg lg:py-12">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">Procurement tier</h1>
          <p className="text-sm text-muted">Where you stand to win contracts, and what to do next</p>
        </div>
        <a href="/" className="text-sm text-muted underline underline-offset-4 hover:text-fg">
          Home
        </a>
      </header>

      <div className="mt-8 space-y-4">
        {isPending ? <p className="text-sm text-muted">Checking sign-in…</p> : null}
        {!isPending && !user ? (
          <Card label="Sign in">
            <p className="text-sm text-muted">Sign in on the home page to see and save your procurement tier.</p>
            <a href="/" className="mt-3 inline-block text-sm underline underline-offset-4">
              Go to the home page
            </a>
          </Card>
        ) : null}

        {user && !loaded ? <p className="text-sm text-muted">Loading…</p> : null}
        {user && loadFailed ? (
          <p role="alert" className="text-sm text-status-red">
            We couldn't load your saved answers, so saving is switched off to protect them. Please reload.
          </p>
        ) : null}

        {user && loaded ? (
          <>
            <Card label="Your tier">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-display text-2xl font-medium tabular-nums">
                  Tier {result.tier} <span className="text-base text-muted">of 4</span>
                </p>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${tone}`}>{result.label}</span>
              </div>
              <p className="mt-2 text-sm text-muted">Overall score {result.score.toFixed(1)} out of 100</p>
              {result.scoreTier > result.gateTier ? (
                <p className="mt-2 text-sm leading-relaxed">
                  Your score would support Tier {result.scoreTier}, but some requirements below are holding you at
                  Tier {result.tier}.
                </p>
              ) : null}
              <div className="mt-4 space-y-3">
                {result.dimensions.map((d) => (
                  <div key={d.key}>
                    <div className="mb-1 flex justify-between text-xs text-muted">
                      <span>
                        {d.name} ({Math.round(d.weight * 100)}%)
                      </span>
                      <span className="tabular-nums">{Math.round(d.score)}/100</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-border">
                      <div className="h-full bg-accent" style={{ width: `${d.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              {!bsc ? (
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Financial and technical scores come from your BSC evaluation, which you haven't completed yet.{" "}
                  <a href="/ask" className="underline underline-offset-4">
                    Start it in Ask
                  </a>
                  .
                </p>
              ) : null}
            </Card>

            {result.nextTier ? (
              <Card label={`To reach Tier ${result.nextTier}`}>
                {result.toReachNext.length === 0 ? (
                  <p className="text-sm text-muted">You meet the requirements. Keep building your record.</p>
                ) : (
                  <ul className="space-y-2 text-sm leading-relaxed">
                    {result.toReachNext.map((m) => (
                      <li key={m} className="flex gap-2">
                        <span className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {result.biggestGap ? (
                  <p className="mt-3 text-xs text-muted">Biggest room to improve: {result.biggestGap}</p>
                ) : null}
              </Card>
            ) : null}

            {GROUPS.map((g) => (
              <Card key={g.title} label={g.title}>
                <div className="space-y-1">
                  {g.items.map((item) => (
                    <label key={item.key} className="flex min-h-11 items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        className="size-4"
                        checked={profile[item.key]}
                        onChange={(e) => setBool(item.key, e.target.checked)}
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </Card>
            ))}

            <Card label="Track record">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm">
                  <span className="mb-1 block text-muted">Contracts you have won</span>
                  <Input
                    type="number"
                    min={0}
                    value={profile.contractsWon}
                    onChange={(e) => setCount("contractsWon", e.target.value)}
                  />
                </label>
                <label className="text-sm">
                  <span className="mb-1 block text-muted">Client references you can give</span>
                  <Input
                    type="number"
                    min={0}
                    value={profile.referencesCount}
                    onChange={(e) => setCount("referencesCount", e.target.value)}
                  />
                </label>
              </div>
            </Card>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" onClick={save} disabled={loadFailed || status === "saving"}>
                Save my answers
              </Button>
              {status === "saved" ? <span className="text-sm text-muted">Saved.</span> : null}
              {status === "error" ? <span className="text-sm text-status-red">Could not save. Try again.</span> : null}
            </div>

            <Card label="Live tenders">
              <p className="text-sm text-muted">
                Open notices from the EU (TED) and the World Bank, IDB and CDB. They load only when you ask,
                because each one calls an outside service.
              </p>
              {showTenders ? (
                <div className="mt-4 space-y-4">
                  <MdbFeed />
                  <TedFeed />
                </div>
              ) : (
                <Button type="button" className="mt-3" onClick={() => setShowTenders(true)}>
                  Show live tenders
                </Button>
              )}
            </Card>

            <p className="text-xs leading-relaxed text-subtle">
              This tier is based on what you tell us. It is not yet checked against company registries or tax
              records, so treat it as a guide, not a credential.
            </p>
          </>
        ) : null}
      </div>
    </main>
  );
}