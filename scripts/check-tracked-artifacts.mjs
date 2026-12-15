import { execFileSync } from "node:child_process";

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
