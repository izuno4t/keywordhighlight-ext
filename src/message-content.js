// SPDX-License-Identifier: MIT

"use strict";

browser.runtime
  .sendMessage({ type: "keyword-highlight:get-settings" })
  .then((settings) => KeywordHighlighter.highlightDocument(document, settings))
  .catch((error) => {
    console.error("Keyword Highlight could not process this message", error);
  });
