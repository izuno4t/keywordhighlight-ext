const assert = require("node:assert/strict");
const test = require("node:test");

const {
  buildHighlightStyle,
  compileRules,
  highlightDocument,
  segmentText,
} = require("../src/highlighter.js");

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.attributes = new Map();
    this.children = [];
    this.parentElement = undefined;
    this.style = {};
    this.textContent = "";
  }

  append(...nodes) {
    for (const node of nodes) {
      node.parentElement = this;
      this.children.push(node);
    }
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }
}

class FakeTextNode {
  constructor(nodeValue) {
    this.nodeValue = nodeValue;
    this.parentElement = undefined;
  }

  replaceWith(fragment) {
    const siblings = this.parentElement.children;
    const index = siblings.indexOf(this);
    for (const child of fragment.children) {
      child.parentElement = this.parentElement;
    }
    siblings.splice(index, 1, ...fragment.children);
  }
}

class FakeFragment {
  constructor() {
    this.children = [];
  }

  append(node) {
    this.children.push(node);
  }
}

class FakeDocument {
  constructor() {
    this.body = new FakeElement("BODY");
  }

  createDocumentFragment() {
    return new FakeFragment();
  }

  createElement(tagName) {
    return new FakeElement(tagName.toUpperCase());
  }

  createTextNode(text) {
    return new FakeTextNode(text);
  }

  createTreeWalker(root) {
    const textNodes = [];
    function visit(node) {
      if (node instanceof FakeTextNode) {
        textNodes.push(node);
        return;
      }
      for (const child of node.children) {
        visit(child);
      }
    }
    visit(root);

    let index = -1;
    return {
      currentNode: root,
      nextNode() {
        index += 1;
        this.currentNode = textNodes[index];
        return this.currentNode !== undefined;
      },
    };
  }
}

const settings = {
  enabled: true,
  styleSets: [
    {
      words: "urgent project-x",
      foreground: "#ffffff",
      background: "#cc0000",
      bold: true,
      underline: false,
      fontScale: 120,
    },
    {
      words: "project",
      foreground: "#000000",
      background: "#ffff00",
      bold: false,
      underline: true,
      fontScale: 100,
    },
  ],
};

test("compileRules escapes keywords and prefers the longest match", () => {
  const rules = compileRules({
    enabled: true,
    styleSets: [
      { ...settings.styleSets[0], words: "C++ C+" },
    ],
  });

  assert.deepEqual(
    segmentText("Use C++ before C+.", rules).map(({ text, rule }) => [
      text,
      rule?.term,
    ]),
    [
      ["Use ", undefined],
      ["C++", "C++"],
      [" before ", undefined],
      ["C+", "C+"],
      [".", undefined],
    ],
  );
});

test("segmentText matches keywords case-insensitively", () => {
  const rules = compileRules(settings);

  assert.deepEqual(
    segmentText("URGENT work on Project-X", rules).map(({ text, rule }) => [
      text,
      rule?.term,
    ]),
    [
      ["URGENT", "urgent"],
      [" work on ", undefined],
      ["Project-X", "project-x"],
    ],
  );
});

test("segmentText uses the same Unicode case folding for rules and matches", () => {
  const rules = compileRules({
    enabled: true,
    styleSets: [{ ...settings.styleSets[0], words: "Σ s" }],
  });

  assert.deepEqual(
    segmentText("ς ſ", rules).map(({ text, rule }) => [text, rule?.term]),
    [
      ["ς", "Σ"],
      [" ", undefined],
      ["ſ", "s"],
    ],
  );
});

test("segmentText keeps sharp s and ss as separate keywords", () => {
  const rules = compileRules({
    enabled: true,
    styleSets: [
      { ...settings.styleSets[0], words: "ß" },
      { ...settings.styleSets[1], words: "ss" },
    ],
  });

  assert.deepEqual(
    segmentText("ß ss", rules).map(({ text, rule }) => [text, rule?.term]),
    [
      ["ß", "ß"],
      [" ", undefined],
      ["ss", "ss"],
    ],
  );
});

test("segmentText keeps dotted I forms as separate keywords", () => {
  const rules = compileRules({
    enabled: true,
    styleSets: [
      { ...settings.styleSets[0], words: "İ" },
      { ...settings.styleSets[1], words: "i̇" },
    ],
  });

  assert.deepEqual(
    segmentText("İ i̇", rules).map(({ text, rule }) => [text, rule?.term]),
    [
      ["İ", "İ"],
      [" ", undefined],
      ["i̇", "i̇"],
    ],
  );
});

test("segmentText leaves text unchanged when highlighting is disabled", () => {
  const rules = compileRules({ ...settings, enabled: false });

  assert.deepEqual(segmentText("urgent", rules), [
    { text: "urgent", rule: undefined },
  ]);
});

test("the first style set wins when a keyword is duplicated", () => {
  const rules = compileRules({
    enabled: true,
    styleSets: [
      settings.styleSets[0],
      { ...settings.styleSets[1], words: "urgent" },
    ],
  });

  assert.equal(segmentText("urgent", rules)[0].rule.background, "#cc0000");
});

test("buildHighlightStyle includes only requested styles", () => {
  assert.deepEqual(buildHighlightStyle(settings.styleSets[0]), {
    color: "#ffffff",
    backgroundColor: "#cc0000",
    fontWeight: "bold",
    fontSize: "120%",
  });
});

test("highlightDocument marks message text and ignores script content", () => {
  global.NodeFilter = { SHOW_TEXT: 4 };
  const documentObject = new FakeDocument();
  const messageText = new FakeTextNode("Urgent note");
  const script = new FakeElement("SCRIPT");
  const scriptText = new FakeTextNode("urgent code");
  script.append(scriptText);
  documentObject.body.append(messageText, script);

  const count = highlightDocument(documentObject, settings);

  assert.equal(count, 1);
  assert.equal(documentObject.body.children[0].tagName, "MARK");
  assert.equal(documentObject.body.children[0].textContent, "Urgent");
  assert.equal(
    documentObject.body.children[0].getAttribute("data-keyword-highlight"),
    "true",
  );
  assert.equal(documentObject.body.children[0].style.backgroundColor, "#cc0000");
  assert.equal(script.children[0], scriptText);
});
