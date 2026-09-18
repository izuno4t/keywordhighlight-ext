const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const projectRoot = path.resolve(__dirname, "..");

test("manifest targets current Thunderbird with Manifest V3", () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(projectRoot, "manifest.json"), "utf8"),
  );

  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.browser_specific_settings.gecko.strict_min_version, "128.0");
  assert.deepEqual(
    [...manifest.permissions].sort(),
    ["messagesRead", "scripting", "storage"],
  );
});

test("all extension files referenced by the manifest exist", () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(projectRoot, "manifest.json"), "utf8"),
  );
  const referencedFiles = [
    ...manifest.background.scripts,
    manifest.options_ui.page,
  ];

  for (const relativePath of referencedFiles) {
    assert.equal(
      fs.existsSync(path.join(projectRoot, relativePath)),
      true,
      `${relativePath} should exist`,
    );
  }
});
