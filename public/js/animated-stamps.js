/**
 * Pre-rendered sprite-atlas engine for glowing animated stamp brushes
 * (Fire, Lava, Water, Grass, Rain, Snow, Bubbles, Lightning, Multi-Color Flowers,
 * Classic/Burst/Shooting/Sparkle Stars, Explosions, Butterfly, Tornado, Hearts, etc.).
 *
 * Each (stampId, color) pair is rendered ONCE into a compact 2D 180-frame offscreen
 * sprite atlas (15x12 grid, 1260x1008px). During 60fps animation, drawing hundreds of
 * animated stamps across a painted scene is pure GPU drawImage blits with zero per-frame
 * shadowBlur — delivering a calm, slow 3.0-second cycle at silky-smooth 60fps.
 */

import {parseHexRgb} from './draw-animations.js';

export const STAMP_FRAME_COUNT = 180;
export const STAMP_ATLAS_COLS = 15;
export const STAMP_FRAME_SIZE = 96;
export const STAMP_HD_FRAME_SIZE = 224;
export const STAMP_FPS = 60;

export const ANIMATED_STAMPS = [
  // Elements & Living Nature
  {id: 'fire', label: 'Живой огонь', defaultColor: '#ff5500', fixedPalette: true},
  {id: 'lava', label: 'Раскалённая лава', defaultColor: '#ff3b00', fixedPalette: true},
  {id: 'water', label: 'Волны воды', defaultColor: '#00b4ff', fixedPalette: true, speedMul: 0.34},
  {id: 'wind', label: 'Порыв ветра', defaultColor: '#e0f2fe', fixedPalette: true, speedMul: 0.78},
  {id: 'grass', label: 'Колышущаяся трава', defaultColor: '#00c853', fixedPalette: true},
  {id: 'leaf', label: 'Живой листок', defaultColor: '#22c55e', followDirection: true},
  {id: 'leaf-heart', label: 'Листок-сердечко', defaultColor: '#16a34a', followDirection: true},
  {id: 'leaf-pine', label: 'Ветка ёлки', defaultColor: '#15803d', followDirection: true},
  {id: 'rain', label: 'Падающие капли дождя', defaultColor: '#38bdf8', fixedPalette: true},
  {id: 'snow', label: 'Падающие снежинки', defaultColor: '#bae6fd', fixedPalette: true},
  {id: 'bubbles', label: 'Синий пузырёк', defaultColor: '#38bdf8', fixedPalette: true, randomBubbleDrift: true},
  {id: 'lightning', label: 'Гроза и молния', defaultColor: '#dbeafe', fixedPalette: true},

  // Christmas Tree Animated Decorations
  {id: 'ornament-ball', label: 'Ёлочный шар', defaultColor: '#ef4444'},
  {id: 'ornament-ball-rainbow', label: 'Радужный ёлочный шар', defaultColor: '#ff0099', fixedPalette: true},
  {id: 'ornament-lights', label: 'Мигающие огоньки', defaultColor: '#ffd600', fixedPalette: true},
  {id: 'ornament-bell', label: 'Звенящий колокольчик', defaultColor: '#fbbf24', fixedPalette: true},
  {id: 'ornament-star', label: 'Рождественская звезда', defaultColor: '#ffd600', fixedPalette: true},
  {id: 'ornament-candy', label: 'Леденец-трость', defaultColor: '#ff2d55', fixedPalette: true},
  {id: 'ornament-gift', label: 'Праздничный подарок', defaultColor: '#e11d48'},

  // Planets & Space
  {id: 'planet-sun', label: 'Солнце', defaultColor: '#ffb703', fixedPalette: true, speedMul: 0.16},
  {id: 'planet-moon', label: 'Луна', defaultColor: '#cbd5e1', fixedPalette: true, speedMul: 0.16},
  {id: 'planet-saturn', label: 'Сатурн', defaultColor: '#eab308', fixedPalette: true, speedMul: 0.16},
  {id: 'planet-earth', label: 'Земля', defaultColor: '#38bdf8', fixedPalette: true, speedMul: 0.16},

  // Different Animated Stars
  {id: 'stars-night', label: 'Звёздное небо', defaultColor: '#ffffff', fixedPalette: true, starryField: true, speedMul: 0.22},
  {id: 'star-classic', label: 'Мерцающая звёздочка', defaultColor: '#ffd600'},
  {id: 'starburst', label: 'Крутящаяся звезда', defaultColor: '#00d4ff'},
  {id: 'shooting-star', label: 'Падающая комета', defaultColor: '#ffaa00'},
  {id: 'spark', label: 'Волшебная искорка', defaultColor: '#ffe066'},

  // Glowing Flowers in Multiple Colors
  {id: 'flower-pink', label: 'Розовый светящийся цветок', defaultColor: '#ff1493', fixedPalette: true},
  {id: 'flower-blue', label: 'Голубой светящийся цветок', defaultColor: '#00aaff', fixedPalette: true},
  {id: 'flower-gold', label: 'Золотой подсолнух', defaultColor: '#ffcc00', fixedPalette: true},
  {id: 'flower-rainbow', label: 'Радужный волшебный цветок', defaultColor: '#ff0099', fixedPalette: true},
  {id: 'flower', label: 'Неоновый цветок', defaultColor: '#00e676'},

  // Fluttering Butterflies in Multiple Colors
  {id: 'butterfly-blue', label: 'Синяя бабочка Морфо', defaultColor: '#00a8ff', fixedPalette: true},
  {id: 'butterfly-orange', label: 'Оранжевая бабочка Монарх', defaultColor: '#ff6d00', fixedPalette: true},
  {id: 'butterfly-pink', label: 'Розовая сказочная бабочка', defaultColor: '#ff2a9d', fixedPalette: true},
  {id: 'butterfly-yellow', label: 'Солнечная жёлтая бабочка', defaultColor: '#ffd600', fixedPalette: true},
  {id: 'butterfly-rainbow', label: 'Радужная бабочка', defaultColor: '#ff0099', fixedPalette: true},
  {id: 'butterfly', label: 'Фиолетовая бабочка', defaultColor: '#c026d3'},

  // Explosions & Fireworks
  {id: 'firework', label: 'Салют', defaultColor: '#ff0099'},
  {id: 'explosion', label: 'Огненный взрыв', defaultColor: '#ff4500', fixedPalette: true},

  // Hearts & Magic Swirls
  {id: 'heart', label: 'Пульсирующее сердце', defaultColor: '#ff007f'},
  {id: 'tornado', label: 'Вихрь торнадо', defaultColor: '#ff9900'},
  {id: 'kaleidoscope', label: 'Колесо калейдоскопа', defaultColor: '#7b00ff', fixedPalette: true},
  {id: 'rainbow-vortex', label: 'Радужный водоворот', defaultColor: '#ff0000', fixedPalette: true},
  {id: 'galaxy', label: 'Вихрь галактики', defaultColor: '#0066ff'},
  {id: 'ring', label: 'Сияющее кольцо', defaultColor: '#9900ff'},
  {id: 'ripple', label: 'Электрическая волна', defaultColor: '#00bcd4'},
  {id: 'fireflies', label: 'Кружащиеся светлячки', defaultColor: '#ff8800'},
];

const STAMP_MAP = new Map(ANIMATED_STAMPS.map((s) => [s.id, s]));

export function getAnimatedStampMeta(stampId) {
  return STAMP_MAP.get(stampId) || ANIMATED_STAMPS[0];
}

export function normalizeStampId(stampId) {
  return STAMP_MAP.has(stampId) ? stampId : ANIMATED_STAMPS[0].id;
}

/**
 * Resolves the vivid display color for a stamp.
 * Natural elements & multi-color flowers keep their unmistakable signature palettes
 * (`fixedPalette: true`). Tintable shapes (stars, hearts, fireworks, butterflies, etc.)
 * use their joyful neon default when pen color is Black/White and tint live to any color!
 */
export function resolveStampColor(stampId, userColor) {
  const meta = getAnimatedStampMeta(stampId);
  if (meta.fixedPalette || meta.multiColor) return meta.defaultColor;
  const clean = String(userColor || '').trim().toLowerCase();
  if (!clean || clean === '#000000' || clean === '#ffffff') {
    return meta.defaultColor;
  }
  return clean;
}

function rgbCss(r, g, b, a = 1) {
  const cr = Math.max(0, Math.min(255, Math.round(r)));
  const cg = Math.max(0, Math.min(255, Math.round(g)));
  const cb = Math.max(0, Math.min(255, Math.round(b)));
  return a < 1 ? `rgba(${cr},${cg},${cb},${a})` : `rgb(${cr},${cg},${cb})`;
}

function mixWithWhite(rgb, amount) {
  return [
    rgb[0] + (255 - rgb[0]) * amount,
    rgb[1] + (255 - rgb[1]) * amount,
    rgb[2] + (255 - rgb[2]) * amount,
  ];
}

