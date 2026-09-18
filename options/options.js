// SPDX-License-Identifier: MIT

"use strict";

const form = document.querySelector("#settings-form");
const styleSetsContainer = document.querySelector("#style-sets");
const enabledInput = document.querySelector("#enabled");
const saveStatus = document.querySelector("#save-status");

let currentSettings = KeywordHighlightSettings.normalizeSettings();

function message(key, substitutions) {
  return browser.i18n.getMessage(key, substitutions) || key;
}

function localizeDocument() {
  document.documentElement.lang = browser.i18n.getUILanguage();
  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = message(element.dataset.i18n);
  }
}

function createLabeledField(labelText, input) {
  const label = document.createElement("label");
  label.className = "field";
  const caption = document.createElement("span");
  caption.textContent = labelText;
  label.append(caption, input);
  return label;
}

function createCheckbox(labelText, className, checked) {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.className = className;
  input.checked = checked;
  label.append(input, ` ${labelText}`);
  return label;
}

function createStyleSet(styleSet, index) {
  const fieldset = document.createElement("fieldset");
  fieldset.className = "style-set";
  fieldset.dataset.index = String(index);

  const header = document.createElement("div");
  header.className = "style-set-header";
  const title = document.createElement("h2");
  title.textContent = message("styleSetTitle", String(index + 1));
  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-style-set";
  removeButton.textContent = message("removeStyleSet");
  removeButton.disabled = currentSettings.styleSets.length === 1;
  removeButton.addEventListener("click", () => removeStyleSet(index));
  header.append(title, removeButton);

  const words = document.createElement("textarea");
  words.className = "words";
  words.value = styleSet.words;
  words.placeholder = message("keywordsPlaceholder");

  const foreground = document.createElement("input");
  foreground.type = "color";
  foreground.className = "foreground";
  foreground.value = styleSet.foreground;
  const background = document.createElement("input");
  background.type = "color";
  background.className = "background";
  background.value = styleSet.background;
  const fontScale = document.createElement("input");
  fontScale.type = "number";
  fontScale.className = "font-scale";
  fontScale.min = "1";
  fontScale.max = "300";
  fontScale.required = true;
  fontScale.value = String(styleSet.fontScale);

  const colorRow = document.createElement("div");
  colorRow.className = "field-row";
  colorRow.append(
    createLabeledField(message("foregroundLabel"), foreground),
    createLabeledField(message("backgroundLabel"), background),
    createLabeledField(message("fontScaleLabel"), fontScale),
  );

  const checkRow = document.createElement("div");
  checkRow.className = "check-row";
  checkRow.append(
    createCheckbox(message("boldLabel"), "bold", styleSet.bold),
    createCheckbox(
      message("underlineLabel"),
      "underline",
      styleSet.underline,
    ),
  );

  fieldset.append(
    header,
    createLabeledField(message("keywordsLabel"), words),
    colorRow,
    checkRow,
  );
  return fieldset;
}

function readStyleSets() {
  return [...document.querySelectorAll(".style-set")].map((fieldset) => ({
    words: fieldset.querySelector(".words").value,
    foreground: fieldset.querySelector(".foreground").value,
    background: fieldset.querySelector(".background").value,
    bold: fieldset.querySelector(".bold").checked,
    underline: fieldset.querySelector(".underline").checked,
    fontScale: Number(fieldset.querySelector(".font-scale").value),
  }));
}

function renderStyleSets() {
  styleSetsContainer.replaceChildren(
    ...currentSettings.styleSets.map(createStyleSet),
  );
}

function captureCurrentSettings() {
  currentSettings = KeywordHighlightSettings.normalizeSettings({
    enabled: enabledInput.checked,
    styleSets: readStyleSets(),
  });
}

function removeStyleSet(index) {
  captureCurrentSettings();
  currentSettings.styleSets.splice(index, 1);
  renderStyleSets();
}

document.querySelector("#add-style-set").addEventListener("click", () => {
  captureCurrentSettings();
  currentSettings.styleSets.push(
    KeywordHighlightSettings.normalizeStyleSet(),
  );
  renderStyleSets();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  captureCurrentSettings();
  try {
    await browser.storage.local.set(currentSettings);
    saveStatus.textContent = message("savedStatus");
    window.setTimeout(() => {
      saveStatus.textContent = "";
    }, 2000);
  } catch (error) {
    saveStatus.textContent = message("saveError");
    console.error("Keyword Highlight settings could not be saved", error);
  }
});

async function initialize() {
  localizeDocument();
  const storedSettings = await browser.storage.local.get([
    "enabled",
    "styleSets",
  ]);
  currentSettings = KeywordHighlightSettings.normalizeSettings(storedSettings);
  enabledInput.checked = currentSettings.enabled;
  renderStyleSets();
}

initialize().catch((error) => {
  saveStatus.textContent = message("loadError");
  console.error("Keyword Highlight settings could not be loaded", error);
});
