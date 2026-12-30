const test = require("node:test");
const assert = require("node:assert/strict");
const { readSave, latest } = require("../js/save-reader.js");
const { fakeSave } = require("./fake-save.js");

const asFile = (bytes) => new File([bytes], "GameSaveData1.sav", { lastModified: 5 });

test("lê contador, staggers, tempo e data", async () => {
  const saved = Date.UTC(2026, 11, 30, 12);
  const save = await readSave(asFile(fakeSave({ res: 375, stag: 612, play: 7200, saved })));
  assert.deepEqual(save, { file: "GameSaveData1.sav", res: 375, stag: 612, play: 7200, saved, known: true });
});

test("avisa quando o contador não está no save", async () => {
  const save = await readSave(asFile(fakeSave({})));
  assert.equal(save.res, 0);
  assert.equal(save.known, false);
});

test("recusa arquivo de outro tipo", async () => {
  await assert.rejects(readSave(asFile(Buffer.from("qualquer coisa"))), /não é um save/);
});

test("recusa arquivo incompleto", async () => {
  await assert.rejects(readSave(asFile(fakeSave({ res: 1 }).subarray(0, -3))), /incompleto/);
});

test("recusa arquivo alterado", async () => {
  const bytes = fakeSave({ res: 1 });
  bytes[60] ^= 1;
  await assert.rejects(readSave(asFile(bytes)), /corrompido/);
});

test("recusa save sem os dados do jogador", async () => {
  await assert.rejects(readSave(asFile(fakeSave({ player: false }))), /dados do jogador/);
});

test("entre vários saves, vale o de data mais recente", () => {
  const older = { res: 380, saved: 10 };
  const newer = { res: 390, saved: 20 };
  assert.equal(latest([newer, older]), newer);
  assert.equal(latest([]), null);
});