function shiftHueCss(deg, s = 0.96, l = 0.52, alpha = 1) {
  const h = ((deg % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hp < 1) {
    r1 = c;
    g1 = x;
  } else if (hp < 2) {
    r1 = x;
    g1 = c;
  } else if (hp < 3) {
    g1 = c;
    b1 = x;
  } else if (hp < 4) {
    g1 = x;
    b1 = c;
  } else if (hp < 5) {
    r1 = x;
    b1 = c;
  } else {
    r1 = c;
    b1 = x;
  }
  const m = l - c / 2;
  return rgbCss((r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255, alpha);
}

function drawGlowDot(ctx, x, y, r, colorCss, coreColor = '#ffffff') {
  if (r <= 0.25) return;
  ctx.save();
  ctx.fillStyle = colorCss;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (coreColor && r > 1.4) {
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHeartPath(ctx, size) {
  const s = size;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.36);
  ctx.bezierCurveTo(-s * 0.55, -s * 0.12, -s * 0.92, -s * 0.55, -s * 0.44, -s * 0.82);
  ctx.bezierCurveTo(-s * 0.14, -s * 0.98, 0, -s * 0.65, 0, -s * 0.45);
  ctx.bezierCurveTo(0, -s * 0.65, s * 0.14, -s * 0.98, s * 0.44, -s * 0.82);
  ctx.bezierCurveTo(s * 0.92, -s * 0.55, s * 0.55, -s * 0.12, 0, s * 0.36);
  ctx.closePath();
}

function drawFivePointStarPath(ctx, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function roundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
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
}

function drawBloomingFlower(ctx, {petals, petalColor, innerColor, coreColor, angle, pulse, rainbow = false, phase = 0}) {
  const tau = Math.PI * 2;
  const scale = 0.86 + pulse * 0.17;
  ctx.save();
  ctx.rotate(angle * 0.5);
  ctx.scale(scale, scale);

  for (let i = 0; i < petals; i++) {
    const pCol = rainbow ? shiftHueCss(i * (360 / petals) + phase * 180, 0.96, 0.53) : petalColor;
    const iCol = rainbow ? shiftHueCss(i * (360 / petals) + phase * 180 + 25, 0.98, 0.78) : innerColor;
    ctx.save();
    ctx.rotate((i / petals) * tau);
    ctx.shadowColor = pCol;
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.ellipse(0, -14.5, petals >= 8 ? 5.2 : 6.6, 11.2, 0, 0, tau);
    ctx.fillStyle = pCol;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.ellipse(0, -13.5, petals >= 8 ? 2.6 : 3.4, 6.4, 0, 0, tau);
    ctx.fillStyle = iCol;
    ctx.fill();
    ctx.restore();
  }

  ctx.shadowColor = coreColor;
  ctx.shadowBlur = 7;
  drawGlowDot(ctx, 0, 0, 6.8, coreColor, '#ffffff');
  ctx.restore();
}

function drawButterfly(
  ctx,
  {
    upperColor,
    lowerColor,
    rimColor,
    spotColor,
    bodyColor = '#ffffff',
    angle,
    rainbow = false,
    phase = 0,
  },
) {
  const tau = Math.PI * 2;
  const flap = 0.32 + 0.68 * Math.abs(Math.cos(angle));
  const bobY = Math.sin(angle * 2) * 3.4;
  const tilt = Math.sin(angle) * 0.1;

  const uCol = rainbow ? shiftHueCss(phase * 360, 0.96, 0.54) : upperColor;
  const lCol = rainbow ? shiftHueCss(phase * 360 + 85, 0.96, 0.6) : lowerColor;
  const sCol = rainbow ? shiftHueCss(phase * 360 + 180, 0.98, 0.72) : spotColor;

  ctx.save();
  ctx.translate(0, bobY);
  ctx.rotate(tilt);

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * flap, 1);
    ctx.shadowColor = uCol;
    ctx.shadowBlur = 8;

    // Graceful upper forewing
    ctx.fillStyle = uCol;
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.bezierCurveTo(8, -21, 28, -20, 26, -3);
    ctx.bezierCurveTo(25, 5, 11, 5.5, 0, 2);
    ctx.closePath();
    ctx.fill();

    if (rimColor) {
      ctx.shadowBlur = 0;
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Lower scalloped hindwing
    ctx.shadowColor = lCol;
    ctx.shadowBlur = 6;
    ctx.fillStyle = lCol;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.bezierCurveTo(13, 3, 23, 12.5, 15.5, 20.5);
    ctx.bezierCurveTo(9, 24.5, 2, 15.5, 0, 7);
    ctx.closePath();
    ctx.fill();

    if (rimColor) {
      ctx.shadowBlur = 0;
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Glowing wing patterns & shimmer dots
    ctx.shadowBlur = 0;
    drawGlowDot(ctx, 14, -6.5, 3.6, sCol, '#ffffff');
    drawGlowDot(ctx, 20, -10.5, 1.8, '#ffffff', '#ffffff');
    drawGlowDot(ctx, 9.5, 12, 2.5, sCol, '#ffffff');
    ctx.restore();
  }

  // Slender body + curled antennae
  ctx.shadowBlur = 0;
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.ellipse(0, 2, 2.3, 10.5, 0, 0, tau);
  ctx.fill();

  ctx.strokeStyle = lCol;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-1, -7);
  ctx.quadraticCurveTo(-5, -15.5, -8.5, -14.5);
  ctx.moveTo(1, -7);
  ctx.quadraticCurveTo(5, -15.5, 8.5, -14.5);
  ctx.stroke();
  ctx.restore();
}

function drawRealLightningBolt(ctx, variant, intensity) {
  if (intensity <= 0.02) return;
  const tau = Math.PI * 2;
  ctx.save();
  ctx.globalAlpha = Math.min(1, intensity);

  // Subtle electric blue-white storm sky flash halo
  const halo = ctx.createRadialGradient(0, -2, 2, 0, 0, 34);
  halo.addColorStop(0, `rgba(219, 234, 254, ${0.42 * intensity})`);
  halo.addColorStop(0.42, `rgba(96, 165, 250, ${0.24 * intensity})`);
  halo.addColorStop(0.78, `rgba(37, 99, 235, ${0.08 * intensity})`);
  halo.addColorStop(1, 'rgba(30, 58, 138, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, tau);
  ctx.fill();

  // Natural jagged main lightning leader + realistic side forks
  const mainPath =
    variant === 0
      ? [
          [5, -33],
          [0, -24],
          [4, -18],
          [-5, -9],
          [2, -3],
          [-7, 7],
          [-1, 13],
          [-9, 23],
          [-5, 32],
        ]
      : [
          [3, -33],
          [-2, -23],
          [3, -16],
          [-6, -7],
          [1, -1],
          [-8, 9],
          [-2, 15],
          [-10, 25],
          [-6, 33],
        ];

  const branches =
    variant === 0
      ? [
          [
            [-5, -9],
            [-14, -4],
            [-19, 3],
            [-23, 8],
          ],
          [
            [2, -3],
            [11, 4],
            [15, 11],
            [20, 15],
          ],
          [
            [-7, 7],
            [-15, 14],
            [-18, 21],
          ],
        ]
      : [
          [
            [3, -16],
            [12, -10],
            [18, -3],
          ],
          [
            [-6, -7],
            [-15, -1],
            [-21, 7],
            [-25, 12],
          ],
          [
            [1, -1],
            [10, 6],
            [16, 14],
            [14, 21],
          ],
          [
            [-8, 9],
            [-16, 17],
            [-20, 24],
          ],
        ];

  const tracePoly = (pts) => {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
      else ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
  };

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pass 1: Wide electric-blue outer ionization glow
  ctx.shadowColor = '#3b82f6';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.62)';
  ctx.lineWidth = 6.2;
  tracePoly(mainPath);
  ctx.lineWidth = 3.2;
  for (const b of branches) tracePoly(b);

  // Pass 2: Bright icy blue-white sheath
  ctx.shadowColor = '#93c5fd';
  ctx.shadowBlur = 7;
  ctx.strokeStyle = 'rgba(219, 234, 254, 0.94)';
  ctx.lineWidth = 2.9;
  tracePoly(mainPath);
  ctx.lineWidth = 1.6;
  for (const b of branches) tracePoly(b);

  // Pass 3: Blinding white-hot filament core
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.45;
  tracePoly(mainPath);
  ctx.lineWidth = 0.85;
  for (const b of branches) tracePoly(b);

  ctx.restore();
}

/**
 * Draws one frame (phase in [0, 1)) centered at (0, 0) in canonical 72x72 coordinate space
 * (automatically upscaled to STAMP_FRAME_SIZE during sprite generation).
 */
function renderStampFrame(ctx, stampId, colorHex, phase, forPreview = false) {
  const rgb = parseHexRgb(colorHex, [255, 0, 153]);
  const mainCss = rgbCss(rgb[0], rgb[1], rgb[2]);
  const glowCss = rgbCss(rgb[0], rgb[1], rgb[2], 0.5);
  const softCss = rgbCss(rgb[0], rgb[1], rgb[2], 0.22);
  const brightRgb = mixWithWhite(rgb, 0.58);
  const brightCss = rgbCss(brightRgb[0], brightRgb[1], brightRgb[2]);
  const tau = Math.PI * 2;
  const angle = phase * tau;
  const pulse = 0.5 - 0.5 * Math.cos(angle); // smooth 0 -> 1 -> 0

  // ============================================
  // 1. ELEMENTS & LIVING NATURE
  // ============================================
  if (stampId === 'fire') {
    // Realistic turbulent rising fire tongues with feathered outer edges so overlapping stamps merge seamlessly
    ctx.save();

    // Soft ambient radiant heat wash (feathers smoothly to 0 at r = 33)
    const heatHalo = ctx.createRadialGradient(0, 8, 2, 0, 5, 33);
    heatHalo.addColorStop(0, 'rgba(255, 145, 0, 0.34)');
    heatHalo.addColorStop(0.42, 'rgba(234, 58, 0, 0.22)');
    heatHalo.addColorStop(0.75, 'rgba(180, 20, 0, 0.08)');
    heatHalo.addColorStop(1, 'rgba(120, 10, 0, 0)');
    ctx.fillStyle = heatHalo;
    ctx.beginPath();
    ctx.arc(0, 5, 33, 0, tau);
    ctx.fill();

    // Rising turbulent smoke-kissed crimson & orange billowing flame puffs (continuous upward flow)
    const puffs = [
      {bx: -9.5, off: 0.0, w: 12.5, h: 17, drift: -4.2, sway: 3.4, speed: 1},
      {bx: 9.0, off: 0.22, w: 12.0, h: 16.5, drift: 4.0, sway: -3.6, speed: 1},
      {bx: -3.5, off: 0.44, w: 14.5, h: 20, drift: -2.0, sway: 4.4, speed: 1},
      {bx: 4.2, off: 0.66, w: 14.0, h: 19, drift: 2.2, sway: -4.0, speed: 1},
      {bx: 0.0, off: 0.84, w: 15.5, h: 21, drift: 0.5, sway: 3.8, speed: 1},
      {bx: -6.0, off: 0.14, w: 10.5, h: 14.5, drift: -2.8, sway: 4.8, speed: 2},
      {bx: 6.2, off: 0.56, w: 10.5, h: 14.5, drift: 2.6, sway: -4.6, speed: 2},
    ];

    for (const pf of puffs) {
      const p = (phase * pf.speed + pf.off) % 1;
      // Smooth envelope: fades in softly at base, peaks mid-flame, feathers out to 0 before top edge
      const fadeIn = p < 0.18 ? p / 0.18 : 1;
      const fadeOut = p > 0.55 ? Math.pow(Math.max(0, (1 - p) / 0.45), 1.35) : 1;
      const alpha = fadeIn * fadeOut;
      if (alpha <= 0.015) continue;

      const py = 21 - p * 44;
      const px = pf.bx * (1 - p * 0.48) + pf.drift * p + Math.sin(p * tau + pf.off * 9) * pf.sway * p;
      const rx = pf.w * (1 - p * 0.52);
      const ry = pf.h * (0.72 + p * 0.42);

      // Color cools realistically as each flame packet rises: white-gold -> bright orange -> deep crimson
      const g = ctx.createRadialGradient(px, py + ry * 0.25, rx * 0.08, px, py, Math.max(rx, ry));
      if (p < 0.35) {
        g.addColorStop(0, `rgba(255, 248, 195, ${0.56 * alpha})`);
        g.addColorStop(0.35, `rgba(255, 180, 20, ${0.52 * alpha})`);
        g.addColorStop(0.7, `rgba(245, 72, 0, ${0.32 * alpha})`);
        g.addColorStop(1, 'rgba(180, 18, 0, 0)');
      } else {
        const cool = (p - 0.35) / 0.65;
        g.addColorStop(0, `rgba(255, ${Math.round(185 - cool * 95)}, ${Math.round(30 - cool * 25)}, ${0.5 * alpha})`);
        g.addColorStop(0.45, `rgba(235, ${Math.round(78 - cool * 45)}, 0, ${0.34 * alpha})`);
        g.addColorStop(0.82, `rgba(165, 22, 0, ${0.14 * alpha})`);
        g.addColorStop(1, 'rgba(90, 10, 0, 0)');
      }

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.sin(p * tau + pf.off * 5) * 0.22);
      ctx.scale(1, ry / Math.max(1, rx));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, tau);
      ctx.fill();
      ctx.restore();
    }

    // Incandescent undulating central flame tongues (soft feathered linear gradients)
    const tongues = [
      {x: -5.5, h: 25, w: 8.5, off: 0.4},
      {x: 0.5, h: 31, w: 10.5, off: 0.0},
      {x: 6.2, h: 23, w: 8.0, off: 2.1},
    ];
    for (const tg of tongues) {
      const swayTip = Math.sin(angle * 2 + tg.off) * 4.5 + Math.cos(angle + tg.off) * 2.2;
      const hDyn = tg.h * (0.9 + 0.14 * Math.sin(angle * 2 + tg.off * 1.7));
      const baseY = 19;
      const tipY = baseY - hDyn;

      const tGrad = ctx.createLinearGradient(tg.x, baseY + 3, tg.x + swayTip, tipY);
      tGrad.addColorStop(0, 'rgba(255, 160, 20, 0)');
      tGrad.addColorStop(0.22, 'rgba(255, 245, 175, 0.52)');
      tGrad.addColorStop(0.55, 'rgba(255, 130, 10, 0.44)');
      tGrad.addColorStop(0.85, 'rgba(220, 38, 0, 0.18)');
      tGrad.addColorStop(1, 'rgba(180, 15, 0, 0)');

      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.moveTo(tg.x, baseY + 2);
      ctx.bezierCurveTo(
        tg.x - tg.w,
        baseY - hDyn * 0.22,
        tg.x - tg.w * 0.65 + swayTip * 0.45,
        baseY - hDyn * 0.72,
        tg.x + swayTip,
        tipY,
      );
      ctx.bezierCurveTo(
        tg.x + tg.w * 0.65 + swayTip * 0.45,
        baseY - hDyn * 0.72,
        tg.x + tg.w,
        baseY - hDyn * 0.22,
        tg.x,
        baseY + 2,
      );
      ctx.closePath();
      ctx.fill();
    }

    // Hot white-yellow glowing heart at base (feathered radial)
    const heart = ctx.createRadialGradient(Math.sin(angle) * 1.5, 13, 1, 0, 13, 13);
    heart.addColorStop(0, 'rgba(255, 255, 238, 0.68)');
    heart.addColorStop(0.45, 'rgba(255, 224, 102, 0.34)');
    heart.addColorStop(1, 'rgba(255, 145, 0, 0)');
    ctx.fillStyle = heart;
    ctx.beginPath();
    ctx.arc(0, 13, 13, 0, tau);
    ctx.fill();

    // Fine rising incandescent ember sparks fading out smoothly
    for (let i = 0; i < 4; i++) {
      const p = (phase + i * 0.25) % 1;
      const sx = (i - 1.5) * 7.5 + Math.sin(p * tau * 1.5 + i * 2.4) * 4.5;
      const sy = 14 - p * 44;
      const a = Math.sin(p * Math.PI) * 0.75;
      if (a <= 0.03) continue;
      ctx.save();
      ctx.globalAlpha = a;
      drawGlowDot(ctx, sx, sy, 1.45 * a + 0.45, '#ffab00', '#fffde7');
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  if (stampId === 'lava') {
    // Realistic flowing molten magma with glowing fissures, drifting cooling basalt crust & edge fade for seamless merging
    ctx.save();

    // Outer molten radial glow (feathered cleanly to 0 at r = 33 so adjacent stamps merge without seams)
    const baseGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 33);
    baseGlow.addColorStop(0, 'rgba(255, 165, 0, 0.62)');
    baseGlow.addColorStop(0.36, 'rgba(235, 62, 0, 0.56)');
    baseGlow.addColorStop(0.68, 'rgba(155, 20, 0, 0.34)');
    baseGlow.addColorStop(0.88, 'rgba(90, 10, 0, 0.12)');
    baseGlow.addColorStop(1, 'rgba(40, 8, 5, 0)');
    ctx.fillStyle = baseGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 33, 0, tau);
    ctx.fill();

    // Flowing incandescent magma rivers meandering across the molten surface (feathered to 0 at both ends)
    ctx.lineCap = 'round';
    const magmaStreams = [
      {y: -9.5, amp: 3.6, shift: 0.0, w: 6.2, coreW: 2.3, hot: 0.72},
      {y: 0.5, amp: 4.2, shift: 2.1, w: 7.4, coreW: 2.8, hot: 0.82},
      {y: 10.5, amp: 3.4, shift: 4.3, w: 5.8, coreW: 2.0, hot: 0.66},
    ];
    for (const st of magmaStreams) {
      const traceStream = () => {
        ctx.beginPath();
        for (let i = 0; i <= 18; i++) {
          const u = i / 18;
          const x = -29 + u * 58;
          const y =
            st.y +
            Math.sin(u * tau * 1.1 - angle + st.shift) * st.amp +
            Math.cos(u * tau * 2.1 + angle + st.shift) * 1.1;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      };

      // Wide glowing orange-red magma current
      const outerG = ctx.createLinearGradient(-29, 0, 29, 0);
      outerG.addColorStop(0, 'rgba(255, 85, 0, 0)');
      outerG.addColorStop(0.22, 'rgba(255, 105, 0, 0.58)');
      outerG.addColorStop(0.5, 'rgba(255, 165, 0, 0.72)');
      outerG.addColorStop(0.78, 'rgba(255, 105, 0, 0.58)');
      outerG.addColorStop(1, 'rgba(255, 85, 0, 0)');
      ctx.strokeStyle = outerG;
      ctx.lineWidth = st.w;
      traceStream();
      ctx.stroke();

      // White-yellow superheated core filament inside the vein
      const coreG = ctx.createLinearGradient(-25, 0, 25, 0);
      coreG.addColorStop(0, 'rgba(255, 245, 160, 0)');
      coreG.addColorStop(0.26, `rgba(255, 232, 110, ${st.hot})`);
      coreG.addColorStop(0.5, `rgba(255, 252, 210, ${st.hot})`);
      coreG.addColorStop(0.74, `rgba(255, 232, 110, ${st.hot})`);
      coreG.addColorStop(1, 'rgba(255, 245, 160, 0)');
      ctx.strokeStyle = coreG;
      ctx.lineWidth = st.coreW;
      traceStream();
      ctx.stroke();
    }

    // Drifting dark cooling volcanic basalt crust islands (gives authentic contrast against glowing magma cracks!)
    const crusts = [
      {bx: -11, by: -6, rx: 7.5, ry: 4.2, rot: -0.25, off: 0.0},
      {bx: 8, by: -4, rx: 8.2, ry: 4.5, rot: 0.22, off: 0.34},
      {bx: -5, by: 6.5, rx: 8.8, ry: 4.6, rot: 0.14, off: 0.66},
      {bx: 11, by: 7.5, rx: 6.2, ry: 3.6, rot: -0.3, off: 0.18},
    ];
    for (const cr of crusts) {
      const p = (phase + cr.off) % 1;
      const cx = cr.bx + Math.sin(angle + cr.off * tau) * 3.8;
      const cy = cr.by + Math.cos(angle + cr.off * tau) * 1.9;
      const distFade = Math.max(0, 1 - Math.hypot(cx, cy) / 28);
      const pulseAlpha = (0.46 + 0.18 * Math.sin(p * tau)) * distFade;
      if (pulseAlpha <= 0.04) continue;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(cr.rot + Math.sin(angle + cr.off * 5) * 0.08);
      const cg = ctx.createRadialGradient(0, 0, 1, 0, 0, cr.rx);
      cg.addColorStop(0, `rgba(34, 14, 10, ${pulseAlpha * 1.15})`);
      cg.addColorStop(0.68, `rgba(58, 18, 10, ${pulseAlpha * 0.85})`);
      cg.addColorStop(0.9, `rgba(180, 42, 0, ${pulseAlpha * 0.42})`);
      cg.addColorStop(1, 'rgba(180, 42, 0, 0)');
      ctx.scale(1, cr.ry / cr.rx);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, cr.rx, 0, tau);
      ctx.fill();
      ctx.restore();
    }

    // Slowly swelling & popping viscous molten magma bubbles
    const magmaBubbles = [
      {x: -7, y: 1, offset: 0.08, maxR: 5.2},
      {x: 6, y: -6, offset: 0.45, maxR: 4.4},
      {x: 2, y: 9, offset: 0.78, maxR: 4.2},
    ];
    for (const b of magmaBubbles) {
      const p = (phase + b.offset) % 1;
      if (p < 0.72) {
        const k = p / 0.72;
        const r = 1.4 + k * b.maxR;
        const a = Math.min(1, k * 2.5) * 0.78;
        ctx.save();
        ctx.globalAlpha = a;
        const bg = ctx.createRadialGradient(b.x - r * 0.25, b.y - r * 0.25, 0.5, b.x, b.y, r);
        bg.addColorStop(0, '#fffde7');
        bg.addColorStop(0.42, '#ffb300');
        bg.addColorStop(0.82, '#e64a19');
        bg.addColorStop(1, 'rgba(183, 28, 28, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(b.x, b.y, r, 0, tau);
        ctx.fill();
        ctx.restore();
      } else {
        const popK = (p - 0.72) / 0.28;
        ctx.save();
        ctx.globalAlpha = (1 - popK) * 0.72;
        ctx.strokeStyle = '#ffea00';
        ctx.lineWidth = 1.4 * (1 - popK * 0.5);
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.maxR + popK * 4.5, 0, tau);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
    return;
  }

  if (stampId === 'water') {
    // Realistic ocean/sea waves rolling smoothly DOWNWARD toward shore, soft-feathered on all edges to merge into a sea
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Soft translucent sea depth sheen (feathered to 0 at edges so overlapping stamps merge seamlessly)
    const seaSheen = ctx.createRadialGradient(0, 0, 3, 0, 0, 33);
    seaSheen.addColorStop(0, 'rgba(14, 165, 233, 0.24)');
    seaSheen.addColorStop(0.55, 'rgba(2, 132, 199, 0.14)');
    seaSheen.addColorStop(1, 'rgba(2, 132, 199, 0)');
    ctx.fillStyle = seaSheen;
    ctx.beginPath();
    ctx.arc(0, 0, 33, 0, tau);
    ctx.fill();

    // 3 staggered ocean wave trains continuously rolling DOWNWARD (top -> bottom)
    const waveCount = 3;
    for (let k = 0; k < waveCount; k++) {
      const p = (phase + k / waveCount) % 1;
      const baseY = -27 + p * 54;
      // Smooth vertical fade-in at top, lush peak mid-roll, gentle shoreline foam dissolve at bottom
      const fadeIn = p < 0.22 ? p / 0.22 : 1;
      const fadeOut = p > 0.66 ? Math.pow(Math.max(0, (1 - p) / 0.34), 1.2) : 1;
      const vAlpha = fadeIn * fadeOut;
      if (vAlpha <= 0.015) continue;

      // Slight organic horizontal undulation & wave crest curl as the wave advances downward
      const wavePoints = [];
      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = -31 + u * 62;
        const swell =
          Math.sin(u * Math.PI * 2.1 + k * 2.2 + p * 1.4) * 2.4 +
          Math.cos(u * Math.PI * 4.2 - angle * 0.5 + k) * 0.9;
        // Slight downward bow in the middle like a real approaching shore wave
        const bow = Math.sin(u * Math.PI) * 2.6;
        wavePoints.push([x, baseY + swell + bow]);
      }

      const traceCurve = (yOff = 0) => {
        ctx.beginPath();
        for (let i = 0; i < wavePoints.length; i++) {
          const [wx, wy] = wavePoints[i];
          if (i === 0) ctx.moveTo(wx, wy + yOff);
          else ctx.lineTo(wx, wy + yOff);
        }
      };

      // 1) Translucent deep-ocean trough shadow just behind (above) the rolling crest
      const troughG = ctx.createLinearGradient(-31, 0, 31, 0);
      troughG.addColorStop(0, 'rgba(3, 105, 161, 0)');
      troughG.addColorStop(0.22, `rgba(3, 105, 161, ${0.34 * vAlpha})`);
      troughG.addColorStop(0.5, `rgba(7, 89, 133, ${0.42 * vAlpha})`);
      troughG.addColorStop(0.78, `rgba(3, 105, 161, ${0.34 * vAlpha})`);
      troughG.addColorStop(1, 'rgba(3, 105, 161, 0)');
      ctx.strokeStyle = troughG;
      ctx.lineWidth = 7.2;
      traceCurve(-3.0);
      ctx.stroke();

      // 2) Sunlit turquoise-aqua wave body advancing forward (downward)
      const bodyG = ctx.createLinearGradient(-31, 0, 31, 0);
      bodyG.addColorStop(0, 'rgba(14, 165, 233, 0)');
      bodyG.addColorStop(0.2, `rgba(56, 189, 248, ${0.48 * vAlpha})`);
      bodyG.addColorStop(0.5, `rgba(103, 232, 249, ${0.58 * vAlpha})`);
      bodyG.addColorStop(0.8, `rgba(56, 189, 248, ${0.48 * vAlpha})`);
      bodyG.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.strokeStyle = bodyG;
      ctx.lineWidth = 5.4;
      traceCurve(0.2);
      ctx.stroke();

      // 3) Realistic frothy white seafoam breaking crest (thickens gently as wave approaches bottom!)
      const foamBoost = 0.65 + 0.55 * Math.sin(p * Math.PI);
      const foamG = ctx.createLinearGradient(-28, 0, 28, 0);
      foamG.addColorStop(0, 'rgba(255, 255, 255, 0)');
      foamG.addColorStop(0.22, `rgba(224, 242, 254, ${0.68 * vAlpha * foamBoost})`);
      foamG.addColorStop(0.5, `rgba(255, 255, 255, ${0.9 * vAlpha * foamBoost})`);
      foamG.addColorStop(0.78, `rgba(224, 242, 254, ${0.68 * vAlpha * foamBoost})`);
      foamG.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.strokeStyle = foamG;
      ctx.lineWidth = 2.3 + p * 1.1;
      traceCurve(2.2);
      ctx.stroke();

      // Delicate broken lace seafoam trail just behind the breaking crest
      const laceG = ctx.createLinearGradient(-24, 0, 24, 0);
      laceG.addColorStop(0, 'rgba(240, 249, 255, 0)');
      laceG.addColorStop(0.3, `rgba(224, 242, 254, ${0.42 * vAlpha})`);
      laceG.addColorStop(0.7, `rgba(224, 242, 254, ${0.42 * vAlpha})`);
      laceG.addColorStop(1, 'rgba(240, 249, 255, 0)');
      ctx.strokeStyle = laceG;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4.5, 4.2]);
      ctx.lineDashOffset = k * 5 - p * 8;
      traceCurve(-0.8);
      ctx.stroke();
      ctx.setLineDash([]);

      // Tiny sparkling sunlit crest highlights rolling downward with the wave
      const glintIdx = Math.round(steps * (0.32 + ((k * 0.27) % 0.42)));
      const [gx, gy] = wavePoints[glintIdx];
      ctx.save();
      ctx.globalAlpha = vAlpha * 0.72;
      drawGlowDot(ctx, gx, gy + 1.8, 1.8, '#bae6fd', '#ffffff');
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  if (stampId === 'wind') {
    // Realistic horizontal wind gust flowing smoothly left-to-right with graceful aerodynamic curls
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const gusts = [
      {y: -14, len: 30, amp: 2.2, curlR: 4.5, curlDir: -1, off: 0.0, w: 2.3, hasCurl: true},
      {y: -3, len: 36, amp: 2.8, curlR: 5.2, curlDir: -1, off: 0.34, w: 2.8, hasCurl: true},
      {y: 7, len: 33, amp: 2.4, curlR: 4.6, curlDir: 1, off: 0.66, w: 2.4, hasCurl: true},
      {y: 16, len: 24, amp: 1.6, curlR: 0, curlDir: 1, off: 0.18, w: 1.7, hasCurl: false},
    ];

    for (const g of gusts) {
      const p = (phase + g.off) % 1;
      // Moves strictly left-to-right across the stamp, fading in smoothly on left and fading out cleanly on right
      const fadeIn = p < 0.24 ? p / 0.24 : 1;
      const fadeOut = p > 0.68 ? Math.pow(Math.max(0, (1 - p) / 0.32), 1.2) : 1;
      const alpha = fadeIn * fadeOut;
      if (alpha <= 0.015) continue;

      const headX = -22 + p * 54;
      const tailX = headX - g.len;
      const baseY = g.y + Math.sin(p * tau + g.off * 6) * 1.6;

      const traceWindRibbon = () => {
        ctx.beginPath();
        const segs = 14;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const x = tailX + u * g.len;
          const y = baseY + Math.sin(u * Math.PI * 1.8 - p * tau) * g.amp * u;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        if (g.hasCurl) {
          // Graceful aerodynamic wind curl at the leading tip
          const endY = baseY + Math.sin(Math.PI * 1.8 - p * tau) * g.amp;
          const cy = endY + g.curlDir * g.curlR;
          const startAng = g.curlDir < 0 ? Math.PI / 2 : -Math.PI / 2;
          const endAng = startAng + g.curlDir * Math.PI * 1.48;
          ctx.arc(headX, cy, g.curlR, startAng, endAng, g.curlDir < 0);
        }
      };

      // Subtle translucent cool-sky aerodynamic mist underlay (soft and airy, not stark white)
      const underGrad = ctx.createLinearGradient(tailX, 0, headX + g.curlR, 0);
      underGrad.addColorStop(0, 'rgba(125, 211, 252, 0)');
      underGrad.addColorStop(0.35, `rgba(125, 211, 252, ${0.15 * alpha})`);
      underGrad.addColorStop(0.82, `rgba(147, 197, 253, ${0.22 * alpha})`);
      underGrad.addColorStop(1, `rgba(147, 197, 253, ${0.07 * alpha})`);
      ctx.strokeStyle = underGrad;
      ctx.lineWidth = g.w + 2.0;
      traceWindRibbon();
      ctx.stroke();

      // Delicate semi-transparent pale-blue/mist wind core stream
      const coreGrad = ctx.createLinearGradient(tailX, 0, headX + g.curlR, 0);
      coreGrad.addColorStop(0, 'rgba(224, 242, 254, 0)');
      coreGrad.addColorStop(0.32, `rgba(219, 234, 254, ${0.32 * alpha})`);
      coreGrad.addColorStop(0.78, `rgba(240, 249, 255, ${0.46 * alpha})`);
      coreGrad.addColorStop(1, `rgba(224, 242, 254, ${0.14 * alpha})`);
      ctx.strokeStyle = coreGrad;
      ctx.lineWidth = g.w * 0.85;
      traceWindRibbon();
      ctx.stroke();
    }

    // Faint airy breeze motes sweeping left-to-right
    for (let i = 0; i < 3; i++) {
      const p = (phase + i * 0.33) % 1;
      const mx = -30 + p * 60;
      const my = (i - 1) * 11 + Math.sin(p * tau * 1.5 + i) * 2.5;
      const ma = Math.sin(p * Math.PI) * 0.32;
      ctx.save();
      ctx.globalAlpha = ma;
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(mx - 4.5, my);
      ctx.lineTo(mx + 2, my);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  if (stampId === 'grass') {
    // Groundless swaying meadow grass blades with soft-feathered roots so they connect cleanly to any background
    ctx.save();
    const baseY = 26;
    const blades = [
      {x: -18, h: 31, lean: -6, baseCol: [21, 128, 61], tipCol: '#4ade80', w: 3.8, phaseOff: 0.0},
      {x: -12, h: 41, lean: -3, baseCol: [22, 163, 74], tipCol: '#86efac', w: 4.3, phaseOff: 0.42},
      {x: -6, h: 47, lean: 0, baseCol: [34, 197, 94], tipCol: '#bef264', w: 4.5, phaseOff: 0.85},
      {x: 0, h: 44, lean: 2, baseCol: [22, 163, 74], tipCol: '#86efac', w: 4.4, phaseOff: 1.25},
      {x: 6, h: 46, lean: 4, baseCol: [34, 197, 94], tipCol: '#bef264', w: 4.3, phaseOff: 1.65},
      {x: 12, h: 38, lean: 6, baseCol: [21, 128, 61], tipCol: '#4ade80', w: 4.0, phaseOff: 2.05},
      {x: 18, h: 29, lean: 8, baseCol: [22, 163, 74], tipCol: '#86efac', w: 3.5, phaseOff: 2.45},
    ];

    for (const b of blades) {
      const sway = Math.sin(angle + b.phaseOff) * 5.6;
      const tipX = b.x + b.lean + sway;
      const tipY = baseY - b.h;
      const ctrlX = b.x + b.lean * 0.35 + sway * 0.35;
      const ctrlY = baseY - b.h * 0.54;
      const halfW = b.w * 0.55;

      // Vertical gradient fades smoothly at very bottom so blades grow straight out of any painted hill/ground
      const bg = ctx.createLinearGradient(b.x, baseY + 1, tipX, tipY);
      bg.addColorStop(0, `rgba(${b.baseCol[0]}, ${b.baseCol[1]}, ${b.baseCol[2]}, 0)`);
      bg.addColorStop(0.16, `rgba(${b.baseCol[0]}, ${b.baseCol[1]}, ${b.baseCol[2]}, 0.86)`);
      bg.addColorStop(0.68, `rgba(${b.baseCol[0]}, ${b.baseCol[1]}, ${b.baseCol[2]}, 0.96)`);
      bg.addColorStop(1, b.tipCol);

      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(b.x - halfW, baseY + 1);
      ctx.quadraticCurveTo(ctrlX - halfW * 0.45, ctrlY, tipX, tipY);
      ctx.quadraticCurveTo(ctrlX + halfW * 0.45, ctrlY, b.x + halfW, baseY + 1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (stampId === 'leaf') {
    // Lush botanical tree leaf that gently sways and flutters in the breeze (tintable for green/autumn/blossom trees)
    const darkRgb = [rgb[0] * 0.42, rgb[1] * 0.5, rgb[2] * 0.36];
    const lightRgb = mixWithWhite(rgb, 0.42);
    const veinRgb = mixWithWhite(rgb, 0.72);
    const darkCss = rgbCss(darkRgb[0], darkRgb[1], darkRgb[2]);
    const lightCss = rgbCss(lightRgb[0], lightRgb[1], lightRgb[2]);
    const veinCss = rgbCss(veinRgb[0], veinRgb[1], veinRgb[2], 0.78);
    const stemCss = rgbCss(rgb[0] * 0.34, rgb[1] * 0.42, rgb[2] * 0.28);

    const sway = Math.sin(angle) * 0.19;
    const tipBend = Math.sin(angle - 0.55) * 2.6;
    const flutter = 1 + Math.sin(angle * 2) * 0.045;

    ctx.save();
    // Pivot gently around the stem base
    ctx.translate(0, 17);
    ctx.rotate(sway);
    ctx.scale(flutter, 1);
    ctx.translate(0, -17);

    // Stem
    ctx.strokeStyle = stemCss;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.quadraticCurveTo(-1.2, 21, 0, 15);
    ctx.stroke();

    // Soft glowing leaf silhouette (full body)
    ctx.shadowColor = rgbCss(rgb[0], rgb[1], rgb[2], 0.45);
    ctx.shadowBlur = 7;

    const leafGrad = ctx.createLinearGradient(-15, -18, 16, 16);
    leafGrad.addColorStop(0, lightCss);
    leafGrad.addColorStop(0.5, mainCss);
    leafGrad.addColorStop(1, darkCss);
    ctx.fillStyle = leafGrad;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.bezierCurveTo(-17, 10, -19, -11, tipBend, -25);
    ctx.bezierCurveTo(19, -11, 17, 10, 0, 16);
    ctx.closePath();
    ctx.fill();

    // Subtle sunlit left-half highlight for natural 3D leaf fold
    ctx.shadowBlur = 0;
    ctx.fillStyle = rgbCss(lightRgb[0], lightRgb[1], lightRgb[2], 0.28);
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.bezierCurveTo(-15.5, 9, -17, -10, tipBend, -24);
    ctx.quadraticCurveTo(tipBend * 0.3, -4, 0, 15);
    ctx.closePath();
    ctx.fill();

    // Delicate midrib & side veins
    ctx.strokeStyle = veinCss;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.quadraticCurveTo(tipBend * 0.32, -4, tipBend * 0.9, -21);
    ctx.stroke();

    ctx.lineWidth = 1.05;
    const veins = [
      {y0: 8, dx: 9.5, dy: -6},
      {y0: 0, dx: 11, dy: -7},
      {y0: -8, dx: 7.5, dy: -6},
    ];
    for (const v of veins) {
      const mx = tipBend * Math.max(0, (15 - v.y0) / 38) * 0.45;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(mx, v.y0);
        ctx.quadraticCurveTo(mx + side * v.dx * 0.55, v.y0 + v.dy * 0.35, mx + side * v.dx, v.y0 + v.dy);
        ctx.stroke();
      }
    }

    // Gentle sunlit breeze shimmer spot
    ctx.fillStyle = `rgba(255,255,255,${0.2 + pulse * 0.18})`;
    ctx.beginPath();
    ctx.ellipse(-5.5, -5 + Math.sin(angle) * 1.5, 3.2, 6.2, -0.35, 0, tau);
    ctx.fill();

    ctx.restore();
    return;
  }

  if (stampId === 'leaf-heart') {
    // Heart-shaped botanical leaf (stem at bottom cleft, pointed leaf tip UP so direction follows drawing cleanly!)
    const darkRgb = [rgb[0] * 0.4, rgb[1] * 0.48, rgb[2] * 0.35];
    const lightRgb = mixWithWhite(rgb, 0.44);
    const veinRgb = mixWithWhite(rgb, 0.74);
    const darkCss = rgbCss(darkRgb[0], darkRgb[1], darkRgb[2]);
    const lightCss = rgbCss(lightRgb[0], lightRgb[1], lightRgb[2]);
    const veinCss = rgbCss(veinRgb[0], veinRgb[1], veinRgb[2], 0.78);
    const stemCss = rgbCss(rgb[0] * 0.32, rgb[1] * 0.42, rgb[2] * 0.26);

    const sway = Math.sin(angle) * 0.19;
    const tipBend = Math.sin(angle - 0.5) * 2.2;
    const flutter = 1 + Math.sin(angle * 2) * 0.045;

    ctx.save();
    // Pivot gently near the bottom cleft stem
    ctx.translate(0, 14);
    ctx.rotate(sway);
    ctx.scale(flutter, 1);
    ctx.translate(0, -14);

    // Graceful curved stem entering the bottom heart cleft
    ctx.strokeStyle = stemCss;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(-2.2, 19, -4.5, 26);
    ctx.stroke();

    // Lush heart-shaped leaf blade (two rounded heart lobes at bottom, pointed leaf tip at top)
    ctx.shadowColor = rgbCss(rgb[0], rgb[1], rgb[2], 0.46);
    ctx.shadowBlur = 7;

    const grad = ctx.createLinearGradient(-18, -22, 18, 18);
    grad.addColorStop(0, lightCss);
    grad.addColorStop(0.52, mainCss);
    grad.addColorStop(1, darkCss);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(tipBend, -24);
    ctx.bezierCurveTo(-18, -11, -27, 6, -15, 17);
    ctx.bezierCurveTo(-7, 23, -1, 16, 0, 11);
    ctx.bezierCurveTo(1, 16, 7, 23, 15, 17);
    ctx.bezierCurveTo(27, 6, 18, -11, tipBend, -24);
    ctx.closePath();
    ctx.fill();

    // Subtle sunlit left lobe highlight for 3D botanical depth
    ctx.shadowBlur = 0;
    ctx.fillStyle = rgbCss(lightRgb[0], lightRgb[1], lightRgb[2], 0.26);
    ctx.beginPath();
    ctx.moveTo(tipBend, -23);
    ctx.bezierCurveTo(-17, -10, -25, 6, -14, 16);
    ctx.bezierCurveTo(-7, 21, -1, 15, 0, 10);
    ctx.quadraticCurveTo(tipBend * 0.35, -6, tipBend, -23);
    ctx.closePath();
    ctx.fill();

    // Center vein & curved heart-following lateral veins
    ctx.strokeStyle = veinCss;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(tipBend * 0.35, -6, tipBend * 0.9, -20);
    ctx.stroke();

    ctx.lineWidth = 1.05;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.quadraticCurveTo(side * 10, 13, side * 14, 5);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(tipBend * 0.22, 0);
      ctx.quadraticCurveTo(side * 9, 0, side * 12, -6);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(tipBend * 0.45, -8);
      ctx.quadraticCurveTo(side * 6, -9, side * 7.5, -13);
      ctx.stroke();
    }

    // Soft glossy sun glint on left heart lobe
    ctx.fillStyle = `rgba(255,255,255,${0.22 + pulse * 0.18})`;
    ctx.beginPath();
    ctx.ellipse(-9.5, 6, 4.2, 2.8, 0.55, 0, tau);
    ctx.fill();

    ctx.restore();
    return;
  }

  if (stampId === 'leaf-pine') {
    // Lush animated Christmas tree evergreen spruce/pine twig (stem at bottom, tip pointing UP so it follows drawing direction!)
    const deepRgb = [rgb[0] * 0.34, rgb[1] * 0.46, rgb[2] * 0.34];
    const midRgb = [rgb[0] * 0.84, rgb[1] * 0.94, rgb[2] * 0.84];
    const brightNeedleRgb = mixWithWhite(rgb, 0.38);
    const tipRgb = mixWithWhite(rgb, 0.58);
    const deepCss = rgbCss(deepRgb[0], deepRgb[1], deepRgb[2]);
    const midCss = rgbCss(midRgb[0], midRgb[1], midRgb[2]);
    const brightNeedleCss = rgbCss(brightNeedleRgb[0], brightNeedleRgb[1], brightNeedleRgb[2]);
    const tipCss = rgbCss(tipRgb[0], tipRgb[1], tipRgb[2]);

    const sway = Math.sin(angle) * 0.14;
    const tipBend = Math.sin(angle - 0.45) * 2.4;

    ctx.save();
    ctx.translate(0, 22);
    ctx.rotate(sway);
    ctx.translate(0, -22);

    ctx.lineCap = 'round';
    ctx.shadowColor = rgbCss(rgb[0], rgb[1], rgb[2], 0.35);
    ctx.shadowBlur = 5;

    // Helper to draw a dense fan of spruce needles along the central woody stem
    const drawNeedleLayer = (strokeCol, lineW, lenScale, spreadBias, needleWiggle) => {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = lineW;
      const rows = 9;
      for (let i = 0; i < rows; i++) {
        const t = i / (rows - 1); // 0 = base, 1 = tip
        const sy = 19 - t * 39;
        const sx = tipBend * t * t;
        // Full rounded spruce taper: wide near lower-mid, tapering sharply at top
        const baseLen = (1 - t * 0.64) * (0.78 + Math.sin(t * Math.PI) * 0.34) * 19.5 * lenScale;
        const fanAngle = (0.62 - t * 0.24) + spreadBias;
        const flutter = Math.sin(angle * 2 + i * 0.75) * needleWiggle;

        for (const side of [-1, 1]) {
          const ang = -Math.PI / 2 + side * (fanAngle + flutter);
          const nx = sx + Math.cos(ang) * baseLen;
          const ny = sy + Math.sin(ang) * baseLen;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(
            sx + side * baseLen * 0.38,
            sy - baseLen * 0.32,
            nx,
            ny,
          );
          ctx.stroke();
        }
      }
    };

    // Pass 1: Deep forest-green back needles
    drawNeedleLayer(deepCss, 3.0, 1.06, 0.14, 0.04);
    ctx.shadowBlur = 0;
    // Pass 2: Rich evergreen mid needles
    drawNeedleLayer(midCss, 2.3, 0.96, 0.02, 0.055);
    // Pass 3: Sunlit fresh pine top needles
    drawNeedleLayer(brightNeedleCss, 1.4, 0.84, -0.08, 0.065);

    // Central woody evergreen twig stem
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.quadraticCurveTo(tipBend * 0.3, 4, tipBend * 0.9, -18);
    ctx.stroke();

    // Terminal tip cluster of bright spruce needles at the very apex
    ctx.strokeStyle = tipCss;
    ctx.lineWidth = 1.65;
    for (const dx of [-4.2, 0, 4.2]) {
      ctx.beginPath();
      ctx.moveTo(tipBend * 0.85, -17);
      ctx.lineTo(tipBend + dx, -26 + Math.abs(dx) * 0.4);
      ctx.stroke();
    }

    ctx.restore();
    return;
  }

  // ============================================
  // 1B. CHRISTMAS TREE ANIMATED DECORATIONS
  // ============================================
  if (stampId === 'ornament-ball' || stampId === 'ornament-ball-rainbow') {
    // Slowly spinning 3D glossy Christmas ornament bauble with gold cap & spherical rotating pattern
    const isRainbow = stampId === 'ornament-ball-rainbow';
    const R = 20.5;
    const cy = 4;
    const spin = phase * tau; // 1 calm slow rotation every 3.0s
    const gentleSwing = Math.sin(angle) * 0.055;

    ctx.save();
    ctx.translate(0, -24);
    ctx.rotate(gentleSwing);
    ctx.translate(0, 24);

    // Metallic gold hanging loop
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(0, cy - R - 6.5, 3.6, 0, tau);
    ctx.stroke();

    // Scalloped gold cap
    const capGrad = ctx.createLinearGradient(-6, 0, 6, 0);
    capGrad.addColorStop(0, '#b45309');
    capGrad.addColorStop(0.42, '#fef08a');
    capGrad.addColorStop(0.7, '#f59e0b');
    capGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = capGrad;
    roundedRectPath(ctx, -5.5, cy - R - 4.2, 11, 5.8, 2);
    ctx.fill();

    // Base 3D sphere body with outer festive glow
    ctx.save();
    ctx.shadowColor = isRainbow ? 'rgba(255, 214, 0, 0.5)' : rgbCss(rgb[0], rgb[1], rgb[2], 0.55);
    ctx.shadowBlur = 9;

    const sphereGrad = ctx.createRadialGradient(-7, cy - 7, 2.5, 0, cy, R);
    if (isRainbow) {
      sphereGrad.addColorStop(0, '#ffffff');
      sphereGrad.addColorStop(0.28, '#ff4fd8');
      sphereGrad.addColorStop(0.68, '#7c3aed');
      sphereGrad.addColorStop(1, '#1e1b4b');
    } else {
      const hi = mixWithWhite(rgb, 0.62);
      sphereGrad.addColorStop(0, rgbCss(hi[0], hi[1], hi[2]));
      sphereGrad.addColorStop(0.32, mainCss);
      sphereGrad.addColorStop(0.82, rgbCss(rgb[0] * 0.58, rgb[1] * 0.58, rgb[2] * 0.58));
      sphereGrad.addColorStop(1, rgbCss(rgb[0] * 0.28, rgb[1] * 0.28, rgb[2] * 0.28));
    }
    ctx.fillStyle = sphereGrad;
    ctx.beginPath();
    ctx.arc(0, cy, R, 0, tau);
    ctx.fill();
    ctx.restore();

    // Clip to sphere interior to render truly 3D-foreshortened slowly spinning decorations!
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, cy, R - 0.4, 0, tau);
    ctx.clip();

    if (isRainbow) {
      // 6 vivid rotating rainbow meridian ribbons wrapping around the 3D sphere
      const stripes = 6;
      for (let i = 0; i < stripes; i++) {
        const lon = spin + (i / stripes) * tau;
        const depth = Math.cos(lon);
        if (depth <= -0.15) continue;
        const x = Math.sin(lon) * R;
        const stripeW = Math.max(1.2, 6.2 * Math.max(0.08, depth));
        const col = shiftHueCss((i / stripes) * 360, 0.96, 0.56, 0.85 * Math.min(1, depth + 0.3));
        ctx.strokeStyle = col;
        ctx.lineWidth = stripeW;
        ctx.beginPath();
        ctx.moveTo(x * 0.2, cy - R);
        ctx.quadraticCurveTo(x * 1.18, cy, x * 0.2, cy + R);
        ctx.stroke();
      }
    } else {
      // Elegant curving golden festive ribbon waves spinning around the bauble
      const stripes = 6;
      for (let i = 0; i < stripes; i++) {
        const lon = spin + (i / stripes) * tau;
        const depth = Math.cos(lon);
        if (depth <= -0.12) continue;
        const x = Math.sin(lon) * R;
        const vis = Math.max(0, Math.min(1, (depth + 0.12) / 1.12));

        // Subtle shimmering meridian arc
        ctx.strokeStyle = `rgba(254, 240, 138, ${0.42 * vis})`;
        ctx.lineWidth = Math.max(0.9, 2.5 * vis);
        ctx.beginPath();
        ctx.moveTo(x * 0.15, cy - R);
        ctx.quadraticCurveTo(x * 1.24, cy, x * 0.15, cy + R);
        ctx.stroke();
      }
    }

    // Golden scalloped zigzag equator band rotating smoothly across the front
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.88)';
    ctx.lineWidth = 2.0;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const u = -1 + (s / steps) * 2; // -1..1 across front face
      const sx = u * R;
      const theta = Math.asin(Math.max(-1, Math.min(1, u))) - spin;
      const sy = cy + Math.sin(theta * 6) * 4.2;
      if (s === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    // Slowly rotating sparkling gold & white star-dots along upper & lower latitudes
    const dotCount = 8;
    for (let i = 0; i < dotCount; i++) {
      const lon = spin + (i / dotCount) * tau;
      const depth = Math.cos(lon);
      if (depth <= 0.05) continue;
      const vis = Math.pow(depth, 0.7);
      const bx = Math.sin(lon) * (R * 0.82);
      const by = cy + (i % 2 === 0 ? -9.5 : 10.5);
      const r = (1.5 + 1.4 * vis);
      ctx.fillStyle = `rgba(255, 251, 235, ${0.95 * vis})`;
      ctx.beginPath();
      ctx.ellipse(bx, by, r * Math.max(0.35, depth), r, 0, 0, tau);
      ctx.fill();
    }

    // 3D spherical shading vignette over the rotating pattern so edges curve back naturally
    const shade = ctx.createRadialGradient(-6, cy - 6, R * 0.35, 0, cy, R);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    shade.addColorStop(0.68, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.46)');
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(0, cy, R, 0, tau);
    ctx.fill();

    // Crisp glossy glass highlight crescent on top-left
    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.beginPath();
    ctx.ellipse(-7.8, cy - 8.2, 5.8, 3.3, -0.68, 0, tau);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(-10.5, cy - 4.2, 1.5, 0, tau);
    ctx.fill();

    ctx.restore();
    ctx.restore();
    return;
  }

  if (stampId === 'ornament-lights') {
    // Twinkling festive Christmas tree fairy lights garland
    ctx.save();
    // Draped evergreen-gold garland wire
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-29, -8);
    ctx.quadraticCurveTo(0, 8, 29, -8);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-29, -8);
    ctx.quadraticCurveTo(0, 8, 29, -8);
    ctx.stroke();

    const bulbs = [
      {x: -20, y: -2.2, tilt: 0.22, col: '#ff2d55', glow: 'rgba(255,45,85,', off: 0},
      {x: -7, y: 1.5, tilt: 0.08, col: '#ffd600', glow: 'rgba(255,214,0,', off: Math.PI * 0.5},
      {x: 7, y: 1.5, tilt: -0.08, col: '#00d4ff', glow: 'rgba(0,212,255,', off: Math.PI},
      {x: 20, y: -2.2, tilt: -0.22, col: '#22e55a', glow: 'rgba(34,229,90,', off: Math.PI * 1.5},
    ];

    for (const b of bulbs) {
      const lit = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(angle * 2 + b.off));
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.tilt);

      // Soft twinkling radial light halo
      const haloR = 11 + lit * 7;
      const hg = ctx.createRadialGradient(0, 8, 1, 0, 8, haloR);
      hg.addColorStop(0, `${b.glow}${0.72 * lit})`);
      hg.addColorStop(0.5, `${b.glow}${0.28 * lit})`);
      hg.addColorStop(1, `${b.glow}0)`);
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(0, 8, haloR, 0, tau);
      ctx.fill();

      // Tiny gold socket
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(-2.4, -1, 4.8, 3.6);

      // Teardrop glowing glass bulb
      ctx.shadowColor = b.col;
      ctx.shadowBlur = 4 + lit * 8;
      ctx.fillStyle = b.col;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.bezierCurveTo(-5.5, 4, -5.2, 13.5, 0, 15.2);
      ctx.bezierCurveTo(5.2, 13.5, 5.5, 4, 0, 2);
      ctx.closePath();
      ctx.fill();

      // Bright incandescent filament core when lit
      ctx.shadowBlur = 0;
      ctx.fillStyle = `rgba(255,255,255,${0.35 + lit * 0.65})`;
      ctx.beginPath();
      ctx.ellipse(-1, 8.2, 1.8, 3.4, 0, 0, tau);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (stampId === 'ornament-bell') {
    // Shiny golden Christmas bell gently swinging with a red ribbon bow & chime sparkles
    const swing = Math.sin(angle) * 0.24;
    const clapperX = Math.sin(angle - 0.55) * 6.5;

    ctx.save();
    ctx.translate(0, -21);
    ctx.rotate(swing);
    ctx.translate(0, 21);

    // Hanging loop
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -23, 3.2, 0, tau);
    ctx.stroke();

    // Swinging golden clapper underneath bell
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(clapperX, 19.5, 4.4, 0, tau);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(clapperX - 1.2, 18.2, 1.6, 0, tau);
    ctx.fill();

    // Sculpted metallic gold bell body
    ctx.shadowColor = 'rgba(250, 204, 21, 0.55)';
    ctx.shadowBlur = 8;
    const bellGrad = ctx.createLinearGradient(-18, 0, 18, 0);
    bellGrad.addColorStop(0, '#b45309');
    bellGrad.addColorStop(0.32, '#fef08a');
    bellGrad.addColorStop(0.58, '#facc15');
    bellGrad.addColorStop(0.85, '#d97706');
    bellGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = bellGrad;
    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.bezierCurveTo(-11, -16, -13, -3, -15, 6);
    ctx.quadraticCurveTo(-17, 13, -21, 16);
    ctx.quadraticCurveTo(0, 20, 21, 16);
    ctx.quadraticCurveTo(17, 13, 15, 6);
    ctx.bezierCurveTo(13, -3, 11, -16, 0, -17);
    ctx.closePath();
    ctx.fill();

    // Bell rim shine band
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-17, 13);
    ctx.quadraticCurveTo(0, 16.5, 17, 13);
    ctx.stroke();

    // Cute festive red ribbon bow on top
    ctx.fillStyle = '#ef4444';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.bezierCurveTo(side * 6, -24, side * 14, -20, side * 11, -13);
      ctx.bezierCurveTo(side * 8, -10, side * 3, -13, 0, -15);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.arc(0, -16, 2.8, 0, tau);
    ctx.fill();

    ctx.restore();

    // Twinkling chime sparkles on left/right at peak swing
    const rightSpark = Math.max(0, Math.sin(angle));
    const leftSpark = Math.max(0, -Math.sin(angle));
    if (rightSpark > 0.25) {
      ctx.save();
      ctx.globalAlpha = rightSpark;
      drawGlowDot(ctx, 23, 6, 3.2 * rightSpark, '#fde047', '#ffffff');
      ctx.restore();
    }
    if (leftSpark > 0.25) {
      ctx.save();
      ctx.globalAlpha = leftSpark;
      drawGlowDot(ctx, -23, 6, 3.2 * leftSpark, '#fde047', '#ffffff');
      ctx.restore();
    }
    return;
  }

  if (stampId === 'ornament-star') {
    // Radiant golden 3D faceted Christmas tree-topper star
    const scale = 0.92 + pulse * 0.12;
    ctx.save();

    // Soft rotating golden halo rays behind the star
    ctx.save();
    ctx.rotate(angle * 0.5);
    const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 30);
    halo.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
    halo.addColorStop(0.5, 'rgba(250, 204, 21, 0.2)');
    halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, tau);
    ctx.fill();

    ctx.strokeStyle = `rgba(254, 249, 195, ${0.35 + pulse * 0.35})`;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * tau;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.lineTo(Math.cos(a) * (24 + (i % 2) * 5), Math.sin(a) * (24 + (i % 2) * 5));
      ctx.stroke();
    }
    ctx.restore();

    // 3D beveled 5-point golden star (10 alternating light & warm-amber triangles!)
    ctx.scale(scale, scale);
    const outerR = 23.5;
    const innerR = 9.5;
    ctx.shadowColor = 'rgba(250, 204, 21, 0.72)';
    ctx.shadowBlur = 10;

    for (let i = 0; i < 10; i++) {
      const a0 = -Math.PI / 2 + (i * Math.PI) / 5;
      const a1 = -Math.PI / 2 + ((i + 1) * Math.PI) / 5;
      const r0 = i % 2 === 0 ? outerR : innerR;
      const r1 = i % 2 === 0 ? innerR : outerR;
      ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a0) * r0, Math.sin(a0) * r0);
      ctx.lineTo(Math.cos(a1) * r1, Math.sin(a1) * r1);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    drawGlowDot(ctx, 0, 0, 4.2 + pulse * 1.4, '#fde047', '#ffffff');
    ctx.restore();
    return;
  }

  if (stampId === 'ornament-candy') {
    // Cheerful peppermint candy cane with green holly bow gently rocking
    const sway = Math.sin(angle) * 0.16;
    ctx.save();
    ctx.translate(0, -18);
    ctx.rotate(sway);
    ctx.translate(0, 18);

    const traceCane = () => {
      ctx.beginPath();
      ctx.moveTo(2, 24);
      ctx.lineTo(2, -10);
      ctx.arc(-7, -10, 9, 0, Math.PI, true);
    };

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Crisp white candy base with soft festive glow
    ctx.save();
    ctx.shadowColor = 'rgba(255, 255, 255, 0.45)';
    ctx.shadowBlur = 7;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10.5;
    traceCane();
    ctx.stroke();
    ctx.restore();

    // Animated marching glossy red peppermint stripes
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 8.4;
    ctx.setLineDash([5.5, 6.5]);
    ctx.lineDashOffset = -phase * 24;
    traceCane();
    ctx.stroke();
    ctx.setLineDash([]);

    // Glossy candy glaze highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(0, -10);
    ctx.arc(-7, -10, 7, 0, Math.PI * 0.9, true);
    ctx.stroke();

    // Green festive bow with red holly berry
    ctx.fillStyle = '#16a34a';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(2 + side * 7.5, -1, 6.2, 3.8, side * 0.25, 0, tau);
      ctx.fill();
    }
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(2, -1, 3.0, 0, tau);
    ctx.fill();

    ctx.restore();
    return;
  }

  if (stampId === 'ornament-gift') {
    // Joyful holiday gift box with golden ribbon & gentle wiggle-bounce (tintable to any color!)
    const bounce = Math.abs(Math.sin(angle)) * 3.8;
    const tilt = Math.sin(angle) * 0.08;
    const lidLift = Math.abs(Math.sin(angle)) * 2.2;
    const darkCss = rgbCss(rgb[0] * 0.65, rgb[1] * 0.65, rgb[2] * 0.65);

    ctx.save();
    ctx.translate(0, 4 - bounce);
    ctx.rotate(tilt);

    // Box base
    ctx.shadowColor = rgbCss(rgb[0], rgb[1], rgb[2], 0.5);
    ctx.shadowBlur = 8;
    const boxGrad = ctx.createLinearGradient(-17, -6, 17, 19);
    boxGrad.addColorStop(0, mainCss);
    boxGrad.addColorStop(1, darkCss);
    ctx.fillStyle = boxGrad;
    roundedRectPath(ctx, -16, -6, 32, 24, 3.5);
    ctx.fill();

    // Vertical golden ribbon on box
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-3.6, -6, 7.2, 24);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-1.4, -6, 2.8, 24);

    // Lid slightly lifting joyfully
    ctx.save();
    ctx.translate(0, -lidLift);
    ctx.fillStyle = mainCss;
    roundedRectPath(ctx, -18.5, -14, 37, 9, 3);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-3.6, -14, 7.2, 9);

    // Fluffy golden bow on top
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3.2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 7.5, -18.5, 6.8, 4.2, side * -0.35, 0, tau);
      ctx.stroke();
    }
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -16, 3.2, 0, tau);
    ctx.fill();
    ctx.restore();

    // Celebratory sparkles above the bow
    const sp = 0.5 + 0.5 * Math.sin(angle * 2);
    drawGlowDot(ctx, -14, -22 - sp * 3, 2.4 * sp + 0.6, '#fde047', '#ffffff');
    drawGlowDot(ctx, 14, -20 - (1 - sp) * 3, 2.4 * (1 - sp) + 0.6, '#fef08a', '#ffffff');

    ctx.restore();
    return;
  }

  if (stampId === 'rain') {
    // Light, airy raindrops falling continuously and fading out cleanly (no puddle splash)
    ctx.save();
    const drops = [
      {x: -11, off: 0.0, size: 0.88},
      {x: 11, off: 0.52, size: 0.82},
    ];

    for (const d of drops) {
      const p = (phase + d.off) % 1;
      const y = -28 + p * 56;
      const x = d.x - p * 5;
      // Smooth fade-in at top and gentle fade-out toward bottom
      const fade =
        p < 0.18
          ? p / 0.18
          : p > 0.62
            ? Math.max(0, (1 - p) / 0.38)
            : 1;
      if (fade <= 0.01) continue;
      const s = d.size;

      ctx.save();
      ctx.globalAlpha = fade * 0.78;
      ctx.translate(x, y);
      ctx.rotate(0.11);

      // Soft translucent falling motion streak above the drop
      const tailGrad = ctx.createLinearGradient(0, -18 * s, 0, -4 * s);
      tailGrad.addColorStop(0, 'rgba(186, 230, 253, 0)');
      tailGrad.addColorStop(1, 'rgba(125, 211, 252, 0.52)');
      ctx.strokeStyle = tailGrad;
      ctx.lineWidth = 1.6 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -18 * s);
      ctx.lineTo(0, -4 * s);
      ctx.stroke();

      // Slender translucent raindrop
      ctx.shadowColor = 'rgba(56, 189, 248, 0.5)';
      ctx.shadowBlur = 5;
      ctx.fillStyle = 'rgba(125, 211, 252, 0.86)';
      ctx.beginPath();
      ctx.moveTo(0, -7 * s);
      ctx.bezierCurveTo(3.6 * s, -0.5 * s, 3.5 * s, 5.5 * s, 0, 5.5 * s);
      ctx.bezierCurveTo(-3.5 * s, 5.5 * s, -3.6 * s, -0.5 * s, 0, -7 * s);
      ctx.closePath();
      ctx.fill();

      // Delicate specular highlight
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(240, 249, 255, 0.9)';
      ctx.beginPath();
      ctx.ellipse(-0.9 * s, 1.2 * s, 0.85 * s, 1.8 * s, -0.15, 0, tau);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (stampId === 'snow') {
    // Gentle crystalline snowflakes drifting downward and smoothly fading out
    const drawFlake = (x, y, rad, rotAng, alpha) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rotAng);
      ctx.shadowColor = 'rgba(125, 211, 252, 0.7)';
      ctx.shadowBlur = 6;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = rad > 10 ? 2.2 : 1.5;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -rad);
        ctx.moveTo(0, -rad * 0.58);
        ctx.lineTo(-rad * 0.28, -rad * 0.8);
        ctx.moveTo(0, -rad * 0.58);
        ctx.lineTo(rad * 0.28, -rad * 0.8);
        ctx.stroke();
        ctx.restore();
      }
      drawGlowDot(ctx, 0, 0, rad * 0.18, '#bae6fd', '#ffffff');
      ctx.restore();
    };

    const flakes = [
      {baseX: 0, rad: 13.5, off: 0.0, swayAmp: 5.5, spinDir: 1},
      {baseX: -15, rad: 7.4, off: 0.36, swayAmp: 4.2, spinDir: -1.4},
      {baseX: 15, rad: 6.8, off: 0.68, swayAmp: 4.0, spinDir: 1.3},
    ];

    for (const fl of flakes) {
      const p = (phase + fl.off) % 1;
      const y = -28 + p * 56;
      const x = fl.baseX + Math.sin(p * tau + fl.off * 6) * fl.swayAmp;
      const rotAng = p * Math.PI * fl.spinDir;
      // Smooth fade-in near top, soft peak mid-fall, clean fade-out to 0 at bottom
      const alpha =
        p < 0.2
          ? (p / 0.2) * 0.92
          : p > 0.6
            ? Math.max(0, ((1 - p) / 0.4) * 0.92)
            : 0.92;
      drawFlake(x, y, fl.rad, rotAng, alpha);
    }
    return;
  }

  if (stampId === 'bubbles') {
    // Single realistic translucent blue soap bubble (drifts in random direction & fades out on canvas)
    const r = 16.5;
    const sx = 1 + Math.sin(angle * 2) * 0.045;
    const sy = 1 - Math.sin(angle * 2) * 0.045;

    ctx.save();
    if (forPreview) {
      // In the library preview card, show the single blue bubble floating gently and fading out cleanly
      const fadeIn = phase < 0.16 ? phase / 0.16 : 1;
      const fadeOut = phase > 0.65 ? Math.pow(Math.max(0, (1 - phase) / 0.35), 1.3) : 1;
      ctx.globalAlpha = fadeIn * fadeOut;
      ctx.translate(
        Math.sin(phase * tau) * 4.5 + (phase - 0.5) * 8,
        10 - phase * 22,
      );
    }

    ctx.scale(sx, sy);

    // Translucent glass-like blue spherical body (clear center, luminous sky-blue rim)
    const bodyGrad = ctx.createRadialGradient(-r * 0.28, -r * 0.28, r * 0.1, 0, 0, r);
    bodyGrad.addColorStop(0, 'rgba(240, 249, 255, 0.08)');
    bodyGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.14)');
    bodyGrad.addColorStop(0.84, 'rgba(14, 165, 233, 0.36)');
    bodyGrad.addColorStop(0.96, 'rgba(125, 211, 252, 0.72)');
    bodyGrad.addColorStop(1, 'rgba(56, 189, 248, 0.15)');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, tau);
    ctx.fill();

    // Soft outer blue refraction rim
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.84)';
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.arc(0, 0, r - 0.8, 0, tau);
    ctx.stroke();

    // Subtle cool cyan/indigo iridescent lower-right inner sheen
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.52)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r - 3.0, Math.PI * 0.08, Math.PI * 0.52);
    ctx.stroke();

    // Crisp curved glossy white window highlight on upper-left
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r - 3.6, -Math.PI * 0.84, -Math.PI * 0.44);
    ctx.stroke();

    // Soft specular oval & secondary pinpoint glint
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.36, -r * 0.38, 3.6, 2.0, -0.72, 0, tau);
    ctx.fill();

    ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
    ctx.beginPath();
    ctx.arc(r * 0.34, r * 0.38, 1.5, 0, tau);
    ctx.fill();

    ctx.restore();
    return;
  }

  if (stampId === 'lightning') {
    // Real intermittent electric blue-white forked lightning at 60fps (180 frames = 3.0s):
    // Sudden primary strike -> brief flicker -> peak return-stroke strike -> smooth rapid fade -> completely empty sky!
    const f = Math.floor(phase * STAMP_FRAME_COUNT) % STAMP_FRAME_COUNT;
    if (f <= 4) {
      drawRealLightningBolt(ctx, 0, 0.96);
    } else if (f <= 8) {
      drawRealLightningBolt(ctx, 0, 0.24);
    } else if (f <= 13) {
      drawRealLightningBolt(ctx, 1, 1.0);
    } else if (f <= 23) {
      const k = (f - 13) / 11;
      drawRealLightningBolt(ctx, 1, Math.max(0.05, 0.78 * (1 - k)));
    }
    // Frames 24..179 are intentionally empty (nothing in the sky between lightning strikes!)
    return;
  }

  // ============================================
  // 2. GLOWING FLOWERS IN SEVERAL COLORS
  // ============================================
  if (stampId === 'flower-pink') {
    drawBloomingFlower(ctx, {
      petals: 6,
      petalColor: '#ff1493',
      innerColor: '#ffb3e6',
      coreColor: '#ffd600',
      angle,
      pulse,
    });
    return;
  }

  if (stampId === 'flower-blue') {
    drawBloomingFlower(ctx, {
      petals: 6,
      petalColor: '#0099ff',
      innerColor: '#a5f3fc',
      coreColor: '#ffea00',
      angle,
      pulse,
    });
    return;
  }

  if (stampId === 'flower-gold') {
    drawBloomingFlower(ctx, {
      petals: 8,
      petalColor: '#ffaa00',
      innerColor: '#fff59d',
      coreColor: '#ff5500',
      angle,
      pulse,
    });
    return;
  }

  if (stampId === 'flower-rainbow') {
    drawBloomingFlower(ctx, {
      petals: 6,
      petalColor: '#ff0099',
      innerColor: '#ffffff',
      coreColor: '#ffd600',
      angle,
      pulse,
      rainbow: true,
      phase,
    });
    return;
  }

  if (stampId === 'flower') {
    drawBloomingFlower(ctx, {
      petals: 6,
      petalColor: mainCss,
      innerColor: brightCss,
      coreColor: '#ffd600',
      angle,
      pulse,
    });
    return;
  }

  // ============================================
  // 3. DIFFERENT TYPES OF ANIMATED STARS
  // ============================================
  if (stampId === 'star-classic') {
    // Classic 5-point cartoon star pulsing & gently tilting with mini twinkle stars
    const scale = 0.84 + pulse * 0.24;
    ctx.save();
    ctx.rotate(Math.sin(angle) * 0.24);
    ctx.scale(scale, scale);
    ctx.shadowColor = mainCss;
    ctx.shadowBlur = 12;

    drawFivePointStarPath(ctx, 24, 10.5);
    ctx.fillStyle = mainCss;
    ctx.fill();

    ctx.shadowBlur = 0;
    drawFivePointStarPath(ctx, 14.5, 6.2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    const tw1 = 0.5 + 0.5 * Math.sin(angle * 2);
    const tw2 = 0.5 + 0.5 * Math.cos(angle * 2);
    drawGlowDot(ctx, 19, -18, 2.8 * tw1 + 0.8, brightCss, '#ffffff');
    drawGlowDot(ctx, -19, 16, 2.5 * tw2 + 0.8, brightCss, '#ffffff');
    return;
  }

  if (stampId === 'shooting-star') {
    // Blazing star streaking diagonally with sparkling comet tail
    const slide = Math.sin(angle) * 4;
    ctx.save();
    ctx.translate(slide * 0.7, -slide * 0.5);

    // Glowing curved comet tail
    ctx.lineCap = 'round';
    for (let i = 5; i >= 1; i--) {
      const k = i / 5;
      const tx = 10 - k * 33;
      const ty = -8 + k * 27 + Math.sin(angle + k * 3) * 2;
      const dotR = (1 - k * 0.65) * 6.5;
      ctx.globalAlpha = 1 - k * 0.72;
      drawGlowDot(ctx, tx, ty, dotR, i % 2 === 0 ? brightCss : mainCss, '#ffffff');
    }

    // Star head spinning fast
    ctx.globalAlpha = 1;
    ctx.translate(10, -9);
    ctx.rotate(angle);
    ctx.shadowColor = mainCss;
    ctx.shadowBlur = 11;
    drawFivePointStarPath(ctx, 14.5, 6.2);
    ctx.fillStyle = mainCss;
    ctx.fill();

    ctx.shadowBlur = 0;
    drawFivePointStarPath(ctx, 8.5, 3.6);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
    return;
  }

  if (stampId === 'starburst') {
    // Radiant 8-point neon star spinning & pulsing
    const scale = 0.86 + pulse * 0.2;
    ctx.save();
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.shadowColor = mainCss;
    ctx.shadowBlur = 10;

    const points = 8;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? 25 : 9.5;
      const a = (i * Math.PI) / points;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = mainCss;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? 15 : 5.5;
      const a = (i * Math.PI) / points;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
    return;
  }

  if (stampId === 'spark') {
    // Blinking & pulsing 4-point diamond fairy star with corner twinkles
    const scale = 0.68 + pulse * 0.44;
    const alpha = 0.55 + pulse * 0.45;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.rotate(Math.sin(angle) * 0.25);
    ctx.scale(scale, scale);
    ctx.shadowColor = mainCss;
    ctx.shadowBlur = 11;

    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 26 : 6;
      const a = (i * Math.PI) / 4;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = mainCss;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 15 : 3.5;
      const a = (i * Math.PI) / 4;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    const altScale = 1.15 - pulse * 0.6;
    drawGlowDot(ctx, 16, -15, 2.8 * altScale, brightCss, '#ffffff');
    drawGlowDot(ctx, -16, 15, 2.5 * altScale, brightCss, '#ffffff');
    return;
  }

  if (stampId === 'stars-night') {
    // Scattered pinpoint white night stars that occasionally increase their light softly
    ctx.save();
    if (forPreview) {
      // Soft dark night-sky backdrop ONLY inside the picker card so white stars are clearly visible
      const skyBg = ctx.createRadialGradient(0, 0, 4, 0, 0, 31);
      skyBg.addColorStop(0, 'rgba(15, 23, 42, 0.92)');
      skyBg.addColorStop(0.76, 'rgba(15, 23, 42, 0.72)');
      skyBg.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = skyBg;
      ctx.beginPath();
      ctx.arc(0, 0, 31, 0, tau);
      ctx.fill();
    }
    const pts = [
      {x: -15, y: -11, r: 1.5, off: 0.08},
      {x: 9, y: -15, r: 1.2, off: 0.42},
      {x: -2, y: -2, r: 1.8, off: 0.72},
      {x: 16, y: 4, r: 1.4, off: 0.24},
      {x: -14, y: 12, r: 1.2, off: 0.58},
      {x: 4, y: 15, r: 1.5, off: 0.88},
    ];
    for (const s of pts) {
      const wave = 0.5 + 0.5 * Math.sin((phase + s.off) * tau);
      const twinkle = Math.pow(wave, 14); // calm steady white points, only occasionally and slowly brightening
      const alpha = 0.55 + twinkle * 0.45;
      const haloR = s.r * (2.2 + twinkle * 3.4);

      const hg = ctx.createRadialGradient(s.x, s.y, 0.2, s.x, s.y, haloR);
      hg.addColorStop(0, `rgba(255, 255, 255, ${0.85 * alpha})`);
      hg.addColorStop(0.45, `rgba(224, 242, 254, ${0.32 * (0.3 + twinkle)})`);
      hg.addColorStop(1, 'rgba(224, 242, 254, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(s.x, s.y, haloR, 0, tau);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * (0.92 + twinkle * 0.38), 0, tau);
      ctx.fill();

      if (twinkle > 0.25) {
        const arm = s.r * (2.6 + twinkle * 3.2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${twinkle * 0.72})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(s.x - arm, s.y);
        ctx.lineTo(s.x + arm, s.y);
        ctx.moveTo(s.x, s.y - arm);
        ctx.lineTo(s.x, s.y + arm);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  // ============================================
  // 4. EXPLOSIONS & FIREWORKS
  // ============================================
  if (stampId === 'firework') {
    const burst = phase;
    const fadeIn = burst < 0.06 ? burst / 0.06 : 1;
    const fadeOut = burst < 0.68 ? 1 : Math.max(0, 1 - (burst - 0.68) / 0.32);
    const fade = fadeIn * fadeOut;
    const rays = 12;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.shadowColor = mainCss;
    ctx.shadowBlur = 8;
    ctx.lineCap = 'round';

    const innerR = 3 + burst * 11;
    const outerR = 6 + burst * 21;

    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * tau + burst * 0.22;
      const alt = i % 2 === 0;
      const r0 = alt ? innerR : innerR * 0.75;
      const r1 = alt ? outerR : outerR * 0.82;
      ctx.strokeStyle = alt ? mainCss : shiftHueCss(i * 30 + burst * 90);
      ctx.lineWidth = alt ? 3.2 : 2.3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.stroke();

      drawGlowDot(
        ctx,
        Math.cos(a) * (r1 + 1.5),
        Math.sin(a) * (r1 + 1.5),
        alt ? 3.1 : 2.3,
        alt ? brightCss : '#ffd600',
        '#ffffff',
      );
    }

    if (burst < 0.45) {
      const flashR = (1 - burst / 0.45) * 9;
      drawGlowDot(ctx, 0, 0, flashR, '#ffd600', '#ffffff');
    }
    ctx.restore();
    return;
  }

  if (stampId === 'explosion') {
    // Realistic volumetric exploding fireball: ignition flash -> billowing fire & smoke clouds -> sparks -> cooling fade-out
    const p = phase; // 0..1 explosion lifetime
    const expand = 1 - Math.pow(1 - Math.min(1, p * 1.55), 2.4); // fast initial blast, decelerates naturally
    const fadeIn = p < 0.04 ? p / 0.04 : 1;
    const fadeOut = p > 0.56 ? Math.pow(Math.max(0, (1 - p) / 0.44), 1.35) : 1;
    const masterAlpha = fadeIn * fadeOut;
    if (masterAlpha <= 0.01) return;

    ctx.save();

    // 1) Fast expanding golden-white pressure shockwave ring
    if (p < 0.46) {
      const sp = p / 0.46;
      const shockR = 4 + sp * 29;
      const shockA = Math.pow(1 - sp, 1.5) * 0.75;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 240, 180, ${shockA})`;
      ctx.lineWidth = 3.2 * (1 - sp * 0.7);
      ctx.beginPath();
      ctx.arc(0, 0, shockR, 0, tau);
      ctx.stroke();
      ctx.restore();
    }

    // 2) Warm ambient radiant blast glow
    const blastGlowR = 14 + expand * 20;
    const bg = ctx.createRadialGradient(0, 0, 2, 0, 0, blastGlowR);
    bg.addColorStop(0, `rgba(255, 210, 80, ${0.58 * masterAlpha * (1 - p * 0.55)})`);
    bg.addColorStop(0.5, `rgba(235, 72, 0, ${0.34 * masterAlpha})`);
    bg.addColorStop(1, 'rgba(120, 20, 0, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(0, 0, blastGlowR, 0, tau);
    ctx.fill();

    // 3) Outer billowing dark smoke / soot rim clouds (appear as fireball cools & rises slightly)
    const coolK = Math.max(0, Math.min(1, (p - 0.24) / 0.55));
    const smokePuffs = [
      {ang: 0.2, d: 17, r: 10.5},
      {ang: 1.15, d: 15, r: 9.8},
      {ang: 2.05, d: 18, r: 11.2},
      {ang: 3.1, d: 16, r: 10.2},
      {ang: 4.15, d: 17.5, r: 11.0},
      {ang: 5.2, d: 16.5, r: 10.0},
    ];
    for (const sp of smokePuffs) {
      const dist = sp.d * (0.28 + expand * 0.85);
      const cx = Math.cos(sp.ang) * dist;
      const cy = Math.sin(sp.ang) * dist - p * 4.5;
      const rad = sp.r * (0.55 + expand * 0.65);

      // Inner side lit fiery-orange by core, outer rim smoky charcoal-red
      const litX = cx * 0.55;
      const litY = cy * 0.55;
      const g = ctx.createRadialGradient(litX, litY, rad * 0.12, cx, cy, rad);
      const fireMix = Math.max(0, 1 - coolK * 1.15);
      g.addColorStop(
        0,
        `rgba(${Math.round(75 + 180 * fireMix)}, ${Math.round(52 + 88 * fireMix)}, ${Math.round(45 - 35 * fireMix)}, ${0.72 * masterAlpha})`,
      );
      g.addColorStop(
        0.55,
        `rgba(${Math.round(58 + 135 * fireMix)}, ${Math.round(44 + 10 * fireMix)}, ${Math.round(42 - 30 * fireMix)}, ${0.55 * masterAlpha})`,
      );
      g.addColorStop(1, 'rgba(38, 30, 28, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, tau);
      ctx.fill();
    }

    // 4) Volumetric roaring fiery-orange & molten-gold plasma billows
    const firePuffs = [
      {ang: 0.65, d: 11.5, r: 11.5},
      {ang: 1.72, d: 10.5, r: 10.8},
      {ang: 2.75, d: 12.2, r: 11.2},
      {ang: 3.75, d: 11.0, r: 10.6},
      {ang: 4.8, d: 12.0, r: 11.4},
      {ang: 5.8, d: 10.2, r: 10.4},
      {ang: 0.0, d: 0.0, r: 13.5},
    ];
    const fireFade = Math.max(0, 1 - Math.max(0, (p - 0.34) / 0.58));
    if (fireFade > 0.02) {
      for (const fp of firePuffs) {
        const dist = fp.d * (0.2 + expand * 0.88);
        const cx = Math.cos(fp.ang) * dist;
        const cy = Math.sin(fp.ang) * dist - p * 3.0;
        const rad = fp.r * (0.48 + expand * 0.68);
        const g = ctx.createRadialGradient(cx * 0.6, cy * 0.6, rad * 0.08, cx, cy, rad);
        g.addColorStop(0, `rgba(255, 252, 210, ${0.9 * fireFade * masterAlpha})`);
        g.addColorStop(0.38, `rgba(255, 178, 22, ${0.84 * fireFade * masterAlpha})`);
        g.addColorStop(0.72, `rgba(232, 54, 0, ${0.58 * fireFade * masterAlpha})`);
        g.addColorStop(1, 'rgba(160, 18, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, tau);
        ctx.fill();
      }
    }

    // 5) Blinding white-hot detonation core flash (intense early, shrinks as blast expands)
    if (p < 0.48) {
      const coreK = 1 - p / 0.48;
      const coreR = 5 + Math.sin(Math.min(1, p * 6) * Math.PI * 0.5) * 11 * coreK;
      const cg = ctx.createRadialGradient(0, 0, 0.5, 0, 0, coreR);
      cg.addColorStop(0, `rgba(255, 255, 255, ${0.98 * coreK})`);
      cg.addColorStop(0.45, `rgba(255, 246, 175, ${0.82 * coreK})`);
      cg.addColorStop(1, 'rgba(255, 180, 30, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, tau);
      ctx.fill();
    }

    // 6) Incandescent flying sparks & fiery debris streaks with gentle gravity sag
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * tau + (i % 2 === 0 ? 0.18 : -0.14);
      const speed = 18 + (i % 3) * 5.5;
      const sparkP = Math.min(1, p * 1.15);
      const dist = 3 + sparkP * speed;
      const prevDist = Math.max(0, dist - 5.2 * (1 - sparkP * 0.5));
      const grav = sparkP * sparkP * 6.5;
      const prevGrav = Math.max(0, sparkP - 0.12) ** 2 * 6.5;
      const sx = Math.cos(a) * dist;
      const sy = Math.sin(a) * dist + grav;
      const px0 = Math.cos(a) * prevDist;
      const py0 = Math.sin(a) * prevDist + prevGrav;
      const sa = Math.max(0, (1 - sparkP) * 0.92);
      if (sa <= 0.04) continue;

      ctx.strokeStyle = `rgba(255, 210, 90, ${sa})`;
      ctx.lineWidth = 1.6 * (1 - sparkP * 0.5);
      ctx.beginPath();
      ctx.moveTo(px0, py0);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 230, ${sa})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.25 * (1 - sparkP * 0.4), 0, tau);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  // ============================================
  // 5. HEARTS, BUTTERFLIES & MAGIC SWIRLS
  // ============================================
  if (stampId === 'heart') {
    const scale = 0.82 + pulse * 0.24;
    ctx.save();
    ctx.translate(0, 5);
    ctx.scale(scale, scale);

    ctx.shadowColor = mainCss;
    ctx.shadowBlur = 12;
    ctx.fillStyle = mainCss;
    drawHeartPath(ctx, 24);
    ctx.fill();

    ctx.shadowBlur = 5;
    ctx.fillStyle = brightCss;
    drawHeartPath(ctx, 18);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    drawHeartPath(ctx, 11.5);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (stampId === 'butterfly-blue') {
    drawButterfly(ctx, {
      upperColor: '#00a8ff',
      lowerColor: '#38bdf8',
      rimColor: '#0369a1',
      spotColor: '#e0f2fe',
      angle,
    });
    return;
  }

  if (stampId === 'butterfly-orange') {
    drawButterfly(ctx, {
      upperColor: '#ff6d00',
      lowerColor: '#ffab00',
      rimColor: '#431407',
      spotColor: '#fff59d',
      angle,
    });
    return;
  }

  if (stampId === 'butterfly-pink') {
    drawButterfly(ctx, {
      upperColor: '#ff2a9d',
      lowerColor: '#f472b6',
      rimColor: '#9d174d',
      spotColor: '#ffd600',
      angle,
    });
    return;
  }

  if (stampId === 'butterfly-yellow') {
    drawButterfly(ctx, {
      upperColor: '#ffd600',
      lowerColor: '#fef08a',
      rimColor: '#b45309',
      spotColor: '#fb7185',
      angle,
    });
    return;
  }

  if (stampId === 'butterfly-rainbow') {
    drawButterfly(ctx, {
      upperColor: '#ff0099',
      lowerColor: '#00e5ff',
      spotColor: '#ffffff',
      angle,
      rainbow: true,
      phase,
    });
    return;
  }

  if (stampId === 'butterfly') {
    drawButterfly(ctx, {
      upperColor: mainCss,
      lowerColor: brightCss,
      spotColor: '#ffd600',
      angle,
    });
    return;
  }

  if (stampId === 'tornado') {
    ctx.save();
    ctx.rotate(angle);
    ctx.lineCap = 'round';
    ctx.shadowColor = mainCss;
    ctx.shadowBlur = 9;

    for (let arm = 0; arm < 2; arm++) {
      ctx.save();
      ctx.rotate(arm * Math.PI);
      ctx.beginPath();
      const steps = 30;
      for (let i = 0; i <= steps; i++) {
        const k = i / steps;
        const a = k * Math.PI * 3.1;
        const r = 2.5 + k * 23;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = arm === 0 ? mainCss : brightCss;
      ctx.lineWidth = arm === 0 ? 5.2 : 2.8;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
    drawGlowDot(ctx, 0, 0, 4.5, mainCss, '#ffffff');
    ctx.restore();
    return;
  }

  if (stampId === 'kaleidoscope') {
    const petals = 6;
    ctx.save();
    ctx.rotate(angle);
    ctx.shadowBlur = 7;

    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * tau;
      const col = shiftHueCss(i * 60 + phase * 360, 0.95, 0.52);
      const innerCol = shiftHueCss(i * 60 + phase * 360 + 40, 0.98, 0.72);
      ctx.save();
      ctx.rotate(a);
      ctx.shadowColor = col;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(9, -11, 0, -25);
      ctx.quadraticCurveTo(-9, -11, 0, 0);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.quadraticCurveTo(4.2, -11, 0, -19);
      ctx.quadraticCurveTo(-4.2, -11, 0, -4);
      ctx.closePath();
      ctx.fillStyle = innerCol;
      ctx.fill();

      drawGlowDot(ctx, 0, -23.5, 2.4, col, '#ffffff');
      ctx.restore();
    }

    drawGlowDot(ctx, 0, 0, 5.2, '#ffd600', '#ffffff');
    ctx.restore();
    return;
  }

  if (stampId === 'rainbow-vortex') {
    ctx.save();
    ctx.rotate(angle);
    ctx.lineCap = 'round';
    const rings = [22, 15, 8.5];
    for (let rIdx = 0; rIdx < rings.length; rIdx++) {
      const rad = rings[rIdx];
      const segs = 4;
      for (let s = 0; s < segs; s++) {
        const a0 = (s / segs) * tau + rIdx * 0.6;
        const a1 = a0 + 0.95;
        const col = shiftHueCss(phase * 360 + rIdx * 95 + s * 90, 0.96, 0.52);
        ctx.shadowColor = col;
        ctx.shadowBlur = 7;
        ctx.strokeStyle = col;
        ctx.lineWidth = rIdx === 0 ? 4.4 : 3.6;
        ctx.beginPath();
        ctx.arc(0, 0, rad, a0, a1);
        ctx.stroke();
      }
    }
    drawGlowDot(ctx, 0, 0, 4.2, shiftHueCss(phase * 360 + 180), '#ffffff');
    ctx.restore();
    return;
  }

  if (stampId === 'galaxy') {
    const arms = 3;
    ctx.save();
    ctx.rotate(angle);
    ctx.shadowColor = mainCss;
    ctx.shadowBlur = 7;

    for (let arm = 0; arm < arms; arm++) {
      const baseA = (arm / arms) * tau;
      for (let i = 1; i <= 7; i++) {
        const k = i / 7;
        const a = baseA + k * 2.35;
        const r = 3.5 + k * 22;
        const dotR = 1.8 + (1 - k * 0.45) * 3.0;
        drawGlowDot(
          ctx,
          Math.cos(a) * r,
          Math.sin(a) * r,
          dotR,
          i % 2 === 0 ? brightCss : mainCss,
          '#ffffff',
        );
      }
    }
    drawGlowDot(ctx, 0, 0, 5.5, mainCss, '#ffffff');
    ctx.restore();
    return;
  }

  if (stampId === 'ring') {
    const beads = 8;
    const ringR = 16 + pulse * 3;
    ctx.save();
    ctx.rotate(angle);

    ctx.strokeStyle = softCss;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, tau);
    ctx.stroke();

    ctx.shadowColor = mainCss;
    ctx.shadowBlur = 7;
    for (let i = 0; i < beads; i++) {
      const a = (i / beads) * tau;
      const twinkle = 0.72 + 0.28 * Math.sin(angle * 2 + i * 1.4);
      const r = 4.6 * twinkle;
      drawGlowDot(
        ctx,
        Math.cos(a) * ringR,
        Math.sin(a) * ringR,
        r,
        i % 2 === 0 ? mainCss : brightCss,
        '#ffffff',
      );
    }
    ctx.restore();
    return;
  }

  if (stampId === 'ripple') {
    ctx.save();
    ctx.shadowColor = mainCss;
    ctx.shadowBlur = 8;
    for (let k = 0; k < 2; k++) {
      const p = (phase + k * 0.5) % 1;
      const r = 4 + p * 23;
      const a = Math.max(0.05, 1 - p);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = k === 0 ? mainCss : brightCss;
      ctx.lineWidth = 4.2 * (1 - p * 0.45);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, tau);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, tau);
      ctx.stroke();
      ctx.restore();
    }
    drawGlowDot(ctx, 0, 0, 4.2 + pulse * 1.8, mainCss, '#ffffff');
    ctx.restore();
    return;
  }

  // ============================================
  // 6. SPINNING 3D PLANETS (SUN, MOON, SATURN, EARTH)
  // ============================================
  if (stampId === 'planet-sun') {
    // Slowly spinning blazing 3D Sun with rotating photosphere swirls & glowing corona rays
    const R = 19.5;
    const spin = phase * tau;
    ctx.save();

    // Soft radiant solar corona glow
    const corona = ctx.createRadialGradient(0, 0, R * 0.7, 0, 0, 33.5);
    corona.addColorStop(0, 'rgba(255, 224, 102, 0.75)');
    corona.addColorStop(0.55, 'rgba(255, 145, 0, 0.36)');
    corona.addColorStop(0.84, 'rgba(255, 90, 0, 0.12)');
    corona.addColorStop(1, 'rgba(255, 70, 0, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(0, 0, 33.5, 0, tau);
    ctx.fill();

    // Gently rotating undulating solar flares / corona rays around the limb
    ctx.save();
    ctx.rotate(spin * 0.5);
    const rayCount = 14;
    for (let i = 0; i < rayCount; i++) {
      const a = (i / rayCount) * tau;
      const shimmer = 0.5 + 0.5 * Math.sin(angle * 2 + i * 1.9);
      const len = R + 5.5 + (i % 2 === 0 ? 5.2 : 2.6) + shimmer * 2.4;
      const w = i % 2 === 0 ? 0.16 : 0.11;
      const rg = ctx.createRadialGradient(0, 0, R - 1, 0, 0, len);
      rg.addColorStop(0, 'rgba(255, 214, 0, 0.82)');
      rg.addColorStop(0.6, 'rgba(255, 120, 0, 0.42)');
      rg.addColorStop(1, 'rgba(255, 80, 0, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - w) * (R - 1), Math.sin(a - w) * (R - 1));
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.lineTo(Math.cos(a + w) * (R - 1), Math.sin(a + w) * (R - 1));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Blazing 3D solar sphere body
    const sunGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, R);
    sunGrad.addColorStop(0, '#fffef0');
    sunGrad.addColorStop(0.38, '#fde047');
    sunGrad.addColorStop(0.78, '#f97316');
    sunGrad.addColorStop(1, '#c2410c');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, tau);
    ctx.fill();

    // Clipped 3D rotating convective photosphere spots & plasma bands
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R - 0.3, 0, tau);
    ctx.clip();

    const sunFeatures = [
      {lon0: 0.2, lat: -0.35, r: 5.2, col: 'rgba(255, 251, 220, 0.55)'},
      {lon0: 1.45, lat: 0.28, r: 4.6, col: 'rgba(234, 88, 12, 0.44)'},
      {lon0: 2.6, lat: -0.12, r: 6.0, col: 'rgba(254, 240, 138, 0.48)'},
      {lon0: 3.7, lat: 0.42, r: 4.4, col: 'rgba(220, 62, 10, 0.4)'},
      {lon0: 4.8, lat: -0.45, r: 4.8, col: 'rgba(255, 237, 160, 0.5)'},
      {lon0: 5.5, lat: 0.08, r: 5.5, col: 'rgba(249, 115, 22, 0.38)'},
    ];
    for (const f of sunFeatures) {
      const lon = f.lon0 + spin;
      const depth = Math.cos(lon);
      if (depth <= 0.02) continue;
      const latR = Math.cos(f.lat) * R;
      const sx = Math.sin(lon) * latR;
      const sy = Math.sin(f.lat) * R;
      const rx = Math.max(0.8, f.r * depth);
      ctx.save();
      ctx.globalAlpha = Math.pow(depth, 0.65);
      ctx.fillStyle = f.col;
      ctx.beginPath();
      ctx.ellipse(sx, sy, rx, f.r * 0.85, 0, 0, tau);
      ctx.fill();
      ctx.restore();
    }

    // Glowing limb-darkening rim for spherical 3D volume
    const limb = ctx.createRadialGradient(0, 0, R * 0.65, 0, 0, R);
    limb.addColorStop(0, 'rgba(255, 255, 255, 0)');
    limb.addColorStop(1, 'rgba(194, 65, 12, 0.42)');
    ctx.fillStyle = limb;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, tau);
    ctx.fill();
    ctx.restore();

    ctx.restore();
    return;
  }

  if (stampId === 'planet-moon') {
    // Slowly spinning 3D realistic cratered Moon with lunar maria & terminator shadow
    const R = 22.5;
    const spin = phase * tau;
    ctx.save();

    // Soft silver-blue moonlight halo
    const aura = ctx.createRadialGradient(0, 0, R * 0.8, 0, 0, 32);
    aura.addColorStop(0, 'rgba(226, 232, 240, 0.34)');
    aura.addColorStop(0.65, 'rgba(148, 163, 184, 0.12)');
    aura.addColorStop(1, 'rgba(148, 163, 184, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, tau);
    ctx.fill();

    // Base 3D moon sphere
    const baseGrad = ctx.createRadialGradient(-7, -7, 3, 0, 0, R);
    baseGrad.addColorStop(0, '#f8fafc');
    baseGrad.addColorStop(0.55, '#cbd5e1');
    baseGrad.addColorStop(0.88, '#94a3b8');
    baseGrad.addColorStop(1, '#475569');
    ctx.fillStyle = baseGrad;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, tau);
    ctx.fill();

    // Clipped rotating lunar maria (dark seas) & 3D shaded craters
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R - 0.3, 0, tau);
    ctx.clip();

    const maria = [
      {lon0: 0.4, lat: -0.25, rx: 8.5, ry: 6.2},
      {lon0: 1.7, lat: 0.18, rx: 7.2, ry: 5.4},
      {lon0: 3.1, lat: -0.1, rx: 9.2, ry: 6.8},
      {lon0: 4.6, lat: 0.32, rx: 6.8, ry: 5.0},
    ];
    for (const m of maria) {
      const lon = m.lon0 + spin;
      const depth = Math.cos(lon);
      if (depth <= 0.02) continue;
      const cx = Math.sin(lon) * Math.cos(m.lat) * R;
      const cy = Math.sin(m.lat) * R;
      ctx.save();
      ctx.globalAlpha = 0.28 * Math.pow(depth, 0.7);
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(1, m.rx * depth), m.ry, 0.2, 0, tau);
      ctx.fill();
      ctx.restore();
    }

    const craters = [
      {lon0: 0.0, lat: 0.14, r: 4.6},
      {lon0: 0.95, lat: -0.44, r: 3.4},
      {lon0: 1.55, lat: 0.45, r: 3.8},
      {lon0: 2.35, lat: -0.18, r: 5.0},
      {lon0: 3.45, lat: 0.26, r: 3.5},
      {lon0: 4.2, lat: -0.36, r: 4.2},
      {lon0: 5.15, lat: 0.06, r: 3.6},
      {lon0: 5.75, lat: -0.22, r: 2.6},
    ];
    for (const c of craters) {
      const lon = c.lon0 + spin;
      const depth = Math.cos(lon);
      if (depth <= 0.06) continue;
      const vis = Math.pow(depth, 0.75);
      const cx = Math.sin(lon) * Math.cos(c.lat) * R;
      const cy = Math.sin(c.lat) * R;
      const rx = Math.max(0.7, c.r * depth);

      // Shaded crater bowl
      ctx.save();
      ctx.globalAlpha = 0.48 * vis;
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, c.r, 0, 0, tau);
      ctx.fill();

      // Sunlit lower-right crater rim & shadowed upper-left inner edge
      ctx.globalAlpha = 0.65 * vis;
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(cx + 0.5 * depth, cy + 0.5, rx * 0.92, c.r * 0.92, 0, -0.2, Math.PI * 0.85);
      ctx.stroke();

      ctx.globalAlpha = 0.52 * vis;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(cx - 0.4 * depth, cy - 0.4, rx * 0.88, c.r * 0.88, 0, Math.PI * 0.9, Math.PI * 1.9);
      ctx.stroke();
      ctx.restore();
    }

    // 3D lunar terminator shadow on right edge
    const term = ctx.createRadialGradient(-8, -6, R * 0.42, 2, 2, R * 1.06);
    term.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
    term.addColorStop(0.62, 'rgba(15, 23, 42, 0)');
    term.addColorStop(1, 'rgba(15, 23, 42, 0.58)');
    ctx.fillStyle = term;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, tau);
    ctx.fill();

    ctx.restore();
    ctx.restore();
    return;
  }

  if (stampId === 'planet-saturn') {
    // Slowly spinning 3D Saturn with tilted translucent multi-band icy ring & Cassini division
    const rx = 16.5;
    const ry = 14.8; // Saturn is naturally slightly oblate!
    const spin = phase * tau;
    const tilt = -0.36;

    const drawRingHalf = (isFront) => {
      const aStart = isFront ? 0 : Math.PI;
      const aEnd = isFront ? Math.PI : tau;
      const bands = [
        {rX: 32.5, rY: 10.6, w: 3.1, col: 'rgba(217, 185, 130, 0.62)'},
        {rX: 29.2, rY: 9.5, w: 1.0, col: 'rgba(65, 48, 30, 0.55)'}, // Cassini division!
        {rX: 25.8, rY: 8.4, w: 4.2, col: 'rgba(253, 236, 188, 0.82)'},
        {rX: 21.4, rY: 7.0, w: 2.3, col: 'rgba(202, 165, 112, 0.44)'},
      ];
      for (const b of bands) {
        ctx.strokeStyle = b.col;
        ctx.lineWidth = b.w;
        ctx.beginPath();
        ctx.ellipse(0, 0, b.rX, b.rY, 0, aStart, aEnd);
        ctx.stroke();
      }
    };

    ctx.save();
    ctx.rotate(tilt);

    // 1) Back half of Saturn's tilted rings (behind the planet!)
    drawRingHalf(false);

    // Subtle planet shadow cast onto the back-right portion of the ring
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.36)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 8.5, 0, Math.PI * 1.56, Math.PI * 1.88);
    ctx.stroke();

    // 2) 3D Saturn banded gas giant sphere
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, tau);
    ctx.clip();

    const bodyG = ctx.createLinearGradient(0, -ry, 0, ry);
    bodyG.addColorStop(0, '#a16207');
    bodyG.addColorStop(0.18, '#eab308');
    bodyG.addColorStop(0.36, '#fef08a');
    bodyG.addColorStop(0.52, '#f59e0b');
    bodyG.addColorStop(0.68, '#fde68a');
    bodyG.addColorStop(0.84, '#ca8a04');
    bodyG.addColorStop(1, '#713f12');
    ctx.fillStyle = bodyG;
    ctx.fillRect(-rx, -ry, rx * 2, ry * 2);

    // Subtle rotating atmospheric storm ovals & cloud streaks moving across Saturn's bands
    const storms = [
      {lon0: 0.3, y: -3.2, w: 6.2, h: 1.9, col: 'rgba(255, 251, 235, 0.56)'},
      {lon0: 2.1, y: 2.6, w: 5.5, h: 2.1, col: 'rgba(180, 83, 9, 0.42)'},
      {lon0: 3.8, y: -5.8, w: 4.8, h: 1.6, col: 'rgba(254, 249, 195, 0.48)'},
      {lon0: 5.2, y: 5.2, w: 5.2, h: 1.7, col: 'rgba(161, 98, 7, 0.42)'},
    ];
    for (const st of storms) {
      const lon = st.lon0 + spin;
      const depth = Math.cos(lon);
      if (depth <= 0.04) continue;
      const sx = Math.sin(lon) * rx * 0.92;
      ctx.save();
      ctx.globalAlpha = Math.pow(depth, 0.7);
      ctx.fillStyle = st.col;
      ctx.beginPath();
      ctx.ellipse(sx, st.y, Math.max(0.8, st.w * depth), st.h, 0, 0, tau);
      ctx.fill();
      ctx.restore();
    }

    // 3D spherical terminator shading
    const shade = ctx.createRadialGradient(-5.5, -5, 2, 1.5, 1.5, rx * 1.12);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    shade.addColorStop(0.58, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(1, 'rgba(28, 16, 4, 0.56)');
    ctx.fillStyle = shade;
    ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
    ctx.restore();

    // 3) Front half of Saturn's rings sweeping cleanly in front of the planet!
    drawRingHalf(true);

    // Subtle orbiting icy sparkle glinting along the front ring
    const glintLon = spin;
    if (Math.sin(glintLon) > 0.08) {
      const gx = Math.cos(glintLon) * 26.2;
      const gy = Math.sin(glintLon) * 8.5;
      ctx.save();
      ctx.globalAlpha = Math.sin(glintLon) * 0.85;
      drawGlowDot(ctx, gx, gy, 2.0, '#fef9c3', '#ffffff');
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  if (stampId === 'planet-earth') {
    // Slowly spinning 3D Earth with ocean, rotating green continents, polar ice & drifting white clouds
    const R = 22;
    const spin = phase * tau;
    ctx.save();

    // Atmospheric pale cyan rim glow
    const atmo = ctx.createRadialGradient(0, 0, R * 0.8, 0, 0, 30);
    atmo.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
    atmo.addColorStop(0.65, 'rgba(14, 165, 233, 0.16)');
    atmo.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = atmo;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, tau);
    ctx.fill();

    // Deep blue ocean sphere
    const oceanG = ctx.createRadialGradient(-7, -7, 2, 0, 0, R);
    oceanG.addColorStop(0, '#38bdf8');
    oceanG.addColorStop(0.55, '#0284c7');
    oceanG.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = oceanG;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, tau);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R - 0.3, 0, tau);
    ctx.clip();

    // Rotating 3D foreshortened continents (emerald & warm savanna tones)
    const lands = [
      {lon0: 0.2, lat: -0.25, rx: 8.8, ry: 7.4, col: '#22c55e'},
      {lon0: 0.65, lat: 0.28, rx: 6.4, ry: 6.2, col: '#16a34a'},
      {lon0: 2.1, lat: -0.18, rx: 10.5, ry: 6.8, col: '#22c55e'},
      {lon0: 2.55, lat: 0.12, rx: 5.5, ry: 4.5, col: '#ca8a04'},
      {lon0: 4.2, lat: -0.3, rx: 7.8, ry: 5.8, col: '#16a34a'},
      {lon0: 4.9, lat: 0.35, rx: 5.8, ry: 4.4, col: '#22c55e'},
    ];
    for (const l of lands) {
      const lon = l.lon0 + spin;
      const depth = Math.cos(lon);
      if (depth <= 0.02) continue;
      const cx = Math.sin(lon) * Math.cos(l.lat) * R;
      const cy = Math.sin(l.lat) * R;
      ctx.save();
      ctx.globalAlpha = 0.92 * Math.pow(depth, 0.55);
      ctx.fillStyle = l.col;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(1, l.rx * depth), l.ry, 0.25, 0, tau);
      ctx.fill();
      ctx.restore();
    }

    // Polar ice caps
    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    ctx.beginPath();
    ctx.ellipse(0, -R + 1.5, 11, 3.8, 0, 0, tau);
    ctx.ellipse(0, R - 1.5, 9.5, 3.4, 0, 0, tau);
    ctx.fill();

    // Gently drifting translucent white cloud wisps (rotate slightly differently for depth!)
    const clouds = [
      {lon0: 0.8, lat: -0.42, rx: 9.5, ry: 2.6},
      {lon0: 2.4, lat: 0.08, rx: 11.0, ry: 2.8},
      {lon0: 4.1, lat: 0.42, rx: 8.5, ry: 2.4},
      {lon0: 5.4, lat: -0.14, rx: 10.0, ry: 2.6},
    ];
    for (const cl of clouds) {
      const lon = cl.lon0 + spin;
      const depth = Math.cos(lon);
      if (depth <= 0.04) continue;
      const cx = Math.sin(lon) * Math.cos(cl.lat) * R;
      const cy = Math.sin(cl.lat) * R;
      ctx.save();
      ctx.globalAlpha = 0.62 * Math.pow(depth, 0.7);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(1, cl.rx * depth), cl.ry, -0.1, 0, tau);
      ctx.fill();
      ctx.restore();
    }

    // 3D planetary terminator shadow & subtle sunlit ocean sheen
    const shade = ctx.createRadialGradient(-7, -6, R * 0.38, 2, 2, R * 1.08);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    shade.addColorStop(0.58, 'rgba(15, 23, 42, 0)');
    shade.addColorStop(1, 'rgba(15, 23, 42, 0.56)');
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, tau);
    ctx.fill();

    ctx.restore();
    ctx.restore();
    return;
  }

  // 'fireflies': Glowing core with orbiting luminous firefly orbs
  ctx.save();
  ctx.shadowColor = mainCss;
  ctx.shadowBlur = 9;

  ctx.fillStyle = glowCss;
  ctx.beginPath();
  ctx.arc(0, 0, 8 + pulse * 3, 0, tau);
  ctx.fill();
  drawGlowDot(ctx, 0, 0, 5.2, mainCss, '#ffffff');

  const orbs = 4;
  for (let i = 0; i < orbs; i++) {
    const a = angle + (i / orbs) * tau;
    const rx = 21;
    const ry = i % 2 === 0 ? 11 : 19;
    const ox = Math.cos(a) * rx;
    const oy = Math.sin(a) * ry;
    const orbR = 3.2 + 1.4 * Math.sin(angle * 2 + i);
    drawGlowDot(ctx, ox, oy, orbR, i % 2 === 0 ? brightCss : '#ffd600', '#ffffff');
  }
  ctx.restore();
}

// Adaptive 3-Tier Rendering Engine:
//   Tier 1 (SD Lazy Atlas): 96x96px/frame (1440x1152) for small/normal stamps & dense trails
//   Tier 2 (HD Lazy Atlas): 224x224px/frame (3360x2688) for medium-large stamps & giant trails
//   Tier 3 (Direct Native Vector): Infinite resolution for giant/zoomed stamps (>= 205px on screen),
//     guarded by a strict per-frame vector budget so 60fps stays locked even under heavy scenes.
const MAX_SD_CACHE_ENTRIES = 32;
const MAX_HD_CACHE_ENTRIES = 8;
const STAMP_SD_MAX_EFFECTIVE_PX = 112;
const STAMP_DIRECT_VECTOR_MIN_PX = 205;
const MAX_DIRECT_VECTOR_PER_TICK = 14;
const MAX_HD_BAKES_PER_TICK = 6;

const sdAtlasCache = new Map();
const hdAtlasCache = new Map();

// Per-RAF-tick performance budget state (auto-resets every ~11ms frame boundary)
let perfBudgetTickMs = 0;
let directVectorUsedThisTick = 0;
let hdBakesUsedThisTick = 0;

function refreshFrameBudget() {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - perfBudgetTickMs >= 11) {
    perfBudgetTickMs = now;
    directVectorUsedThisTick = 0;
    hdBakesUsedThisTick = 0;
  }
}

function releaseAtlasCanvas(entry) {
  if (entry && entry.canvas) {
    entry.canvas.width = 1;
    entry.canvas.height = 1;
  }
}

/**
 * Deterministic 32-bit hash for per-stamp random direction & phase variation.
 */
function hashStampPoint(seed, qx, qy) {
  let h = (seed | 0) ^ Math.imul(qx | 0, 374761393) ^ Math.imul(qy | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Retrieves or allocates a lazy-filled 2D sprite atlas entry for (stampId, resolvedColor, tier).
 * Individual animation frames are baked on-demand on first sight — eliminating startup hitches
 * while achieving pure GPU drawImage blits once warmed.
 */
function getLazyStampAtlas(id, resolvedColor, isHd) {
  const cache = isHd ? hdAtlasCache : sdAtlasCache;
  const maxEntries = isHd ? MAX_HD_CACHE_ENTRIES : MAX_SD_CACHE_ENTRIES;
  const frameSize = isHd ? STAMP_HD_FRAME_SIZE : STAMP_FRAME_SIZE;
  const key = `${id}:${resolvedColor}`;

  const existing = cache.get(key);
  if (existing) {
    cache.delete(key);
    cache.set(key, existing);
    return existing;
  }

  const cols = STAMP_ATLAS_COLS;
  const rows = Math.ceil(STAMP_FRAME_COUNT / cols);
  const canvas = document.createElement('canvas');
  canvas.width = cols * frameSize;
  canvas.height = rows * frameSize;
  const ctx = canvas.getContext('2d');

  const entry = {
    id,
    resolvedColor,
    frameSize,
    isHd,
    canvas,
    ctx,
    rendered: new Uint8Array(STAMP_FRAME_COUNT),
  };

  cache.set(key, entry);
  if (cache.size > maxEntries) {
    const oldestKey = cache.keys().next().value;
    const evicted = cache.get(oldestKey);
    cache.delete(oldestKey);
    releaseAtlasCanvas(evicted);
  }
  return entry;
}

/**
 * Ensures frame `fi` is rendered into `atlas`. Respects per-tick bake budget for HD atlases.
 * Returns true if the frame is ready to blit, false if deferred to keep 60fps smooth.
 */
function ensureAtlasFrame(atlas, fi, respectHdBudget = true) {
  if (atlas.rendered[fi]) return true;
  if (atlas.isHd && respectHdBudget) {
    if (hdBakesUsedThisTick >= MAX_HD_BAKES_PER_TICK) {
      return false;
    }
    hdBakesUsedThisTick++;
  }
  const col = fi % STAMP_ATLAS_COLS;
  const row = Math.floor(fi / STAMP_ATLAS_COLS);
  const fs = atlas.frameSize;
  const ctx = atlas.ctx;
  const scale = fs / 72;

  ctx.save();
  ctx.translate(col * fs + fs / 2, row * fs + fs / 2);
  ctx.scale(scale, scale);
  renderStampFrame(ctx, atlas.id, atlas.resolvedColor, fi / STAMP_FRAME_COUNT);
  ctx.restore();

  atlas.rendered[fi] = 1;
  return true;
}

/**
 * Draws a single stamp frame using the optimal quality/performance tier:
 *   - Giant / zoomed stamps (>= 205 physical px) -> crisp native vector (within per-frame budget)
 *   - Large stamps (> 112 physical px) or vector overflow -> 224x224 HD sprite atlas
 *   - Normal / small stamps (<= 112 physical px) -> 96x96 SD sprite atlas
 */
function drawAdaptiveStampFrame(
  ctx,
  {id, resolvedColor, fi, cx, cy, dSize, rot = 0, effectivePx, allowDirectVector = true},
) {
  const half = dSize / 2;

  // Tier 3: Native infinite-resolution vector for big stickers (220px-400px or zoomed)
  if (
    allowDirectVector &&
    effectivePx >= STAMP_DIRECT_VECTOR_MIN_PX &&
    directVectorUsedThisTick < MAX_DIRECT_VECTOR_PER_TICK
  ) {
    directVectorUsedThisTick++;
    ctx.save();
    ctx.translate(cx, cy);
    if (rot) ctx.rotate(rot);
    const scale = dSize / 72;
    ctx.scale(scale, scale);
    renderStampFrame(ctx, id, resolvedColor, fi / STAMP_FRAME_COUNT);
    ctx.restore();
    return;
  }

  // Tier 2: High-res 224x224 lazy atlas for medium-large stamps & multi-stamp giant trails
  let atlas = null;
  if (effectivePx > STAMP_SD_MAX_EFFECTIVE_PX) {
    const hd = getLazyStampAtlas(id, resolvedColor, true);
    if (ensureAtlasFrame(hd, fi, true)) {
      atlas = hd;
    }
  }

  // Tier 1: Fast 96x96 lazy SD atlas for small/medium stamps or brief 1-tick HD warm-up fallback
  if (!atlas) {
    const sd = getLazyStampAtlas(id, resolvedColor, false);
    ensureAtlasFrame(sd, fi, false);
    atlas = sd;
  }

  const fs = atlas.frameSize;
  const sx = (fi % STAMP_ATLAS_COLS) * fs;
  const sy = Math.floor(fi / STAMP_ATLAS_COLS) * fs;

  if (rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.drawImage(atlas.canvas, sx, sy, fs, fs, -half, -half, dSize, dSize);
    ctx.restore();
  } else {
    ctx.drawImage(atlas.canvas, sx, sy, fs, fs, cx - half, cy - half, dSize, dSize);
  }
}

/**
 * Returns a fully populated SD sprite atlas canvas for (stampId, userColor) if requested directly.
 */
export function getStampSpriteSheet(stampId, userColor) {
  const id = normalizeStampId(stampId);
  const resolvedColor = resolveStampColor(id, userColor);
  const sd = getLazyStampAtlas(id, resolvedColor, false);
  for (let f = 0; f < STAMP_FRAME_COUNT; f++) {
    ensureAtlasFrame(sd, f, false);
  }
  return sd.canvas;
}

// Cached 64x64 crisp soft white pinpoint-star glow sprite for 60fps starry-night rendering
let starPointSpriteCanvas = null;
function getStarPointSprite() {
  if (starPointSpriteCanvas) return starPointSpriteCanvas;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const sctx = c.getContext('2d');
  const g = sctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.22, 'rgba(255, 255, 255, 0.85)');
  g.addColorStop(0.5, 'rgba(224, 242, 254, 0.28)');
  g.addColorStop(1, 'rgba(224, 242, 254, 0)');
  sctx.fillStyle = g;
  sctx.fillRect(0, 0, 64, 64);
  starPointSpriteCanvas = c;
  return c;
}

/**
 * Samples a smooth Catmull-Rom branch spine with cumulative arc lengths `s`
 * from flat `[x0, y0, x1, y1, ...]` dragged trail points.
 */
function buildSmoothBranchSpine(points) {
  const raw = [];
  for (let i = 0; i < points.length; i += 2) {
    const x = points[i];
    const y = points[i + 1];
    if (
      raw.length === 0 ||
      Math.hypot(x - raw[raw.length - 1].x, y - raw[raw.length - 1].y) > 0.75
    ) {
      raw.push({x, y});
    }
  }
  if (raw.length < 2) return [];

  const out = [];
  let totalS = 0;
  const pushPt = (x, y) => {
    if (out.length > 0) {
      const prev = out[out.length - 1];
      const d = Math.hypot(x - prev.x, y - prev.y);
      if (d < 0.25) return;
      totalS += d;
    }
    out.push({x, y, s: totalS});
  };

  pushPt(raw[0].x, raw[0].y);
  const subs = 6;
  for (let i = 0; i < raw.length - 1; i++) {
    const p0 = raw[Math.max(0, i - 1)];
    const p1 = raw[i];
    const p2 = raw[i + 1];
    const p3 = raw[Math.min(raw.length - 1, i + 2)];
    for (let k = 1; k <= subs; k++) {
      const t = k / subs;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      pushPt(x, y);
    }
  }
  return out;
}

/**
 * Draws a realistic tapered woody tree branch along `spine` (thick bark at base -> slender growing twig at tip)
 * with bark shadow, warm wood grain core, and subtle sunlit upper-edge highlight.
 */
function drawOrganicWoodBranch(ctx, spine, totalLen, baseW, tipW, isPine) {
  if (!spine || spine.length < 2 || totalLen <= 0.5) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const outerBark = isPine ? '#361f10' : '#3d2412';
  const midWood = isPine ? '#683f22' : '#734828';
  const lightBark = isPine ? 'rgba(156, 108, 66, 0.48)' : 'rgba(176, 128, 82, 0.52)';

  // Pass 1: Tapered dark-bark body
  for (let i = 0; i < spine.length - 1; i++) {
    const a = spine[i];
    const b = spine[i + 1];
    const frac = (a.s + b.s) * 0.5 / totalLen;
    const w = baseW + (tipW - baseW) * Math.pow(frac, 0.85);
    ctx.strokeStyle = outerBark;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Pass 2: Warm inner bark & wood tone
  for (let i = 0; i < spine.length - 1; i++) {
    const a = spine[i];
    const b = spine[i + 1];
    const frac = (a.s + b.s) * 0.5 / totalLen;
    const w = (baseW + (tipW - baseW) * Math.pow(frac, 0.85)) * 0.66;
    if (w < 0.8) continue;
    ctx.strokeStyle = midWood;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Pass 3: Sunlit upper bark ridge highlight
  for (let i = 0; i < spine.length - 1; i++) {
    const a = spine[i];
    const b = spine[i + 1];
    const frac = (a.s + b.s) * 0.5 / totalLen;
    const w = (baseW + (tipW - baseW) * Math.pow(frac, 0.85)) * 0.24;
    if (w < 0.55) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 1;
    // Slight normal offset toward upper-left sunlight
    const nx = (-dy / d) * w * 0.85;
    const ny = (dx / d) * w * 0.85;
    ctx.strokeStyle = lightBark;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(a.x + nx, a.y + ny);
    ctx.lineTo(b.x + nx, b.y + ny);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Ultra-fast renderer for an entire animated stamp trail onto a Canvas2D context.
 * Uses GPU-accelerated drawImage calls from the cached 2D 180-frame sprite atlas.
 */
export function drawAnimatedStampTrail(
  ctx,
  {
    stampId,
    color,
    size,
    points,
    frameIndex = 0,
    previewCycle = false,
    seed = 1,
    originX = 0,
    originY = 0,
  },
) {
  if (!points || points.length < 2) return;
  refreshFrameBudget();

  const id = normalizeStampId(stampId);
  const meta = getAnimatedStampMeta(id);
  const resolvedColor = resolveStampColor(id, color);
  const drawSize = Math.max(16, Math.min(420, Number(size) || 56));
  const isStaticPaused = frameIndex < 0;
  const numSeed = Number.isFinite(Number(seed)) ? Math.floor(Number(seed)) : 1;
  const ox = Number.isFinite(Number(originX)) ? Number(originX) : 0;
  const oy = Number.isFinite(Number(originY)) ? Number(originY) : 0;

  // Measure physical pixel density on screen (includes DPR, stage zoom, and Konva transform scale!)
  let renderScale = 1;
  if (typeof ctx.getTransform === 'function') {
    const m = ctx.getTransform();
    renderScale = Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)) || 1;
  }
  const baseEffectivePx = drawSize * renderScale;
  const numPts = Math.floor(points.length / 2);
  // Keep direct vector reserved for focused low-count giant stamps; long trails use 224x224 HD atlas for 60fps
  const allowDirectVector = numPts <= 8;

  if (meta.starryField) {
    // Randomly placed tiny white pinpoint stars that occasionally increase their light softly!
    const starSprite = getStarPointSprite();
    const tau = Math.PI * 2;
    const tFrames = isStaticPaused ? 18 : Number(frameIndex) || 0;
    const starsPerStamp = drawSize >= 180 ? 10 : 6;
    const spreadR = drawSize * 0.62;
    const baseScale = Math.max(0.75, Math.min(2.1, drawSize / 56));

    ctx.save();
    for (let i = 0; i < points.length; i += 2) {
      const px = points[i];
      const py = points[i + 1];
      const qx = Math.round((px + ox) * 2);
      const qy = Math.round((py + oy) * 2);

      for (let k = 0; k < starsPerStamp; k++) {
        const h1 = hashStampPoint(numSeed ^ Math.imul(k + 1, 2654435761), qx, qy);
        const h2 = hashStampPoint(h1, qy + k * 31, qx - k * 17);
        const ang = ((h1 & 0xffff) / 65536) * tau;
        const rad = Math.sqrt(((h1 >>> 16) & 0xffff) / 65536) * spreadR;
        const sx = px + Math.cos(ang) * rad;
        const sy = py + Math.sin(ang) * rad;

        const baseDotR = (0.95 + ((h2 & 0xff) / 255) * 1.15) * baseScale;
        const phaseOff = ((h2 >>> 8) & 0xfff) / 4096;
        // Very slow, calm asynchronous twinkle cadence (~13s to ~33s per star) so blinks are rare and gentle
        const cycleFrames = STAMP_FRAME_COUNT * (4.5 + (((h2 >>> 20) & 0xf) / 15) * 6.5);
        const wave = 0.5 + 0.5 * Math.sin(((tFrames / cycleFrames) + phaseOff) * tau);
        const twinkle = Math.pow(wave, 16); // calm steady starlight most of the time, occasionally swells softly!

        const alpha = 0.54 + twinkle * 0.46;
        const glowSize = baseDotR * (3.6 + twinkle * 4.8);

        ctx.globalAlpha = alpha;
        ctx.drawImage(
          starSprite,
          sx - glowSize / 2,
          sy - glowSize / 2,
          glowSize,
          glowSize,
        );

        // Crisp pure-white pinpoint star core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sx, sy, baseDotR * (0.72 + twinkle * 0.38), 0, tau);
        ctx.fill();

        // Subtle delicate 4-point starlight cross-glint ONLY when the star occasionally brightens
        if (twinkle > 0.28) {
          const arm = baseDotR * (2.4 + twinkle * 3.0);
          ctx.globalAlpha = twinkle * 0.72;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(0.7, baseScale * 0.75);
          ctx.beginPath();
          ctx.moveTo(sx - arm, sy);
          ctx.lineTo(sx + arm, sy);
          ctx.moveTo(sx, sy - arm);
          ctx.lineTo(sx, sy + arm);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
    return;
  }

  if (id === 'lightning' && !isStaticPaused) {
    // Realistic intermittent storm rhythm: mostly calm/empty sky, then sudden blue-white double-strike!
    const cycleLen = previewCycle ? STAMP_FRAME_COUNT : 360;
    const stride = previewCycle ? 47 : 107;
    const baseCycle = ((Math.floor(frameIndex) % cycleLen) + cycleLen) % cycleLen;
    for (let i = 0, idx = 0; i < points.length; i += 2, idx++) {
      const slot = (baseCycle + idx * stride) % cycleLen;
      if (slot >= 24) continue; // Empty sky between strikes!
      drawAdaptiveStampFrame(ctx, {
        id,
        resolvedColor,
        fi: slot,
        cx: points[i],
        cy: points[i + 1],
        dSize: drawSize,
        effectivePx: baseEffectivePx,
        allowDirectVector,
      });
    }
    return;
  }

  const baseFrame = isStaticPaused
    ? 0
    : ((Math.floor(frameIndex) % STAMP_FRAME_COUNT) + STAMP_FRAME_COUNT) % STAMP_FRAME_COUNT;

  if (meta.randomBubbleDrift) {
    // Single blue bubble per stamp drifting in a deterministic random direction with gentle wobble & smooth fade-out
    const tau = Math.PI * 2;
    for (let i = 0, idx = 0; i < points.length; i += 2, idx++) {
      const x = points[i];
      const y = points[i + 1];
      const h = hashStampPoint(numSeed, Math.round((x + ox) * 2), Math.round((y + oy) * 2));
      const dir = ((h & 0xffff) / 65536) * tau;
      const phaseOff = ((h >>> 16) & 0xff) / 256;
      const scaleJitter = 0.78 + (((h >>> 24) & 0x3f) / 63) * 0.42;
      const driftMult = 0.55 + (((h >>> 30) & 0x3) / 3) * 0.55;

      const p = isStaticPaused ? 0.35 : ((baseFrame / STAMP_FRAME_COUNT) + phaseOff) % 1;
      const fadeIn = p < 0.14 ? p / 0.14 : 1;
      const fadeOut = p > 0.6 ? Math.pow(Math.max(0, (1 - p) / 0.4), 1.35) : 1;
      const alpha = fadeIn * fadeOut;
      if (alpha <= 0.01) continue;

      const travel = p * drawSize * driftMult;
      const wobble = Math.sin(p * Math.PI * 3 + phaseOff * tau) * (drawSize * 0.1);
      const bx = x + Math.cos(dir) * travel - Math.sin(dir) * wobble;
      const by = y + Math.sin(dir) * travel + Math.cos(dir) * wobble;

      const fi = isStaticPaused ? 0 : (baseFrame + Math.floor(phaseOff * STAMP_FRAME_COUNT)) % STAMP_FRAME_COUNT;
      const dSize = drawSize * scaleJitter;

      ctx.save();
      ctx.globalAlpha = alpha;
      drawAdaptiveStampFrame(ctx, {
        id,
        resolvedColor,
        fi,
        cx: bx,
        cy: by,
        dSize,
        effectivePx: dSize * renderScale,
        allowDirectVector,
      });
      ctx.restore();
    }
    return;
  }

  if (meta.followDirection || meta.randomRotation) {
    const hasDragDirection = meta.followDirection && points.length >= 4;

    if (hasDragDirection) {
      // Connected realistic woody tree branch along dragged path with animated leaves/spruce boughs sprouting organically!
      const isPine = id === 'leaf-pine';
      const spine = buildSmoothBranchSpine(points);
      const totalLen = spine.length > 0 ? spine[spine.length - 1].s : 0;

      if (spine.length >= 2 && totalLen > 2) {
        const baseW = Math.max(3.2, drawSize * (isPine ? 0.16 : 0.135));
        const tipW = Math.max(1.8, drawSize * 0.036);

        // Helper to sample position & tangent angle at arc-length `targetS` along the smooth spine
        const sampleSpineAt = (targetS) => {
          const clamped = Math.max(0, Math.min(totalLen, targetS));
          let lo = 0;
          let hi = spine.length - 1;
          while (lo < hi - 1) {
            const mid = (lo + hi) >> 1;
            if (spine[mid].s <= clamped) lo = mid;
            else hi = mid;
          }
          const a = spine[lo];
          const b = spine[hi];
          const span = Math.max(0.0001, b.s - a.s);
          const u = (clamped - a.s) / span;
          const x = a.x + (b.x - a.x) * u;
          const y = a.y + (b.y - a.y) * u;
          const ang = Math.atan2(b.y - a.y, b.x - a.x);
          return {x, y, ang, t: totalLen > 0 ? clamped / totalLen : 0};
        };

        // Branches render many leaves -> use HD/SD sprite atlas so whole trees stay 60fps even at huge sizes
        const blitLeaf = (cx, cy, rot, scaleMul, phaseOff) => {
          const fi = isStaticPaused ? 0 : (baseFrame + phaseOff) % STAMP_FRAME_COUNT;
          const dSize = drawSize * scaleMul;
          drawAdaptiveStampFrame(ctx, {
            id,
            resolvedColor,
            fi,
            cx,
            cy,
            dSize,
            rot,
            effectivePx: dSize * renderScale,
            allowDirectVector: false,
          });
        };

        if (isPine) {
          // Christmas Tree Branch:
          // 1) Back layer of fuller evergreen shoots fanning off both sides of the bough
          const spacing = Math.max(10, drawSize * 0.36);
          const count = Math.max(2, Math.floor(totalLen / spacing));
          for (let k = 0; k <= count; k++) {
            const frac = k / count;
            if (frac > 0.96) continue;
            const pt = sampleSpineAt(frac * totalLen);
            const h = hashStampPoint(numSeed ^ Math.imul(k + 3, 73856093), Math.round((pt.x + ox) * 2), Math.round((pt.y + oy) * 2));
            const taper = 1.06 - frac * 0.32;

            for (const side of [-1, 1]) {
              const jitter = (((h >>> (side > 0 ? 4 : 12)) & 0xff) / 255 - 0.5) * 0.22;
              const branchOutAng = pt.ang + side * (0.64 + jitter);
              const leafRot = branchOutAng + Math.PI / 2;
              const stemAttachDist = drawSize * taper * 0.22;
              const lx = pt.x + Math.cos(branchOutAng) * stemAttachDist;
              const ly = pt.y + Math.sin(branchOutAng) * stemAttachDist;
              const pOff = ((h >>> (side > 0 ? 20 : 24)) + k * 19) % STAMP_FRAME_COUNT;
              blitLeaf(lx, ly, leafRot, taper * 0.94, pOff);
            }
          }

          // 2) Realistic tapered woody spruce branch spine running cleanly down the center
          drawOrganicWoodBranch(ctx, spine, totalLen, baseW, tipW, true);

          // 3) Lush upper-center spruce shoots overlapping the branch slightly + glowing apex tip shoot
          const midCount = Math.max(1, Math.floor(totalLen / Math.max(14, drawSize * 0.54)));
          for (let k = 0; k < midCount; k++) {
            const frac = (k + 0.45) / midCount;
            if (frac > 0.92) continue;
            const pt = sampleSpineAt(frac * totalLen);
            const h = hashStampPoint(numSeed ^ Math.imul(k + 17, 19349663), Math.round((pt.x + ox) * 2), Math.round((pt.y + oy) * 2));
            const side = k % 2 === 0 ? 1 : -1;
            const jitter = (((h & 0xff) / 255) - 0.5) * 0.16;
            const shootAng = pt.ang + side * (0.28 + jitter);
            const taper = 0.92 - frac * 0.26;
            const lx = pt.x + Math.cos(shootAng) * (drawSize * taper * 0.18);
            const ly = pt.y + Math.sin(shootAng) * (drawSize * taper * 0.18);
            blitLeaf(lx, ly, shootAng + Math.PI / 2, taper * 0.82, (h >>> 16) % STAMP_FRAME_COUNT);
          }

          // Terminal pine shoot right at the branch tip
          const endPt = sampleSpineAt(totalLen);
          const endH = hashStampPoint(numSeed ^ 99173, Math.round((endPt.x + ox) * 2), Math.round((endPt.y + oy) * 2));
          blitLeaf(
            endPt.x + Math.cos(endPt.ang) * (drawSize * 0.16),
            endPt.y + Math.sin(endPt.ang) * (drawSize * 0.16),
            endPt.ang + Math.PI / 2,
            0.78,
            (endH >>> 16) % STAMP_FRAME_COUNT,
          );
        } else {
          // Deciduous Tree Branch (`leaf` & `leaf-heart`):
          // 1) Draw realistic tapered woody branch with natural bark highlight underneath
          drawOrganicWoodBranch(ctx, spine, totalLen, baseW, tipW, false);

          // 2) Sprout alternating botanical leaves directly from woody nodes along both sides of the branch
          const spacing = Math.max(11, drawSize * 0.38);
          const count = Math.max(2, Math.floor(totalLen / spacing));
          for (let k = 0; k < count; k++) {
            const frac = (k + 0.35) / (count + 0.35);
            const pt = sampleSpineAt(frac * totalLen);
            const h = hashStampPoint(numSeed ^ Math.imul(k + 5, 83492791), Math.round((pt.x + ox) * 2), Math.round((pt.y + oy) * 2));
            const side = k % 2 === 0 ? -1 : 1;
            const spreadJitter = (((h & 0xff) / 255) - 0.5) * 0.24;
            const scaleJitter = 0.92 + (((h >>> 8) & 0xff) / 255) * 0.18;
            const taper = (1.04 - frac * 0.26) * scaleJitter;

            // Natural outward-forward botanical attachment angle (~42°–58° off the branch)
            const leafOutAng = pt.ang + side * (0.76 + spreadJitter);
            const leafRot = leafOutAng + Math.PI / 2;

            // Tiny woody petiole node collar joining branch to leaf stem
            const branchWHere = baseW + (tipW - baseW) * frac;
            ctx.save();
            ctx.strokeStyle = '#5a361d';
            ctx.lineWidth = Math.max(1.5, branchWHere * 0.42);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(
              pt.x + Math.cos(leafOutAng) * (drawSize * taper * 0.14),
              pt.y + Math.sin(leafOutAng) * (drawSize * taper * 0.14),
            );
            ctx.stroke();
            ctx.restore();

            // Place leaf so its stem (at +y in canonical space) connects right onto the branch node!
            const attachDist = drawSize * taper * 0.31;
            const lx = pt.x + Math.cos(leafOutAng) * attachDist;
            const ly = pt.y + Math.sin(leafOutAng) * attachDist;
            blitLeaf(lx, ly, leafRot, taper, (h >>> 16) % STAMP_FRAME_COUNT);
          }

          // 3) Graceful terminal growing tip leaf at the very end of the branch
          const endPt = sampleSpineAt(totalLen);
          const endH = hashStampPoint(numSeed ^ 524287, Math.round((endPt.x + ox) * 2), Math.round((endPt.y + oy) * 2));
          blitLeaf(
            endPt.x + Math.cos(endPt.ang) * (drawSize * 0.23),
            endPt.y + Math.sin(endPt.ang) * (drawSize * 0.23),
            endPt.ang + Math.PI / 2,
            0.82,
            (endH >>> 16) % STAMP_FRAME_COUNT,
          );
        }
        return;
      }
    }

    // Single click / stamp without dragging: place random-direction leaf with NO branch!
    for (let i = 0, idx = 0; i < points.length; i += 2, idx++) {
      const x = points[i];
      const y = points[i + 1];
      const h = hashStampPoint(numSeed, Math.round((x + ox) * 2), Math.round((y + oy) * 2));
      const rot = ((h & 0xffff) / 65536) * Math.PI * 2;
      const scaleJitter = 0.9 + (((h >>> 16) & 0xff) / 255) * 0.2;
      const phaseOffset = (h >>> 24) % STAMP_FRAME_COUNT;
      const fi = isStaticPaused ? 0 : (baseFrame + phaseOffset) % STAMP_FRAME_COUNT;
      const dSize = drawSize * scaleJitter;

      drawAdaptiveStampFrame(ctx, {
        id,
        resolvedColor,
        fi,
        cx: x,
        cy: y,
        dSize,
        rot,
        effectivePx: dSize * renderScale,
        allowDirectVector,
      });
    }
    return;
  }

  for (let i = 0, idx = 0; i < points.length; i += 2, idx++) {
    const fi = isStaticPaused ? 0 : (baseFrame + idx * 17) % STAMP_FRAME_COUNT;
    drawAdaptiveStampFrame(ctx, {
      id,
      resolvedColor,
      fi,
      cx: points[i],
      cy: points[i + 1],
      dSize: drawSize,
      effectivePx: baseEffectivePx,
      allowDirectVector,
    });
  }
}

/**
 * Lightweight single-RAF preview loop for the right-hand Animated Shapes Library cards.
 * Draws visible cards directly at continuous 60fps with zero atlas-baking delay on panel open.
 */
export class StampLibraryPreviewLoop {
  constructor(getColorFn, canvasMap) {
    this.getColor = getColorFn;
    this.canvasMap = canvasMap; // Map<stampId, HTMLCanvasElement>
    this.rafId = null;
    this.isOpen = false;
    this.startTime = performance.now();
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.pauseRaf();
        } else if (this.isOpen) {
          this.start();
        }
      });
    }
  }

  pauseRaf() {
    if (this.rafId != null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  start() {
    this.isOpen = true;
    this.renderAll(performance.now(), true);
    if (this.reducedMotion || document.hidden) return;
    if (this.rafId != null) return;
    const tick = (now) => {
      if (!this.isOpen || document.hidden) {
        this.rafId = null;
        return;
      }
      this.renderAll(now, false);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.isOpen = false;
    this.pauseRaf();
  }

  refreshNow() {
    if (!this.isOpen) return;
    this.renderAll(performance.now(), true);
  }

  renderAll(now, force) {
    const elapsedSec = (now - this.startTime) / 1000;
    const cycleSec = STAMP_FRAME_COUNT / STAMP_FPS; // 3.0s slow, silky-smooth loop

    const userColor = this.getColor();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const viewH = typeof window !== 'undefined' ? window.innerHeight || 900 : 900;
    const cssW = 62;
    const cssH = 62;
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    const scale = (cssW - 4) / 72;

    for (const [stampId, canvas] of this.canvasMap.entries()) {
      if (!force && typeof canvas.getBoundingClientRect === 'function') {
        const rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.bottom < -48 || rect.top > viewH + 48) {
          continue;
        }
      }

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const id = normalizeStampId(stampId);
      const meta = getAnimatedStampMeta(id);
      const stampSpeed = meta.speedMul || 1;
      const stampPhase = this.reducedMotion
        ? 10 / STAMP_FRAME_COUNT
        : (((elapsedSec * stampSpeed) / cycleSec) % 1 + 1) % 1;
      const resolvedColor = resolveStampColor(id, userColor);
      ctx.save();
      ctx.translate(cssW / 2, cssH / 2);
      ctx.scale(scale, scale);
      renderStampFrame(ctx, id, resolvedColor, stampPhase, true);
      ctx.restore();
    }
  }
}
