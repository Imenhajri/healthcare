"use server";

import { scryptSync, timingSafeEqual } from "node:crypto";

import { cookies, headers } from "next/headers";

import {
  SESSION_COOKIE,
  SESSION_HOURS,
  createSessionToken,
} from "../auth/session";

// Simple protection against password guessing:
// 5 wrong attempts from the same address -> blocked for 15 minutes.
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const attempts = new Map<string, { count: number; lockedUntil: number }>();

const clientAddress = () =>
  headers().get("x-forwarded-for")?.split(",")[0].trim() ||
  headers().get("x-real-ip") ||
  "local";

// Hash format in .env.local: scrypt:<salt hex>:<hash hex>
const passwordMatches = (password: string, stored?: string) => {
  if (!stored) return false;
  const [algo, salt, hash] = stored.split(":");
  if (algo !== "scrypt" || !salt || !hash) return false;

  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, Buffer.from(salt, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
};

export const login = async (email: string, password: string) => {
  const ip = clientAddress();
  const entry = attempts.get(ip) ?? { count: 0, lockedUntil: 0 };

  if (entry.lockedUntil > Date.now()) {
    const minutes = Math.ceil((entry.lockedUntil - Date.now()) / 60000);
    return {
      error: `Trop de tentatives. Réessayez dans ${minutes} minute${minutes > 1 ? "s" : ""}.`,
    };
  }

  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD_HASH) {
    return {
      error:
        "La connexion admin n’est pas configurée. Lancez « npm run admin:password ».",
    };
  }

  const emailOk =
    email.trim().toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase();
  const passwordOk = passwordMatches(password, process.env.ADMIN_PASSWORD_HASH);

  if (!emailOk || !passwordOk) {
    entry.count += 1;
    if (entry.count >= MAX_ATTEMPTS) {
      entry.count = 0;
      entry.lockedUntil = Date.now() + LOCK_MINUTES * 60000;
    }
    attempts.set(ip, entry);
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return { error: "E-mail ou mot de passe incorrect." };
  }

  attempts.delete(ip);
  cookies().set(SESSION_COOKIE, await createSessionToken(process.env.ADMIN_EMAIL), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
  return { ok: true };
};

export const logout = async () => {
  cookies().delete(SESSION_COOKIE);
};
