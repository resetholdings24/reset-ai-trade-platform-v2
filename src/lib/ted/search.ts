import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export type TedNotice = {
  id: string;
  title: string;
  buyer: string;
  country: string;
  published: string;
  url: string;
};

export type TedFeedResult =
  | { ok: true; notices: TedNotice[]; total: number; fetchedAt: string; queryLabel: string }
  | { ok: false; notices: []; total: 0; fetchedAt: string; queryLabel: string; error: string };

const TED_URL = "https://api.ted.europa.eu/v3/notices/search";
const TTL_MS = 15 * 60 * 1000;
let cache: { at: number; result: TedFeedResult } | null = null;

function pickLang(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return pickLang(value[0]);
  if (typeof value === "object") {
    const rec = value as Record<string, unknown>;
    for (const k of ["eng", "en", "ENG"]) {
      if (rec[k]) return pickLang(rec[k]);
    }
    const first = Object.values(rec)[0];
    return pickLang(first);
  }
  return String(value);
}

function yyyymmdd(d: Date) {
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}

async function tedSearch(query: string, limit: number) {
  const res = await fetch(TED_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      query,
      fields: [
        "publication-number",
        "publication-date",
        "notice-title",
        "buyer-name",
        "organisation-country-buyer",
        "notice-type",
      ],
      limit,
      page: 1,
      scope: "ACTIVE",
    }),
    signal: AbortSignal.timeout(12000),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`TED ${res.status}`);
  }
  return JSON.parse(text) as {
    notices?: Record<string, unknown>[];
    totalNoticeCount?: number;
  };
}

function mapNotices(rows: Record<string, unknown>[]): TedNotice[] {
  return rows
    .map((n) => {
      const id = String(n["publication-number"] ?? "");
      if (!id) return null;
      const countries = n["organisation-country-buyer"];
      const country = Array.isArray(countries) ? String(countries[0] ?? "") : pickLang(countries);
      const published = String(n["publication-date"] ?? "").slice(0, 10);
      return {
        id,
        title: pickLang(n["notice-title"]) || `TED notice ${id}`,
        buyer: pickLang(n["buyer-name"]) || "Buyer not listed",
        country,
        published,
        url: `https://ted.europa.eu/en/notice/${id}`,
      } satisfies TedNotice;
    })
    .filter((n): n is TedNotice => n != null);
}

export const searchTedNotices = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async (): Promise<TedFeedResult> => {
  const now = Date.now();
  if (cache && now - cache.at < TTL_MS) return cache.result;

  const since = yyyymmdd(new Date(Date.now() - 180 * 24 * 60 * 60 * 1000));
  const caribbeanQuery = `(FT ~ "Caribbean" OR FT ~ "CARIFORUM") AND publication-date >= ${since}`;

  try {
    const data = await tedSearch(caribbeanQuery, 8);
    let notices = mapNotices(data.notices ?? []);
    let total = data.totalNoticeCount ?? notices.length;
    let queryLabel = "Caribbean / CARIFORUM mentions, last 6 months";

    if (notices.length < 3) {
      const recentSince = yyyymmdd(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000));
      const fallback = await tedSearch(`publication-date >= ${recentSince}`, 8);
      notices = mapNotices(fallback.notices ?? []);
      total = fallback.totalNoticeCount ?? notices.length;
      queryLabel = "Latest EU notices (Caribbean filter returned too few results)";
    }

    const result: TedFeedResult = {
      ok: true,
      notices,
      total,
      fetchedAt: new Date().toISOString(),
      queryLabel,
    };
    cache = { at: now, result };
    return result;
  } catch {
    const result: TedFeedResult = {
      ok: false,
      notices: [],
      total: 0,
      fetchedAt: new Date().toISOString(),
      queryLabel: "EU TED",
      error: "TED is not reachable just now. Open ted.europa.eu directly, then try this page again.",
    };
    return result;
  }
});
