// Cristal: malha de 20 × 20 losangos girada, acesa da ponta de baixo para cima.
const Crystal = (() => {
  const SIDE = 20;
  const CENTER_X = 210;
  const TOP_Y = 27;
  const HALF_WIDTH = 10;
  const HALF_HEIGHT = 15;
  const MARKS = [100, 200, 300, 400];
  const LIT = {
    left: ["#d9fff8", "#b5f7ec", "#8df0e2"],
    right: ["#5fd3c9", "#45bdb5", "#35a59f"],
  };
  const UNLIT = { left: "#10454a", right: "#0c3a3f" };
  const LAST = "#ff7d8c";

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
  }

  /** Acende as primeiras `count` facetas. */
  function paint(svg, count) {
    svg.querySelectorAll("polygon").forEach((polygon, index) => {
      polygon.setAttribute("fill", colorOf(facets[index], index, count));
    });
  }

  return { mount, paint };
})();
