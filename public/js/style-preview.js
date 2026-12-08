/**
 * Live HiDPI Canvas2D preview renderer for the Brush & Style Studio window.
 * Renders pixel-accurate examples of:
 *  - Combined active brush preview (Color + Line Style + Animation + Size, or Text "Aa")
 *  - Line Style cards (Normal, Glow, Plastic) in the currently selected color
 *  - Real live animated Effect cards (Still, Rainbow, 2-Color Fade, Blink, Flow, Sparkle, Wiggle)
 *    combining the currently selected color AND line style AND speed
 *  - Shape Fill cards (Outline, Soft, Solid, Tile) in the currently selected color + line style
 *
 * Uses a single lightweight requestAnimationFrame loop that ONLY runs while
 * the Style Studio window is open.
 */

import {DRAWING_ANIM_SPEEDS, parseHexRgb} from './draw-animations.js';
import {
  drawAnimatedStampTrail,
  getAnimatedStampMeta,
  STAMP_FRAME_COUNT,
  STAMP_FPS,
} from './animated-stamps.js';
import {
  drawDirectionalTexturedStroke,
  getBrushTilePattern,
  getTileMeta,
} from './tiles.js';

function hslToCss(deg, s = 0.94, l = 0.5) {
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
  const r = Math.round((r1 + m) * 255);
  const g = Math.round((g1 + m) * 255);
  const b = Math.round((b1 + m) * 255);
  return `rgb(${r},${g},${b})`;
}

function lerpColorCss(hex1, hex2, k) {
  const [r1, g1, b1] = parseHexRgb(hex1, [0, 0, 0]);
  const [r2, g2, b2] = parseHexRgb(hex2, [255, 0, 153]);
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const b = Math.round(b1 + (b2 - b1) * k);
  return `rgb(${r},${g},${b})`;
}

function brightenColorCss(hex, amount = 0.62) {
  const [r, g, b] = parseHexRgb(hex, [0, 85, 255]);
  const br = Math.min(255, Math.round(r + (255 - r) * amount));
  const bg = Math.min(255, Math.round(g + (255 - g) * amount));
  const bb = Math.min(255, Math.round(b + (255 - b) * amount));
  return `rgb(${br},${bg},${bb})`;
}

function isVeryLightColor(hex) {
  const [r, g, b] = parseHexRgb(hex, [0, 0, 0]);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.85;
}

function colorWithAlpha(hex, alpha) {
  const [r, g, b] = parseHexRgb(hex, [0, 0, 0]);
  return `rgba(${r},${g},${b},${alpha})`;
}

function ensureCanvasSize(canvas, cssW, cssH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.max(1, Math.round(cssW * dpr));
  const targetH = Math.max(1, Math.round(cssH * dpr));
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/**
 * Traces a smooth wavy hand-drawn S-curve across (padX .. w - padX).
 */
function traceWavePath(ctx, w, h, padX, amp) {
  const x0 = padX;
  const x1 = w - padX;
  const span = x1 - x0;
  const midY = h * 0.5;
  ctx.beginPath();
  ctx.moveTo(x0, midY + amp * 0.25);
  ctx.bezierCurveTo(
    x0 + span * 0.28,
    midY - amp * 1.45,
    x0 + span * 0.52,
    midY + amp * 1.45,
    x1,
    midY - amp * 0.25,
  );
}

function sampleWavePathPoints(w, h, padX, amp, segments = 26) {
  const x0 = padX;
  const x1 = w - padX;
  const span = x1 - x0;
  const midY = h * 0.5;
  const p0x = x0;
  const p0y = midY + amp * 0.25;
  const p1x = x0 + span * 0.28;
  const p1y = midY - amp * 1.45;
  const p2x = x0 + span * 0.52;
  const p2y = midY + amp * 1.45;
  const p3x = x1;
  const p3y = midY - amp * 0.25;
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const mt = 1 - t;
    const mt2 = mt * mt;
    const t2 = t * t;
    pts.push(
      mt2 * mt * p0x + 3 * mt2 * t * p1x + 3 * mt * t2 * p2x + t2 * t * p3x,
      mt2 * mt * p0y + 3 * mt2 * t * p1y + 3 * mt * t2 * p2y + t2 * t * p3y,
    );
  }
  return pts;
}

