#!/usr/bin/env node
/**
 * Fail a pull request that does not bump the patch number and record notes.
 *
 * The default bump is PATCH: x.y.z becomes x.y.(z+1). MINOR and MAJOR pass
 * only when the pull request body contains a line the owner asked for:
 *   Owner-Bump: minor
 *   Owner-Bump: major
 * The action passes the body in PR_BODY. Locally, that variable is how you
 * simulate the same check.
 *
 * Usage: node scripts/check-version.mjs [--self-test]
 */

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const SEMVER = /^\d+\.\d+\.\d+$/;

function fail(message) {
  console.error("version check: " + message);
  process.exit(1);
}

function parts(version) {
  return version.split(".").map(Number);
}

function format(numbers) {
  return numbers.join(".");
}

function nextOf(version, kind) {
  const [major, minor, patch] = parts(version);
  if (kind === "major") return format([major + 1, 0, 0]);
  if (kind === "minor") return format([major, minor + 1, 0]);
  return format([major, minor, patch + 1]);
}

function stepKind(previous, next) {
  if (next === nextOf(previous, "patch")) return "patch";
  if (next === nextOf(previous, "minor")) return "minor";
  if (next === nextOf(previous, "major")) return "major";
  return null;
}

function ownerBump(body) {
  const minor = /^[ \t]*Owner-Bump:[ \t]*minor[ \t]*$/mi.test(body);
  const major = /^[ \t]*Owner-Bump:[ \t]*major[ \t]*$/mi.test(body);
  if (minor && major) fail("The pull request names both a minor and a major bump. Leave only the one the owner asked for.");
  if (minor) return "minor";
  if (major) return "major";
  return "patch";
}

function expectedLine(kind) {
  return "Owner-Bump: " + kind;
}

function explainBump(base, found, requested) {
  const patch = nextOf(base, "patch");
  const minor = nextOf(base, "minor");
  const major = nextOf(base, "major");
  if (requested === "patch") {
    return "Expected " + patch + ", the next patch after " + base + ". Found " + found + ". "
      + "Every pull request bumps the patch number. "
      + "Minor (" + minor + ") and major (" + major + ") are only for when the owner explicitly asks. "
      + "If they have, add a line on its own: " + expectedLine("minor") + " or " + expectedLine("major") + ".";
  }
  return "Owner-Bump says " + requested + ", so the next version is " + nextOf(base, requested) + ". Found " + found + ".";
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    fail(file + ": " + error.message);
  }
}

