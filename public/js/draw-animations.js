/**
 * Lightweight, zero-allocation animation engine for drawn strokes, lines,
 * rectangles, ellipses, and text. Designed to stay smooth even with dozens
 * or hundreds of animated objects on screen at once.
 */

export const DRAWING_ANIMATIONS = [
  {id: 'none', label: 'Без анимации'},
  {id: 'rainbow', label: 'Радуга'},
  {id: 'fade', label: '2 цвета'},
  {id: 'blink', label: 'Мигание'},
  {id: 'flow', label: 'Поток'},
  {id: 'sparkle', label: 'Искры'},
  {id: 'wiggle', label: 'Живой'},
];

export const DRAWING_ANIM_SPEEDS = {
  slow: 0.55,
  normal: 1.0,
  fast: 1.75,
};

const VALID_ANIMS = new Set(DRAWING_ANIMATIONS.map((a) => a.id));

// Precomputed 360-step vivid rainbow LUT (zero string allocations per frame)
const RAINBOW_LUT = new Array(360);
const RAINBOW_TINT_LUT = new Array(360);

function hslToRgb(h, s, l) {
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
  return [
    Math.round((r1 + m) * 255),
    Math.round((g1 + m) * 255),
    Math.round((b1 + m) * 255),
  ];
}

for (let deg = 0; deg < 360; deg++) {
  const [r, g, b] = hslToRgb(deg, 0.9, 0.52);
  RAINBOW_LUT[deg] = `rgb(${r},${g},${b})`;
  RAINBOW_TINT_LUT[deg] = `rgba(${r},${g},${b},0.24)`;
}

export function normalizeDrawAnim(raw) {
  return VALID_ANIMS.has(raw) ? raw : 'none';
}

export function normalizeDrawAnimSpeed(raw) {
  return raw === 'slow' || raw === 'fast' ? raw : 'normal';
}

export function getDrawAnimLabel(id) {
  const found = DRAWING_ANIMATIONS.find((a) => a.id === id);
  return found ? found.label : 'Без анимации';
}

export function isAnimatedDrawingObj(obj) {
  if (!obj) return false;
  if (obj.type === 'animStampTrail') {
    return true;
  }
  if (
    obj.type !== 'stroke' &&
    obj.type !== 'line' &&
    obj.type !== 'rect' &&
    obj.type !== 'ellipse' &&
    obj.type !== 'text'
  ) {
    return false;
  }
  const anim = obj.style?.drawAnim;
  return Boolean(anim && anim !== 'none' && VALID_ANIMS.has(anim));
}

export function parseHexRgb(hex, fallback = [37, 99, 235]) {
  const clean = String(hex || '').replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b];
    }
  } else if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b];
    }
  }
  return fallback;
}

function hashObjectId(id) {
  let h = 0;
  const s = String(id || '');
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/**
 * Builds a precomputed 64-step gradient LUT between color1 and color2 so
 * 2-color fades allocate zero strings inside the animation loop.
 */
function buildTwoColorLut(hex1, hex2, alpha = 1) {
  const [r1, g1, b1] = parseHexRgb(hex1, [37, 99, 235]);
  const [r2, g2, b2] = parseHexRgb(hex2, [236, 72, 153]);
  const steps = 64;
  const lut = new Array(steps + 1);
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const r = Math.round(r1 + (r2 - r1) * k);
    const g = Math.round(g1 + (g2 - g1) * k);
    const b = Math.round(b1 + (b2 - b1) * k);
    lut[i] = alpha < 1 ? `rgba(${r},${g},${b},${alpha})` : `rgb(${r},${g},${b})`;
  }
  return lut;
}

function buildBrightenedColor(hex) {
  const [r, g, b] = parseHexRgb(hex, [37, 99, 235]);
  const br = Math.min(255, Math.round(r + (255 - r) * 0.62));
  const bg = Math.min(255, Math.round(g + (255 - g) * 0.62));
  const bb = Math.min(255, Math.round(b + (255 - b) * 0.62));
  return `rgb(${br},${bg},${bb})`;
}

/**
 * Attaches lightweight auxiliary strokes/halos for effects like `flow` and
 * `sparkle` WITHOUT using expensive Canvas2D shadowBlur on every frame.
 * Returns { node, animMeta } ready for registration in the board's O(K) index.
 */
