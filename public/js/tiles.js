/**
 * Seamless procedural tile textures for Draw & Learn Fill Bucket & Shapes.
 * Supports 3 art styles: 'realistic' (Real), 'cartoon' (Cartoon), 'minecraft' (Minecraft).
 * Every tile renders at 128x128 with toroidal wrapping so edges repeat invisibly.
 */

const TILE_SIZE = 128;

export const TILE_STYLES = [
  {id: 'realistic', label: 'Реализм'},
  {id: 'cartoon', label: 'Мультяшный'},
  {id: 'minecraft', label: 'Майнкрафт'},
];

export const FILL_TILES = [
  {
    id: 'wood',
    name: 'Дерево',
    names: {en: 'wood', ru: 'дерево', he: 'עץ'},
    fallbackColor: '#c88a4b',
    flatMaskColor: [186, 134, 82],
  },
  {
    id: 'bark',
    name: 'Кора',
    names: {en: 'bark', ru: 'кора', he: 'קליפת עץ'},
    fallbackColor: '#6f4526',
    flatMaskColor: [111, 69, 38],
  },
  {
    id: 'leaves',
    name: 'Листья',
    names: {en: 'leaves', ru: 'листья', he: 'עלים'},
    fallbackColor: '#2ea043',
    flatMaskColor: [46, 160, 67],
  },
  {
    id: 'grass',
    name: 'Трава',
    names: {en: 'grass', ru: 'трава', he: 'דשא'},
    fallbackColor: '#48b853',
    flatMaskColor: [101, 163, 73],
  },
  {
    id: 'flowers',
    name: 'Цветы',
    names: {en: 'flowers', ru: 'цветы', he: 'פרחים'},
    fallbackColor: '#ec4899',
    flatMaskColor: [176, 118, 148],
  },
  {
    id: 'water',
    name: 'Вода',
    names: {en: 'water', ru: 'вода', he: 'מים'},
    fallbackColor: '#1da8e0',
    flatMaskColor: [41, 152, 198],
  },
  {
    id: 'fire',
    name: 'Огонь',
    names: {en: 'fire', ru: 'огонь', he: 'אש'},
    fallbackColor: '#f97316',
    flatMaskColor: [229, 98, 52],
  },
  {
    id: 'lava',
    name: 'Лава',
    names: {en: 'lava', ru: 'лава', he: 'לבה'},
    fallbackColor: '#dc2626',
    flatMaskColor: [168, 58, 36],
  },
  {
    id: 'dirt',
    name: 'Земля',
    names: {en: 'dirt', ru: 'земля', he: 'אדמה'},
    fallbackColor: '#7c4f2b',
    flatMaskColor: [124, 79, 43],
  },
  {
    id: 'sand',
    name: 'Песок',
    names: {en: 'sand', ru: 'песок', he: 'חול'},
    fallbackColor: '#f4d58d',
    flatMaskColor: [232, 204, 134],
  },
  {
    id: 'rocks',
    name: 'Камни',
    names: {en: 'rocks', ru: 'камни', he: 'אבנים'},
    fallbackColor: '#94a3b8',
    flatMaskColor: [134, 142, 154],
  },
  {
    id: 'bricks',
    name: 'Кирпичи',
    names: {en: 'bricks', ru: 'кирпичи', he: 'לבנים'},
    fallbackColor: '#c85038',
    flatMaskColor: [184, 88, 66],
  },
  {
    id: 'snow',
    name: 'Снег',
    names: {en: 'snow', ru: 'снег', he: 'שלג'},
    fallbackColor: '#e8f4fd',
    flatMaskColor: [214, 232, 245],
  },
  {
    id: 'ice',
    name: 'Лёд',
    names: {en: 'ice', ru: 'лёд', he: 'קרח'},
    fallbackColor: '#7dd3fc',
    flatMaskColor: [138, 224, 238],
  },
  {
    id: 'sky',
    name: 'Небо',
    names: {en: 'sky', ru: 'небо', he: 'שמיים'},
    fallbackColor: '#6ec6ff',
    flatMaskColor: [113, 189, 237],
  },
  {
    id: 'night',
    name: 'Ночь',
    names: {en: 'night sky', ru: 'ночь', he: 'לילה'},
    fallbackColor: '#171e46',
    flatMaskColor: [38, 44, 92],
  },
  {
    id: 'gold',
    name: 'Золото',
    names: {en: 'gold', ru: 'золото', he: 'זהב'},
    fallbackColor: '#eab308',
    flatMaskColor: [224, 176, 36],
  },
  {
    id: 'metal',
    name: 'Металл',
    names: {en: 'metal', ru: 'металл', he: 'מתכת'},
    fallbackColor: '#94a3b8',
    flatMaskColor: [152, 164, 178],
  },
  {
    id: 'fur',
    name: 'Мех',
    names: {en: 'fur', ru: 'мех', he: 'פרווה'},
    fallbackColor: '#b97a45',
    flatMaskColor: [185, 122, 69],
  },
  {
    id: 'rainbow',
    name: 'Радуга',
    names: {en: 'rainbow', ru: 'радуга', he: 'קשת'},
    fallbackColor: '#ec4899',
    flatMaskColor: [214, 108, 168],
  },
];

const VALID_STYLES = new Set(TILE_STYLES.map((s) => s.id));
const TILE_META_MAP = new Map(FILL_TILES.map((t) => [t.id, t]));
const TILE_CANVAS_CACHE = new Map();
const TILE_PREVIEW_CACHE = new Map();
const BRUSH_SCALED_CANVAS_CACHE = new Map();
const BRUSH_PATTERN_CACHE = new Map();
let sharedPatternCtx = null;

export function normalizeTileStyle(style) {
  return VALID_STYLES.has(style) ? style : 'cartoon';
}

export function getTileStyleLabel(style) {
  const norm = normalizeTileStyle(style);
  const found = TILE_STYLES.find((s) => s.id === norm);
  return found ? found.label : 'Мультяшный';
}

export function getTileMeta(tileId) {
  return TILE_META_MAP.get(tileId) || null;
}

export function getTileFlatRgb(tileId) {
  const meta = getTileMeta(tileId);
  return meta ? meta.flatMaskColor : [128, 128, 128];
}

export function getTileFlatCss(tileId) {
  const [r, g, b] = getTileFlatRgb(tileId);
  return `rgb(${r}, ${g}, ${b})`;
}

function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawWrapped(ctx, drawFn, size = TILE_SIZE) {
  for (let ox = -size; ox <= size; ox += size) {
    for (let oy = -size; oy <= size; oy += size) {
      ctx.save();
      ctx.translate(ox, oy);
      drawFn(ctx);
      ctx.restore();
    }
  }
}

function fillRoundedRect(ctx, x, y, w, h, rad) {
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
  ctx.fill();
}

function paintPixelGrid(ctx, S, gridSize, pixelFn) {
  const cell = S / gridSize;
  ctx.imageSmoothingEnabled = false;
  for (let gy = 0; gy < gridSize; gy++) {
    for (let gx = 0; gx < gridSize; gx++) {
      const col = pixelFn(gx, gy);
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(
          Math.floor(gx * cell),
          Math.floor(gy * cell),
          Math.ceil(cell),
          Math.ceil(cell),
        );
      }
    }
  }
}

function hash2d(x, y, seed = 0) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/* ==========================================================================
   STYLE 1: CARTOON (Vibrant Storybook Illustrated)
   ========================================================================== */

