import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const catalog = JSON.parse(
  fs.readFileSync(path.join(root, "assets/flowers/catalog.json"), "utf8"),
);

const pencil = "#4a5964";
const guide = "#8aa0b0";

function n(value) {
  return Math.round(value * 10) / 10;
}

function ellipse(cx, cy, rx, ry, rot, attrs) {
  const t = rot ? ` transform="rotate(${n(rot)} ${n(cx)} ${n(cy)})"` : "";
  const parts = Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${k}="${v}"`)
    .join(" ");
  return `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" ${parts}${t}/>`;
}

function paintEllipse(cx, cy, rx, ry, rot, fill, shade) {
  return (
    ellipse(cx, cy, rx + 1.2, ry + 1.2, rot, { fill: shade, opacity: "0.9" }) +
    ellipse(cx, cy, rx, ry, rot, { fill })
  );
}

function sketchEllipse(cx, cy, rx, ry, rot) {
  return ellipse(cx, cy, rx, ry, rot, {
    fill: "none",
    stroke: pencil,
    "stroke-width": "1.7",
    "stroke-linejoin": "round",
  });
}

function stem(topX, topY, scale, bend, colors, withLeaves) {
  const baseX = 100;
  const baseY = 236;
  const y = baseY - (baseY - topY) * scale;
  const x = baseX + bend * scale;
  const mx = (baseX + x) / 2 + bend * 0.3;
  const my = (baseY + y) / 2;
  const d = `M ${n(baseX)} ${n(baseY)} Q ${n(mx)} ${n(my)} ${n(x)} ${n(y)}`;
  let paint = `<path d="${d}" fill="none" stroke="${colors.stem}" stroke-width="4.5" stroke-linecap="round"/>`;
  let sketch = `<path d="${d}" fill="none" stroke="${pencil}" stroke-width="1.8" stroke-linecap="round"/>`;
  if (withLeaves && scale > 0.45) {
    const anchors = [0.42, 0.68];
    anchors.forEach((t, i) => {
      const lx = baseX + (x - baseX) * t + (i === 0 ? -8 : 8);
      const ly = baseY + (y - baseY) * t;
      const rot = i === 0 ? -40 : 32;
      const rx = 16 * scale;
      const ry = 7.5 * scale;
      paint += paintEllipse(lx, ly, rx, ry, rot, colors.leaf, colors.leafShade);
      paint += `<path d="M ${n(lx - rx * 0.4)} ${n(ly)} L ${n(lx + rx * 0.45)} ${n(ly)}" stroke="${colors.leafShade}" stroke-width="0.8" transform="rotate(${rot} ${n(lx)} ${n(ly)})"/>`;
      sketch += sketchEllipse(lx, ly, rx, ry, rot);
    });
  }
  return { paint, sketch, x, y };
}

function mound(scale) {
  const paint = `<ellipse cx="100" cy="228" rx="${n(28 * scale)}" ry="${n(8 * scale)}" fill="#6b4a34" opacity="0.35"/>`;
  const sketch = `<ellipse cx="100" cy="228" rx="${n(28 * scale)}" ry="${n(8 * scale)}" fill="none" stroke="${pencil}" stroke-width="1.4"/>`;
  return { paint, sketch };
}

