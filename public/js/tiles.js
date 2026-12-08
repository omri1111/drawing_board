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
    id: 'rainbow',
    name: 'Радуга',
    names: {en: 'rainbow', ru: 'радуга', he: 'קשת'},
    fallbackColor: '#ec4899',
    flatMaskColor: [214, 108, 168],
  },
  {
    id: 'grass',
    name: 'Трава',
    names: {en: 'grass', ru: 'трава', he: 'דשא'},
    fallbackColor: '#48b853',
    flatMaskColor: [101, 163, 73],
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
    id: 'sky',
    name: 'Небо',
    names: {en: 'sky', ru: 'небо', he: 'שמיים'},
    fallbackColor: '#6ec6ff',
    flatMaskColor: [113, 189, 237],
  },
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
    id: 'flowers',
    name: 'Цветы',
    names: {en: 'flowers', ru: 'цветы', he: 'פרחים'},
    fallbackColor: '#ec4899',
    flatMaskColor: [176, 118, 148],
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
  // 2D side-view standing meadow grass: layered horizontal bands of upright lush blades (dark roots -> vibrant emerald -> sunlit tips)
  const bg = ctx.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0, '#4ade80');
  bg.addColorStop(0.5, '#22c55e');
  bg.addColorStop(1, '#15803d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  // 4 overlapping side-view meadow grass rows wrapping seamlessly
  const rows = 4;
  const rowH = S / rows;
  const rowPalettes = [
    ['#14532d', '#166534', '#16a34a'],
    ['#166534', '#15803d', '#22c55e'],
    ['#15803d', '#22c55e', '#4ade80'],
    ['#16a34a', '#4ade80', '#86efac'],
  ];

  for (let r = 0; r < rows; r++) {
    const baseY = (r + 1) * rowH + 6;
    // Soft shaded grass base strip beneath this row of standing blades
    drawWrapped(ctx, (c) => {
      c.fillStyle = 'rgba(20, 83, 45, 0.24)';
      c.fillRect(0, baseY - 12, S, 12);
    });

    // Dense upright standing tapered grass blades rising vertically upward
    const bladesInRow = 28;
    for (let i = 0; i < bladesInRow; i++) {
      const bx = (i / bladesInRow) * S + (rng() - 0.5) * 4.5;
      const h = 24 + rng() * 18;
      const lean = (rng() - 0.5) * 9;
      const halfW = 2.1 + rng() * 1.6;
      const [baseCol, midCol, tipCol] = rowPalettes[(r + (i % 2)) % rowPalettes.length];
      drawWrapped(ctx, (c) => {
        const g = c.createLinearGradient(bx, baseY, bx + lean, baseY - h);
        g.addColorStop(0, baseCol);
        g.addColorStop(0.55, midCol);
        g.addColorStop(1, tipCol);
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(bx - halfW, baseY);
        c.quadraticCurveTo(bx + lean * 0.3 - halfW * 0.45, baseY - h * 0.55, bx + lean, baseY - h);
        c.quadraticCurveTo(bx + lean * 0.3 + halfW * 0.45, baseY - h * 0.55, bx + halfW, baseY);
        c.closePath();
        c.fill();
      });
    }
  }

  // Sunlit bright lime upright accent grass tips standing in the foreground
  for (let i = 0; i < 36; i++) {
    const bx = rng() * S;
    const by = rng() * S;
    const h = 14 + rng() * 12;
    const lean = (rng() - 0.5) * 6;
    drawWrapped(ctx, (c) => {
      c.strokeStyle = i % 3 === 0 ? '#bef264' : '#86efac';
      c.lineWidth = 1.6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(bx, by);
      c.quadraticCurveTo(bx + lean * 0.4, by - h * 0.55, bx + lean, by - h);
      c.stroke();
    });
  }
}

function cartoonSky(ctx, S) {
  // 2D side-view sky with crisp flat-bottomed cumulus clouds seen horizontally from the side
  const grad = ctx.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, '#38bdf8');
  grad.addColorStop(0.52, '#7dd3fc');
  grad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Subtle horizontal atmospheric sky bands
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(0, S * 0.62, S, S * 0.18);

  const drawSideCloud = (cx, cy, sc) => {
    drawWrapped(ctx, (c) => {
      // Soft flat cloud underside shadow
      c.fillStyle = '#cbe7ff';
      c.beginPath();
      c.moveTo(cx - 26 * sc, cy + 5 * sc);
      c.lineTo(cx + 26 * sc, cy + 5 * sc);
      c.arc(cx + 18 * sc, cy + 1 * sc, 8 * sc, 0, Math.PI, true);
      c.arc(cx + 6 * sc, cy - 3 * sc, 11 * sc, 0, Math.PI, true);
      c.arc(cx - 8 * sc, cy - 1 * sc, 10 * sc, 0, Math.PI, true);
      c.arc(cx - 19 * sc, cy + 2 * sc, 7 * sc, 0, Math.PI, true);
      c.closePath();
      c.fill();

      // Puffy sunlit pure-white side-profile cumulus domes with crisp flat horizon base
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(cx - 26 * sc, cy + 3 * sc);
      c.lineTo(cx + 25 * sc, cy + 3 * sc);
      c.arc(cx + 17 * sc, cy - 1 * sc, 8 * sc, 0, Math.PI, true);
      c.arc(cx + 4 * sc, cy - 7 * sc, 12.5 * sc, 0, Math.PI, true);
      c.arc(cx - 10 * sc, cy - 3 * sc, 10 * sc, 0, Math.PI, true);
      c.arc(cx - 19 * sc, cy + 0.5 * sc, 7 * sc, 0, Math.PI, true);
      c.closePath();
      c.fill();
    });
  };

  drawSideCloud(34, 42, 0.96);
  drawSideCloud(100, 96, 0.86);
  drawSideCloud(94, 24, 0.52);
}