function cartoonGrass(ctx, S) {
  const rng = createRng(101);
  ctx.fillStyle = '#4ec257';
  ctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 16; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 14 + rng() * 18;
    const color = i % 2 === 0 ? 'rgba(134, 239, 172, 0.34)' : 'rgba(22, 163, 74, 0.24)';
    drawWrapped(ctx, (c) => {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    });
  }

  const bladeColors = ['#15803d', '#16a34a', '#22c55e', '#86efac'];
  for (let i = 0; i < 54; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const h = 8 + rng() * 9;
    const lean = (rng() - 0.5) * 9;
    const col = bladeColors[Math.floor(rng() * bladeColors.length)];
    drawWrapped(ctx, (c) => {
      c.strokeStyle = col;
      c.lineWidth = 2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + lean * 0.4, y - h * 0.6, x + lean, y - h);
      c.stroke();
    });
  }

  const flowerSpots = [
    {x: 24, y: 30, petal: '#ffffff', center: '#facc15'},
    {x: 92, y: 54, petal: '#fef08a', center: '#f97316'},
    {x: 52, y: 102, petal: '#ffffff', center: '#facc15'},
    {x: 110, y: 112, petal: '#fbcfe8', center: '#facc15'},
  ];
  for (const f of flowerSpots) {
    drawWrapped(ctx, (c) => {
      c.fillStyle = f.petal;
      for (let a = 0; a < 5; a++) {
        const ang = (a * Math.PI * 2) / 5;
        c.beginPath();
        c.arc(f.x + Math.cos(ang) * 3.2, f.y + Math.sin(ang) * 3.2, 2.2, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = f.center;
      c.beginPath();
      c.arc(f.x, f.y, 2, 0, Math.PI * 2);
      c.fill();
    });
  }
}

function cartoonSky(ctx, S) {
  const grad = ctx.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, '#5ec2ff');
  grad.addColorStop(0.5, '#7dd3fc');
  grad.addColorStop(1, '#5ec2ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  for (let y = 14; y < S; y += 42) {
    ctx.beginPath();
    ctx.ellipse(S * 0.5, y, S * 0.6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const drawCloud = (cx, cy, sc) => {
    drawWrapped(ctx, (c) => {
      c.fillStyle = '#dbeafe';
      c.beginPath();
      c.arc(cx - 14 * sc, cy + 4 * sc, 11 * sc, 0, Math.PI * 2);
      c.arc(cx, cy + 4 * sc, 13 * sc, 0, Math.PI * 2);
      c.arc(cx + 15 * sc, cy + 4 * sc, 10 * sc, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(cx - 15 * sc, cy + 1 * sc, 10.5 * sc, 0, Math.PI * 2);
      c.arc(cx - 4 * sc, cy - 5 * sc, 13 * sc, 0, Math.PI * 2);
      c.arc(cx + 10 * sc, cy - 2 * sc, 11.5 * sc, 0, Math.PI * 2);
      c.arc(cx + 19 * sc, cy + 2 * sc, 8.5 * sc, 0, Math.PI * 2);
      c.fill();
    });
  };

  drawCloud(34, 34, 1.0);
  drawCloud(102, 92, 0.88);
  drawCloud(18, 108, 0.56);
}

function cartoonSand(ctx, S) {
  const rng = createRng(303);
  ctx.fillStyle = '#f4d58d';
  ctx.fillRect(0, 0, S, S);

  for (let row = 0; row < 4; row++) {
    const baseY = row * 32 + 12;
    const phase = row * 1.6;

    ctx.strokeStyle = 'rgba(194, 142, 62, 0.34)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const y = baseY + Math.sin((x / S) * Math.PI * 2 + phase) * 5.5;
      if (x === 0) ctx.moveTo(x, y + 3);
      else ctx.lineTo(x, y + 3);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 250, 224, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const y = baseY + Math.sin((x / S) * Math.PI * 2 + phase) * 5.5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const grainColors = ['#d4a359', '#c28b42', '#fff7db', '#e2b86d', '#a16207'];
  for (let i = 0; i < 140; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 0.8 + rng() * 1.4;
    ctx.fillStyle = grainColors[Math.floor(rng() * grainColors.length)];
    ctx.globalAlpha = 0.45 + rng() * 0.45;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (const sh of [
    {x: 34, y: 74, rot: -0.3},
    {x: 100, y: 28, rot: 0.4},
  ]) {
    drawWrapped(ctx, (c) => {
      c.save();
      c.translate(sh.x, sh.y);
      c.rotate(sh.rot);
      c.fillStyle = '#fef3c7';
      c.strokeStyle = '#d97706';
      c.lineWidth = 1;
      c.beginPath();
      c.arc(0, 0, 5.5, Math.PI, 0);
      c.lineTo(0, 4);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    });
  }
}

function cartoonWater(ctx, S) {
  const rng = createRng(404);
  ctx.fillStyle = '#18a3de';
  ctx.fillRect(0, 0, S, S);

  for (let row = 0; row < 4; row++) {
    const y0 = row * 32;
    ctx.fillStyle = row % 2 === 0 ? 'rgba(3, 105, 161, 0.2)' : 'rgba(56, 189, 248, 0.24)';
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= S; x += 8) {
      ctx.lineTo(x, y0 + 8 + Math.sin((x / S) * Math.PI * 2 + row) * 4);
    }
    ctx.lineTo(S, y0 + 24);
    ctx.lineTo(0, y0 + 24);
    ctx.closePath();
    ctx.fill();
  }

  for (let row = 0; row < 4; row++) {
    const baseY = row * 32 + 16;
    const shift = (row % 2) * 32;

    ctx.strokeStyle = 'rgba(12, 74, 110, 0.25)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const t = ((x + shift) / S) * Math.PI * 4;
      const y = baseY + Math.sin(t) * 4.5 + 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const t = ((x + shift) / S) * Math.PI * 4;
      const y = baseY + Math.sin(t) * 4.5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(240, 249, 255, 0.85)';
    ctx.lineWidth = 2;
    for (let k = 0; k < 2; k++) {
      const px = (k * 64 + (row % 2 === 0 ? 16 : 48)) % S;
      drawWrapped(ctx, (c) => {
        c.beginPath();
        c.arc(px, baseY - 1, 7, Math.PI * 1.15, Math.PI * 1.85);
        c.stroke();
      });
    }
  }

  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.arc(rng() * S, rng() * S, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function cartoonFire(ctx, S) {
  const rng = createRng(505);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, S, S);

  const drawFlameLick = (cx, cy, w, h, color, tilt) => {
    drawWrapped(ctx, (c) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(cx, cy + h * 0.5);
      c.bezierCurveTo(
        cx - w * 0.75,
        cy + h * 0.2,
        cx - w * 0.55 + tilt,
        cy - h * 0.25,
        cx + tilt,
        cy - h * 0.65,
      );
      c.bezierCurveTo(
        cx + w * 0.55 + tilt,
        cy - h * 0.2,
        cx + w * 0.75,
        cy + h * 0.2,
        cx,
        cy + h * 0.5,
      );
      c.closePath();
      c.fill();
    });
  };

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const cx = col * 32 + (row % 2) * 16 + (rng() - 0.5) * 6;
      const cy = row * 32 + 16 + (rng() - 0.5) * 6;
      drawFlameLick(cx, cy, 26, 36, '#ef4444', (rng() - 0.5) * 8);
    }
  }
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const cx = col * 32 + ((row + 1) % 2) * 16 + (rng() - 0.5) * 6;
      const cy = row * 32 + 18 + (rng() - 0.5) * 6;
      drawFlameLick(cx, cy, 20, 30, '#f97316', (rng() - 0.5) * 7);
    }
  }
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const cx = col * 32 + (row % 2) * 16 + (rng() - 0.5) * 4;
      const cy = row * 32 + 20 + (rng() - 0.5) * 5;
      drawFlameLick(cx, cy, 13, 22, '#facc15', (rng() - 0.5) * 5);
      drawFlameLick(cx, cy + 3, 7, 12, '#fef9c3', (rng() - 0.5) * 3);
    }
  }
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#ffffff';
    ctx.beginPath();
    ctx.arc(rng() * S, rng() * S, 1.3 + rng() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function cartoonSnow(ctx, S) {
  const rng = createRng(606);
  ctx.fillStyle = '#f0f8ff';
  ctx.fillRect(0, 0, S, S);

  for (let row = 0; row < 3; row++) {
    const y0 = row * 44 + 14;
    ctx.fillStyle = 'rgba(186, 230, 253, 0.42)';
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= S; x += 8) {
      ctx.lineTo(x, y0 + Math.sin((x / S) * Math.PI * 2 + row * 2.1) * 7);
    }
    ctx.lineTo(S, y0 + 18);
    ctx.lineTo(0, y0 + 18);
    ctx.closePath();
    ctx.fill();
  }

  const drawFlake = (cx, cy, radius, color, lw) => {
    drawWrapped(ctx, (c) => {
      c.strokeStyle = color;
      c.lineWidth = lw;
      c.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(cx + Math.cos(ang) * radius, cy + Math.sin(ang) * radius);
        c.stroke();

        const bx = cx + Math.cos(ang) * (radius * 0.58);
        const by = cy + Math.sin(ang) * (radius * 0.58);
        const branchLen = radius * 0.34;
        for (const side of [-0.6, 0.6]) {
          c.beginPath();
          c.moveTo(bx, by);
          c.lineTo(
            bx + Math.cos(ang + side) * branchLen,
            by + Math.sin(ang + side) * branchLen,
          );
          c.stroke();
        }
      }
    });
  };

  drawFlake(30, 32, 11, '#7dd3fc', 1.6);
  drawFlake(96, 26, 8, '#93c5fd', 1.4);
  drawFlake(72, 78, 12, '#60a5fa', 1.6);
  drawFlake(22, 102, 8.5, '#93c5fd', 1.4);
  drawFlake(112, 108, 9, '#7dd3fc', 1.5);

  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#ffffff' : '#bae6fd';
    ctx.beginPath();
    ctx.arc(rng() * S, rng() * S, 1.4 + rng() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function cartoonRocks(ctx, S) {
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, S, S);

  const stones = [
    {x: 18, y: 16, rx: 18, ry: 13, rot: -0.15, col: '#94a3b8'},
    {x: 56, y: 15, rx: 19, ry: 12, rot: 0.12, col: '#a8a29e'},
    {x: 96, y: 18, rx: 18, ry: 14, rot: -0.1, col: '#cbd5e1'},
    {x: 126, y: 14, rx: 14, ry: 12, rot: 0.1, col: '#78716c'},
    {x: 6, y: 44, rx: 16, ry: 13, rot: 0.14, col: '#b0b8c4'},
    {x: 38, y: 46, rx: 18, ry: 14, rot: -0.18, col: '#7c8798'},
    {x: 78, y: 45, rx: 20, ry: 13, rot: 0.08, col: '#a3a3a3'},
    {x: 112, y: 48, rx: 16, ry: 14, rot: -0.12, col: '#94a3b8'},
    {x: 20, y: 76, rx: 19, ry: 14, rot: 0.1, col: '#cbd5e1'},
    {x: 60, y: 78, rx: 18, ry: 13, rot: -0.14, col: '#8a94a6'},
    {x: 96, y: 76, rx: 17, ry: 13, rot: 0.16, col: '#a8a29e'},
    {x: 124, y: 78, rx: 14, ry: 13, rot: -0.08, col: '#9ca3af'},
    {x: 8, y: 108, rx: 16, ry: 14, rot: -0.12, col: '#94a3b8'},
    {x: 42, y: 109, rx: 19, ry: 13, rot: 0.12, col: '#a8a29e'},
    {x: 80, y: 108, rx: 18, ry: 14, rot: -0.16, col: '#b8c2d0'},
    {x: 114, y: 110, rx: 16, ry: 13, rot: 0.08, col: '#78716c'},
  ];

  for (const st of stones) {
    drawWrapped(ctx, (c) => {
      c.save();
      c.translate(st.x, st.y);
      c.rotate(st.rot);
      c.fillStyle = st.col;
      c.beginPath();
      c.ellipse(0, 0, st.rx, st.ry, 0, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = 'rgba(30, 41, 59, 0.35)';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 0, st.rx - 1, st.ry - 1, 0, 0.15, Math.PI - 0.15);
      c.stroke();

      c.fillStyle = 'rgba(255, 255, 255, 0.32)';
      c.beginPath();
      c.ellipse(-st.rx * 0.22, -st.ry * 0.28, st.rx * 0.45, st.ry * 0.28, -0.2, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });
  }
}

function cartoonBricks(ctx, S) {
  const rng = createRng(808);
  ctx.fillStyle = '#e5ded4';
  ctx.fillRect(0, 0, S, S);

  const rows = 4;
  const cols = 2;
  const brickH = S / rows;
  const brickW = S / cols;
  const gap = 3;
  const shades = ['#c85038', '#bc4530', '#d45e45', '#b33f2b', '#cf573e'];

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (brickW / 2);
    for (let c = -1; c <= cols; c++) {
      const bx = c * brickW + offset + gap / 2;
      const by = r * brickH + gap / 2;
      const bw = brickW - gap;
      const bh = brickH - gap;
      ctx.fillStyle = shades[Math.abs((r * 3 + c * 5 + 10) % shades.length)];
      fillRoundedRect(ctx, bx, by, bw, bh, 3);

      ctx.fillStyle = 'rgba(255, 237, 213, 0.26)';
      ctx.fillRect(bx + 2, by + 2, bw - 4, 3);
      ctx.fillStyle = 'rgba(67, 20, 7, 0.24)';
      ctx.fillRect(bx + 2, by + bh - 4, bw - 4, 3);

      for (let d = 0; d < 5; d++) {
        ctx.fillStyle = d % 2 === 0 ? 'rgba(67, 20, 7, 0.16)' : 'rgba(255, 247, 237, 0.16)';
        ctx.fillRect(bx + 4 + rng() * (bw - 8), by + 5 + rng() * (bh - 10), 2, 2);
      }
    }
  }
}

