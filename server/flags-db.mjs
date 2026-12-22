/**
 * Durable planet-flag storage in Supabase, over its REST API (no SDK needed).
 * Off unless SUPABASE_URL and SUPABASE_SECRET_KEY are both set.
 * Schema: supabase/planet_flags.sql
 */
const URL_BASE = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SECRET_KEY = (process.env.SUPABASE_SECRET_KEY || "").trim();
const TIMEOUT_MS = 10_000;

export const dbEnabled = Boolean(URL_BASE && SECRET_KEY);

async function request(query, init = {}) {
  const res = await fetch(`${URL_BASE}/rest/v1/planet_flags${query}`, {
    ...init,
    headers: {
      apikey: SECRET_KEY,
      "Content-Type": "application/json",
      ...init.headers,
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Supabase ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  return res;
}

/** @returns {Promise<{planetId: string, text: string, authorId: string, updatedAt: number}[]>} */
export async function fetchFlags() {
  const res = await request("?select=planet_id,text,author_id,updated_at");
  return (await res.json()).map((row) => ({
    planetId: row.planet_id,
    text: row.text,
    authorId: row.author_id,
    updatedAt: Date.parse(row.updated_at),
  }));
}

/** Insert or replace the current flag of each planet. */
export async function upsertFlags(flags) {
  await request("?on_conflict=planet_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(
      flags.map((f) => ({
        planet_id: f.planetId,
        text: f.text,
        author_id: f.authorId,
        updated_at: new Date(f.updatedAt).toISOString(),
      })),
    ),
  });
}
