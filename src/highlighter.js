// SPDX-License-Identifier: MIT

(function defineHighlighter(globalObject) {
  "use strict";

  const settingsApi =
    globalObject.KeywordHighlightSettings ??
    (typeof require === "function" ? require("./settings.js") : undefined);
  const HIGHLIGHT_ATTRIBUTE = "data-keyword-highlight";
  const SKIPPED_ELEMENTS = new Set([
    "BUTTON",
    "INPUT",
    "NOSCRIPT",
    "OPTION",
    "SCRIPT",
    "SELECT",
    "STYLE",
    "TEXTAREA",
  ]);

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  }

  function buildHighlightStyle(styleSet) {
    const style = {
      color: styleSet.foreground,
      backgroundColor: styleSet.background,
    };
    if (styleSet.bold) {
      style.fontWeight = "bold";
    }
    if (styleSet.underline) {
      style.textDecoration = "underline";
    }
    if (styleSet.fontScale !== 100) {
      style.fontSize = `${styleSet.fontScale}%`;
    }
    return style;
  }

  function compileRules(settings) {
    if (!settings.enabled) {
      return { matcher: undefined, orderedRules: [] };
    }

    const orderedRules = [];
    for (const styleSet of settings.styleSets) {
      for (const term of settingsApi.splitKeywords(styleSet.words)) {
        orderedRules.push({ term, ...styleSet });
      }
    }

    orderedRules.sort(
      (left, right) => right.term.length - left.term.length,
    );
    const matcher = orderedRules.length
      ? new RegExp(
          orderedRules.map(({ term }) => `(${escapeRegExp(term)})`).join("|"),
          "giu",
        )
      : undefined;

    return { matcher, orderedRules };
  }

  function segmentText(text, rules) {
    if (!rules.matcher) {
      return [{ text, rule: undefined }];
    }

    rules.matcher.lastIndex = 0;
    const segments = [];
    let previousEnd = 0;
    for (const match of text.matchAll(rules.matcher)) {
      if (match.index > previousEnd) {
        segments.push({
          text: text.slice(previousEnd, match.index),
          rule: undefined,
        });
      }
      segments.push({
        text: match[0],
        rule: rules.orderedRules[match.slice(1).findIndex(Boolean)],
      });
      previousEnd = match.index + match[0].length;
    }
    if (previousEnd < text.length) {
      segments.push({ text: text.slice(previousEnd), rule: undefined });
    }

    return segments.length ? segments : [{ text, rule: undefined }];
  }

  function isHighlightableTextNode(textNode) {
    if (!textNode.nodeValue.trim()) {
      return false;
    }

    for (let element = textNode.parentElement; element; element = element.parentElement) {
      if (
        SKIPPED_ELEMENTS.has(element.tagName) ||
        element.getAttribute(HIGHLIGHT_ATTRIBUTE) === "true"
      ) {
        return false;
      }
    }
    return true;
  }

  function replaceTextNode(documentObject, textNode, segments) {
    if (!segments.some(({ rule }) => rule)) {
      return 0;
    }

    const fragment = documentObject.createDocumentFragment();
    let highlightCount = 0;
    for (const segment of segments) {
      if (!segment.rule) {
        fragment.append(documentObject.createTextNode(segment.text));
        continue;
      }

      const highlight = documentObject.createElement("mark");
      highlight.setAttribute(HIGHLIGHT_ATTRIBUTE, "true");
      Object.assign(highlight.style, buildHighlightStyle(segment.rule));
      highlight.textContent = segment.text;
      fragment.append(highlight);
      highlightCount += 1;
    }
    textNode.replaceWith(fragment);
    return highlightCount;
  }

  function highlightDocument(documentObject, settings) {
    if (!documentObject?.body) {
      return 0;
    }

    const rules = compileRules(settings);
    if (!rules.matcher) {
      return 0;
    }

    const textNodes = [];
    const walker = documentObject.createTreeWalker(
      documentObject.body,
      globalObject.NodeFilter.SHOW_TEXT,
    );
    while (walker.nextNode()) {
      if (isHighlightableTextNode(walker.currentNode)) {
        textNodes.push(walker.currentNode);
      }
    }

    return textNodes.reduce(
      (count, textNode) =>
        count +
        replaceTextNode(
          documentObject,
          textNode,
          segmentText(textNode.nodeValue, rules),
        ),
      0,
    );
  }

  const api = {
    buildHighlightStyle,
    compileRules,
    highlightDocument,
    segmentText,
  };

  globalObject.KeywordHighlighter = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(globalThis);
