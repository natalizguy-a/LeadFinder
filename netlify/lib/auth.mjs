// Verifies the Supabase access token and reads the caller's role, on every request.
// Uses only the public URL + publishable key; row level security lets a user read their own profile.
import { json } from "./ai.mjs";

const URL_ = process.env.SUPABASE_URL || "https://qfigbsjiffsuoqoybxke.supabase.co";
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY || "sb_publishable_w8UD3SwUcPO6oryDHs9qdQ_-0WDaK98";

export async function requireUser(req, { role } = {}) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return { error: json(401, { error: "Sign in first." }) };
  const u = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: KEY, authorization: `Bearer ${token}` } });
  if (!u.ok) return { error: json(401, { error: "Your session expired. Sign in again." }) };
  const user = await u.json();
  if (!role) return { user };
  const p = await fetch(`${URL_}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=role`, {
    headers: { apikey: KEY, authorization: `Bearer ${token}` },
  });
  const rows = p.ok ? await p.json() : [];
  if (rows[0]?.role !== role) return { error: json(403, { error: "Only the super admin can do this." }) };
  return { user };
}
