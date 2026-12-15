// Daily allowance for live AI questions, per signed-in user.
// Counted in Neon with one atomic statement, so concurrent requests cannot exceed the limit.

const DEFAULT_LIMIT = 20;

export function dailyLimit(): number {
  const n = Number(process.env.AI_DAILY_LIMIT);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : DEFAULT_LIMIT;
}

export async function takeDailyAllowance(
  userId: string,
): Promise<{ allowed: boolean; limit: number }> {
  const limit = dailyLimit();
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<{ uses: number }>`
    insert into ai_usage (user_id, day, uses)
    values (${userId}, (now() at time zone 'America/Jamaica')::date, 1)
    on conflict (user_id, day)
    do update set uses = ai_usage.uses + 1
    where ai_usage.uses < ${limit}
    returning uses
  `;
  return { allowed: rows.length > 0, limit };
}