function bloomHead(flower, cx, cy) {
  const c = flower.colors;
  const kind = flower.kind;
  let paint = "";
  let sketch = "";

  const ring = (count, dist, rx, ry, fill, shade, sketchEvery = 1) => {
    for (let i = 0; i < count; i++) {
      const rot = (i / count) * 360 - 90;
      // Petal sits above center, then rotates around the flower center.
      paint += `<g transform="rotate(${n(rot)} ${n(cx)} ${n(cy)})">`;
      paint += paintEllipse(cx, cy - dist, rx, ry, 0, fill, shade);
      paint += `</g>`;
      if (i % sketchEvery === 0) {
        sketch += `<g transform="rotate(${n(rot)} ${n(cx)} ${n(cy)})">`;
        sketch += sketchEllipse(cx, cy - dist, rx, ry, 0);
        sketch += `</g>`;
      }
    }
  };

  if (kind === "daisy" || kind === "cosmos") {
    const long = kind === "cosmos" ? 30 : 26;
    ring(flower.petals || 8, kind === "cosmos" ? 16 : 12, kind === "cosmos" ? 7 : 11, long, c.petal, c.shade, 1);
    paint += paintEllipse(cx, cy, 14, 14, 0, c.center, c.centerShade);
    paint += paintEllipse(cx - 3, cy - 3, 5, 4, 0, "#fff6d2", c.center);
    sketch += sketchEllipse(cx, cy, 14, 14, 0);
    sketch += `<circle cx="${n(cx)}" cy="${n(cy)}" r="30" fill="none" stroke="${guide}" stroke-width="0.8" stroke-dasharray="2 3" opacity="0.7"/>`;
  } else if (kind === "ray") {
    ring(flower.petals || 14, 14, 5, 32, c.petal, c.shade, 2);
    paint += paintEllipse(cx, cy, 18, 18, 0, c.center, c.centerShade);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      paint += `<circle cx="${n(cx + Math.cos(a) * 8)}" cy="${n(cy + Math.sin(a) * 8)}" r="1.6" fill="${c.centerShade}"/>`;
    }
    sketch += sketchEllipse(cx, cy, 16, 16, 0);
  } else if (kind === "cup") {
    const petals = flower.petals && flower.petals > 1 ? flower.petals : 5;
    ring(petals, 8, 12, 20, c.petal, c.shade, 1);
    paint += paintEllipse(cx, cy + 2, 8, 6, 0, c.center, c.centerShade);
    paint += `<ellipse cx="${n(cx - 4)}" cy="${n(cy - 8)}" rx="4" ry="2.5" fill="#fff" opacity="0.35"/>`;
    sketch += sketchEllipse(cx, cy, 18, 22, 0);
  } else if (kind === "spike") {
    const count = flower.petals || 10;
    for (let i = 0; i < count; i++) {
      const y = cy + 28 - i * 7;
      const rx = Math.max(4, 11 - i * 0.45);
      paint += paintEllipse(cx - 5, y, rx, 4.2, -18, i % 2 ? c.petal : c.shade, c.shade);
      paint += paintEllipse(cx + 5, y, rx, 4.2, 18, i % 2 ? c.shade : c.petal, c.shade);
      if (i % 2 === 0) {
        sketch += sketchEllipse(cx - 5, y, rx, 4.2, -18);
        sketch += sketchEllipse(cx + 5, y, rx, 4.2, 18);
      }
    }
  } else if (kind === "cluster") {
    const spots = [
      [0, 0],
      [-18, -6],
      [16, -8],
      [-12, 16],
      [14, 14],
      [0, -18],
      [-20, 8],
      [20, 6],
    ];
    const count = Math.min(spots.length, (flower.petals || 5) + 2);
    for (let i = 0; i < count; i++) {
      const [dx, dy] = spots[i];
      const r = i === 0 ? 13 : 10;
      paint += paintEllipse(cx + dx, cy + dy, r, r * 0.86, 0, i % 2 ? c.petal : c.shade, c.shade);
      paint += `<circle cx="${n(cx + dx)}" cy="${n(cy + dy)}" r="3" fill="${c.center}"/>`;
      sketch += sketchEllipse(cx + dx, cy + dy, r, r * 0.86, 0);
    }
  } else if (kind === "ruffle") {
    const layers = flower.petals || 3;
    for (let layer = 0; layer < layers; layer++) {
      const count = 7 + layer * 3;
      const dist = 16 - layer * 4;
      const ry = 18 - layer * 3;
      ring(count, dist, 7, ry, layer % 2 ? c.shade : c.petal, c.shade, 2);
    }
    paint += paintEllipse(cx, cy, 8, 8, 0, c.center, c.centerShade);
    sketch += sketchEllipse(cx, cy, 8, 8, 0);
  } else if (kind === "bell") {
    const bells = [
      [0, 0],
      [-16, 10],
      [14, 12],
      [-4, 20],
    ];
    bells.slice(0, flower.petals || 4).forEach(([dx, dy], i) => {
      const x = cx + dx;
      const y = cy + dy;
      paint += `<path d="M ${n(x - 8)} ${n(y)} Q ${n(x)} ${n(y - 8)} ${n(x + 8)} ${n(y)} L ${n(x + 9)} ${n(y + 16)} Q ${n(x)} ${n(y + 24)} ${n(x - 9)} ${n(y + 16)} Z" fill="${i % 2 ? c.shade : c.petal}" stroke="${c.shade}" stroke-width="1"/>`;
      paint += `<ellipse cx="${n(x)}" cy="${n(y + 18)}" rx="7" ry="3" fill="${c.centerShade}" opacity="0.7"/>`;
      sketch += `<path d="M ${n(x - 8)} ${n(y)} Q ${n(x)} ${n(y - 8)} ${n(x + 8)} ${n(y)} L ${n(x + 9)} ${n(y + 16)} Q ${n(x)} ${n(y + 24)} ${n(x - 9)} ${n(y + 16)} Z" fill="none" stroke="${pencil}" stroke-width="1.6"/>`;
    });
  } else if (kind === "lily") {
    ring(6, 10, 10, 28, c.petal, c.shade, 1);
    for (let i = 0; i < 6; i++) {
      const rot = (i / 6) * 360 - 90;
      paint += `<g transform="rotate(${n(rot)} ${n(cx)} ${n(cy)})"><path d="M ${n(cx)} ${n(cy - 6)} L ${n(cx)} ${n(cy - 30)}" stroke="${c.centerShade}" stroke-width="1" opacity="0.7"/></g>`;
    }
    paint += paintEllipse(cx, cy, 6, 6, 0, c.center, c.centerShade);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      paint += `<line x1="${n(cx)}" y1="${n(cy)}" x2="${n(cx + Math.cos(a) * 14)}" y2="${n(cy + Math.sin(a) * 10)}" stroke="${c.center}" stroke-width="1.4" stroke-linecap="round"/>`;
    }
  } else if (kind === "poppy") {
    for (let i = 0; i < 4; i++) {
      const rot = i * 90 + 20;
      paint += `<g transform="rotate(${rot} ${n(cx)} ${n(cy)})">${paintEllipse(cx, cy - 12, 18, 22, 0, i % 2 ? c.petal : c.shade, c.shade)}</g>`;
      sketch += `<g transform="rotate(${rot} ${n(cx)} ${n(cy)})">${sketchEllipse(cx, cy - 12, 18, 22, 0)}</g>`;
    }
    paint += `<circle cx="${n(cx)}" cy="${n(cy)}" r="8" fill="${c.center}"/>`;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      paint += `<circle cx="${n(cx + Math.cos(a) * 4)}" cy="${n(cy + Math.sin(a) * 4)}" r="1.1" fill="${c.centerShade}"/>`;
    }
    sketch += sketchEllipse(cx, cy, 8, 8, 0);
  } else if (kind === "rose") {
    const count = flower.petals || 6;
    ring(count, 14, 14, 18, c.petal, c.shade, 1);
    paint += paintEllipse(cx, cy, 16, 14, 0, c.shade, c.centerShade);
    paint += paintEllipse(cx - 2, cy + 1, 10, 9, 0, c.petal, c.shade);
    paint += paintEllipse(cx + 2, cy - 1, 5, 5, 0, c.center, c.centerShade);
    // A visible brush streak so the oil-paint read survives at small sizes.
    paint += `<path d="M ${n(cx - 12)} ${n(cy + 4)} Q ${n(cx)} ${n(cy - 10)} ${n(cx + 12)} ${n(cy - 2)}" fill="none" stroke="${c.shade}" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>`;
    sketch += sketchEllipse(cx, cy, 12, 11, 0);
  } else if (kind === "iris") {
    // Falls
    for (const rot of [-30, 90, 210]) {
      paint += `<g transform="rotate(${rot} ${n(cx)} ${n(cy)})">${paintEllipse(cx, cy - 16, 10, 22, 0, c.petal, c.shade)}</g>`;
      sketch += `<g transform="rotate(${rot} ${n(cx)} ${n(cy)})">${sketchEllipse(cx, cy - 16, 10, 22, 0)}</g>`;
    }
    // Standards
    for (const rot of [30, 150, 270]) {
      paint += `<g transform="rotate(${rot} ${n(cx)} ${n(cy)})">${paintEllipse(cx, cy - 12, 7, 16, 0, c.shade, c.petal)}</g>`;
    }
    paint += `<path d="M ${n(cx)} ${n(cy - 6)} L ${n(cx)} ${n(cy + 8)}" stroke="${c.center}" stroke-width="3" stroke-linecap="round"/>`;
  } else if (kind === "pansy") {
    paint += paintEllipse(cx - 12, cy - 8, 14, 16, -20, c.shade, c.centerShade);
    paint += paintEllipse(cx + 12, cy - 8, 14, 16, 20, c.shade, c.centerShade);
    paint += paintEllipse(cx - 12, cy + 10, 12, 14, 16, c.petal, c.shade);
    paint += paintEllipse(cx + 12, cy + 10, 12, 14, -16, c.petal, c.shade);
    paint += paintEllipse(cx, cy + 16, 12, 14, 0, c.petal, c.shade);
    paint += paintEllipse(cx, cy + 2, 7, 8, 0, c.centerShade, c.shade);
    paint += paintEllipse(cx, cy + 1, 3.5, 3.5, 0, c.center, c.centerShade);
    sketch += sketchEllipse(cx - 12, cy - 8, 14, 16, -20);
    sketch += sketchEllipse(cx + 12, cy - 8, 14, 16, 20);
    sketch += sketchEllipse(cx, cy + 14, 12, 14, 0);
    sketch += `<path d="M ${n(cx - 6)} ${n(cy + 2)} Q ${n(cx)} ${n(cy + 8)} ${n(cx + 6)} ${n(cy + 2)}" fill="none" stroke="${pencil}" stroke-width="1.2"/>`;
  } else if (kind === "hellebore") {
    ring(5, 8, 14, 18, c.petal, c.shade, 1);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      paint += `<circle cx="${n(cx + Math.cos(a) * 5)}" cy="${n(cy + Math.sin(a) * 5)}" r="2.3" fill="${c.center}"/>`;
    }
    paint += `<circle cx="${n(cx)}" cy="${n(cy)}" r="3" fill="${c.centerShade}"/>`;
  } else if (kind === "droop") {
    paint += `<path d="M ${n(cx - 12)} ${n(cy)} Q ${n(cx)} ${n(cy - 16)} ${n(cx + 12)} ${n(cy)} L ${n(cx + 10)} ${n(cy + 18)} Q ${n(cx)} ${n(cy + 28)} ${n(cx - 10)} ${n(cy + 18)} Z" fill="${c.petal}" stroke="${c.shade}" stroke-width="1.4"/>`;
    paint += `<path d="M ${n(cx - 6)} ${n(cy + 6)} Q ${n(cx)} ${n(cy + 18)} ${n(cx + 6)} ${n(cy + 6)}" fill="none" stroke="${c.center}" stroke-width="2" stroke-linecap="round"/>`;
    sketch += `<path d="M ${n(cx - 12)} ${n(cy)} Q ${n(cx)} ${n(cy - 16)} ${n(cx + 12)} ${n(cy)} L ${n(cx + 10)} ${n(cy + 18)} Q ${n(cx)} ${n(cy + 28)} ${n(cx - 10)} ${n(cy + 18)} Z" fill="none" stroke="${pencil}" stroke-width="1.6"/>`;
  } else {
    ring(8, 12, 10, 24, c.petal, c.shade, 1);
    paint += paintEllipse(cx, cy, 10, 10, 0, c.center, c.centerShade);
  }

  return { paint, sketch };
}

