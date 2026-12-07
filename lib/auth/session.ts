// Admin session: a signed token stored in an HttpOnly cookie.
// Uses Web Crypto so it works both in middleware (Edge) and on the server.

export const SESSION_COOKIE = "admin_session";
export const SESSION_HOURS = 8;

const encoder = new TextEncoder();

const toBase64Url = (bytes: Uint8Array) => {
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromBase64Url = (value: string) => {
  const b64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(b64 + "===".slice((b64.length + 3) % 4));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
};

const sign = async (data: string, secret: string) => {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return toBase64Url(new Uint8Array(signature));
};

// Compares two strings without leaking timing information
const safeEqual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

export const createSessionToken = async (email: string) => {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is missing in .env.local");

  const payload = toBase64Url(
    encoder.encode(
      JSON.stringify({ e: email, x: Date.now() + SESSION_HOURS * 3600 * 1000 })
    )
  );
  return `${payload}.${await sign(payload, secret)}`;
};

// Returns why a session is refused (useful in development logs)
export const sessionCheck = async (
  token?: string | null
): Promise<{ ok: boolean; reason?: string }> => {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!secret || !adminEmail) return { ok: false, reason: "admin settings missing in .env.local" };
  if (!token) return { ok: false, reason: "no session cookie in this request" };

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return { ok: false, reason: "malformed cookie" };
  if (!safeEqual(signature, await sign(payload, secret)))
    return { ok: false, reason: "bad signature (secret changed?)" };

  try {
    const data = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    if (data.e !== adminEmail) return { ok: false, reason: "e-mail mismatch" };
    if (typeof data.x !== "number" || data.x <= Date.now())
      return { ok: false, reason: "session expired" };
    return { ok: true };
  } catch {
    return { ok: false, reason: "unreadable cookie" };
  }
};

export const verifySessionToken = async (token?: string | null) =>
  (await sessionCheck(token)).ok;
