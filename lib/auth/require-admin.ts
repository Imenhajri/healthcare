import { cookies } from "next/headers";

import { SESSION_COOKIE, sessionCheck } from "./session";

// Use in server code that must only run for the logged-in doctor.
export const isAdmin = async () => {
  const token = cookies().get(SESSION_COOKIE)?.value;
  const result = await sessionCheck(token);
  if (!result.ok && process.env.NODE_ENV !== "production") {
    console.warn(`[admin] session refused: ${result.reason}`);
  }
  return result.ok;
};

export const requireAdmin = async () => {
  if (!(await isAdmin())) {
    throw new Error("Accès non autorisé");
  }
};
