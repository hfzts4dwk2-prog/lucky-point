function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
}
function b64(bytes) {
  let s = ""; new Uint8Array(bytes).forEach(b => s += String.fromCharCode(b));
  return btoa(s);
}
async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode(salt), iterations: 150000, hash: "SHA-256" }, key, 256);
  return b64(bits);
}
export async function onRequestPost({ request, env }) {
  try {
    const { name, email, password } = await request.json();
    if (!name || !email || !password || password.length < 8) return json({ error: "Укажите имя, email и пароль не короче 8 символов." }, 400);
    const normalized = String(email).trim().toLowerCase();
    const id = crypto.randomUUID();
    const salt = crypto.randomUUID();
    const password_hash = salt + ":" + await hashPassword(password, salt);
    await env.DB.prepare("INSERT INTO users (id,name,email,password_hash) VALUES (?,?,?,?)")
      .bind(id, String(name).trim(), normalized, password_hash).run();
    return json({ ok: true, message: "Аккаунт создан. Теперь войдите в систему." }, 201);
  } catch (e) {
    return json({ error: "Не удалось создать аккаунт. Возможно, этот email уже зарегистрирован." }, 400);
  }
}