function cartoonWood(ctx, S) {
  const plankColors = ['#c98d4e', '#be8143', '#d29859', '#c18446'];
  const plankH = S / 4;

  for (let p = 0; p < 4; p++) {
    const y0 = p * plankH;
    ctx.fillStyle = plankColors[p];
    ctx.fillRect(0, y0, S, plankH);

    ctx.fillStyle = 'rgba(255, 243, 224, 0.2)';
    ctx.fillRect(0, y0 + 1, S, 3);

    for (let g = 0; g < 4; g++) {
      const gy = y0 + 6 + g * 6.5;
      ctx.strokeStyle = g % 2 === 0 ? 'rgba(120, 53, 15, 0.22)' : 'rgba(254, 243, 199, 0.16)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = 0; x <= S; x += 4) {
        const dy = Math.sin((x / S) * Math.PI * 2 + p * 1.7 + g) * 2.1;
        if (x === 0) ctx.moveTo(x, gy + dy);
        else ctx.lineTo(x, gy + dy);
      }
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(92, 42, 12, 0.48)';
    ctx.fillRect(0, y0 + plankH - 1.5, S, 1.5);

    const jointX = ((p * 47 + 26) % (S - 20)) + 10;
    ctx.fillStyle = 'rgba(92, 42, 12, 0.42)';
    ctx.fillRect(jointX, y0, 1.5, plankH);

    ctx.fillStyle = '#5c2d0c';
    ctx.beginPath();
    ctx.arc(jointX - 5, y0 + 8, 1.5, 0, Math.PI * 2);
    ctx.arc(jointX - 5, y0 + plankH - 8, 1.5, 0, Math.PI * 2);
    ctx.arc(jointX + 6, y0 + 8, 1.5, 0, Math.PI * 2);
    ctx.arc(jointX + 6, y0 + plankH - 8, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function cartoonNight(ctx, S) {
  const rng = createRng(1010);
  ctx.fillStyle = '#171d45';
  ctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 5; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 24 + rng() * 20;
    drawWrapped(ctx, (c) => {
      const grad = c.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
      grad.addColorStop(1, 'rgba(99, 102, 241, 0)');
      c.fillStyle = grad;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    });
  }

  for (let i = 0; i < 36; i++) {
    ctx.fillStyle = i % 4 === 0 ? '#fde68a' : '#e0e7ff';
    ctx.globalAlpha = 0.45 + rng() * 0.55;
    ctx.beginPath();
    ctx.arc(rng() * S, rng() * S, 0.7 + rng() * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const drawSparkle = (cx, cy, r, col) => {
    drawWrapped(ctx, (c) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(cx, cy - r);
      c.quadraticCurveTo(cx, cy, cx + r, cy);
      c.quadraticCurveTo(cx, cy, cx, cy + r);
      c.quadraticCurveTo(cx, cy, cx - r, cy);
      c.quadraticCurveTo(cx, cy, cx, cy - r);
      c.fill();
    });
  };
  drawSparkle(28, 30, 7.5, '#fde047');
  drawSparkle(96, 46, 5.5, '#fef9c3');
  drawSparkle(60, 100, 6.5, '#fde047');
  drawSparkle(112, 108, 4.5, '#bfdbfe');

  drawWrapped(ctx, (c) => {
    c.save();
    c.translate(82, 82);
    c.fillStyle = '#fde68a';
    c.beginPath();
    c.arc(0, 0, 8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#171d45';
    c.beginPath();
    c.arc(4, -2, 7, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });
}

function cartoonLava(ctx, S) {
  const grad = ctx.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#f97316');
  grad.addColorStop(0.5, '#facc15');
  grad.addColorStop(1, '#f97316');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  const crusts = [
    {x: 24, y: 24, rx: 19, ry: 14, rot: 0.2},
    {x: 78, y: 20, rx: 22, ry: 14, rot: -0.15},
    {x: 122, y: 36, rx: 16, ry: 18, rot: 0.1},
    {x: 42, y: 66, rx: 23, ry: 15, rot: -0.2},
    {x: 96, y: 74, rx: 20, ry: 16, rot: 0.18},
    {x: 16, y: 108, rx: 18, ry: 15, rot: -0.1},
    {x: 70, y: 112, rx: 22, ry: 14, rot: 0.14},
  ];

  for (const cr of crusts) {
    drawWrapped(ctx, (c) => {
      c.save();
      c.translate(cr.x, cr.y);
      c.rotate(cr.rot);
      c.fillStyle = 'rgba(220, 38, 38, 0.85)';
      c.beginPath();
      c.ellipse(0, 0, cr.rx + 3.5, cr.ry + 3.5, 0, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#292524';
      c.beginPath();
      c.ellipse(0, 0, cr.rx, cr.ry, 0, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#44403c';
      c.beginPath();
      c.ellipse(-cr.rx * 0.18, -cr.ry * 0.2, cr.rx * 0.52, cr.ry * 0.42, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });
  }

  for (const b of [
    {x: 52, y: 40, r: 3},
    {x: 104, y: 46, r: 2.5},
    {x: 16, y: 72, r: 2.8},
    {x: 72, y: 92, r: 3.2},
  ]) {
    drawWrapped(ctx, (c) => {
      c.fillStyle = '#fef08a';
      c.beginPath();
      c.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      c.fill();
    });
  }
}

function cartoonIce(ctx, S) {
  ctx.fillStyle = '#a5f3fc';
  ctx.fillRect(0, 0, S, S);

  const facets = [
    {pts: [[0, 0], [64, 0], [42, 48], [0, 36]], col: '#cffafe'},
    {pts: [[64, 0], [128, 0], [128, 36], [90, 52], [42, 48]], col: '#bae6fd'},
    {pts: [[0, 36], [42, 48], [28, 96], [0, 88]], col: '#7dd3fc'},
    {pts: [[42, 48], [90, 52], [74, 100], [28, 96]], col: '#e0f2fe'},
    {pts: [[90, 52], [128, 36], [128, 88], [74, 100]], col: '#67e8f9'},
    {pts: [[0, 88], [28, 96], [64, 128], [0, 128]], col: '#bae6fd'},
    {pts: [[28, 96], [74, 100], [64, 128]], col: '#a5f3fc'},
    {pts: [[74, 100], [128, 88], [128, 128], [64, 128]], col: '#cffafe'},
  ];

  for (const f of facets) {
    ctx.fillStyle = f.col;
    ctx.beginPath();
    f.pts.forEach(([x, y], idx) => {
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [
    [14, 24, 34, 8],
    [68, 78, 94, 58],
    [98, 28, 118, 12],
    [18, 118, 42, 98],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  for (const [gx, gy] of [
    [42, 48],
    [90, 52],
    [74, 100],
  ]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(gx, gy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function cartoonBark(ctx, S) {
  const rng = createRng(1301);
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(0, 0, S, S);

  // Vertical storybook bark ridges
  const cols = 8;
  const colW = S / cols;
  const shades = ['#7c4d2b', '#633c20', '#8b5732', '#5b361c'];
  for (let i = 0; i < cols; i++) {
    const x0 = i * colW;
    ctx.fillStyle = shades[i % shades.length];
    ctx.fillRect(x0, 0, colW, S);

    ctx.strokeStyle = 'rgba(42, 22, 10, 0.55)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let y = 0; y <= S; y += 4) {
      const dx = Math.sin((y / S) * Math.PI * 2 + i * 1.4) * 2.4;
      if (y === 0) ctx.moveTo(x0 + dx, y);
      else ctx.lineTo(x0 + dx, y);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(217, 165, 114, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let y = 0; y <= S; y += 4) {
      const dx = Math.sin((y / S) * Math.PI * 2 + i * 1.4) * 2.4 + 3.2;
      if (y === 0) ctx.moveTo(x0 + dx, y);
      else ctx.lineTo(x0 + dx, y);
    }
    ctx.stroke();
  }

  // Bark knot & subtle cracks
  for (const knot of [
    {x: 36, y: 42, rx: 7, ry: 11},
    {x: 98, y: 94, rx: 6, ry: 9},
  ]) {
    drawWrapped(ctx, (c) => {
      c.fillStyle = '#3f2210';
      c.beginPath();
      c.ellipse(knot.x, knot.y, knot.rx, knot.ry, 0.08, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#9c663c';
      c.lineWidth = 1.4;
      c.beginPath();
      c.ellipse(knot.x, knot.y, knot.rx + 2.5, knot.ry + 3, 0.08, 0, Math.PI * 2);
      c.stroke();
    });
  }
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(40, 20, 8, 0.35)' : 'rgba(180, 128, 78, 0.22)';
    ctx.fillRect(rng() * S, rng() * S, 1.8, 6 + rng() * 10);
  }
}

function cartoonLeaves(ctx, S) {
  const rng = createRng(1302);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 0, S, S);

  const drawLeaf = (x, y, rx, ry, rot, fill, vein) => {
    drawWrapped(ctx, (c) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(-rx, 0);
      c.quadraticCurveTo(0, -ry * 1.35, rx, 0);
      c.quadraticCurveTo(0, ry * 1.35, -rx, 0);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(20, 83, 45, 0.35)';
      c.lineWidth = 1;
      c.stroke();

      c.strokeStyle = vein;
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-rx * 0.72, 0);
      c.lineTo(rx * 0.78, 0);
      c.stroke();
      c.restore();
    });
  };

  const backColors = ['#166534', '#15803d', '#1e7e34'];
  const midColors = ['#22c55e', '#16a34a', '#2eb84a'];
  const topColors = ['#4ade80', '#86efac', '#65d85a'];

  for (let i = 0; i < 26; i++) {
    drawLeaf(
      rng() * S,
      rng() * S,
      12 + rng() * 6,
      6.5 + rng() * 3.5,
      rng() * Math.PI * 2,
      backColors[i % backColors.length],
      'rgba(134, 239, 172, 0.28)',
    );
  }
  for (let i = 0; i < 26; i++) {
    drawLeaf(
      rng() * S,
      rng() * S,
      11 + rng() * 5.5,
      6 + rng() * 3,
      rng() * Math.PI * 2,
      midColors[i % midColors.length],
      'rgba(187, 247, 208, 0.42)',
    );
  }
  for (let i = 0; i < 16; i++) {
    drawLeaf(
      rng() * S,
      rng() * S,
      9 + rng() * 4.5,
      5 + rng() * 2.5,
      rng() * Math.PI * 2,
      topColors[i % topColors.length],
      'rgba(240, 253, 244, 0.6)',
    );
  }
}

function cartoonFlowers(ctx, S) {
  const rng = createRng(1303);
  ctx.fillStyle = '#3fb950';
  ctx.fillRect(0, 0, S, S);

  // Soft foliage puffs underneath
  for (let i = 0; i < 22; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 10 + rng() * 10;
    drawWrapped(ctx, (c) => {
      c.fillStyle = i % 2 === 0 ? '#2ea043' : '#56d364';
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    });
  }

  const blooms = [
    {x: 20, y: 22, r: 9, petal: '#f472b6', center: '#fde047'},
    {x: 64, y: 18, r: 8.5, petal: '#ffffff', center: '#f59e0b'},
    {x: 108, y: 28, r: 9.5, petal: '#fb7185', center: '#fef08a'},
    {x: 38, y: 58, r: 10, petal: '#c084fc', center: '#fde047'},
    {x: 86, y: 62, r: 9, petal: '#facc15', center: '#f97316'},
    {x: 16, y: 98, r: 9, petal: '#38bdf8', center: '#fef08a'},
    {x: 62, y: 104, r: 10.5, petal: '#f43f5e', center: '#fde047'},
    {x: 112, y: 98, r: 8.5, petal: '#fbcfe8', center: '#f59e0b'},
  ];

  for (const b of blooms) {
    drawWrapped(ctx, (c) => {
      c.fillStyle = b.petal;
      for (let p = 0; p < 6; p++) {
        const ang = (p * Math.PI * 2) / 6;
        c.beginPath();
        c.arc(
          b.x + Math.cos(ang) * (b.r * 0.65),
          b.y + Math.sin(ang) * (b.r * 0.65),
          b.r * 0.48,
          0,
          Math.PI * 2,
        );
        c.fill();
      }
      c.fillStyle = b.center;
      c.beginPath();
      c.arc(b.x, b.y, b.r * 0.42, 0, Math.PI * 2);
      c.fill();
    });
  }
}

function cartoonDirt(ctx, S) {
  const rng = createRng(1304);
  ctx.fillStyle = '#85522d';
  ctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 20; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const rx = 12 + rng() * 16;
    const ry = 8 + rng() * 10;
    drawWrapped(ctx, (c) => {
      c.fillStyle = i % 2 === 0 ? 'rgba(101, 58, 28, 0.45)' : 'rgba(161, 108, 63, 0.32)';
      c.beginPath();
      c.ellipse(x, y, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Cute pebbles & soil clods
  const pebbles = ['#5c381c', '#a46c3c', '#9ca3af', '#6b7280', '#4a2b13'];
  for (let i = 0; i < 36; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const rx = 2.5 + rng() * 4.5;
    const ry = 2 + rng() * 3.5;
    const col = pebbles[i % pebbles.length];
    drawWrapped(ctx, (c) => {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
      c.fill();
    });
  }
  for (let i = 0; i < 80; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(42, 22, 10, 0.35)' : 'rgba(217, 174, 126, 0.28)';
    ctx.fillRect(rng() * S, rng() * S, 2, 2);
  }
}

function cartoonGold(ctx, S) {
  const grad = ctx.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#f59e0b');
  grad.addColorStop(0.28, '#fde047');
  grad.addColorStop(0.5, '#facc15');
  grad.addColorStop(0.76, '#fef08a');
  grad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Diagonal glossy metallic sheen bands
  ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
  for (let i = -1; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 64, 0);
    ctx.lineTo(i * 64 + 18, 0);
    ctx.lineTo(i * 64 - 46, S);
    ctx.lineTo(i * 64 - 64, S);
    ctx.closePath();
    ctx.fill();
  }

  // Faceted treasure shimmer + white 4-point glints
  for (const [cx, cy, r] of [
    [26, 26, 8],
    [88, 42, 6],
    [48, 92, 7.5],
    [108, 104, 6.5],
  ]) {
    drawWrapped(ctx, (c) => {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(cx, cy - r);
      c.quadraticCurveTo(cx, cy, cx + r, cy);
      c.quadraticCurveTo(cx, cy, cx, cy + r);
      c.quadraticCurveTo(cx, cy, cx - r, cy);
      c.quadraticCurveTo(cx, cy, cx, cy - r);
      c.fill();
    });
  }
}

function cartoonMetal(ctx, S) {
  const grad = ctx.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#94a3b8');
  grad.addColorStop(0.3, '#e2e8f0');
  grad.addColorStop(0.55, '#cbd5e1');
  grad.addColorStop(0.8, '#f8fafc');
  grad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Steel plate grid seams
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, S / 2 - 2, S / 2 - 2);
  ctx.strokeRect(S / 2 + 1, 1, S / 2 - 2, S / 2 - 2);
  ctx.strokeRect(1, S / 2 + 1, S / 2 - 2, S / 2 - 2);
  ctx.strokeRect(S / 2 + 1, S / 2 + 1, S / 2 - 2, S / 2 - 2);

  // Subtle brushed horizontal lines
  for (let y = 4; y < S; y += 6) {
    ctx.strokeStyle = y % 12 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(71,85,105,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(S, y);
    ctx.stroke();
  }

  // Shiny corner rivets
  const rivets = [
    [10, 10], [54, 10], [10, 54], [54, 54],
    [74, 10], [118, 10], [74, 54], [118, 54],
    [10, 74], [54, 74], [10, 118], [54, 118],
    [74, 74], [118, 74], [74, 118], [118, 118],
  ];
  for (const [rx, ry] of rivets) {
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(rx + 0.8, ry + 0.8, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(rx, ry, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(rx - 0.9, ry - 0.9, 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function cartoonFur(ctx, S) {
  const rng = createRng(1307);
  ctx.fillStyle = '#c4864b';
  ctx.fillRect(0, 0, S, S);

  // Soft plush directional tufts
  const tuftColors = ['#9c6232', '#b5743c', '#d69b61', '#e8b882', '#8a5226'];
  for (let i = 0; i < 120; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const len = 8 + rng() * 10;
    const sway = (rng() - 0.5) * 4;
    const col = tuftColors[i % tuftColors.length];
    drawWrapped(ctx, (c) => {
      c.strokeStyle = col;
      c.lineWidth = 2.6 + rng() * 1.4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + sway * 0.5, y + len * 0.5, x + sway, y + len);
      c.stroke();
    });
  }
}

function cartoonRainbow(ctx, S) {
  const bands = ['#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#00c7be', '#007aff', '#af52de', '#ff2d55'];
  const bandH = S / bands.length;
  for (let i = 0; i < bands.length; i++) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(0, i * bandH, S, bandH + 1);
  }
  // Soft wavy shimmer & little magic stars
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  for (let x = 0; x < S; x += 32) {
    ctx.beginPath();
    ctx.ellipse(x + 16, S * 0.5, 9, S * 0.65, 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [sx, sy, r] of [
    [24, 28, 5.5],
    [84, 54, 4.5],
    [46, 98, 5],
    [108, 18, 4],
  ]) {
    drawWrapped(ctx, (c) => {
      c.fillStyle = 'rgba(255, 255, 255, 0.9)';
      c.beginPath();
      c.moveTo(sx, sy - r);
      c.quadraticCurveTo(sx, sy, sx + r, sy);
      c.quadraticCurveTo(sx, sy, sx, sy + r);
      c.quadraticCurveTo(sx, sy, sx - r, sy);
      c.quadraticCurveTo(sx, sy, sx, sy - r);
      c.fill();
    });
  }
}

/* ==========================================================================
   STYLE 2: MINECRAFT (Authentic 16x16 Voxel Pixel-Art Block Textures)
   ========================================================================== */

function minecraftGrass(ctx, S) {
  const palette = ['#4b8b25', '#589c2e', '#65ab36', '#72b83e', '#3e771f', '#80c649'];
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const h = hash2d(x, y, 11);
    if (h > 0.97) return '#facc15'; // tiny pixel dandelion
    if (h < 0.03) return '#f1f5f9'; // tiny pixel daisy
    return palette[Math.floor(h * palette.length)];
  });
}

function minecraftSky(ctx, S) {
  paintPixelGrid(ctx, S, 16, (x, y) => {
    // Classic chunky blocky pixel clouds
    const inCloudA = y >= 2 && y <= 5 && x >= 1 && x <= 7 && !(y === 2 && (x === 1 || x === 7));
    const inCloudB = y >= 10 && y <= 13 && x >= 8 && x <= 14 && !(y === 10 && (x === 8 || x === 14));
    if (inCloudA || inCloudB) {
      if ((inCloudA && y === 5) || (inCloudB && y === 13)) return '#dbeafe';
      if ((inCloudA && y === 2) || (inCloudB && y === 10)) return '#ffffff';
      return hash2d(x, y, 22) > 0.7 ? '#f1f5f9' : '#ffffff';
    }
    const n = hash2d(x, y, 21);
    if (n > 0.85) return '#84b7ff';
    if (n < 0.15) return '#6da3f8';
    return '#79adff';
  });
}

function minecraftSand(ctx, S) {
  const palette = ['#dfd39e', '#d6c88d', '#e6dca8', '#cbbd81', '#ece3b6', '#c2b375'];
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const ripple = (x + y * 2) % 8 === 0 ? 1 : 0;
    const h = hash2d(x, y, 31);
    const idx = Math.min(palette.length - 1, Math.floor(h * 5) + ripple);
    return palette[idx];
  });
}

function minecraftWater(ctx, S) {
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const band = (y + Math.floor(x / 4)) % 4;
    const h = hash2d(x, y, 41);
    if (band === 0 && h > 0.42) return '#68a4ff';
    if (band === 0 && h > 0.2) return '#93c5fd';
    if (band === 2 && h < 0.45) return '#2258cc';
    return h > 0.5 ? '#3574ec' : '#2a65de';
  });
}

function minecraftFire(ctx, S) {
  paintPixelGrid(ctx, S, 16, (x, y) => {
    // Stylized rising pixel flame columns wrapping vertically every 16px
    const colWave = Math.sin((x / 16) * Math.PI * 4) * 2.5 + hash2d(x, 0, 51) * 3;
    const row = (y + Math.floor(colWave) + 16) % 16;
    const n = hash2d(x, y, 52);
    if (row >= 12) return n > 0.4 ? '#fef9c3' : '#fde047';
    if (row >= 8) return n > 0.45 ? '#facc15' : '#fb923c';
    if (row >= 4) return n > 0.45 ? '#f97316' : '#ea580c';
    if (row >= 2) return n > 0.5 ? '#dc2626' : '#ef4444';
    return n > 0.65 ? '#f97316' : '#991b1b';
  });
}

function minecraftSnow(ctx, S) {
  const palette = ['#f5fbff', '#ecf6fc', '#e1f0fa', '#ffffff', '#d6e9f7'];
  paintPixelGrid(ctx, S, 16, (x, y) => {
    // 2 tiny pixel snowflakes
    const flakeA = (x === 4 && Math.abs(y - 4) <= 1) || (y === 4 && Math.abs(x - 4) <= 1);
    const flakeB = (x === 12 && Math.abs(y - 11) <= 1) || (y === 11 && Math.abs(x - 12) <= 1);
    if (flakeA || flakeB) return '#93c5fd';
    return palette[Math.floor(hash2d(x, y, 61) * palette.length)];
  });
}

function minecraftRocks(ctx, S) {
  // Classic Minecraft cobblestone with dark pixel seams between stone chunks
  const seamMap = [
    '1110111101111011',
    '1220133201222012',
    '1210122101321011',
    '0000111100000011',
    '1211000012211000',
    '1322012113321012',
    '1211013212211013',
    '0000000000000000',
    '0122101112201121',
    '0133201223201232',
    '0121101112101121',
    '0000000000000000',
    '1220112210122101',
    '1320123320133201',
    '1210112110121101',
    '0000000000000000',
  ];
  const shades = {
    '0': '#4b5057',
    '1': '#767b82',
    '2': '#9197a0',
    '3': '#adb3bc',
  };
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const ch = seamMap[y][x];
    if (ch === '0') return hash2d(x, y, 71) > 0.5 ? '#444950' : '#535961';
    if (ch === '2' && hash2d(x, y, 72) > 0.72) return '#9ea4ad';
    return shades[ch];
  });
}

function minecraftBricks(ctx, S) {
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const row = Math.floor(y / 4);
    const inHorizMortar = y % 4 === 3;
    const shift = (row % 2) * 4;
    const inVertMortar = (x + shift) % 8 === 7;
    if (inHorizMortar || inVertMortar) {
      return hash2d(x, y, 81) > 0.5 ? '#cbd5e1' : '#d6d3d1';
    }
    const topEdge = y % 4 === 0;
    const h = hash2d(x, y, 82);
    if (topEdge) return h > 0.5 ? '#c45b43' : '#b84c35';
    if (h > 0.7) return '#9c3a28';
    if (h > 0.35) return '#ad422e';
    return '#8f3322';
  });
}

function minecraftWood(ctx, S) {
  const plankShades = [
    ['#b88b52', '#a87b44', '#c5975c', '#986c38'],
    ['#ae8048', '#9f723c', '#bc8e54', '#8f6331'],
    ['#c09358', '#b0834a', '#cca064', '#9c713c'],
    ['#b2854d', '#a27640', '#be9157', '#926735'],
  ];
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const plank = Math.floor(y / 4);
    const py = y % 4;
    if (py === 3) return '#6b4722'; // dark horizontal plank gap
    const jointX = (plank * 5 + 3) % 16;
    if (x === jointX) return '#754e26'; // vertical seam
    if (py === 0) return plankShades[plank][2];
    const h = hash2d(x, y, 91);
    return plankShades[plank][h > 0.65 ? 1 : h < 0.2 ? 3 : 0];
  });
}

function minecraftNight(ctx, S) {
  paintPixelGrid(ctx, S, 16, (x, y) => {
    // Chunky 3x3 pixel moon
    if (x >= 10 && x <= 12 && y >= 2 && y <= 4) {
      if (x === 12 && y === 2) return '#131b3d';
      return x === 10 && y === 2 ? '#fef9c3' : '#fde047';
    }
    // Crisp square pixel stars
    const stars = [
      [2, 2],
      [6, 5],
      [14, 7],
      [3, 10],
      [8, 12],
      [13, 14],
      [1, 14],
    ];
    for (const [sx, sy] of stars) {
      if (x === sx && y === sy) return (sx + sy) % 2 === 0 ? '#ffffff' : '#fef08a';
    }
    const h = hash2d(x, y, 101);
    if (h > 0.86) return '#19224d';
    if (h < 0.14) return '#0b1029';
    return '#101738';
  });
}

function minecraftLava(ctx, S) {
  const palette = ['#fef08a', '#facc15', '#f97316', '#ea580c', '#dc2626', '#7f1d1d'];
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const wave =
      Math.sin((x / 16) * Math.PI * 2 + (y / 16) * Math.PI * 2) * 0.5 +
      Math.cos((x / 16) * Math.PI * 4 - (y / 16) * Math.PI * 2) * 0.5;
    const val = (wave + 1) * 0.5 + (hash2d(x, y, 111) - 0.5) * 0.35;
    const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(val * palette.length)));
    return palette[idx];
  });
}

function minecraftIce(ctx, S) {
  paintPixelGrid(ctx, S, 16, (x, y) => {
    // Diagonal white pixel glints like Minecraft packed ice
    const diag1 = (x + y) === 7 && x >= 2 && x <= 5;
    const diag2 = (x + y) === 19 && x >= 9 && x <= 12;
    const diag3 = (x + y) === 15 && x >= 4 && x <= 6;
    if (diag1 || diag2 || diag3) return '#eff6ff';
    const h = hash2d(x, y, 121);
    if (h > 0.78) return '#bae6fd';
    if (h > 0.42) return '#8bc6fc';
    if (h > 0.16) return '#75b5f8';
    return '#62a5f2';
  });
}

function minecraftBark(ctx, S) {
  const cols = ['#5c3d22', '#4c321b', '#6d4a2a', '#3f2814', '#7a5532'];
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const ridge = x % 4;
    const h = hash2d(x, y, 131);
    if (ridge === 0) return h > 0.4 ? '#3d2613' : '#4a2f18';
    if (ridge === 2) return h > 0.5 ? '#75502e' : '#664425';
    return cols[Math.floor(h * cols.length)];
  });
}

