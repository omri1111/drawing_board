import {BoardSync} from './sync.js';
import {DrawingBoard} from './board.js';
import {StickerGallery} from './gallery.js';
import {CHARACTER_ANIMATIONS, STICKER_ANIMATIONS} from './animations.js';
import {
  FILL_TILES,
  getTilePreviewUrl,
  getTileMeta,
  getTileStyleLabel,
  preloadRealisticTiles,
  onRealisticTilesReady,
} from './tiles.js';

const PALETTE = [
  {name: 'Ink Slate', hex: '#1e293b'},
  {name: 'Crimson', hex: '#ef4444'},
  {name: 'Tangerine', hex: '#f97316'},
  {name: 'Sunshine', hex: '#eab308'},
  {name: 'Grass Green', hex: '#22c55e'},
  {name: 'Teal', hex: '#14b8a6'},
  {name: 'Sky Blue', hex: '#0ea5e9'},
  {name: 'Cobalt', hex: '#2563eb'},
  {name: 'Violet', hex: '#7c3aed'},
  {name: 'Berry Pink', hex: '#ec4899'},
  {name: 'Warm Brown', hex: '#92400e'},
  {name: 'White', hex: '#ffffff'},
];

const BRUSH_SIZES = [3, 6, 12, 22];
const ERASER_SIZES = [12, 26, 46, 72];
const TEXT_SIZES = [24, 36, 52, 72];

function parseSessionParams() {
  const params = new URLSearchParams(window.location.search);
  const rawStudent = params.get('st') || params.get('student') || 'maya';
  const student =
    rawStudent
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9_-]/g, '')
      .slice(0, 64) || 'maya';
  const rawRole = (params.get('role') || 'student').toLowerCase();
  const role = rawRole === 'admin' || rawRole === 'teacher' ? 'admin' : 'student';
  const link = (params.get('link') || '').trim();
  return {student, role, link};
}

function showToast(message) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  region.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-visible'));
  setTimeout(() => {
    el.classList.remove('is-visible');
    setTimeout(() => el.remove(), 200);
  }, 2400);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const input = document.createElement('textarea');
    input.value = text;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    input.remove();
    return ok;
  }
}

function buildStudentUrl(student, token = '') {
  const url = new URL('/draw.html', window.location.origin);
  url.searchParams.set('st', student);
  url.searchParams.set('role', 'student');
  if (token) {
    url.searchParams.set('link', token);
  }
  return url.toString();
}