export function enhanceNodeForDrawingAnimation(Konva, node, obj, shapeFactory) {
  const anim = normalizeDrawAnim(obj.style?.drawAnim);
  if (anim === 'none') {
    return {node, animMeta: null};
  }

  const style = obj.style || {};
  const isText = obj.type === 'text';
  const baseColor = isText
    ? style.fill || '#0f172a'
    : style.stroke || '#1e293b';
  const color2 = style.drawAnimColor2 || '#ec4899';
  const speedKey = normalizeDrawAnimSpeed(style.drawAnimSpeed);
  const speedMul = DRAWING_ANIM_SPEEDS[speedKey] || 1.0;
  const strokeWidth = Number(style.strokeWidth) || 6;

  // Detect whether a rect/ellipse has a solid or soft-tint fill (not tile or transparent)
  const hasTileFill = Boolean(style.fillTile);
  const rawFill = style.fill;
  const hasSolidFill =
    !isText &&
    !hasTileFill &&
    Boolean(rawFill) &&
    rawFill !== 'transparent' &&
    rawFill !== 'rgba(0,0,0,0)';
  const isTintFill = hasSolidFill && String(rawFill).startsWith('rgba(');

  let rootNode = node;
  let primaryShape = node.getClassName() === 'Group' ? node.getChildren()[0] : node;
  let accentShape = null;
  let haloShape = null;

  // Flow effect: add a lightweight marching dashed highlight stroke on top
  if (anim === 'flow' && !isText && shapeFactory) {
    if (rootNode.getClassName() !== 'Group') {
      const wrap = new Konva.Group();
      wrap.add(rootNode);
      rootNode = wrap;
    }
    const dashLen = Math.max(12, strokeWidth * 2.4);
    const gapLen = Math.max(10, strokeWidth * 1.9);
    accentShape = shapeFactory({
      fill: undefined,
      fillPatternImage: undefined,
      stroke: buildBrightenedColor(baseColor),
      strokeWidth: Math.max(2, strokeWidth * 0.52),
      dash: [dashLen, gapLen],
      dashOffset: 0,
      lineCap: 'round',
      listening: false,
      shadowEnabled: false,
    });
    rootNode.add(accentShape);
  }

  // Sparkle effect: add a fast translucent outer halo stroke underneath (10x faster than shadowBlur)
  if (anim === 'sparkle' && !isText && shapeFactory) {
    if (rootNode.getClassName() !== 'Group') {
      const wrap = new Konva.Group();
      wrap.add(rootNode);
      rootNode = wrap;
    }
    haloShape = shapeFactory({
      fill: undefined,
      fillPatternImage: undefined,
      stroke: baseColor,
      strokeWidth: strokeWidth * 2.25,
      opacity: 0.28,
      lineCap: 'round',
      lineJoin: 'round',
      listening: false,
      shadowEnabled: false,
    });
    accentShape = shapeFactory({
      fill: undefined,
      fillPatternImage: undefined,
      stroke: 'rgba(255,255,255,0.88)',
      strokeWidth: Math.max(1.8, strokeWidth * 0.42),
      dash: [Math.max(3, strokeWidth * 0.65), Math.max(18, strokeWidth * 3.2)],
      dashOffset: 0,
      opacity: 0.55,
      lineCap: 'round',
      listening: false,
      shadowEnabled: false,
    });
    rootNode.add(haloShape);
    haloShape.moveToBottom();
    rootNode.add(accentShape);
  }

  // Sparkle/Flow on Text: wrap text with a lightweight halo copy underneath
  if ((anim === 'sparkle' || anim === 'flow') && isText) {
    const wrap = new Konva.Group();
    haloShape = new Konva.Text({
      text: primaryShape.text(),
      fontSize: primaryShape.fontSize(),
      fontFamily: primaryShape.fontFamily(),
      fontStyle: primaryShape.fontStyle(),
      fill: anim === 'sparkle' ? buildBrightenedColor(baseColor) : baseColor,
      stroke: buildBrightenedColor(baseColor),
      strokeWidth: anim === 'sparkle' ? 6 : 3,
      padding: primaryShape.padding(),
      opacity: anim === 'sparkle' ? 0.35 : 0.25,
      listening: false,
    });
    wrap.add(haloShape, primaryShape);
    rootNode = wrap;
  }

  const hash = hashObjectId(obj.id);
  const fadeLut = anim === 'fade' ? buildTwoColorLut(baseColor, color2, 1) : null;
  const fadeTintLut =
    anim === 'fade' && isTintFill
      ? buildTwoColorLut(baseColor, color2, 0.24)
      : null;

  const baseStrokePaint = !isText ? primaryShape.stroke?.() || baseColor : null;
  const baseFillPattern = isText ? primaryShape.fillPatternImage?.() || null : null;

  const animMeta = {
    id: obj.id,
    type: obj.type,
    anim,
    isText,
    baseColor,
    baseStrokePaint,
    baseFillPattern,
    baseFill: rawFill,
    hasSolidFill,
    isTintFill,
    baseStrokeWidth: strokeWidth,
    speedMul,
    phaseDeg: hash % 360,
    phaseRad: ((hash % 628) / 100),
    dashPeriod: Math.max(22, strokeWidth * 4.3),
    rootNode,
    primaryShape,
    accentShape,
    haloShape,
    fadeLut,
    fadeTintLut,
    lastWiggleStep: -1,
    isDirty: false,
  };

  rootNode.setAttr('drawAnimMeta', animMeta);
  return {node: rootNode, animMeta};
}

