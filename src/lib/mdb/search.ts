import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";

export type MdbNotice = {
  source: "worldbank" | "idb" | "cdb";
  sourceLabel: string;
  id: string;
  title: string;
  project: string;
  country: string;
  kind: string;
  published: string;
  url: string;
};

export type MdbFeedResult = {
  ok: boolean;
  notices: MdbNotice[];
  sources: { id: string; label: string; ok: boolean; note: string }[];
  fetchedAt: string;
};

// Only these territories are accepted, so the cache below cannot be grown with arbitrary input.
export const MDB_TERRITORIES = ["jamaica", "barbados", "trinidad", "guyana", "belize", "oecs"] as const;
export type MdbTerritory = (typeof MDB_TERRITORIES)[number];
const inputSchema = z.object({ territory: z.enum(MDB_TERRITORIES).nullish() });

const TTL_MS = 15 * 60 * 1000;
const cache = new Map<string, { at: number; result: MdbFeedResult }>();

const CARIBBEAN_IDB = [
  "JAMAICA",
  "BARBADOS",
  "TRINIDAD AND TOBAGO",
  "GUYANA",
  "BELIZE",
  "HAITI",
  "BAHAMAS",
  "SURINAME",
  "ANTIGUA AND BARBUDA",
  "DOMINICA",
  "GRENADA",
  "SAINT LUCIA",
  "SAINT VINCENT AND THE GRENADINES",
  "SAINT KITTS AND NEVIS",
  "DOMINICAN REPUBLIC",
];

const TERRITORY_TO_IDB: Record<string, string> = {
  jamaica: "JAMAICA",
  barbados: "BARBADOS",
  trinidad: "TRINIDAD AND TOBAGO",
  guyana: "GUYANA",
  belize: "BELIZE",
  oecs: "SAINT LUCIA",
};

const TERRITORY_TO_WB: Record<string, string> = {
  jamaica: "Jamaica",
  barbados: "Barbados",
  trinidad: "Trinidad",
  guyana: "Guyana",
  belize: "Belize",
  oecs: "Caribbean",
};

function headers() {
  return { Accept: "application/json", "User-Agent": "RESET-Trade/1.0" };
}

function sliceDate(value: string | undefined) {
  if (!value) return "";
  const iso = value.match(/\d{4}-\d{2}-\d{2}/);
  if (iso) return iso[0];
  return value.slice(0, 11);
}

