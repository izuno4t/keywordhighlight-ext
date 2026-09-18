const assert = require("node:assert/strict");
const test = require("node:test");

const {
  ensureMessageDisplayScript,
  MESSAGE_DISPLAY_SCRIPT,
} = require("../src/background.js");

test("registers the message display script when it is absent", async () => {
  const registered = [];
  const messageDisplayApi = {
    async getRegisteredScripts(filter) {
      assert.deepEqual(filter, { ids: [MESSAGE_DISPLAY_SCRIPT.id] });
      return [];
    },
    async registerScripts(scripts) {
      registered.push(...scripts);
    },
  };

  await ensureMessageDisplayScript(messageDisplayApi);

  assert.deepEqual(registered, [MESSAGE_DISPLAY_SCRIPT]);
});

test("does not register the message display script twice", async () => {
  let registrationCount = 0;
  const messageDisplayApi = {
    async getRegisteredScripts() {
      return [{ id: MESSAGE_DISPLAY_SCRIPT.id }];
    },
    async registerScripts() {
      registrationCount += 1;
    },
  };

  await ensureMessageDisplayScript(messageDisplayApi);

  assert.equal(registrationCount, 0);
});