/**
 * Resets an animated drawing node back to its clean resting state (used when
 * the top Play/Pause button is paused or while a user drags/resizes a wiggling shape).
 */
export function resetDrawingAnimEntry(entry, obj) {
  if (!entry || !entry.rootNode || entry.rootNode.isDestroyed?.()) return false;
  if (!entry.isDirty) return false;

  if (entry.anim === 'stampTrail') {
    entry.rootNode.setAttr('stampFrameIdx', -1);
    entry.lastStampFrame = -1;
    entry.isDirty = false;
    return true;
  }

  const {rootNode, primaryShape, accentShape, haloShape} = entry;

  rootNode.opacity(1);
  if (entry.anim === 'wiggle' && obj?.transform) {
    rootNode.offsetX(0);
    rootNode.offsetY(0);
    rootNode.rotation(obj.transform.rotation || 0);
  }

  if (entry.isText) {
    if (entry.baseFillPattern) {
      primaryShape.fill(undefined);
      primaryShape.fillPatternImage(entry.baseFillPattern);
    } else {
      primaryShape.fill(entry.baseColor);
    }
    if (haloShape) {
      haloShape.opacity(0);
    }
  } else {
    if (primaryShape.getAttr?.('isDirectionalTexturedPath')) {
      primaryShape.setAttr('overrideStrokeColor', null);
    } else {
      primaryShape.stroke(entry.baseStrokePaint || entry.baseColor);
      if (primaryShape.shadowEnabled?.()) {
        primaryShape.shadowColor(entry.baseColor);
      }
    }
    if (entry.hasSolidFill) {
      primaryShape.fill(entry.baseFill);
    }
    if (accentShape) {
      accentShape.opacity(0);
    }
    if (haloShape) {
      haloShape.opacity(0);
    }
  }

  entry.lastWiggleStep = -1;
  entry.isDirty = false;
  return true;
}

/**
 * Applies one lightweight animation step for a single registered drawing entry.
 * Performs zero regex parsing and zero string allocations on hot color paths.
 */