/**
 * Draws the styled stroke (normal | glow | plastic) matching Konva's createStyledShapeNode.
 */
function strokeStyledCurve(
  ctx,
  w,
  h,
  padX,
  amp,
  strokePaint,
  shadowColorCss,
  strokeWidth,
  lineStyle,
) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (lineStyle === 'glow') {
    ctx.save();
    ctx.shadowColor = shadowColorCss;
    ctx.shadowBlur = Math.max(9, strokeWidth * 2.1);
    ctx.strokeStyle = strokePaint;
    ctx.lineWidth = strokeWidth;
    traceWavePath(ctx, w, h, padX, amp);
    ctx.stroke();
    ctx.restore();

    // Inner bright neon core
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = Math.max(1.5, strokeWidth * 0.3);
    traceWavePath(ctx, w, h, padX, amp);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (lineStyle === 'plastic') {
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.34)';
    ctx.shadowBlur = Math.max(4, strokeWidth * 0.55);
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = Math.max(2, strokeWidth * 0.3);
    ctx.strokeStyle = strokePaint;
    ctx.lineWidth = strokeWidth;
    traceWavePath(ctx, w, h, padX, amp);
    ctx.stroke();
    ctx.restore();

    // Specular 3D top-left highlight
    ctx.save();
    ctx.translate(-Math.max(0.8, strokeWidth * 0.13), -Math.max(1, strokeWidth * 0.18));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = Math.max(1.5, strokeWidth * 0.27);
    traceWavePath(ctx, w, h, padX, amp);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Normal crisp stroke
  ctx.save();
  ctx.strokeStyle = strokePaint;
  ctx.lineWidth = strokeWidth;
  traceWavePath(ctx, w, h, padX, amp);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a tiny four-point sparkle star on a canvas preview.
 */
function drawSparkleStar(ctx, x, y, r, alpha) {
  if (alpha <= 0.05 || r <= 0.5) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#facc15';
  ctx.shadowBlur = 5;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.3;
    const ang = (i * Math.PI) / 4;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Renders one preview canvas for a given (color, color2, lineStyle, anim, speed, strokeWidth, isText).
 */
export function drawPreviewSample(canvas, opts, elapsedSec) {
  const rect = canvas.getBoundingClientRect();
  const cssW = Math.round(rect.width) || Number(canvas.dataset.w) || 124;
  const cssH = Math.round(rect.height) || Number(canvas.dataset.h) || 44;
  const ctx = ensureCanvasSize(canvas, cssW, cssH);

  const {
    color = '#000000',
    color2 = '#ff0099',
    textureId = null,
    textureStyle = 'cartoon',
    lineStyle = 'normal',
    anim = 'none',
    speed = 'normal',
    strokeWidth = 7,
    isText = false,
  } = opts;

  ctx.clearRect(0, 0, cssW, cssH);

  const textureMeta = textureId ? getTileMeta(textureId) : null;
  const useTexturePaint =
    Boolean(textureMeta) && anim !== 'rainbow' && anim !== 'fade';
  const baseColor = textureMeta ? textureMeta.fallbackColor : color;
  const texturePattern = useTexturePaint
    ? getBrushTilePattern(textureMeta.id, textureStyle, 64)
    : null;

  // Use a subtle contrast backdrop when pure white ink or snow texture is selected (unless rainbow)
  const needsDarkSurface =
    anim !== 'rainbow' &&
    (isVeryLightColor(baseColor) || (anim === 'fade' && isVeryLightColor(color2)));
  if (needsDarkSurface) {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, cssW, cssH);
  }

  const speedMul = DRAWING_ANIM_SPEEDS[speed] || 1.0;
  const t = elapsedSec * speedMul;

  // Compute animated color & opacity
  let activeColor = baseColor;
  let globalAlpha = 1;
  let jx = 0;
  let jy = 0;
  let jRot = 0;

  if (anim === 'rainbow') {
    activeColor = hslToCss(t * 110);
  } else if (anim === 'fade') {
    const mix = 0.5 - 0.5 * Math.cos(t * 2.6);
    activeColor = lerpColorCss(baseColor, color2, mix);
  } else if (anim === 'blink') {
    const wave = Math.sin(t * 5.2);
    globalAlpha = wave > -0.15 ? 0.32 + ((wave + 0.15) / 1.15) * 0.68 : 0.12;
  } else if (anim === 'flow') {
    globalAlpha = 0.86 + 0.14 * Math.sin(t * 4.2);
  } else if (anim === 'wiggle') {
    const step = Math.floor(t * 9);
    jx = Math.sin(step * 12.9898) * 2.1;
    jy = Math.cos(step * 78.233) * 2.1;
    jRot = Math.sin(step * 37.719) * 0.032;
  }

  const activePaint = texturePattern || activeColor;

  ctx.save();
  ctx.globalAlpha = globalAlpha;
  if (anim === 'wiggle') {
    ctx.translate(cssW / 2 + jx, cssH / 2 + jy);
    ctx.rotate(jRot);
    ctx.translate(-cssW / 2, -cssH / 2);
  }

  if (isText) {
    const fontPx = Math.max(18, Math.min(cssH * 0.68, strokeWidth * 0.72));
    ctx.font = `700 ${Math.round(fontPx)}px "Rubik", "Fredoka", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (anim === 'flow' && !texturePattern) {
      activeColor = hslToCss(t * 140);
    }
    const textFillPaint = texturePattern || activeColor;

    if (anim === 'sparkle') {
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.6);
      ctx.save();
      ctx.shadowColor = brightenColorCss(baseColor, 0.4);
      ctx.shadowBlur = 6 + pulse * 10;
      ctx.fillStyle = textFillPaint;
      ctx.fillText('Аа', cssW / 2, cssH / 2 + 1);
      ctx.restore();
      const twinkle = Math.pow(0.5 + 0.5 * Math.sin(t * 9.5), 2);
      drawSparkleStar(ctx, cssW * 0.34, cssH * 0.3, 4.2 * twinkle, twinkle);
      drawSparkleStar(ctx, cssW * 0.68, cssH * 0.66, 3.8 * (1 - twinkle * 0.5), 0.9);
    } else {
      ctx.fillStyle = textFillPaint;
      ctx.fillText('Аа', cssW / 2, cssH / 2 + 1);
    }
    ctx.restore();
    return;
  }

  const sw = Math.max(texturePattern ? 10 : 3, Math.min(22, strokeWidth));
  const padX = Math.max(14, sw * 1.3);
  const amp = Math.min(10, cssH * 0.22);

  // Sparkle outer pulsing aura beneath stroke
  if (anim === 'sparkle') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.6);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = baseColor;
    ctx.globalAlpha = 0.16 + pulse * 0.28;
    ctx.lineWidth = sw * (1.85 + pulse * 0.95);
    traceWavePath(ctx, cssW, cssH, padX, amp);
    ctx.stroke();
    ctx.restore();
  }

  // Main styled stroke (Normal / Glow / Plastic) — directional texture follows the S-wave!
  if (useTexturePaint && textureMeta) {
    const wavePts = sampleWavePathPoints(cssW, cssH, padX, amp);
    drawDirectionalTexturedStroke(ctx, wavePts, {
      tileId: textureMeta.id,
      tileStyle: textureStyle,
      strokeWidth: sw,
      lineStyle,
      glowColor: baseColor,
      smooth: false,
    });
  } else {
    strokeStyledCurve(
      ctx,
      cssW,
      cssH,
      padX,
      amp,
      activePaint,
      activeColor,
      sw,
      lineStyle,
    );
  }

  // Flow marching neon highlights along curve
  if (anim === 'flow') {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = hslToCss(t * 58 + 180);
    ctx.lineWidth = Math.max(2.2, sw * 0.54);
    const dashLen = Math.max(9, sw * 1.8);
    const gapLen = Math.max(8, sw * 1.45);
    ctx.setLineDash([dashLen, gapLen]);
    ctx.lineDashOffset = -(t * 64);
    ctx.globalAlpha = 0.92;
    traceWavePath(ctx, cssW, cssH, padX, amp);
    ctx.stroke();
    ctx.restore();
  }

  // Sparkle twinkling glint dashes + tiny stars along curve
  if (anim === 'sparkle') {
    const twinkle = Math.pow(0.5 + 0.5 * Math.sin(t * 9.2), 2);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = Math.max(1.8, sw * 0.42);
    ctx.setLineDash([3, 18]);
    ctx.lineDashOffset = -(t * 28);
    ctx.globalAlpha = 0.25 + twinkle * 0.72;
    traceWavePath(ctx, cssW, cssH, padX, amp);
    ctx.stroke();
    ctx.restore();

    const p1 = 0.5 + 0.5 * Math.sin(t * 7.5);
    const p2 = 0.5 + 0.5 * Math.sin(t * 7.5 + 2.1);
    const p3 = 0.5 + 0.5 * Math.sin(t * 7.5 + 4.2);
    drawSparkleStar(ctx, cssW * 0.26, cssH * 0.36, 4.8 * p1, p1);
    drawSparkleStar(ctx, cssW * 0.55, cssH * 0.62, 4.4 * p2, p2);
    drawSparkleStar(ctx, cssW * 0.79, cssH * 0.34, 4.6 * p3, p3);
  }

  ctx.restore();
}

/**
 * Renders a Shape Fill example card (none | tint | solid | tile) in active color/texture + line style.
 */
export function drawShapeFillSample(
  canvas,
  {color, textureId = null, textureStyle = 'cartoon', lineStyle, fillMode},
) {
  const rect = canvas.getBoundingClientRect();
  const cssW = Math.round(rect.width) || Number(canvas.dataset.w) || 88;
  const cssH = Math.round(rect.height) || Number(canvas.dataset.h) || 40;
  const ctx = ensureCanvasSize(canvas, cssW, cssH);

  const textureMeta = textureId ? getTileMeta(textureId) : null;
  const baseColor = textureMeta ? textureMeta.fallbackColor : color;
  const texturePattern = textureMeta
    ? getBrushTilePattern(textureMeta.id, textureStyle, 48)
    : null;

  ctx.clearRect(0, 0, cssW, cssH);
  if (isVeryLightColor(baseColor)) {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, cssW, cssH);
  }

  const rx = 14;
  const ry = 8;
  const rw = cssW - 28;
  const rh = cssH - 16;
  const r = 6;

  const traceRoundedRect = () => {
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, r);
  };

  if (fillMode === 'tint') {
    ctx.fillStyle = colorWithAlpha(baseColor, 0.28);
    traceRoundedRect();
    ctx.fill();
  } else if (fillMode === 'solid') {
    ctx.fillStyle = texturePattern || baseColor;
    traceRoundedRect();
    ctx.fill();
  } else if (fillMode === 'tile') {
    ctx.save();
    traceRoundedRect();
    ctx.clip();
    if (texturePattern) {
      ctx.fillStyle = texturePattern;
      ctx.fillRect(rx, ry, rw, rh);
    } else {
      const cell = 8;
      for (let y = ry; y < ry + rh; y += cell) {
        for (let x = rx; x < rx + rw; x += cell) {
          const even = (Math.floor((x - rx) / cell) + Math.floor((y - ry) / cell)) % 2 === 0;
          ctx.fillStyle = even ? '#4ade80' : '#38bdf8';
          ctx.fillRect(x, y, cell, cell);
        }
      }
    }
    ctx.restore();
  }

  // Outline matching active lineStyle
  ctx.save();
  ctx.strokeStyle = texturePattern || baseColor;
  ctx.lineWidth = texturePattern ? 4.5 : 3.5;
  if (lineStyle === 'glow') {
    ctx.shadowColor = baseColor;
    ctx.shadowBlur = 9;
  } else if (lineStyle === 'plastic') {
    ctx.shadowColor = 'rgba(15, 23, 42, 0.32)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
  }
  traceRoundedRect();
  ctx.stroke();

  if (lineStyle === 'glow' || lineStyle === 'plastic') {
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.2;
    traceRoundedRect();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders a crisp eraser stroke preview for the Eraser tool.
 */
export function drawEraserPreviewSample(canvas, eraserSize = 24) {
  const rect = canvas.getBoundingClientRect();
  const cssW = Math.round(rect.width) || Number(canvas.dataset.w) || 206;
  const cssH = Math.round(rect.height) || Number(canvas.dataset.h) || 44;
  const ctx = ensureCanvasSize(canvas, cssW, cssH);

  ctx.clearRect(0, 0, cssW, cssH);
  const h = Math.max(8, Math.min(26, Math.round(eraserSize * 0.36)));
  const padX = 16;
  const rx = padX;
  const ry = (cssH - h) / 2;
  const rw = Math.max(20, cssW - padX * 2);

  ctx.save();
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, h, h / 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders a live animating trail of the active Animated Shape (Kaleidoscope brush)
 * across a dark velvet pill backdrop so glowing neon shapes pop unmistakably.
 */
export function drawStampTrailPreviewSample(canvas, {stampId, color, stampSize = 44}, elapsedSec) {
  const rect = canvas.getBoundingClientRect();
  const cssW = Math.round(rect.width) || Number(canvas.dataset.w) || 206;
  const cssH = Math.round(rect.height) || Number(canvas.dataset.h) || 44;
  const ctx = ensureCanvasSize(canvas, cssW, cssH);

  ctx.clearRect(0, 0, cssW, cssH);
  // Subtle dark slate backdrop so glowing neon shapes pop crisply
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, cssW, cssH);

  const previewSize = Math.max(18, Math.min(cssH - 4, Math.round(16 + (stampSize / 400) * (cssH - 18))));
  const count = cssW > 260 ? 7 : 5;
  const padX = Math.max(previewSize * 0.72, 22);
  const span = Math.max(10, cssW - padX * 2);
  const midY = cssH * 0.5;
  const amp = Math.min(5, (cssH - previewSize) * 0.35);

  const pts = [];
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0.5 : i / (count - 1);
    pts.push(padX + span * u, midY + Math.sin(u * Math.PI * 2) * amp);
  }

  const stampMeta = getAnimatedStampMeta(stampId);
  const frameIndex = stampMeta.starryField
    ? Math.floor(elapsedSec * STAMP_FPS) % 360000
    : Math.floor(elapsedSec * STAMP_FPS * (stampMeta.speedMul || 1)) % STAMP_FRAME_COUNT;
  drawAnimatedStampTrail(ctx, {
    stampId,
    color,
    size: previewSize,
    points: pts,
    frameIndex,
    previewCycle: true,
  });
}

/**
 * Controller that manages a single lightweight RAF loop for BOTH:
 *  - The always-visible sidebar live brush preview canvas (only runs RAF when an animation is active)
 *  - The board-area Style Studio window canvases (only rendered while the studio window is open)
 */
export class StyleStudioPreviewLoop {
  constructor(getStateFn, elements) {
    this.getState = getStateFn;
    // elements: { sidebarCanvas, heroCanvas, lineStyleCanvases: Map, animCanvases: Map, shapeFillCanvases: Map }
    this.elements = elements;
    this.rafId = null;
    this.startTime = performance.now();
    this.isRunning = false;
    this.studioOpen = false;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this.syncLoop();
      });
    }
  }

  setStudioOpen(open) {
    this.studioOpen = Boolean(open);
    if (this.studioOpen) {
      this.renderStaticCards();
    }
    this.syncLoop();
  }

  start() {
    this.setStudioOpen(true);
  }

  stop() {
    this.setStudioOpen(false);
  }

  needsSidebarAnimation(state) {
    if (!this.elements.sidebarCanvas) return false;
    if (state.tool === 'stamp') return true;
    const isAnimatableTool =
      state.tool === 'pen' ||
      state.tool === 'line' ||
      state.tool === 'rect' ||
      state.tool === 'ellipse' ||
      state.tool === 'text';
    return isAnimatableTool && Boolean(state.drawAnim && state.drawAnim !== 'none');
  }

  syncLoop() {
    const state = this.getState();
    const tabHidden = typeof document !== 'undefined' && document.hidden;
    const shouldAnimate =
      !this.reducedMotion &&
      !tabHidden &&
      (this.studioOpen || this.needsSidebarAnimation(state));

    if (shouldAnimate) {
      if (!this.isRunning) {
        this.isRunning = true;
        const tick = (now) => {
          if (!this.isRunning) return;
          this.renderFrame(now);
          this.rafId = requestAnimationFrame(tick);
        };
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.renderFrame(performance.now());
      }
    } else {
      this.isRunning = false;
      if (this.rafId != null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.renderFrame(this.startTime + (this.reducedMotion ? 600 : 0));
    }
  }

  renderStaticCards() {
    if (!this.studioOpen) return;
    const state = this.getState();
    const isText = state.tool === 'text';

    // Line Style example canvases (reflect current selected color or texture)
    if (!isText && this.elements.lineStyleCanvases) {
      for (const [styleId, canvas] of this.elements.lineStyleCanvases.entries()) {
        drawPreviewSample(
          canvas,
          {
            color: state.color,
            color2: state.color2,
            textureId: state.textureId || null,
            textureStyle: state.textureStyle || 'cartoon',
            lineStyle: styleId,
            anim: 'none',
            speed: state.speed,
            strokeWidth: state.textureId ? 12 : 8,
            isText: false,
          },
          0,
        );
      }
    }

    // Shape Fill example canvases (reflect current selected color/texture + line style)
    if (this.elements.shapeFillCanvases) {
      for (const [fillMode, canvas] of this.elements.shapeFillCanvases.entries()) {
        drawShapeFillSample(canvas, {
          color: state.color,
          textureId: state.textureId || null,
          textureStyle: state.textureStyle || 'cartoon',
          lineStyle: state.lineStyle,
          fillMode,
        });
      }
    }
  }

  renderSidebarCanvas(state, elapsedSec) {
    const canvas = this.elements.sidebarCanvas;
    if (!canvas) return;

    const isText = state.tool === 'text';
    const isEraser = state.tool === 'eraser';
    const isStamp = state.tool === 'stamp';
    const isDrawable =
      state.tool === 'pen' ||
      state.tool === 'line' ||
      state.tool === 'rect' ||
      state.tool === 'ellipse' ||
      isText ||
      isEraser ||
      isStamp;
    if (!isDrawable) return;

    if (isEraser) {
      drawEraserPreviewSample(canvas, state.eraserSize);
      return;
    }

    if (isStamp) {
      drawStampTrailPreviewSample(
        canvas,
        {
          stampId: state.stampId,
          color: state.color,
          stampSize: state.stampSize,
        },
        elapsedSec,
      );
      return;
    }

    const mappedStroke = Math.max(3, Math.min(22, 2 + state.brushSize * 0.28));
    drawPreviewSample(
      canvas,
      {
        color: state.color,
        color2: state.color2,
        textureId: state.textureId || null,
        textureStyle: state.textureStyle || 'cartoon',
        lineStyle: isText ? 'normal' : state.lineStyle,
        anim: state.drawAnim,
        speed: state.speed,
        strokeWidth: isText
          ? Math.max(20, Math.min(40, state.textSize * 0.7))
          : mappedStroke,
        isText,
      },
      elapsedSec,
    );
  }

  renderFrame(now) {
    const state = this.getState();
    const elapsedSec = (now - this.startTime) / 1000;
    const isText = state.tool === 'text';
    const isStamp = state.tool === 'stamp';

    // Always keep the sidebar live preview canvas in sync with the real animation
    this.renderSidebarCanvas(state, elapsedSec);

    if (!this.studioOpen) return;

    // Hero combined preview at top of Style Studio window
    if (this.elements.heroCanvas) {
      if (isStamp) {
        drawStampTrailPreviewSample(
          this.elements.heroCanvas,
          {
            stampId: state.stampId,
            color: state.color,
            stampSize: state.stampSize,
          },
          elapsedSec,
        );
      } else {
        const mappedStroke = Math.max(3, Math.min(22, 2 + state.brushSize * 0.28));
        drawPreviewSample(
          this.elements.heroCanvas,
          {
            color: state.color,
            color2: state.color2,
            textureId: state.textureId || null,
            textureStyle: state.textureStyle || 'cartoon',
            lineStyle: isText ? 'normal' : state.lineStyle,
            anim: state.drawAnim,
            speed: state.speed,
            strokeWidth: isText
              ? Math.max(22, Math.min(44, state.textSize * 0.72))
              : mappedStroke,
            isText,
          },
          elapsedSec,
        );
      }
    }

    // Real live animated Effect example canvases (reflect current color/texture + lineStyle + speed)
    if (this.elements.animCanvases) {
      for (const [animId, canvas] of this.elements.animCanvases.entries()) {
        drawPreviewSample(
          canvas,
          {
            color: state.color,
            color2: state.color2,
            textureId: state.textureId || null,
            textureStyle: state.textureStyle || 'cartoon',
            lineStyle: isText ? 'normal' : state.lineStyle,
            anim: animId,
            speed: state.speed,
            strokeWidth: isText ? 28 : state.textureId ? 11 : 7,
            isText,
          },
          elapsedSec,
        );
      }
    }
  }

  refreshNow() {
    this.renderStaticCards();
    this.syncLoop();
  }
}
