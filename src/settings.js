// SPDX-License-Identifier: MIT

(function defineSettings(globalObject) {
  "use strict";

  const DEFAULT_STYLE_SET = Object.freeze({
    words: "",
    foreground: "#000000",
    background: "#ffff00",
    bold: false,
    underline: false,
    fontScale: 100,
  });

  const DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    styleSets: Object.freeze([{ ...DEFAULT_STYLE_SET }]),
  });

  function splitKeywords(words) {
    const uniqueTerms = new Set();

    for (const term of String(words ?? "").trim().split(/\s+/u)) {
      if (!term) {
        continue;
      }
      uniqueTerms.add(term);
    }

    return [...uniqueTerms];
  }

  function normalizeColor(value, fallback) {
    const color = String(value ?? "").toLowerCase();
    const shortMatch = /^#([0-9a-f]{3})$/u.exec(color);
    if (shortMatch) {
      return `#${[...shortMatch[1]].map((digit) => digit.repeat(2)).join("")}`;
    }
    return /^#[0-9a-f]{6}$/u.test(color) ? color : fallback;
  }

  function normalizeFontScale(value) {
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) {
      return DEFAULT_STYLE_SET.fontScale;
    }
    return Math.min(300, Math.max(1, Math.round(numericValue)));
  }

  function normalizeStyleSet(styleSet = {}) {
    return {
      words: String(styleSet.words ?? ""),
      foreground: normalizeColor(
        styleSet.foreground,
        DEFAULT_STYLE_SET.foreground,
      ),
      background: normalizeColor(
        styleSet.background,
        DEFAULT_STYLE_SET.background,
      ),
      bold: Boolean(styleSet.bold),
      underline: Boolean(styleSet.underline),
      fontScale: normalizeFontScale(styleSet.fontScale),
    };
  }

  function normalizeSettings(settings = {}) {
    const rawStyleSets = Array.isArray(settings.styleSets)
      ? settings.styleSets
      : [];
    const styleSets = rawStyleSets.length
      ? rawStyleSets.map(normalizeStyleSet)
      : [normalizeStyleSet()];

    return {
      enabled: settings.enabled !== false,
      styleSets,
    };
  }

  const api = {
    DEFAULT_SETTINGS,
    DEFAULT_STYLE_SET,
    normalizeSettings,
    normalizeStyleSet,
    splitKeywords,
  };

  globalObject.KeywordHighlightSettings = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(globalThis);
