const assert = require("node:assert/strict");
const test = require("node:test");

const {
  DEFAULT_SETTINGS,
  normalizeSettings,
  splitKeywords,
} = require("../src/settings.js");

test("splitKeywords returns exact unique whitespace-separated terms", () => {
  assert.deepEqual(splitKeywords("alpha  beta\nALPHA\tgamma"), [
    "alpha",
    "beta",
    "ALPHA",
    "gamma",
  ]);
});

test("normalizeSettings supplies safe defaults for missing values", () => {
  assert.deepEqual(normalizeSettings({}), DEFAULT_SETTINGS);
});

test("normalizeSettings clamps font scale and validates colors", () => {
  assert.deepEqual(
    normalizeSettings({
      enabled: false,
      styleSets: [
        {
          words: "urgent",
          foreground: "red",
          background: "#abc",
          bold: 1,
          underline: true,
          fontScale: 999,
        },
      ],
    }),
    {
      enabled: false,
      styleSets: [
        {
          words: "urgent",
          foreground: "#000000",
          background: "#aabbcc",
          bold: true,
          underline: true,
          fontScale: 300,
        },
      ],
    },
  );
});

test("normalizeSettings retains one empty style set", () => {
  assert.equal(normalizeSettings({ styleSets: [] }).styleSets.length, 1);
});