function init() {
  const session = parseSessionParams();
  const isTeacher = session.role === 'admin';

  // DOM references
  const sessionNameEl = document.getElementById('session-name');
  const sessionSwitchBtn = document.getElementById('btn-session-switch');
  const roleLabelEl = document.getElementById('role-label');
  const peerCountEl = document.getElementById('peer-count');
  const syncStatusEl = document.getElementById('sync-status');
  const syncStatusTextEl = document.getElementById('sync-status-text');

  const btnUndo = document.getElementById('btn-undo');
  const btnRedo = document.getElementById('btn-redo');
  const btnZoomOut = document.getElementById('btn-zoom-out');
  const btnZoomReset = document.getElementById('btn-zoom-reset');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomFit = document.getElementById('btn-zoom-fit');
  const btnAnimPlay = document.getElementById('btn-anim-play');
  const btnAnimLabel = document.getElementById('btn-anim-label');
  const iconAnimPlay = document.getElementById('icon-anim-play');
  const btnPauseToggle = document.getElementById('btn-pause-toggle');
  const btnPauseLabel = document.getElementById('btn-pause-label');
  const iconPause = document.getElementById('icon-pause');
  const btnShare = document.getElementById('btn-share');
  const btnClear = document.getElementById('btn-clear');
  const btnToggleGallery = document.getElementById('btn-toggle-gallery');
  const btnCloseGallery = document.getElementById('btn-close-gallery');
  const btnMobileTools = document.getElementById('btn-mobile-tools');
  const btnResumeInline = document.getElementById('btn-resume-inline');

  const pausedBanner = document.getElementById('paused-banner');
  const teacherPausedNotice = document.getElementById('teacher-paused-notice');
  const toolsPanel = document.getElementById('tools-panel');
  const galleryPanel = document.getElementById('gallery-panel');
  const galleryResizeHandle = document.getElementById('gallery-resize-handle');
  const drawerBackdrop = document.getElementById('drawer-backdrop');

  const fillTileSectionEl = document.getElementById('fill-tile-section');
  const fillTileLabelEl = document.getElementById('fill-tile-label');
  const fillActiveReadoutEl = document.getElementById('fill-active-readout');
  const fillModeGroupEl = document.getElementById('fill-mode-group');
  const tilePickerBodyEl = document.getElementById('tile-picker-body');
  const tileStyleGroupEl = document.getElementById('tile-style-group');
  const tileSwatchesEl = document.getElementById('tile-swatches');
  const tileScaleGroupEl = document.getElementById('tile-scale-group');

  const colorSwatchesEl = document.getElementById('color-swatches');
  const colorSectionLabelEl = document.getElementById('color-section-label');
  const customColorInput = document.getElementById('input-custom-color');
  const sizeSectionEl = document.getElementById('size-section');
  const sizeLabelEl = document.getElementById('size-label');
  const sizeReadoutEl = document.getElementById('size-readout');
  const brushPreviewBoxEl = document.getElementById('brush-preview-box');
  const brushPreviewStrokeEl = document.getElementById('brush-preview-stroke');
  const sizePresetsEl = document.getElementById('size-presets');
  const styleSectionEl = document.getElementById('style-section');
  const lineStyleGroupEl = document.getElementById('line-style-group');
  const shapeFillSectionEl = document.getElementById('shape-fill-section');
  const shapeFillGroupEl = document.getElementById('shape-fill-group');

  const selectionBar = document.getElementById('selection-bar');
  const selectionAnimWrap = document.getElementById('selection-anim-wrap');
  const selectionAnimGroup = document.getElementById('selection-anim-group');
  const btnSelUp = document.getElementById('btn-sel-up');
  const btnSelDown = document.getElementById('btn-sel-down');
  const btnSelDup = document.getElementById('btn-sel-dup');
  const btnSelDelete = document.getElementById('btn-sel-delete');

  const modalShare = document.getElementById('modal-share');
  const shareRoomNameEl = document.getElementById('share-room-name');
  const inputLinkLabel = document.getElementById('input-link-label');
  const btnGenerateLink = document.getElementById('btn-generate-link');
  const linksListEl = document.getElementById('links-list');
  const directStudentUrlInput = document.getElementById('direct-student-url');
  const btnCopyDirectStudent = document.getElementById('btn-copy-direct-student');

  const modalSession = document.getElementById('modal-session');
  const formSessionSwitch = document.getElementById('form-session-switch');
  const inputSessionName = document.getElementById('input-session-name');
  const savedRoomsWrap = document.getElementById('saved-rooms-wrap');
  const savedRoomsList = document.getElementById('saved-rooms-list');

  const modalClear = document.getElementById('modal-clear');
  const btnConfirmClear = document.getElementById('btn-confirm-clear');

  // Set header labels & role visibility
  sessionNameEl.textContent = session.student;
  roleLabelEl.textContent = isTeacher ? 'Teacher' : 'Student';
  document.title = `Draw & Learn — ${session.student} (${isTeacher ? 'Teacher' : 'Student'})`;

  if (!isTeacher) {
    sessionSwitchBtn.disabled = true;
    sessionSwitchBtn.title = 'Student session';
    for (const el of document.querySelectorAll('.teacher-only')) {
      el.classList.add('is-hidden');
    }
  }

  // On mobile / compact viewports, start with gallery collapsed so chrome fits
  const isMobileViewport = () => window.innerWidth <= 960;
  const isCompactViewport = () => window.innerWidth <= 1280;
  if (isMobileViewport() || isCompactViewport()) {
    galleryPanel.classList.add('is-collapsed');
    btnToggleGallery.setAttribute('aria-expanded', 'false');
  }

  const GALLERY_WIDTH_KEY = 'drawlearn.galleryWidth';
  const galleryMinWidth = 200;
  const galleryMaxWidth = () =>
    Math.max(galleryMinWidth, Math.min(480, Math.floor(window.innerWidth * 0.42)));

  function applyGalleryWidth(px) {
    const width = Math.max(galleryMinWidth, Math.min(galleryMaxWidth(), Math.round(px)));
    galleryPanel.style.width = `${width}px`;
    galleryPanel.style.minWidth = `${galleryMinWidth}px`;
    galleryPanel.style.maxWidth = `${galleryMaxWidth()}px`;
    document.documentElement.style.setProperty('--gallery-width', `${width}px`);
    try {
      localStorage.setItem(GALLERY_WIDTH_KEY, String(width));
    } catch {
      /* ignore */
    }
    return width;
  }

  try {
    const savedWidth = Number(localStorage.getItem(GALLERY_WIDTH_KEY));
    if (Number.isFinite(savedWidth) && savedWidth >= galleryMinWidth) {
      applyGalleryWidth(savedWidth);
    }
  } catch {
    /* ignore */
  }

  let board = null;

  // Sync engine
  const sync = new BoardSync({
    student: session.student,
    role: session.role,
    link: session.link,
    handlers: {
      onStatus(state, label) {
        syncStatusEl.dataset.state = state;
        syncStatusTextEl.textContent = label;
      },
      onPeers(count) {
        peerCountEl.textContent = `${count} online`;
      },
      onInit(state) {
        board.renderFullState(state);
        updatePauseUi(state.settings?.drawingEnabled !== false);
        updateAnimPlayUi(state.settings?.animationsPlaying !== false);
        renderStudentLinks(state.studentLinks || []);
      },
      onPatch(patch) {
        board.applyRemotePatch(patch);
        if (patch.settings) {
          updatePauseUi(patch.settings.drawingEnabled !== false);
          updateAnimPlayUi(patch.settings.animationsPlaying !== false);
        }
      },
      onLinks(links) {
        renderStudentLinks(links);
      },
      onError(code, message) {
        showToast(message || 'Sync notice');
        if (code === 'LINK_REVOKED') {
          pausedBanner.querySelector('span').textContent =
            'This student link has been revoked by the teacher.';
          pausedBanner.classList.remove('is-hidden');
        }
      },
    },
  });

  // Drawing board
  board = new DrawingBoard({
    containerEl: document.getElementById('stage-container'),
    textEditorWrapEl: document.getElementById('text-editor-wrap'),
    textEditorInputEl: document.getElementById('text-editor-input'),
    textCommitBtn: document.getElementById('btn-text-commit'),
    textCancelBtn: document.getElementById('btn-text-cancel'),
    sync,
    onZoomChange(scale) {
      btnZoomReset.textContent = `${Math.round(scale * 100)}%`;
    },
    onSelectionChange(obj) {
      renderSelectionBar(obj);
    },
    onHistoryChange({canUndo, canRedo}) {
      btnUndo.disabled = !canUndo;
      btnRedo.disabled = !canRedo;
    },
    onToolAutoSwitch(nextTool) {
      setActiveTool(nextTool);
    },
    onToast(msg) {
      showToast(msg);
    },
  });

  // Sticker gallery
  const gallery = new StickerGallery({
    tabsEl: document.getElementById('gallery-style-tabs'),
    searchEl: document.getElementById('gallery-search'),
    categoriesEl: document.getElementById('gallery-categories'),
    footerNoteEl: document.getElementById('gallery-footer-note'),
    sizeSliderEl: document.getElementById('sticker-size-slider'),
    sizeReadoutEl: document.getElementById('sticker-size-readout'),
    layerGroupEl: document.getElementById('sticker-layer-group'),
    gridEl: document.getElementById('gallery-grid'),
    gridWrapEl: document.getElementById('gallery-grid-wrap'),
    sentinelEl: document.getElementById('gallery-sentinel'),
    emptyEl: document.getElementById('gallery-empty'),
    countEl: document.getElementById('gallery-count'),
    dragGhostEl: document.getElementById('sticker-drag-ghost'),
    dragGhostImgEl: document.getElementById('sticker-drag-ghost-img'),
    stageContainerEl: document.getElementById('stage-container'),
    canInteract: () => {
      if (!sync.canEdit()) {
        showToast('Drawing is paused by your teacher');
        return false;
      }
      return true;
    },
    onPlaceSticker: (item, opts) => {
      void board.placeCatalogSticker(item, opts);
      if (isMobileViewport()) {
        closeMobileDrawers();
      }
    },
  });

  // Connect WebSocket & load existing catalog DB
  sync.connect();
  void gallery.loadCatalog();

  // ============================================
  // Pause / Teacher Permission UI
  // ============================================
  function updatePauseUi(drawingEnabled) {
    const isPaused = !drawingEnabled;

    if (isTeacher) {
      btnPauseToggle.setAttribute('aria-pressed', String(isPaused));
      btnPauseToggle.classList.toggle('action-btn-paused', isPaused);
      btnPauseLabel.textContent = isPaused ? 'Resume Kids' : 'Pause Kids';
      iconPause.innerHTML = isPaused
        ? '<polygon points="6 4 20 12 6 20 6 4" />'
        : '<rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" />';
      teacherPausedNotice.classList.toggle('is-hidden', !isPaused);
      pausedBanner.classList.add('is-hidden');
    } else {
      pausedBanner.classList.toggle('is-hidden', !isPaused);
      teacherPausedNotice.classList.add('is-hidden');
      for (const btn of document.querySelectorAll('.tool-btn')) {
        const isPanTool = btn.dataset.tool === 'pan';
        btn.disabled = isPaused && !isPanTool;
      }
      if (isPaused && board.tool !== 'pan') {
        setActiveTool('pan');
      }
    }

    board.notifyHistory();
    board.updateNodeInteractivity();
    board.updateCursor();
  }

  btnPauseToggle?.addEventListener('click', () => {
    if (!isTeacher) return;
    const nextEnabled = !sync.state.settings.drawingEnabled;
    sync.updateSettings({drawingEnabled: nextEnabled});
    updatePauseUi(nextEnabled);
    showToast(
      nextEnabled ? 'Student drawing resumed' : 'Student drawing paused',
    );
  });

  btnResumeInline?.addEventListener('click', () => {
    if (!isTeacher) return;
    sync.updateSettings({drawingEnabled: true});
    updatePauseUi(true);
    showToast('Student drawing resumed');
  });

  // ============================================
  // Global Animation Play / Pause Toggle
  // ============================================
  function updateAnimPlayUi(playing) {
    if (!btnAnimPlay) return;
    btnAnimPlay.classList.toggle('is-playing', playing);
    btnAnimPlay.setAttribute('aria-pressed', String(playing));
    btnAnimLabel.textContent = playing ? 'Pause' : 'Play';
    btnAnimPlay.title = playing
      ? 'Pause all sticker animations'
      : 'Play all sticker animations';
    iconAnimPlay.innerHTML = playing
      ? '<rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" />'
      : '<polygon points="6 4 20 12 6 20 6 4" />';
  }

  btnAnimPlay?.addEventListener('click', () => {
    if (!sync.canEdit()) {
      showToast('Drawing is paused by your teacher');
      return;
    }
    const nextPlaying = !sync.state.settings.animationsPlaying;
    sync.setAnimationsPlaying(nextPlaying);
    board.setAnimationsPlaying(nextPlaying);
    updateAnimPlayUi(nextPlaying);
    showToast(nextPlaying ? 'Animations playing' : 'All animations paused');
  });

  updateAnimPlayUi(true);

  // ============================================
  // Tools, Palette, Sizes & Line Styles
  // ============================================
  function renderPalette() {
    colorSwatchesEl.innerHTML = '';
    for (const c of PALETTE) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-swatch${c.hex === board.color ? ' is-active' : ''}`;
      btn.style.backgroundColor = c.hex;
      btn.title = c.name;
      btn.setAttribute('aria-label', c.name);
      btn.dataset.hex = c.hex;
      btn.addEventListener('click', () => setActiveColor(c.hex));
      colorSwatchesEl.appendChild(btn);
    }
  }

  function updateBrushPreview() {
    if (!brushPreviewBoxEl || !brushPreviewStrokeEl) return;
    const isText = board.tool === 'text';
    brushPreviewBoxEl.classList.toggle('is-hidden', isText);
    if (isText) return;

    if (board.tool === 'eraser') {
      const h = Math.max(6, Math.min(24, Math.round(board.eraserSize * 0.34)));
      brushPreviewStrokeEl.style.height = `${h}px`;
      brushPreviewStrokeEl.style.background = '#e2e8f0';
      brushPreviewStrokeEl.style.border = '1.5px dashed #64748b';
      brushPreviewStrokeEl.style.boxShadow = 'none';
      return;
    }

    const h = Math.max(3, Math.min(22, board.brushSize));
    brushPreviewStrokeEl.style.height = `${h}px`;
    brushPreviewStrokeEl.style.background = board.color;
    brushPreviewStrokeEl.style.border =
      board.color.toLowerCase() === '#ffffff' ? '1px solid #cbd5e1' : 'none';

    if (board.lineStyle === 'glow') {
      brushPreviewStrokeEl.style.boxShadow = `0 0 ${Math.max(8, h * 1.4)}px ${board.color}`;
    } else if (board.lineStyle === 'plastic') {
      brushPreviewStrokeEl.style.boxShadow =
        'inset 0 2px 3px rgba(255,255,255,0.68), 0 3px 5px rgba(15,23,42,0.28)';
    } else {
      brushPreviewStrokeEl.style.boxShadow = 'none';
    }
  }

  function renderTilePalette() {
    if (!tileSwatchesEl) return;
    const styleId = board.fillTileStyle || 'cartoon';
    const isPixel = styleId === 'minecraft';
    const isPhoto = styleId === 'realistic';
    tileSwatchesEl.innerHTML = '';
    for (const tile of FILL_TILES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tile-swatch-btn${tile.id === board.fillTile ? ' is-active' : ''}`;
      btn.dataset.tileId = tile.id;
      const multiLabel = tile.names
        ? `${tile.name} (${getTileStyleLabel(styleId)}) · ${tile.names.ru} · ${tile.names.he}`
        : tile.name;
      btn.title = multiLabel;
      btn.setAttribute('aria-label', `${tile.name} ${getTileStyleLabel(styleId)} tile fill`);

      const preview = document.createElement('span');
      preview.className = `tile-swatch-preview${isPixel ? ' is-pixelated' : ''}${isPhoto ? ' is-photo' : ''}`;
      preview.style.backgroundImage = `url("${getTilePreviewUrl(tile.id, styleId)}")`;

      const label = document.createElement('span');
      label.className = 'tile-swatch-label';
      label.textContent = tile.name;

      btn.append(preview, label);
      btn.addEventListener('click', () => {
        board.setFillTile(tile.id);
        if (board.tool === 'fill') {
          board.setFillMode('tile');
        }
        updateFillTileUi();
      });
      tileSwatchesEl.appendChild(btn);
    }
  }

  function updateFillTileUi() {
    const isFillTool = board.tool === 'fill';
    const isShapeWithTile =
      (board.tool === 'rect' || board.tool === 'ellipse') &&
      board.shapeFillMode === 'tile';
    const showTileSection = isFillTool || isShapeWithTile;

    fillTileSectionEl?.classList.toggle('is-hidden', !showTileSection);
    fillModeGroupEl?.classList.toggle('is-hidden', !isFillTool);

    const showingTiles = (isFillTool && board.fillMode === 'tile') || isShapeWithTile;
    tilePickerBodyEl?.classList.toggle('is-hidden', !showingTiles);

    if (fillTileLabelEl) {
      fillTileLabelEl.textContent = isFillTool ? 'Fill Bucket' : 'Shape Tile';
    }

    if (fillActiveReadoutEl) {
      if (showingTiles) {
        const meta = getTileMeta(board.fillTile);
        const styleLbl = getTileStyleLabel(board.fillTileStyle);
        fillActiveReadoutEl.textContent = meta ? `${meta.name} · ${styleLbl}` : styleLbl;
      } else {
        const match = PALETTE.find(
          (c) => c.hex.toLowerCase() === board.color.toLowerCase(),
        );
        fillActiveReadoutEl.textContent = match ? match.name : 'Solid Color';
      }
    }

    if (colorSectionLabelEl) {
      colorSectionLabelEl.textContent =
        isFillTool && board.fillMode === 'tile'
          ? 'Solid Colors (tap to switch)'
          : 'Colors';
    }

    colorSwatchesEl?.classList.toggle(
      'is-muted',
      isFillTool && board.fillMode === 'tile',
    );

    if (fillModeGroupEl) {
      for (const el of fillModeGroupEl.querySelectorAll('[data-fill-mode]')) {
        el.classList.toggle('is-active', el.dataset.fillMode === board.fillMode);
      }
    }

    if (tileStyleGroupEl) {
      for (const el of tileStyleGroupEl.querySelectorAll('[data-tile-style]')) {
        const active = el.dataset.tileStyle === board.fillTileStyle;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-selected', String(active));
      }
    }

    if (tileSwatchesEl) {
      for (const el of tileSwatchesEl.querySelectorAll('[data-tile-id]')) {
        el.classList.toggle(
          'is-active',
          showingTiles && el.dataset.tileId === board.fillTile,
        );
      }
    }

    if (tileScaleGroupEl) {
      for (const el of tileScaleGroupEl.querySelectorAll('[data-tile-scale]')) {
        el.classList.toggle(
          'is-active',
          Number(el.dataset.tileScale) === board.fillTileScale,
        );
      }
    }
  }

  function setActiveColor(hex) {
    board.setColor(hex);
    customColorInput.value = hex;
    for (const btn of colorSwatchesEl.querySelectorAll('.color-swatch')) {
      btn.classList.toggle(
        'is-active',
        btn.dataset.hex.toLowerCase() === hex.toLowerCase(),
      );
    }
    if (board.tool === 'fill') {
      board.setFillMode('color');
      updateFillTileUi();
    }
    updateBrushPreview();
  }

  customColorInput.addEventListener('input', () => {
    setActiveColor(customColorInput.value);
  });

  fillModeGroupEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fill-mode]');
    if (!btn) return;
    board.setFillMode(btn.dataset.fillMode);
    updateFillTileUi();
  });

  tileStyleGroupEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tile-style]');
    if (!btn) return;
    board.setFillTileStyle(btn.dataset.tileStyle);
    if (board.tool === 'fill') {
      board.setFillMode('tile');
    }
    renderTilePalette();
    updateFillTileUi();
  });

  tileScaleGroupEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tile-scale]');
    if (!btn) return;
    board.setFillTileScale(Number(btn.dataset.tileScale));
    updateFillTileUi();
  });

  function renderSizePresets(tool) {
    let presets = BRUSH_SIZES;
    let current = board.brushSize;
    let label = 'Brush Size';

    if (tool === 'eraser') {
      presets = ERASER_SIZES;
      current = board.eraserSize;
      label = 'Eraser Size';
    } else if (tool === 'text') {
      presets = TEXT_SIZES;
      current = board.textSize;
      label = 'Text Size';
    }

    sizeLabelEl.textContent = label;
    sizeReadoutEl.textContent = `${current}px`;
    sizePresetsEl.innerHTML = '';

    presets.forEach((px, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `size-btn${px === current ? ' is-active' : ''}`;
      btn.title = `${px}px`;
      btn.setAttribute('aria-label', `${label} ${px}px`);

      const dot = document.createElement('span');
      dot.className = 'size-dot';
      const visualSize = 6 + idx * 5;
      dot.style.width = `${visualSize}px`;
      dot.style.height = `${visualSize}px`;
      btn.appendChild(dot);

      btn.addEventListener('click', () => {
        if (tool === 'eraser') {
          board.setEraserSize(px);
        } else if (tool === 'text') {
          board.setTextSize(px);
        } else {
          board.setBrushSize(px);
        }
        renderSizePresets(tool);
      });
      sizePresetsEl.appendChild(btn);
    });
    updateBrushPreview();
  }

  function setActiveTool(tool) {
    board.setTool(tool);
    for (const btn of document.querySelectorAll('.tool-btn')) {
      btn.classList.toggle('is-active', btn.dataset.tool === tool);
    }

    const showSizes =
      tool === 'pen' ||
      tool === 'eraser' ||
      tool === 'line' ||
      tool === 'rect' ||
      tool === 'ellipse' ||
      tool === 'text';
    const showLineStyle =
      tool === 'pen' || tool === 'line' || tool === 'rect' || tool === 'ellipse';
    const showShapeFill = tool === 'rect' || tool === 'ellipse';

    sizeSectionEl.classList.toggle('is-hidden', !showSizes);
    styleSectionEl.classList.toggle('is-hidden', !showLineStyle);
    shapeFillSectionEl.classList.toggle('is-hidden', !showShapeFill);

    if (showSizes) {
      renderSizePresets(tool);
    }
    updateFillTileUi();
  }

  for (const btn of document.querySelectorAll('.tool-btn')) {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      setActiveTool(btn.dataset.tool);
      if (isMobileViewport() && btn.dataset.tool !== 'fill') {
        closeMobileDrawers();
      }
    });
  }

  lineStyleGroupEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-line-style]');
    if (!btn) return;
    board.setLineStyle(btn.dataset.lineStyle);
    for (const el of lineStyleGroupEl.querySelectorAll('[data-line-style]')) {
      el.classList.toggle('is-active', el === btn);
    }
    updateBrushPreview();
  });

  shapeFillGroupEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-shape-fill]');
    if (!btn) return;
    board.setShapeFillMode(btn.dataset.shapeFill);
    for (const el of shapeFillGroupEl.querySelectorAll('[data-shape-fill]')) {
      el.classList.toggle('is-active', el === btn);
    }
    updateFillTileUi();
  });

  renderPalette();
  renderTilePalette();
  onRealisticTilesReady(() => {
    if (board.fillTileStyle === 'realistic') {
      renderTilePalette();
    }
  });
  preloadRealisticTiles();
  setActiveTool('pen');

  // ============================================
  // Selection Contextual Bar
  // ============================================
  function renderSelectionBar(obj) {
    if (!obj || !sync.canEdit()) {
      selectionBar.classList.add('is-hidden');
      return;
    }
    selectionBar.classList.remove('is-hidden');
    for (const btn of selectionBar.querySelectorAll('[data-layer-move]')) {
      btn.classList.toggle('is-active', btn.dataset.layerMove === obj.layer);
    }

    if (obj.type === 'sticker' && selectionAnimWrap && selectionAnimGroup) {
      selectionAnimWrap.classList.remove('is-hidden');
      const options = obj.data?.isCharacter
        ? CHARACTER_ANIMATIONS
        : STICKER_ANIMATIONS;
      const currentAnim = obj.data?.animation || 'none';
      selectionAnimGroup.innerHTML = '';

      const lbl = document.createElement('span');
      lbl.className = 'selection-label';
      lbl.textContent = 'Action';
      selectionAnimGroup.appendChild(lbl);

      for (const opt of options) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `sel-btn${opt.id === currentAnim ? ' is-active' : ''}`;
        btn.dataset.animMode = opt.id;
        btn.textContent = opt.label;
        selectionAnimGroup.appendChild(btn);
      }
    } else if (selectionAnimWrap) {
      selectionAnimWrap.classList.add('is-hidden');
    }
  }

  selectionBar.addEventListener('click', (e) => {
    const animBtn = e.target.closest('[data-anim-mode]');
    if (animBtn) {
      board.setSelectedAnimation(animBtn.dataset.animMode);
      return;
    }
    const layerBtn = e.target.closest('[data-layer-move]');
    if (layerBtn) {
      board.moveSelectedToLayer(layerBtn.dataset.layerMove);
    }
  });

  btnSelUp.addEventListener('click', () => board.stepSelectedOrder('up'));
  btnSelDown.addEventListener('click', () => board.stepSelectedOrder('down'));
  btnSelDup.addEventListener('click', () => board.duplicateSelected());
  btnSelDelete.addEventListener('click', () => board.deleteSelected());

  // ============================================
  // Top Bar Controls: Undo/Redo & Camera
  // ============================================
  btnUndo.addEventListener('click', () => board.undo());
  btnRedo.addEventListener('click', () => board.redo());

  btnZoomIn.addEventListener('click', () => board.zoomIn());
  btnZoomOut.addEventListener('click', () => board.zoomOut());
  btnZoomReset.addEventListener('click', () => board.resetZoom());
  btnZoomFit.addEventListener('click', () => board.fitToScreen());

  document
    .getElementById('btn-mobile-zoom-in')
    ?.addEventListener('click', () => board.zoomIn());
  document
    .getElementById('btn-mobile-zoom-out')
    ?.addEventListener('click', () => board.zoomOut());
  document
    .getElementById('btn-mobile-zoom-fit')
    ?.addEventListener('click', () => {
      board.fitToScreen();
      closeMobileDrawers();
    });

  // ============================================
  // Gallery Collapse, Resize & Mobile Drawers
  // ============================================
  function openMobileBackdrop() {
    if (isMobileViewport()) {
      drawerBackdrop.classList.remove('is-hidden');
    }
  }

  function closeMobileDrawers() {
    toolsPanel.classList.remove('is-open');
    if (isMobileViewport()) {
      galleryPanel.classList.add('is-collapsed');
      btnToggleGallery.setAttribute('aria-expanded', 'false');
    }
    drawerBackdrop.classList.add('is-hidden');
  }

  btnMobileTools.addEventListener('click', () => {
    const opening = !toolsPanel.classList.contains('is-open');
    closeMobileDrawers();
    if (opening) {
      toolsPanel.classList.add('is-open');
      openMobileBackdrop();
    }
  });

  btnToggleGallery.addEventListener('click', () => {
    const collapsed = galleryPanel.classList.contains('is-collapsed');
    if (isMobileViewport()) {
      toolsPanel.classList.remove('is-open');
      galleryPanel.classList.toggle('is-collapsed', !collapsed);
      btnToggleGallery.setAttribute('aria-expanded', String(collapsed));
      drawerBackdrop.classList.toggle('is-hidden', !collapsed);
    } else {
      galleryPanel.classList.toggle('is-collapsed');
      const expanded = !galleryPanel.classList.contains('is-collapsed');
      btnToggleGallery.setAttribute('aria-expanded', String(expanded));
    }
  });

  btnCloseGallery.addEventListener('click', () => {
    galleryPanel.classList.add('is-collapsed');
    btnToggleGallery.setAttribute('aria-expanded', 'false');
    if (isMobileViewport()) {
      drawerBackdrop.classList.add('is-hidden');
    }
  });

  drawerBackdrop.addEventListener('click', closeMobileDrawers);

  // Desktop resizable right gallery handle (drag left edge)
  let galleryResizePointerId = null;
  let galleryResizeRaf = 0;
  let galleryResizeNextX = 0;

  function flushGalleryResize() {
    galleryResizeRaf = 0;
    if (galleryResizePointerId == null) return;
    const panelRight = galleryPanel.getBoundingClientRect().right;
    applyGalleryWidth(panelRight - galleryResizeNextX);
  }

  function onGalleryResizeMove(e) {
    if (galleryResizePointerId == null || e.pointerId !== galleryResizePointerId) return;
    galleryResizeNextX = e.clientX;
    if (!galleryResizeRaf) {
      galleryResizeRaf = requestAnimationFrame(flushGalleryResize);
    }
  }

  function stopGalleryResize(e) {
    if (galleryResizePointerId == null) return;
    if (e && e.pointerId !== galleryResizePointerId) return;
    const pointerId = galleryResizePointerId;
    // Apply the latest drag position before tearing down listeners
    if (galleryResizeRaf) {
      cancelAnimationFrame(galleryResizeRaf);
      galleryResizeRaf = 0;
    }
    const panelRight = galleryPanel.getBoundingClientRect().right;
    applyGalleryWidth(panelRight - galleryResizeNextX);
    galleryResizePointerId = null;
    galleryResizeHandle.classList.remove('is-dragging');
    document.body.classList.remove('is-resizing-gallery');
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    document.removeEventListener('pointermove', onGalleryResizeMove, true);
    document.removeEventListener('pointerup', stopGalleryResize, true);
    document.removeEventListener('pointercancel', stopGalleryResize, true);
    try {
      galleryResizeHandle.releasePointerCapture?.(pointerId);
    } catch {
      /* already released */
    }
  }

  galleryResizeHandle.addEventListener('pointerdown', (e) => {
    if (isMobileViewport()) return;
    if (e.button != null && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    galleryResizePointerId = e.pointerId;
    galleryResizeNextX = e.clientX;
    galleryResizeHandle.classList.add('is-dragging');
    document.body.classList.add('is-resizing-gallery');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    try {
      galleryResizeHandle.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    document.addEventListener('pointermove', onGalleryResizeMove, true);
    document.addEventListener('pointerup', stopGalleryResize, true);
    document.addEventListener('pointercancel', stopGalleryResize, true);
  });

  window.addEventListener('resize', () => {
    if (galleryPanel.classList.contains('is-collapsed')) return;
    const current = Number.parseFloat(
      galleryPanel.style.width || getComputedStyle(galleryPanel).width,
    );
    if (Number.isFinite(current)) applyGalleryWidth(current);
  });

  // ============================================
  // Modals: Share Link, Session Switcher, Clear
  // ============================================
  function openModal(modal) {
    modal.classList.remove('is-hidden');
  }

  function closeModal(modal) {
    modal.classList.add('is-hidden');
  }

  for (const btn of document.querySelectorAll('[data-close-modal]')) {
    btn.addEventListener('click', () => {
      const modal = document.getElementById(btn.dataset.closeModal);
      if (modal) closeModal(modal);
    });
  }

  for (const overlay of document.querySelectorAll('.modal-overlay')) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal(overlay);
    });
  }

  // Share Student Link Modal
  function renderStudentLinks(links) {
    if (!linksListEl) return;
    linksListEl.innerHTML = '';

    if (!links.length) {
      const hint = document.createElement('p');
      hint.className = 'modal-desc';
      hint.textContent = 'No tokenized links yet. Click "Create Link" to generate one.';
      linksListEl.appendChild(hint);
      return;
    }

    for (const item of links) {
      const url = buildStudentUrl(session.student, item.token);
      const row = document.createElement('div');
      row.className = `link-item${item.revoked ? ' is-revoked' : ''}`;

      const top = document.createElement('div');
      top.className = 'link-item-top';

      const labelEl = document.createElement('span');
      labelEl.className = 'link-item-label';
      labelEl.textContent = item.label || 'Student Link';

      const metaEl = document.createElement('span');
      metaEl.className = 'link-item-meta';
      metaEl.textContent = item.revoked
        ? 'Revoked'
        : new Date(item.createdAt || Date.now()).toLocaleDateString();

      top.append(labelEl, metaEl);

      const urlInput = document.createElement('input');
      urlInput.type = 'text';
      urlInput.className = 'url-input';
      urlInput.readOnly = true;
      urlInput.value = url;

      const actions = document.createElement('div');
      actions.className = 'link-item-actions';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'action-btn action-btn-primary';
      copyBtn.textContent = 'Copy Student Link';
      copyBtn.disabled = Boolean(item.revoked);
      copyBtn.addEventListener('click', async () => {
        const ok = await copyText(url);
        showToast(ok ? 'Student link copied!' : 'Copy failed — select URL manually');
      });

      const revokeBtn = document.createElement('button');
      revokeBtn.type = 'button';
      revokeBtn.className = 'action-btn';
      revokeBtn.textContent = item.revoked ? 'Revoked' : 'Revoke';
      revokeBtn.disabled = Boolean(item.revoked);
      revokeBtn.addEventListener('click', () => {
        sync.revokeStudentLink(item.token);
        showToast('Link revoked');
      });

      actions.append(copyBtn, revokeBtn);
      row.append(top, urlInput, actions);
      linksListEl.appendChild(row);
    }
  }

  btnShare?.addEventListener('click', () => {
    if (!isTeacher) return;
    shareRoomNameEl.textContent = session.student;
    directStudentUrlInput.value = buildStudentUrl(session.student);
    renderStudentLinks(sync.state.studentLinks || []);
    openModal(modalShare);
  });

  btnGenerateLink?.addEventListener('click', () => {
    if (!isTeacher) return;
    const label = inputLinkLabel.value.trim();
    sync.createStudentLink(label);
    inputLinkLabel.value = '';
    showToast('New student link created');
  });

  btnCopyDirectStudent?.addEventListener('click', async () => {
    const ok = await copyText(directStudentUrlInput.value);
    showToast(ok ? 'Direct student URL copied!' : 'Copy failed');
  });

  // Switch Session Modal (Teacher)
  sessionSwitchBtn.addEventListener('click', async () => {
    if (!isTeacher) return;
    inputSessionName.value = session.student;
    openModal(modalSession);
    inputSessionName.focus();
    inputSessionName.select();

    try {
      const res = await fetch('/api/rooms', {cache: 'no-store'});
      if (!res.ok) return;
      const data = await res.json();
      const roomNames = Array.isArray(data.rooms) ? data.rooms : [];
      savedRoomsList.innerHTML = '';
      if (roomNames.length > 0) {
        savedRoomsWrap.classList.remove('is-hidden');
        for (const r of roomNames) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'room-chip-btn';
          btn.textContent = r;
          btn.addEventListener('click', () => {
            window.location.href = `/draw.html?st=${encodeURIComponent(r)}&role=admin`;
          });
          savedRoomsList.appendChild(btn);
        }
      } else {
        savedRoomsWrap.classList.add('is-hidden');
      }
    } catch {
      savedRoomsWrap.classList.add('is-hidden');
    }
  });

  formSessionSwitch.addEventListener('submit', (e) => {
    e.preventDefault();
    const next = inputSessionName.value.trim();
    if (!next) return;
    window.location.href = `/draw.html?st=${encodeURIComponent(next)}&role=admin`;
  });

  // Clear Board Modal (Teacher)
  btnClear?.addEventListener('click', () => {
    if (!isTeacher) return;
    openModal(modalClear);
  });

  btnConfirmClear?.addEventListener('click', () => {
    if (!isTeacher) return;
    sync.clearBoard();
    board.renderFullState(sync.state);
    board.clearHistory();
    closeModal(modalClear);
    showToast('Board cleared');
  });

  // ============================================
  // Keyboard Shortcuts
  // ============================================
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping =
      tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (e.key === 'Escape') {
      closeModal(modalShare);
      closeModal(modalSession);
      closeModal(modalClear);
      board.selectObject(null);
      return;
    }

    if (isTyping) return;

    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      board.setSpacePanning(true);
      return;
    }

    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        board.redo();
      } else {
        board.undo();
      }
      return;
    }

    if (mod && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      board.redo();
      return;
    }

    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (board.selectedId && sync.canEdit()) {
        e.preventDefault();
        board.deleteSelected();
      }
      return;
    }

    if (e.key === '+' || e.key === '=') {
      board.zoomIn();
      return;
    }
    if (e.key === '-') {
      board.zoomOut();
      return;
    }
    if (e.key === '0') {
      board.fitToScreen();
      return;
    }

    if (!sync.canEdit() && e.key.toLowerCase() !== 'h') return;

    const toolShortcuts = {
      v: 'select',
      h: 'pan',
      p: 'pen',
      e: 'eraser',
      l: 'line',
      r: 'rect',
      o: 'ellipse',
      g: 'fill',
      t: 'text',
    };
    const nextTool = toolShortcuts[e.key.toLowerCase()];
    if (nextTool) {
      setActiveTool(nextTool);
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      board.setSpacePanning(false);
    }
  });
}

window.addEventListener('DOMContentLoaded', init);
