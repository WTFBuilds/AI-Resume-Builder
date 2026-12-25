import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";

const envPath = new URL("../apps/web/.env.local", import.meta.url);

if (process.argv[2] === "--google") {
  const raw = readFileSync(envPath, "utf8");
  const env = parseEnv(raw);
  let web;
  try {
    web = JSON.parse(readFileSync(process.argv[3], "utf8")).web;
  } catch {
    throw Error("Provide a Google OAuth web client JSON file");
  }
  if (!/^[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(web?.client_id ?? "") ||
      !/^[a-zA-Z0-9_.-]+$/.test(web?.client_secret ?? "")) {
    throw Error("Invalid Google web client credentials");
  }
  const callback = new URL("/api/auth/callback/google", env.BETTER_AUTH_URL).href;
  if (!web.redirect_uris?.includes(callback)) throw Error("Register the callback " + callback);
  const credentials = { GOOGLE_CLIENT_ID: web.client_id, GOOGLE_CLIENT_SECRET: web.client_secret };
  let updated = raw;
  for (const [key, value] of Object.entries(credentials)) {
    if (env[key] && env[key] !== value) throw Error(key + " is already configured");
    const field = new RegExp("^" + key + "=.*$", "m");
    if (!field.test(updated)) throw Error("Missing " + key + " in apps/web/.env.local");
    updated = updated.replace(field, key + "=" + value);
  }
  if (updated !== raw) writeFileSync(envPath, updated, { mode: 0o600 });
  console.log("Google OAuth configured for " + callback);
  process.exit(0);
}

const settings = parseEnv(readFileSync(new URL("../.env.example", import.meta.url), "utf8"));
if (process.argv[2]) {
  const atlas = parseEnv(readFileSync(process.argv[2], "utf8"));
  if (!atlas.MONGODB_URI?.startsWith("mongodb+srv://")) throw Error("Expected an Atlas URI");
  settings.MONGODB_URI = atlas.MONGODB_URI;
}
settings.BETTER_AUTH_SECRET = randomBytes(32).toString("hex");
// Next expands $ references even inside quoted values.
const lines = Object.entries(settings).map(([key, value]) =>
  key + "=" + value.replaceAll("$", "\\$"),
);
writeFileSync(envPath, lines.join("\n") + "\n", {
  flag: "wx", mode: 0o600,
});
console.log("Created apps/web/.env.local. Run pnpm db:setup, then pnpm dev.");
