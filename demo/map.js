// The map as this demo wears it: one frame, no line under it, and a ring round a coloured country too small to see.
const STYLE = `
.wrap { background: none; border-radius: 0; padding: 0; gap: 0 }
.czm-says { display: none }
.kz-ring { fill: none; stroke: var(--cz-ink); stroke-width: 1.5px; vector-effect: non-scaling-stroke; pointer-events: none }
`;
const SEEN = 9;
const RING = 7;

export function dressMap(map, coloured) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(STYLE);
  map.shadowRoot.adoptedStyleSheets = [sheet];
  const ring = () => {
    const svg = map.shadowRoot.querySelector("svg.chizu");
    if (!svg) return;
    for (const old of svg.querySelectorAll(".kz-ring")) old.remove();
    const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    const codes = new Set(coloured());
    for (const node of svg.querySelectorAll(".cz-region")) {
      if (!codes.has(node.dataset.code)) continue;
      const box = node.getBBox();
      if (Math.max(box.width, box.height) * scale >= SEEN) continue;
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("class", "kz-ring");
      circle.setAttribute("cx", String(box.x + box.width / 2));
      circle.setAttribute("cy", String(box.y + box.height / 2));
      circle.setAttribute("r", String(RING / scale));
      node.parentNode.append(circle);
    }
  };
  map.addEventListener("chizu-load", ring);
  map.addEventListener("chizu-view", ring);
  return ring;
}
