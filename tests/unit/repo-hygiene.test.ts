import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Files tracked by git (plus staged additions), excluding binaries.
const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" })
  .split("\n")
  .filter((f) => f && !/\.(png|jpe?g|webp|ico|gif|woff2?)$/i.test(f));

const SELF = "tests/unit/repo-hygiene.test.ts";

describe("repository hygiene", () => {
  it("contains no env files, keys or private documentation folders", () => {
    const bad = files.filter((f) => /(^|\/)\.env(\.|$)(?!example)|\.pem$|service-?account.*\.json$|^docs\/(private|evidence)\//i.test(f));
    expect(bad).toEqual([]);
  });

  it("contains no personal filesystem paths, private Notion links or credentials", () => {
    const patterns: [string, RegExp][] = [
      ["absolute home path", /\/Users\/[A-Za-z]/],
      ["Notion link", /notion\.(so|com)\//i],
      ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
      ["Google API key", /AIza[0-9A-Za-z_-]{30,}/],
      ["GitHub token", /gh[pousr]_[A-Za-z0-9]{30,}/],
    ];
    const hits: string[] = [];
    for (const f of files) {
      if (f === SELF) continue;
      let text = "";
      try {
        text = readFileSync(f, "utf8");
      } catch {
        continue;
      }
      for (const [label, re] of patterns) if (re.test(text)) hits.push(`${f}: ${label}`);
    }
    expect(hits).toEqual([]);
  });
});