function minecraftLeaves(ctx, S) {
  const shades = ['#2d6e1e', '#3a8426', '#4a9b30', '#1f5414', '#5bb13d', '#245e18'];
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const h = hash2d(x, y, 132);
    if ((x + y * 3) % 7 === 0 && h < 0.45) return '#184210';
    return shades[Math.floor(h * shades.length)];
  });
}

function minecraftFlowers(ctx, S) {
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const centers = [
      [3, 3, '#f43f5e'],
      [11, 4, '#facc15'],
      [7, 10, '#c084fc'],
      [13, 12, '#38bdf8'],
      [2, 13, '#ffffff'],
    ];
    for (const [fx, fy, col] of centers) {
      if (x === fx && y === fy) return '#fde047';
      if (Math.abs(x - fx) + Math.abs(y - fy) === 1) return col;
    }
    const g = ['#488a24', '#569c2d', '#3e771f', '#64ab36'];
    return g[Math.floor(hash2d(x, y, 133) * g.length)];
  });
}

function minecraftDirt(ctx, S) {
  const shades = ['#7d5434', '#6f482a', '#8d613e', '#5f3c21', '#966b47'];
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const h = hash2d(x, y, 134);
    if (h > 0.94) return '#9ca3af'; // tiny stone pixel
    return shades[Math.floor(h * shades.length)];
  });
}

