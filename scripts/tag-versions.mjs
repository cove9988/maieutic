#!/usr/bin/env node
/**
 * Create the annotated tags named in versions.json, without moving any tag.
 *
 * Historical versions tag the commit in "through". The current version tags
 * HEAD. A tag that already points at that commit, or (for the current
 * version) at an ancestor of HEAD, is left where it is. That keeps the
 * release tag on the merge commit after the history page refresh.
 *
 * Prints each tag it creates, one name per line. --dry-run prints the tags
 * it would create and writes nothing.
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";

const dry = process.argv.includes("--dry-run");

function git(args, allowFail) {
  try {
    const out = execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    return out.endsWith("\n") ? out.slice(0, -1) : out;
  } catch (error) {
    if (allowFail && (error.status === 1 || error.status === 128)) return null;
    const detail = (error.stderr || error.message || "").toString().trim();
    console.error("tag-versions: " + (detail || "git failed"));
    process.exit(1);
  }
}

function isAncestor(older, newer) {
  const result = git(["merge-base", "--is-ancestor", older, newer], true);
  return result !== null;
}

function tagAt(name) {
  const found = git(["rev-parse", "-q", "--verify", "refs/tags/" + name], true);
  if (!found) return null;
  return git(["rev-parse", name + "^{}"]);
}

const catalog = JSON.parse(fs.readFileSync("versions.json", "utf8"));
const head = git(["rev-parse", "HEAD"]);
const created = [];

for (const version of catalog.versions.slice().reverse()) {
  const name = "v" + version.version;
  const sha = version.through || head;
  const message = name + " " + (version.name && version.name.en ? version.name.en : "");
  const existing = tagAt(name);
  if (existing) {
    if (existing === sha) continue;
    if (!version.through && isAncestor(existing, head)) continue;
    console.error("tag-versions: " + name + " already points at " + existing + ", not " + sha + ".");
    process.exit(1);
  }
  if (dry) console.error("would tag " + name + " " + sha.slice(0, 7));
  else git(["tag", "-a", name, sha, "-m", message.trim()]);
  created.push(name);
}

process.stdout.write(created.join("\n") + (created.length ? "\n" : ""));
