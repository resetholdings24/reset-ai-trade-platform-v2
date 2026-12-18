import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";

// Only these keys can be stored. Add a key here when a new module needs saving.
export const USER_STATE_KEYS = [
  "bscResult",
  "adoptedTools",
  "completedCourses",
  "businessProfile",
    "listings",
    "procurementProfile",
  "skillsPlan",
] as const;

const MAX_JSON_CHARS = 100_000;

const keySchema = z.object({ key: z.enum(USER_STATE_KEYS) });
const saveSchema = keySchema.extend({ json: z.string().max(MAX_JSON_CHARS) });

export const loadUserState = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => keySchema.parse(input))
  .handler(async ({ data, context }): Promise<{ json: string | null }> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ value: unknown }>`
      select value from user_app_state
      where user_id = ${context.userId} and key = ${data.key}
    `;
    if (rows.length === 0) return { json: null };
    return { json: JSON.stringify(rows[0].value) };
  });

export const saveUserState = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => saveSchema.parse(input))
  .handler(async ({ data, context }): Promise<{ ok: true }> => {
    JSON.parse(data.json); // reject anything that isn't valid JSON
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`
      insert into user_app_state (user_id, key, value, updated_at)
      values (${context.userId}, ${data.key}, ${data.json}::jsonb, now())
      on conflict (user_id, key)
      do update set value = excluded.value, updated_at = now()
    `;
    return { ok: true };
  });