async function fetchWorldBank(territory?: string | null): Promise<{ notices: MdbNotice[]; note: string }> {
  const focus = territory ? TERRITORY_TO_WB[territory] : null;
  const qterm = focus
    ? `${focus} OR Caribbean`
    : "Jamaica OR Barbados OR Guyana OR Belize OR Haiti OR Trinidad OR Caribbean";
  const url = `https://search.worldbank.org/api/v2/procnotices?format=json&rows=8&srt=noticedate&order=desc&qterm=${encodeURIComponent(qterm)}`;
  const res = await fetch(url, { headers: headers(), signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`World Bank ${res.status}`);
  const data = (await res.json()) as {
    total?: string;
    procnotices?: Record<string, string>[];
  };
  const rows = data.procnotices ?? [];
  const preferred = rows.filter((n) => !/award/i.test(n.notice_type ?? ""));
  const picked = (preferred.length >= 3 ? preferred : rows).slice(0, 6);
  return {
    note: `${data.total ?? picked.length} Caribbean-related notices`,
    notices: picked.map((n) => ({
      source: "worldbank" as const,
      sourceLabel: "World Bank",
      id: n.id,
      title: n.bid_description || n.project_name || n.id,
      project: n.project_name || "",
      country: n.project_ctry_name || "",
      kind: n.notice_type || "Notice",
      published: sliceDate(n.noticedate) || n.noticedate || "",
      url: `https://projects.worldbank.org/en/projects-operations/procurement-detail/${n.id}`,
    })),
  };
}

async function fetchIdb(territory?: string | null): Promise<{ notices: MdbNotice[]; note: string }> {
  const focus = territory ? TERRITORY_TO_IDB[territory] : null;
  const countries = focus
    ? [focus, ...CARIBBEAN_IDB.filter((c) => c !== focus)]
    : CARIBBEAN_IDB;
  const res = await fetch("https://data.iadb.org/api/3/action/datastore_search", {
    method: "POST",
    headers: { ...headers(), "Content-Type": "application/json" },
    signal: AbortSignal.timeout(12000),
    body: JSON.stringify({
      resource_id: "856aabfd-2c6a-48fb-a8b8-19f3ff443618",
      filters: { countryname: countries.slice(0, 8) },
      sort: "publicationdate desc",
      limit: 8,
    }),
  });
  if (!res.ok) throw new Error(`IDB ${res.status}`);
  const data = (await res.json()) as {
    success?: boolean;
    result?: { total?: number; records?: Record<string, unknown>[] };
  };
  if (!data.success) throw new Error("IDB query failed");
  const records = data.result?.records ?? [];
  const open = records.filter((r) => !/award/i.test(String(r.type ?? "")));
  const picked = (open.length >= 3 ? open : records).slice(0, 6);
  return {
    note: `${data.result?.total ?? picked.length} Caribbean notices in the open dataset`,
    notices: picked.map((r) => ({
      source: "idb" as const,
      sourceLabel: "IDB",
      id: String(r.noticeid || r.procurement_id || r._id),
      title: String(r.noticetitle || r.projectname || "IDB notice"),
      project: String(r.projectname || ""),
      country: String(r.countryname || ""),
      kind: String(r.type || "Notice"),
      published: sliceDate(String(r.publicationdate ?? "")),
      url: String(r.documenturl || r.proyecturl || "https://projectprocurement.iadb.org/en"),
    })),
  };
}

async function fetchCdb(): Promise<{ notices: MdbNotice[]; note: string }> {
  const res = await fetch("https://www.caribank.org/rss.xml", {
    headers: { Accept: "application/rss+xml, application/xml, text/xml", "User-Agent": "RESET-Trade/1.0" },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`CDB ${res.status}`);
  const xml = await res.text();
  const items: MdbNotice[] = [];
  const blocks = xml.split("<item").slice(1);
  for (const block of blocks) {
    const title = block.match(/<title>([^<]+)<\/title>/)?.[1]?.trim() ?? "";
    const link = block.match(/<link>([^<]+)<\/link>/)?.[1]?.trim() ?? "";
    const pub = block.match(/<pubDate>([^<]+)<\/pubDate>/)?.[1]?.trim() ?? "";
    if (!title || !link) continue;
    const isProc = link.includes("/procurement/");
    items.push({
      source: "cdb",
      sourceLabel: "CDB",
      id: link,
      title,
      project: isProc ? "CDB procurement notice" : "CDB update",
      country: "",
      kind: isProc ? "Procurement" : "News",
      published: pub ? new Date(pub).toISOString().slice(0, 10) : "",
      url: link,
    });
  }
  const proc = items.filter((n) => n.kind === "Procurement");
  const picked = (proc.length ? proc : items).slice(0, 6);
  return {
    note: "Official CDB RSS — procurement notices where tagged, otherwise latest updates",
    notices: picked,
  };
}

export const searchMdbNotices = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => inputSchema.parse(input))
  .handler(async ({ data }): Promise<MdbFeedResult> => {
    const key = data.territory ?? "all";
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < TTL_MS) return hit.result;

    const sources: MdbFeedResult["sources"] = [];
    const notices: MdbNotice[] = [];

    const jobs: [string, string, () => Promise<{ notices: MdbNotice[]; note: string }>][] = [
      ["worldbank", "World Bank", () => fetchWorldBank(data.territory)],
      ["idb", "IDB", () => fetchIdb(data.territory)],
      ["cdb", "CDB", () => fetchCdb()],
    ];

    const settled = await Promise.allSettled(jobs.map(([, , fn]) => fn()));
    settled.forEach((s, i) => {
      const [id, label] = jobs[i];
      if (s.status === "fulfilled") {
        notices.push(...s.value.notices);
        sources.push({ id, label, ok: true, note: s.value.note });
      } else {
        sources.push({
          id,
          label,
          ok: false,
          note: "This feed is not reachable just now. Use the bank’s own portal.",
        });
      }
    });

    const result: MdbFeedResult = {
      ok: notices.length > 0,
      notices,
      sources,
      fetchedAt: new Date().toISOString(),
    };
    cache.set(key, { at: Date.now(), result });
    return result;
  });
