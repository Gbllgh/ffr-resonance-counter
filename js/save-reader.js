// Leitor do save de Final Fantasy Resonance (Steam).
// Arquivo: cabeçalho SVHD (32 bytes) + AES-256-ECB + GVAS (Unreal Engine 5.5+).
const SaveReader = (() => {
  // Chave do próprio jogo, igual para todos, já publicada pelos projetos citados no README.
  const KEY = new TextEncoder().encode("wwrqPkdwzPvgfchQ8kTYHVbn4umTf3d7");
  const HEADER_SIZE = 32;
  const SHA1_OFFSET = 8;
  const BLOCK = 16;
  // Ticks do .NET (100 ns desde o ano 1) convertidos para a época Unix, em ms.
  const TICKS_PER_MS = 10000n;
  const UNIX_EPOCH_MS = 62135596800000n;

  /** Confere o cabeçalho e devolve os bytes descriptografados. */
  async function decrypt(buffer) {
    const file = new Uint8Array(buffer);
    if (String.fromCharCode(...file.subarray(0, 4)) !== "SVHD") {
      throw new Error("não é um save do Final Fantasy Resonance.");
    }
    const body = file.slice(HEADER_SIZE);
    if (!body.length || body.length % BLOCK) throw new Error("o arquivo está incompleto.");

    const sha1 = new Uint8Array(await crypto.subtle.digest("SHA-1", body));
    if (sha1.some((byte, i) => byte !== file[SHA1_OFFSET + i])) {
      throw new Error("o arquivo está corrompido ou foi copiado durante o salvamento. Tente de novo.");
    }
    return decryptEcb(body);
  }

  // A Web Crypto só oferece CBC. Um bloco de padding válido é acrescentado ao fim e,
  // depois de descriptografar com IV zero, o XOR entre blocos do CBC é desfeito.
  async function decryptEcb(body) {
    const size = body.length;
    const key = await crypto.subtle.importKey("raw", KEY, "AES-CBC", false, ["encrypt", "decrypt"]);
    const lastBlock = { name: "AES-CBC", iv: body.slice(size - BLOCK) };
    const padding = await crypto.subtle.encrypt(lastBlock, key, new Uint8Array(0));

    const padded = new Uint8Array(size + BLOCK);
    padded.set(body);
    padded.set(new Uint8Array(padding), size);

    const zeroIv = { name: "AES-CBC", iv: new Uint8Array(BLOCK) };
    const plain = new Uint8Array(await crypto.subtle.decrypt(zeroIv, key, padded));
    for (let i = BLOCK; i < size; i++) plain[i] ^= body[i - BLOCK];
    return plain;
  }

  /** Cursor sobre os bytes de um arquivo GVAS. */
  class GvasCursor {
    constructor(bytes) {
      this.bytes = bytes;
      this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      this.at = 0;
    }

    int() {
      const value = this.view.getInt32(this.at, true);
      this.at += 4;
      return value;
    }

    // Tamanho negativo indica UTF-16. O terminador nulo entra na contagem.
    string() {
      const length = this.int();
      if (!length) return "";
      const wide = length < 0;
      const start = this.at;
      this.at += wide ? -length * 2 : length;
      const text = this.bytes.subarray(start, this.at - (wide ? 2 : 1));
      return new TextDecoder(wide ? "utf-16le" : "utf-8").decode(text);
    }

    type() {
      const type = { name: this.string(), params: [] };
      for (let n = this.int(); n > 0; n--) type.params.push(this.type());
      return type;
    }

    /** Próxima propriedade, ou null no fim do bloco ("None"). */
    property() {
      const name = this.string();
      if (name === "None") return null;
      const type = this.type();
      const size = this.int();
      const flags = this.bytes[this.at++];
      if (flags & 1) this.at += 4; // índice de array
      if (flags & 2) this.at += 16; // GUID
      return { name, kind: type.name, struct: type.params[0]?.name, end: this.at + size };
    }

    skipHeader() {
      this.at = 4 + 12 + 10; // "GVAS", versões e versão da engine
      this.string(); // branch da engine
      this.int(); // formato das versões customizadas
      const versions = this.int();
      this.at += versions * 20;
      this.string(); // classe do save
      this.at++;
    }

    /** Valor de uma propriedade simples, ou undefined para os outros tipos. */
    value({ kind, struct }) {
      const { view, at } = this;
      if (kind === "IntProperty") return view.getInt32(at, true);
      if (kind === "FloatProperty") return view.getFloat32(at, true);
      if (kind === "DoubleProperty") return view.getFloat64(at, true);
      if (kind === "Int64Property") return Number(view.getBigInt64(at, true));
      if (struct === "DateTime") return Number(view.getBigInt64(at, true) / TICKS_PER_MS - UNIX_EPOCH_MS);
      return undefined;
    }
  }

  /** Pula até o bloco "Player" e devolve os campos simples dele. */
  function readPlayer(bytes) {
    const cursor = new GvasCursor(bytes);
    cursor.skipHeader();

    let property = cursor.property();
    while (property && property.name !== "Player") {
      cursor.at = property.end;
      property = cursor.property();
    }
    if (!property) throw new Error("não encontrei os dados do jogador.");

    const player = {};
    while ((property = cursor.property())) {
      const value = cursor.value(property);
      if (value !== undefined) player[property.name] = value;
      cursor.at = property.end;
    }
    return player;
  }

  /**
   * Lê um File e devolve o resumo que a tela usa e guarda no navegador:
   * res = Resonances, stag = staggers, play = segundos de jogo, saved = data em ms.
   * O jogo pode omitir campos que ainda valem zero; `known` diz se o contador veio no save.
   */
  async function readSave(file) {
    const plain = await decrypt(await file.arrayBuffer());
    let player;
    try {
      player = readPlayer(plain);
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      throw new Error("formato diferente do esperado. O jogo pode ter mudado com uma atualização.");
    }
    return {
      file: file.name,
      res: player.finishblowCount || 0,
      stag: player.breakCount || 0,
      play: player.PlayTime || 0,
      saved: player.SavedDateTime || file.lastModified,
      known: "finishblowCount" in player,
    };
  }

  /** Save com a data mais recente, ou null se a lista estiver vazia. */
  function latest(saves) {
    return saves.reduce((best, save) => (!best || save.saved > best.saved ? save : best), null);
  }

  return { readSave, latest };
})();

if (typeof module !== "undefined") module.exports = SaveReader;
