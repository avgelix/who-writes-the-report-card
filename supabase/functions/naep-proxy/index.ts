// naep-proxy: forwards a small, whitelisted set of requests to the NAEP Data Service API,
// caches the answers for 7 days, and adds CORS headers so the GitHub Pages site can call it.
//
// GET /functions/v1/naep-proxy?mode=data&subject=mathematics&grade=4&subscale=MRPCM&variable=TOTAL&jurisdiction=NT,MA&stattype=MN:MN&Year=2024&ShowDetails=true
// GET /functions/v1/naep-proxy?mode=independentvariables&subject=mathematics&cohort=1&Year=2024
// GET /functions/v1/naep-proxy?mode=sigvs&subject=...&grade=..&subscale=..&variable=TOTAL&stattype=MN:MN&Year=2024&focal=MA&targets=AL,AK,...
//   sigvs = NAEP's own significance test of one state against many others, done in small batches.
//
// Deploy: supabase functions deploy naep-proxy --no-verify-jwt
// (publishable keys are not JWTs, so the platform JWT check is off; the function only proxies public NAEP data)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const NAEP = "https://www.nationsreportcard.gov/DataService/GetAdhocData.aspx";
const TTL_MS = 7 * 24 * 3600 * 1000;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};
const ALLOWED = ["subject", "grade", "subscale", "variable", "jurisdiction", "stattype", "Year", "ShowDetails", "cohort", "NAEPIDs", "categoryindex"];
const SAFE = /^[A-Za-z0-9,:+_ .-]{1,600}$/;

// server-side key for the cache table: the legacy service_role key, or the first new-style secret key
function serverKey(): string {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  try { return Object.values(JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"))[0] as string; } catch { return ""; }
}
const db = createClient(Deno.env.get("SUPABASE_URL")!, serverKey(), { auth: { persistSession: false } });

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" } });
}

// NAEP's VariableValues answers have unquoted labels; quote them so JSON.parse works
function repair(text: string) {
  return text.replace(/"Label":([^",}{][^,}]*)/g, (_m, v) => `"Label":${JSON.stringify(String(v).trim())}`);
}

async function naep(type: string, params: Record<string, string>) {
  const qs = new URLSearchParams({ type, ...params });
  const key = qs.toString();
  try {
    const { data: hit } = await db.from("naep_cache").select("body, fetched_at").eq("key", key).maybeSingle();
    if (hit && Date.now() - new Date(hit.fetched_at).getTime() < TTL_MS) return hit.body;
  } catch (_) { /* cache is optional */ }
  const r = await fetch(`${NAEP}?${key}`, { headers: { "Accept": "application/json" } });
  if (!r.ok) throw new Error(`NAEP ${r.status}`);
  const body = JSON.parse(repair(await r.text()));
  if (body.status !== 200) throw new Error(`NAEP status ${body.status}`);
  try { await db.from("naep_cache").upsert({ key, body, fetched_at: new Date().toISOString() }); } catch (_) { /* cache is optional */ }
  return body;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "GET") return json({ error: "GET only" }, 405);
  const u = new URL(req.url);
  const mode = u.searchParams.get("mode") || "data";
  const p: Record<string, string> = {};
  for (const k of ALLOWED) {
    const v = u.searchParams.get(k);
    if (v == null) continue;
    if (!SAFE.test(v)) return json({ error: `bad ${k}` }, 400);
    p[k] = v;
  }
  try {
    if (mode === "data") return json(await naep("data", p));
    if (mode === "independentvariables") return json(await naep("independentvariables", p));
    if (mode === "variablevalues") return json(await naep("VariableValues", p));
    if (mode === "sigvs") {
      const focal = u.searchParams.get("focal") || "";
      const targets = (u.searchParams.get("targets") || "").split(",").filter((t) => /^[A-Z]{2}$/.test(t) && t !== focal);
      if (!/^[A-Z]{2}$/.test(focal) || !targets.length) return json({ error: "focal and targets required" }, 400);
      // NAEP compares every pair in the list, so keep each call small: focal + 5 targets
      const groups: string[][] = [];
      for (let i = 0; i < targets.length; i += 5) groups.push(targets.slice(i, i + 5));
      const out: unknown[] = [];
      for (let i = 0; i < groups.length; i += 4) {
        const batch = await Promise.all(groups.slice(i, i + 4).map((g) =>
          naep("sigacrossjuris", { ...p, jurisdiction: [focal, ...g].join(",") }).catch(() => ({ result: [] }))));
        // deno-lint-ignore no-explicit-any
        batch.forEach((b: any) => (b.result || []).forEach((r: any) => { if (r.focalJurisdiction === focal) out.push(r); }));
      }
      return json({ status: 200, result: out });
    }
    return json({ error: "unknown mode" }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 502);
  }
});
