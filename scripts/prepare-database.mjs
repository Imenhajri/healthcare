// One-time setup: lets a patient book with only name + phone.
// Makes every column of the "patient" table optional, except
// userId, name and phone. The doctor fills in the rest at the practice.
//
// Run once:  npm run setup:db
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sdk = require("node-appwrite");

// Read .env.local
const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
);

const client = new sdk.Client()
  .setEndpoint(env.NEXT_PUBLIC_ENDPOINT)
  .setProject(env.PROJECT_ID)
  .setKey(env.API_KEY);
const db = new sdk.Databases(client);

const KEEP_REQUIRED = ["userId", "name", "phone"];
const DB = env.DATABASE_ID;
const PATIENTS = env.PATIENT_COLLECTION_ID;

const makeOptional = async (a) => {
  const args = [DB, PATIENTS, a.key];
  switch (a.type === "string" && a.format ? a.format : a.type) {
    case "email":
      return db.updateEmailAttribute(...args, false, null);
    case "url":
      return db.updateUrlAttribute(...args, false, null);
    case "ip":
      return db.updateIpAttribute(...args, false, null);
    case "enum":
      return db.updateEnumAttribute(...args, a.elements, false, null);
    case "string":
      return db.updateStringAttribute(...args, false, null);
    case "boolean":
      return db.updateBooleanAttribute(...args, false, null);
    case "datetime":
      return db.updateDatetimeAttribute(...args, false, null);
    case "integer":
      return db.updateIntegerAttribute(...args, false, a.min, a.max, null);
    case "double":
      return db.updateFloatAttribute(...args, false, a.min, a.max, null);
    default:
      return null; // relationships are already optional
  }
};

const { attributes } = await db.listAttributes(DB, PATIENTS);
console.log(`Patient table: ${attributes.length} columns\n`);

let changed = 0;
for (const a of attributes) {
  const label = `${a.key} (${a.format || a.type})`;
  if (!a.required) {
    console.log(`  ok        ${label}`);
    continue;
  }
  if (KEEP_REQUIRED.includes(a.key)) {
    console.log(`  required  ${label}`);
    continue;
  }
  try {
    await makeOptional(a);
    changed++;
    console.log(`  CHANGED   ${label} -> optional`);
  } catch (e) {
    console.log(`  FAILED    ${label}: ${e.message}`);
  }
}

// Column holding the dental/medical questionnaire filled in by the doctor
if (!attributes.some((a) => a.key === "questionnaire")) {
  try {
    await db.createStringAttribute(DB, PATIENTS, "questionnaire", 10000, false, null, false);
    console.log("\n  CREATED   questionnaire (string, 10000)");
  } catch (e) {
    console.log(`\n  FAILED    questionnaire: ${e.message}`);
  }
} else {
  console.log("\n  ok        questionnaire column already exists");
}

console.log(
  `\nDone. ${changed} column(s) made optional. Patients can now book with name + phone only.`
);
