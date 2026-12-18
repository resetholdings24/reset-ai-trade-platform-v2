import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { searchTedNotices, type TedFeedResult } from "@/lib/ted/search";
import { Badge } from "@/components/ui/badge";

function errorMessage(err: unknown): string {
  const signedOut =
    err instanceof Error && (err.name === "UnauthorizedError" || /unauthori[sz]ed/i.test(err.message));
  return signedOut
    ? "Please sign in to see live TED notices."
    : "TED notices could not be loaded just now. Try again in a moment.";
}

export function TedFeed() {
  const [data, setData] = useState<TedFeedResult | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    searchTedNotices()
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err: unknown) => {
        if (!cancelled) setFailure(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (failure) {
    return (
      <div className="rounded-xl border border-border bg-surface p-5">
        <p className="text-sm font-medium">Live TED feed</p>
        <p className="mt-2 text-sm text-muted">{failure}</p>
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-muted">Loading live notices from TED…</p>;
  }

  if (!data.ok) {
    return (
      <div className="rounded-xl border border-border bg-surface p-5">
        <p className="text-sm font-medium">Live TED feed</p>
        <p className="mt-2 text-sm text-muted">{data.error}</p>
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium">Live TED notices</p>
        <Badge>Live feed</Badge>
      </div>
      <p className="mt-1 text-xs text-muted">
        {data.queryLabel}. {data.total} matches. Always confirm eligibility and deadlines on the notice.
      </p>
      <ul className="mt-4 space-y-3">
        {data.notices.map((n) => (
          <li key={n.id}>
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
                {n.buyer}
                {n.country ? ` · ${n.country}` : ""}
                {n.published ? ` · ${n.published}` : ""} · {n.id}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
