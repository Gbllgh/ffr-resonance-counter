// Monta saves fictícios no formato do jogo, para testar sem usar o save de ninguém.
const { createCipheriv, createHash } = require("node:crypto");

const KEY = "wwrqPkdwzPvgfchQ8kTYHVbn4umTf3d7";
const int = (n) => {
  const b = Buffer.alloc(4);
  b.writeInt32LE(n);
  return b;
};
const float = (n) => {
  const b = Buffer.alloc(4);
  b.writeFloatLE(n);
  return b;
};
const ticks = (ms) => {
  const b = Buffer.alloc(8);
  b.writeBigInt64LE((BigInt(ms) + 62135596800000n) * 10000n);
  return b;
};
const str = (s) => Buffer.concat([int(s.length + 1), Buffer.from(`${s}\0`)]);
const type = (name, ...params) => Buffer.concat([str(name), int(params.length), ...params]);
const prop = (name, t, value, flags = 0) =>
  Buffer.concat([str(name), t, int(value.length), Buffer.from([flags]), value]);

function wrap(plain) {
  const cipher = createCipheriv("aes-256-ecb", KEY, null).setAutoPadding(false);
  const body = Buffer.concat([cipher.update(plain), cipher.final()]);
  const sha1 = createHash("sha1").update(body).digest();
  return Buffer.concat([Buffer.from("SVHD\x01\0\x01\0", "latin1"), sha1, Buffer.alloc(4), body]);
}

function fakeSave({ res, stag = 0, play = 0, saved = 0, player = true }) {
  const fields = [
    prop("PlayTime", type("FloatProperty"), float(play)),
    prop("Name", type("StrProperty"), str("teste")),
    prop("SavedDateTime", type("StructProperty", type("DateTime")), ticks(saved), 8),
    prop("breakCount", type("IntProperty"), int(stag)),
  ];
  if (res !== undefined) fields.push(prop("finishblowCount", type("IntProperty"), int(res)));
  const parts = [
    Buffer.from("GVAS"),
    int(3),
    int(522),
    int(1013),
    Buffer.alloc(10),
    str("++UE5"),
    int(3),
    int(2),
    Buffer.alloc(40),
    str("/Script/mucha.CPP_MuchaGameSaveData"),
    Buffer.alloc(1),
    prop("inventory", type("ArrayProperty", type("IntProperty")), Buffer.concat([int(1), int(7)])),
  ];
  if (player) {
    parts.push(prop("Player", type("StructProperty", type("P")), Buffer.concat([...fields, str("None")])));
  }
  const plain = Buffer.concat([...parts, str("None"), int(0)]);
  return wrap(Buffer.concat([plain, Buffer.alloc((16 - (plain.length % 16)) % 16)]));
}

module.exports = { fakeSave };