function showBase(ref) {
  try {
    return execFileSync("git", ["show", ref + ":versions.json"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (error) {
    if (error.status === 128) return null;
    throw error;
  }
}

function notesOk(version) {
  if (!version.summary || !version.summary.en || !version.summary.en.trim() || !version.summary.zh || !version.summary.zh.trim()) {
    fail(version.version + " needs a summary in English and Chinese. That is the changelog entry.");
  }
  if (!Array.isArray(version.changes) || version.changes.length === 0) {
    fail(version.version + " needs at least one changelog line in English and Chinese.");
  }
  version.changes.forEach((change, index) => {
    if (!change || !change.en || !change.en.trim() || !change.zh || !change.zh.trim()) {
      fail(version.version + " changelog line " + (index + 1) + " needs English and Chinese.");
    }
  });
}

function ascending(catalog) {
  return catalog.versions.map((version) => version.version).slice().sort((a, b) => {
    const left = parts(a);
    const right = parts(b);
    for (let i = 0; i < 3; i += 1) if (left[i] !== right[i]) return left[i] - right[i];
    return 0;
  });
}

function selfTest() {
  const cases = [
    ["3.0.4", "3.0.5", "patch"],
    ["3.0.4", "3.1.0", "minor"],
    ["3.0.4", "4.0.0", "major"],
    ["3.0.4", "3.0.6", null],
    ["3.0.4", "3.2.0", null],
    ["3.0.4", "3.1.1", null],
    ["3.0.9", "3.0.10", "patch"],
  ];
  cases.forEach(([previous, next, kind]) => {
    const found = stepKind(previous, next);
    if (found !== kind) fail("self-test: " + previous + " → " + next + " is " + found + ", expected " + kind);
  });
  if (ownerBump("Bump: patch\n") !== "patch") fail("self-test: the template bump line must not request a minor");
  if (ownerBump("Owner-Bump: minor\n") !== "minor") fail("self-test: minor line");
  if (ownerBump("  Owner-Bump: major  \n") !== "major") fail("self-test: major line");
  const chain = ["3.0.0", "3.0.1", "3.0.2", "3.0.3", "3.0.4", "3.0.5"];
  for (let i = 1; i < chain.length; i += 1) {
    if (stepKind(chain[i - 1], chain[i]) !== "patch") fail("self-test: backfill chain broke at " + chain[i]);
  }
  console.log("version check self-test passed.");
}

function main() {
  if (!fs.existsSync("versions.json")) fail("versions.json is missing. Add the next patch there, with English and Chinese notes.");
  const head = readJson("versions.json");
  if (!head.versions || head.versions.length === 0) fail("versions.json has no versions.");
  head.versions.forEach((version) => {
    if (!SEMVER.test(version.version || "")) fail("A version must look like 3.0.5. Found " + version.version + ".");
  });
  const newest = head.versions[0].version;
  const versionFile = fs.existsSync("VERSION") ? fs.readFileSync("VERSION", "utf8") : "";
  if (versionFile !== newest + "\n") {
    fail("VERSION must be the single line " + newest + ". Run node scripts/build-history.mjs.");
  }

  const baseName = process.env.GITHUB_BASE_REF || "main";
  const baseRef = process.env.VERSION_BASE_REF || ("origin/" + baseName);
  const baseText = showBase(baseRef);
  const requested = ownerBump(process.env.PR_BODY || "");

  if (baseText === null) {
    const chain = ascending(head);
    for (let i = 1; i < chain.length; i += 1) {
      const kind = stepKind(chain[i - 1], chain[i]);
      if (kind !== "patch") {
        fail(chain[i - 1] + " to " + chain[i] + " is not a patch bump. The next patch is " + nextOf(chain[i - 1], "patch") + ". Minor and major are only for when the owner asks.");
      }
    }
    notesOk(head.versions[0]);
  } else {
    const base = JSON.parse(baseText);
    if (!base.versions || base.versions.length === 0) fail("The base branch has an empty versions.json.");
    const baseBy = new Map(base.versions.map((version) => [version.version, version]));
    const added = head.versions.filter((version) => !baseBy.has(version.version));
    base.versions.forEach((version) => {
      if (!head.versions.some((item) => item.version === version.version)) {
        fail("Do not remove " + version.version + ".");
      }
    });
    if (added.length !== 1) {
      fail("This pull request must add exactly one version. It adds " + added.length + ". The default is the next patch, " + nextOf(base.versions[0].version, "patch") + ".");
    }
    if (added[0].version !== newest) fail("The new version must be the first entry in versions.json.");
    const baseNewest = base.versions[0].version;
    const expected = nextOf(baseNewest, requested);
    if (newest !== expected) fail(explainBump(baseNewest, newest, requested));
    notesOk(added[0]);
    const closed = head.versions.find((version) => version.version === baseNewest);
    if (!closed || !/^[0-9a-f]{40}$/.test(closed.through || "")) {
      fail("Set through on " + baseNewest + " to the full sha of the base branch tip, then leave through off the new version.");
    }
    base.versions.forEach((version) => {
      if (!version.through) return;
      const kept = head.versions.find((item) => item.version === version.version);
      if (kept.through !== version.through) fail("Do not change the commit recorded for " + version.version + ".");
    });
  }

  const built = spawnSync(process.execPath, ["scripts/build-history.mjs", "--check"], { encoding: "utf8" });
  if (built.status !== 0) {
    if (built.stdout) process.stderr.write(built.stdout);
    if (built.stderr) process.stderr.write(built.stderr);
    fail("The history page is stale. Run node scripts/build-history.mjs and commit CHANGELOG.md, history.html, assets/history.json, and VERSION.");
  }
  console.log("version check passed (" + newest + ", " + requested + " bump).");
}

if (process.argv.includes("--self-test")) selfTest();
else main();
