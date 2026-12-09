function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", ...headers } });
}
function b64(bytes) {
  let s = ""; new Uint8Array(bytes).forEach(b => s += String.fromCharCode(b));
  return btoa(s);
}
async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 150000, hash: "SHA-256" }, key, 256);
  return b64(bits);
}
export async function onRequestPost({ request, env }) {
  const { email, password } = await request.json();
  const user = await env.DB.prepare("SELECT id,name,email,password_hash FROM users WHERE email = ?").bind(String(email || "").trim().toLowerCase()).first();
  if (!user) return json({ error: "Неверный email или пароль." }, 401);
  const [salt, stored] = user.password_hash.split(":");
  if (await hashPassword(password || "", salt) !== stored) return json({ error: "Неверный email или пароль." }, 401);
  const token = crypto.randomUUID() + "." + crypto.randomUUID();
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  const tokenHash = b64(digest);
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL)").run();
  await env.DB.prepare("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)")
    .bind(tokenHash, user.id, new Date(Date.now() + 7*24*60*60*1000).toISOString()).run();
  return json({ ok: true, user: { id:user.id, name:user.name, email:user.email } }, 200, {
    "set-cookie": `lp_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`
  });
}