function minecraftGold(ctx, S) {
  paintPixelGrid(ctx, S, 16, (x, y) => {
    if (x === 0 || y === 0) return '#fef08a';
    if (x === 15 || y === 15) return '#b45309';
    if (x === 1 || y === 1) return '#fde047';
    if (x === 14 || y === 14) return '#d97706';
    const diag = (x + y) % 16;
    if (diag >= 5 && diag <= 7) return '#fef9c3';
    const h = hash2d(x, y, 135);
    return h > 0.65 ? '#facc15' : h > 0.25 ? '#eab308' : '#f59e0b';
  });
}

function minecraftMetal(ctx, S) {
  paintPixelGrid(ctx, S, 16, (x, y) => {
    if (x === 0 || y === 0) return '#f8fafc';
    if (x === 15 || y === 15) return '#64748b';
    if ((x === 2 || x === 13) && (y === 2 || y === 13)) return '#475569';
    const h = hash2d(x, y, 136);
    return h > 0.72 ? '#e2e8f0' : h > 0.3 ? '#cbd5e1' : '#94a3b8';
  });
}

function minecraftFur(ctx, S) {
  const shades = ['#b5753d', '#9e6230', '#c9884e', '#8c5325', '#d99c64'];
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const stripe = (x + Math.floor(y / 2)) % 3 === 0 ? 1 : 0;
    const h = hash2d(x, y, 137);
    const idx = Math.min(shades.length - 1, Math.floor(h * 4) + stripe);
    return shades[idx];
  });
}

function minecraftRainbow(ctx, S) {
  const colors = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const idx = Math.floor(((y + Math.floor(x / 4)) % 16) / 2) % colors.length;
    return colors[idx];
  });
}

/* ==========================================================================
   STYLE 3: REAL (Rich Natural Photographic / Painterly Textures)
   ========================================================================== */

