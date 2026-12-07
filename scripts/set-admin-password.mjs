// Sets (or changes) the admin login: e-mail + password.
// The password is never stored in clear: only a scrypt hash goes in .env.local.
//
// Run:  npm run admin:password
import { randomBytes, scryptSync } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

const ENV_PATH = new URL("../.env.local", import.meta.url);

// Reads answers line by line (works in Git Bash, PowerShell and CMD)
const rl = createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();
const ask = async (question) => {
  process.stdout.write(question);
  const { value } = await lines.next();
  return (value ?? "").replace(/\r$/, "");
};

const email = (await ask("E-mail de connexion admin : ")).trim().toLowerCase();
const password = await ask("Nouveau mot de passe (12 caractères minimum) : ");
const confirm = await ask("Confirmez le mot de passe : ");
rl.close();

if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error("\nE-mail invalide. Rien n'a été modifié.");
  process.exit(1);
}
if (password.length < 12) {
  console.error("\nMot de passe trop court (12 caractères minimum). Rien n'a été modifié.");
  process.exit(1);
}
if (password !== confirm) {
  console.error("\nLes deux mots de passe sont différents. Rien n'a été modifié.");
  process.exit(1);
}

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);
const values = {
  ADMIN_EMAIL: email,
  ADMIN_PASSWORD_HASH: `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`,
  ADMIN_SESSION_SECRET: randomBytes(32).toString("hex"),
};

let env = readFileSync(ENV_PATH, "utf8");
const eol = env.includes("\r\n") ? "\r\n" : "\n";

// Remove the old 6-digit passkey and any previous admin values
env = env
  .split(/\r?\n/)
  .filter((line) => !/^(NEXT_PUBLIC_ADMIN_PASSKEY|ADMIN_EMAIL|ADMIN_PASSWORD_HASH|ADMIN_SESSION_SECRET)=/.test(line))
  .filter((line) => line.trim() !== "#ADMIN LOGIN")
  .join(eol)
  .replace(/(\r?\n)+$/, "");

env +=
  `${eol}${eol}#ADMIN LOGIN${eol}` +
  Object.entries(values).map(([k, v]) => `${k}=${v}`).join(eol) +
  eol;

writeFileSync(ENV_PATH, env);
console.log(`\nConnexion admin enregistrée pour ${email}.`);
console.log("Redémarrez le serveur (Ctrl + C puis npm run dev) pour l'appliquer.");
