// SPDX-License-Identifier: MIT

import { readdirSync, readFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const projectRoot = resolve(import.meta.dirname, "..");

function collectFiles(directory, extensions) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      return collectFiles(entryPath, extensions);
    }
    return extensions.includes(extname(entry.name)) ? [entryPath] : [];
  });
}

const JAVASCRIPT_DIRECTORIES = ["src", "options", "test", "scripts"];
for (const directory of JAVASCRIPT_DIRECTORIES) {
  for (const file of collectFiles(join(projectRoot, directory), [".js", ".mjs"])) {
    const result = spawnSync(process.execPath, ["--check", file], {
      encoding: "utf8",
    });
    if (result.status !== 0) {
      process.stderr.write(result.stderr);
      process.exitCode = 1;
    }
  }
}

const jsonFiles = [
  join(projectRoot, "manifest.json"),
  join(projectRoot, "package.json"),
  ...collectFiles(join(projectRoot, "_locales"), [".json"]),
];
for (const file of jsonFiles) {
  JSON.parse(readFileSync(file, "utf8"));
}

const localeDirectories = readdirSync(join(projectRoot, "_locales"));
const defaultMessages = JSON.parse(
  readFileSync(join(projectRoot, "_locales/en/messages.json"), "utf8"),
);
const defaultKeys = Object.keys(defaultMessages).sort();
for (const locale of localeDirectories) {
  const messages = JSON.parse(
    readFileSync(join(projectRoot, `_locales/${locale}/messages.json`), "utf8"),
  );
  if (JSON.stringify(Object.keys(messages).sort()) !== JSON.stringify(defaultKeys)) {
    throw new Error(`Locale ${locale} does not define the same message keys as en`);
  }
}

if (!process.exitCode) {
  console.log("Source and localization checks passed.");
}