function realGrass(ctx, S) {
  const rng = createRng(201);
  // Deep natural turf shadow base
  ctx.fillStyle = '#2d5a24';
  ctx.fillRect(0, 0, S, S);

  // Soft mossy soil variation
  for (let i = 0; i < 24; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 12 + rng() * 20;
    const col = i % 2 === 0 ? 'rgba(65, 118, 44, 0.36)' : 'rgba(28, 62, 22, 0.34)';
    drawWrapped(ctx, (c) => {
      const g = c.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Dense overlapping realistic fine grass blades (dark underside -> sunlit tips)
  const shades = ['#1e4618', '#2f6b24', '#3f842c', '#539c36', '#6eb444', '#8cc757', '#4c7c28'];
  for (let i = 0; i < 340; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const h = 6 + rng() * 11;
    const lean = (rng() - 0.5) * 7;
    const col = shades[Math.floor(rng() * shades.length)];
    drawWrapped(ctx, (c) => {
      c.strokeStyle = col;
      c.lineWidth = 0.8 + rng() * 1.1;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + lean * 0.45, y - h * 0.55, x + lean, y - h);
      c.stroke();
    });
  }
}

function realSky(ctx, S) {
  const rng = createRng(202);
  // Natural cerulean daytime sky
  const grad = ctx.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, '#3b8fd9');
  grad.addColorStop(0.5, '#5daee8');
  grad.addColorStop(1, '#3b8fd9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Volumetric soft airbrushed clouds (layered shadow + warm sunlit highlights)
  const drawSoftCloud = (cx, cy, puffs) => {
    // Cool ambient underside shadow
    for (const p of puffs) {
      drawWrapped(ctx, (c) => {
        const g = c.createRadialGradient(
          cx + p.dx,
          cy + p.dy + 4,
          p.r * 0.15,
          cx + p.dx,
          cy + p.dy + 4,
          p.r * 1.15,
        );
        g.addColorStop(0, 'rgba(186, 212, 238, 0.55)');
        g.addColorStop(1, 'rgba(186, 212, 238, 0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(cx + p.dx, cy + p.dy + 4, p.r * 1.15, 0, Math.PI * 2);
        c.fill();
      });
    }
    // Bright sunlit vapor puffs
    for (const p of puffs) {
      drawWrapped(ctx, (c) => {
        const g = c.createRadialGradient(
          cx + p.dx - 2,
          cy + p.dy - 2,
          p.r * 0.1,
          cx + p.dx,
          cy + p.dy,
          p.r,
        );
        g.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        g.addColorStop(0.6, 'rgba(248, 252, 255, 0.55)');
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(cx + p.dx, cy + p.dy, p.r, 0, Math.PI * 2);
        c.fill();
      });
    }
  };

  drawSoftCloud(36, 36, [
    {dx: -16, dy: 2, r: 16},
    {dx: -2, dy: -6, r: 21},
    {dx: 14, dy: -2, r: 18},
    {dx: 24, dy: 4, r: 14},
  ]);
  drawSoftCloud(98, 92, [
    {dx: -18, dy: 3, r: 15},
    {dx: 0, dy: -4, r: 20},
    {dx: 16, dy: 1, r: 16},
  ]);

  // Subtle high-altitude cirrus wisps
  for (let i = 0; i < 8; i++) {
    const x = rng() * S;
    const y = rng() * S;
    drawWrapped(ctx, (c) => {
      c.fillStyle = 'rgba(255, 255, 255, 0.12)';
      c.beginPath();
      c.ellipse(x, y, 22 + rng() * 14, 3 + rng() * 3, -0.1, 0, Math.PI * 2);
      c.fill();
    });
  }
}

function realSand(ctx, S) {
  const rng = createRng(203);
  ctx.fillStyle = '#dec28d';
  ctx.fillRect(0, 0, S, S);

  // Soft wind-sculpted dune undulations
  for (let row = 0; row < 4; row++) {
    const y0 = row * 32;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + 32);
    g.addColorStop(0, 'rgba(255, 245, 222, 0.34)');
    g.addColorStop(0.45, 'rgba(180, 140, 82, 0.22)');
    g.addColorStop(1, 'rgba(255, 245, 222, 0.34)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= S; x += 6) {
      ctx.lineTo(x, y0 + Math.sin((x / S) * Math.PI * 2 + row * 1.4) * 5);
    }
    ctx.lineTo(S, y0 + 32);
    ctx.lineTo(0, y0 + 32);
    ctx.closePath();
    ctx.fill();
  }

  // Hundreds of fine natural quartz & shell mineral grains
  const grains = ['#b8965d', '#a6824b', '#f6e7c5', '#8c693a', '#e8d09e', '#ffffff', '#6e522d'];
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = grains[Math.floor(rng() * grains.length)];
    ctx.globalAlpha = 0.25 + rng() * 0.55;
    const sz = 0.7 + rng() * 1.3;
    ctx.fillRect(rng() * S, rng() * S, sz, sz);
  }
  ctx.globalAlpha = 1;
}

function realWater(ctx, S) {
  const rng = createRng(204);
  // Deep sunlit sea blue-teal base
  ctx.fillStyle = '#0e7490';
  ctx.fillRect(0, 0, S, S);

  // Translucent depth currents
  for (let i = 0; i < 14; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 18 + rng() * 24;
    const col = i % 2 === 0 ? 'rgba(6, 182, 212, 0.28)' : 'rgba(8, 51, 68, 0.28)';
    drawWrapped(ctx, (c) => {
      const g = c.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Organic sunlit caustic light webs
  const nodes = [
    [16, 18], [58, 12], [102, 22],
    [32, 54], [82, 48], [118, 62],
    [14, 92], [64, 88], [106, 98],
    [42, 122], [92, 120],
  ];
  for (const [cx, cy] of nodes) {
    drawWrapped(ctx, (c) => {
      c.strokeStyle = 'rgba(165, 243, 252, 0.38)';
      c.lineWidth = 2.4;
      c.beginPath();
      c.ellipse(cx, cy, 22, 14, 0.25, 0, Math.PI * 2);
      c.stroke();

      c.strokeStyle = 'rgba(236, 254, 255, 0.55)';
      c.lineWidth = 1.1;
      c.beginPath();
      c.ellipse(cx + 1, cy - 1, 20, 12, 0.25, 0.2, Math.PI * 1.2);
      c.stroke();
    });
  }

  // Soft specular sunlight glints
  for (let i = 0; i < 22; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, 4.5);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function realFire(ctx, S) {
  const rng = createRng(205);
  ctx.fillStyle = '#3b0a0a';
  ctx.fillRect(0, 0, S, S);

  // Billowing glowing heat plumes
  const layers = [
    {count: 26, rMin: 18, rMax: 30, col0: 'rgba(220, 38, 38, 0.65)', col1: 'rgba(127, 29, 29, 0)'},
    {count: 28, rMin: 14, rMax: 24, col0: 'rgba(249, 115, 22, 0.72)', col1: 'rgba(234, 88, 12, 0)'},
    {count: 24, rMin: 9, rMax: 17, col0: 'rgba(250, 204, 21, 0.75)', col1: 'rgba(249, 115, 22, 0)'},
    {count: 14, rMin: 5, rMax: 10, col0: 'rgba(255, 253, 232, 0.85)', col1: 'rgba(253, 224, 71, 0)'},
  ];
  for (const lay of layers) {
    for (let i = 0; i < lay.count; i++) {
      const x = rng() * S;
      const y = rng() * S;
      const rx = lay.rMin + rng() * (lay.rMax - lay.rMin);
      const ry = rx * (1.25 + rng() * 0.55);
      drawWrapped(ctx, (c) => {
        c.save();
        c.translate(x, y);
        c.scale(1, ry / rx);
        const g = c.createRadialGradient(0, 0, 1, 0, 0, rx);
        g.addColorStop(0, lay.col0);
        g.addColorStop(1, lay.col1);
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, rx, 0, Math.PI * 2);
        c.fill();
        c.restore();
      });
    }
  }

  // Fine incandescent drifting embers
  for (let i = 0; i < 28; i++) {
    const x = rng() * S;
    const y = rng() * S;
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#fef08a';
    ctx.beginPath();
    ctx.arc(x, y, 0.8 + rng() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function realSnow(ctx, S) {
  const rng = createRng(206);
  ctx.fillStyle = '#edf5fc';
  ctx.fillRect(0, 0, S, S);

  // Soft sunlit alpine snowdrifts with cool ambient sky-blue shadows
  for (let i = 0; i < 16; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const rx = 20 + rng() * 24;
    const ry = 10 + rng() * 14;
    const isShadow = i % 2 === 0;
    drawWrapped(ctx, (c) => {
      c.save();
      c.translate(x, y);
      c.scale(1, ry / rx);
      const g = c.createRadialGradient(0, 0, 1, 0, 0, rx);
      g.addColorStop(0, isShadow ? 'rgba(148, 187, 224, 0.34)' : 'rgba(255, 255, 255, 0.82)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, rx, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });
  }

  // Powdery micro-grain
  for (let i = 0; i < 380; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#ffffff' : '#cbdcf0';
    ctx.globalAlpha = 0.25 + rng() * 0.45;
    ctx.fillRect(rng() * S, rng() * S, 1.1, 1.1);
  }
  ctx.globalAlpha = 1;

  // Crisp sunlit diamond-dust ice glints
  for (let i = 0; i < 18; i++) {
    const x = rng() * S;
    const y = rng() * S;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function realRocks(ctx, S) {
  const rng = createRng(207);
  // Deep natural soil/moss mortar crevices
  ctx.fillStyle = '#2c2f33';
  ctx.fillRect(0, 0, S, S);

  const stones = [
    {x: 20, y: 18, rx: 20, ry: 15, rot: -0.18, base: '#6f7378', hi: '#9aa0a6'},
    {x: 62, y: 16, rx: 21, ry: 13, rot: 0.14, base: '#7c7872', hi: '#a6a19a'},
    {x: 104, y: 20, rx: 19, ry: 15, rot: -0.1, base: '#636870', hi: '#8c929c'},
    {x: 8, y: 50, rx: 18, ry: 15, rot: 0.12, base: '#767a80', hi: '#a1a6ad'},
    {x: 46, y: 52, rx: 20, ry: 15, rot: -0.16, base: '#65615c', hi: '#8d8882'},
    {x: 88, y: 50, rx: 21, ry: 14, rot: 0.08, base: '#7e838a', hi: '#aaafb6'},
    {x: 124, y: 52, rx: 17, ry: 14, rot: -0.12, base: '#6b6f75', hi: '#969ba2'},
    {x: 22, y: 86, rx: 21, ry: 15, rot: 0.1, base: '#7a7772', hi: '#a39f98'},
    {x: 66, y: 88, rx: 20, ry: 15, rot: -0.14, base: '#61666e', hi: '#8c929c'},
    {x: 106, y: 86, rx: 19, ry: 15, rot: 0.16, base: '#74787e', hi: '#9fa4ab'},
    {x: 10, y: 118, rx: 18, ry: 14, rot: -0.12, base: '#6d7178', hi: '#979ca4'},
    {x: 50, y: 120, rx: 21, ry: 14, rot: 0.12, base: '#7c7974', hi: '#a8a49d'},
    {x: 92, y: 118, rx: 20, ry: 15, rot: -0.15, base: '#666b72', hi: '#91979f'},
  ];

  for (const st of stones) {
    drawWrapped(ctx, (c) => {
      c.save();
      c.translate(st.x, st.y);
      c.rotate(st.rot);

      // Ambient occlusion rim
      c.fillStyle = 'rgba(15, 23, 42, 0.55)';
      c.beginPath();
      c.ellipse(1.5, 2, st.rx + 1, st.ry + 1, 0, 0, Math.PI * 2);
      c.fill();

      // Natural stone 3D radial shading
      const g = c.createRadialGradient(-st.rx * 0.3, -st.ry * 0.3, 2, 0, 0, Math.max(st.rx, st.ry));
      g.addColorStop(0, st.hi);
      g.addColorStop(0.65, st.base);
      g.addColorStop(1, '#3f4348');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(0, 0, st.rx, st.ry, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });
  }

  // Realistic granite mineral speckle across the surface
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.24)';
    ctx.fillRect(rng() * S, rng() * S, 1.2, 1.2);
  }
}

function realBricks(ctx, S) {
  const rng = createRng(208);
  // Rough sandy mortar bed
  ctx.fillStyle = '#c8c0b4';
  ctx.fillRect(0, 0, S, S);

  const rows = 4;
  const cols = 2;
  const brickH = S / rows;
  const brickW = S / cols;
  const gap = 3.5;
  const shades = ['#9e412c', '#8e3826', '#ad4c34', '#7f3324', '#a3442e', '#943e2c'];

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (brickW / 2);
    for (let c = -1; c <= cols; c++) {
      const bx = c * brickW + offset + gap / 2;
      const by = r * brickH + gap / 2;
      const bw = brickW - gap;
      const bh = brickH - gap;
      const base = shades[Math.abs((r * 5 + c * 3 + 12) % shades.length)];

      // Drop shadow into mortar
      ctx.fillStyle = 'rgba(41, 20, 14, 0.38)';
      ctx.fillRect(bx + 1, by + 1.5, bw, bh);

      // Kiln-fired gradient face
      const g = ctx.createLinearGradient(bx, by, bx, by + bh);
      g.addColorStop(0, base);
      g.addColorStop(1, '#6b271a');
      ctx.fillStyle = g;
      fillRoundedRect(ctx, bx, by, bw, bh, 1.5);

      // Subtle weathered highlight edge
      ctx.fillStyle = 'rgba(254, 215, 170, 0.16)';
      ctx.fillRect(bx + 1, by + 1, bw - 2, 2);
    }
  }

  // Rough clay & mortar mineral pitting
  for (let i = 0; i < 480; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(30, 12, 8, 0.18)' : 'rgba(255, 240, 220, 0.16)';
    ctx.fillRect(rng() * S, rng() * S, 1.3, 1.3);
  }
}

function realWood(ctx, S) {
  const rng = createRng(209);
  const plankH = S / 4;
  const tones = [
    ['#9a6336', '#7e4d26'],
    ['#8d572d', '#734420'],
    ['#a56e3e', '#86532a'],
    ['#915c31', '#774722'],
  ];

  for (let p = 0; p < 4; p++) {
    const y0 = p * plankH;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + plankH);
    g.addColorStop(0, tones[p][0]);
    g.addColorStop(0.55, tones[p][1]);
    g.addColorStop(1, tones[p][0]);
    ctx.fillStyle = g;
    ctx.fillRect(0, y0, S, plankH);

    // Fine realistic hardwood grain fibers
    for (let f = 0; f < 11; f++) {
      const fy = y0 + 2 + f * (plankH / 11);
      ctx.strokeStyle =
        f % 3 === 0 ? 'rgba(54, 26, 8, 0.28)' : 'rgba(235, 186, 132, 0.15)';
      ctx.lineWidth = 0.8 + (f % 2) * 0.5;
      ctx.beginPath();
      for (let x = 0; x <= S; x += 4) {
        const dy = Math.sin((x / S) * Math.PI * 2 + p * 2.1 + f * 0.4) * 1.6;
        if (x === 0) ctx.moveTo(x, fy + dy);
        else ctx.lineTo(x, fy + dy);
      }
      ctx.stroke();
    }

    // Crisp plank bevel shadow & highlight
    ctx.fillStyle = 'rgba(255, 232, 200, 0.18)';
    ctx.fillRect(0, y0 + 1, S, 1);
    ctx.fillStyle = 'rgba(38, 17, 5, 0.65)';
    ctx.fillRect(0, y0 + plankH - 1.5, S, 1.5);
  }

  // Subtle natural timber pore grain
  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = 'rgba(42, 18, 6, 0.16)';
    ctx.fillRect(rng() * S, rng() * S, 2.5 + rng() * 4, 0.8);
  }
}

function realNight(ctx, S) {
  const rng = createRng(210);
  // Deep cosmic midnight blue-black
  ctx.fillStyle = '#070b1d';
  ctx.fillRect(0, 0, S, S);

  // Soft Milky Way indigo & sapphire dust clouds
  for (let i = 0; i < 10; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 20 + rng() * 28;
    const col = i % 2 === 0 ? 'rgba(56, 78, 168, 0.18)' : 'rgba(109, 64, 168, 0.14)';
    drawWrapped(ctx, (c) => {
      const g = c.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Dense multi-magnitude pinprick starfield
  const tints = ['#ffffff', '#dbeafe', '#fef3c7', '#e0e7ff', '#fed7aa'];
  for (let i = 0; i < 110; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 0.4 + Math.pow(rng(), 2.6) * 1.6;
    ctx.fillStyle = tints[Math.floor(rng() * tints.length)];
    ctx.globalAlpha = 0.35 + rng() * 0.65;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 4 bright stars with soft photographic atmospheric halos
  for (const [sx, sy, rad] of [
    [26, 30, 5.5],
    [94, 48, 4.5],
    [58, 98, 5],
    [110, 106, 4],
  ]) {
    drawWrapped(ctx, (c) => {
      const g = c.createRadialGradient(sx, sy, 0.5, sx, sy, rad);
      g.addColorStop(0, 'rgba(255, 255, 255, 1)');
      g.addColorStop(0.35, 'rgba(191, 219, 254, 0.55)');
      g.addColorStop(1, 'rgba(191, 219, 254, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(sx, sy, rad, 0, Math.PI * 2);
      c.fill();
    });
  }
}

function realLava(ctx, S) {
  const rng = createRng(211);
  // White-hot & orange molten fissure bed
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 16; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 14 + rng() * 18;
    drawWrapped(ctx, (c) => {
      const g = c.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      g.addColorStop(0.5, 'rgba(249, 115, 22, 0.55)');
      g.addColorStop(1, 'rgba(220, 38, 38, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Rough dark cooling volcanic basalt plates with glowing heat edges
  const plates = [
    {x: 22, y: 22, rx: 20, ry: 15, rot: 0.25},
    {x: 78, y: 18, rx: 24, ry: 15, rot: -0.18},
    {x: 122, y: 38, rx: 17, ry: 19, rot: 0.12},
    {x: 42, y: 66, rx: 24, ry: 16, rot: -0.22},
    {x: 98, y: 74, rx: 22, ry: 17, rot: 0.16},
    {x: 18, y: 108, rx: 19, ry: 16, rot: -0.1},
    {x: 72, y: 112, rx: 23, ry: 15, rot: 0.14},
  ];
  for (const pl of plates) {
    drawWrapped(ctx, (c) => {
      c.save();
      c.translate(pl.x, pl.y);
      c.rotate(pl.rot);
      // Glowing ember rim
      const glow = c.createRadialGradient(0, 0, pl.rx * 0.6, 0, 0, pl.rx + 5);
      glow.addColorStop(0, 'rgba(220, 38, 38, 0.9)');
      glow.addColorStop(1, 'rgba(220, 38, 38, 0)');
      c.fillStyle = glow;
      c.beginPath();
      c.ellipse(0, 0, pl.rx + 5, pl.ry + 5, 0, 0, Math.PI * 2);
      c.fill();

      // Dark rough volcanic crust
      const crust = c.createRadialGradient(-4, -4, 2, 0, 0, pl.rx);
      crust.addColorStop(0, '#363230');
      crust.addColorStop(0.7, '#1c1917');
      crust.addColorStop(1, '#451a03');
      c.fillStyle = crust;
      c.beginPath();
      c.ellipse(0, 0, pl.rx, pl.ry, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });
  }

  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 5 === 0 ? 'rgba(251, 146, 60, 0.25)' : 'rgba(12, 10, 9, 0.35)';
    ctx.fillRect(rng() * S, rng() * S, 1.4, 1.4);
  }
}

function realIce(ctx, S) {
  const rng = createRng(212);
  // Deep translucent arctic blue-cyan ice
  const grad = ctx.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#bae6fd');
  grad.addColorStop(0.5, '#7dd3fc');
  grad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Soft cloudy trapped-air frost pockets inside the glacier ice
  for (let i = 0; i < 16; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 14 + rng() * 20;
    drawWrapped(ctx, (c) => {
      const g = c.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(255, 255, 255, 0.45)' : 'rgba(14, 116, 144, 0.18)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Sharp internal crystalline stress fractures
  const cracks = [
    [[0, 28], [36, 44], [78, 18], [128, 28]],
    [[24, 0], [36, 44], [54, 92], [24, 128]],
    [[78, 18], [96, 70], [128, 86]],
    [[0, 86], [54, 92], [96, 70]],
  ];
  for (const pts of cracks) {
    ctx.strokeStyle = 'rgba(14, 116, 144, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x + 1, y + 1) : ctx.lineTo(x + 1, y + 1)));
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  }

  // Glossy frost surface micro-bubbles
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.arc(rng() * S, rng() * S, 0.7 + rng() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function realBark(ctx, S) {
  const rng = createRng(213);
  ctx.fillStyle = '#4a2e1b';
  ctx.fillRect(0, 0, S, S);

  // Organic deep vertical bark plates & ridges
  for (let i = 0; i < 34; i++) {
    const x = rng() * S;
    const w = 3 + rng() * 6;
    drawWrapped(ctx, (c) => {
      const g = c.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, '#2a170c');
      g.addColorStop(0.35, '#6e472b');
      g.addColorStop(0.65, '#845838');
      g.addColorStop(1, '#331d10');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x, 0);
      for (let y = 0; y <= S; y += 8) {
        c.lineTo(x + Math.sin((y / S) * Math.PI * 2 + i) * 2.5, y);
      }
      for (let y = S; y >= 0; y -= 8) {
        c.lineTo(x + w + Math.sin((y / S) * Math.PI * 2 + i + 0.5) * 2.2, y);
      }
      c.closePath();
      c.fill();
    });
  }
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(214, 174, 134, 0.16)' : 'rgba(24, 12, 6, 0.34)';
    ctx.fillRect(rng() * S, rng() * S, 1.2, 3 + rng() * 6);
  }
}

function realLeaves(ctx, S) {
  const rng = createRng(214);
  ctx.fillStyle = '#103b19';
  ctx.fillRect(0, 0, S, S);

  const drawBotanicalLeaf = (x, y, rx, ry, rot, dark, light) => {
    drawWrapped(ctx, (c) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      const g = c.createLinearGradient(-rx, -ry, rx, ry);
      g.addColorStop(0, light);
      g.addColorStop(0.55, dark);
      g.addColorStop(1, '#0e3616');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(-rx, 0);
      c.bezierCurveTo(-rx * 0.4, -ry * 1.3, rx * 0.4, -ry * 1.15, rx, 0);
      c.bezierCurveTo(rx * 0.4, ry * 1.15, -rx * 0.4, ry * 1.3, -rx, 0);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(220, 252, 231, 0.28)';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(-rx * 0.8, 0);
      c.lineTo(rx * 0.85, 0);
      c.stroke();
      c.restore();
    });
  };

  for (let i = 0; i < 42; i++) {
    drawBotanicalLeaf(rng() * S, rng() * S, 10 + rng() * 6, 5 + rng() * 3, rng() * Math.PI * 2, '#165323', '#237532');
  }
  for (let i = 0; i < 36; i++) {
    drawBotanicalLeaf(rng() * S, rng() * S, 9 + rng() * 5, 4.5 + rng() * 2.5, rng() * Math.PI * 2, '#227a30', '#48a842');
  }
  for (let i = 0; i < 20; i++) {
    drawBotanicalLeaf(rng() * S, rng() * S, 8 + rng() * 4, 4 + rng() * 2, rng() * Math.PI * 2, '#3a9b3c', '#82d158');
  }
}

function realFlowers(ctx, S) {
  const rng = createRng(215);
  realLeaves(ctx, S);
  const palettes = [
    ['#ec4899', '#fbcfe8', '#fde047'],
    ['#f43f5e', '#fecdd3', '#fef08a'],
    ['#a855f7', '#e9d5ff', '#fde047'],
    ['#fb923c', '#ffedd5', '#7c2d12'],
    ['#ffffff', '#e0f2fe', '#f59e0b'],
  ];
  for (let i = 0; i < 14; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 6 + rng() * 5;
    const [pDark, pLight, center] = palettes[i % palettes.length];
    drawWrapped(ctx, (c) => {
      for (let p = 0; p < 7; p++) {
        const ang = (p * Math.PI * 2) / 7;
        const px = x + Math.cos(ang) * r * 0.62;
        const py = y + Math.sin(ang) * r * 0.62;
        const g = c.createRadialGradient(px, py, 0.5, px, py, r * 0.55);
        g.addColorStop(0, pLight);
        g.addColorStop(1, pDark);
        c.fillStyle = g;
        c.beginPath();
        c.arc(px, py, r * 0.52, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = center;
      c.beginPath();
      c.arc(x, y, r * 0.36, 0, Math.PI * 2);
      c.fill();
    });
  }
}

function realDirt(ctx, S) {
  const rng = createRng(216);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 30; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 10 + rng() * 18;
    drawWrapped(ctx, (c) => {
      const g = c.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(42, 24, 12, 0.45)' : 'rgba(130, 88, 52, 0.35)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    });
  }
  const specks = ['#3a2212', '#7a5234', '#9c734e', '#4d301a', '#8c857d'];
  for (let i = 0; i < 520; i++) {
    ctx.fillStyle = specks[Math.floor(rng() * specks.length)];
    ctx.globalAlpha = 0.35 + rng() * 0.5;
    const sz = 0.9 + rng() * 1.8;
    ctx.fillRect(rng() * S, rng() * S, sz, sz);
  }
  ctx.globalAlpha = 1;
}

function realGold(ctx, S) {
  const rng = createRng(217);
  const grad = ctx.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#925d0c');
  grad.addColorStop(0.22, '#f5c23b');
  grad.addColorStop(0.42, '#fff3b0');
  grad.addColorStop(0.62, '#c78a1a');
  grad.addColorStop(0.84, '#fce068');
  grad.addColorStop(1, '#925d0c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 140; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 252, 224, 0.16)' : 'rgba(120, 66, 8, 0.14)';
    ctx.lineWidth = 0.8 + rng() * 1.1;
    const y = rng() * S;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(S, y + (rng() - 0.5) * 4);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const x = rng() * S;
    const y = rng() * S;
    drawWrapped(ctx, (c) => {
      const g = c.createRadialGradient(x, y, 0.5, x, y, 7);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, 7, 0, Math.PI * 2);
      c.fill();
    });
  }
}

function realMetal(ctx, S) {
  const rng = createRng(218);
  const grad = ctx.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#64748b');
  grad.addColorStop(0.28, '#cbd5e1');
  grad.addColorStop(0.48, '#f8fafc');
  grad.addColorStop(0.7, '#94a3b8');
  grad.addColorStop(1, '#64748b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Fine brushed stainless steel micro-scratches
  for (let i = 0; i < 240; i++) {
    const y = rng() * S;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.18)' : 'rgba(30, 41, 59, 0.14)';
    ctx.lineWidth = 0.7 + rng() * 0.7;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(S, y);
    ctx.stroke();
  }
}

function realFur(ctx, S) {
  const rng = createRng(219);
  ctx.fillStyle = '#7c4c24';
  ctx.fillRect(0, 0, S, S);

  const hairs = ['#563114', '#7a4921', '#9c6233', '#bf834b', '#dba46d', '#edd0a8', '#683c19'];
  for (let i = 0; i < 420; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const len = 7 + rng() * 11;
    const dx = (rng() - 0.5) * 4.5;
    drawWrapped(ctx, (c) => {
      c.strokeStyle = hairs[Math.floor(rng() * hairs.length)];
      c.lineWidth = 0.8 + rng() * 1.1;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + dx * 0.5, y + len * 0.5, x + dx, y + len);
      c.stroke();
    });
  }
}

function realRainbow(ctx, S) {
  const grad = ctx.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#ff3b30');
  grad.addColorStop(0.16, '#ff9500');
  grad.addColorStop(0.32, '#ffd60a');
  grad.addColorStop(0.48, '#22c55e');
  grad.addColorStop(0.64, '#06b6d4');
  grad.addColorStop(0.8, '#6366f1');
  grad.addColorStop(0.92, '#ec4899');
  grad.addColorStop(1, '#ff3b30');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Soft prismatic light sheen
  const rng = createRng(220);
  for (let i = 0; i < 20; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 10 + rng() * 18;
    drawWrapped(ctx, (c) => {
      const g = c.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    });
  }
}

const PAINTERS_BY_STYLE = {
  cartoon: {
    grass: cartoonGrass,
    sky: cartoonSky,
    sand: cartoonSand,
    water: cartoonWater,
    fire: cartoonFire,
    snow: cartoonSnow,
    rocks: cartoonRocks,
    bricks: cartoonBricks,
    wood: cartoonWood,
    night: cartoonNight,
    lava: cartoonLava,
    ice: cartoonIce,
    bark: cartoonBark,
    leaves: cartoonLeaves,
    flowers: cartoonFlowers,
    dirt: cartoonDirt,
    gold: cartoonGold,
    metal: cartoonMetal,
    fur: cartoonFur,
    rainbow: cartoonRainbow,
  },
  minecraft: {
    grass: minecraftGrass,
    sky: minecraftSky,
    sand: minecraftSand,
    water: minecraftWater,
    fire: minecraftFire,
    snow: minecraftSnow,
    rocks: minecraftRocks,
    bricks: minecraftBricks,
    wood: minecraftWood,
    night: minecraftNight,
    lava: minecraftLava,
    ice: minecraftIce,
    bark: minecraftBark,
    leaves: minecraftLeaves,
    flowers: minecraftFlowers,
    dirt: minecraftDirt,
    gold: minecraftGold,
    metal: minecraftMetal,
    fur: minecraftFur,
    rainbow: minecraftRainbow,
  },
  realistic: {
    grass: realGrass,
    sky: realSky,
    sand: realSand,
    water: realWater,
    fire: realFire,
    snow: realSnow,
    rocks: realRocks,
    bricks: realBricks,
    wood: realWood,
    night: realNight,
    lava: realLava,
    ice: realIce,
    bark: realBark,
    leaves: realLeaves,
    flowers: realFlowers,
    dirt: realDirt,
    gold: realGold,
    metal: realMetal,
    fur: realFur,
    rainbow: realRainbow,
  },
};

const PHOTO_TILE_SIZE = 256;
const PHOTO_BLEND_BAND = 48;

// Photorealistic two-panel texture sheets mapped to each realistic tile
const REAL_TILE_PHOTO_SPECS = {
  grass: {
    url: '/src/assets/images/real_tiles_grass_sky_1796159431251.jpg',
    x0: 0.02,
    x1: 0.48,
    y0: 0.03,
    y1: 0.97,
  },
  sky: {
    url: '/src/assets/images/real_tiles_grass_sky_1796159431251.jpg',
    x0: 0.52,
    x1: 0.98,
    y0: 0.03,
    y1: 0.97,
  },
  sand: {
    url: '/src/assets/images/real_tiles_sand_water_1796159431877.jpg',
    x0: 0.02,
    x1: 0.48,
    y0: 0.03,
    y1: 0.97,
  },
  water: {
    url: '/src/assets/images/real_tiles_sand_water_1796159431877.jpg',
    x0: 0.52,
    x1: 0.98,
    y0: 0.2,
    y1: 0.98,
  },
  fire: {
    url: '/src/assets/images/real_tiles_fire_snow_1796159433751.jpg',
    x0: 0.02,
    x1: 0.48,
    y0: 0.03,
    y1: 0.97,
  },
  snow: {
    url: '/src/assets/images/real_tiles_fire_snow_1796159433751.jpg',
    x0: 0.52,
    x1: 0.98,
    y0: 0.03,
    y1: 0.97,
  },
  rocks: {
    url: '/src/assets/images/real_tiles_rocks_bricks_1796159434598.jpg',
    x0: 0.02,
    x1: 0.48,
    y0: 0.03,
    y1: 0.97,
  },
  bricks: {
    url: '/src/assets/images/real_tiles_rocks_bricks_1796159434598.jpg',
    x0: 0.52,
    x1: 0.98,
    y0: 0.04,
    y1: 0.94,
    blendBand: 30,
  },
  wood: {
    url: '/src/assets/images/real_tiles_wood_night_1796159436050.jpg',
    x0: 0.02,
    x1: 0.48,
    y0: 0.04,
    y1: 0.94,
    blendBand: 32,
  },
  night: {
    url: '/src/assets/images/real_tiles_wood_night_1796159436050.jpg',
    x0: 0.52,
    x1: 0.98,
    y0: 0.03,
    y1: 0.97,
  },
  lava: {
    url: '/src/assets/images/real_tiles_lava_ice_1796159436518.jpg',
    x0: 0.02,
    x1: 0.48,
    y0: 0.03,
    y1: 0.97,
  },
  ice: {
    url: '/src/assets/images/real_tiles_lava_ice_1796159436518.jpg',
    x0: 0.52,
    x1: 0.98,
    y0: 0.03,
    y1: 0.97,
  },
};

const PHOTO_SHEET_CACHE = new Map();
const PHOTO_TILE_APPLIED = new Set();
const REAL_READY_LISTENERS = new Set();

function notifyRealisticTileLoaded(tileIds) {
  for (const fn of REAL_READY_LISTENERS) {
    try {
      fn(tileIds);
    } catch {
      // ignore listener errors
    }
  }
}

export function onRealisticTilesReady(listener) {
  if (typeof listener !== 'function') return () => {};
  REAL_READY_LISTENERS.add(listener);
  return () => REAL_READY_LISTENERS.delete(listener);
}

/**
 * Converts a cropped photo region into a 100% seamless repeating tile using a
 * 2-pass separable smoothstep overlap blend (horizontal then vertical).
 */
function paintSeamlessPhotoTile(targetCanvas, img, spec) {
  const T = targetCanvas.width;
  const B = Math.min(Math.floor(T * 0.24), spec.blendBand || PHOTO_BLEND_BAND);
  const srcTotal = T + B;

  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return false;

  const rx0 = Math.round(spec.x0 * iw);
  const ry0 = Math.round(spec.y0 * ih);
  const rw = Math.max(16, Math.round((spec.x1 - spec.x0) * iw));
  const rh = Math.max(16, Math.round((spec.y1 - spec.y0) * ih));
  const side = Math.min(rw, rh);
  const sx = rx0 + Math.floor((rw - side) / 2);
  const sy = ry0 + Math.floor((rh - side) / 2);

  // Stage 1: Sample square region at (T + B) x (T + B)
  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = srcTotal;
  rawCanvas.height = srcTotal;
  const rawCtx = rawCanvas.getContext('2d', {willReadFrequently: true});
  if (!rawCtx) return false;
  rawCtx.imageSmoothingEnabled = true;
  rawCtx.imageSmoothingQuality = 'high';
  rawCtx.drawImage(img, sx, sy, side, side, 0, 0, srcTotal, srcTotal);
  const rawBytes = rawCtx.getImageData(0, 0, srcTotal, srcTotal).data;

  // Stage 2: Horizontal wrap-blend -> T x (T + B)
  const horizBytes = new Uint8ClampedArray(T * srcTotal * 4);
  for (let y = 0; y < srcTotal; y++) {
    const rawRow = y * srcTotal;
    const hRow = y * T;
    for (let x = 0; x < T; x++) {
      const dstIdx = (hRow + x) * 4;
      const aIdx = (rawRow + x) * 4;
      if (x < B) {
        const u = x / B;
        const w = u * u * (3 - 2 * u);
        const inv = 1 - w;
        const bIdx = (rawRow + x + T) * 4;
        horizBytes[dstIdx] = Math.round(rawBytes[aIdx] * w + rawBytes[bIdx] * inv);
        horizBytes[dstIdx + 1] = Math.round(rawBytes[aIdx + 1] * w + rawBytes[bIdx + 1] * inv);
        horizBytes[dstIdx + 2] = Math.round(rawBytes[aIdx + 2] * w + rawBytes[bIdx + 2] * inv);
        horizBytes[dstIdx + 3] = 255;
      } else {
        horizBytes[dstIdx] = rawBytes[aIdx];
        horizBytes[dstIdx + 1] = rawBytes[aIdx + 1];
        horizBytes[dstIdx + 2] = rawBytes[aIdx + 2];
        horizBytes[dstIdx + 3] = 255;
      }
    }
  }

  // Stage 3: Vertical wrap-blend -> T x T
  const outCtx = targetCanvas.getContext('2d');
  if (!outCtx) return false;
  const outImg = outCtx.createImageData(T, T);
  const outBytes = outImg.data;

  for (let y = 0; y < T; y++) {
    const rowA = y * T;
    const rowB = (y + T) * T;
    const isBlendRow = y < B;
    const u = isBlendRow ? y / B : 1;
    const w = isBlendRow ? u * u * (3 - 2 * u) : 1;
    const inv = 1 - w;

    for (let x = 0; x < T; x++) {
      const dstIdx = (rowA + x) * 4;
      if (isBlendRow) {
        const bIdx = (rowB + x) * 4;
        outBytes[dstIdx] = Math.round(horizBytes[dstIdx] * w + horizBytes[bIdx] * inv);
        outBytes[dstIdx + 1] = Math.round(horizBytes[dstIdx + 1] * w + horizBytes[bIdx + 1] * inv);
        outBytes[dstIdx + 2] = Math.round(horizBytes[dstIdx + 2] * w + horizBytes[bIdx + 2] * inv);
        outBytes[dstIdx + 3] = 255;
      } else {
        outBytes[dstIdx] = horizBytes[dstIdx];
        outBytes[dstIdx + 1] = horizBytes[dstIdx + 1];
        outBytes[dstIdx + 2] = horizBytes[dstIdx + 2];
        outBytes[dstIdx + 3] = 255;
      }
    }
  }

  outCtx.putImageData(outImg, 0, 0);
  return true;
}

function loadPhotoSheet(url) {
  const existing = PHOTO_SHEET_CACHE.get(url);
  if (existing) return existing;

  const entry = {status: 'loading', img: null};
  PHOTO_SHEET_CACHE.set(url, entry);

  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    entry.status = 'loaded';
    entry.img = img;
    const updatedTileIds = [];
    for (const [tileId, spec] of Object.entries(REAL_TILE_PHOTO_SPECS)) {
      if (spec.url !== url) continue;
      const cacheKey = `realistic:${tileId}`;
      let canvas = TILE_CANVAS_CACHE.get(cacheKey);
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.width = PHOTO_TILE_SIZE;
        canvas.height = PHOTO_TILE_SIZE;
        TILE_CANVAS_CACHE.set(cacheKey, canvas);
      }
      if (paintSeamlessPhotoTile(canvas, img, spec)) {
        PHOTO_TILE_APPLIED.add(tileId);
        TILE_PREVIEW_CACHE.delete(cacheKey);
        invalidateBrushCachesForTile(tileId, 'realistic');
        updatedTileIds.push(tileId);
      }
    }
    if (updatedTileIds.length > 0) {
      notifyRealisticTileLoaded(updatedTileIds);
    }
  };
  img.onerror = () => {
    entry.status = 'error';
  };
  img.src = url;
  return entry;
}

function invalidateBrushCachesForTile(tileId, tileStyle) {
  const prefix = `${tileStyle}:${tileId}:`;
  for (const key of Array.from(BRUSH_SCALED_CANVAS_CACHE.keys())) {
    if (key.startsWith(prefix)) BRUSH_SCALED_CANVAS_CACHE.delete(key);
  }
  for (const key of Array.from(BRUSH_PATTERN_CACHE.keys())) {
    if (key.startsWith(prefix)) BRUSH_PATTERN_CACHE.delete(key);
  }
}

export function preloadRealisticTiles() {
  const urls = new Set(Object.values(REAL_TILE_PHOTO_SPECS).map((s) => s.url));
  for (const url of urls) {
    loadPhotoSheet(url);
  }
}

export function getTileCanvas(tileId, tileStyle = 'cartoon') {
  const normStyle = normalizeTileStyle(tileStyle);
  const cacheKey = `${normStyle}:${tileId}`;
  if (TILE_CANVAS_CACHE.has(cacheKey)) {
    const cached = TILE_CANVAS_CACHE.get(cacheKey);
    if (normStyle === 'realistic' && !PHOTO_TILE_APPLIED.has(tileId)) {
      const spec = REAL_TILE_PHOTO_SPECS[tileId];
      if (spec) {
        const entry = loadPhotoSheet(spec.url);
        if (entry.status === 'loaded' && entry.img) {
          if (paintSeamlessPhotoTile(cached, entry.img, spec)) {
            PHOTO_TILE_APPLIED.add(tileId);
            TILE_PREVIEW_CACHE.delete(cacheKey);
            invalidateBrushCachesForTile(tileId, 'realistic');
          }
        }
      }
    }
    return cached;
  }

  const isReal = normStyle === 'realistic';
  const hasPhotoSpec = isReal && Boolean(REAL_TILE_PHOTO_SPECS[tileId]);
  const size = hasPhotoSpec ? PHOTO_TILE_SIZE : TILE_SIZE;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  TILE_CANVAS_CACHE.set(cacheKey, canvas);

  if (hasPhotoSpec) {
    const spec = REAL_TILE_PHOTO_SPECS[tileId];
    const entry = loadPhotoSheet(spec.url);
    if (entry.status === 'loaded' && entry.img) {
      if (paintSeamlessPhotoTile(canvas, entry.img, spec)) {
        PHOTO_TILE_APPLIED.add(tileId);
        return canvas;
      }
    }
    // Instant procedural fallback painted at TILE_SIZE scaled to PHOTO_TILE_SIZE while photo loads
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.scale(size / TILE_SIZE, size / TILE_SIZE);
      const painter = PAINTERS_BY_STYLE.realistic[tileId] || PAINTERS_BY_STYLE.realistic.grass;
      painter(ctx, TILE_SIZE);
      ctx.restore();
    }
    return canvas;
  }

  const ctx = canvas.getContext('2d');
  if (ctx) {
    const styleMap = PAINTERS_BY_STYLE[normStyle] || PAINTERS_BY_STYLE.cartoon;
    const painter = styleMap[tileId] || styleMap.grass;
    painter(ctx, TILE_SIZE);
  }
  return canvas;
}

export function getTilePreviewUrl(tileId, tileStyle = 'cartoon') {
  const normStyle = normalizeTileStyle(tileStyle);
  const cacheKey = `${normStyle}:${tileId}`;
  if (TILE_PREVIEW_CACHE.has(cacheKey)) {
    return TILE_PREVIEW_CACHE.get(cacheKey);
  }
  const canvas = getTileCanvas(tileId, normStyle);
  const url = canvas.toDataURL(normStyle === 'realistic' ? 'image/jpeg' : 'image/png', 0.88);
  TILE_PREVIEW_CACHE.set(cacheKey, url);
  return url;
}

/**
 * Returns a crisp scaled tile canvas sized nicely for brush strokes, outlines,
 * and text fills (e.g. 96px repeating patch so wood grain, leaves, fire, and
 * water read clearly even inside medium-width strokes).
 */
export function getScaledTileCanvas(tileId, tileStyle = 'cartoon', targetSize = 96) {
  const normStyle = normalizeTileStyle(tileStyle);
  const px = Math.max(32, Math.min(256, Math.round(targetSize)));
  const cacheKey = `${normStyle}:${tileId}:${px}`;
  if (BRUSH_SCALED_CANVAS_CACHE.has(cacheKey)) {
    return BRUSH_SCALED_CANVAS_CACHE.get(cacheKey);
  }
  const src = getTileCanvas(tileId, normStyle);
  const out = document.createElement('canvas');
  out.width = px;
  out.height = px;
  const ctx = out.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = normStyle !== 'minecraft';
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, 0, 0, px, px);
  }
  BRUSH_SCALED_CANVAS_CACHE.set(cacheKey, out);
  return out;
}

/**
 * Returns a cached repeating CanvasPattern ready for Canvas2D strokeStyle / fillStyle.
 */
export function getBrushTilePattern(tileId, tileStyle = 'cartoon', targetSize = 96) {
  const normStyle = normalizeTileStyle(tileStyle);
  const px = Math.max(32, Math.min(256, Math.round(targetSize)));
  const cacheKey = `${normStyle}:${tileId}:${px}`;
  if (BRUSH_PATTERN_CACHE.has(cacheKey)) {
    return BRUSH_PATTERN_CACHE.get(cacheKey);
  }
  if (!sharedPatternCtx) {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 4;
    sharedPatternCtx = c.getContext('2d');
  }
  if (!sharedPatternCtx) return null;
  const scaled = getScaledTileCanvas(tileId, normStyle, px);
  const pattern = sharedPatternCtx.createPattern(scaled, 'repeat');
  if (pattern) {
    BRUSH_PATTERN_CACHE.set(cacheKey, pattern);
  }
  return pattern;
}

/**
 * Composites a seamless world-aligned tile pattern inside an alpha mask image.
 */
export function buildTiledMaskCanvas({
  maskImg,
  width,
  height,
  tileId,
  tileStyle = 'cartoon',
  offsetX = 0,
  offsetY = 0,
  tileScale = 1,
}) {
  const normStyle = normalizeTileStyle(tileStyle);
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  if (!ctx) return out;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(maskImg, 0, 0, w, h);

  ctx.globalCompositeOperation = 'source-in';
  ctx.imageSmoothingEnabled = normStyle !== 'minecraft';
  const tileCanvas = getTileCanvas(tileId, normStyle);
  const pattern = ctx.createPattern(tileCanvas, 'repeat');
  if (pattern) {
    const sc = Math.max(0.25, Math.min(3, Number(tileScale) || 1));
    ctx.save();
    ctx.translate(-offsetX, -offsetY);
    ctx.scale(sc, sc);
    ctx.fillStyle = pattern;
    ctx.fillRect(offsetX / sc - 2, offsetY / sc - 2, w / sc + 4, h / sc + 4);
    ctx.restore();
  }
  return out;
}
