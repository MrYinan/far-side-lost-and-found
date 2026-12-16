// Draws one lost-property room as SVG from the chapter data.
// The right panel applies the chapter's difference changes to the same
// object list, so the two pictures are identical except where designed.

const SVG_NS = "http://www.w3.org/2000/svg";

function el(name, attrs, parent) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (parent) parent.appendChild(node);
  return node;
}

function text(parent, x, y, value, size, fill, weight = 700) {
  const node = el("text", {
    x, y, "text-anchor": "middle", "font-size": size,
    "font-family": "Avenir Next, Segoe UI, sans-serif",
    "font-weight": weight, fill,
  }, parent);
  node.textContent = value;
  return node;
}

export function renderRoom(svg, chapter, applyDifferences) {
  svg.replaceChildren();
  const changed = new Map();
  if (applyDifferences) {
    for (const diff of chapter.differences) changed.set(diff.target, diff.change);
  }
  drawBackdrop(svg, chapter);
  chapter.objects.forEach((object, index) => {
    const change = changed.get(index);
    if (change?.hidden) return;
    const merged = change ? { ...object, ...change } : object;
    drawObject(svg, merged);
  });
}

function drawBackdrop(svg, chapter) {
  el("rect", { x: 0, y: 0, width: 640, height: 560, fill: chapter.wall }, svg);
  // Wall panels, rivets and a ceiling pipe: the room is built, not blank.
  for (const x of [0, 160, 320, 480]) {
    el("rect", { x, y: 0, width: 160, height: 430, fill: "#ffffff", opacity: x % 320 === 0 ? 0.03 : 0.06 }, svg);
    el("line", { x1: x, y1: 0, x2: x, y2: 430, stroke: "#101725", "stroke-width": 3, opacity: 0.35 }, svg);
  }
  el("rect", { x: 0, y: 14, width: 640, height: 16, fill: "#101725", opacity: 0.45 }, svg);
  el("rect", { x: 0, y: 18, width: 640, height: 4, fill: chapter.accent, opacity: 0.5 }, svg);
  for (let x = 32; x < 640; x += 64) {
    el("circle", { cx: x, cy: 44, r: 3, fill: "#101725", opacity: 0.5 }, svg);
  }
  // Numbered archive drawers on the centre wall.
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const x = 232 + col * 62;
      const y = 268 + row * 44;
      el("rect", { x, y, width: 54, height: 36, rx: 4, fill: "#101725", opacity: 0.28, stroke: chapter.accent, "stroke-width": 1.5, "stroke-opacity": 0.45 }, svg);
      el("rect", { x: x + 17, y: y + 14, width: 20, height: 7, rx: 3, fill: chapter.accent, opacity: 0.65 }, svg);
    }
  }
  el("rect", { x: 0, y: 430, width: 640, height: 130, fill: chapter.floor }, svg);
  el("rect", { x: 0, y: 426, width: 640, height: 6, fill: chapter.accent }, svg);
  for (let x = 40; x < 640; x += 80) {
    el("line", { x1: x, y1: 436, x2: x - 26, y2: 560, stroke: "#101725", "stroke-width": 3, opacity: 0.3 }, svg);
  }
  // Warm lamp glow and cool window light, identical in both panels.
  el("ellipse", { cx: 548, cy: 140, rx: 150, ry: 120, fill: "#ffcc82", opacity: 0.1 }, svg);
  el("ellipse", { cx: 320, cy: 130, rx: 220, ry: 130, fill: "#8ecbe4", opacity: 0.07 }, svg);
  el("ellipse", { cx: 320, cy: 512, rx: 250, ry: 30, fill: "#000000", opacity: 0.25 }, svg);
}

function group(svg, object) {
  const s = object.s || 1;
  const rot = object.rot || 0;
  return el("g", {
    transform: `translate(${object.x} ${object.y}) rotate(${rot}) scale(${s})`,
  }, svg);
}