function cartoonSand(ctx, S) {
  const rng = createRng(303);
  // 2D side-view layered golden sand dunes & beach hill ridges
  ctx.fillStyle = '#f6d88e';
  ctx.fillRect(0, 0, S, S);

  const duneLayers = [
    {y0: 26, amp: 8, phase: 0.4, top: '#fef0b8', body: '#ecc574'},
    {y0: 58, amp: 9, phase: 2.2, top: '#fde8a8', body: '#e5b864'},
    {y0: 92, amp: 8, phase: 4.0, top: '#fef2c2', body: '#dca952'},
    {y0: 122, amp: 7, phase: 1.1, top: '#fde8a8', body: '#d39c44'},
  ];

  for (const dl of duneLayers) {
    // Shaded dune hill silhouette seen from the side
    ctx.fillStyle = dl.body;
    ctx.beginPath();
    ctx.moveTo(0, dl.y0);
    for (let x = 0; x <= S; x += 4) {
      const y = dl.y0 + Math.sin((x / S) * Math.PI * 2 + dl.phase) * dl.amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(S, dl.y0 + 36);
    ctx.lineTo(0, dl.y0 + 36);
    ctx.closePath();
    ctx.fill();

    // Sunlit warm dune crest rim
    ctx.strokeStyle = dl.top;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const y = dl.y0 + Math.sin((x / S) * Math.PI * 2 + dl.phase) * dl.amp;
      if (x === 0) ctx.moveTo(x, y + 1);
      else ctx.lineTo(x, y + 1);
    }
    ctx.stroke();
  }

  // Fine sand grain texture across the side-view strata
  const grainColors = ['#c99445', '#b57f33', '#fff7db', '#e2b86d', '#9a6522'];
  for (let i = 0; i < 150; i++) {
    ctx.fillStyle = grainColors[Math.floor(rng() * grainColors.length)];
    ctx.globalAlpha = 0.42 + rng() * 0.4;
    ctx.beginPath();
    ctx.arc(rng() * S, rng() * S, 0.8 + rng() * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function cartoonWater(ctx, S) {
  // 2D side-view layered rolling ocean waves (crests facing upward, deep sea depths below each wave)
  const bg = ctx.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0, '#38bdf8');
  bg.addColorStop(0.5, '#0ea5e9');
  bg.addColorStop(1, '#0284c7');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  const waveRows = [
    {y0: 22, amp: 7.5, freq: 2, shift: 0, fill: '#0284c7', foam: '#e0f2fe'},
    {y0: 54, amp: 8.5, freq: 2, shift: 32, fill: '#0ea5e9', foam: '#f0f9ff'},
    {y0: 86, amp: 8.0, freq: 2, shift: 14, fill: '#0369a1', foam: '#e0f2fe'},
    {y0: 118, amp: 7.5, freq: 2, shift: 48, fill: '#0284c7', foam: '#ffffff'},
  ];

  for (const w of waveRows) {
    // Rolling side-view wave silhouette
    ctx.fillStyle = w.fill;
    ctx.beginPath();
    ctx.moveTo(0, w.y0);
    for (let x = 0; x <= S; x += 4) {
      const t = ((x + w.shift) / S) * Math.PI * 2 * w.freq;
      // Asymmetric ocean wave profile (steeper breaking face, gentler back slope)
      const y = w.y0 - Math.sin(t) * w.amp - Math.sin(t * 2) * 1.8;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(S, w.y0 + 36);
    ctx.lineTo(0, w.y0 + 36);
    ctx.closePath();
    ctx.fill();

    // Bright turquoise-aqua sunlit wave ridge just beneath the foam
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const t = ((x + w.shift) / S) * Math.PI * 2 * w.freq;
      const y = w.y0 - Math.sin(t) * w.amp - Math.sin(t * 2) * 1.8 + 2.2;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Crisp white seafoam curling along the top crest of the 2D side-view wave
    ctx.strokeStyle = w.foam;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const t = ((x + w.shift) / S) * Math.PI * 2 * w.freq;
      const y = w.y0 - Math.sin(t) * w.amp - Math.sin(t * 2) * 1.8;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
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
  // 2D side-view rolling snowdrifts with soft pale-blue drift shadows and sunlit white snow banks
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(0, 0, S, S);

  const drifts = [
    {y0: 26, amp: 8, phase: 0.3, body: '#f0f9ff', shadow: 'rgba(147, 197, 253, 0.42)'},
    {y0: 62, amp: 9, phase: 2.4, body: '#ffffff', shadow: 'rgba(125, 211, 252, 0.38)'},
    {y0: 98, amp: 8.5, phase: 4.2, body: '#f0f9ff', shadow: 'rgba(147, 197, 253, 0.42)'},
  ];

  for (const d of drifts) {
    ctx.fillStyle = d.body;
    ctx.beginPath();
    ctx.moveTo(0, d.y0);
    for (let x = 0; x <= S; x += 4) {
      ctx.lineTo(x, d.y0 + Math.sin((x / S) * Math.PI * 2 + d.phase) * d.amp);
    }
    ctx.lineTo(S, d.y0 + 44);
    ctx.lineTo(0, d.y0 + 44);
    ctx.closePath();
    ctx.fill();

    // Soft cool blue shaded ridge just below the drift crest
    ctx.strokeStyle = d.shadow;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const y = d.y0 + Math.sin((x / S) * Math.PI * 2 + d.phase) * d.amp + 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Crisp pure-white sunlit ridge
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const y = d.y0 + Math.sin((x / S) * Math.PI * 2 + d.phase) * d.amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#bae6fd';
    ctx.beginPath();
    ctx.arc(rng() * S, rng() * S, 1.3 + rng() * 1.4, 0, Math.PI * 2);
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
  // 2D side-view flowing magma layers & glowing molten rock strata
  const bg = ctx.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0, '#f97316');
  bg.addColorStop(0.5, '#ea580c');
  bg.addColorStop(1, '#b91c1c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  const bands = [
    {y0: 24, amp: 6, phase: 0.4, body: '#c2410c', crest: '#fde047'},
    {y0: 56, amp: 7, phase: 2.3, body: '#991b1b', crest: '#facc15'},
    {y0: 88, amp: 6.5, phase: 4.1, body: '#b91c1c', crest: '#fef08a'},
    {y0: 118, amp: 6, phase: 1.5, body: '#7f1d1d', crest: '#fb923c'},
  ];

  for (const b of bands) {
    ctx.fillStyle = b.body;
    ctx.beginPath();
    ctx.moveTo(0, b.y0);
    for (let x = 0; x <= S; x += 4) {
      ctx.lineTo(x, b.y0 + Math.sin((x / S) * Math.PI * 2 + b.phase) * b.amp);
    }
    ctx.lineTo(S, b.y0 + 34);
    ctx.lineTo(0, b.y0 + 34);
    ctx.closePath();
    ctx.fill();

    // Glowing molten bright crest along each magma wave
    ctx.strokeStyle = b.crest;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const y = b.y0 + Math.sin((x / S) * Math.PI * 2 + b.phase) * b.amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Side-view dark cooling basalt crust ledges floating along the magma bands
  for (const cr of [
    {x: 26, y: 36, rx: 16, ry: 5},
    {x: 88, y: 68, rx: 18, ry: 5.5},
    {x: 44, y: 102, rx: 17, ry: 5},
    {x: 108, y: 18, rx: 14, ry: 4.5},
  ]) {
    drawWrapped(ctx, (c) => {
      c.fillStyle = '#292524';
      c.beginPath();
      c.ellipse(cr.x, cr.y, cr.rx, cr.ry, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#57534e';
      c.beginPath();
      c.ellipse(cr.x, cr.y - 1.5, cr.rx * 0.72, cr.ry * 0.45, 0, 0, Math.PI * 2);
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
  // 2D side-view layered tree-canopy foliage boughs (sunlit leafy crowns on top, deep shaded undersides below)
  ctx.fillStyle = '#14532d';
  ctx.fillRect(0, 0, S, S);

  const drawFoliageCluster = (cx, cy, r, shadowCol, midCol, hiCol) => {
    drawWrapped(ctx, (c) => {
      // Shaded lower canopy underside
      c.fillStyle = shadowCol;
      c.beginPath();
      c.arc(cx - r * 0.55, cy + r * 0.22, r * 0.65, 0, Math.PI * 2);
      c.arc(cx + r * 0.55, cy + r * 0.22, r * 0.65, 0, Math.PI * 2);
      c.arc(cx, cy + r * 0.28, r * 0.72, 0, Math.PI * 2);
      c.fill();

      // Main leafy bough crown
      c.fillStyle = midCol;
      c.beginPath();
      c.arc(cx - r * 0.5, cy, r * 0.62, 0, Math.PI * 2);
      c.arc(cx + r * 0.5, cy, r * 0.62, 0, Math.PI * 2);
      c.arc(cx, cy - r * 0.26, r * 0.72, 0, Math.PI * 2);
      c.fill();

      // Sunlit bright upper crown rim
      c.fillStyle = hiCol;
      c.beginPath();
      c.arc(cx - r * 0.3, cy - r * 0.22, r * 0.38, 0, Math.PI * 2);
      c.arc(cx + r * 0.24, cy - r * 0.28, r * 0.34, 0, Math.PI * 2);
      c.fill();
    });
  };

  const rows = [
    {y: 22, shift: 0, s: '#14532d', m: '#15803d', h: '#22c55e'},
    {y: 54, shift: 22, s: '#166534', m: '#16a34a', h: '#4ade80'},
    {y: 86, shift: 8, s: '#14532d', m: '#22c55e', h: '#86efac'},
    {y: 118, shift: 32, s: '#166534', m: '#16a34a', h: '#4ade80'},
  ];

  for (const row of rows) {
    for (let c = 0; c < 3; c++) {
      const cx = (c * 44 + row.shift) % S;
      drawFoliageCluster(cx, row.y, 17, row.s, row.m, row.h);
    }
  }
}

function cartoonFlowers(ctx, S) {
  // 2D side-view blooming flower meadow: standing upright grass blades + upright flower stalks with side leaves & side-profile blossoms!
  cartoonGrass(ctx, S);

  const drawSideFlower = (x, baseY, stemH, petalCol, innerCol, type) => {
    drawWrapped(ctx, (c) => {
      const topY = baseY - stemH;
      const sway = (x % 2 === 0 ? 1 : -1) * 3.5;

      // Standing curved green stem
      c.strokeStyle = '#15803d';
      c.lineWidth = 2.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, baseY);
      c.quadraticCurveTo(x + sway * 0.4, baseY - stemH * 0.5, x + sway, topY);
      c.stroke();

      // Side-view stem leaves sprouting left & right
      c.fillStyle = '#22c55e';
      c.beginPath();
      c.ellipse(x - 4.5, baseY - stemH * 0.38, 5, 2.2, -0.5, 0, Math.PI * 2);
      c.ellipse(x + 5, baseY - stemH * 0.52, 5, 2.2, 0.5, 0, Math.PI * 2);
      c.fill();

      const fx = x + sway;
      const fy = topY;
      if (type === 'tulip') {
        // Side-profile cup-shaped tulip blossom facing up
        c.fillStyle = petalCol;
        c.beginPath();
        c.moveTo(fx - 6.5, fy - 2);
        c.quadraticCurveTo(fx - 7, fy + 6, fx, fy + 6.5);
        c.quadraticCurveTo(fx + 7, fy + 6, fx + 6.5, fy - 2);
        c.lineTo(fx + 3, fy - 7);
        c.lineTo(fx, fy - 3);
        c.lineTo(fx - 3, fy - 7);
        c.closePath();
        c.fill();
        c.fillStyle = innerCol;
        c.beginPath();
        c.ellipse(fx, fy + 0.5, 2.8, 3.8, 0, 0, Math.PI * 2);
        c.fill();
      } else {
        // Side-angled meadow daisy / wildflower blossom
        c.fillStyle = petalCol;
        for (let p = 0; p < 5; p++) {
          const ang = -Math.PI + (p / 4) * Math.PI;
          c.beginPath();
          c.ellipse(
            fx + Math.cos(ang) * 5.2,
            fy + Math.sin(ang) * 3.2 - 1,
            3.6,
            2.4,
            ang,
            0,
            Math.PI * 2,
          );
          c.fill();
        }
        c.fillStyle = innerCol;
        c.beginPath();
        c.ellipse(fx, fy, 3.8, 2.5, 0, 0, Math.PI * 2);
        c.fill();
      }
    });
  };

  // Two seamless horizontal side-view rows of standing flowers
  const flowers = [
    {x: 18, baseY: 56, h: 28, p: '#f43f5e', i: '#fde047', t: 'tulip'},
    {x: 54, baseY: 52, h: 26, p: '#ffffff', i: '#f59e0b', t: 'daisy'},
    {x: 90, baseY: 58, h: 30, p: '#facc15', i: '#ea580c', t: 'tulip'},
    {x: 118, baseY: 50, h: 24, p: '#c084fc', i: '#fef08a', t: 'daisy'},
    {x: 34, baseY: 118, h: 30, p: '#f472b6', i: '#fde047', t: 'tulip'},
    {x: 72, baseY: 122, h: 28, p: '#38bdf8', i: '#fef08a', t: 'daisy'},
    {x: 106, baseY: 116, h: 28, p: '#fb7185', i: '#fde047', t: 'tulip'},
  ];
  for (const fl of flowers) {
    drawSideFlower(fl.x, fl.baseY, fl.h, fl.p, fl.i, fl.t);
  }
}

function cartoonDirt(ctx, S) {
  const rng = createRng(1304);
  // 2D side-view underground earth cross-section strata with embedded pebbles & fine soil roots
  ctx.fillStyle = '#7c4d2b';
  ctx.fillRect(0, 0, S, S);

  // Horizontal undulating sedimentary soil strata seen from the side
  const strata = [
    {y: 26, col: '#6d4123'},
    {y: 62, col: '#8a5834'},
    {y: 96, col: '#633a1e'},
  ];
  for (let i = 0; i < strata.length; i++) {
    const st = strata[i];
    ctx.fillStyle = st.col;
    ctx.beginPath();
    ctx.moveTo(0, st.y);
    for (let x = 0; x <= S; x += 6) {
      ctx.lineTo(x, st.y + Math.sin((x / S) * Math.PI * 2 + i * 1.8) * 4);
    }
    ctx.lineTo(S, st.y + 34);
    ctx.lineTo(0, st.y + 34);
    ctx.closePath();
    ctx.fill();
  }

  // Embedded side-view stones & clay clods
  const pebbles = ['#5c381c', '#a46c3c', '#9ca3af', '#6b7280', '#4a2b13'];
  for (let i = 0; i < 28; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const rx = 3 + rng() * 5;
    const ry = 2 + rng() * 3;
    const col = pebbles[i % pebbles.length];
    drawWrapped(ctx, (c) => {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, rx, ry, (rng() - 0.5) * 0.4, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Delicate downward-hanging underground root fibers
  ctx.strokeStyle = 'rgba(217, 174, 126, 0.35)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 10; i++) {
    const rx = rng() * S;
    const ry = rng() * S;
    drawWrapped(ctx, (c) => {
      c.beginPath();
      c.moveTo(rx, ry);
      c.quadraticCurveTo(rx + 4, ry + 8, rx - 2, ry + 16);
      c.stroke();
    });
  }

  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(42, 22, 10, 0.35)' : 'rgba(217, 174, 126, 0.25)';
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
  // 2D side-view pixel grass: standing vertical pixel grass blades & sunlit upper tips in layered side rows!
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const localY = y % 8; // two crisp 8px-tall side-view standing grass tiers
    const colH = 3 + ((x * 5 + Math.floor(y / 8) * 3) % 4); // blade tip height per column
    const h = hash2d(x, y, 11);
    if (localY < 8 - colH) {
      // Upper sunlit blade tips & airy sunlit green gaps
      return (x + localY) % 2 === 0 ? '#84cc16' : '#65a30d';
    }
    if (localY === 8 - colH) {
      return h > 0.45 ? '#a3e635' : '#84cc16'; // bright standing pixel blade tips
    }
    if (localY >= 6) {
      return h > 0.5 ? '#2d6a1f' : '#245718'; // shaded standing grass roots at base of row
    }
    return h > 0.6 ? '#4ea628' : h > 0.25 ? '#3d8e22' : '#5cb832';
  });
}

function minecraftSky(ctx, S) {
  paintPixelGrid(ctx, S, 16, (x, y) => {
    // 2D side-view blocky cumulus clouds with flat bottom & domed top
    const inCloudA = y >= 2 && y <= 5 && x >= 1 && x <= 7 && !(y === 2 && (x <= 2 || x >= 6));
    const inCloudB = y >= 10 && y <= 13 && x >= 8 && x <= 14 && !(y === 10 && (x <= 9 || x >= 13));
    if (inCloudA || inCloudB) {
      if ((inCloudA && y === 5) || (inCloudB && y === 13)) return '#cbd5f5';
      if ((inCloudA && y === 2) || (inCloudB && y === 10)) return '#ffffff';
      return hash2d(x, y, 22) > 0.7 ? '#f1f5f9' : '#ffffff';
    }
    const n = hash2d(x, y, 21);
    if (y > 11) return n > 0.5 ? '#93c5fd' : '#82b8fc';
    if (n > 0.82) return '#67a5fa';
    return '#5596f6';
  });
}

function minecraftSand(ctx, S) {
  const palette = ['#dfd39e', '#d6c88d', '#e6dca8', '#cbbd81', '#ece3b6', '#c2b375'];
  paintPixelGrid(ctx, S, 16, (x, y) => {
    // 2D side-view horizontal sand dune strata
    const crest = (y + Math.round(Math.sin((x / 16) * Math.PI * 2))) % 8;
    const h = hash2d(x, y, 31);
    if (crest === 0) return '#f3ebc4';
    if (crest === 1) return '#e6dca8';
    const idx = Math.min(palette.length - 1, Math.floor(h * 5));
    return palette[idx];
  });
}

function minecraftWater(ctx, S) {
  paintPixelGrid(ctx, S, 16, (x, y) => {
    // 2D side-view pixel ocean waves with bright horizontal foam crests
    const waveY = (y + Math.round(Math.sin((x / 16) * Math.PI * 4) * 0.8)) % 8;
    const h = hash2d(x, y, 41);
    if (waveY === 0) return h > 0.35 ? '#e0f2fe' : '#bae6fd';
    if (waveY === 1) return '#60a5fa';
    if (waveY >= 6) return '#1d4ed8';
    return h > 0.5 ? '#3b82f6' : '#2563eb';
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
  // 2D side-view pixel flowers on standing green stems rising from standing pixel grass
  paintPixelGrid(ctx, S, 16, (x, y) => {
    const stems = [
      {x: 3, topY: 2, botY: 7, col: '#f43f5e'},
      {x: 11, topY: 2, botY: 7, col: '#facc15'},
      {x: 7, topY: 10, botY: 15, col: '#c084fc'},
      {x: 14, topY: 10, botY: 15, col: '#38bdf8'},
    ];
    for (const fl of stems) {
      // Blossom head at top of stem
      if (x === fl.x && y === fl.topY) return '#fef08a';
      if (
        (Math.abs(x - fl.x) === 1 && y === fl.topY) ||
        (x === fl.x && y === fl.topY - 1)
      ) {
        return fl.col;
      }
      // Vertical green stem
      if (x === fl.x && y > fl.topY && y <= fl.botY) return '#15803d';
      // Small side leaf pixel on stem
      if (y === fl.topY + 2 && x === fl.x + 1) return '#22c55e';
    }
    const localY = y % 8;
    const h = hash2d(x, y, 133);
    if (localY >= 5) return h > 0.5 ? '#3d8e22' : '#2d6a1f';
    return h > 0.5 ? '#5cb832' : '#4ea628';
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
  // 2D side-view painterly standing meadow grass: deep shaded earth/grass undergrowth -> hundreds of upright tall sunlit grass blades!
  const bg = ctx.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0, '#367527');
  bg.addColorStop(0.5, '#26581c');
  bg.addColorStop(1, '#183d13');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  // 4 overlapping horizontal side-view meadow bands so grass ALWAYS stands upright from bottom to top
  const rows = 4;
  const rowH = S / rows;
  const bladeTones = [
    ['#153811', '#27611d', '#549c36'],
    ['#1d4a16', '#367d27', '#74b848'],
    ['#24591b', '#448f2f', '#8fcc56'],
    ['#183f12', '#2f6d22', '#64ab3f'],
  ];

  for (let r = 0; r < rows; r++) {
    const baseY = (r + 1) * rowH + 6;
    // Soft mossy root shadow strip at bottom of each grass tier
    drawWrapped(ctx, (c) => {
      const sh = c.createLinearGradient(0, baseY - 14, 0, baseY);
      sh.addColorStop(0, 'rgba(18, 46, 14, 0)');
      sh.addColorStop(1, 'rgba(16, 40, 12, 0.45)');
      c.fillStyle = sh;
      c.fillRect(0, baseY - 14, S, 14);
    });

    // Dense realistic upright standing grass blades curving gracefully upward
    const count = 68;
    for (let i = 0; i < count; i++) {
      const bx = (i / count) * S + (rng() - 0.5) * 3.5;
      const h = 18 + rng() * 24;
      const lean = (rng() - 0.5) * 10;
      const halfW = 1.0 + rng() * 1.15;
      const [c0, c1, c2] = bladeTones[Math.floor(rng() * bladeTones.length)];
      drawWrapped(ctx, (c) => {
        const g = c.createLinearGradient(bx, baseY, bx + lean, baseY - h);
        g.addColorStop(0, c0);
        g.addColorStop(0.55, c1);
        g.addColorStop(1, c2);
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(bx - halfW, baseY);
        c.quadraticCurveTo(bx + lean * 0.35 - halfW * 0.4, baseY - h * 0.55, bx + lean, baseY - h);
        c.quadraticCurveTo(bx + lean * 0.35 + halfW * 0.4, baseY - h * 0.55, bx + halfW, baseY);
        c.closePath();
        c.fill();
      });
    }
  }

  // Fine sunlit golden-green upright blade highlights
  for (let i = 0; i < 60; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const h = 10 + rng() * 14;
    const lean = (rng() - 0.5) * 6;
    drawWrapped(ctx, (c) => {
      c.strokeStyle = i % 3 === 0 ? 'rgba(190, 232, 110, 0.72)' : 'rgba(138, 200, 86, 0.65)';
      c.lineWidth = 0.85;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + lean * 0.4, y - h * 0.55, x + lean, y - h);
      c.stroke();
    });
  }
}

function realSky(ctx, S) {
  const rng = createRng(202);
  // Natural 2D side-view daytime sky: deep azure zenith above -> bright sunlit horizon mist below
  const grad = ctx.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, '#2e84d2');
  grad.addColorStop(0.55, '#62b1ea');
  grad.addColorStop(1, '#a9daf7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Volumetric 2D side-view cumulus clouds with flat shaded cloud bottoms & bright sunlit upper domes
  const drawSideCumulus = (cx, cy, puffs, baseW) => {
    // Soft flat cool-blue underside shadow bar
    drawWrapped(ctx, (c) => {
      const sg = c.createLinearGradient(cx, cy - 2, cx, cy + 9);
      sg.addColorStop(0, 'rgba(162, 194, 224, 0.65)');
      sg.addColorStop(1, 'rgba(162, 194, 224, 0)');
      c.fillStyle = sg;
      c.beginPath();
      c.ellipse(cx, cy + 3, baseW, 6.5, 0, 0, Math.PI * 2);
      c.fill();
    });

    // Sunlit puffy upper vapor domes
    for (const p of puffs) {
      drawWrapped(ctx, (c) => {
        const g = c.createRadialGradient(
          cx + p.dx - 2,
          cy + p.dy - 3,
          p.r * 0.1,
          cx + p.dx,
          cy + p.dy,
          p.r,
        );
        g.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        g.addColorStop(0.58, 'rgba(244, 250, 255, 0.72)');
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(cx + p.dx, cy + p.dy, p.r, 0, Math.PI * 2);
        c.fill();
      });
    }

    // Crisp horizontal flat cumulus base highlight
    drawWrapped(ctx, (c) => {
      const bg = c.createLinearGradient(cx - baseW, cy, cx + baseW, cy);
      bg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      bg.addColorStop(0.2, 'rgba(235, 245, 255, 0.8)');
      bg.addColorStop(0.8, 'rgba(235, 245, 255, 0.8)');
      bg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      c.fillStyle = bg;
      c.fillRect(cx - baseW, cy - 1, baseW * 2, 5);
    });
  };

  drawSideCumulus(
    36,
    40,
    [
      {dx: -16, dy: -2, r: 13},
      {dx: -3, dy: -9, r: 17},
      {dx: 12, dy: -6, r: 15},
      {dx: 22, dy: -1, r: 11},
    ],
    28,
  );
  drawSideCumulus(
    98,
    96,
    [
      {dx: -15, dy: -1, r: 12},
      {dx: 0, dy: -8, r: 16},
      {dx: 14, dy: -3, r: 13},
    ],
    24,
  );

  // Delicate horizontal cirrus streaks across the side-view sky
  for (let i = 0; i < 6; i++) {
    const x = rng() * S;
    const y = rng() * S;
    drawWrapped(ctx, (c) => {
      c.fillStyle = 'rgba(255, 255, 255, 0.14)';
      c.beginPath();
      c.ellipse(x, y, 24 + rng() * 14, 2.2 + rng() * 1.8, 0, 0, Math.PI * 2);
      c.fill();
    });
  }
}

function realSand(ctx, S) {
  const rng = createRng(203);
  // 2D side-view layered desert/beach dunes with warm sunlit ridges & natural shaded sand slopes
  ctx.fillStyle = '#dec28d';
  ctx.fillRect(0, 0, S, S);

  for (let row = 0; row < 4; row++) {
    const y0 = row * 32 + 12;
    const phase = row * 1.5;
    const g = ctx.createLinearGradient(0, y0 - 8, 0, y0 + 28);
    g.addColorStop(0, '#f7e5be');
    g.addColorStop(0.25, '#e2c184');
    g.addColorStop(0.75, '#c49d5e');
    g.addColorStop(1, '#b68c4c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= S; x += 4) {
      ctx.lineTo(x, y0 + Math.sin((x / S) * Math.PI * 2 + phase) * 6.5);
    }
    ctx.lineTo(S, y0 + 36);
    ctx.lineTo(0, y0 + 36);
    ctx.closePath();
    ctx.fill();

    // Sunlit warm dune crest edge
    ctx.strokeStyle = 'rgba(255, 250, 232, 0.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const y = y0 + Math.sin((x / S) * Math.PI * 2 + phase) * 6.5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Fine natural quartz & shell mineral grains
  const grains = ['#b8965d', '#a6824b', '#f6e7c5', '#8c693a', '#e8d09e', '#ffffff', '#6e522d'];
  for (let i = 0; i < 550; i++) {
    ctx.fillStyle = grains[Math.floor(rng() * grains.length)];
    ctx.globalAlpha = 0.24 + rng() * 0.45;
    const sz = 0.7 + rng() * 1.2;
    ctx.fillRect(rng() * S, rng() * S, sz, sz);
  }
  ctx.globalAlpha = 1;
}

function realWater(ctx, S) {
  const rng = createRng(204);
  // 2D side-view painterly ocean waves (layered translucent sea swells with sunlit crests & frothy foam, NOT top-down pool!)
  const bg = ctx.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0, '#0ea5e9');
  bg.addColorStop(0.5, '#0369a1');
  bg.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  const swells = [
    {y0: 24, amp: 7, shift: 0, cTop: '#38bdf8', cBot: '#0369a1'},
    {y0: 56, amp: 8, shift: 26, cTop: '#0ea5e9', cBot: '#075985'},
    {y0: 88, amp: 7.5, shift: 12, cTop: '#0284c7', cBot: '#0c4a6e'},
    {y0: 120, amp: 7, shift: 44, cTop: '#0ea5e9', cBot: '#082f49'},
  ];

  for (const sw of swells) {
    const g = ctx.createLinearGradient(0, sw.y0 - sw.amp, 0, sw.y0 + 30);
    g.addColorStop(0, sw.cTop);
    g.addColorStop(0.45, '#0369a1');
    g.addColorStop(1, sw.cBot);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, sw.y0);
    for (let x = 0; x <= S; x += 4) {
      const t = ((x + sw.shift) / S) * Math.PI * 4;
      const y = sw.y0 - Math.sin(t) * sw.amp - Math.sin(t * 2) * 1.6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(S, sw.y0 + 36);
    ctx.lineTo(0, sw.y0 + 36);
    ctx.closePath();
    ctx.fill();

    // Sunlit cyan-turquoise translucent wave crest
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const t = ((x + sw.shift) / S) * Math.PI * 4;
      const y = sw.y0 - Math.sin(t) * sw.amp - Math.sin(t * 2) * 1.6 + 1.8;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Delicate lacy white seafoam rim along the top of the wave
    ctx.strokeStyle = 'rgba(240, 249, 255, 0.88)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const t = ((x + sw.shift) / S) * Math.PI * 4;
      const y = sw.y0 - Math.sin(t) * sw.amp - Math.sin(t * 2) * 1.6;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Subtle horizontal sunlit water shimmer highlights
  for (let i = 0; i < 24; i++) {
    const x = rng() * S;
    const y = rng() * S;
    ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
    ctx.fillRect(x, y, 4 + rng() * 7, 1.1);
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
  // 2D side-view rolling alpine snowdrifts with soft sky-blue lee shadows and bright sunlit ridges
  ctx.fillStyle = '#dbeafe';
  ctx.fillRect(0, 0, S, S);

  for (let row = 0; row < 3; row++) {
    const y0 = row * 42 + 18;
    const phase = row * 2.1;
    const g = ctx.createLinearGradient(0, y0 - 8, 0, y0 + 38);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, '#f0f7ff');
    g.addColorStop(1, '#c7def5');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= S; x += 4) {
      ctx.lineTo(x, y0 + Math.sin((x / S) * Math.PI * 2 + phase) * 8);
    }
    ctx.lineTo(S, y0 + 46);
    ctx.lineTo(0, y0 + 46);
    ctx.closePath();
    ctx.fill();

    // Sunlit powdery crest rim
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const y = y0 + Math.sin((x / S) * Math.PI * 2 + phase) * 8;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Powdery micro-grain & diamond-dust ice glints
  for (let i = 0; i < 300; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#ffffff' : '#bfd8f2';
    ctx.globalAlpha = 0.25 + rng() * 0.45;
    ctx.fillRect(rng() * S, rng() * S, 1.1, 1.1);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(rng() * S, rng() * S, 1.3, 0, Math.PI * 2);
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
  // 2D side-view glowing flowing magma bands & volcanic crust ledges
  const bg = ctx.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0, '#f97316');
  bg.addColorStop(0.5, '#dc2626');
  bg.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  for (let row = 0; row < 4; row++) {
    const y0 = row * 32 + 16;
    const phase = row * 1.9;
    const g = ctx.createLinearGradient(0, y0 - 6, 0, y0 + 28);
    g.addColorStop(0, '#fde047');
    g.addColorStop(0.22, '#f97316');
    g.addColorStop(0.7, '#991b1b');
    g.addColorStop(1, '#450a0a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= S; x += 4) {
      ctx.lineTo(x, y0 + Math.sin((x / S) * Math.PI * 2 + phase) * 5.5);
    }
    ctx.lineTo(S, y0 + 34);
    ctx.lineTo(0, y0 + 34);
    ctx.closePath();
    ctx.fill();

    // Superheated incandescent vein crest
    ctx.strokeStyle = 'rgba(255, 250, 200, 0.78)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const y = y0 + Math.sin((x / S) * Math.PI * 2 + phase) * 5.5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Dark cooling volcanic basalt ledges seen horizontally in side profile
  for (const pl of [
    {x: 24, y: 28, rx: 18, ry: 5},
    {x: 86, y: 58, rx: 21, ry: 5.5},
    {x: 38, y: 92, rx: 19, ry: 5},
    {x: 102, y: 120, rx: 16, ry: 4.5},
  ]) {
    drawWrapped(ctx, (c) => {
      c.fillStyle = '#1c1917';
      c.beginPath();
      c.ellipse(pl.x, pl.y, pl.rx, pl.ry, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(234, 88, 12, 0.6)';
      c.lineWidth = 1.2;
      c.stroke();
    });
  }

  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = i % 4 === 0 ? 'rgba(254, 240, 138, 0.35)' : 'rgba(28, 25, 23, 0.35)';
    ctx.fillRect(rng() * S, rng() * S, 1.3, 1.3);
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
  // 2D side-view painterly tree canopy foliage boughs (sunlit top crowns -> shaded lower canopy undersides)
  ctx.fillStyle = '#0e3616';
  ctx.fillRect(0, 0, S, S);

  const drawSideBough = (cx, cy, r) => {
    drawWrapped(ctx, (c) => {
      // Shaded lower canopy body
      const sh = c.createRadialGradient(cx, cy + r * 0.2, 2, cx, cy + r * 0.2, r * 1.15);
      sh.addColorStop(0, '#144c20');
      sh.addColorStop(0.7, '#0d3415');
      sh.addColorStop(1, 'rgba(10, 40, 16, 0)');
      c.fillStyle = sh;
      c.beginPath();
      c.arc(cx, cy + r * 0.2, r * 1.15, 0, Math.PI * 2);
      c.fill();

      // Layered individual hanging/spreading botanical leaves in side profile
      for (let i = 0; i < 12; i++) {
        const ang = -Math.PI + (i / 11) * Math.PI * 1.35 - 0.15;
        const lx = cx + Math.cos(ang) * (r * 0.55);
        const ly = cy + Math.sin(ang) * (r * 0.42);
        const isTop = ly < cy - 2;
        c.save();
        c.translate(lx, ly);
        c.rotate(ang * 0.6);
        c.fillStyle = isTop ? (i % 2 === 0 ? '#68bf4c' : '#4aa33c') : (i % 2 === 0 ? '#277a2e' : '#1b5d22');
        c.beginPath();
        c.ellipse(0, 0, 6.2, 3.3, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    });
  };

  for (let row = 0; row < 4; row++) {
    const cy = row * 32 + 18;
    for (let col = 0; col < 3; col++) {
      const cx = (col * 44 + (row % 2) * 22 + (rng() - 0.5) * 6 + S) % S;
      drawSideBough(cx, cy, 16 + rng() * 4);
    }
  }
}

function realFlowers(ctx, S) {
  // 2D side-view painterly wildflower meadow: standing grass blades + upright flower stems with side leaves & side-profile blooms!
  realGrass(ctx, S);

  const palettes = [
    ['#db2777', '#fbcfe8', '#fde047'],
    ['#e11d48', '#fecdd3', '#fef08a'],
    ['#9333ea', '#e9d5ff', '#fde047'],
    ['#ea580c', '#ffedd5', '#7c2d12'],
    ['#e0f2fe', '#ffffff', '#f59e0b'],
  ];

  const stalks = [
    {x: 16, baseY: 58, h: 30, idx: 0},
    {x: 48, baseY: 54, h: 26, idx: 4},
    {x: 82, baseY: 60, h: 32, idx: 1},
    {x: 114, baseY: 54, h: 26, idx: 2},
    {x: 30, baseY: 120, h: 30, idx: 3},
    {x: 66, baseY: 124, h: 28, idx: 0},
    {x: 100, baseY: 118, h: 31, idx: 4},
  ];

  for (const st of stalks) {
    const [pDark, pLight, center] = palettes[st.idx % palettes.length];
    const sway = (st.idx % 2 === 0 ? 1 : -1) * 3.5;
    drawWrapped(ctx, (c) => {
      const fx = st.x + sway;
      const fy = st.baseY - st.h;
      // Upright curved natural stem
      c.strokeStyle = '#1b541b';
      c.lineWidth = 1.9;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(st.x, st.baseY);
      c.quadraticCurveTo(st.x + sway * 0.4, st.baseY - st.h * 0.5, fx, fy);
      c.stroke();

      // Side-view narrow stem leaves
      c.fillStyle = '#2d7a26';
      c.beginPath();
      c.ellipse(st.x - 4, st.baseY - st.h * 0.42, 4.8, 1.7, -0.55, 0, Math.PI * 2);
      c.ellipse(st.x + 4.5, st.baseY - st.h * 0.54, 4.5, 1.6, 0.55, 0, Math.PI * 2);
      c.fill();

      // Painterly side-profile flower blossom facing slightly upward
      for (let p = 0; p < 5; p++) {
        const ang = -Math.PI + (p / 4) * Math.PI;
        const px = fx + Math.cos(ang) * 5.0;
        const py = fy + Math.sin(ang) * 3.0 - 1.2;
        const g = c.createRadialGradient(px, py - 1, 0.5, px, py, 4.2);
        g.addColorStop(0, pLight);
        g.addColorStop(1, pDark);
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(px, py, 3.8, 2.5, ang * 0.6, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = center;
      c.beginPath();
      c.ellipse(fx, fy, 3.2, 2.0, 0, 0, Math.PI * 2);
      c.fill();
    });
  }
}

function realDirt(ctx, S) {
  const rng = createRng(216);
  // 2D side-view underground soil cross-section strata with embedded pebbles & root tendrils
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(0, 0, S, S);

  const bands = ['#4b2e19', '#674328', '#52341e', '#724c2e'];
  for (let row = 0; row < 4; row++) {
    const y0 = row * 32;
    ctx.fillStyle = bands[row];
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= S; x += 6) {
      ctx.lineTo(x, y0 + Math.sin((x / S) * Math.PI * 2 + row * 1.5) * 4);
    }
    ctx.lineTo(S, y0 + 36);
    ctx.lineTo(0, y0 + 36);
    ctx.closePath();
    ctx.fill();
  }

  for (let i = 0; i < 20; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const rx = 3 + rng() * 5;
    const ry = 2 + rng() * 3;
    drawWrapped(ctx, (c) => {
      c.fillStyle = i % 3 === 0 ? '#78716c' : '#3d2413';
      c.beginPath();
      c.ellipse(x, y, rx, ry, (rng() - 0.5) * 0.4, 0, Math.PI * 2);
      c.fill();
    });
  }

  const specks = ['#3a2212', '#7a5234', '#9c734e', '#4d301a', '#8c857d'];
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = specks[Math.floor(rng() * specks.length)];
    ctx.globalAlpha = 0.3 + rng() * 0.48;
    const sz = 0.9 + rng() * 1.6;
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
  // Horizontal spectrum bands so curved rainbow strokes bend all 7 colors cleanly along the drawing direction
  const grad = ctx.createLinearGradient(0, 0, 0, S);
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

// Photorealistic two-panel texture sheets mapped to wall/surface realistic tiles
// (Nature scenes — grass, sky, sand, water, fire, snow, lava — use dedicated 2D side-view painterly renderers)
const REAL_TILE_PHOTO_SPECS = {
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

const BRUSH_STRIP_CACHE = new Map();

function invalidateBrushCachesForTile(tileId, tileStyle) {
  const prefix = `${tileStyle}:${tileId}:`;
  for (const key of Array.from(BRUSH_SCALED_CANVAS_CACHE.keys())) {
    if (key.startsWith(prefix)) BRUSH_SCALED_CANVAS_CACHE.delete(key);
  }
  for (const key of Array.from(BRUSH_PATTERN_CACHE.keys())) {
    if (key.startsWith(prefix)) BRUSH_PATTERN_CACHE.delete(key);
  }
  for (const key of Array.from(BRUSH_STRIP_CACHE.keys())) {
    if (key.startsWith(prefix)) BRUSH_STRIP_CACHE.delete(key);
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

/**
 * Returns a cached 2x-wide horizontal seamless tile strip (2*px x px) so
 * arc-length texture slicing never needs wrap-around seam splits.
 */
function getHorizontalTileStripCanvas(tileId, tileStyle = 'cartoon', targetSize = 128) {
  const normStyle = normalizeTileStyle(tileStyle);
  const px = Math.max(32, Math.min(256, Math.round(targetSize)));
  const cacheKey = `${normStyle}:${tileId}:${px}`;
  if (BRUSH_STRIP_CACHE.has(cacheKey)) {
    return BRUSH_STRIP_CACHE.get(cacheKey);
  }
  const tile = getScaledTileCanvas(tileId, normStyle, px);
  const strip = document.createElement('canvas');
  strip.width = px * 2;
  strip.height = px;
  const ctx = strip.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = normStyle !== 'minecraft';
    ctx.drawImage(tile, 0, 0, px, px);
    ctx.drawImage(tile, px, 0, px, px);
  }
  BRUSH_STRIP_CACHE.set(cacheKey, strip);
  return strip;
}

function normalizeAngleDelta(delta) {
  let d = delta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Deduplicates near-zero steps and samples a smooth Catmull-Rom curve (when smooth=true)
 * into dense evenly-spaced points for seamless directional texture ribbon rendering.
 */
function sampleStrokePolyline(points, smooth, stepPx) {
  if (!points || points.length < 2) return [];
  const raw = [];
  for (let i = 0; i < points.length; i += 2) {
    const x = Number(points[i]);
    const y = Number(points[i + 1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    if (raw.length === 0) {
      raw.push([x, y]);
    } else {
      const prev = raw[raw.length - 1];
      if (Math.hypot(x - prev[0], y - prev[1]) >= 0.35) {
        raw.push([x, y]);
      }
    }
  }
  if (raw.length <= 1) return raw;

  // Build dense curve points (Catmull-Rom if smooth && >= 3 vertices, else linear)
  const dense = [raw[0]];
  const step = Math.max(1.5, stepPx);

  if (!smooth || raw.length === 2) {
    for (let i = 0; i < raw.length - 1; i++) {
      const [x0, y0] = raw[i];
      const [x1, y1] = raw[i + 1];
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(1, Math.ceil(dist / step));
      for (let k = 1; k <= n; k++) {
        const t = k / n;
        dense.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
      }
    }
    return dense;
  }

  // Smooth Catmull-Rom interpolation matching Konva's tension ~0.4
  const tension = 0.42;
  for (let i = 0; i < raw.length - 1; i++) {
    const p0 = raw[Math.max(0, i - 1)];
    const p1 = raw[i];
    const p2 = raw[i + 1];
    const p3 = raw[Math.min(raw.length - 1, i + 2)];

    const chord = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const n = Math.max(1, Math.ceil(chord / step));

    // Cubic Bezier control points derived from Catmull-Rom tangents
    const c1x = p1[0] + ((p2[0] - p0[0]) * tension) / 3;
    const c1y = p1[1] + ((p2[1] - p0[1]) * tension) / 3;
    const c2x = p2[0] - ((p3[0] - p1[0]) * tension) / 3;
    const c2y = p2[1] - ((p3[1] - p1[1]) * tension) / 3;

    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const mt = 1 - t;
      const mt2 = mt * mt;
      const t2 = t * t;
      const x =
        mt2 * mt * p1[0] +
        3 * mt2 * t * c1x +
        3 * mt * t2 * c2x +
        t2 * t * p2[0];
      const y =
        mt2 * mt * p1[1] +
        3 * mt2 * t * c1y +
        3 * mt * t2 * c2y +
        t2 * t * p2[1];
      dense.push([x, y]);
    }
  }
  return dense;
}

function traceSampledPath(ctx, sampled) {
  ctx.beginPath();
  for (let i = 0; i < sampled.length; i++) {
    const [x, y] = sampled[i];
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
}

/**
 * Renders a brush stroke or straight line whose texture bends and flows smoothly
 * along the drawing direction (e.g., rainbow stripes curve with the mouse, wood
 * grain & water currents follow every curve seamlessly).
 */
export function drawDirectionalTexturedStroke(
  ctx,
  points,
  {
    tileId = 'wood',
    tileStyle = 'cartoon',
    strokeWidth = 12,
    lineStyle = 'normal',
    glowColor = null,
    smooth = true,
    overrideColor = null,
  } = {},
) {
  if (!points || points.length < 2) return;
  const sw = Math.max(1.5, Number(strokeWidth) || 6);
  const halfW = sw * 0.5;
  const normStyle = normalizeTileStyle(tileStyle);
  const meta = getTileMeta(tileId);
  const resolvedGlow = glowColor || meta?.fallbackColor || '#38bdf8';

  const stepPx = Math.max(1.8, Math.min(4.2, sw * 0.14));
  const sampled = sampleStrokePolyline(points, smooth, stepPx);
  if (sampled.length === 0) return;

  // If a color-cycling animation (rainbow / 2-color fade) temporarily overrides the stroke color
  if (overrideColor) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = overrideColor;
    ctx.lineWidth = sw;
    if (lineStyle === 'glow') {
      ctx.shadowColor = overrideColor;
      ctx.shadowBlur = Math.max(10, sw * 2.2);
    } else if (lineStyle === 'plastic') {
      ctx.shadowColor = 'rgba(15, 23, 42, 0.32)';
      ctx.shadowBlur = Math.max(4, sw * 0.55);
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = Math.max(2, sw * 0.28);
    }
    if (sampled.length === 1) {
      ctx.fillStyle = overrideColor;
      ctx.beginPath();
      ctx.arc(sampled[0][0], sampled[0][1], halfW, 0, Math.PI * 2);
      ctx.fill();
    } else {
      traceSampledPath(ctx, sampled);
      ctx.stroke();
    }
    ctx.restore();

    if (lineStyle === 'glow' && sampled.length >= 2) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = Math.max(1.5, sw * 0.3);
      traceSampledPath(ctx, sampled);
      ctx.stroke();
      ctx.restore();
    } else if (lineStyle === 'plastic' && sampled.length >= 2) {
      ctx.save();
      ctx.translate(-Math.max(0.8, sw * 0.14), -Math.max(1, sw * 0.18));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = Math.max(1.5, sw * 0.27);
      traceSampledPath(ctx, sampled);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  const tilePx = 128;
  const strip = getHorizontalTileStripCanvas(tileId, normStyle, tilePx);
  const isRainbow = tileId === 'rainbow';
  // For rainbow, map ALL spectrum bands across the brush width; for other textures preserve 1:1 grain up to 200px!
  const grainUnit = Math.max(92, sw);
  const uScale = isRainbow ? tilePx / Math.max(48, sw * 2.2) : tilePx / grainUnit;
  const srcH = isRainbow
    ? tilePx
    : Math.min(tilePx, Math.max(18, Math.round(sw * (tilePx / grainUnit))));
  const srcY = (tilePx - srcH) * 0.5;

  // Underlay shadow/glow pass for Glow & Plastic line styles
  if (lineStyle === 'glow') {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = resolvedGlow;
    ctx.shadowBlur = Math.max(10, sw * 2.3);
    ctx.strokeStyle = resolvedGlow;
    ctx.lineWidth = Math.max(1, sw * 0.9);
    if (sampled.length === 1) {
      ctx.fillStyle = resolvedGlow;
      ctx.beginPath();
      ctx.arc(sampled[0][0], sampled[0][1], halfW * 0.92, 0, Math.PI * 2);
      ctx.fill();
    } else {
      traceSampledPath(ctx, sampled);
      ctx.stroke();
    }
    ctx.restore();
  } else if (lineStyle === 'plastic') {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(15, 23, 42, 0.32)';
    ctx.shadowBlur = Math.max(4, sw * 0.55);
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = Math.max(2, sw * 0.28);
    ctx.strokeStyle = resolvedGlow;
    ctx.lineWidth = Math.max(1, sw * 0.92);
    if (sampled.length === 1) {
      ctx.fillStyle = resolvedGlow;
      ctx.beginPath();
      ctx.arc(sampled[0][0], sampled[0][1], halfW * 0.94, 0, Math.PI * 2);
      ctx.fill();
    } else {
      traceSampledPath(ctx, sampled);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.imageSmoothingEnabled = normStyle !== 'minecraft';

  // Keep upright 2D side-view nature textures (grass, flowers, sky, waves, fire, etc.) standing UP
  // even when the user draws a meadow or horizon from right to left!
  const uprightTiles = new Set([
    'grass',
    'flowers',
    'sky',
    'fire',
    'snow',
    'water',
    'leaves',
    'sand',
    'dirt',
    'lava',
  ]);
  const flipY =
    uprightTiles.has(tileId) &&
    sampled.length >= 2 &&
    sampled[sampled.length - 1][0] - sampled[0][0] < -4;

  // Helper to draw a textured circular end-cap oriented along `ang`
  const drawCap = (cx, cy, ang, arcU) => {
    const sx = ((arcU % tilePx) + tilePx) % tilePx;
    const capSrcW = Math.min(tilePx, Math.max(8, sw * uScale));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    if (flipY) ctx.scale(1, -1);
    ctx.beginPath();
    ctx.arc(0, 0, halfW, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(strip, sx, srcY, capSrcW, srcH, -halfW, -halfW, sw, sw);
    ctx.restore();
  };

  if (sampled.length === 1) {
    drawCap(sampled[0][0], sampled[0][1], 0, 0);
    ctx.restore();
    return;
  }

  // Compute initial and final tangents for clean rounded end-caps
  const startAngle = Math.atan2(
    sampled[1][1] - sampled[0][1],
    sampled[1][0] - sampled[0][0],
  );
  drawCap(sampled[0][0], sampled[0][1], startAngle, 0);

  let arcLen = 0;
  let prevAngle = startAngle;

  for (let i = 0; i < sampled.length - 1; i++) {
    const [x0, y0] = sampled[i];
    const [x1, y1] = sampled[i + 1];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const segLen = Math.hypot(dx, dy);
    if (segLen < 0.05) continue;

    const ang = Math.atan2(dy, dx);
    const dTheta = normalizeAngleDelta(ang - prevAngle);

    // Smoothly fan texture slices around sharp bends so thick ribbons never gap on outside turns!
    if (i > 0 && Math.abs(dTheta) > 0.14) {
      const fanSteps = Math.min(10, Math.ceil(Math.abs(dTheta) / 0.12));
      const sxCorner = ((arcLen * uScale) % tilePx + tilePx) % tilePx;
      const fanW = Math.max(2.2, sw * 0.14);
      const fanSrcW = Math.max(1.5, fanW * uScale);
      for (let f = 1; f < fanSteps; f++) {
        const subAng = prevAngle + (dTheta * f) / fanSteps;
        ctx.save();
        ctx.translate(x0, y0);
        ctx.rotate(subAng);
        if (flipY) ctx.scale(1, -1);
        ctx.drawImage(
          strip,
          sxCorner,
          srcY,
          fanSrcW,
          srcH,
          -fanW * 0.5,
          -halfW,
          fanW,
          sw,
        );
        ctx.restore();
      }
    }

    const mx = (x0 + x1) * 0.5;
    const my = (y0 + y1) * 0.5;
    const extraOverlap = Math.max(1.4, Math.min(sw * 0.55, Math.abs(dTheta) * halfW * 0.55 + 1.2));
    const destW = segLen + extraOverlap;
    const sx = ((arcLen * uScale) % tilePx + tilePx) % tilePx;
    const srcW = Math.max(1.5, Math.min(tilePx, destW * uScale));

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(ang);
    if (flipY) ctx.scale(1, -1);
    ctx.drawImage(
      strip,
      sx,
      srcY,
      srcW,
      srcH,
      -destW * 0.5,
      -halfW,
      destW,
      sw,
    );
    ctx.restore();

    arcLen += segLen;
    prevAngle = ang;
  }

  // End cap smoothly finishes the brush stroke tip
  const last = sampled[sampled.length - 1];
  drawCap(last[0], last[1], prevAngle, arcLen * uScale);
  ctx.restore();

  // Overlay core/highlight pass for Glow & Plastic line styles
  if (lineStyle === 'glow') {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.lineWidth = Math.max(1.5, sw * 0.28);
    traceSampledPath(ctx, sampled);
    ctx.stroke();
    ctx.restore();
  } else if (lineStyle === 'plastic') {
    ctx.save();
    ctx.translate(-Math.max(0.8, sw * 0.14), -Math.max(1, sw * 0.18));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = Math.max(1.5, sw * 0.26);
    traceSampledPath(ctx, sampled);
    ctx.stroke();
    ctx.restore();
  }
}