function stageGroup(name, paint, sketch) {
  return `<g class="stage stage-${name}" data-stage="${name}">
    <g class="sketch">${sketch}</g>
    <g class="paint">${paint}</g>
  </g>`;
}

function renderFlower(flower) {
  const c = flower.colors;
  const bend = flower.kind === "droop" ? 26 : flower.kind === "hellebore" ? 14 : 6;
  const headTop = flower.kind === "spike" ? 36 : flower.kind === "droop" ? 118 : flower.kind === "bell" ? 78 : 70;

  const seedM = mound(1);
  const seed = {
    paint:
      seedM.paint +
      `<ellipse cx="100" cy="214" rx="7" ry="5" fill="${c.centerShade}"/>` +
      `<ellipse cx="97" cy="212" rx="2" ry="1.2" fill="#fff" opacity="0.4"/>`,
    sketch:
      seedM.sketch +
      sketchEllipse(100, 214, 7, 5, 0) +
      `<path d="M 86 224 H 114 M 90 230 H 110" stroke="${pencil}" stroke-width="0.7" opacity="0.6"/>`,
  };

  const sproutStem = stem(100, 150, 0.55, bend * 0.4, c, true);
  const sprout = {
    paint: mound(0.8).paint + sproutStem.paint + paintEllipse(sproutStem.x, sproutStem.y - 6, 5, 8, 0, c.leaf, c.leafShade),
    sketch: mound(0.8).sketch + sproutStem.sketch + sketchEllipse(sproutStem.x, sproutStem.y - 6, 5, 8, 0),
  };

  const budStem = stem(100, headTop + 20, 0.82, bend * 0.7, c, true);
  const bud = {
    paint:
      mound(0.9).paint +
      budStem.paint +
      paintEllipse(budStem.x, budStem.y - 10, 9, 14, 0, c.bud, c.shade),
    sketch:
      mound(0.9).sketch +
      budStem.sketch +
      sketchEllipse(budStem.x, budStem.y - 10, 9, 14, 0),
  };

  const fullStem = stem(100, flower.kind === "droop" ? 130 : headTop + 24, 1, bend, c, true);
  const head = bloomHead(flower, flower.kind === "droop" ? fullStem.x + 6 : fullStem.x, flower.kind === "droop" ? fullStem.y + 8 : fullStem.y - 6);
  const bloom = {
    paint: mound(1).paint + fullStem.paint + head.paint,
    sketch:
      mound(1).sketch +
      fullStem.sketch +
      head.sketch +
      `<path d="M 24 40 H 64 M 30 48 H 56" stroke="${guide}" stroke-width="0.7" opacity="0.55"/>`,
  };

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260" data-flower="${flower.id}" role="img" aria-label="${flower.name}">
  ${stageGroup("seed", seed.paint, seed.sketch)}
  ${stageGroup("sprout", sprout.paint, sprout.sketch)}
  ${stageGroup("bud", bud.paint, bud.sketch)}
  ${stageGroup("bloom", bloom.paint, bloom.sketch)}
</svg>
`;
}

const flowerDir = path.join(root, "assets/flowers");
fs.mkdirSync(flowerDir, { recursive: true });
for (const flower of catalog.flowers) {
  fs.writeFileSync(path.join(flowerDir, `${flower.id}.svg`), renderFlower(flower));
}

const propDir = path.join(root, "assets/props");
fs.mkdirSync(propDir, { recursive: true });

const props = {
  "braided-rug": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 80"><ellipse cx="80" cy="40" rx="70" ry="28" fill="#c4785a"/><ellipse cx="80" cy="40" rx="52" ry="18" fill="#e7d3b0"/><ellipse cx="80" cy="40" rx="32" ry="10" fill="#6d8f72"/></svg>`,
  "wood-stool": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140"><rect x="28" y="36" width="64" height="14" rx="4" fill="#c4a574"/><rect x="36" y="50" width="8" height="70" fill="#8d6a45"/><rect x="76" y="50" width="8" height="70" fill="#8d6a45"/><rect x="40" y="78" width="40" height="6" fill="#a67c52"/></svg>`,
  "clay-lamp": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140"><ellipse cx="50" cy="28" rx="22" ry="10" fill="#f6e7b8"/><path d="M30 40 H70 L62 118 H38 Z" fill="#d9a394"/><rect x="44" y="118" width="12" height="10" fill="#8d6a45"/></svg>`,
  vase: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 130"><path d="M38 28 H62 L70 110 H30 Z" fill="#e7b7b0"/><ellipse cx="50" cy="28" rx="14" ry="6" fill="#f3d5cf"/><circle cx="50" cy="18" r="8" fill="#d24b58"/><rect x="48" y="18" width="4" height="12" fill="#3f6848"/></svg>`,
  curtain: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 140"><rect x="10" y="16" width="140" height="8" rx="3" fill="#c4a574"/><path d="M16 24 Q40 70 28 130 H16 Z" fill="#e6d2b5"/><path d="M144 24 Q120 70 132 130 H144 Z" fill="#d9c4a4"/></svg>`,
  bookshelf: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140"><rect x="18" y="20" width="84" height="104" rx="4" fill="#8d6a45"/><rect x="24" y="28" width="72" height="40" fill="#f4efe6"/><rect x="24" y="76" width="72" height="40" fill="#f4efe6"/><rect x="30" y="34" width="8" height="28" fill="#d24b58"/><rect x="42" y="38" width="8" height="24" fill="#6d8f72"/><rect x="54" y="32" width="8" height="30" fill="#6d6bb5"/><rect x="66" y="40" width="8" height="22" fill="#e2b15a"/></svg>`,
  teacup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80"><path d="M18 24 H68 L62 64 H26 Z" fill="#f7f3ea" stroke="#e4d8bc" stroke-width="2"/><path d="M68 32 Q86 32 84 48 Q70 50 68 42" fill="none" stroke="#e4d8bc" stroke-width="4"/><ellipse cx="43" cy="24" rx="25" ry="6" fill="#e7f0e4"/></svg>`,
  "window-box": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 80"><rect x="16" y="40" width="108" height="24" rx="4" fill="#8d6a45"/><circle cx="40" cy="36" r="12" fill="#d24b58"/><circle cx="70" cy="30" r="14" fill="#f0c14a"/><circle cx="100" cy="36" r="12" fill="#7ea0d8"/><rect x="38" y="36" width="3" height="16" fill="#3f6848"/><rect x="68" y="32" width="3" height="18" fill="#3f6848"/><rect x="98" y="36" width="3" height="16" fill="#3f6848"/></svg>`,
  wreath: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="36" fill="none" stroke="#4f7a40" stroke-width="14"/><circle cx="40" cy="40" r="7" fill="#d24b58"/><circle cx="78" cy="36" r="6" fill="#f0c14a"/><circle cx="84" cy="70" r="6" fill="#f7f3ea"/><circle cx="36" cy="74" r="5" fill="#e7a3c4"/></svg>`,
  "kes-study": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 120"><rect x="10" y="10" width="120" height="100" rx="4" fill="#c4a574"/><rect x="18" y="18" width="104" height="84" fill="#f4efe6"/><path d="M30 80 Q50 40 70 70 T110 50" fill="none" stroke="#6d8f72" stroke-width="6" stroke-linecap="round"/><circle cx="86" cy="48" r="10" fill="#d24b58"/><circle cx="48" cy="64" r="7" fill="#f0c14a"/></svg>`,
  "linen-chair": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140"><rect x="30" y="30" width="60" height="50" rx="8" fill="#e6d2b5"/><rect x="26" y="78" width="68" height="14" rx="4" fill="#d9c4a4"/><rect x="34" y="92" width="8" height="32" fill="#8d6a45"/><rect x="78" y="92" width="8" height="32" fill="#8d6a45"/></svg>`,
  "knitted-throw": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 80"><path d="M10 16 H130 L118 70 H22 Z" fill="#c4785a"/><path d="M18 28 H122 M18 40 H120 M20 52 H116" stroke="#e7d3b0" stroke-width="3"/><path d="M40 20 V66 M70 18 V68 M100 20 V66" stroke="#e7d3b0" stroke-width="3"/></svg>`,
  "candle-lamp": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140"><rect x="40" y="48" width="20" height="50" fill="#f7f3ea"/><path d="M50 48 C58 36 46 28 50 16 C54 28 42 36 50 48" fill="#e07a5f"/><rect x="32" y="98" width="36" height="16" rx="3" fill="#6d8f72"/></svg>`,
};

for (const [id, svg] of Object.entries(props)) {
  fs.writeFileSync(path.join(propDir, `${id}.svg`), svg);
}

const uiDir = path.join(root, "assets/ui");
fs.mkdirSync(uiDir, { recursive: true });
fs.writeFileSync(
  path.join(uiDir, "mark.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="KoiFlame">
    <circle cx="32" cy="32" r="30" fill="#6d8f72"/>
    <path d="M14 36 C18 22 30 18 36 26 C28 24 22 30 24 38 C28 34 34 36 36 42 C24 46 16 44 14 36 Z" fill="#f4efe6"/>
    <path d="M40 18 C46 22 44 30 40 32 C42 26 38 22 40 18 Z" fill="#e07a5f"/>
    <circle cx="30" cy="32" r="1.4" fill="#2c3330"/>
  </svg>`,
);

console.log(`Wrote ${catalog.flowers.length} flowers and ${Object.keys(props).length} props.`);
