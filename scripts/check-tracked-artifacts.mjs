import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);

const forbidden = tracked.filter((file) => {
  const path = file.replaceAll("\\", "/").toLowerCase();
  return /(?:^|\/)(?:debug[^/]*\.log|\.env(?:\..+)?|[^/]+\.(?:db|sqlite|sqlite3|pem|p12|key))$/.test(path)
    && path !== ".env.example";
});

if (forbidden.length) {
  console.error("Local artifacts are tracked in Git:");
  for (const file of forbidden) console.error(`- ${file}`);
  process.exitCode = 1;
} else {
  console.log("No local database, credential, or debug artifacts are tracked.");
}

const example = Object.fromEntries(readFileSync(".env.example", "utf8")
  .split(/\r?\n/)
  .filter((line) => /^[A-Z_]+\d*(_[A-Z\d]+)*=/.test(line))
  .map((line) => {
    const separator = line.indexOf("=");
    return [line.slice(0, separator), line.slice(separator + 1)];
  }));
const privateExampleKeys = Object.keys(example).filter((key) => /SECRET|TOKEN|API_KEY|CLIENT_ID/.test(key));
if (privateExampleKeys.some((key) => example[key] && example[key] !== "replace-with-a-random-secret") ||
    ["DATABASE_URL", "DIRECT_URL"].some((key) => !example[key]?.includes("USER:PASSWORD@HOST"))) {
  console.error(".env.example must contain placeholders, not working credentials.");
  process.exitCode = 1;
}
