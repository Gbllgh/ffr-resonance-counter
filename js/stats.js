// Cálculos sobre o histórico de saves. Sem acesso à tela, para poderem ser testados.
const Stats = {
  /** Save com a data mais recente, ou null. */
  latest(saves) {
    return saves.reduce((best, save) => (!best || save.saved > best.saved ? save : best), null);
  },

  /** Saves em ordem de tempo de jogo. */
  byPlayTime(saves) {
    return [...saves].sort((a, b) => a.play - b.play || a.saved - b.saved);
  },

  /** Resonances por hora entre o save com menos e o com mais tempo de jogo. Devolve 0 sem dados. */
  pace(saves) {
    if (saves.length < 2) return 0;
    const ordered = Stats.byPlayTime(saves);
    const first = ordered[0];
    const last = ordered[ordered.length - 1];
    const hours = (last.play - first.play) / 3600;
    return hours > 0 ? Math.max(0, (last.res - first.res) / hours) : 0;
  },

  /** Junta um save ao histórico. O mesmo arquivo com a mesma data substitui o anterior. */
  merge(saves, save) {
    const others = saves.filter((item) => item.file !== save.file || item.saved !== save.saved);
    return [...others, save];
  },
};

if (typeof module !== "undefined") module.exports = Stats;