export function applyDrawingAnimFrame(entry, obj, elapsedSec, isPlaying, isDragging) {
  if (!entry || !entry.rootNode || entry.rootNode.isDestroyed?.()) return false;

  if (!isPlaying) {
    return resetDrawingAnimEntry(entry, obj);
  }

  if (entry.anim === 'stampTrail') {
    // 360 is a multiple of STAMP_FRAME_COUNT (180), so normal 180-frame stamps loop at silky-smooth 60fps
    // scaled by per-stamp speedMul (e.g. slower ocean waves & majestic planets), while unbounded starry fields
    // advance smoothly across long 13s–33s asynchronous twinkle cycles without resetting!
    const frameIdx = entry.unboundedFrame
      ? Math.floor(elapsedSec * 60 + (entry.phaseDeg || 0)) % 360000
      : Math.floor(elapsedSec * 60 * (entry.speedMul || 1) + (entry.phaseDeg || 0)) % 360;
    if (frameIdx === entry.lastStampFrame) {
      return false;
    }
    entry.lastStampFrame = frameIdx;
    entry.isDirty = true;
    entry.rootNode.setAttr('stampFrameIdx', frameIdx);
    return true;
  }

  const {
    anim,
    isText,
    speedMul,
    phaseDeg,
    phaseRad,
    rootNode,
    primaryShape,
    accentShape,
    haloShape,
  } = entry;
  const t = elapsedSec * speedMul;

  entry.isDirty = true;

  if (anim === 'rainbow') {
    const deg = ((Math.floor(t * 96) + phaseDeg) % 360 + 360) % 360;
    const col = RAINBOW_LUT[deg];
    if (isText) {
      if (entry.baseFillPattern) primaryShape.fillPatternImage(null);
      primaryShape.fill(col);
    } else if (primaryShape.getAttr?.('isDirectionalTexturedPath')) {
      primaryShape.setAttr('overrideStrokeColor', col);
    } else {
      primaryShape.stroke(col);
      if (primaryShape.shadowEnabled?.()) {
        primaryShape.shadowColor(col);
      }
      if (entry.hasSolidFill) {
        primaryShape.fill(entry.isTintFill ? RAINBOW_TINT_LUT[deg] : col);
      }
    }
    return true;
  }

  if (anim === 'fade') {
    const mix = 0.5 - 0.5 * Math.cos(t * 2.4 + phaseRad);
    const idx = Math.round(mix * 64);
    const col = entry.fadeLut[idx];
    if (isText) {
      if (entry.baseFillPattern) primaryShape.fillPatternImage(null);
      primaryShape.fill(col);
    } else if (primaryShape.getAttr?.('isDirectionalTexturedPath')) {
      primaryShape.setAttr('overrideStrokeColor', col);
    } else {
      primaryShape.stroke(col);
      if (primaryShape.shadowEnabled?.()) {
        primaryShape.shadowColor(col);
      }
      if (entry.hasSolidFill) {
        primaryShape.fill(
          entry.isTintFill && entry.fadeTintLut ? entry.fadeTintLut[idx] : col,
        );
      }
    }
    return true;
  }

  if (anim === 'blink') {
    // Rhythmic soft-crisp blink that stays faintly readable at trough so kids never lose it
    const wave = Math.sin(t * 5.2 + phaseRad);
    const alpha = wave > -0.15 ? 0.35 + ((wave + 0.15) / 1.15) * 0.65 : 0.14;
    rootNode.opacity(alpha);
    return true;
  }

  if (anim === 'flow') {
    if (isText) {
      const deg = ((Math.floor(t * 140) + phaseDeg) % 360 + 360) % 360;
      const col = RAINBOW_LUT[deg];
      if (!entry.baseFillPattern) {
        primaryShape.fill(col);
      }
      if (haloShape) {
        haloShape.stroke(col);
        haloShape.opacity(0.2 + 0.25 * (0.5 + 0.5 * Math.sin(t * 5.0 + phaseRad)));
      }
      return true;
    }
    if (accentShape) {
      const offset = -((t * 72 + phaseDeg * 0.5) % (entry.dashPeriod * 4));
      accentShape.dashOffset(offset);
      accentShape.opacity(0.88);
    }
    // Gentle subtle pulse on base stroke
    const deg = ((Math.floor(t * 48) + phaseDeg) % 360 + 360) % 360;
    const pulse = 0.84 + 0.16 * Math.sin(t * 4.2 + phaseRad);
    rootNode.opacity(pulse);
    if (accentShape) {
      accentShape.stroke(RAINBOW_LUT[deg]);
    }
    return true;
  }

  if (anim === 'sparkle') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.6 + phaseRad);
    const twinkle = Math.pow(0.5 + 0.5 * Math.sin(t * 9.5 + phaseRad * 1.7), 3);
    if (isText) {
      if (haloShape) {
        haloShape.opacity(0.14 + pulse * 0.42 + twinkle * 0.25);
        haloShape.strokeWidth(3 + pulse * 5);
      }
      return true;
    }
    if (haloShape) {
      haloShape.opacity(0.12 + pulse * 0.28 + twinkle * 0.18);
      haloShape.strokeWidth(entry.baseStrokeWidth * (1.7 + pulse * 1.1));
    }
    if (accentShape) {
      accentShape.opacity(0.18 + twinkle * 0.78);
      accentShape.dashOffset(-Math.floor(t * 28 + phaseDeg) % 120);
    }
    return true;
  }

  if (anim === 'wiggle') {
    if (isDragging) {
      // Keep transform completely steady while user drags or resizes
      if (rootNode.offsetX() !== 0 || rootNode.offsetY() !== 0) {
        rootNode.offsetX(0);
        rootNode.offsetY(0);
      }
      return false;
    }
    // Classic 9fps hand-drawn cartoon "line boil" — ultra-lightweight!
    const step = Math.floor(t * 9 + phaseRad);
    if (step === entry.lastWiggleStep) {
      return false;
    }
    entry.lastWiggleStep = step;
    const jx = Math.sin(step * 12.9898 + phaseDeg) * 2.2;
    const jy = Math.cos(step * 78.233 + phaseDeg) * 2.2;
    const jRot = Math.sin(step * 37.719 + phaseDeg) * 1.4;
    const baseRot = obj?.transform?.rotation || 0;
    rootNode.offsetX(jx);
    rootNode.offsetY(jy);
    rootNode.rotation(baseRot + jRot);
    return true;
  }

  return false;
}