function drawObject(svg, object) {
  if (!["window", "sign", "shelf", "desk", "star", "clock", "lamp", "flag"].includes(object.kind)) {
    el("ellipse", {
      cx: object.x + 3, cy: object.y + 34 * (object.s || 1),
      rx: 30 * (object.s || 1), ry: 7 * (object.s || 1),
      fill: "#101725", opacity: 0.3,
    }, svg);
  }
  const g = group(svg, object);
  const c = object.color;
  switch (object.kind) {
    case "window": {
      // Brass porthole onto Earth over the lunar horizon.
      el("rect", { x: -92, y: -68, width: 184, height: 136, rx: 62, fill: "#172638" }, g);
      el("rect", { x: -84, y: -60, width: 168, height: 120, rx: 56, fill: c, stroke: "#c68b49", "stroke-width": 7 }, g);
      el("circle", { cx: -30, cy: -14, r: 34, fill: "#3a7bd5" }, g);
      el("path", { d: "M-52 -30 q16 -12 30 -2 q-8 14 -24 12 q-12 -2 -6 -10 M-38 8 q14 -8 26 2 q-10 12 -24 6 q-8 -4 -2 -8", fill: "#54b4aa" }, g);
      el("path", { d: "M-62 -6 q30 -10 62 -2 M-56 16 q26 -8 50 -2", stroke: "#ffffff", "stroke-width": 5, fill: "none", opacity: 0.75, "stroke-linecap": "round" }, g);
      el("path", { d: "M-84 38 Q-30 22 20 34 T84 30 V60 H-84 Z", fill: "#b9c2cc" }, g);
      el("circle", { cx: 44, cy: 44, r: 6, fill: "#8a95a5" }, g);
      el("circle", { cx: -48, cy: 48, r: 4, fill: "#8a95a5" }, g);
      el("circle", { cx: 56, cy: -38, r: 3, fill: "#ffffff" }, g);
      el("circle", { cx: 70, cy: -12, r: 2.4, fill: "#ffffff" }, g);
      el("path", { d: "M-58 -48 L-34 -24 M-44 -52 L-24 -32", stroke: "#ffffff", "stroke-width": 5, opacity: 0.28, "stroke-linecap": "round" }, g);
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        el("circle", { cx: Math.cos(angle) * 88, cy: Math.sin(angle) * 64, r: 3.4, fill: "#f2cb85" }, g);
      }
      break;
    }
    case "sign": {
      el("rect", { x: -104, y: -22, width: 208, height: 44, rx: 10, fill: "#141830", stroke: c, "stroke-width": 4 }, g);
      text(g, 0, 8, object.label, 22, c);
      break;
    }
    case "shelf": {
      el("rect", { x: -64, y: -96, width: 128, height: 192, rx: 8, fill: c, opacity: 0.55 }, g);
      for (const y of [-96, -32, 32, 92]) {
        el("rect", { x: -64, y, width: 128, height: 8, fill: c }, g);
      }
      break;
    }
    case "desk": {
      el("rect", { x: -150, y: -26, width: 300, height: 26, rx: 6, fill: c }, g);
      el("rect", { x: -138, y: 0, width: 276, height: 74, rx: 6, fill: c, opacity: 0.75 }, g);
      el("rect", { x: -60, y: 18, width: 120, height: 34, rx: 5, fill: "#141830", opacity: 0.35 }, g);
      text(g, 0, 41, "CLAIMS", 17, "#f3ead8");
      break;
    }
    case "helmet": {
      el("path", { d: "M-30 22 A32 32 0 1 1 30 22 Z", fill: c, stroke: "#8a8fa8", "stroke-width": 3 }, g);
      el("rect", { x: -20, y: -12, width: 40, height: 22, rx: 10, fill: "#2a3358" }, g);
      el("rect", { x: -32, y: 20, width: 64, height: 8, rx: 4, fill: "#e8b34b" }, g);
      break;
    }
    case "glove": {
      el("path", { d: "M-14 28 V-8 a7 7 0 0 1 14 0 V-20 a7 7 0 0 1 14 0 V-10 a7 7 0 0 1 14 0 V14 q0 16 -16 16 Z", fill: c }, g);
      el("rect", { x: -16, y: 26, width: 40, height: 10, rx: 4, fill: "#141830", opacity: 0.4 }, g);
      break;
    }
    case "plant": {
      el("path", { d: "M-18 12 H18 L12 34 H-12 Z", fill: "#b85c38" }, g);
      el("rect", { x: -20, y: 6, width: 40, height: 9, rx: 3, fill: "#8a4526" }, g);
      for (const [x, y, rot] of [[-18, -10, -38], [-8, -22, -16], [4, -26, 4], [16, -18, 24], [20, -4, 44], [0, -10, 0]]) {
        el("path", {
          d: "M0 8 Q-9 -8 0 -24 Q9 -8 0 8Z", fill: c,
          transform: `translate(${x} ${y}) rotate(${rot})`,
        }, g);
      }
      el("circle", { cx: 12, cy: -26, r: 5, fill: "#da6953" }, g);
      el("rect", { x: 8, y: -2, width: 13, height: 9, rx: 2, fill: "#f5e6c8", transform: "rotate(12)" }, g);
      break;
    }
    case "rocket": {
      el("path", { d: "M0 -38 Q20 -14 16 18 H-16 Q-20 -14 0 -38Z", fill: c }, g);
      el("circle", { cx: 0, cy: -8, r: 8, fill: "#2a3358" }, g);
      el("path", { d: "M-16 8 L-30 30 L-14 26 M16 8 L30 30 L14 26", fill: "#e4572e" }, g);
      el("path", { d: "M-7 20 Q0 40 7 20Z", fill: "#ffd97a" }, g);
      break;
    }
    case "book": {
      el("rect", { x: -24, y: -32, width: 48, height: 64, rx: 5, fill: c }, g);
      el("rect", { x: -24, y: -32, width: 9, height: 64, fill: "#141830", opacity: 0.35 }, g);
      text(g, 4, 5, object.label, 13, "#ffffff");
      break;
    }
    case "mug": {
      el("rect", { x: -18, y: -16, width: 36, height: 34, rx: 5, fill: c }, g);
      el("path", { d: "M18 -8 q18 4 0 20", fill: "none", stroke: c, "stroke-width": 6 }, g);
      el("path", { d: "M-8 -24 q4 -8 0 -14 M6 -24 q4 -8 0 -14", stroke: "#ffffff", "stroke-width": 3, fill: "none", opacity: 0.7 }, g);
      break;
    }
    case "tag": {
      el("path", { d: "M-34 -16 H22 L38 0 L22 16 H-34 Z", fill: c, stroke: "#a9743f", "stroke-width": 3 }, g);
      el("circle", { cx: 26, cy: 0, r: 4, fill: "#141830" }, g);
      text(g, -6, 6, object.label, 16, "#7a4a2b");
      break;
    }
    case "cat": {
      el("ellipse", { cx: 0, cy: 12, rx: 30, ry: 18, fill: c }, g);
      el("circle", { cx: -24, cy: -4, r: 16, fill: c }, g);
      el("path", { d: "M-36 -14 L-34 -28 L-24 -18 M-14 -18 L-8 -30 L-4 -14", fill: c }, g);
      el("circle", { cx: -29, cy: -5, r: 2.6, fill: "#141830" }, g);
      el("circle", { cx: -18, cy: -5, r: 2.6, fill: "#141830" }, g);
      el("ellipse", { cx: -23, cy: 3, rx: 8, ry: 5, fill: "#f5e6c8" }, g);
      el("path", { d: "M-38 4 Q-24 14 -10 4", stroke: "#54b4aa", "stroke-width": 5, fill: "none" }, g);
      el("circle", { cx: -24, cy: 13, r: 5, fill: "#c68b49", stroke: "#f2cb85", "stroke-width": 1.6 }, g);
      el("path", { d: "M6 -2 q6 8 2 16 M18 -4 q6 8 2 16", stroke: "#101725", "stroke-width": 4, fill: "none", opacity: 0.3 }, g);
      el("path", { d: "M28 8 Q48 -6 40 -24", fill: "none", stroke: c, "stroke-width": 8, "stroke-linecap": "round" }, g);
      break;
    }
    case "boot": {
      el("path", { d: "M-14 -30 H12 V12 L30 22 V32 H-14 Z", fill: c }, g);
      el("rect", { x: -14, y: 28, width: 46, height: 7, fill: "#141830", opacity: 0.45 }, g);
      break;
    }
    case "clock": {
      el("circle", { cx: 0, cy: 0, r: 30, fill: c, stroke: "#7a4a2b", "stroke-width": 5 }, g);
      el("path", { d: "M0 0 V-20 M0 0 L14 8", stroke: "#141830", "stroke-width": 5, "stroke-linecap": "round" }, g);
      el("circle", { cx: 0, cy: 0, r: 4, fill: "#b83a48" }, g);
      break;
    }
    case "lamp": {
      el("path", { d: "M-24 6 L0 -30 L24 6 Z", fill: c }, g);
      el("rect", { x: -4, y: 6, width: 8, height: 26, fill: "#8a8fa8" }, g);
      el("ellipse", { cx: 0, cy: 34, rx: 18, ry: 5, fill: "#8a8fa8" }, g);
      el("circle", { cx: 0, cy: -2, r: 34, fill: c, opacity: 0.18 }, g);
      break;
    }
    case "flag": {
      el("rect", { x: -3, y: -36, width: 6, height: 72, fill: "#c0c8e0" }, g);
      el("path", { d: "M3 -36 H40 L30 -24 L40 -12 H3 Z", fill: c }, g);
      break;
    }
    case "box": {
      el("rect", { x: -38, y: -28, width: 76, height: 56, rx: 5, fill: c }, g);
      el("path", { d: "M-38 -8 H38 M0 -28 V28", stroke: "#7a4a2b", "stroke-width": 4 }, g);
      text(g, 0, 18, object.label, 13, "#3a2410");
      break;
    }
    case "star": {
      el("path", { d: "M0 -24 L6 -7 L24 -7 L10 4 L15 22 L0 11 L-15 22 L-10 4 L-24 -7 L-6 -7 Z", fill: c }, g);
      break;
    }
    case "planet": {
      el("circle", { cx: 0, cy: 0, r: 24, fill: c }, g);
      el("ellipse", { cx: 0, cy: 4, rx: 40, ry: 10, fill: "none", stroke: "#ffd97a", "stroke-width": 5, transform: "rotate(-14)" }, g);
      el("circle", { cx: -8, cy: -8, r: 6, fill: "#ffffff", opacity: 0.35 }, g);
      break;
    }
    case "key": {
      el("circle", { cx: -16, cy: 0, r: 13, fill: "none", stroke: c, "stroke-width": 7 }, g);
      el("path", { d: "M-4 0 H34 M24 0 V12 M34 0 V16", stroke: c, "stroke-width": 7, "stroke-linecap": "round" }, g);
      break;
    }
    case "umbrella": {
      el("path", { d: "M-36 4 A38 38 0 0 1 36 4 Q24 -6 12 4 Q0 -6 -12 4 Q-24 -6 -36 4Z", fill: c }, g);
      el("path", { d: "M0 -32 V24 q0 12 -12 10", fill: "none", stroke: "#c0c8e0", "stroke-width": 5, "stroke-linecap": "round" }, g);
      break;
    }
    case "telescope": {
      el("g", { transform: "rotate(-24)" }, g).appendChild(
        el("rect", { x: -38, y: -10, width: 76, height: 20, rx: 9, fill: c }),
      );
      el("path", { d: "M-6 10 L-20 38 M8 10 L20 38 M0 12 V38", stroke: "#8a8fa8", "stroke-width": 5, "stroke-linecap": "round" }, g);
      break;
    }
    case "fishbowl": {
      el("circle", { cx: 0, cy: 0, r: 28, fill: c, opacity: 0.55, stroke: "#dfe6f5", "stroke-width": 3 }, g);
      el("path", { d: "M-14 2 Q2 -10 14 2 Q2 12 -14 2 M14 2 L24 -6 V10 Z", fill: "#e4572e" }, g);
      el("circle", { cx: -6, cy: 0, r: 2.4, fill: "#141830" }, g);
      break;
    }
    default:
      el("circle", { cx: 0, cy: 0, r: 22, fill: c }, g);
  }
}

export function drawMarker(svg, x, y, r, className = "marker-ring") {
  const g = el("g", {}, svg);
  const ring = el("circle", { cx: x, cy: y, r, class: className }, g);
  ring.style.transformOrigin = `${x}px ${y}px`;
  if (className === "marker-ring") {
    // A small confirmation stamp at the ring's lower right.
    const bx = x + r * 0.72;
    const by = y + r * 0.72;
    el("circle", { cx: bx, cy: by, r: 10, fill: "#ffe18a", stroke: "#172638", "stroke-width": 2.5 }, g);
    el("path", {
      d: `M${bx - 4.5} ${by} L${bx - 1} ${by + 3.5} L${bx + 5} ${by - 4}`,
      stroke: "#172638", "stroke-width": 2.8, fill: "none",
      "stroke-linecap": "round", "stroke-linejoin": "round",
    }, g);
  }
  return g;
}

export function drawMiss(svg, x, y) {
  const g = el("g", { class: "miss-cross" }, svg);
  el("path", { d: `M${x - 13} ${y - 13} L${x + 13} ${y + 13} M${x + 13} ${y - 13} L${x - 13} ${y + 13}` }, g);
  setTimeout(() => g.remove(), 650);
}
