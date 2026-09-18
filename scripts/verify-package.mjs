// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const archive = resolve(import.meta.dirname, "../dist/keyword-highlight.xpi");
const result = spawnSync("unzip", ["-Z1", archive], { encoding: "utf8" });
if (result.status !== 0) {
  process.stderr.write(result.stderr);
  process.exit(result.status ?? 1);
}

const entries = result.stdout.trim().split("\n");
for (const requiredEntry of [
  "manifest.json",
  "LICENSE",
  "src/background.js",
  "src/message-content.js",
  "src/settings.js",
  "src/highlighter.js",
  "options/options.html",
  "_locales/en/messages.json",
]) {
  assert(entries.includes(requiredEntry), `${requiredEntry} is missing from the XPI`);
}

for (const legacyEntry of [
  "install.rdf",
  "chrome.manifest",
  "content/",
  "defaults/",
  "locale/",
  "skin/",
]) {
  assert(
    !entries.some((entry) => entry === legacyEntry || entry.startsWith(legacyEntry)),
    `${legacyEntry} must not be included in the MIT-licensed XPI`,
  );
}

console.log("Packaged XPI contains only the modern MailExtension files.");
