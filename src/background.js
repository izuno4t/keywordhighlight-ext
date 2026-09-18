// SPDX-License-Identifier: MIT

"use strict";

const MESSAGE_DISPLAY_SCRIPT = {
  id: "keyword-highlight-message-display",
  js: [
    "/src/settings.js",
    "/src/highlighter.js",
    "/src/message-content.js",
  ],
  runAt: "document_idle",
};

async function ensureMessageDisplayScript(messageDisplayApi) {
  const registeredScripts = await messageDisplayApi.getRegisteredScripts({
    ids: [MESSAGE_DISPLAY_SCRIPT.id],
  });
  if (registeredScripts.length === 0) {
    await messageDisplayApi.registerScripts([MESSAGE_DISPLAY_SCRIPT]);
  }
}

if (typeof browser !== "undefined") {
  ensureMessageDisplayScript(browser.scripting.messageDisplay).catch((error) => {
    console.error("Failed to register the message display script", error);
  });

  browser.runtime.onMessage.addListener((message) => {
    if (message?.type !== "keyword-highlight:get-settings") {
      return false;
    }

    return browser.storage.local
      .get(["enabled", "styleSets"])
      .then(KeywordHighlightSettings.normalizeSettings);
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { ensureMessageDisplayScript, MESSAGE_DISPLAY_SCRIPT };
}
