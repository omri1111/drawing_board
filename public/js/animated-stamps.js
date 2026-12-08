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
export const STAMP_FRAME_SIZE = 84;
export const STAMP_FPS = 60;

export const ANIMATED_STAMPS = [
  // Elements & Living Nature
  {id: 'fire', label: 'Живой огонь', defaultColor: '#ff5500', fixedPalette: true},
  {id: 'lava', label: 'Раскалённая лава', defaultColor: '#ff3b00', fixedPalette: true},
  {id: 'water', label: 'Волны воды', defaultColor: '#00b4ff', fixedPalette: true},
  {id: 'grass', label: 'Колышущаяся трава', defaultColor: '#00c853', fixedPalette: true},
  {id: 'leaf', label: 'Живой листок', defaultColor: '#22c55e', randomRotation: true},
  {id: 'leaf-heart', label: 'Листок-сердечко', defaultColor: '#16a34a', randomRotation: true},
  {id: 'rain', label: 'Падающие капли дождя', defaultColor: '#38bdf8', fixedPalette: true},
  {id: 'snow', label: 'Падающие снежинки', defaultColor: '#bae6fd', fixedPalette: true},
  {id: 'bubbles', label: 'Летящие пузырьки', defaultColor: '#38bdf8', fixedPalette: true},
  {id: 'lightning', label: 'Гроза и молния', defaultColor: '#dbeafe', fixedPalette: true},

  // Christmas Tree Animated Decorations
  {id: 'ornament-ball', label: 'Ёлочный шар', defaultColor: '#ef4444'},
  {id: 'ornament-ball-rainbow', label: 'Радужный ёлочный шар', defaultColor: '#ff0099', fixedPalette: true},
  {id: 'ornament-lights', label: 'Мигающие огоньки', defaultColor: '#ffd600', fixedPalette: true},
  {id: 'ornament-bell', label: 'Звенящий колокольчик', defaultColor: '#fbbf24', fixedPalette: true},
  {id: 'ornament-star', label: 'Рождественская звезда', defaultColor: '#ffd600', fixedPalette: true},
  {id: 'ornament-candy', label: 'Леденец-трость', defaultColor: '#ff2d55', fixedPalette: true},
  {id: 'ornament-gift', label: 'Праздничный подарок', defaultColor: '#e11d48'},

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

  // Different Animated Stars
  {id: 'star-classic', label: 'Мерцающая звёздочка', defaultColor: '#ffd600'},
  {id: 'starburst', label: 'Крутящаяся звезда', defaultColor: '#00d4ff'},
  {id: 'shooting-star', label: 'Падающая комета', defaultColor: '#ffaa00'},
  {id: 'spark', label: 'Волшебная искорка', defaultColor: '#ffe066'},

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
function renderStampFrame(ctx, stampId, colorHex, phase) {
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
    // Half-transparent, softly blending flickering flames
    const sway1 = Math.sin(angle) * 4.8;
    const sway2 = Math.cos(angle * 2) * 3.4;
    const stretch = 1 + Math.sin(angle * 2) * 0.11;

    ctx.save();
    ctx.translate(0, 6);

    // Soft translucent ember glow wash (feathered to 0 at edges so stamps merge smoothly)
    const glow = ctx.createRadialGradient(0, 6, 2, 0, 4, 28);
    glow.addColorStop(0, 'rgba(255, 111, 0, 0.34)');
    glow.addColorStop(0.55, 'rgba(255, 61, 0, 0.16)');
    glow.addColorStop(1, 'rgba(255, 61, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 4, 28, 0, tau);
    ctx.fill();

    // Outer half-transparent red-orange flickering tongue (feathered at bottom & tip)
    const outerGrad = ctx.createLinearGradient(0, 20, 0, -30 * stretch);
    outerGrad.addColorStop(0, 'rgba(255, 61, 0, 0.06)');
    outerGrad.addColorStop(0.28, 'rgba(255, 61, 0, 0.56)');
    outerGrad.addColorStop(0.7, 'rgba(255, 111, 0, 0.44)');
    outerGrad.addColorStop(1, 'rgba(255, 171, 0, 0.06)');
    ctx.shadowColor = 'rgba(255, 61, 0, 0.5)';
    ctx.shadowBlur = 9;
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.moveTo(0, 19);
    ctx.bezierCurveTo(-19, 17, -21, -2, -9 + sway2 * 0.45, -13);
    ctx.quadraticCurveTo(-5 + sway1 * 0.5, -24 * stretch, sway1, -30 * stretch);
    ctx.quadraticCurveTo(9 + sway1 * 0.4, -20, 11 + sway2 * 0.35, -10);
    ctx.bezierCurveTo(21, -1, 19, 17, 0, 19);
    ctx.closePath();
    ctx.fill();

    // Mid translucent amber-gold flame
    const midGrad = ctx.createLinearGradient(0, 17, 0, -23 * stretch);
    midGrad.addColorStop(0, 'rgba(255, 145, 0, 0.1)');
    midGrad.addColorStop(0.32, 'rgba(255, 152, 0, 0.58)');
    midGrad.addColorStop(0.75, 'rgba(255, 214, 0, 0.46)');
    midGrad.addColorStop(1, 'rgba(255, 234, 0, 0.06)');
    ctx.shadowColor = 'rgba(255, 145, 0, 0.45)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = midGrad;
    ctx.beginPath();
    ctx.moveTo(0, 17);
    ctx.bezierCurveTo(-13, 15, -14, 1, -5 - sway2 * 0.3, -8);
    ctx.quadraticCurveTo(-2 + sway1 * 0.4, -19 * stretch, sway1 * 0.72, -23 * stretch);
    ctx.quadraticCurveTo(7 + sway2 * 0.3, -12, 9, -4);
    ctx.bezierCurveTo(14, 4, 12, 15, 0, 17);
    ctx.closePath();
    ctx.fill();

    // Translucent luminous warm-white inner flame core
    const coreGrad = ctx.createLinearGradient(0, 14, 0, -12);
    coreGrad.addColorStop(0, 'rgba(255, 245, 157, 0.18)');
    coreGrad.addColorStop(0.45, 'rgba(255, 249, 196, 0.68)');
    coreGrad.addColorStop(1, 'rgba(255, 255, 255, 0.12)');
    ctx.shadowBlur = 0;
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.bezierCurveTo(-7, 13, -7, 3, sway2 * 0.32, -12);
    ctx.bezierCurveTo(7, 3, 7, 13, 0, 14);
    ctx.closePath();
    ctx.fill();

    // Soft rising translucent embers
    for (let i = 0; i < 2; i++) {
      const p = (phase + i * 0.5) % 1;
      const sx = (i === 0 ? -9 : 10) + Math.sin(angle + i * 2) * 3.5;
      const sy = 4 - p * 34;
      const alpha = Math.sin(p * Math.PI) * 0.65;
      ctx.globalAlpha = alpha;
      drawGlowDot(ctx, sx, sy, 2.1 * alpha + 0.6, '#ffd600', '#ffffff');
    }
    ctx.restore();
    return;
  }

  if (stampId === 'lava') {
    // Half-transparent, edge-feathered flowing molten lava that blends seamlessly over backgrounds
    ctx.save();
    const wobble = Math.sin(angle) * 2.2;

    // Soft translucent radial magma glow (fades smoothly to 0 at edges — zero hard rim!)
    const grad = ctx.createRadialGradient(-2, -1, 2, 0, 1, 31);
    grad.addColorStop(0, 'rgba(255, 214, 0, 0.44)');
    grad.addColorStop(0.38, 'rgba(255, 109, 0, 0.46)');
    grad.addColorStop(0.72, 'rgba(213, 0, 0, 0.28)');
    grad.addColorStop(1, 'rgba(183, 28, 28, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 1, 30 + wobble * 0.5, 24 - wobble * 0.4, Math.sin(angle) * 0.06, 0, tau);
    ctx.fill();

    // Two edge-feathered undulating molten gold-orange veins so adjacent stamps merge into a lava river
    const veins = [
      {y: -5, amp: 3.4, shift: 0, width: 4.2, midCol: 'rgba(255, 234, 0, 0.56)'},
      {y: 7, amp: 3.0, shift: 2.3, width: 3.6, midCol: 'rgba(255, 145, 0, 0.52)'},
    ];
    ctx.lineCap = 'round';
    for (const v of veins) {
      const vg = ctx.createLinearGradient(-28, 0, 28, 0);
      vg.addColorStop(0, 'rgba(255, 145, 0, 0)');
      vg.addColorStop(0.24, v.midCol);
      vg.addColorStop(0.76, v.midCol);
      vg.addColorStop(1, 'rgba(255, 145, 0, 0)');
      ctx.shadowColor = 'rgba(255, 171, 0, 0.45)';
      ctx.shadowBlur = 5;
      ctx.strokeStyle = vg;
      ctx.lineWidth = v.width;
      ctx.beginPath();
      for (let i = 0; i <= 16; i++) {
        const u = i / 16;
        const x = -28 + u * 56;
        const y = v.y + Math.sin(u * tau * 1.2 - angle + v.shift) * v.amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Two gentle translucent bubbling magma blisters
    const bubbles = [
      {x: -8, y: -2, offset: 0.0},
      {x: 9, y: 5, offset: 0.5},
    ];
    for (const b of bubbles) {
      const p = (phase + b.offset) % 1;
      if (p < 0.72) {
        const k = p / 0.72;
        const r = 2.0 + k * 4.8;
        ctx.save();
        ctx.globalAlpha = 0.58;
        ctx.shadowColor = '#ffab00';
        ctx.shadowBlur = 5;
        ctx.fillStyle = '#ff9100';
        ctx.beginPath();
        ctx.arc(b.x, b.y - k * 1.8, r, 0, tau);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 245, 157, 0.85)';
        ctx.beginPath();
        ctx.arc(b.x - r * 0.28, b.y - k * 1.8 - r * 0.28, r * 0.36, 0, tau);
        ctx.fill();
        ctx.restore();
      } else {
        const popK = (p - 0.72) / 0.28;
        ctx.save();
        ctx.globalAlpha = (1 - popK) * 0.62;
        ctx.strokeStyle = '#ffea00';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(b.x, b.y - 1.8, 6 + popK * 4.5, 0, tau);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
    return;
  }

  if (stampId === 'water') {
    // Subtle, semi-transparent, edge-feathered water currents & ripples that merge seamlessly on any blue background
    ctx.save();
    ctx.lineCap = 'round';

    // Very soft translucent water shimmer glow (zero visible edge)
    const shimmer = ctx.createRadialGradient(0, 0, 3, 0, 0, 31);
    shimmer.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
    shimmer.addColorStop(0.55, 'rgba(14, 165, 233, 0.12)');
    shimmer.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = shimmer;
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, tau);
    ctx.fill();

    const rows = [
      {y: -11, amp: 2.8, width: 4.8, hiWidth: 1.5, shift: 0.0, alpha: 0.34, hiAlpha: 0.46},
      {y: 0, amp: 3.3, width: 5.4, hiWidth: 1.8, shift: 1.9, alpha: 0.40, hiAlpha: 0.56},
      {y: 11, amp: 2.7, width: 4.6, hiWidth: 1.5, shift: 3.7, alpha: 0.32, hiAlpha: 0.44},
    ];

    for (const row of rows) {
      // Edge-feathered translucent aqua swell (fades smoothly to 0 at left & right ends!)
      const waveGrad = ctx.createLinearGradient(-30, 0, 30, 0);
      waveGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      waveGrad.addColorStop(0.24, `rgba(56, 189, 248, ${row.alpha})`);
      waveGrad.addColorStop(0.5, `rgba(125, 211, 252, ${row.alpha + 0.08})`);
      waveGrad.addColorStop(0.76, `rgba(56, 189, 248, ${row.alpha})`);
      waveGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

      ctx.shadowBlur = 0;
      ctx.strokeStyle = waveGrad;
      ctx.lineWidth = row.width;
      ctx.beginPath();
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const x = -30 + u * 60;
        const y = row.y + Math.sin(u * tau * 1.15 - angle + row.shift) * row.amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Delicate translucent white-cyan sunlit crest reflection
      const hiGrad = ctx.createLinearGradient(-26, 0, 26, 0);
      hiGrad.addColorStop(0, 'rgba(240, 249, 255, 0)');
      hiGrad.addColorStop(0.3, `rgba(224, 242, 254, ${row.hiAlpha})`);
      hiGrad.addColorStop(0.7, `rgba(255, 255, 255, ${row.hiAlpha})`);
      hiGrad.addColorStop(1, 'rgba(240, 249, 255, 0)');

      ctx.strokeStyle = hiGrad;
      ctx.lineWidth = row.hiWidth;
      ctx.beginPath();
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const x = -26 + u * 52;
        const y = row.y - 1.2 + Math.sin(u * tau * 1.15 - angle + row.shift) * row.amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Two gentle drifting sunlit water glints
    for (let i = 0; i < 2; i++) {
      const p = (phase + i * 0.5) % 1;
      const gx = -18 + p * 36;
      const gy = (i === 0 ? -5 : 6) + Math.sin(p * tau + i * 2) * 2.4;
      const a = Math.sin(p * Math.PI) * 0.62;
      ctx.globalAlpha = a;
      drawGlowDot(ctx, gx, gy, 1.8 * a + 0.5, '#e0f2fe', '#ffffff');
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
    // Heart-shaped botanical leaf (sweetheart/linden leaf) that sways gently in the breeze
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
    // Pivot gently near the top cleft stem
    ctx.translate(0, -14);
    ctx.rotate(sway);
    ctx.scale(flutter, 1);
    ctx.translate(0, 14);

    // Graceful curved stem emerging from the heart cleft
    ctx.strokeStyle = stemCss;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(2.5, -20, 6, -26);
    ctx.stroke();

    // Lush heart-shaped leaf blade (two rounded heart lobes at top, soft leaf tip at bottom)
    ctx.shadowColor = rgbCss(rgb[0], rgb[1], rgb[2], 0.46);
    ctx.shadowBlur = 7;

    const grad = ctx.createLinearGradient(-18, -18, 18, 22);
    grad.addColorStop(0, lightCss);
    grad.addColorStop(0.52, mainCss);
    grad.addColorStop(1, darkCss);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(tipBend, 24);
    ctx.bezierCurveTo(-18, 11, -27, -6, -15, -17);
    ctx.bezierCurveTo(-7, -23, -1, -16, 0, -11);
    ctx.bezierCurveTo(1, -16, 7, -23, 15, -17);
    ctx.bezierCurveTo(27, -6, 18, 11, tipBend, 24);
    ctx.closePath();
    ctx.fill();

    // Subtle sunlit left lobe highlight for 3D botanical depth
    ctx.shadowBlur = 0;
    ctx.fillStyle = rgbCss(lightRgb[0], lightRgb[1], lightRgb[2], 0.26);
    ctx.beginPath();
    ctx.moveTo(tipBend, 23);
    ctx.bezierCurveTo(-17, 10, -25, -6, -14, -16);
    ctx.bezierCurveTo(-7, -21, -1, -15, 0, -10);
    ctx.quadraticCurveTo(tipBend * 0.35, 6, tipBend, 23);
    ctx.closePath();
    ctx.fill();

    // Center vein & curved heart-following lateral veins
    ctx.strokeStyle = veinCss;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(tipBend * 0.35, 6, tipBend * 0.9, 20);
    ctx.stroke();

    ctx.lineWidth = 1.05;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.quadraticCurveTo(side * 10, -13, side * 14, -5);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(tipBend * 0.22, 0);
      ctx.quadraticCurveTo(side * 9, 0, side * 12, 6);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(tipBend * 0.45, 8);
      ctx.quadraticCurveTo(side * 6, 9, side * 7.5, 13);
      ctx.stroke();
    }

    // Soft glossy sun glint on left heart lobe
    ctx.fillStyle = `rgba(255,255,255,${0.22 + pulse * 0.18})`;
    ctx.beginPath();
    ctx.ellipse(-9.5, -7, 4.2, 2.8, -0.55, 0, tau);
    ctx.fill();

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
    // Iridescent floating soap bubbles bobbing & shimmering
    const items = [
      {x: -6, y: 2, r: 13.5, off: 0, rim: '#38bdf8', tint: 'rgba(56, 189, 248, 0.22)'},
      {x: 13, y: -11, r: 8.5, off: 0.35, rim: '#f472b6', tint: 'rgba(244, 114, 182, 0.24)'},
      {x: 11, y: 12, r: 6.5, off: 0.68, rim: '#a78bfa', tint: 'rgba(167, 139, 250, 0.24)'},
    ];
    ctx.save();
    for (const b of items) {
      const a = angle + b.off * tau;
      const bx = b.x + Math.sin(a) * 2.8;
      const by = b.y + Math.cos(a) * 3.5;
      const sx = 1 + Math.sin(a * 2) * 0.06;
      const sy = 1 - Math.sin(a * 2) * 0.06;

      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(sx, sy);
      ctx.shadowColor = b.rim;
      ctx.shadowBlur = 7;

      ctx.fillStyle = b.tint;
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, tau);
      ctx.fill();

      ctx.strokeStyle = b.rim;
      ctx.lineWidth = 2.1;
      ctx.stroke();

      // Iridescent inner rim arc
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, b.r - 2.3, -Math.PI * 0.82, -Math.PI * 0.35);
      ctx.stroke();

      // Glossy reflection dot
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-b.r * 0.36, -b.r * 0.36, Math.max(1.4, b.r * 0.18), 0, tau);
      ctx.fill();
      ctx.restore();
    }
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
    // Dramatic fiery comic/neon boom explosion with shockwave & flying embers
    const p = phase; // 0..1 blast cycle
    const grow = Math.min(1, p * 1.45);
    const fadeIn = p < 0.05 ? p / 0.05 : 1;
    const fadeOut = p < 0.66 ? 1 : Math.max(0, 1 - (p - 0.66) / 0.34);
    const fade = fadeIn * fadeOut;

    ctx.save();
    ctx.globalAlpha = fade;

    // Expanding shockwave ring
    ctx.save();
    ctx.globalAlpha = fade * (1 - p * 0.75);
    ctx.strokeStyle = '#ffea00';
    ctx.lineWidth = 3.2 * (1 - p * 0.6);
    ctx.beginPath();
    ctx.arc(0, 0, 6 + p * 23, 0, tau);
    ctx.stroke();
    ctx.restore();

    // Jagged outer fiery blast cloud
    const spikes = 10;
    ctx.shadowColor = '#ff3d00';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const isTip = i % 2 === 0;
      const baseR = isTip ? 23 : 12;
      const r = baseR * (0.45 + grow * 0.65);
      const a = (i * Math.PI) / spikes + p * 0.35;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#ff3d00';
    ctx.fill();

    // Golden-orange inner blast
    ctx.shadowBlur = 4;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const isTip = i % 2 === 0;
      const baseR = isTip ? 16 : 8.5;
      const r = baseR * (0.45 + grow * 0.6);
      const a = (i * Math.PI) / spikes - p * 0.25;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffab00';
    ctx.fill();

    // Blinding white-yellow center core
    ctx.shadowBlur = 0;
    drawGlowDot(ctx, 0, 0, Math.max(2, (1 - p * 0.55) * 9.5), '#fff59d', '#ffffff');

    // Flying embers shooting outward
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * tau + 0.4;
      const dist = 8 + p * 21;
      drawGlowDot(ctx, Math.cos(a) * dist, Math.sin(a) * dist, 2.6 * fade, '#ffea00', '#ffffff');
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

// LRU Sprite-Atlas Cache: Map<string, HTMLCanvasElement>
const MAX_CACHE_ENTRIES = 36;
const spriteSheetCache = new Map();

/**
 * Deterministic 32-bit hash for per-stamp random direction & phase variation.
 */
function hashStampPoint(seed, qx, qy) {
  let h = (seed | 0) ^ Math.imul(qx | 0, 374761393) ^ Math.imul(qy | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Returns a cached 2D 180-frame sprite atlas canvas (15x12 grid @ 84px) for (stampId, userColor).
 */
export function getStampSpriteSheet(stampId, userColor) {
  const id = normalizeStampId(stampId);
  const resolvedColor = resolveStampColor(id, userColor);
  const key = `${id}:${resolvedColor}`;

  const existing = spriteSheetCache.get(key);
  if (existing) {
    spriteSheetCache.delete(key);
    spriteSheetCache.set(key, existing);
    return existing;
  }

  const cols = STAMP_ATLAS_COLS;
  const rows = Math.ceil(STAMP_FRAME_COUNT / cols);
  const sheet = document.createElement('canvas');
  sheet.width = cols * STAMP_FRAME_SIZE;
  sheet.height = rows * STAMP_FRAME_SIZE;
  const ctx = sheet.getContext('2d');
  const scale = STAMP_FRAME_SIZE / 72;

  for (let f = 0; f < STAMP_FRAME_COUNT; f++) {
    const col = f % cols;
    const row = Math.floor(f / cols);
    ctx.save();
    ctx.translate(
      col * STAMP_FRAME_SIZE + STAMP_FRAME_SIZE / 2,
      row * STAMP_FRAME_SIZE + STAMP_FRAME_SIZE / 2,
    );
    ctx.scale(scale, scale);
    renderStampFrame(ctx, id, resolvedColor, f / STAMP_FRAME_COUNT);
    ctx.restore();
  }

  spriteSheetCache.set(key, sheet);
  if (spriteSheetCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = spriteSheetCache.keys().next().value;
    spriteSheetCache.delete(oldestKey);
  }
  return sheet;
}

/**
 * Ultra-fast renderer for an entire animated stamp trail onto a Canvas2D context.
 * Uses only GPU-accelerated drawImage calls from the cached 2D 180-frame sprite atlas.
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
  const sheet = getStampSpriteSheet(stampId, color);
  const meta = getAnimatedStampMeta(stampId);
  const drawSize = Math.max(16, Math.min(240, Number(size) || 56));
  const half = drawSize / 2;
  const isStaticPaused = frameIndex < 0;

  if (stampId === 'lightning' && !isStaticPaused) {
    // Realistic intermittent storm rhythm: mostly calm/empty sky, then sudden blue-white double-strike!
    const cycleLen = previewCycle ? STAMP_FRAME_COUNT : 360;
    const stride = previewCycle ? 47 : 107;
    const baseCycle = ((Math.floor(frameIndex) % cycleLen) + cycleLen) % cycleLen;
    for (let i = 0, idx = 0; i < points.length; i += 2, idx++) {
      const slot = (baseCycle + idx * stride) % cycleLen;
      if (slot >= 24) continue; // Empty sky between strikes!
      const sx = (slot % STAMP_ATLAS_COLS) * STAMP_FRAME_SIZE;
      const sy = Math.floor(slot / STAMP_ATLAS_COLS) * STAMP_FRAME_SIZE;
      const x = points[i];
      const y = points[i + 1];
      ctx.drawImage(
        sheet,
        sx,
        sy,
        STAMP_FRAME_SIZE,
        STAMP_FRAME_SIZE,
        x - half,
        y - half,
        drawSize,
        drawSize,
      );
    }
    return;
  }

  const baseFrame = isStaticPaused
    ? 0
    : ((Math.floor(frameIndex) % STAMP_FRAME_COUNT) + STAMP_FRAME_COUNT) % STAMP_FRAME_COUNT;

  if (meta.randomRotation) {
    const numSeed = Number.isFinite(Number(seed)) ? Math.floor(Number(seed)) : 1;
    const ox = Number.isFinite(Number(originX)) ? Number(originX) : 0;
    const oy = Number.isFinite(Number(originY)) ? Number(originY) : 0;
    for (let i = 0, idx = 0; i < points.length; i += 2, idx++) {
      const x = points[i];
      const y = points[i + 1];
      const h = hashStampPoint(numSeed, Math.round((x + ox) * 2), Math.round((y + oy) * 2));
      const rot = ((h & 0xffff) / 65536) * Math.PI * 2;
      const scaleJitter = 0.9 + (((h >>> 16) & 0xff) / 255) * 0.2;
      const phaseOffset = (h >>> 24) % STAMP_FRAME_COUNT;
      const fi = isStaticPaused ? 0 : (baseFrame + phaseOffset) % STAMP_FRAME_COUNT;
      const sx = (fi % STAMP_ATLAS_COLS) * STAMP_FRAME_SIZE;
      const sy = Math.floor(fi / STAMP_ATLAS_COLS) * STAMP_FRAME_SIZE;
      const dSize = drawSize * scaleJitter;
      const dHalf = dSize / 2;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.drawImage(
        sheet,
        sx,
        sy,
        STAMP_FRAME_SIZE,
        STAMP_FRAME_SIZE,
        -dHalf,
        -dHalf,
        dSize,
        dSize,
      );
      ctx.restore();
    }
    return;
  }

  for (let i = 0, idx = 0; i < points.length; i += 2, idx++) {
    const x = points[i];
    const y = points[i + 1];
    const fi = isStaticPaused ? 0 : (baseFrame + idx * 17) % STAMP_FRAME_COUNT;
    const sx = (fi % STAMP_ATLAS_COLS) * STAMP_FRAME_SIZE;
    const sy = Math.floor(fi / STAMP_ATLAS_COLS) * STAMP_FRAME_SIZE;
    ctx.drawImage(
      sheet,
      sx,
      sy,
      STAMP_FRAME_SIZE,
      STAMP_FRAME_SIZE,
      x - half,
      y - half,
      drawSize,
      drawSize,
    );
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
    const phase = this.reducedMotion
      ? 10 / STAMP_FRAME_COUNT
      : ((elapsedSec / cycleSec) % 1 + 1) % 1;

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
      const resolvedColor = resolveStampColor(id, userColor);
      ctx.save();
      ctx.translate(cssW / 2, cssH / 2);
      ctx.scale(scale, scale);
      renderStampFrame(ctx, id, resolvedColor, phase);
      ctx.restore();
    }
  }
}
