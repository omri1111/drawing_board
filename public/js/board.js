import {createId} from './sync.js';
import {
  buildCharacterRig,
  applyNodeAnimationFrame,
  resetNodeAnimationPose,
  inferDefaultAnimation,
} from './animations.js';
import {
  getTileCanvas,
  getScaledTileCanvas,
  getBrushTilePattern,
  drawDirectionalTexturedStroke,
  getTileMeta,
  getTileFlatRgb,
  getTileFlatCss,
  normalizeTileStyle,
  buildTiledMaskCanvas,
  onRealisticTilesReady,
} from './tiles.js';
import {
  isAnimatedDrawingObj,
  enhanceNodeForDrawingAnimation,
  resetDrawingAnimEntry,
  applyDrawingAnimFrame,
  normalizeDrawAnim,
  normalizeDrawAnimSpeed,
} from './draw-animations.js';
import {
  drawAnimatedStampTrail,
  getAnimatedStampMeta,
  normalizeStampId,
  STAMP_FRAME_COUNT,
} from './animated-stamps.js';

const BOARD_WIDTH = 1600;
const BOARD_HEIGHT = 1000;
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 4.0;
const FLOOD_SCALE = 0.5;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function hexToRgba(hex, alpha = 1) {
  const clean = String(hex || '#1e293b').replace('#', '').trim();
  let r = 30;
  let g = 41;
  let b = 59;
  if (clean.length === 3) {
    r = parseInt(clean[0] + clean[0], 16);
    g = parseInt(clean[1] + clean[1], 16);
    b = parseInt(clean[2] + clean[2], 16);
  } else if (clean.length >= 6) {
    r = parseInt(clean.slice(0, 2), 16);
    g = parseInt(clean.slice(2, 4), 16);
    b = parseInt(clean.slice(4, 6), 16);
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function hexToRgbBytes(hex) {
  const clean = String(hex || '#2563eb').replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  return [
    parseInt(clean.slice(0, 2), 16) || 0,
    parseInt(clean.slice(2, 4), 16) || 0,
    parseInt(clean.slice(4, 6), 16) || 0,
  ];
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export class DrawingBoard {
  constructor({
    containerEl,
    textEditorWrapEl,
    textEditorInputEl,
    textCommitBtn,
    textCancelBtn,
    sync,
    onZoomChange,
    onSelectionChange,
    onHistoryChange,
    onToolAutoSwitch,
    onAnimationsPlayingChange,
    onToast,
  }) {
    if (!window.Konva) {
      throw new Error('Konva library failed to load.');
    }

    this.containerEl = containerEl;
    this.textEditorWrapEl = textEditorWrapEl;
    this.textEditorInputEl = textEditorInputEl;
    this.textCommitBtn = textCommitBtn;
    this.textCancelBtn = textCancelBtn;
    this.sync = sync;
    this.onZoomChange = onZoomChange;
    this.onSelectionChange = onSelectionChange;
    this.onHistoryChange = onHistoryChange;
    this.onToolAutoSwitch = onToolAutoSwitch;
    this.onAnimationsPlayingChange = onAnimationsPlayingChange;
    this.onToast = onToast;

    this.boardWidth = BOARD_WIDTH;
    this.boardHeight = BOARD_HEIGHT;
    this.backgroundColor = '#000000';
    this.userCustomCamera = false;

    // Tool configuration
    this.tool = 'pen';
    this.color = '#ff0000';
    this.paintMode = 'color'; // 'color' | 'texture'
    this.brushTexture = 'wood';
    this.brushTextureStyle = 'cartoon'; // 'realistic' | 'cartoon' | 'minecraft'
    this.brushSize = 5;
    this.eraserSize = 26;
    this.textSize = 36;
    this.lineStyle = 'glow'; // 'normal' | 'glow' | 'plastic'
    this.shapeFillMode = 'none'; // 'none' | 'tint' | 'solid' | 'tile'
    this.fillMode = 'tile'; // 'tile' | 'color'
    this.fillTile = 'grass';
    this.fillTileStyle = 'cartoon'; // 'realistic' | 'cartoon' | 'minecraft'
    this.fillTileScale = 1;
    this.drawAnim = 'none'; // 'none' | 'rainbow' | 'fade' | 'blink' | 'flow' | 'sparkle' | 'wiggle'
    this.drawAnimColor2 = '#ff0099';
    this.drawAnimSpeed = 'normal'; // 'slow' | 'normal' | 'fast'
    this.stampId = 'fire';
    this.stampSize = 56;
    this.stampGap = 0.95;

    // Local interaction state (isolated from remote patches)
    this.isTouchDevice = Boolean(
      window.matchMedia?.('(pointer: coarse)').matches ||
        (navigator.maxTouchPoints || 0) > 0,
    );
    this.spacePanning = false;
    this.isPanning = false;
    this.isPinching = false;
    this.panStartPointer = null;
    this.panStartStagePos = null;
    this.lastPinchDist = 0;
    this.lastPinchCenter = null;

    this.isDrawing = false;
    this.isErasingAnimated = false;
    this.hoveredEraseId = null;
    this.draftType = null;
    this.draftPoints = [];
    this.draftStart = null;
    this.draftNode = null;
    this.draftStampCarry = 0;
    this.draftLastPointer = null;

    this.selectedId = null;
    this.selectedIds = [];
    this.selectionAreaRect = null;
    this.isMarqueeSelecting = false;
    this.marqueeStart = null;
    this.isPointerPressed = false;
    this.pressedIds = new Set();
    this.pendingDragId = null;
    this.activeTransformId = null;
    this.activeTransforms = new Map();
    this.pendingTransformCommits = new Map();
    this.transformFlushScheduled = false;
    this.transformBeforeSnapshot = null;
    this.lastLiveEmitAt = 0;
    this.placeOffsetCounter = 0;

    this.activeTextEdit = null;

    // Local tombstone-safe undo/redo
    this.undoStack = [];
    this.redoStack = [];
    this.maxHistory = 60;

    // Rendered Konva nodes keyed by object id
    this.nodesById = new Map();
    this.animatedDrawingEntries = new Map();
    this.imageCache = new Map();
    this.animationsPlaying = true;
    this.animElapsedSec = 0;
    this.drawAnimAccumMs = 0;
    this.animTickCount = 0;
    this.animLoop = null;
    this.handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        this.animLoop?.stop();
      } else {
        this.ensureAnimLoopRunning();
      }
    };
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    this.initStage();
    this.initAnimationLoop();
    this.bindStageEvents();
    this.bindTextEditorEvents();
    this.observeResize();
    this.fitToScreen();
    this.unsubRealTiles = onRealisticTilesReady((tileIds) => {
      this.refreshRealisticTileNodes(tileIds);
    });
  }

  refreshRealisticTileNodes(updatedTileIds) {
    const updatedSet = new Set(updatedTileIds || []);
    let touchedStatic = false;
    let touchedAnim = false;
    let touchedFg = false;

    const markLayer = (node) => {
      const layer = node.getLayer();
      if (layer === this.animDrawingLayer) touchedAnim = true;
      else if (layer === this.fgLayer) touchedFg = true;
      else touchedStatic = true;
    };

    for (const [id, node] of this.nodesById.entries()) {
      const tileId = node.getAttr('fillTileId');
      const tileStyle = node.getAttr('fillTileStyle');
      const strokeTileId = node.getAttr('strokeTileId');
      const strokeTileStyle = node.getAttr('strokeTileStyle');

      if (
        tileId &&
        tileStyle === 'realistic' &&
        (updatedSet.size === 0 || updatedSet.has(tileId))
      ) {
        if (node.getClassName() === 'Image') {
          const flatMask = node.getAttr('flatMaskImg');
          const obj = this.sync.state.objects[id];
          if (flatMask && obj) {
            const t = obj.transform || {x: 0, y: 0};
            const composite = buildTiledMaskCanvas({
              maskImg: flatMask,
              width: Number(obj.data?.width) || this.boardWidth,
              height: Number(obj.data?.height) || this.boardHeight,
              tileId,
              tileStyle: 'realistic',
              offsetX: t.x || 0,
              offsetY: t.y || 0,
              tileScale: Number(obj.style?.fillTileScale) || 1,
            });
            node.setAttr('tiledCompositeCanvas', composite);
            node.image(composite);
            touchedStatic = true;
          }
        } else if (node.getAttr('objType') === 'text') {
          const drawMeta = node.getAttr('drawAnimMeta');
          const primary = drawMeta?.primaryShape || node;
          const nextCanvas = getScaledTileCanvas(tileId, 'realistic', 96);
          if (primary && typeof primary.fillPatternImage === 'function') {
            primary.fillPatternImage(nextCanvas);
            if (drawMeta) {
              drawMeta.baseFillPattern = nextCanvas;
            }
          }
          markLayer(node);
        } else {
          markLayer(node);
        }
      }

      if (
        strokeTileId &&
        strokeTileStyle === 'realistic' &&
        (updatedSet.size === 0 || updatedSet.has(strokeTileId))
      ) {
        const drawMeta = node.getAttr('drawAnimMeta');
        const primary =
          drawMeta?.primaryShape ||
          (node.getClassName() === 'Group' ? node.getChildren()[0] : node);
        if (primary && !primary.getAttr?.('isDirectionalTexturedPath')) {
          const nextPattern = getBrushTilePattern(strokeTileId, 'realistic', 96);
          if (nextPattern) {
            primary.stroke(nextPattern);
            if (drawMeta) {
              drawMeta.baseStrokePaint = nextPattern;
            }
          }
        }
        markLayer(node);
      }
    }

    if (touchedStatic) {
      this.drawingLayer.batchDraw();
    }
    if (touchedAnim) {
      this.animDrawingLayer.batchDraw();
    }
    if (touchedFg) {
      this.fgLayer.batchDraw();
    }
  }

  hasAnyActiveAnimations() {
    if (this.animatedDrawingEntries.size > 0) return true;
    for (const [id] of this.nodesById.entries()) {
      const obj = this.sync.state.objects[id];
      const isHeld =
        this.pressedIds.has(id) ||
        this.pendingDragId === id ||
        this.activeTransformId === id ||
        this.activeTransforms.has(id);
      if (
        obj &&
        obj.type === 'sticker' &&
        obj.data?.animation &&
        obj.data.animation !== 'none' &&
        !isHeld
      ) {
        return true;
      }
    }
    return false;
  }

  isInteractionPausingAnimations() {
    return Boolean(
      this.isPointerPressed ||
        this.isPinching ||
        this.isDrawing ||
        this.isErasingAnimated ||
        this.isPanning ||
        this.isMarqueeSelecting ||
        this.pressedIds.size > 0 ||
        this.pendingDragId ||
        this.activeTransformId ||
        this.activeTransforms.size > 0,
    );
  }

  pauseAnimationsForInteraction() {
    if (this.animLoop?.isRunning()) {
      this.animLoop.stop();
    }
  }

  ensureAnimLoopRunning() {
    if (
      this.animationsPlaying &&
      document.visibilityState !== 'hidden' &&
      !this.isInteractionPausingAnimations() &&
      this.hasAnyActiveAnimations()
    ) {
      if (this.animLoop && !this.animLoop.isRunning()) {
        this.animLoop.start();
      }
    }
  }

  initAnimationLoop() {
    const Konva = window.Konva;
    this.animLoop = new Konva.Animation((frame) => {
      if (!frame) return;
      if (
        document.visibilityState === 'hidden' ||
        this.isInteractionPausingAnimations()
      ) {
        this.animLoop.stop();
        return;
      }

      const rawDiff = Math.min(frame.timeDiff, 50);
      const dt = rawDiff / 1000;
      if (this.animationsPlaying) {
        this.animElapsedSec += dt;
        this.drawAnimAccumMs += rawDiff;
        this.animTickCount = (this.animTickCount + 1) | 0;
      }

      let anyBgChanged = false;
      let anyFgChanged = false;
      let anyAnimDrawChanged = false;
      let selectedAnimChanged = false;
      let hasAnimatedSticker = false;

      for (const [id, node] of this.nodesById.entries()) {
        const obj = this.sync.state.objects[id];
        if (!obj || obj.type !== 'sticker') continue;
        const isHeld =
          this.pressedIds.has(id) ||
          this.pendingDragId === id ||
          this.activeTransformId === id ||
          this.activeTransforms.has(id);
        if (!isHeld && obj.data?.animation && obj.data.animation !== 'none') {
          hasAnimatedSticker = true;
        }
        const changed = applyNodeAnimationFrame(
          node,
          obj,
          this.animElapsedSec,
          this.animationsPlaying,
          false,
          isHeld,
          this.animationsPlaying ? dt : 0,
        );
        if (changed) {
          if (obj.layer === 'bg-stickers') anyBgChanged = true;
          else anyFgChanged = true;
          if (this.isObjectSelected(id) && !isHeld) {
            selectedAnimChanged = true;
          }
        }
      }

      const animDrawCount = this.animatedDrawingEntries.size;
      if (animDrawCount > 0) {
        // Animated stamp trails use pure GPU drawImage blits: run at true locked 60fps
        // (dropping cleanly to locked 1:2 30fps only on very heavy boards >50 trails).
        const stepStamps =
          !this.animationsPlaying ||
          animDrawCount <= 50 ||
          (this.animTickCount & 1) === 0;
        // Styled stroke/text animations (glow/rainbow/wiggle) step at ~30fps normally, ~24fps on heavy boards.
        const minStepMs = animDrawCount > 40 ? 42 : 30;
        const stepOther =
          !this.animationsPlaying || this.drawAnimAccumMs >= minStepMs;
        if (stepOther && this.animationsPlaying) {
          this.drawAnimAccumMs = 0;
        }
        if (stepStamps || stepOther) {
          for (const [id, entry] of this.animatedDrawingEntries.entries()) {
            const isStampEntry = entry.anim === 'stampTrail';
            if (isStampEntry ? !stepStamps : !stepOther) continue;
            const obj = this.sync.state.objects[id];
            if (!obj || entry.rootNode.isDestroyed?.()) {
              this.animatedDrawingEntries.delete(id);
              continue;
            }
            const isDragging =
              this.activeTransformId === id || this.pendingDragId === id;
            const changed = applyDrawingAnimFrame(
              entry,
              obj,
              this.animElapsedSec,
              this.animationsPlaying,
              isDragging,
            );
            if (changed) {
              const layer = entry.rootNode.getLayer();
              if (layer === this.animDrawingLayer) anyAnimDrawChanged = true;
              else if (layer === this.fgLayer) anyFgChanged = true;
              else if (layer === this.bgLayer) anyBgChanged = true;
            }
          }
        }
      }

      if (anyBgChanged) this.bgLayer.batchDraw();
      if (anyAnimDrawChanged) this.animDrawingLayer.batchDraw();
      if (anyFgChanged) this.fgLayer.batchDraw();
      if (selectedAnimChanged && this.transformer.nodes().length > 0) {
        this.transformer.forceUpdate();
        this.overlayLayer.batchDraw();
      }

      // Stop RAF loop cleanly when paused or when nothing is animated (0% idle CPU)
      if (
        (!this.animationsPlaying &&
          !anyBgChanged &&
          !anyFgChanged &&
          !anyAnimDrawChanged) ||
        (!hasAnimatedSticker && this.animatedDrawingEntries.size === 0)
      ) {
        this.animLoop.stop();
      }
    });
  }

  setAnimationsPlaying(playing) {
    this.animationsPlaying = Boolean(playing);
    if (this.animationsPlaying) {
      this.drawAnimAccumMs = 999;
      this.ensureAnimLoopRunning();
    } else {
      // Immediately reset every animated sticker and animated drawing to rest state
      for (const node of this.nodesById.values()) {
        if (node.getAttr('animPart')) {
          resetNodeAnimationPose(node);
          node.getAttr('animPart').setAttr('isDirtyAnim', false);
        }
      }
      for (const [id, entry] of this.animatedDrawingEntries.entries()) {
        resetDrawingAnimEntry(entry, this.sync.state.objects[id]);
      }
      this.bgLayer.batchDraw();
      this.animDrawingLayer.batchDraw();
      this.fgLayer.batchDraw();
      if (this.transformer.nodes().length > 0) {
        this.transformer.forceUpdate();
        this.overlayLayer.batchDraw();
      }
      this.animLoop?.stop();
    }
  }

  initStage() {
    const Konva = window.Konva;
    const width = Math.max(this.containerEl.clientWidth, 300);
    const height = Math.max(this.containerEl.clientHeight, 300);

    this.stage = new Konva.Stage({
      container: this.containerEl,
      width,
      height,
      draggable: false,
    });

    // 1. Full-bleed paper background layer (seamless across 100% of available screen space)
    this.paperLayer = new Konva.Layer({listening: true});
    this.paperRect = new Konva.Rect({
      x: 0,
      y: 0,
      width: Math.max(this.boardWidth, width),
      height: Math.max(this.boardHeight, height),
      fill: this.backgroundColor,
      name: 'board-paper',
    });
    this.paperLayer.add(this.paperRect);

    // 2. Background stickers layer (behind drawings, unclipped for full-screen drawing)
    this.bgLayer = new Konva.Layer();

    // 3. Static drawing strokes/shapes/fills/eraser layer
    this.drawingLayer = new Konva.Layer();

    // 3b. Dedicated animated drawings layer (isolated so static strokes never repaint)
    this.animDrawingLayer = new Konva.Layer();

    // 4. Foreground stickers & text layer (above drawings)
    this.fgLayer = new Konva.Layer();

    // 5. Local-only overlay layer (never wiped by remote updates)
    this.overlayLayer = new Konva.Layer();
    this.draftGroup = new Konva.Group({
      listening: false,
    });
    const isTouch = this.isTouchDevice;
    this.transformer = new Konva.Transformer({
      anchorSize: isTouch ? 24 : 14,
      anchorCornerRadius: isTouch ? 12 : 7,
      anchorStroke: '#2563eb',
      anchorFill: '#ffffff',
      anchorStrokeWidth: isTouch ? 2.5 : 2,
      borderStroke: '#2563eb',
      borderStrokeWidth: isTouch ? 2.5 : 2,
      rotateAnchorOffset: isTouch ? 40 : 28,
      padding: isTouch ? 8 : 4,
      keepRatio: false,
      shouldOverdrawWholeArea: true,
      boundBoxFunc: (oldBox, newBox) => {
        if (Math.abs(newBox.width) < 16 || Math.abs(newBox.height) < 16) {
          return oldBox;
        }
        return newBox;
      },
    });
    this.transformer.on('mousedown touchstart', () => {
      this.isPointerPressed = true;
      this.pauseAnimationsForInteraction();
      if (!this.sync.canEdit() || this.tool !== 'select' || this.spacePanning) {
        return;
      }
      const ids =
        this.selectedIds.length > 0
          ? this.selectedIds
          : this.selectedId
            ? [this.selectedId]
            : [];
      for (const id of ids) {
        const selNode = this.nodesById.get(id);
        if (!selNode) continue;
        this.pressedIds.add(id);
        this.pendingDragId = id;
        const drawMeta = selNode.getAttr?.('drawAnimMeta');
        if (drawMeta && drawMeta.anim === 'wiggle') {
          const selObj = this.sync.state.objects[id];
          selNode.offsetX(0);
          selNode.offsetY(0);
          if (selObj?.transform) {
            selNode.rotation(selObj.transform.rotation || 0);
          }
          selNode.getLayer()?.batchDraw();
        }
      }
    });
    this.transformer.on('dblclick dbltap', (e) => {
      if (!this.sync.canEdit() || !this.selectedId) return;
      const obj = this.sync.state.objects[this.selectedId];
      if (obj && obj.type === 'text') {
        e.cancelBubble = true;
        this.openTextEditorForExisting(this.selectedId);
      }
    });
    this.marqueeRect = new Konva.Rect({
      visible: false,
      listening: false,
      stroke: '#2563eb',
      strokeWidth: 2,
      dash: [6, 4],
      fill: 'rgba(37, 99, 235, 0.14)',
      cornerRadius: 4,
    });
    this.selectionAreaBox = new Konva.Rect({
      visible: false,
      listening: false,
      stroke: '#2563eb',
      strokeWidth: 2,
      dash: [7, 5],
      fill: 'rgba(37, 99, 235, 0.08)',
      cornerRadius: 4,
    });
    this.eraseHoverBox = new Konva.Rect({
      visible: false,
      listening: false,
      stroke: '#ef4444',
      strokeWidth: 2,
      dash: [6, 4],
      fill: 'rgba(239, 68, 68, 0.08)',
      cornerRadius: 6,
    });
    this.overlayLayer.add(
      this.draftGroup,
      this.selectionAreaBox,
      this.marqueeRect,
      this.eraseHoverBox,
      this.transformer,
    );

    this.stage.add(
      this.paperLayer,
      this.bgLayer,
      this.drawingLayer,
      this.animDrawingLayer,
      this.fgLayer,
      this.overlayLayer,
    );
  }

  getLayerNode(layerName) {
    if (layerName === 'bg-stickers') return this.bgLayer;
    if (layerName === 'fg-stickers') return this.fgLayer;
    return this.drawingLayer;
  }

  getTargetLayerForObject(obj) {
    if (obj && obj.layer === 'drawing' && isAnimatedDrawingObj(obj)) {
      return this.animDrawingLayer;
    }
    return this.getLayerNode(obj?.layer);
  }

  observeResize() {
    this.resizeObserver = new ResizeObserver(() => {
      const w = this.containerEl.clientWidth;
      const h = this.containerEl.clientHeight;
      if (w > 0 && h > 0) {
        this.stage.width(w);
        this.stage.height(h);
        if (!this.userCustomCamera) {
          this.fitToScreen();
        } else {
          this.syncPaperToViewport();
          this.stage.batchDraw();
        }
      }
    });
    this.resizeObserver.observe(this.containerEl);
  }

  // ============================================
  // Tool & Camera API
  // ============================================
  setTool(nextTool) {
    this.cancelDraft();
    this.clearEraseHover();
    this.tool = nextTool;
    if (nextTool !== 'select') {
      this.selectObject(null);
    }
    this.updateNodeInteractivity();
    this.updateCursor();
  }

  setColor(hex) {
    this.color = hex;
  }

  setPaintMode(mode) {
    this.paintMode = mode === 'texture' ? 'texture' : 'color';
  }

  setBrushTexture(tileId) {
    if (getTileMeta(tileId)) {
      this.brushTexture = tileId;
    }
  }

  setBrushTextureStyle(tileStyle) {
    this.brushTextureStyle = normalizeTileStyle(tileStyle);
  }

  getActiveStrokeStyleProps() {
    if (this.paintMode === 'texture') {
      const tileMeta = getTileMeta(this.brushTexture);
      if (tileMeta) {
        return {
          stroke: tileMeta.fallbackColor,
          strokeTile: tileMeta.id,
          strokeTileStyle: this.brushTextureStyle,
        };
      }
    }
    return {stroke: this.color};
  }

  setBrushSize(px) {
    this.brushSize = px;
  }

  setEraserSize(px) {
    this.eraserSize = px;
  }

  setTextSize(px) {
    this.textSize = px;
  }

  setLineStyle(style) {
    this.lineStyle = style;
  }

  setShapeFillMode(mode) {
    this.shapeFillMode = mode;
  }

  setFillMode(mode) {
    this.fillMode = mode === 'color' ? 'color' : 'tile';
  }

  setFillTile(tileId) {
    if (getTileMeta(tileId)) {
      this.fillTile = tileId;
    }
  }

  setFillTileStyle(tileStyle) {
    this.fillTileStyle = normalizeTileStyle(tileStyle);
  }

  setFillTileScale(scale) {
    const n = Number(scale);
    if (Number.isFinite(n) && n >= 0.4 && n <= 2.5) {
      this.fillTileScale = n;
    }
  }

  setDrawAnim(anim) {
    this.drawAnim = normalizeDrawAnim(anim);
  }

  setDrawAnimColor2(hex) {
    if (hex) {
      this.drawAnimColor2 = hex;
    }
  }

  setDrawAnimSpeed(speed) {
    this.drawAnimSpeed = normalizeDrawAnimSpeed(speed);
  }

  setStampId(stampId) {
    this.stampId = normalizeStampId(stampId);
  }

  setStampSize(px) {
    const n = Number(px);
    if (Number.isFinite(n)) {
      this.stampSize = clamp(Math.round(n), 20, 400);
    }
  }

  setStampGap(gap) {
    const n = Number(gap);
    if (Number.isFinite(n)) {
      this.stampGap = clamp(n, 0.4, 2.0);
    }
  }

  getActiveDrawAnimStyle() {
    if (!this.drawAnim || this.drawAnim === 'none') return {};
    const extra = {
      drawAnim: this.drawAnim,
      drawAnimSpeed: this.drawAnimSpeed,
    };
    if (this.drawAnim === 'fade') {
      extra.drawAnimColor2 = this.drawAnimColor2;
    }
    return extra;
  }

  setSpacePanning(active) {
    if (this.spacePanning === active) return;
    this.spacePanning = active;
    if (active) this.clearEraseHover();
    this.updateNodeInteractivity();
    this.updateCursor();
  }

  clearEraseHover() {
    if (!this.hoveredEraseId && !this.eraseHoverBox?.visible()) return;
    this.hoveredEraseId = null;
    if (this.eraseHoverBox?.visible()) {
      this.eraseHoverBox.visible(false);
      this.overlayLayer.batchDraw();
    }
    this.updateCursor();
  }

  resolveAnimatedDrawingId(shape) {
    let cur = shape;
    while (cur && cur !== this.stage) {
      const id = cur.id?.();
      if (id && this.animatedDrawingEntries.has(id)) {
        return id;
      }
      cur = cur.getParent?.();
    }
    return null;
  }

  findAnimatedDrawingAtPointer(pointer) {
    if (!pointer || this.animatedDrawingEntries.size === 0) return null;
    const layers = [this.fgLayer, this.animDrawingLayer, this.bgLayer];
    const probe = (pt) => {
      for (const layer of layers) {
        const hit = layer.getIntersection(pt);
        if (hit) {
          const id = this.resolveAnimatedDrawingId(hit);
          if (id) return id;
        }
      }
      return null;
    };

    const direct = probe(pointer);
    if (direct) return direct;

    const r = clamp(this.eraserSize * this.getZoom() * 0.42, 6, 28);
    return (
      probe({x: pointer.x - r, y: pointer.y}) ||
      probe({x: pointer.x + r, y: pointer.y}) ||
      probe({x: pointer.x, y: pointer.y - r}) ||
      probe({x: pointer.x, y: pointer.y + r})
    );
  }

  updateEraseHover(pointer) {
    if (
      this.tool !== 'eraser' ||
      !this.sync.canEdit() ||
      this.spacePanning ||
      this.isPanning ||
      this.isDrawing
    ) {
      this.clearEraseHover();
      return;
    }

    const hitId = this.findAnimatedDrawingAtPointer(pointer);
    if (!hitId) {
      this.clearEraseHover();
      return;
    }

    const node = this.nodesById.get(hitId);
    if (!node || node.isDestroyed?.()) {
      this.clearEraseHover();
      return;
    }

    const box = node.getClientRect({relativeTo: this.stage});
    const zoom = Math.max(0.25, this.getZoom());
    const pad = 6 / zoom;
    const sw = 2 / zoom;
    this.eraseHoverBox.setAttrs({
      x: box.x - pad,
      y: box.y - pad,
      width: Math.max(12, box.width + pad * 2),
      height: Math.max(12, box.height + pad * 2),
      strokeWidth: sw,
      dash: [6 / zoom, 4 / zoom],
      visible: true,
    });
    this.hoveredEraseId = hitId;
    this.overlayLayer.batchDraw();
    this.updateCursor();
  }

  updateCursor() {
    const el = this.containerEl;
    if (this.isPanning) {
      el.style.cursor = 'grabbing';
      return;
    }
    if (this.tool === 'pan' || this.spacePanning) {
      el.style.cursor = 'grab';
      return;
    }
    if (!this.sync.canEdit()) {
      el.style.cursor = 'not-allowed';
      return;
    }
    if (this.tool === 'eraser' && this.hoveredEraseId) {
      el.style.cursor = 'pointer';
      return;
    }
    if (this.tool === 'select') {
      el.style.cursor = 'default';
    } else if (this.tool === 'text') {
      el.style.cursor = 'text';
    } else {
      el.style.cursor = 'crosshair';
    }
  }

  updateNodeInteractivity() {
    const canEdit = this.sync.canEdit();
    const canSelect = this.tool === 'select' && canEdit && !this.spacePanning;
    const canEraseAnim =
      this.tool === 'eraser' && canEdit && !this.spacePanning;
    for (const [id, node] of this.nodesById.entries()) {
      const obj = this.sync.state.objects[id];
      const selectable =
        canSelect && Boolean(obj) && obj.type !== 'eraser' && obj.type !== 'fill';
      const shouldListen =
        selectable ||
        (this.tool === 'fill' &&
          canEdit &&
          Boolean(obj) &&
          (obj.type === 'rect' || obj.type === 'ellipse')) ||
        (canEraseAnim && this.animatedDrawingEntries.has(id));

      // Avoid interrupting an active drag unless editing permission was revoked
      if ((!this.activeTransforms.has(id) && id !== this.activeTransformId) || !canEdit) {
        if (node.draggable() !== selectable) {
          node.draggable(selectable);
        }
      }
      if (node.listening() !== shouldListen) {
        node.listening(shouldListen);
      }
    }
    if (
      this.activeTransforms.size === 0 &&
      !this.activeTransformId &&
      this.transformer.nodes().length > 0
    ) {
      this.transformer.update();
    }
    if ((!canEdit || this.tool !== 'select') && this.hasSelection()) {
      this.selectObject(null);
    }
  }

  getZoom() {
    return this.stage.scaleX();
  }

  /**
   * Ensures `paperRect` always fills 100% of the visible stage viewport (even while zoomed/panned)
   * and keeps `boardWidth`/`boardHeight` expanded to cover the full available screen space so
   * users can draw, stamp, drag, and flood-fill all the way to every screen edge.
   */
  syncPaperToViewport() {
    if (!this.stage || !this.paperRect) return;
    const w = Math.max(this.stage.width(), 200);
    const h = Math.max(this.stage.height(), 200);
    const scale = this.stage.scaleX() || 1;
    const visLeft = -this.stage.x() / scale;
    const visTop = -this.stage.y() / scale;
    const visRight = (w - this.stage.x()) / scale;
    const visBottom = (h - this.stage.y()) / scale;

    // Expand logical board bounds safely to cover full screen space for flood-fill & export
    const targetW = clamp(Math.ceil(Math.max(this.boardWidth, visRight)), w, 3200);
    const targetH = clamp(Math.ceil(Math.max(this.boardHeight, visBottom)), h, 2400);
    this.boardWidth = targetW;
    this.boardHeight = targetH;

    const minX = Math.min(0, Math.floor(visLeft) - 8);
    const minY = Math.min(0, Math.floor(visTop) - 8);
    const maxX = Math.max(this.boardWidth, Math.ceil(visRight) + 8);
    const maxY = Math.max(this.boardHeight, Math.ceil(visBottom) + 8);

    this.paperRect.setAttrs({
      x: minX,
      y: minY,
      width: Math.max(100, maxX - minX),
      height: Math.max(100, maxY - minY),
    });
  }

  /**
   * Estimates the outer extent of existing objects on the board so saved/remote drawings
   * created on a larger monitor still fit completely when opened on a smaller viewport.
   */
  getContentExtent() {
    let maxX = 0;
    let maxY = 0;
    const objects = Object.values(this.sync?.state?.objects || {});
    for (const obj of objects) {
      if (!obj || obj.type === 'fill') continue;
      const t = obj.transform || {x: 0, y: 0, scaleX: 1, scaleY: 1};
      const ox = Number(t.x) || 0;
      const oy = Number(t.y) || 0;
      const sx = Math.abs(Number(t.scaleX) || 1);
      const sy = Math.abs(Number(t.scaleY) || 1);
      const d = obj.data || {};
      if (Array.isArray(d.points) && d.points.length >= 2) {
        const pad = Number(d.size) || Number(obj.style?.strokeWidth) || 24;
        for (let i = 0; i < d.points.length; i += 2) {
          const px = ox + d.points[i] * sx + pad;
          const py = oy + d.points[i + 1] * sy + pad;
          if (px > maxX) maxX = px;
          if (py > maxY) maxY = py;
        }
      } else {
        const w = (Number(d.width) || 160) * sx;
        const h = (Number(d.height) || 160) * sy;
        if (ox + w > maxX) maxX = ox + w;
        if (oy + h > maxY) maxY = oy + h;
      }
    }
    return {maxX, maxY};
  }

  setZoom(nextScale, anchorScreenPoint = null) {
    this.userCustomCamera = true;
    const clamped = clamp(nextScale, MIN_ZOOM, MAX_ZOOM);
    const oldScale = this.stage.scaleX();
    const center = anchorScreenPoint || {
      x: this.stage.width() / 2,
      y: this.stage.height() / 2,
    };

    const boardPoint = {
      x: (center.x - this.stage.x()) / oldScale,
      y: (center.y - this.stage.y()) / oldScale,
    };

    this.stage.scale({x: clamped, y: clamped});
    this.stage.position({
      x: center.x - boardPoint.x * clamped,
      y: center.y - boardPoint.y * clamped,
    });
    this.syncPaperToViewport();
    this.stage.batchDraw();
    this.onZoomChange?.(clamped);
  }

  zoomIn() {
    this.setZoom(this.getZoom() * 1.2);
  }

  zoomOut() {
    this.setZoom(this.getZoom() / 1.2);
  }

  resetZoom() {
    this.userCustomCamera = false;
    this.stage.scale({x: 1, y: 1});
    this.stage.position({x: 0, y: 0});
    this.syncPaperToViewport();
    this.stage.batchDraw();
    this.onZoomChange?.(1);
  }

  fitToScreen() {
    this.userCustomCamera = false;
    const w = Math.max(this.stage.width(), 200);
    const h = Math.max(this.stage.height(), 200);
    const {maxX, maxY} = this.getContentExtent();

    // If existing drawings extend beyond the current viewport, scale cleanly edge-to-edge with zero margin;
    // otherwise use crisp 1:1 full-screen canvas filling 100% of available space from (0, 0) to (w, h).
    let scale = 1;
    if (maxX > w || maxY > h) {
      scale = clamp(Math.min(w / Math.max(w, maxX), h / Math.max(h, maxY)), MIN_ZOOM, 1);
    }

    this.stage.scale({x: scale, y: scale});
    this.stage.position({x: 0, y: 0});
    this.boardWidth = Math.max(Math.ceil(w / scale), Math.ceil(maxX));
    this.boardHeight = Math.max(Math.ceil(h / scale), Math.ceil(maxY));
    this.syncPaperToViewport();
    this.stage.batchDraw();
    this.onZoomChange?.(scale);
  }

  screenToBoard(screenX, screenY) {
    const scale = this.stage.scaleX();
    return {
      x: (screenX - this.stage.x()) / scale,
      y: (screenY - this.stage.y()) / scale,
    };
  }

  clientToBoard(clientX, clientY) {
    const rect = this.containerEl.getBoundingClientRect();
    return this.screenToBoard(clientX - rect.left, clientY - rect.top);
  }

  boardToScreen(boardX, boardY) {
    const scale = this.stage.scaleX();
    return {
      x: boardX * scale + this.stage.x(),
      y: boardY * scale + this.stage.y(),
    };
  }

  getViewportCenterInBoard() {
    const pt = this.screenToBoard(this.stage.width() / 2, this.stage.height() / 2);
    return {
      x: clamp(pt.x, 120, this.boardWidth - 120),
      y: clamp(pt.y, 120, this.boardHeight - 120),
    };
  }

  // ============================================
  // State Rendering & Remote Patch Application
  // ============================================
  renderFullState(state) {
    const stageW = Math.max(this.stage?.width() || 0, 300);
    const stageH = Math.max(this.stage?.height() || 0, 300);
    this.boardWidth = Math.max(state.settings?.boardWidth || 0, stageW);
    this.boardHeight = Math.max(state.settings?.boardHeight || 0, stageH);
    this.applySettings(state.settings || {});

    const incomingIds = new Set(Object.keys(state.objects || {}));

    // Remove stale nodes
    for (const [id, node] of Array.from(this.nodesById.entries())) {
      if (!incomingIds.has(id)) {
        if (this.isObjectSelected(id)) this.selectObject(null);
        if (this.hoveredEraseId === id) this.clearEraseHover();
        node.destroy();
        this.nodesById.delete(id);
        this.animatedDrawingEntries.delete(id);
      }
    }

    // Upsert objects sorted by zIndex
    const sorted = Object.values(state.objects || {}).sort(
      (a, b) => (a.zIndex || 0) - (b.zIndex || 0),
    );
    for (const obj of sorted) {
      this.upsertNode(obj, false);
    }

    this.reorderAllLayers();
    this.updateNodeInteractivity();
    this.updateCursor();
    this.ensureAnimLoopRunning();
  }

  applyRemotePatch({upserts = [], deletes = [], settings = null}) {
    if (settings) {
      this.applySettings(settings);
    }

    for (const id of deletes) {
      if (this.isObjectSelected(id)) {
        this.selectObject(null);
      }
      if (this.hoveredEraseId === id) {
        this.clearEraseHover();
      }
      const node = this.nodesById.get(id);
      if (node) {
        node.destroy();
        this.nodesById.delete(id);
      }
      this.animatedDrawingEntries.delete(id);
    }

    let touchedLayers = false;
    for (const obj of upserts) {
      // Do not overwrite an object the local user is actively dragging/resizing
      if (
        obj.id === this.activeTransformId ||
        this.activeTransforms.has(obj.id) ||
        obj.id === this.pendingDragId
      ) {
        continue;
      }

      const existingNode = this.nodesById.get(obj.id);
      if (existingNode && this.tryPatchNodeTransformInPlace(existingNode, obj)) {
        touchedLayers = true;
        continue;
      }

      this.upsertNode(obj, false);
      touchedLayers = true;
    }

    if (touchedLayers) {
      this.reorderAllLayers();
    }

    if (
      this.selectedIds.length > 0 &&
      this.activeTransforms.size === 0 &&
      !this.activeTransformId
    ) {
      const liveNodes = this.selectedIds
        .map((id) => this.nodesById.get(id))
        .filter(Boolean);
      if (liveNodes.length > 0 && this.sync.canEdit()) {
        this.transformer.nodes(liveNodes);
        this.transformer.forceUpdate();
      } else if (!this.selectionAreaRect) {
        this.selectObject(null);
      }
    }

    this.updateNodeInteractivity();
    this.updateCursor();
    this.stage.batchDraw();
  }

  tryPatchNodeTransformInPlace(node, obj) {
    if (!node || node.isDestroyed?.()) return false;
    const targetLayer = this.getTargetLayerForObject(obj);
    if (node.getLayer() !== targetLayer) return false;
    if (node.getAttr('objType') !== obj.type) return false;

    const prevSig = node.getAttr('contentSignature');
    const nextSig = JSON.stringify({style: obj.style || {}, data: obj.data || {}});
    if (!prevSig || prevSig !== nextSig) return false;

    const t = obj.transform || {x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0};
    node.setAttrs({
      x: t.x || 0,
      y: t.y || 0,
      scaleX: t.scaleX ?? 1,
      scaleY: t.scaleY ?? 1,
      rotation: t.rotation || 0,
    });
    return true;
  }

  applySettings(settings) {
    if (settings.backgroundColor) {
      this.backgroundColor = settings.backgroundColor;
      this.paperRect.fill(this.backgroundColor);
      document.documentElement.style.setProperty('--board-bg', this.backgroundColor);
      this.syncPaperToViewport();
      this.paperLayer.batchDraw();
    }
    if (typeof settings.animationsPlaying === 'boolean') {
      this.setAnimationsPlaying(settings.animationsPlaying);
    }
    if (!this.sync.canEdit()) {
      this.cancelDraft();
      this.closeTextEditor(false);
      this.selectObject(null);
    }
    this.updateNodeInteractivity();
    this.updateCursor();
  }

  reorderAllLayers() {
    for (const layer of [
      this.bgLayer,
      this.drawingLayer,
      this.animDrawingLayer,
      this.fgLayer,
    ]) {
      const list = [];
      for (const [id, node] of this.nodesById.entries()) {
        if (node.getLayer() === layer) {
          const obj = this.sync.state.objects[id];
          list.push({node, z: obj?.zIndex || 0});
        }
      }
      list.sort((a, b) => a.z - b.z);
      list.forEach((entry, idx) => {
        entry.node.zIndex(idx);
      });
      layer.batchDraw();
    }
  }

  upsertNode(obj, redraw = true) {
    const targetLayer = this.getTargetLayerForObject(obj);
    const existing = this.nodesById.get(obj.id);
    if (existing) {
      existing.destroy();
      this.nodesById.delete(obj.id);
    }
    this.animatedDrawingEntries.delete(obj.id);

    const node = this.createKonvaNode(obj);
    if (!node) return null;

    node.id(obj.id);
    node.setAttr('objType', obj.type);
    node.setAttr(
      'contentSignature',
      JSON.stringify({style: obj.style || {}, data: obj.data || {}}),
    );
    this.attachNodeEvents(node, obj.id);

    targetLayer.add(node);
    this.nodesById.set(obj.id, node);

    const drawAnimMeta = node.getAttr('drawAnimMeta');
    if (drawAnimMeta) {
      this.animatedDrawingEntries.set(obj.id, drawAnimMeta);
      this.drawAnimAccumMs = 999;
      this.ensureAnimLoopRunning();
    }

    if (redraw) {
      this.reorderAllLayers();
    }
    return node;
  }

  createStyledShapeNode(Konva, shapeFactory, style) {
    const lineStyle = style.lineStyle || 'normal';
    const strokeTileMeta = style.strokeTile ? getTileMeta(style.strokeTile) : null;
    const strokeTileStyle = strokeTileMeta
      ? normalizeTileStyle(style.strokeTileStyle)
      : 'cartoon';
    const strokeColor =
      style.stroke || strokeTileMeta?.fallbackColor || '#1e293b';
    const strokePaint = strokeTileMeta
      ? getBrushTilePattern(strokeTileMeta.id, strokeTileStyle, 96) || strokeColor
      : strokeColor;
    const glowColor = strokeTileMeta ? strokeTileMeta.fallbackColor : strokeColor;
    const strokeWidth = style.strokeWidth || 6;

    let resultNode;
    if (lineStyle === 'glow') {
      const group = new Konva.Group();
      const outer = shapeFactory({
        stroke: strokePaint,
        strokeWidth,
        shadowColor: glowColor,
        shadowBlur: Math.max(10, strokeWidth * 2.4),
        shadowOpacity: 0.9,
        shadowEnabled: true,
      });
      const inner = shapeFactory({
        fill: undefined,
        fillPatternImage: undefined,
        stroke: 'rgba(255, 255, 255, 0.55)',
        strokeWidth: Math.max(1.5, strokeWidth * 0.32),
        listening: false,
      });
      group.add(outer, inner);
      resultNode = group;
    } else if (lineStyle === 'plastic') {
      const group = new Konva.Group();
      const base = shapeFactory({
        stroke: strokePaint,
        strokeWidth,
        shadowColor: 'rgba(15, 23, 42, 0.32)',
        shadowBlur: Math.max(4, strokeWidth * 0.55),
        shadowOffsetX: 1,
        shadowOffsetY: Math.max(2, strokeWidth * 0.28),
        shadowEnabled: true,
      });
      const gloss = shapeFactory({
        fill: undefined,
        fillPatternImage: undefined,
        stroke: 'rgba(255, 255, 255, 0.65)',
        strokeWidth: Math.max(1.5, strokeWidth * 0.28),
        x: -Math.max(1, strokeWidth * 0.14),
        y: -Math.max(1, strokeWidth * 0.18),
        listening: false,
      });
      group.add(base, gloss);
      resultNode = group;
    } else {
      resultNode = shapeFactory({
        stroke: strokePaint,
        strokeWidth,
      });
    }

    if (strokeTileMeta) {
      resultNode.setAttr('strokeTileId', strokeTileMeta.id);
      resultNode.setAttr('strokeTileStyle', strokeTileStyle);
    }
    return resultNode;
  }

  createDirectionalTexturedPathNode(
    Konva,
    {points, style, smooth = true, listening = true},
  ) {
    const tileMeta = getTileMeta(style.strokeTile);
    const tileId = tileMeta ? tileMeta.id : 'wood';
    const tileStyle = normalizeTileStyle(style.strokeTileStyle);
    const strokeWidth = Math.max(1.5, Number(style.strokeWidth) || 6);
    const lineStyle = style.lineStyle || 'normal';
    const glowColor = tileMeta?.fallbackColor || style.stroke || '#38bdf8';
    const hitStrokeW = Math.max(18, strokeWidth + 12);

    const shape = new Konva.Shape({
      listening,
      perfectDrawEnabled: false,
      stroke: '#000000',
      strokeWidth: hitStrokeW,
      lineCap: 'round',
      lineJoin: 'round',
      sceneFunc(context, s) {
        const pts = s.getAttr('strokePoints');
        if (!pts || pts.length < 2) return;
        drawDirectionalTexturedStroke(context._context, pts, {
          tileId,
          tileStyle,
          strokeWidth,
          lineStyle,
          glowColor,
          smooth,
          overrideColor: s.getAttr('overrideStrokeColor') || null,
        });
      },
      hitFunc(context, s) {
        const pts = s.getAttr('strokePoints');
        if (!pts || pts.length < 2) return;
        context.beginPath();
        context.moveTo(pts[0], pts[1]);
        if (pts.length === 2) {
          context.lineTo(pts[0] + 0.5, pts[1] + 0.5);
        } else {
          for (let i = 2; i < pts.length; i += 2) {
            context.lineTo(pts[i], pts[i + 1]);
          }
        }
        context.strokeShape(s);
      },
    });

    shape.setAttr('isDirectionalTexturedPath', true);
    shape.setAttr('strokePoints', points);
    shape.setAttr('strokeTileId', tileId);
    shape.setAttr('strokeTileStyle', tileStyle);
    shape.setAttr('overrideStrokeColor', null);

    shape.getSelfRect = () => {
      const pts = shape.getAttr('strokePoints') || [];
      const pad = strokeWidth * 0.7 + (lineStyle === 'glow' ? strokeWidth * 1.1 : 6);
      if (pts.length < 2) {
        return {x: -pad, y: -pad, width: pad * 2, height: pad * 2};
      }
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (let i = 0; i < pts.length; i += 2) {
        const x = pts[i];
        const y = pts[i + 1];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      return {
        x: minX - pad,
        y: minY - pad,
        width: Math.max(pad * 2, maxX - minX + pad * 2),
        height: Math.max(pad * 2, maxY - minY + pad * 2),
      };
    };

    return shape;
  }

  createKonvaNode(obj) {
    const Konva = window.Konva;
    const t = obj.transform || {x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0};
    const style = obj.style || {};
    const data = obj.data || {};

    let node = null;

    if (obj.type === 'stroke') {
      const points = Array.isArray(data.points) ? data.points : [];
      const minHit = this.isTouchDevice ? 28 : 16;
      const shapeFactory = (extra) =>
        new Konva.Line({
          points,
          tension: 0.4,
          lineCap: 'round',
          lineJoin: 'round',
          hitStrokeWidth: Math.max(minHit, (style.strokeWidth || 6) + 12),
          ...extra,
        });
      if (style.strokeTile && getTileMeta(style.strokeTile)) {
        node = this.createDirectionalTexturedPathNode(Konva, {
          points,
          style,
          smooth: true,
          listening: true,
        });
      } else {
        node = this.createStyledShapeNode(Konva, shapeFactory, style);
      }
      if (isAnimatedDrawingObj(obj)) {
        ({node} = enhanceNodeForDrawingAnimation(Konva, node, obj, shapeFactory));
      }
      if (style.strokeTile && getTileMeta(style.strokeTile)) {
        node.setAttr('strokeTileId', style.strokeTile);
        node.setAttr('strokeTileStyle', normalizeTileStyle(style.strokeTileStyle));
      }
    } else if (obj.type === 'animStampTrail') {
      const points = Array.isArray(data.points) ? data.points : [];
      const stampId = normalizeStampId(data.stampId);
      const stampSize = clamp(Number(data.size) || 56, 16, 420);
      const stampColor = style.color || style.stroke || '#000000';
      const half = stampSize / 2;
      const hitRadius = Math.max(12, stampSize * 0.45);

      let minX = 0;
      let minY = 0;
      let maxX = 0;
      let maxY = 0;
      if (points.length >= 2) {
        minX = Infinity;
        minY = Infinity;
        maxX = -Infinity;
        maxY = -Infinity;
        for (let i = 0; i < points.length; i += 2) {
          const px = points[i];
          const py = points[i + 1];
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
          if (py < minY) minY = py;
          if (py > maxY) maxY = py;
        }
      }

      // Deterministic phase offset & fallback seed per stroke id so separate trails shimmer naturally
      let hash = 0;
      const idStr = String(obj.id || '');
      for (let i = 0; i < idStr.length; i++) {
        hash = ((hash << 5) - hash + idStr.charCodeAt(i)) | 0;
      }
      const stampSeed = Number.isFinite(Number(data.seed))
        ? Math.floor(Number(data.seed))
        : Math.abs(hash) + 1;
      const originX = Number.isFinite(Number(data.originX)) ? Number(data.originX) : 0;
      const originY = Number.isFinite(Number(data.originY)) ? Number(data.originY) : 0;

      const shape = new Konva.Shape({
        sceneFunc(context, s) {
          const rawIdx = s.getAttr('stampFrameIdx');
          const frameIdx = typeof rawIdx === 'number' ? rawIdx : -1;
          drawAnimatedStampTrail(context._context, {
            stampId,
            color: stampColor,
            size: stampSize,
            points,
            frameIndex: frameIdx,
            seed: stampSeed,
            originX,
            originY,
          });
        },
        hitFunc(context, s) {
          context.beginPath();
          for (let i = 0; i < points.length; i += 2) {
            const px = points[i];
            const py = points[i + 1];
            context.moveTo(px + hitRadius, py);
            context.arc(px, py, hitRadius, 0, Math.PI * 2);
          }
          context.fillStrokeShape(s);
        },
        perfectDrawEnabled: false,
      });

      const rectPad = Math.max(half, stampSize * 1.35);
      shape.getSelfRect = () => ({
        x: minX - rectPad,
        y: minY - rectPad,
        width: Math.max(rectPad * 2, maxX - minX + rectPad * 2),
        height: Math.max(rectPad * 2, maxY - minY + rectPad * 2),
      });

      const stampMeta = getAnimatedStampMeta(stampId);
      shape.setAttr('stampFrameIdx', this.animationsPlaying ? 0 : -1);
      shape.setAttr('drawAnimMeta', {
        id: obj.id,
        type: 'animStampTrail',
        anim: 'stampTrail',
        speedMul: stampMeta.speedMul || 1,
        unboundedFrame: Boolean(stampMeta.starryField),
        phaseDeg: Math.abs(hash) % 360,
        rootNode: shape,
        lastStampFrame: -1,
        isDirty: false,
      });
      node = shape;
    } else if (obj.type === 'eraser') {
      if (data.rect && data.rect.width > 0 && data.rect.height > 0) {
        node = new Konva.Rect({
          width: data.rect.width,
          height: data.rect.height,
          fill: '#000000',
          globalCompositeOperation: 'destination-out',
          listening: false,
        });
      } else {
        node = new Konva.Line({
          points: Array.isArray(data.points) ? data.points : [],
          stroke: '#000000',
          strokeWidth: style.strokeWidth || 26,
          tension: 0.35,
          lineCap: 'round',
          lineJoin: 'round',
          globalCompositeOperation: 'destination-out',
          listening: false,
        });
      }
    } else if (obj.type === 'line') {
      const points = Array.isArray(data.points) ? data.points : [0, 0, 100, 0];
      const minHit = this.isTouchDevice ? 30 : 18;
      const shapeFactory = (extra) =>
        new Konva.Line({
          points,
          lineCap: 'round',
          lineJoin: 'round',
          hitStrokeWidth: Math.max(minHit, (style.strokeWidth || 6) + 12),
          ...extra,
        });
      if (style.strokeTile && getTileMeta(style.strokeTile)) {
        node = this.createDirectionalTexturedPathNode(Konva, {
          points,
          style,
          smooth: false,
          listening: true,
        });
      } else {
        node = this.createStyledShapeNode(Konva, shapeFactory, style);
      }
      if (isAnimatedDrawingObj(obj)) {
        ({node} = enhanceNodeForDrawingAnimation(Konva, node, obj, shapeFactory));
      }
      if (style.strokeTile && getTileMeta(style.strokeTile)) {
        node.setAttr('strokeTileId', style.strokeTile);
        node.setAttr('strokeTileStyle', normalizeTileStyle(style.strokeTileStyle));
      }
    } else if (obj.type === 'rect') {
      const width = Number(data.width) || 100;
      const height = Number(data.height) || 80;
      const minHit = this.isTouchDevice ? 28 : 16;
      const tileMeta = style.fillTile ? getTileMeta(style.fillTile) : null;
      const tileStyle = normalizeTileStyle(style.fillTileStyle);
      const tileScale = Number(style.fillTileScale) || 1;
      const fillAttrs = tileMeta
        ? {
            fill: undefined,
            fillPatternImage: getTileCanvas(tileMeta.id, tileStyle),
            fillPatternRepeat: 'repeat',
            fillPatternScale: {x: tileScale, y: tileScale},
          }
        : {
            fill:
              style.fill && style.fill !== 'transparent'
                ? style.fill
                : 'rgba(0,0,0,0)',
          };
      const shapeFactory = (extra) =>
        new Konva.Rect({
          width,
          height,
          cornerRadius: 6,
          ...fillAttrs,
          hitStrokeWidth: Math.max(minHit, (style.strokeWidth || 6) + 12),
          ...extra,
        });
      node = this.createStyledShapeNode(Konva, shapeFactory, style);
      if (isAnimatedDrawingObj(obj)) {
        ({node} = enhanceNodeForDrawingAnimation(Konva, node, obj, shapeFactory));
      }
      if (style.strokeTile && getTileMeta(style.strokeTile)) {
        node.setAttr('strokeTileId', style.strokeTile);
        node.setAttr('strokeTileStyle', normalizeTileStyle(style.strokeTileStyle));
      }
      if (tileMeta) {
        node.setAttr('fillTileId', tileMeta.id);
        node.setAttr('fillTileStyle', tileStyle);
        node.setAttr('fillTileScale', tileScale);
      }
    } else if (obj.type === 'ellipse') {
      const radiusX = Math.max(4, Number(data.radiusX) || 50);
      const radiusY = Math.max(4, Number(data.radiusY) || 40);
      const minHit = this.isTouchDevice ? 28 : 16;
      const tileMeta = style.fillTile ? getTileMeta(style.fillTile) : null;
      const tileStyle = normalizeTileStyle(style.fillTileStyle);
      const tileScale = Number(style.fillTileScale) || 1;
      const fillAttrs = tileMeta
        ? {
            fill: undefined,
            fillPatternImage: getTileCanvas(tileMeta.id, tileStyle),
            fillPatternRepeat: 'repeat',
            fillPatternScale: {x: tileScale, y: tileScale},
          }
        : {
            fill:
              style.fill && style.fill !== 'transparent'
                ? style.fill
                : 'rgba(0,0,0,0)',
          };
      const shapeFactory = (extra) =>
        new Konva.Ellipse({
          radiusX,
          radiusY,
          ...fillAttrs,
          hitStrokeWidth: Math.max(minHit, (style.strokeWidth || 6) + 12),
          ...extra,
        });
      node = this.createStyledShapeNode(Konva, shapeFactory, style);
      if (isAnimatedDrawingObj(obj)) {
        ({node} = enhanceNodeForDrawingAnimation(Konva, node, obj, shapeFactory));
      }
      if (style.strokeTile && getTileMeta(style.strokeTile)) {
        node.setAttr('strokeTileId', style.strokeTile);
        node.setAttr('strokeTileStyle', normalizeTileStyle(style.strokeTileStyle));
      }
      if (tileMeta) {
        node.setAttr('fillTileId', tileMeta.id);
        node.setAttr('fillTileStyle', tileStyle);
        node.setAttr('fillTileScale', tileScale);
      }
    } else if (obj.type === 'text') {
      const textTileMeta = style.fillTile ? getTileMeta(style.fillTile) : null;
      const textTileStyle = textTileMeta
        ? normalizeTileStyle(style.fillTileStyle)
        : 'cartoon';
      const textFillAttrs = textTileMeta
        ? {
            fill: undefined,
            fillPatternImage: getScaledTileCanvas(
              textTileMeta.id,
              textTileStyle,
              96,
            ),
            fillPatternRepeat: 'repeat',
          }
        : {
            fill: style.fill || '#0f172a',
          };
      node = new Konva.Text({
        text: String(data.text || ''),
        fontSize: Number(style.fontSize) || 36,
        fontFamily: "'Plus Jakarta Sans', 'Rubik', sans-serif",
        fontStyle: 'bold',
        ...textFillAttrs,
        padding: 4,
      });
      if (isAnimatedDrawingObj(obj)) {
        ({node} = enhanceNodeForDrawingAnimation(Konva, node, obj, null));
      }
      if (textTileMeta) {
        node.setAttr('fillTileId', textTileMeta.id);
        node.setAttr('fillTileStyle', textTileStyle);
      }
    } else if (obj.type === 'sticker') {
      const width = Number(data.width) || 180;
      const height = Number(data.height) || 180;
      const outerGroup = new Konva.Group({width, height});

      // Invisible hit area guarantees crisp Transformer bounds and easy kid taps
      const hitRect = new Konva.Rect({
        x: 0,
        y: 0,
        width,
        height,
        fill: 'rgba(0,0,0,0)',
        name: 'sticker-hit-rect',
      });
      outerGroup.add(hitRect);
      outerGroup.getClientRect = function (config) {
        return hitRect.getClientRect(config);
      };

      let animPart;
      if (data.isCharacter) {
        animPart = buildCharacterRig(Konva, {
          width,
          height,
          style: data.catalogStyle || 'cartoon',
          baseId: data.baseId || 'person',
        });
      } else {
        animPart = new Konva.Group({
          x: width / 2,
          y: height / 2,
          offsetX: width / 2,
          offsetY: height / 2,
          name: 'anim-part',
        });
        const imgNode = new Konva.Image({
          width,
          height,
        });
        this.loadImage(data.src).then((img) => {
          if (!imgNode.isDestroyed?.() && imgNode.getLayer()) {
            imgNode.image(img);
            imgNode.getLayer().batchDraw();
          }
        });
        animPart.add(imgNode);
      }

      animPart.setAttr('baseCenterX', width / 2);
      animPart.setAttr('baseCenterY', height / 2);
      outerGroup.add(animPart);
      outerGroup.setAttr('animPart', animPart);

      if (this.animationsPlaying && data.animation && data.animation !== 'none') {
        this.ensureAnimLoopRunning();
      }
      node = outerGroup;
    } else if (obj.type === 'fill') {
      const width = Number(data.width) || this.boardWidth;
      const height = Number(data.height) || this.boardHeight;
      const tileMeta = style.fillTile ? getTileMeta(style.fillTile) : null;
      const tileStyle = normalizeTileStyle(style.fillTileStyle);
      const tileScale = Number(style.fillTileScale) || 1;
      if (data.dataUrl) {
        const imgNode = new Konva.Image({
          width,
          height,
          listening: false,
        });
        if (tileMeta) {
          imgNode.setAttr('fillTileId', tileMeta.id);
          imgNode.setAttr('fillTileStyle', tileStyle);
          imgNode.setAttr('fillTileScale', tileScale);
        }
        this.loadImage(data.dataUrl).then((img) => {
          if (!imgNode.isDestroyed?.() && imgNode.getLayer()) {
            if (tileMeta) {
              const composite = buildTiledMaskCanvas({
                maskImg: img,
                width,
                height,
                tileId: tileMeta.id,
                tileStyle,
                offsetX: t.x || 0,
                offsetY: t.y || 0,
                tileScale,
              });
              imgNode.setAttr('flatMaskImg', img);
              imgNode.setAttr('tiledCompositeCanvas', composite);
              imgNode.image(composite);
            } else {
              imgNode.image(img);
            }
            imgNode.getLayer().batchDraw();
          }
        });
        node = imgNode;
      } else if (tileMeta) {
        node = new Konva.Rect({
          width,
          height,
          fillPatternImage: getTileCanvas(tileMeta.id, tileStyle),
          fillPatternRepeat: 'repeat',
          fillPatternScale: {x: tileScale, y: tileScale},
          listening: false,
        });
        node.setAttr('fillTileId', tileMeta.id);
        node.setAttr('fillTileStyle', tileStyle);
        node.setAttr('fillTileScale', tileScale);
      } else {
        node = new Konva.Rect({
          width,
          height,
          fill: style.fill || '#ffffff',
          listening: false,
        });
      }
    }

    if (!node) return null;

    node.setAttrs({
      x: t.x || 0,
      y: t.y || 0,
      scaleX: t.scaleX ?? 1,
      scaleY: t.scaleY ?? 1,
      rotation: t.rotation || 0,
    });

    return node;
  }

  loadImage(src) {
    if (!src) return Promise.reject(new Error('Missing image src'));
    const cached = this.imageCache.get(src);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      return Promise.resolve(cached);
    }
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        this.imageCache.set(src, img);
        resolve(img);
      };
      img.onerror = (err) => reject(err);
      img.src = src;
    });
  }

  absorbAnimationOffset(node) {
    const drawMeta = node?.getAttr?.('drawAnimMeta');
    if (drawMeta && drawMeta.anim === 'wiggle') {
      const obj = this.sync.state.objects[drawMeta.id];
      node.offsetX(0);
      node.offsetY(0);
      if (obj?.transform) {
        node.rotation(obj.transform.rotation || 0);
      }
      drawMeta.lastWiggleStep = -1;
      node.getLayer()?.batchDraw();
    }

    const animPart = node?.getAttr?.('animPart');
    if (!animPart) return;
    const baseX = animPart.getAttr('baseCenterX') ?? 0;
    const baseY = animPart.getAttr('baseCenterY') ?? 0;
    const localDx = (animPart.x() || 0) - baseX;
    const localDy = (animPart.y() || 0) - baseY;

    if (Math.abs(localDx) > 0.5 || Math.abs(localDy) > 0.5) {
      const sx = node.scaleX() || 1;
      const sy = node.scaleY() || 1;
      const rad = ((node.rotation() || 0) * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const scaledX = localDx * sx;
      const scaledY = localDy * sy;
      const parentDx = scaledX * cos - scaledY * sin;
      const parentDy = scaledX * sin + scaledY * cos;

      node.x(clamp(node.x() + parentDx, -60, this.boardWidth - 20));
      node.y(clamp(node.y() + parentDy, -60, this.boardHeight - 20));
    }

    if (animPart.getAttr('isDirtyAnim')) {
      resetNodeAnimationPose(node);
      animPart.setAttr('isDirtyAnim', false);
      node.getLayer()?.batchDraw();
      if (this.transformer.nodes().includes(node)) {
        this.transformer.forceUpdate();
        this.overlayLayer.batchDraw();
      }
    }
  }

  attachNodeEvents(node, objId) {
    node.on('mousedown touchstart', (e) => {
      this.isPointerPressed = true;
      this.pauseAnimationsForInteraction();
      if (!this.sync.canEdit()) return;
      if (this.tool === 'select' && !this.spacePanning) {
        e.cancelBubble = true;
        this.pressedIds.add(objId);
        this.pendingDragId = objId;
        const pressedObj = this.sync.state.objects[objId];
        if (pressedObj?.type !== 'sticker') {
          this.absorbAnimationOffset(node);
        }
        // If clicking an object already inside a multi/area selection, keep the group intact so user can drag all of it!
        if (
          this.selectedIds.includes(objId) &&
          (this.selectedIds.length > 1 || this.selectionAreaRect)
        ) {
          for (const id of this.selectedIds) {
            this.pressedIds.add(id);
          }
          return;
        }
        this.selectObject(objId);
      } else if (this.tool === 'fill') {
        const obj = this.sync.state.objects[objId];
        if (obj && (obj.type === 'rect' || obj.type === 'ellipse')) {
          e.cancelBubble = true;
          this.fillVectorShape(objId);
        }
      }
    });

    node.on('dblclick dbltap', (e) => {
      if (!this.sync.canEdit()) return;
      const obj = this.sync.state.objects[objId];
      if (obj && obj.type === 'text') {
        e.cancelBubble = true;
        this.openTextEditorForExisting(objId);
      }
    });

    node.on('dragstart transformstart', () => {
      if (!this.sync.canEdit()) return;
      this.activeTransformId = objId;
      this.pauseAnimationsForInteraction();
      // Moving the selected objects moves them away from the static dashed area rectangle
      if (this.selectionAreaRect) {
        this.selectionAreaRect = null;
        this.selectionAreaBox.visible(false);
        this.overlayLayer.batchDraw();
      }
      const drawMeta = node.getAttr?.('drawAnimMeta');
      const current = this.sync.state.objects[objId];
      if (drawMeta && drawMeta.anim === 'wiggle' && current?.transform) {
        node.offsetX(0);
        node.offsetY(0);
        node.rotation(current.transform.rotation || 0);
        drawMeta.lastWiggleStep = -1;
      }
      if (current && !this.activeTransforms.has(objId)) {
        this.activeTransforms.set(objId, deepClone(current));
      }
      this.transformBeforeSnapshot = current ? deepClone(current) : null;
    });

    node.on('dragmove transform', () => {
      if (!this.sync.canEdit()) return;
      const now = Date.now();
      if (now - this.lastLiveEmitAt >= 90) {
        this.lastLiveEmitAt = now;
        this.emitActiveTransforms(false);
      }
    });

    node.on('dragend transformend', () => {
      this.isPointerPressed = false;
      this.pressedIds.delete(objId);
      this.pendingDragId = null;
      if (!this.sync.canEdit()) {
        this.activeTransforms.delete(objId);
        if (this.activeTransforms.size === 0) {
          this.activeTransformId = null;
          this.transformBeforeSnapshot = null;
        }
        this.ensureAnimLoopRunning();
        return;
      }
      const before = this.activeTransforms.get(objId) || this.transformBeforeSnapshot;
      this.activeTransforms.delete(objId);
      const updated = this.buildUpdatedTransformObject(objId, node);
      if (updated && before) {
        this.pendingTransformCommits.set(objId, {
          before,
          after: deepClone(updated),
        });
      }
      if (this.activeTransforms.size === 0) {
        this.activeTransformId = null;
        this.transformBeforeSnapshot = null;
      }
      if (!this.transformFlushScheduled) {
        this.transformFlushScheduled = true;
        queueMicrotask(() => this.flushPendingTransformCommits());
      }
      this.ensureAnimLoopRunning();
    });
  }

  buildUpdatedTransformObject(objId, node) {
    const existing = this.sync.state.objects[objId];
    if (!existing) return null;
    return {
      ...existing,
      version: (existing.version || 1) + 1,
      transform: {
        x: Math.round(node.x() * 100) / 100,
        y: Math.round(node.y() * 100) / 100,
        scaleX: Math.round(node.scaleX() * 1000) / 1000,
        scaleY: Math.round(node.scaleY() * 1000) / 1000,
        rotation: Math.round(node.rotation() * 100) / 100,
      },
    };
  }

  emitActiveTransforms(finalize) {
    const upserts = [];
    for (const id of this.activeTransforms.keys()) {
      const node = this.nodesById.get(id);
      if (!node) continue;
      const updated = this.buildUpdatedTransformObject(id, node);
      if (updated) upserts.push(updated);
    }
    if (upserts.length > 0) {
      this.sync.commitLocalPatch({upserts});
    }
    if (finalize) {
      this.notifySelectionState();
    }
  }

  flushPendingTransformCommits() {
    this.transformFlushScheduled = false;
    if (this.pendingTransformCommits.size === 0) return;
    const entries = Array.from(this.pendingTransformCommits.values());
    this.pendingTransformCommits.clear();

    const upserts = entries.map((e) => e.after);
    this.sync.commitLocalPatch({upserts});
    if (entries.length === 1) {
      this.pushHistory({
        kind: 'update',
        before: entries[0].before,
        after: deepClone(entries[0].after),
      });
    } else {
      this.pushHistory({
        kind: 'batch',
        updates: entries.map((e) => ({
          before: e.before,
          after: deepClone(e.after),
        })),
      });
    }
    this.notifySelectionState();
  }

  emitNodeTransform(objId, node, finalize) {
    const updated = this.buildUpdatedTransformObject(objId, node);
    if (!updated) return null;
    this.sync.commitLocalPatch({upserts: [updated]});
    if (finalize) {
      this.notifySelectionState();
    }
    return updated;
  }

  // ============================================
  // Stage Pointer & Touch Interaction
  // ============================================
  bindStageEvents() {
    // Wheel zoom
    this.stage.on('wheel', (e) => {
      e.evt.preventDefault();
      const pointer = this.stage.getPointerPosition();
      if (!pointer) return;
      const factor = e.evt.deltaY > 0 ? 1 / 1.12 : 1.12;
      this.setZoom(this.getZoom() * factor, pointer);
    });

    // Prevent iPadOS/Safari native page pinch gestures on the drawing canvas
    const preventSafariGesture = (e) => {
      e.preventDefault();
    };
    this.containerEl.addEventListener('gesturestart', preventSafariGesture, {passive: false});
    this.containerEl.addEventListener('gesturechange', preventSafariGesture, {passive: false});
    this.containerEl.addEventListener('gestureend', preventSafariGesture, {passive: false});

    // Two-finger pinch zoom & pan on touch devices (cancels stray single-finger strokes cleanly)
    this.containerEl.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length >= 2) {
          e.preventDefault();
          this.isPinching = true;
          this.pauseAnimationsForInteraction();
          this.cancelDraft();
          const [t1, t2] = [e.touches[0], e.touches[1]];
          const rect = this.containerEl.getBoundingClientRect();
          const p1 = {x: t1.clientX - rect.left, y: t1.clientY - rect.top};
          const p2 = {x: t2.clientX - rect.left, y: t2.clientY - rect.top};
          this.lastPinchDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
          this.lastPinchCenter = {x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2};
        }
      },
      {passive: false},
    );

    this.containerEl.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length !== 2) {
          if (this.isPinching) {
            e.preventDefault();
          }
          return;
        }
        e.preventDefault();
        this.isPinching = true;
        this.pauseAnimationsForInteraction();
        this.cancelDraft();

        const [t1, t2] = [e.touches[0], e.touches[1]];
        const rect = this.containerEl.getBoundingClientRect();
        const p1 = {x: t1.clientX - rect.left, y: t1.clientY - rect.top};
        const p2 = {x: t2.clientX - rect.left, y: t2.clientY - rect.top};
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const center = {x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2};

        if (this.lastPinchDist > 0 && this.lastPinchCenter) {
          const oldScale = this.stage.scaleX();
          const nextScale = clamp(
            oldScale * (dist / this.lastPinchDist),
            MIN_ZOOM,
            MAX_ZOOM,
          );
          const boardPt = {
            x: (this.lastPinchCenter.x - this.stage.x()) / oldScale,
            y: (this.lastPinchCenter.y - this.stage.y()) / oldScale,
          };
          this.userCustomCamera = true;
          this.stage.scale({x: nextScale, y: nextScale});
          this.stage.position({
            x: center.x - boardPt.x * nextScale,
            y: center.y - boardPt.y * nextScale,
          });
          this.syncPaperToViewport();
          this.stage.batchDraw();
          this.onZoomChange?.(nextScale);
        }

        this.lastPinchDist = dist;
        this.lastPinchCenter = center;
      },
      {passive: false},
    );

    this.containerEl.addEventListener('touchend', (e) => {
      if (e.touches.length < 2) {
        this.lastPinchDist = 0;
        this.lastPinchCenter = null;
      }
      if (e.touches.length === 0) {
        this.isPinching = false;
        this.ensureAnimLoopRunning();
      }
    });

    this.containerEl.addEventListener('touchcancel', () => {
      this.isPinching = false;
      this.lastPinchDist = 0;
      this.lastPinchCenter = null;
      this.ensureAnimLoopRunning();
    });

    this.stage.on('mousedown touchstart', (e) => {
      this.isPointerPressed = true;
      this.pauseAnimationsForInteraction();
      // Ignore multi-touch or remaining finger lifting out of pinch-zoom
      if (this.isPinching || (e.evt.touches && e.evt.touches.length > 1)) {
        this.cancelDraft();
        return;
      }

      const pointer = this.stage.getPointerPosition();
      if (!pointer) return;

      // Middle mouse button or Pan tool or Space key => pan camera
      const isMiddleBtn = e.evt.button === 1;
      if (isMiddleBtn || this.tool === 'pan' || this.spacePanning) {
        this.isPanning = true;
        this.panStartPointer = pointer;
        this.panStartStagePos = {x: this.stage.x(), y: this.stage.y()};
        this.updateCursor();
        return;
      }

      // Close inline text editor if clicking stage outside
      if (this.activeTextEdit) {
        this.closeTextEditor(true);
        return;
      }

      // Check edit permission (teacher always ok; student blocked when paused)
      if (!this.sync.canEdit()) {
        this.onToast?.('Рисование приостановлено учителем');
        return;
      }

      if (this.tool === 'select') {
        const clickedEmpty =
          e.target === this.stage || e.target === this.paperRect;
        if (clickedEmpty) {
          this.selectObject(null);
          const startPt = this.screenToBoard(pointer.x, pointer.y);
          this.isMarqueeSelecting = true;
          this.marqueeStart = startPt;
          this.marqueeRect.setAttrs({
            x: startPt.x,
            y: startPt.y,
            width: 0,
            height: 0,
            visible: true,
          });
          this.overlayLayer.batchDraw();
        }
        return;
      }

      const boardPt = this.screenToBoard(pointer.x, pointer.y);

      if (this.tool === 'text') {
        this.openTextEditorAt(boardPt);
        return;
      }

      if (this.tool === 'fill') {
        this.runFloodFillAt(boardPt);
        return;
      }

      if (this.tool === 'eraser') {
        const hitId = this.findAnimatedDrawingAtPointer(pointer);
        if (hitId) {
          this.clearEraseHover();
          this.deleteObject(hitId);
          this.isErasingAnimated = true;
          return;
        }
        this.startDraft('eraser', boardPt);
        return;
      }

      if (
        this.tool === 'pen' ||
        this.tool === 'stamp' ||
        this.tool === 'line' ||
        this.tool === 'rect' ||
        this.tool === 'ellipse'
      ) {
        this.startDraft(this.tool, boardPt);
      }
    });

    this.stage.on('mousemove touchmove', (e) => {
      if (this.isPinching || (e.evt.touches && e.evt.touches.length > 1)) return;
      const pointer = this.stage.getPointerPosition();
      if (!pointer) return;

      if (this.isPanning && this.panStartPointer && this.panStartStagePos) {
        this.userCustomCamera = true;
        this.stage.position({
          x: this.panStartStagePos.x + (pointer.x - this.panStartPointer.x),
          y: this.panStartStagePos.y + (pointer.y - this.panStartPointer.y),
        });
        this.syncPaperToViewport();
        this.stage.batchDraw();
        return;
      }

      if (this.isMarqueeSelecting && this.marqueeStart) {
        const pt = this.screenToBoard(pointer.x, pointer.y);
        const x = Math.min(this.marqueeStart.x, pt.x);
        const y = Math.min(this.marqueeStart.y, pt.y);
        const width = Math.abs(pt.x - this.marqueeStart.x);
        const height = Math.abs(pt.y - this.marqueeStart.y);
        this.marqueeRect.setAttrs({x, y, width, height, visible: true});
        this.overlayLayer.batchDraw();
        return;
      }

      if (this.isErasingAnimated) {
        const hitId = this.findAnimatedDrawingAtPointer(pointer);
        if (hitId) {
          this.deleteObject(hitId);
        }
        return;
      }

      if (this.isDrawing) {
        if (this.draftType === 'eraser') {
          const hitId = this.findAnimatedDrawingAtPointer(pointer);
          if (hitId) {
            this.deleteObject(hitId);
          }
        }
        const boardPt = this.screenToBoard(pointer.x, pointer.y);
        this.updateDraft(boardPt);
        return;
      }

      if (this.tool === 'eraser') {
        this.updateEraseHover(pointer);
      }
    });

    this.stage.on('mouseleave', () => {
      this.clearEraseHover();
    });

    const endInteraction = (evt) => {
      if (evt?.type === 'touchend' && evt.touches && evt.touches.length > 0) {
        return;
      }
      this.isPointerPressed = false;
      this.pressedIds.clear();
      this.pendingDragId = null;
      this.isErasingAnimated = false;
      if (this.isMarqueeSelecting) {
        const rect = {
          x: this.marqueeRect.x(),
          y: this.marqueeRect.y(),
          width: this.marqueeRect.width(),
          height: this.marqueeRect.height(),
        };
        this.isMarqueeSelecting = false;
        this.marqueeStart = null;
        this.marqueeRect.visible(false);
        this.overlayLayer.batchDraw();
        if (rect.width >= 6 && rect.height >= 6) {
          this.selectArea(rect);
        }
      }
      if (this.isPanning) {
        this.isPanning = false;
        this.panStartPointer = null;
        this.panStartStagePos = null;
        this.updateCursor();
      }
      if (this.isDrawing) {
        this.finishDraft();
      }
      if (this.tool === 'eraser') {
        const ptr = this.stage.getPointerPosition();
        if (ptr) this.updateEraseHover(ptr);
      }
      this.ensureAnimLoopRunning();
    };

    this.stage.on('mouseup touchend touchcancel', (e) => endInteraction(e?.evt));
    window.addEventListener('mouseup', endInteraction);
    window.addEventListener('touchend', endInteraction);
    window.addEventListener('touchcancel', endInteraction);
    window.addEventListener('blur', () => endInteraction(null));
  }

  // ============================================
  // Draft Drawing (Isolated from Remote Sync!)
  // ============================================
  startDraft(tool, pt) {
    this.cancelDraft();
    const Konva = window.Konva;
    this.isDrawing = true;
    this.draftType = tool;
    this.draftStart = pt;

    if (tool === 'pen') {
      const strokeStyleProps = this.getActiveStrokeStyleProps();
      this.draftPoints = [pt.x, pt.y, pt.x + 0.1, pt.y + 0.1];
      const draftStyle = {
        ...strokeStyleProps,
        strokeWidth: this.brushSize,
        lineStyle: this.lineStyle,
      };
      if (strokeStyleProps.strokeTile && getTileMeta(strokeStyleProps.strokeTile)) {
        this.draftNode = this.createDirectionalTexturedPathNode(Konva, {
          points: this.draftPoints,
          style: draftStyle,
          smooth: true,
          listening: false,
        });
      } else {
        this.draftNode = this.createStyledShapeNode(
          Konva,
          (extra) =>
            new Konva.Line({
              points: this.draftPoints,
              tension: 0.4,
              lineCap: 'round',
              lineJoin: 'round',
              listening: false,
              ...extra,
            }),
          draftStyle,
        );
      }
      this.draftGroup.add(this.draftNode);
      this.overlayLayer.batchDraw();
    } else if (tool === 'stamp') {
      const rx = Math.round(pt.x * 10) / 10;
      const ry = Math.round(pt.y * 10) / 10;
      this.draftPoints = [rx, ry];
      this.draftStampCarry = 0;
      this.draftStampSeed = Math.floor(Math.random() * 2147483646) + 1;
      this.draftLastPointer = {x: pt.x, y: pt.y};
      const stampId = this.stampId;
      const stampColor = this.color;
      const stampSize = this.stampSize;
      const draftSeed = this.draftStampSeed;
      const self = this;
      this.draftNode = new Konva.Shape({
        listening: false,
        perfectDrawEnabled: false,
        sceneFunc(context) {
          drawAnimatedStampTrail(context._context, {
            stampId,
            color: stampColor,
            size: stampSize,
            points: self.draftPoints,
            frameIndex: 0,
            previewCycle: true,
            seed: draftSeed,
          });
        },
      });
      this.draftGroup.add(this.draftNode);
      this.overlayLayer.batchDraw();
    } else if (tool === 'eraser') {
      this.draftPoints = [pt.x, pt.y, pt.x + 0.1, pt.y + 0.1];
      this.draftNode = new Konva.Line({
        id: '__local_draft_eraser',
        points: this.draftPoints,
        stroke: '#000000',
        strokeWidth: this.eraserSize,
        tension: 0.35,
        lineCap: 'round',
        lineJoin: 'round',
        globalCompositeOperation: 'destination-out',
        listening: false,
      });
      this.drawingLayer.add(this.draftNode);
      this.drawingLayer.batchDraw();
    } else if (tool === 'line') {
      const strokeStyleProps = this.getActiveStrokeStyleProps();
      this.draftPoints = [pt.x, pt.y, pt.x, pt.y];
      const draftStyle = {
        ...strokeStyleProps,
        strokeWidth: this.brushSize,
        lineStyle: this.lineStyle,
      };
      if (strokeStyleProps.strokeTile && getTileMeta(strokeStyleProps.strokeTile)) {
        this.draftNode = this.createDirectionalTexturedPathNode(Konva, {
          points: this.draftPoints,
          style: draftStyle,
          smooth: false,
          listening: false,
        });
      } else {
        this.draftNode = this.createStyledShapeNode(
          Konva,
          (extra) =>
            new Konva.Line({
              points: this.draftPoints,
              lineCap: 'round',
              lineJoin: 'round',
              listening: false,
              ...extra,
            }),
          draftStyle,
        );
      }
      this.draftGroup.add(this.draftNode);
      this.overlayLayer.batchDraw();
    } else if (tool === 'rect') {
      const strokeStyleProps = this.getActiveStrokeStyleProps();
      const fillAttrs = this.resolveShapeFillAttrs();
      this.draftNode = this.createStyledShapeNode(
        Konva,
        (extra) =>
          new Konva.Rect({
            width: 1,
            height: 1,
            cornerRadius: 6,
            ...fillAttrs,
            listening: false,
            ...extra,
          }),
        {
          ...strokeStyleProps,
          strokeWidth: this.brushSize,
          lineStyle: this.lineStyle,
        },
      );
      this.draftNode.position({x: pt.x, y: pt.y});
      this.draftGroup.add(this.draftNode);
      this.overlayLayer.batchDraw();
    } else if (tool === 'ellipse') {
      const strokeStyleProps = this.getActiveStrokeStyleProps();
      const fillAttrs = this.resolveShapeFillAttrs();
      this.draftNode = this.createStyledShapeNode(
        Konva,
        (extra) =>
          new Konva.Ellipse({
            radiusX: 1,
            radiusY: 1,
            ...fillAttrs,
            listening: false,
            ...extra,
          }),
        {
          ...strokeStyleProps,
          strokeWidth: this.brushSize,
          lineStyle: this.lineStyle,
        },
      );
      this.draftNode.position({x: pt.x, y: pt.y});
      this.draftGroup.add(this.draftNode);
      this.overlayLayer.batchDraw();
    }
  }

  resolveShapeFill() {
    if (this.shapeFillMode === 'solid') {
      if (this.paintMode === 'texture') {
        return getTileMeta(this.brushTexture)?.fallbackColor || this.color;
      }
      return this.color;
    }
    if (this.shapeFillMode === 'tint') {
      const baseColor =
        this.paintMode === 'texture'
          ? getTileMeta(this.brushTexture)?.fallbackColor || this.color
          : this.color;
      return hexToRgba(baseColor, this.paintMode === 'texture' ? 0.28 : 0.22);
    }
    if (this.shapeFillMode === 'tile') {
      return getTileMeta(this.fillTile)?.fallbackColor || this.color;
    }
    return undefined;
  }

  resolveShapeFillAttrs() {
    if (this.shapeFillMode === 'tile') {
      const tileMeta = getTileMeta(this.fillTile);
      if (tileMeta) {
        return {
          fill: undefined,
          fillPatternImage: getTileCanvas(tileMeta.id, this.fillTileStyle),
          fillPatternRepeat: 'repeat',
          fillPatternScale: {x: this.fillTileScale, y: this.fillTileScale},
        };
      }
    }
    if (this.shapeFillMode === 'solid' && this.paintMode === 'texture') {
      const tileMeta = getTileMeta(this.brushTexture);
      if (tileMeta) {
        return {
          fill: undefined,
          fillPatternImage: getTileCanvas(tileMeta.id, this.brushTextureStyle),
          fillPatternRepeat: 'repeat',
          fillPatternScale: {x: 0.75, y: 0.75},
        };
      }
    }
    return {fill: this.resolveShapeFill()};
  }

  resolveShapeTileStyleProps() {
    if (this.shapeFillMode === 'tile') {
      return {
        fillTile: this.fillTile,
        fillTileStyle: this.fillTileStyle,
        fillTileScale: this.fillTileScale,
      };
    }
    if (this.shapeFillMode === 'solid' && this.paintMode === 'texture') {
      const tileMeta = getTileMeta(this.brushTexture);
      if (tileMeta) {
        return {
          fillTile: tileMeta.id,
          fillTileStyle: this.brushTextureStyle,
          fillTileScale: 0.75,
        };
      }
    }
    return {};
  }

  updateDraft(pt) {
    if (!this.draftNode || !this.draftStart) return;

    if (this.draftType === 'pen' || this.draftType === 'eraser') {
      const len = this.draftPoints.length;
      const lastX = this.draftPoints[len - 2];
      const lastY = this.draftPoints[len - 1];
      if (Math.hypot(pt.x - lastX, pt.y - lastY) < 2) return;
      this.draftPoints.push(
        Math.round(pt.x * 10) / 10,
        Math.round(pt.y * 10) / 10,
      );
      this.applyPointsToDraftNode(this.draftPoints);
      if (this.draftType === 'eraser') {
        this.drawingLayer.batchDraw();
      } else {
        this.overlayLayer.batchDraw();
      }
    } else if (this.draftType === 'stamp') {
      const prev = this.draftLastPointer || {
        x: this.draftPoints[this.draftPoints.length - 2],
        y: this.draftPoints[this.draftPoints.length - 1],
      };
      const dx = pt.x - prev.x;
      const dy = pt.y - prev.y;
      const segDist = Math.hypot(dx, dy);
      if (segDist < 1) return;

      const stepPx = Math.max(10, this.stampSize * this.stampGap);
      let remaining = segDist + this.draftStampCarry;
      let cursor = stepPx - this.draftStampCarry;
      let added = false;
      const MAX_STAMPS_PER_STROKE = 420;

      while (remaining >= stepPx && this.draftPoints.length < MAX_STAMPS_PER_STROKE * 2) {
        const ratio = clamp(cursor / segDist, 0, 1);
        const sx = prev.x + dx * ratio;
        const sy = prev.y + dy * ratio;
        this.draftPoints.push(
          Math.round(sx * 10) / 10,
          Math.round(sy * 10) / 10,
        );
        remaining -= stepPx;
        cursor += stepPx;
        added = true;
      }

      this.draftStampCarry = remaining;
      this.draftLastPointer = {x: pt.x, y: pt.y};
      if (added) {
        this.overlayLayer.batchDraw();
      }
    } else if (this.draftType === 'line') {
      this.draftPoints = [this.draftStart.x, this.draftStart.y, pt.x, pt.y];
      this.applyPointsToDraftNode(this.draftPoints);
      this.overlayLayer.batchDraw();
    } else if (this.draftType === 'rect') {
      const x = Math.min(this.draftStart.x, pt.x);
      const y = Math.min(this.draftStart.y, pt.y);
      const w = Math.max(2, Math.abs(pt.x - this.draftStart.x));
      const h = Math.max(2, Math.abs(pt.y - this.draftStart.y));
      this.draftNode.position({x, y});
      this.forEachChildOrSelf(this.draftNode, (shape) => {
        shape.width(w);
        shape.height(h);
      });
      this.overlayLayer.batchDraw();
    } else if (this.draftType === 'ellipse') {
      const cx = (this.draftStart.x + pt.x) / 2;
      const cy = (this.draftStart.y + pt.y) / 2;
      const rx = Math.max(2, Math.abs(pt.x - this.draftStart.x) / 2);
      const ry = Math.max(2, Math.abs(pt.y - this.draftStart.y) / 2);
      this.draftNode.position({x: cx, y: cy});
      this.forEachChildOrSelf(this.draftNode, (shape) => {
        shape.radiusX(rx);
        shape.radiusY(ry);
      });
      this.overlayLayer.batchDraw();
    }
  }

  forEachChildOrSelf(node, fn) {
    if (node.getClassName() === 'Group') {
      for (const child of node.getChildren()) {
        fn(child);
      }
    } else {
      fn(node);
    }
  }

  applyPointsToDraftNode(points) {
    this.forEachChildOrSelf(this.draftNode, (shape) => {
      if (shape.getAttr?.('isDirectionalTexturedPath')) {
        shape.setAttr('strokePoints', points);
      } else {
        shape.points(points);
      }
    });
  }

  finishDraft() {
    const type = this.draftType;
    const node = this.draftNode;
    const pts = this.draftPoints;
    const start = this.draftStart;
    const draftGeom =
      node && (type === 'rect' || type === 'ellipse')
        ? this.getDraftGeometry(node)
        : null;

    this.cancelDraft();
    if (!node || !type || !this.sync.canEdit()) return;

    const zIndex = this.nextZIndex('drawing');
    const drawAnimStyle = this.getActiveDrawAnimStyle();
    const strokeStyleProps = this.getActiveStrokeStyleProps();
    let newObj = null;

    if (type === 'pen' && pts.length >= 4) {
      // Normalize points relative to bounding box origin so selection/transform rotates cleanly
      const {minX, minY, relPoints} = this.normalizePoints(pts);
      newObj = {
        id: createId('stk'),
        type: 'stroke',
        version: 1,
        layer: 'drawing',
        zIndex,
        transform: {x: minX, y: minY, scaleX: 1, scaleY: 1, rotation: 0},
        style: {
          ...strokeStyleProps,
          strokeWidth: this.brushSize,
          lineStyle: this.lineStyle,
          ...drawAnimStyle,
        },
        data: {points: relPoints},
      };
    } else if (type === 'stamp' && pts.length >= 2) {
      const prunedPts = this.pruneSelfOverlappingStampPoints(pts, this.stampSize);
      const {minX, minY, relPoints} = this.normalizePoints(prunedPts);
      newObj = {
        id: createId('stp'),
        type: 'animStampTrail',
        version: 1,
        layer: 'drawing',
        zIndex,
        transform: {x: minX, y: minY, scaleX: 1, scaleY: 1, rotation: 0},
        style: {
          color: this.color,
        },
        data: {
          stampId: this.stampId,
          size: this.stampSize,
          points: relPoints,
          seed: this.draftStampSeed || Math.floor(Math.random() * 2147483646) + 1,
          originX: minX,
          originY: minY,
        },
      };
    } else if (type === 'eraser' && pts.length >= 4) {
      newObj = {
        id: createId('ers'),
        type: 'eraser',
        version: 1,
        layer: 'drawing',
        zIndex,
        transform: {x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0},
        style: {
          strokeWidth: this.eraserSize,
        },
        data: {points: pts},
      };
    } else if (type === 'line' && pts.length === 4) {
      if (Math.hypot(pts[2] - pts[0], pts[3] - pts[1]) < 4) return;
      const {minX, minY, relPoints} = this.normalizePoints(pts);
      newObj = {
        id: createId('lin'),
        type: 'line',
        version: 1,
        layer: 'drawing',
        zIndex,
        transform: {x: minX, y: minY, scaleX: 1, scaleY: 1, rotation: 0},
        style: {
          ...strokeStyleProps,
          strokeWidth: this.brushSize,
          lineStyle: this.lineStyle,
          ...drawAnimStyle,
        },
        data: {points: relPoints},
      };
    } else if (type === 'rect' && start && draftGeom) {
      const box = draftGeom;
      if (box.width < 6 && box.height < 6) return;
      const tileStyle = this.resolveShapeTileStyleProps();
      newObj = {
        id: createId('rct'),
        type: 'rect',
        version: 1,
        layer: 'drawing',
        zIndex,
        transform: {x: box.x, y: box.y, scaleX: 1, scaleY: 1, rotation: 0},
        style: {
          ...strokeStyleProps,
          strokeWidth: this.brushSize,
          fill: this.resolveShapeFill() || 'transparent',
          ...tileStyle,
          lineStyle: this.lineStyle,
          ...drawAnimStyle,
        },
        data: {width: box.width, height: box.height},
      };
    } else if (type === 'ellipse' && start && draftGeom) {
      const box = draftGeom;
      if (box.radiusX < 4 && box.radiusY < 4) return;
      const tileStyle = this.resolveShapeTileStyleProps();
      newObj = {
        id: createId('elp'),
        type: 'ellipse',
        version: 1,
        layer: 'drawing',
        zIndex,
        transform: {x: box.x, y: box.y, scaleX: 1, scaleY: 1, rotation: 0},
        style: {
          ...strokeStyleProps,
          strokeWidth: this.brushSize,
          fill: this.resolveShapeFill() || 'transparent',
          ...tileStyle,
          lineStyle: this.lineStyle,
          ...drawAnimStyle,
        },
        data: {radiusX: box.radiusX, radiusY: box.radiusY},
      };
    }

    if (newObj) {
      this.createLocalObject(newObj);
      if (isAnimatedDrawingObj(newObj) && !this.animationsPlaying) {
        this.onToast?.('Нажмите «Играть» сверху, чтобы запустить анимации!');
      }
    }
  }

  getDraftGeometry(node) {
    const first =
      node.getClassName() === 'Group' ? node.getChildren()[0] : node;
    return {
      x: Math.round(node.x() * 10) / 10,
      y: Math.round(node.y() * 10) / 10,
      width: first?.width ? Math.round(first.width() * 10) / 10 : 0,
      height: first?.height ? Math.round(first.height() * 10) / 10 : 0,
      radiusX: first?.radiusX ? Math.round(first.radiusX() * 10) / 10 : 0,
      radiusY: first?.radiusY ? Math.round(first.radiusY() * 10) / 10 : 0,
    };
  }

  normalizePoints(pts) {
    let minX = Infinity;
    let minY = Infinity;
    for (let i = 0; i < pts.length; i += 2) {
      if (pts[i] < minX) minX = pts[i];
      if (pts[i + 1] < minY) minY = pts[i + 1];
    }
    minX = Math.round(minX * 10) / 10;
    minY = Math.round(minY * 10) / 10;
    const relPoints = [];
    for (let i = 0; i < pts.length; i += 2) {
      relPoints.push(
        Math.round((pts[i] - minX) * 10) / 10,
        Math.round((pts[i + 1] - minY) * 10) / 10,
      );
    }
    return {minX, minY, relPoints};
  }

  cancelDraft() {
    if (this.draftNode) {
      this.draftNode.destroy();
      this.draftNode = null;
      this.overlayLayer.batchDraw();
      this.drawingLayer.batchDraw();
    }
    this.isDrawing = false;
    this.draftType = null;
    this.draftPoints = [];
    this.draftStart = null;
    this.draftStampCarry = 0;
    this.draftLastPointer = null;
  }

  // ============================================
  // Fill Bucket (Vector Shapes + Flood Fill + Tiles)
  // ============================================
  fillVectorShape(objId) {
    const existing = this.sync.state.objects[objId];
    if (!existing) return;
    const before = deepClone(existing);
    const nextStyle = {...existing.style};

    if (this.fillMode === 'tile') {
      const tileMeta = getTileMeta(this.fillTile);
      nextStyle.fill = tileMeta?.fallbackColor || this.color;
      nextStyle.fillTile = this.fillTile;
      nextStyle.fillTileStyle = this.fillTileStyle;
      nextStyle.fillTileScale = this.fillTileScale;
    } else {
      nextStyle.fill = this.color;
      delete nextStyle.fillTile;
      delete nextStyle.fillTileStyle;
      delete nextStyle.fillTileScale;
    }

    const updated = {
      ...existing,
      version: (existing.version || 1) + 1,
      style: nextStyle,
    };
    this.sync.commitLocalPatch({upserts: [updated]});
    this.upsertNode(updated, true);
    this.updateNodeInteractivity();
    this.pushHistory({
      kind: 'update',
      before,
      after: deepClone(updated),
    });
  }

  /**
   * Temporarily flattens all tile-textured nodes on drawingLayer into uniform
   * solid colors while rasterizing boundaries for flood fill, so internal tile
   * details (like clouds in Sky or blades in Grass) never block a subsequent fill.
   */
  withFlatTileNodes(fn) {
    const restorers = [];
    const candidates = [
      ...this.drawingLayer.getChildren(),
      ...this.animDrawingLayer.getChildren(),
    ];
    for (const node of candidates) {
      const tileId = node.getAttr('fillTileId');
      if (!tileId) continue;

      if (node.getClassName() === 'Image') {
        const flatMask = node.getAttr('flatMaskImg');
        const tiledCanvas = node.getAttr('tiledCompositeCanvas');
        if (flatMask && tiledCanvas) {
          node.image(flatMask);
          restorers.push(() => node.image(tiledCanvas));
        }
      } else {
        const primary =
          node.getAttr('drawAnimMeta')?.primaryShape ||
          (node.getClassName() === 'Group' ? node.getChildren()[0] : node);
        if (primary && typeof primary.fillPatternImage === 'function') {
          const prevImg = primary.fillPatternImage();
          const prevScale = primary.fillPatternScale();
          const prevFill = primary.fill();
          primary.fillPatternImage(null);
          primary.fill(getTileFlatCss(tileId));
          restorers.push(() => {
            primary.fill(prevFill);
            primary.fillPatternImage(prevImg);
            if (prevScale) primary.fillPatternScale(prevScale);
          });
        }
      }
    }

    try {
      return fn();
    } finally {
      for (const restore of restorers) {
        restore();
      }
    }
  }

  /**
   * Computes zIndex for a new flood-fill region so fills stack chronologically
   * above earlier fills and below pen/shape outlines, unless an eraser sits
   * higher (in which case the new fill must render above the old eraser).
   */
  computeFillZIndex() {
    let maxFillZ = -Infinity;
    let minStrokeZ = Infinity;
    let maxEraserZ = -Infinity;

    for (const obj of Object.values(this.sync.state.objects)) {
      if (obj.layer !== 'drawing' || typeof obj.zIndex !== 'number') continue;
      if (obj.type === 'fill') {
        if (obj.zIndex > maxFillZ) maxFillZ = obj.zIndex;
      } else if (obj.type === 'eraser') {
        if (obj.zIndex > maxEraserZ) maxEraserZ = obj.zIndex;
      } else {
        if (obj.zIndex < minStrokeZ) minStrokeZ = obj.zIndex;
      }
    }

    // If an eraser exists on the drawing layer, place new fills above it so they aren't cut out
    if (maxEraserZ > -Infinity) {
      return this.nextZIndex('drawing');
    }

    if (maxFillZ === -Infinity) {
      return Math.min(-100000, minStrokeZ - 100000);
    }

    if (maxFillZ + 1 < minStrokeZ) {
      return maxFillZ + 1;
    }

    if (maxFillZ < minStrokeZ) {
      return (maxFillZ + minStrokeZ) / 2;
    }

    return this.nextZIndex('drawing');
  }

  runFloodFillAt(boardPt) {
    const bx = Math.floor(boardPt.x);
    const by = Math.floor(boardPt.y);
    if (bx < 0 || by < 0 || bx >= this.boardWidth || by >= this.boardHeight) {
      return;
    }

    const w = Math.round(this.boardWidth * FLOOD_SCALE);
    const h = Math.round(this.boardHeight * FLOOD_SCALE);
    const sx = clamp(Math.floor(bx * FLOOD_SCALE), 0, w - 1);
    const sy = clamp(Math.floor(by * FLOOD_SCALE), 0, h - 1);

    // Rasterize drawingLayer cleanly into offscreen canvas with flat tile masks
    const offscreen = document.createElement('canvas');
    offscreen.width = w;
    offscreen.height = h;
    const ctx = offscreen.getContext('2d', {willReadFrequently: true});
    if (!ctx) return;

    const rasterOpts = {
      x: this.stage.x(),
      y: this.stage.y(),
      width: this.boardWidth * this.stage.scaleX(),
      height: this.boardHeight * this.stage.scaleY(),
      pixelRatio: FLOOD_SCALE / this.stage.scaleX(),
    };
    this.withFlatTileNodes(() => {
      const drawingCanvas = this.drawingLayer.toCanvas(rasterOpts);
      ctx.drawImage(drawingCanvas, 0, 0, w, h);
      if (this.animDrawingLayer.getChildren().length > 0) {
        const opacityRestorers = [];
        for (const child of this.animDrawingLayer.getChildren()) {
          const prevOpacity = child.opacity();
          if (prevOpacity < 0.99) {
            child.opacity(1);
            opacityRestorers.push(() => child.opacity(prevOpacity));
          }
        }
        try {
          const animCanvas = this.animDrawingLayer.toCanvas(rasterOpts);
          ctx.drawImage(animCanvas, 0, 0, w, h);
        } finally {
          for (const restore of opacityRestorers) {
            restore();
          }
        }
      }
    });

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    const startIdx = (sy * w + sx) * 4;
    const targetR = data[startIdx];
    const targetG = data[startIdx + 1];
    const targetB = data[startIdx + 2];
    const targetA = data[startIdx + 3];

    const isTileFill = this.fillMode === 'tile';
    const tileMeta = isTileFill ? getTileMeta(this.fillTile) : null;
    const [fillR, fillG, fillB] = tileMeta
      ? tileMeta.flatMaskColor
      : hexToRgbBytes(this.color);

    // Skip redundant fill if clicking an area already filled with the exact same color or same tile+scale
    if (
      targetA > 240 &&
      Math.abs(targetR - fillR) < 6 &&
      Math.abs(targetG - fillG) < 6 &&
      Math.abs(targetB - fillB) < 6
    ) {
      if (!tileMeta) return;
      const topMatchingFill = Object.values(this.sync.state.objects)
        .filter(
          (o) =>
            o.type === 'fill' &&
            o.layer === 'drawing' &&
            o.style?.fillTile === tileMeta.id,
        )
        .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))[0];
      if (
        topMatchingFill &&
        normalizeTileStyle(topMatchingFill.style?.fillTileStyle) === this.fillTileStyle &&
        (Number(topMatchingFill.style?.fillTileScale) || 1) === this.fillTileScale
      ) {
        return;
      }
    }

    const tolerance = 32;
    const matchesTarget = (idx) => {
      if (targetA < 20) {
        return data[idx + 3] < 45;
      }
      return (
        Math.abs(data[idx] - targetR) <= tolerance &&
        Math.abs(data[idx + 1] - targetG) <= tolerance &&
        Math.abs(data[idx + 2] - targetB) <= tolerance &&
        Math.abs(data[idx + 3] - targetA) <= tolerance
      );
    };

    const visited = new Uint8Array(w * h);
    const outCanvas = document.createElement('canvas');
    outCanvas.width = w;
    outCanvas.height = h;
    const outCtx = outCanvas.getContext('2d');
    const outData = outCtx.createImageData(w, h);
    const outBytes = outData.data;

    const stack = [sx, sy];
    let minX = sx;
    let maxX = sx;
    let minY = sy;
    let maxY = sy;
    let filledPixels = 0;

    while (stack.length > 0) {
      const y = stack.pop();
      let x = stack.pop();

      while (x >= 0 && !visited[y * w + x] && matchesTarget((y * w + x) * 4)) {
        x--;
      }
      x++;

      let spanAbove = false;
      let spanBelow = false;

      while (x < w && !visited[y * w + x] && matchesTarget((y * w + x) * 4)) {
        const pos = y * w + x;
        visited[pos] = 1;
        const p4 = pos * 4;
        outBytes[p4] = fillR;
        outBytes[p4 + 1] = fillG;
        outBytes[p4 + 2] = fillB;
        outBytes[p4 + 3] = 255;

        filledPixels++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;

        if (y > 0) {
          const upMatch =
            !visited[(y - 1) * w + x] && matchesTarget(((y - 1) * w + x) * 4);
          if (!spanAbove && upMatch) {
            stack.push(x, y - 1);
            spanAbove = true;
          } else if (spanAbove && !upMatch) {
            spanAbove = false;
          }
        }

        if (y < h - 1) {
          const downMatch =
            !visited[(y + 1) * w + x] && matchesTarget(((y + 1) * w + x) * 4);
          if (!spanBelow && downMatch) {
            stack.push(x, y + 1);
            spanBelow = true;
          } else if (spanBelow && !downMatch) {
            spanBelow = false;
          }
        }
        x++;
      }
    }

    if (filledPixels < 4) return;

    const zIndex = this.computeFillZIndex();
    const fillStyle = tileMeta
      ? {
          fill: tileMeta.fallbackColor,
          fillTile: tileMeta.id,
          fillTileStyle: this.fillTileStyle,
          fillTileScale: this.fillTileScale,
        }
      : {fill: this.color};

    // If virtually the entire board matched (no large enclosed regions), store lightweight rect
    const totalPixels = w * h;
    if (filledPixels / totalPixels > 0.985) {
      const bgFillObj = {
        id: createId('fil'),
        type: 'fill',
        version: 1,
        layer: 'drawing',
        zIndex,
        transform: {x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0},
        style: fillStyle,
        data: {width: this.boardWidth, height: this.boardHeight},
      };
      this.createLocalObject(bgFillObj);
      return;
    }

    // Crop tight bounding box with 1px bleed to prevent hairline gaps against strokes
    const cropX = Math.max(0, minX - 1);
    const cropY = Math.max(0, minY - 1);
    const cropW = Math.min(w - cropX, maxX - minX + 3);
    const cropH = Math.min(h - cropY, maxY - minY + 3);

    outCtx.putImageData(outData, 0, 0);
    const cropped = document.createElement('canvas');
    cropped.width = cropW;
    cropped.height = cropH;
    const cctx = cropped.getContext('2d');
    cctx.drawImage(outCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

    // Lightweight 1-color silhouette PNG (tile pattern is composited at full resolution on render)
    const dataUrl = cropped.toDataURL('image/png');

    const fillObj = {
      id: createId('fil'),
      type: 'fill',
      version: 1,
      layer: 'drawing',
      zIndex,
      transform: {
        x: cropX / FLOOD_SCALE,
        y: cropY / FLOOD_SCALE,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
      },
      style: fillStyle,
      data: {
        width: cropW / FLOOD_SCALE,
        height: cropH / FLOOD_SCALE,
        dataUrl,
      },
    };
    this.createLocalObject(fillObj);
  }

  // ============================================
  // Inline Text Tool
  // ============================================
  bindTextEditorEvents() {
    this.textCommitBtn.addEventListener('click', () => this.closeTextEditor(true));
    this.textCancelBtn.addEventListener('click', () => this.closeTextEditor(false));
    this.textEditorInputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.closeTextEditor(false);
      } else if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.closeTextEditor(true);
      }
    });
  }

  openTextEditorAt(boardPt) {
    const screenPt = this.boardToScreen(boardPt.x, boardPt.y);
    this.activeTextEdit = {
      mode: 'create',
      boardPt,
    };
    const previewColor =
      this.paintMode === 'texture'
        ? getTileMeta(this.brushTexture)?.fallbackColor || this.color
        : this.color;
    this.showTextOverlay(screenPt, '', this.textSize, previewColor);
  }

  openTextEditorForExisting(objId) {
    const obj = this.sync.state.objects[objId];
    if (!obj || obj.type !== 'text') return;
    const screenPt = this.boardToScreen(obj.transform.x, obj.transform.y);
    this.activeTextEdit = {
      mode: 'edit',
      objId,
      before: deepClone(obj),
    };
    this.showTextOverlay(
      screenPt,
      obj.data?.text || '',
      obj.style?.fontSize || 36,
      obj.style?.fill || this.color,
    );
  }

  showTextOverlay(screenPt, initialText, fontSize, color) {
    const stageW = this.containerEl.clientWidth;
    const stageH = this.containerEl.clientHeight;
    const maxTop = this.isTouchDevice
      ? Math.max(12, Math.min(stageH - 120, Math.round(stageH * 0.44)))
      : Math.max(12, stageH - 110);
    const left = clamp(screenPt.x, 12, Math.max(12, stageW - 240));
    const top = clamp(screenPt.y, 12, maxTop);

    this.textEditorWrapEl.style.left = `${left}px`;
    this.textEditorWrapEl.style.top = `${top}px`;
    this.textEditorInputEl.value = initialText;
    this.textEditorInputEl.style.fontSize = `${clamp(fontSize * this.getZoom(), 16, 44)}px`;
    this.textEditorInputEl.style.color = color;
    this.textEditorWrapEl.classList.remove('is-hidden');
    setTimeout(() => {
      this.textEditorInputEl.focus();
      this.textEditorInputEl.select();
    }, 10);
  }

  closeTextEditor(commit) {
    if (!this.activeTextEdit) return;
    const edit = this.activeTextEdit;
    const text = this.textEditorInputEl.value.trim();
    this.activeTextEdit = null;
    this.textEditorWrapEl.classList.add('is-hidden');

    if (!commit || !this.sync.canEdit()) return;

    if (edit.mode === 'create' && text) {
      const textTileMeta =
        this.paintMode === 'texture' ? getTileMeta(this.brushTexture) : null;
      const textTileProps = textTileMeta
        ? {
            fill: textTileMeta.fallbackColor,
            fillTile: textTileMeta.id,
            fillTileStyle: this.brushTextureStyle,
          }
        : {fill: this.color};
      const obj = {
        id: createId('txt'),
        type: 'text',
        version: 1,
        layer: 'fg-stickers',
        zIndex: this.nextZIndex('fg-stickers'),
        transform: {
          x: Math.round(edit.boardPt.x),
          y: Math.round(edit.boardPt.y),
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
        },
        style: {
          ...textTileProps,
          fontSize: this.textSize,
          ...this.getActiveDrawAnimStyle(),
        },
        data: {text},
      };
      this.createLocalObject(obj);
      if (isAnimatedDrawingObj(obj) && !this.animationsPlaying) {
        this.onToast?.('Нажмите «Играть» сверху, чтобы запустить анимации!');
      }
      this.onToolAutoSwitch?.('select');
      this.selectObject(obj.id);
    } else if (edit.mode === 'edit') {
      const existing = this.sync.state.objects[edit.objId];
      if (!existing) return;
      if (!text) {
        this.deleteObject(edit.objId);
        return;
      }
      const updated = {
        ...existing,
        version: (existing.version || 1) + 1,
        data: {...existing.data, text},
      };
      this.sync.commitLocalPatch({upserts: [updated]});
      this.upsertNode(updated, true);
      this.updateNodeInteractivity();
      this.pushHistory({
        kind: 'update',
        before: edit.before,
        after: deepClone(updated),
      });
    }
  }

  // ============================================
  // Stickers Placement from Existing Catalog DB
  // ============================================
  async placeCatalogSticker(item, options = {}) {
    if (!this.sync.canEdit()) {
      this.onToast?.('Рисование приостановлено учителем');
      return;
    }

    const src = item.fileUrl || `/assets/drawing/${String(item.file || '').replace(/^\/+/, '')}`;
    const targetSize = clamp(Number(options.size) || 180, 60, 480);
    const layer = options.layer === 'bg-stickers' ? 'bg-stickers' : 'fg-stickers';

    let width = targetSize;
    let height = targetSize;
    try {
      const img = await this.loadImage(src);
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        const ratio = img.naturalWidth / img.naturalHeight;
        if (ratio >= 1) {
          width = targetSize;
          height = Math.round(targetSize / ratio);
        } else {
          height = targetSize;
          width = Math.round(targetSize * ratio);
        }
      }
    } catch {
      this.onToast?.(`Не удалось загрузить стикер: ${item.file || item.id}`);
      return;
    }

    let centerPt;
    if (typeof options.clientX === 'number' && typeof options.clientY === 'number') {
      centerPt = this.clientToBoard(options.clientX, options.clientY);
    } else {
      const base = this.getViewportCenterInBoard();
      const offset = (this.placeOffsetCounter % 5) * 24 - 48;
      this.placeOffsetCounter += 1;
      centerPt = {x: base.x + offset, y: base.y + offset};
    }

    const x = clamp(Math.round(centerPt.x - width / 2), 16, this.boardWidth - width - 16);
    const y = clamp(Math.round(centerPt.y - height / 2), 16, this.boardHeight - height - 16);

    const isCharacter = Boolean(item.isCharacter);
    const defaultAnimation = inferDefaultAnimation(item);

    const stickerObj = {
      id: createId('pic'),
      type: 'sticker',
      version: 1,
      layer,
      zIndex: this.nextZIndex(layer),
      transform: {x, y, scaleX: 1, scaleY: 1, rotation: 0},
      style: {},
      data: {
        catalogId: item.id,
        baseId: item.baseId || '',
        catalogStyle: item.style || '',
        src,
        name: item.name || {},
        width,
        height,
        isCharacter,
        animation: defaultAnimation,
      },
    };

    this.createLocalObject(stickerObj);
    this.onToolAutoSwitch?.('select');
    this.selectObject(stickerObj.id);
    if (defaultAnimation !== 'none') {
      if (!this.animationsPlaying) {
        this.sync.setAnimationsPlaying(true);
        this.setAnimationsPlaying(true);
        this.onAnimationsPlayingChange?.(true);
      } else {
        this.ensureAnimLoopRunning();
      }
    }
  }

  setSelectedAnimation(animationId) {
    const obj = this.getSelectedObject();
    if (!obj || obj.type !== 'sticker' || !this.sync.canEdit()) return;
    if ((obj.data?.animation || 'none') === animationId) return;

    const before = deepClone(obj);
    const updated = {
      ...obj,
      version: (obj.version || 1) + 1,
      data: {
        ...obj.data,
        animation: animationId,
      },
    };
    this.sync.commitLocalPatch({upserts: [updated]});

    const node = this.nodesById.get(updated.id);
    if (node) {
      if (animationId === 'none') {
        resetNodeAnimationPose(node);
        node.getAttr('animPart')?.setAttr('isDirtyAnim', false);
        node.getLayer()?.batchDraw();
        if (this.transformer.nodes().includes(node)) {
          this.transformer.forceUpdate();
          this.overlayLayer.batchDraw();
        }
      } else {
        if (!this.animationsPlaying) {
          this.sync.setAnimationsPlaying(true);
          this.setAnimationsPlaying(true);
          this.onAnimationsPlayingChange?.(true);
        } else {
          this.ensureAnimLoopRunning();
        }
      }
    }

    this.onSelectionChange?.(updated);
    this.pushHistory({
      kind: 'update',
      before,
      after: deepClone(updated),
    });
  }

  // ============================================
  // Selection, Marquee Area, Layering, Duplicate & Delete
  // ============================================
  isObjectSelected(id) {
    return this.selectedId === id || this.selectedIds.includes(id);
  }

  hasSelection() {
    return Boolean(
      this.selectedId || this.selectedIds.length > 0 || this.selectionAreaRect,
    );
  }

  getNodeBoardBox(node) {
    if (!node || !this.stage) return {x: 0, y: 0, width: 0, height: 0};
    return node.getClientRect({relativeTo: this.stage});
  }

  notifySelectionState() {
    if (this.selectionAreaRect || this.selectedIds.length > 1) {
      this.onSelectionChange?.({
        isAreaSelection: Boolean(this.selectionAreaRect),
        isMultiSelection: this.selectedIds.length > 1,
        count: this.selectedIds.length,
        rect: this.selectionAreaRect,
      });
      return;
    }
    this.onSelectionChange?.(this.getSelectedObject());
  }

  selectObject(objId) {
    const hadSelection = this.hasSelection();
    this.selectionAreaRect = null;
    if (this.selectionAreaBox?.visible()) {
      this.selectionAreaBox.visible(false);
    }

    if (!objId || !this.sync.canEdit()) {
      this.selectedId = null;
      this.selectedIds = [];
      if (this.transformer.nodes().length > 0) {
        this.transformer.nodes([]);
      }
      this.overlayLayer.batchDraw();
      this.onSelectionChange?.(null);
      if (hadSelection) {
        this.ensureAnimLoopRunning();
      }
      return;
    }

    const node = this.nodesById.get(objId);
    const obj = this.sync.state.objects[objId];
    if (!node || !obj) {
      this.selectedId = null;
      this.selectedIds = [];
      if (this.transformer.nodes().length > 0) {
        this.transformer.nodes([]);
      }
      this.overlayLayer.batchDraw();
      this.onSelectionChange?.(null);
      if (hadSelection) {
        this.ensureAnimLoopRunning();
      }
      return;
    }

    const alreadyAttached =
      this.selectedId === objId &&
      this.selectedIds.length === 1 &&
      this.transformer.nodes().length === 1 &&
      this.transformer.nodes()[0] === node;
    this.selectedId = objId;
    this.selectedIds = [objId];
    this.transformer.keepRatio(
      obj.type === 'sticker' || obj.type === 'animStampTrail',
    );
    if (!alreadyAttached) {
      this.transformer.nodes([node]);
      this.overlayLayer.batchDraw();
    }
    this.onSelectionChange?.(obj);
    if (
      hadSelection ||
      (obj.type === 'sticker' && obj.data?.animation && obj.data.animation !== 'none')
    ) {
      this.ensureAnimLoopRunning();
    }
  }

  selectArea(rect) {
    if (!this.sync.canEdit()) return;
    const x1 = rect.x;
    const y1 = rect.y;
    const x2 = rect.x + rect.width;
    const y2 = rect.y + rect.height;
    const rectArea = Math.max(1, rect.width * rect.height);

    const primary = [];
    const fallback = [];

    for (const [id, node] of this.nodesById.entries()) {
      const obj = this.sync.state.objects[id];
      if (!obj || obj.type === 'eraser' || obj.type === 'fill') continue;

      const box = this.getNodeBoardBox(node);
      if (box.width <= 0 && box.height <= 0) continue;
      const bx1 = box.x;
      const by1 = box.y;
      const bx2 = box.x + Math.max(1, box.width);
      const by2 = box.y + Math.max(1, box.height);

      const ix1 = Math.max(x1, bx1);
      const iy1 = Math.max(y1, by1);
      const ix2 = Math.min(x2, bx2);
      const iy2 = Math.min(y2, by2);
      if (ix2 <= ix1 || iy2 <= iy1) continue;

      const interArea = (ix2 - ix1) * (iy2 - iy1);
      const objArea = Math.max(1, (bx2 - bx1) * (by2 - by1));
      const cx = (bx1 + bx2) * 0.5;
      const cy = (by1 + by2) * 0.5;
      const centerInside = cx >= x1 && cx <= x2 && cy >= y1 && cy <= y2;
      const mostlyInside = interArea / objArea >= 0.35;
      const enclosesRect =
        bx1 <= x1 &&
        by1 <= y1 &&
        bx2 >= x2 &&
        by2 >= y2 &&
        objArea > rectArea * 3.0;

      if (enclosesRect) continue;

      if (
        obj.type === 'sticker' ||
        obj.type === 'animStampTrail' ||
        obj.type === 'text' ||
        centerInside ||
        mostlyInside
      ) {
        primary.push({id, node, obj});
      } else {
        fallback.push({id, node, obj});
      }
    }

    const chosen = primary.length > 0 ? primary : fallback;
    const matchedIds = [];
    const matchedNodes = [];
    for (const item of chosen) {
      matchedIds.push(item.id);
      matchedNodes.push(item.node);
    }

    this.selectionAreaRect = {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
    };
    this.selectedIds = matchedIds;
    this.selectedId = matchedIds.length === 1 ? matchedIds[0] : null;

    this.selectionAreaBox.setAttrs({
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      visible: true,
    });

    if (matchedNodes.length > 0) {
      this.transformer.keepRatio(
        matchedNodes.length === 1 &&
          (chosen[0].obj.type === 'sticker' ||
            chosen[0].obj.type === 'animStampTrail'),
      );
      this.transformer.nodes(matchedNodes);
    } else {
      this.transformer.nodes([]);
    }
    this.overlayLayer.batchDraw();
    this.notifySelectionState();
  }

  getSelectedObject() {
    if (!this.selectedId) return null;
    return this.sync.state.objects[this.selectedId] || null;
  }

  moveSelectedToLayer(nextLayer) {
    const obj = this.getSelectedObject();
    if (!obj || !this.sync.canEdit() || obj.layer === nextLayer) return;
    const before = deepClone(obj);
    const updated = {
      ...obj,
      version: (obj.version || 1) + 1,
      layer: nextLayer,
      zIndex: this.nextZIndex(nextLayer),
    };
    this.sync.commitLocalPatch({upserts: [updated]});
    this.upsertNode(updated, true);
    this.updateNodeInteractivity();
    this.selectObject(updated.id);
    this.pushHistory({
      kind: 'update',
      before,
      after: deepClone(updated),
    });
  }

  stepSelectedOrder(direction) {
    const obj = this.getSelectedObject();
    if (!obj || !this.sync.canEdit()) return;
    const sameLayer = Object.values(this.sync.state.objects)
      .filter((o) => o.layer === obj.layer)
      .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));

    const idx = sameLayer.findIndex((o) => o.id === obj.id);
    if (idx === -1) return;

    let nextZ = obj.zIndex || 0;
    if (direction === 'up' && idx < sameLayer.length - 1) {
      const above = sameLayer[idx + 1];
      const above2 = sameLayer[idx + 2];
      nextZ = above2 ? (above.zIndex + above2.zIndex) / 2 : above.zIndex + 10;
    } else if (direction === 'down' && idx > 0) {
      const below = sameLayer[idx - 1];
      const below2 = sameLayer[idx - 2];
      nextZ = below2 ? (below.zIndex + below2.zIndex) / 2 : below.zIndex - 10;
    } else {
      return;
    }

    const before = deepClone(obj);
    const updated = {
      ...obj,
      version: (obj.version || 1) + 1,
      zIndex: nextZ,
    };
    this.sync.commitLocalPatch({upserts: [updated]});
    this.reorderAllLayers();
    this.pushHistory({
      kind: 'update',
      before,
      after: deepClone(updated),
    });
  }

  duplicateSelected() {
    if (!this.sync.canEdit()) return;
    const ids =
      this.selectedIds.length > 0
        ? this.selectedIds
        : this.selectedId
          ? [this.selectedId]
          : [];
    if (ids.length === 0) return;

    if (ids.length === 1) {
      const obj = this.sync.state.objects[ids[0]];
      if (!obj) return;
      const copy = deepClone(obj);
      copy.id = createId(obj.type.slice(0, 3));
      copy.version = 1;
      copy.zIndex = this.nextZIndex(copy.layer);
      copy.transform.x = clamp((copy.transform.x || 0) + 28, 12, this.boardWidth - 60);
      copy.transform.y = clamp((copy.transform.y || 0) + 28, 12, this.boardHeight - 60);
      this.createLocalObject(copy);
      this.selectObject(copy.id);
      return;
    }

    const copies = [];
    for (const id of ids) {
      const obj = this.sync.state.objects[id];
      if (!obj) continue;
      const copy = deepClone(obj);
      copy.id = createId(obj.type.slice(0, 3));
      copy.version = 1;
      copy.zIndex = this.nextZIndex(copy.layer) + copies.length * 10;
      copy.transform.x = (copy.transform.x || 0) + 28;
      copy.transform.y = (copy.transform.y || 0) + 28;
      copies.push(copy);
    }
    if (copies.length === 0) return;

    this.sync.commitLocalPatch({upserts: copies});
    const copyNodes = [];
    for (const copy of copies) {
      this.upsertNode(copy, true);
      const n = this.nodesById.get(copy.id);
      if (n) copyNodes.push(n);
    }
    this.updateNodeInteractivity();
    this.selectionAreaRect = null;
    this.selectionAreaBox.visible(false);
    this.selectedIds = copies.map((c) => c.id);
    this.selectedId = null;
    this.transformer.keepRatio(false);
    this.transformer.nodes(copyNodes);
    this.overlayLayer.batchDraw();
    this.notifySelectionState();
    this.pushHistory({
      kind: 'batch',
      creates: copies.map((c) => deepClone(c)),
    });
  }

  deleteObject(objId) {
    const obj = this.sync.state.objects[objId];
    if (!obj || !this.sync.canEdit()) return;
    const snapshot = deepClone(obj);

    if (this.isObjectSelected(objId)) {
      this.selectObject(null);
    }
    if (this.hoveredEraseId === objId) {
      this.clearEraseHover();
    }
    const node = this.nodesById.get(objId);
    if (node) {
      node.destroy();
      this.nodesById.delete(objId);
      this.animatedDrawingEntries.delete(objId);
      this.stage.batchDraw();
    }

    this.sync.commitLocalPatch({deletes: [objId]});
    this.pushHistory({kind: 'delete', obj: snapshot});
  }

  deleteSelected() {
    if (!this.sync.canEdit()) return;

    const areaRect = this.selectionAreaRect
      ? {...this.selectionAreaRect}
      : null;
    const idsToDelete =
      this.selectedIds.length > 0
        ? [...this.selectedIds]
        : this.selectedId
          ? [this.selectedId]
          : [];

    if (idsToDelete.length === 0 && !areaRect) return;

    const deletedSet = new Set(idsToDelete);
    const deletedSnapshots = [];
    for (const id of idsToDelete) {
      const obj = this.sync.state.objects[id];
      if (!obj) continue;
      deletedSnapshots.push(deepClone(obj));
    }

    // If an area rectangle is active, also check if any remaining static usual drawing
    // (flood fill, giant stroke, shape, etc.) intersects the area — if so, punch out that exact rectangle!
    let eraserRectObj = null;
    if (areaRect && areaRect.width >= 4 && areaRect.height >= 4) {
      const rx1 = areaRect.x;
      const ry1 = areaRect.y;
      const rx2 = areaRect.x + areaRect.width;
      const ry2 = areaRect.y + areaRect.height;

      let hasRemainingDrawingInArea = false;
      for (const [id, node] of this.nodesById.entries()) {
        if (deletedSet.has(id)) continue;
        const obj = this.sync.state.objects[id];
        if (!obj || obj.layer !== 'drawing' || obj.type === 'eraser') continue;
        if (this.animatedDrawingEntries.has(id)) continue;
        const box = this.getNodeBoardBox(node);
        const bx2 = box.x + Math.max(1, box.width);
        const by2 = box.y + Math.max(1, box.height);
        if (box.x < rx2 && bx2 > rx1 && box.y < ry2 && by2 > ry1) {
          hasRemainingDrawingInArea = true;
          break;
        }
      }

      if (hasRemainingDrawingInArea) {
        eraserRectObj = {
          id: createId('ers'),
          type: 'eraser',
          version: 1,
          layer: 'drawing',
          zIndex: this.nextZIndex('drawing'),
          transform: {
            x: Math.round(areaRect.x * 10) / 10,
            y: Math.round(areaRect.y * 10) / 10,
            scaleX: 1,
            scaleY: 1,
            rotation: 0,
          },
          style: {},
          data: {
            rect: {
              width: Math.max(2, Math.round(areaRect.width * 10) / 10),
              height: Math.max(2, Math.round(areaRect.height * 10) / 10),
            },
          },
        };
      }
    }

    // Clear selection first
    this.selectObject(null);

    if (deletedSnapshots.length === 0 && !eraserRectObj) {
      return;
    }

    const deletedIds = deletedSnapshots.map((s) => s.id);
    for (const id of deletedIds) {
      if (this.hoveredEraseId === id) {
        this.clearEraseHover();
      }
      const node = this.nodesById.get(id);
      if (node) {
        node.destroy();
        this.nodesById.delete(id);
        this.animatedDrawingEntries.delete(id);
      }
    }

    this.sync.commitLocalPatch({
      upserts: eraserRectObj ? [eraserRectObj] : [],
      deletes: deletedIds,
    });

    if (eraserRectObj) {
      this.upsertNode(eraserRectObj, true);
      this.updateNodeInteractivity();
    }
    this.stage.batchDraw();

    if (deletedSnapshots.length === 1 && !eraserRectObj) {
      this.pushHistory({kind: 'delete', obj: deletedSnapshots[0]});
    } else {
      this.pushHistory({
        kind: 'batch',
        creates: eraserRectObj ? [deepClone(eraserRectObj)] : [],
        deletes: deletedSnapshots,
      });
    }
  }

  // ============================================
  // Local Object Creation & Tombstone-Safe Undo/Redo
  // ============================================
  nextZIndex(layerName) {
    let max = 0;
    for (const obj of Object.values(this.sync.state.objects)) {
      if (obj.layer === layerName && typeof obj.zIndex === 'number' && obj.zIndex > max) {
        max = obj.zIndex;
      }
    }
    return max + 10;
  }

  minZIndex(layerName) {
    let min = 10;
    for (const obj of Object.values(this.sync.state.objects)) {
      if (obj.layer === layerName && typeof obj.zIndex === 'number' && obj.zIndex < min) {
        min = obj.zIndex;
      }
    }
    return min;
  }

  createLocalObject(obj, recordHistory = true) {
    this.sync.commitLocalPatch({upserts: [obj]});
    this.upsertNode(obj, true);
    this.updateNodeInteractivity();
    if (recordHistory) {
      this.pushHistory({kind: 'create', obj: deepClone(obj)});
    }
    if (isAnimatedDrawingObj(obj)) {
      this.enforceSpatialAnimationBudget(obj.id);
    }
  }

  /**
   * Within a single continuous stamp scribble, prevents piling dozens of invisible
   * overlapping stamps into the same 80x80px cell while preserving the newest top stamps.
   */
  pruneSelfOverlappingStampPoints(pts, stampSize) {
    const CELL = 64;
    const MAX_SELF_PER_CELL = 10;
    const cols = Math.ceil(this.boardWidth / CELL);
    const rows = Math.ceil(this.boardHeight / CELL);
    const counts = new Uint8Array(cols * rows);
    const keepMask = new Uint8Array(Math.floor(pts.length / 2));

    for (let i = pts.length - 2, idx = keepMask.length - 1; i >= 0; i -= 2, idx--) {
      const gx = clamp(Math.floor(pts[i] / CELL), 0, cols - 1);
      const gy = clamp(Math.floor(pts[i + 1] / CELL), 0, rows - 1);
      const c = gy * cols + gx;
      if (counts[c] < MAX_SELF_PER_CELL) {
        keepMask[idx] = 1;
        counts[c] = Math.min(255, counts[c] + 1);
      }
    }

    const out = [];
    for (let i = 0, idx = 0; i < pts.length; i += 2, idx++) {
      if (keepMask[idx]) {
        out.push(pts[i], pts[i + 1]);
      }
    }
    return out.length >= 2 ? out : pts.slice(-2);
  }

  /**
   * Divides the board into an 80x80px spatial grid and limits simultaneous layered animations
   * per cell. Newer animations on top stay intact while hidden buried animations behind them
   * are trimmed or erased automatically to prevent performance overload.
   */
  enforceSpatialAnimationBudget(keepId) {
    const CELL = 64;
    const MAX_STAMP_LAYERS_PER_CELL = 12;
    const MAX_STROKE_ANIMS_PER_CELL = 12;
    const MAX_TOTAL_STAMP_POINTS = 1800;
    const cols = Math.ceil(this.boardWidth / CELL);
    const rows = Math.ceil(this.boardHeight / CELL);

    const allObjects = Object.values(this.sync.state.objects || {});
    const stampTrails = [];
    const animStrokes = [];

    for (const o of allObjects) {
      if (!o || !isAnimatedDrawingObj(o)) continue;
      if (o.type === 'animStampTrail') {
        stampTrails.push(o);
      } else {
        animStrokes.push(o);
      }
    }

    const sortNewestFirst = (a, b) => {
      if (a.id === keepId) return -1;
      if (b.id === keepId) return 1;
      return (b.zIndex || 0) - (a.zIndex || 0);
    };

    const upserts = [];
    const deletes = [];

    // 1. Spatial grid budget for animated stamp trails (point-level culling from front to back)
    if (stampTrails.length > 0) {
      stampTrails.sort(sortNewestFirst);
      const stampGrid = new Uint8Array(cols * rows);
      let totalKeptPoints = 0;

      for (const obj of stampTrails) {
        const rawPts = Array.isArray(obj.data?.points) ? obj.data.points : [];
        const numPts = Math.floor(rawPts.length / 2);
        if (numPts === 0) continue;

        const t = obj.transform || {x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0};
        const tx = t.x || 0;
        const ty = t.y || 0;
        const sx = t.scaleX ?? 1;
        const sy = t.scaleY ?? 1;
        const rad = ((t.rotation || 0) * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);

        const keepMask = new Uint8Array(numPts);
        let keptCount = 0;

        // Walk newest points in this trail first
        for (let idx = numPts - 1; idx >= 0; idx--) {
          const lx = rawPts[idx * 2] * sx;
          const ly = rawPts[idx * 2 + 1] * sy;
          const wx = tx + lx * cos - ly * sin;
          const wy = ty + lx * sin + ly * cos;
          const gx = clamp(Math.floor(wx / CELL), 0, cols - 1);
          const gy = clamp(Math.floor(wy / CELL), 0, rows - 1);
          const cellIdx = gy * cols + gx;

          const allow =
            (obj.id === keepId && stampGrid[cellIdx] < MAX_STAMP_LAYERS_PER_CELL) ||
            (stampGrid[cellIdx] < MAX_STAMP_LAYERS_PER_CELL &&
              totalKeptPoints < MAX_TOTAL_STAMP_POINTS);

          if (allow) {
            keepMask[idx] = 1;
            keptCount++;
            totalKeptPoints++;
            stampGrid[cellIdx] = Math.min(255, stampGrid[cellIdx] + 1);
          }
        }

        if (keptCount < numPts) {
          if (keptCount === 0 && obj.id !== keepId) {
            deletes.push(obj.id);
          } else if (keptCount > 0) {
            const nextPts = [];
            for (let idx = 0; idx < numPts; idx++) {
              if (keepMask[idx]) {
                nextPts.push(rawPts[idx * 2], rawPts[idx * 2 + 1]);
              }
            }
            upserts.push({
              ...obj,
              version: (obj.version || 1) + 1,
              data: {
                ...obj.data,
                points: nextPts,
              },
            });
          }
        }
      }
    }

    // 2. Spatial grid budget for animated lines/shapes (erases buried older animated strokes)
    if (animStrokes.length > MAX_STROKE_ANIMS_PER_CELL) {
      animStrokes.sort(sortNewestFirst);
      const strokeGrid = new Uint8Array(cols * rows);

      for (const obj of animStrokes) {
        const cells = this.sampleAnimatedObjGridCells(obj, CELL, cols, rows);
        if (cells.size === 0) continue;

        let fullCells = 0;
        for (const c of cells) {
          if (strokeGrid[c] >= MAX_STROKE_ANIMS_PER_CELL) fullCells++;
        }

        if (obj.id !== keepId && fullCells / cells.size >= 0.8) {
          deletes.push(obj.id);
        } else {
          for (const c of cells) {
            strokeGrid[c] = Math.min(255, strokeGrid[c] + 1);
          }
        }
      }
    }

    if (upserts.length === 0 && deletes.length === 0) return;

    this.sync.commitLocalPatch({upserts, deletes});

    for (const id of deletes) {
      if (this.selectedId === id) this.selectObject(null);
      if (this.hoveredEraseId === id) this.clearEraseHover();
      const node = this.nodesById.get(id);
      if (node) {
        node.destroy();
        this.nodesById.delete(id);
      }
      this.animatedDrawingEntries.delete(id);
    }

    for (const u of upserts) {
      this.upsertNode(u, false);
    }

    this.animDrawingLayer?.batchDraw();
  }

  sampleAnimatedObjGridCells(obj, cellSize, cols, rows) {
    const cells = new Set();
    const t = obj.transform || {x: 0, y: 0, scaleX: 1, scaleY: 1};
    const tx = t.x || 0;
    const ty = t.y || 0;
    const sx = t.scaleX ?? 1;
    const sy = t.scaleY ?? 1;
    const addPt = (x, y) => {
      const gx = clamp(Math.floor(x / cellSize), 0, cols - 1);
      const gy = clamp(Math.floor(y / cellSize), 0, rows - 1);
      cells.add(gy * cols + gx);
    };

    if ((obj.type === 'stroke' || obj.type === 'line') && Array.isArray(obj.data?.points)) {
      const pts = obj.data.points;
      const step = Math.max(2, Math.floor(pts.length / 40) * 2);
      for (let i = 0; i < pts.length; i += step) {
        addPt(tx + pts[i] * sx, ty + pts[i + 1] * sy);
      }
      if (pts.length >= 2) {
        addPt(tx + pts[pts.length - 2] * sx, ty + pts[pts.length - 1] * sy);
      }
    } else if (obj.type === 'rect') {
      const w = (obj.data?.width || 0) * Math.abs(sx);
      const h = (obj.data?.height || 0) * Math.abs(sy);
      const gx0 = clamp(Math.floor(tx / cellSize), 0, cols - 1);
      const gx1 = clamp(Math.floor((tx + w) / cellSize), 0, cols - 1);
      const gy0 = clamp(Math.floor(ty / cellSize), 0, rows - 1);
      const gy1 = clamp(Math.floor((ty + h) / cellSize), 0, rows - 1);
      for (let gy = gy0; gy <= gy1; gy++) {
        for (let gx = gx0; gx <= gx1; gx++) {
          cells.add(gy * cols + gx);
        }
      }
    } else if (obj.type === 'ellipse') {
      const rx = (obj.data?.radiusX || 0) * Math.abs(sx);
      const ry = (obj.data?.radiusY || 0) * Math.abs(sy);
      const gx0 = clamp(Math.floor((tx - rx) / cellSize), 0, cols - 1);
      const gx1 = clamp(Math.floor((tx + rx) / cellSize), 0, cols - 1);
      const gy0 = clamp(Math.floor((ty - ry) / cellSize), 0, rows - 1);
      const gy1 = clamp(Math.floor((ty + ry) / cellSize), 0, rows - 1);
      for (let gy = gy0; gy <= gy1; gy++) {
        for (let gx = gx0; gx <= gx1; gx++) {
          cells.add(gy * cols + gx);
        }
      }
    } else {
      addPt(tx, ty);
    }
    return cells;
  }

  pushHistory(entry) {
    this.undoStack.push(entry);
    if (this.undoStack.length > this.maxHistory) {
      this.undoStack.shift();
    }
    this.redoStack = [];
    this.notifyHistory();
  }

  notifyHistory() {
    this.onHistoryChange?.({
      canUndo: this.undoStack.length > 0 && this.sync.canEdit(),
      canRedo: this.redoStack.length > 0 && this.sync.canEdit(),
    });
  }

  rewriteHistoryId(oldId, newId) {
    const rewriteStack = (stack) => {
      for (const item of stack) {
        if (item.obj && item.obj.id === oldId) item.obj.id = newId;
        if (item.before && item.before.id === oldId) item.before.id = newId;
        if (item.after && item.after.id === oldId) item.after.id = newId;
        if (Array.isArray(item.creates)) {
          for (const c of item.creates) {
            if (c.id === oldId) c.id = newId;
          }
        }
        if (Array.isArray(item.deletes)) {
          for (const d of item.deletes) {
            if (d.id === oldId) d.id = newId;
          }
        }
        if (Array.isArray(item.updates)) {
          for (const u of item.updates) {
            if (u.before && u.before.id === oldId) u.before.id = newId;
            if (u.after && u.after.id === oldId) u.after.id = newId;
          }
        }
      }
    };
    rewriteStack(this.undoStack);
    rewriteStack(this.redoStack);
  }

  undo() {
    if (!this.sync.canEdit() || this.undoStack.length === 0) return;
    const entry = this.undoStack.pop();

    if (entry.kind === 'create') {
      const id = entry.obj.id;
      if (this.isObjectSelected(id)) this.selectObject(null);
      const node = this.nodesById.get(id);
      if (node) {
        node.destroy();
        this.nodesById.delete(id);
        this.animatedDrawingEntries.delete(id);
        this.stage.batchDraw();
      }
      this.sync.commitLocalPatch({deletes: [id]});
      this.redoStack.push(entry);
    } else if (entry.kind === 'delete') {
      // Tombstone rule: never resurrect a deleted ID; restore with a fresh ID!
      const oldId = entry.obj.id;
      const freshId = createId(entry.obj.type.slice(0, 3));
      const restored = {
        ...deepClone(entry.obj),
        id: freshId,
        version: 1,
      };
      entry.obj.id = freshId;
      this.rewriteHistoryId(oldId, freshId);
      this.createLocalObject(restored, false);
      this.redoStack.push(entry);
    } else if (entry.kind === 'update') {
      const cur = this.sync.state.objects[entry.before.id];
      if (cur && !this.sync.state.tombstones[cur.id]) {
        const reverted = {
          ...deepClone(entry.before),
          version: (cur.version || 1) + 1,
        };
        this.sync.commitLocalPatch({upserts: [reverted]});
        this.upsertNode(reverted, true);
        this.updateNodeInteractivity();
        if (this.selectedId === reverted.id) this.selectObject(reverted.id);
      }
      this.redoStack.push(entry);
    } else if (entry.kind === 'batch') {
      this.selectObject(null);
      const deletes = [];
      const upserts = [];

      // Undo creates -> delete them
      for (const created of entry.creates || []) {
        const id = created.id;
        const node = this.nodesById.get(id);
        if (node) {
          node.destroy();
          this.nodesById.delete(id);
          this.animatedDrawingEntries.delete(id);
        }
        deletes.push(id);
      }

      // Undo deletes -> restore with fresh IDs (tombstone-safe)
      for (const delObj of entry.deletes || []) {
        const oldId = delObj.id;
        const freshId = createId(delObj.type.slice(0, 3));
        const restored = {
          ...deepClone(delObj),
          id: freshId,
          version: 1,
        };
        delObj.id = freshId;
        this.rewriteHistoryId(oldId, freshId);
        upserts.push(restored);
      }

      // Undo updates -> revert to before
      for (const upd of entry.updates || []) {
        const cur = this.sync.state.objects[upd.before.id];
        if (cur && !this.sync.state.tombstones[cur.id]) {
          upserts.push({
            ...deepClone(upd.before),
            version: (cur.version || 1) + 1,
          });
        }
      }

      if (upserts.length > 0 || deletes.length > 0) {
        this.sync.commitLocalPatch({upserts, deletes});
        for (const obj of upserts) {
          this.upsertNode(obj, true);
        }
        this.reorderAllLayers();
        this.updateNodeInteractivity();
        this.stage.batchDraw();
      }
      this.redoStack.push(entry);
    }

    this.notifyHistory();
  }

  redo() {
    if (!this.sync.canEdit() || this.redoStack.length === 0) return;
    const entry = this.redoStack.pop();

    if (entry.kind === 'create') {
      // Tombstone rule: re-creating a previously undone object uses a fresh ID
      const oldId = entry.obj.id;
      const freshId = createId(entry.obj.type.slice(0, 3));
      const recreated = {
        ...deepClone(entry.obj),
        id: freshId,
        version: 1,
      };
      entry.obj.id = freshId;
      this.rewriteHistoryId(oldId, freshId);
      this.createLocalObject(recreated, false);
      this.undoStack.push(entry);
    } else if (entry.kind === 'delete') {
      const id = entry.obj.id;
      if (this.isObjectSelected(id)) this.selectObject(null);
      const node = this.nodesById.get(id);
      if (node) {
        node.destroy();
        this.nodesById.delete(id);
        this.animatedDrawingEntries.delete(id);
        this.stage.batchDraw();
      }
      this.sync.commitLocalPatch({deletes: [id]});
      this.undoStack.push(entry);
    } else if (entry.kind === 'update') {
      const cur = this.sync.state.objects[entry.after.id];
      if (cur && !this.sync.state.tombstones[cur.id]) {
        const reapplied = {
          ...deepClone(entry.after),
          version: (cur.version || 1) + 1,
        };
        this.sync.commitLocalPatch({upserts: [reapplied]});
        this.upsertNode(reapplied, true);
        this.updateNodeInteractivity();
        if (this.selectedId === reapplied.id) this.selectObject(reapplied.id);
      }
      this.undoStack.push(entry);
    } else if (entry.kind === 'batch') {
      this.selectObject(null);
      const deletes = [];
      const upserts = [];

      // Redo deletes
      for (const delObj of entry.deletes || []) {
        const id = delObj.id;
        const node = this.nodesById.get(id);
        if (node) {
          node.destroy();
          this.nodesById.delete(id);
          this.animatedDrawingEntries.delete(id);
        }
        deletes.push(id);
      }

      // Redo creates with fresh IDs
      for (const created of entry.creates || []) {
        const oldId = created.id;
        const freshId = createId(created.type.slice(0, 3));
        const recreated = {
          ...deepClone(created),
          id: freshId,
          version: 1,
        };
        created.id = freshId;
        this.rewriteHistoryId(oldId, freshId);
        upserts.push(recreated);
      }

      // Redo updates
      for (const upd of entry.updates || []) {
        const cur = this.sync.state.objects[upd.after.id];
        if (cur && !this.sync.state.tombstones[cur.id]) {
          upserts.push({
            ...deepClone(upd.after),
            version: (cur.version || 1) + 1,
          });
        }
      }

      if (upserts.length > 0 || deletes.length > 0) {
        this.sync.commitLocalPatch({upserts, deletes});
        for (const obj of upserts) {
          this.upsertNode(obj, true);
        }
        this.reorderAllLayers();
        this.updateNodeInteractivity();
        this.stage.batchDraw();
      }
      this.undoStack.push(entry);
    }

    this.notifyHistory();
  }

  clearHistory() {
    this.undoStack = [];
    this.redoStack = [];
    this.notifyHistory();
  }

  renderBoardToCanvas(scale = 1) {
    const outW = Math.max(1, Math.round(this.boardWidth * scale));
    const outH = Math.max(1, Math.round(this.boardHeight * scale));
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return outCanvas;

    ctx.fillStyle = this.backgroundColor || '#000000';
    ctx.fillRect(0, 0, outW, outH);

    const stageScale = this.stage.scaleX() || 1;
    const rasterOpts = {
      x: this.stage.x(),
      y: this.stage.y(),
      width: this.boardWidth * stageScale,
      height: this.boardHeight * stageScale,
      pixelRatio: scale / stageScale,
    };

    for (const layer of [
      this.bgLayer,
      this.drawingLayer,
      this.animDrawingLayer,
      this.fgLayer,
    ]) {
      if (!layer || layer.getChildren().length === 0) continue;
      try {
        const layerCanvas = layer.toCanvas(rasterOpts);
        ctx.drawImage(layerCanvas, 0, 0, outW, outH);
      } catch {
        // Ignore cross-origin or empty layer raster issues safely
      }
    }
    return outCanvas;
  }

  captureThumbnailDataUrl() {
    try {
      const canvas = this.renderBoardToCanvas(0.22);
      return canvas.toDataURL('image/jpeg', 0.74);
    } catch {
      return '';
    }
  }

  exportBoardAsJpg(filename = 'draw-and-learn.jpg') {
    const canvas = this.renderBoardToCanvas(1);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename.endsWith('.jpg') ? filename : `${filename}.jpg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  }

  destroy() {
    this.animLoop?.stop();
    if (this.handleVisibilityChange) {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    this.resizeObserver?.disconnect();
    this.stage?.destroy();
  }
}
