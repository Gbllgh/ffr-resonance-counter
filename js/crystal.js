// Cristal: malha de 20 × 20 losangos girada, acesa da ponta de baixo para cima.
const Crystal = (() => {
  const SIDE = 20;
  const CENTER_X = 210;
  const TOP_Y = 27;
  const HALF_WIDTH = 10;
  const HALF_HEIGHT = 15;
  const MARKS = [100, 200, 300, 400];
  const LIT = {
    left: ["#f2fbff", "#cdeeff", "#a5dcff"],
    right: ["#7cbcf4", "#62a4e6", "#4e8fd6"],
  };
  const UNLIT = { left: "#1a2570", right: "#141c5c" };
  const LAST = "#ffd978";
  // Intervalo entre uma faceta e a próxima, e tempo máximo da sequência inteira.
  const MAX_STEP_MS = 90;
  const TOTAL_MS = 1100;

  let shown = 0;

  const facets = [];
  for (let col = 0; col < SIDE; col++) {
    for (let row = 0; row < SIDE; row++) {
      const x = CENTER_X + (col - row) * HALF_WIDTH;
      const y = TOP_Y + (col + row) * HALF_HEIGHT;
      facets.push({ x, y, depth: col + row, shade: (col * 7 + row * 3) % 3 });
    }
  }
  facets.sort((a, b) => b.y - a.y || Math.abs(a.x - CENTER_X) - Math.abs(b.x - CENTER_X));

  function markSvg(count) {
    const { y, depth } = facets[count - 1];
    const edge = CENTER_X + Math.min(depth, 2 * (SIDE - 1) - depth) * HALF_WIDTH + 14;
    return `<line x1="${edge}" x2="440" y1="${y}" y2="${y}"/><text x="448" y="${y + 5}">${count}</text>`;
  }

  function facetSvg({ x, y }) {
    const points = [
      [x, y - HALF_HEIGHT],
      [x + HALF_WIDTH, y],
      [x, y + HALF_HEIGHT],
      [x - HALF_WIDTH, y],
    ];
    return `<polygon points="${points.join(" ")}"/>`;
  }

  function colorOf(facet, index, count) {
    const side = facet.x > CENTER_X ? "right" : "left";
    if (index >= count) return UNLIT[side];
    if (index === count - 1 && count < facets.length) return LAST;
    return LIT[side][facet.shade];
  }

  /** Desenha o cristal apagado no <svg>. */
  function mount(svg) {
    svg.innerHTML = MARKS.map(markSvg).join("") + facets.map(facetSvg).join("");
    paint(svg, 0, { animate: false });
  }

  /**
   * Preenche as primeiras `count` facetas. Aqui só se marca o que mudou e a ordem;
   * a animação em si está no CSS (.gain e .loss).
   */
  function paint(svg, count, { animate = true } = {}) {
    const change = Math.abs(count - shown);
    const step = Math.min(MAX_STEP_MS, TOTAL_MS / Math.max(1, change));
    svg.querySelectorAll("polygon").forEach((polygon, index) => {
      const gained = animate && index >= shown && index < count;
      const lost = animate && index >= count && index < shown;
      // Sobe a partir da última faceta cheia; desce a partir do topo.
      const order = gained ? index - shown : shown - 1 - index;
      polygon.style.setProperty("--was", polygon.getAttribute("fill"));
      polygon.style.setProperty("--delay", gained || lost ? `${Math.round(order * step)}ms` : "0ms");
      polygon.classList.toggle("gain", gained);
      polygon.classList.toggle("loss", lost);
      polygon.setAttribute("fill", colorOf(facets[index], index, count));
    });
    shown = count;
  }

  return { mount, paint };
})();
