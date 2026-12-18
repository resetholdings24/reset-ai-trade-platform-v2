import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import {
  searchMdbNotices,
  type MdbFeedResult,
  type MdbNotice,
  type MdbTerritory,
} from "@/lib/mdb/search";
import { Badge } from "@/components/ui/badge";

const ORDER: MdbNotice["source"][] = ["worldbank", "idb", "cdb"];

function errorMessage(err: unknown): string {
  const signedOut =
    err instanceof Error && (err.name === "UnauthorizedError" || /unauthori[sz]ed/i.test(err.message));
  return signedOut
    ? "Please sign in to see live development-bank notices."
    : "Development-bank notices could not be loaded just now. Try again in a moment.";
}

export function MdbFeed({ territory }: { territory?: MdbTerritory | null }) {
  const [data, setData] = useState<MdbFeedResult | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setFailure(null);
    searchMdbNotices({ data: { territory: territory ?? null } })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err: unknown) => {
        if (!cancelled) setFailure(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [territory]);

  if (failure) {
    return (
      <div className="rounded-xl border border-border bg-surface p-5">
        <p className="text-sm font-medium">Live development-bank notices</p>
        <p className="mt-2 text-sm text-muted">{failure}</p>
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-muted">Loading World Bank, IDB and CDB notices…</p>;
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium">Live development-bank notices</p>
        <Badge>Live feed</Badge>
      </div>
      <p className="mt-1 text-xs text-muted">
        World Bank and IDB are official open APIs. CDB is the bank’s public RSS. Confirm eligibility
        on the notice. Awards are mixed in — prefer invitations and EOIs.
      </p>
      <ul className="mt-3 space-y-1 text-xs text-muted">
        {data.sources.map((s) => (
          <li key={s.id}>
            <span className="font-medium text-fg">{s.label}</span>
            {s.ok ? ` — ${s.note}` : ` — ${s.note}`}
          </li>
        ))}
      </ul>
      {ORDER.map((source) => {
        const rows = data.notices.filter((n) => n.source === source);
        if (!rows.length) return null;
        return (
          <div key={source} className="mt-4">
            <p className="text-xs font-medium tracking-wide text-subtle uppercase">
              {rows[0].sourceLabel}
            </p>
            <ul className="mt-2 space-y-2">
              {rows.map((n) => (
                <li key={`${n.source}-${n.id}`}>
                  <a
                    href={n.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-lg border border-border px-3 py-3 hover:bg-elevated"
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium leading-relaxed">{n.title}</span>
                      <ExternalLink className="mt-0.5 size-4 shrink-0 text-subtle" />
                    </span>
                    <span className="mt-1 block text-xs text-muted">
                      {n.kind}
                      {n.country ? ` · ${n.country}` : ""}
                      {n.published ? ` · ${n.published}` : ""}
                      {n.project ? ` · ${n.project}` : ""}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {!data.notices.length ? (
        <p className="mt-3 text-sm text-muted">No notices came back. Try again in a few minutes.</p>
      ) : null}
    </section>
  );
}
