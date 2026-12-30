const test = require("node:test");
const assert = require("node:assert/strict");
const Stats = require("../js/stats.js");

const early = { file: "GameSaveData1.sav", res: 100, play: 3600, saved: 10 };
const late = { file: "GameSaveData0.sav", res: 120, play: 10800, saved: 20 };

test("ritmo é a diferença de Resonances por hora", () => {
  assert.equal(Stats.pace([late, early]), 10);
});

test("ritmo é zero com um save só ou sem tempo entre eles", () => {
  assert.equal(Stats.pace([early]), 0);
  assert.equal(Stats.pace([early, { ...early, saved: 11 }]), 0);
});

test("save atual é o de data mais recente", () => {
  assert.equal(Stats.latest([early, late]), late);
  assert.equal(Stats.latest([]), null);
});

test("reabrir o mesmo save não duplica", () => {
  assert.equal(Stats.merge([early, late], { ...early }).length, 2);
});
