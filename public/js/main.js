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
import {getDrawAnimLabel} from './draw-animations.js';
import {StyleStudioPreviewLoop} from './style-preview.js';
import {
  ANIMATED_STAMPS,
  getAnimatedStampMeta,
  StampLibraryPreviewLoop,
} from './animated-stamps.js';

const DRAW_ANIM_COLOR2_PRESETS = [
  {name: 'Ярко-розовый', hex: '#ff0099'},
  {name: 'Ярко-жёлтый', hex: '#ffd600'},
  {name: 'Ярко-голубой', hex: '#00bcd4'},
  {name: 'Ярко-зелёный', hex: '#00b33c'},
  {name: 'Ярко-фиолетовый', hex: '#7b00ff'},
  {name: 'Ярко-оранжевый', hex: '#ff6a00'},
];

const PALETTE = [
  {name: 'Чёрный', hex: '#000000'},
  {name: 'Красный', hex: '#ff0000'},
  {name: 'Оранжевый', hex: '#ff6a00'},
  {name: 'Жёлтый', hex: '#ffd600'},
  {name: 'Зелёный', hex: '#00b33c'},
  {name: 'Голубой', hex: '#00bcd4'},
  {name: 'Синий', hex: '#0055ff'},
  {name: 'Фиолетовый', hex: '#7b00ff'},
  {name: 'Розовый', hex: '#ff0099'},
  {name: 'Коричневый', hex: '#7a3b10'},
  {name: 'Серый', hex: '#737373'},
  {name: 'Белый', hex: '#ffffff'},
];

const SIZE_CONFIG = {
  brush: {min: 2, max: 200, step: 1, label: 'Размер кисти'},
  eraser: {min: 8, max: 80, step: 2, label: 'Размер ластика'},
  text: {min: 16, max: 84, step: 2, label: 'Размер текста'},
  stamp: {min: 20, max: 400, step: 5, label: 'Размер фигуры'},
};

const LINE_STYLE_LABELS = {
  normal: 'Обычная ровная линия',
  glow: 'Неоновая светящаяся линия',
  plastic: 'Глянцевая 3D-линия',
};

const SHAPE_FILL_LABELS = {
  none: 'Только контур',
  tint: 'Полупрозрачная заливка',
  solid: 'Сплошная заливка',
  tile: 'Заливка узором',
};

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

function formatSaveTimestamp(ts) {
  try {
    return new Date(ts || Date.now()).toLocaleString('ru-RU', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function formatRuItemsCount(count) {
  const abs = Math.abs(count) % 100;
  const last = abs % 10;
  if (abs >= 11 && abs <= 19) return `${count} элементов`;
  if (last === 1) return `${count} элемент`;
  if (last >= 2 && last <= 4) return `${count} элемента`;
  return `${count} элементов`;
}

function formatExportFilename(student) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  return `${student}-${stamp}.jpg`;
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

  const btnFileMenuToggle = document.getElementById('btn-file-menu-toggle');
  const fileMenuPopover = document.getElementById('file-menu-popover');
  const btnNewBoardBlack = document.getElementById('btn-new-board-black');
  const btnNewBoardWhite = document.getElementById('btn-new-board-white');
  const btnSaveBoard = document.getElementById('btn-save-board');
  const btnLoadBoard = document.getElementById('btn-load-board');
  const btnExportJpg = document.getElementById('btn-export-jpg');

  const btnUndo = document.getElementById('btn-undo');
  const btnRedo = document.getElementById('btn-redo');
  const btnZoomOut = document.getElementById('btn-zoom-out');
  const btnZoomReset = document.getElementById('btn-zoom-reset');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomFit = document.getElementById('btn-zoom-fit');
  const btnOpenGalleryTool = document.getElementById('btn-open-gallery-tool');
  const btnAnimPlay = document.getElementById('btn-anim-play');
  const btnAnimLabel = document.getElementById('btn-anim-label');
  const iconAnimPlay = document.getElementById('icon-anim-play');
  const btnPauseToggle = document.getElementById('btn-pause-toggle');
  const btnPauseLabel = document.getElementById('btn-pause-label');
  const iconPause = document.getElementById('icon-pause');
  const btnShare = document.getElementById('btn-share');
  const btnToggleGallery = document.getElementById('btn-toggle-gallery');
  const btnCloseGallery = document.getElementById('btn-close-gallery');
  const btnMobileTools = document.getElementById('btn-mobile-tools');
  const btnResumeInline = document.getElementById('btn-resume-inline');

  const pausedBanner = document.getElementById('paused-banner');
  const teacherPausedNotice = document.getElementById('teacher-paused-notice');
  const toolsPanel = document.getElementById('tools-panel');
  const toolsResizeHandle = document.getElementById('tools-resize-handle');
  const galleryPanel = document.getElementById('gallery-panel');
  const galleryResizeHandle = document.getElementById('gallery-resize-handle');
  const drawerBackdrop = document.getElementById('drawer-backdrop');

  // Right-panel dual views: Picture Stickers vs Animated Shapes Library
  const stickerGalleryView = document.getElementById('sticker-gallery-view');
  const stampLibraryView = document.getElementById('stamp-library-view');
  const btnSwitchToStickers = document.getElementById('btn-switch-to-stickers');
  const btnCloseStampLibrary = document.getElementById('btn-close-stamp-library');
  const stampSizeSliderEl = document.getElementById('stamp-size-slider');
  const stampSizeReadoutEl = document.getElementById('stamp-size-readout');
  const stampGapGroupEl = document.getElementById('stamp-gap-group');
  const stampLibraryGridEl = document.getElementById('stamp-library-grid');
  const btnStampColorPicker = document.getElementById('btn-stamp-color-picker');
  const stampColorDotEl = document.getElementById('stamp-color-dot');
  const stampColorNameEl = document.getElementById('stamp-color-name');
  const stampQuickColorsEl = document.getElementById('stamp-quick-colors');

  const drawControlsSectionEl = document.getElementById('draw-controls-section');
  const colorSectionEl = document.getElementById('color-section');
  const btnColorPicker = document.getElementById('btn-color-picker');
  const btnColorDotEl = document.getElementById('btn-color-dot');
  const btnTexturePicker = document.getElementById('btn-texture-picker');
  const colorSwatchesEl = document.getElementById('color-swatches');

  // Board-Area Style Studio Window references
  const styleStudioBackdrop = document.getElementById('style-studio-backdrop');
  const btnCloseStyleStudio = document.getElementById('btn-close-style-studio');
  const studioHeroCanvas = document.getElementById('studio-hero-canvas');
  const studioCustomColorInput = document.getElementById('input-studio-custom-color');
  const studioColorArea = document.getElementById('studio-color-area');
  const studioPaintModeGroupEl = document.getElementById('studio-paint-mode-group');
  const studioColorPaneEl = document.getElementById('studio-color-pane');
  const studioTexturePaneEl = document.getElementById('studio-texture-pane');
  const studioTextureStyleGroupEl = document.getElementById('studio-texture-style-group');
  const studioTextureGridEl = document.getElementById('studio-texture-grid');
  const studioLineStyleArea = document.getElementById('studio-line-style-area');
  const studioAnimArea = document.getElementById('studio-anim-area');
  const studioAnimExtras = document.getElementById('studio-anim-extras');
  const studioShapeFillArea = document.getElementById('studio-shape-fill-area');

  const brushPreviewBoxEl = document.getElementById('brush-preview-box');
  const sidebarPreviewCanvas = document.getElementById('sidebar-preview-canvas');

  const sizeSectionEl = document.getElementById('size-section');
  const sizeSliderEl = document.getElementById('size-slider');
  const sizeCircleBadgeEl = document.getElementById('size-circle-badge');
  const sizeCircleDotEl = document.getElementById('size-circle-dot');
  const sizeReadoutEl = document.getElementById('size-readout');

  const brushSizeFloatEl = document.getElementById('brush-size-float');
  const brushSizeFloatCircleEl = document.getElementById('brush-size-float-circle');
  const brushSizeFloatTextEl = document.getElementById('brush-size-float-text');
  const brushSizeFloatReadoutEl = document.getElementById('brush-size-float-readout');

  const lineStyleGroupEl = document.getElementById('line-style-group');
  const drawAnimGridEl = document.getElementById('draw-anim-grid');
  const drawAnimColor2RowEl = document.getElementById('draw-anim-color2-row');
  const drawAnimColor2SwatchesEl = document.getElementById('draw-anim-color2-swatches');
  const inputDrawAnimColor2 = document.getElementById('input-draw-anim-color2');
  const drawAnimSpeedRowEl = document.getElementById('draw-anim-speed-row');
  const drawAnimSpeedGroupEl = document.getElementById('draw-anim-speed-group');
  const shapeFillGroupEl = document.getElementById('shape-fill-group');

  const fillTileSectionEl = document.getElementById('fill-tile-section');
  const fillTileLabelEl = document.getElementById('fill-tile-label');
  const fillActiveReadoutEl = document.getElementById('fill-active-readout');
  const fillModeGroupEl = document.getElementById('fill-mode-group');
  const tilePickerBodyEl = document.getElementById('tile-picker-body');
  const tileStyleGroupEl = document.getElementById('tile-style-group');
  const tileSwatchesEl = document.getElementById('tile-swatches');
  const tileScaleGroupEl = document.getElementById('tile-scale-group');

  const selectionBar = document.getElementById('selection-bar');
  const selectionCountWrap = document.getElementById('selection-count-wrap');
  const selectionCountLabel = document.getElementById('selection-count-label');
  const selectionLayerWrap = document.getElementById('selection-layer-wrap');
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

  const modalSave = document.getElementById('modal-save');
  const savePreviewImg = document.getElementById('save-preview-img');
  const saveStudentNameEl = document.getElementById('save-student-name');
  const formSaveBoard = document.getElementById('form-save-board');
  const inputSaveName = document.getElementById('input-save-name');
  const btnConfirmSave = document.getElementById('btn-confirm-save');

  const modalLoad = document.getElementById('modal-load');
  const loadStudentNameEl = document.getElementById('load-student-name');
  const loadStudentDescNameEl = document.getElementById('load-student-desc-name');
  const savesListEl = document.getElementById('saves-list');

  // Set header labels & role visibility
  sessionNameEl.textContent = session.student;
  roleLabelEl.textContent = isTeacher ? 'Учитель' : 'Ученик';
  document.title = `${session.student} (${isTeacher ? 'Учитель' : 'Ученик'})`;

  if (!isTeacher) {
    sessionSwitchBtn.disabled = true;
    sessionSwitchBtn.title = 'Сессия ученика';
    for (const el of document.querySelectorAll('.teacher-only')) {
      el.classList.add('is-hidden');
    }
  }

  // On tablets & mobile viewports, keep tools docked on portrait tablets (>680px)
  // while using an overlay gallery sheet (<=960px) so the canvas stays wide and spacious.
  const isPhoneViewport = () => window.innerWidth <= 680;
  const isOverlayGalleryViewport = () => window.innerWidth <= 960;
  const isCompactViewport = () => window.innerWidth <= 1280;
  if (isOverlayGalleryViewport() || isCompactViewport()) {
    galleryPanel.classList.add('is-collapsed');
    btnToggleGallery?.setAttribute('aria-expanded', 'false');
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
    if (
      !isOverlayGalleryViewport() &&
      Number.isFinite(savedWidth) &&
      savedWidth >= galleryMinWidth
    ) {
      applyGalleryWidth(savedWidth);
    }
  } catch {
    /* ignore */
  }

  const TOOLS_WIDTH_KEY = 'drawlearn.toolsWidth';
  const toolsMinWidth = () => (window.innerWidth <= 960 ? 156 : 176);
  const toolsMaxWidth = () =>
    window.innerWidth <= 960
      ? Math.max(156, Math.min(220, Math.floor(window.innerWidth * 0.28)))
      : Math.max(176, Math.min(390, Math.floor(window.innerWidth * 0.36)));

  function applyToolsWidth(px) {
    const minW = toolsMinWidth();
    const maxW = toolsMaxWidth();
    const width = Math.max(minW, Math.min(maxW, Math.round(px)));
    const scale = Math.max(0.84, Math.min(1.42, width / 248));
    toolsPanel.style.width = `${width}px`;
    toolsPanel.style.minWidth = `${minW}px`;
    toolsPanel.style.maxWidth = `${maxW}px`;
    document.documentElement.style.setProperty('--tools-width', `${width}px`);
    document.documentElement.style.setProperty('--tools-scale', scale.toFixed(3));
    try {
      localStorage.setItem(TOOLS_WIDTH_KEY, String(width));
    } catch {
      /* ignore */
    }
    return width;
  }

  try {
    const savedToolsWidth = Number(localStorage.getItem(TOOLS_WIDTH_KEY));
    if (
      !isPhoneViewport() &&
      Number.isFinite(savedToolsWidth) &&
      savedToolsWidth >= toolsMinWidth()
    ) {
      applyToolsWidth(savedToolsWidth);
    }
  } catch {
    /* ignore */
  }

  let board = null;
  let pendingSaveThumbnail = '';
  let studioOpen = false;
  let fileMenuOpen = false;
  let lastDrawingTool = 'pen';
  let studioLoop = null;
  let focusPulseTimer = null;
  let rightPanelMode = 'stickers'; // 'stickers' | 'stamps'
  let stampLibraryLoop = null;
  let studioPaintTab = 'color'; // 'color' | 'texture'
  let prevBrushSizeBeforeTexture = null;

  function positionFileMenu() {
    if (!fileMenuPopover || !btnFileMenuToggle) return;
    const trigRect = btnFileMenuToggle.getBoundingClientRect();
    const panelRect = toolsPanel?.getBoundingClientRect() || trigRect;
    const popRect = fileMenuPopover.getBoundingClientRect();
    const margin = 10;

    let left = panelRect.right + 10;
    if (left + popRect.width > window.innerWidth - margin) {
      left = Math.max(margin, trigRect.left);
    }
    let top = trigRect.top;
    if (top + popRect.height > window.innerHeight - margin) {
      top = Math.max(margin, window.innerHeight - popRect.height - margin);
    }
    fileMenuPopover.style.left = `${Math.round(left)}px`;
    fileMenuPopover.style.top = `${Math.round(top)}px`;
  }

  function closeFileMenu({restoreTool = false} = {}) {
    if (fileMenuOpen) {
      fileMenuOpen = false;
      fileMenuPopover?.classList.add('is-hidden');
      btnFileMenuToggle?.classList.remove('is-open');
      btnFileMenuToggle?.setAttribute('aria-expanded', 'false');
    }
    if (restoreTool && board && lastDrawingTool && board.tool !== lastDrawingTool) {
      setActiveTool(lastDrawingTool);
    }
  }

  function openFileMenu() {
    if (!fileMenuPopover || !btnFileMenuToggle) return;
    closeStyleStudio();
    fileMenuOpen = true;
    fileMenuPopover.classList.remove('is-hidden');
    btnFileMenuToggle.classList.add('is-open');
    btnFileMenuToggle.setAttribute('aria-expanded', 'true');
    positionFileMenu();
  }

  function toggleFileMenu() {
    if (fileMenuOpen) {
      closeFileMenu();
    } else {
      openFileMenu();
    }
  }

  btnFileMenuToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFileMenu();
  });

  // Clicking on the drawing area or anywhere outside closes the expanding file menu
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!fileMenuOpen) return;
      const target = e.target;
      if (
        fileMenuPopover?.contains(target) ||
        btnFileMenuToggle?.contains(target)
      ) {
        return;
      }
      closeFileMenu();
    },
    true,
  );

  const studioTriggers = [
    brushPreviewBoxEl,
    btnColorPicker,
    btnTexturePicker,
    btnStampColorPicker,
  ].filter(Boolean);

  function syncStudioPaintTabUi() {
    const allowTexture = board ? board.tool !== 'stamp' : true;
    const effectiveTab = allowTexture ? studioPaintTab : 'color';
    studioPaintModeGroupEl?.classList.toggle('is-hidden', !allowTexture);
    studioColorPaneEl?.classList.toggle('is-hidden', effectiveTab !== 'color');
    studioTexturePaneEl?.classList.toggle('is-hidden', effectiveTab !== 'texture');

    if (studioPaintModeGroupEl) {
      for (const btn of studioPaintModeGroupEl.querySelectorAll('[data-paint-mode]')) {
        const active = btn.dataset.paintMode === effectiveTab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      }
    }
  }

  function syncStudioSectionsForTool() {
    if (!board) return;
    const tool = board.tool;
    const showLineStyle =
      tool === 'pen' || tool === 'line' || tool === 'rect' || tool === 'ellipse';
    const showDrawAnim =
      tool === 'pen' ||
      tool === 'line' ||
      tool === 'rect' ||
      tool === 'ellipse' ||
      tool === 'text';
    const showShapeFill = tool === 'rect' || tool === 'ellipse';

    studioLineStyleArea?.classList.toggle('is-hidden', !showLineStyle);
    studioAnimArea?.classList.toggle('is-hidden', !showDrawAnim);
    studioShapeFillArea?.classList.toggle('is-hidden', !showShapeFill);
    syncStudioPaintTabUi();
  }

  function closeStyleStudio() {
    if (!studioOpen) return;
    studioOpen = false;
    styleStudioBackdrop?.classList.add('is-hidden');
    styleStudioBackdrop?.setAttribute('aria-hidden', 'true');
    studioLoop?.stop();
    for (const trigger of studioTriggers) {
      trigger.classList.remove('is-open');
      if (trigger.hasAttribute('aria-expanded')) {
        trigger.setAttribute('aria-expanded', 'false');
      }
    }
  }

  function openStyleStudio(triggerEl = null, focusAreaEl = null, initialTab = null) {
    if (!styleStudioBackdrop) return;
    closeFileMenu();
    if (isPhoneViewport() || isOverlayGalleryViewport()) {
      closeMobileDrawers();
    }
    if (initialTab === 'color' || initialTab === 'texture') {
      studioPaintTab = board?.tool === 'stamp' ? 'color' : initialTab;
    } else if (board) {
      studioPaintTab =
        board.tool !== 'stamp' && board.paintMode === 'texture'
          ? 'texture'
          : 'color';
    }
    syncStudioSectionsForTool();
    studioOpen = true;
    styleStudioBackdrop.classList.remove('is-hidden');
    styleStudioBackdrop.setAttribute('aria-hidden', 'false');

    for (const trigger of studioTriggers) {
      const isTrigger = trigger === triggerEl;
      trigger.classList.toggle('is-open', isTrigger);
      if (trigger.hasAttribute('aria-expanded')) {
        trigger.setAttribute('aria-expanded', String(isTrigger));
      }
    }

    studioLoop?.start();

    if (focusAreaEl && !focusAreaEl.classList.contains('is-hidden')) {
      focusAreaEl.scrollIntoView({block: 'nearest', behavior: 'smooth'});
      clearTimeout(focusPulseTimer);
      for (const sec of [
        studioColorArea,
        studioLineStyleArea,
        studioAnimArea,
        studioShapeFillArea,
      ]) {
        sec?.classList.remove('is-focus-pulse');
      }
      focusAreaEl.classList.add('is-focus-pulse');
      focusPulseTimer = setTimeout(() => {
        focusAreaEl.classList.remove('is-focus-pulse');
      }, 650);
    }
  }

  function toggleStyleStudio(triggerEl, focusAreaEl, initialTab = null) {
    if (studioOpen && triggerEl?.classList.contains('is-open')) {
      closeStyleStudio();
      return;
    }
    openStyleStudio(triggerEl, focusAreaEl, initialTab);
  }

  btnCloseStyleStudio?.addEventListener('click', () => closeStyleStudio());

  styleStudioBackdrop?.addEventListener('pointerdown', (e) => {
    if (e.target === styleStudioBackdrop) {
      closeStyleStudio();
    }
  });

  window.addEventListener('resize', () => {
    studioLoop?.refreshNow();
    if (fileMenuOpen) positionFileMenu();
  });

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
        peerCountEl.textContent = `${count} в сети`;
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
        showToast(message || 'Уведомление синхронизации');
        if (code === 'LINK_REVOKED') {
          pausedBanner.querySelector('span').textContent =
            'Эта ссылка для ученика была отозвана учителем.';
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
    onAnimationsPlayingChange(playing) {
      updateAnimPlayUi(playing);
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
        showToast('Рисование приостановлено учителем');
        return false;
      }
      return true;
    },
    onPlaceSticker: (item, opts) => {
      void board.placeCatalogSticker(item, opts);
      if (isOverlayGalleryViewport()) {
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
      btnPauseLabel.textContent = isPaused ? 'Разрешить детям' : 'Пауза детей';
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
      if (btnSaveBoard) btnSaveBoard.disabled = isPaused;
      if (btnLoadBoard) btnLoadBoard.disabled = isPaused;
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
      nextEnabled ? 'Рисование ученика возобновлено' : 'Рисование ученика приостановлено',
    );
  });

  btnResumeInline?.addEventListener('click', () => {
    if (!isTeacher) return;
    sync.updateSettings({drawingEnabled: true});
    updatePauseUi(true);
    showToast('Рисование ученика возобновлено');
  });

  // ============================================
  // Global Animation Play / Pause Toggle
  // ============================================
  function updateAnimPlayUi(playing) {
    if (!btnAnimPlay) return;
    btnAnimPlay.classList.toggle('is-playing', playing);
    btnAnimPlay.setAttribute('aria-pressed', String(playing));
    btnAnimLabel.textContent = playing ? 'Пауза' : 'Играть';
    btnAnimPlay.title = playing
      ? 'Поставить анимации на паузу'
      : 'Запустить все анимации';
    iconAnimPlay.innerHTML = playing
      ? '<rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" />'
      : '<polygon points="6 4 20 12 6 20 6 4" />';
  }

  btnAnimPlay?.addEventListener('click', () => {
    if (!sync.canEdit()) {
      showToast('Рисование приостановлено учителем');
      return;
    }
    const nextPlaying = !sync.state.settings.animationsPlaying;
    sync.setAnimationsPlaying(nextPlaying);
    board.setAnimationsPlaying(nextPlaying);
    updateAnimPlayUi(nextPlaying);
    showToast(nextPlaying ? 'Анимации запущены' : 'Все анимации на паузе');
  });

  updateAnimPlayUi(true);

  // ============================================
  // Tools, Style Studio Live Preview Loop & Brush Size Slider
  // ============================================
  const lineStyleCanvases = new Map();
  for (const canvas of document.querySelectorAll('[data-line-style-canvas]')) {
    lineStyleCanvases.set(canvas.dataset.lineStyleCanvas, canvas);
  }
  const animCanvases = new Map();
  for (const canvas of document.querySelectorAll('[data-anim-canvas]')) {
    animCanvases.set(canvas.dataset.animCanvas, canvas);
  }
  const shapeFillCanvases = new Map();
  for (const canvas of document.querySelectorAll('[data-shape-fill-canvas]')) {
    shapeFillCanvases.set(canvas.dataset.shapeFillCanvas, canvas);
  }

  studioLoop = new StyleStudioPreviewLoop(
    () => {
      const isFill = board.tool === 'fill';
      const usesTexture =
        board.paintMode === 'texture' &&
        board.tool !== 'stamp' &&
        board.tool !== 'eraser';
      return {
        tool: board.tool,
        color: board.color,
        color2: board.drawAnimColor2,
        textureId: usesTexture ? board.brushTexture : null,
        textureStyle: board.brushTextureStyle,
        lineStyle: isFill ? 'normal' : board.lineStyle,
        drawAnim: isFill ? 'none' : board.drawAnim,
        speed: board.drawAnimSpeed,
        brushSize: board.brushSize,
        eraserSize: board.eraserSize,
        textSize: board.textSize,
        stampId: board.stampId,
        stampSize: board.stampSize,
      };
    },
    {
      sidebarCanvas: sidebarPreviewCanvas,
      heroCanvas: studioHeroCanvas,
      lineStyleCanvases,
      animCanvases,
      shapeFillCanvases,
    },
  );

  function getColorDisplayName(hex) {
    const match = PALETTE.find(
      (c) => c.hex.toLowerCase() === String(hex || '').toLowerCase(),
    );
    return match ? match.name : String(hex || '').toUpperCase();
  }

  function updatePaletteTriggerTooltip() {
    const isTextureActive =
      board.paintMode === 'texture' && board.tool !== 'stamp';
    const tileMeta = getTileMeta(board.brushTexture);
    const tileStyleLbl = getTileStyleLabel(board.brushTextureStyle);
    const colorName = getColorDisplayName(board.color);

    btnColorPicker?.classList.toggle('is-highlighted', !isTextureActive);
    btnTexturePicker?.classList.toggle('is-highlighted', isTextureActive);

    if (btnColorDotEl) {
      btnColorDotEl.style.backgroundColor = board.color;
    }
    if (stampColorDotEl) {
      stampColorDotEl.style.backgroundColor = board.color;
    }
    if (stampColorNameEl) {
      stampColorNameEl.textContent = colorName;
    }
    if (btnStampColorPicker) {
      btnStampColorPicker.title = `Изменить цвет живых фигур (сейчас: ${colorName})`;
    }

    if (btnTexturePicker) {
      const texSummary = tileMeta
        ? `Текстура: ${tileMeta.name} (${tileStyleLbl})`
        : 'Выбрать текстуру';
      btnTexturePicker.title = texSummary;
      btnTexturePicker.setAttribute('aria-label', texSummary);
    }

    if (!btnColorPicker) return;
    if (board.tool === 'stamp') {
      const stampMeta = getAnimatedStampMeta(board.stampId);
      const summary = `${stampMeta.label} · Цвет: ${colorName}`;
      btnColorPicker.title = summary;
      btnColorPicker.setAttribute('aria-label', summary);
      return;
    }
    const styleName = LINE_STYLE_LABELS[board.lineStyle] || 'Обычная';
    const animName = getDrawAnimLabel(board.drawAnim || 'none');
    const paintLabel = isTextureActive && tileMeta
      ? `Текстура: ${tileMeta.name}`
      : `Цвет: ${colorName}`;
    const summary = `${paintLabel} · ${styleName} · ${animName}`;
    btnColorPicker.title = summary;
    btnColorPicker.setAttribute('aria-label', summary);
  }

  function renderPalette() {
    colorSwatchesEl.innerHTML = '';
    const isColorMode = board.paintMode !== 'texture' || board.tool === 'stamp';
    for (const c of PALETTE) {
      const active =
        isColorMode && c.hex.toLowerCase() === board.color.toLowerCase();
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-swatch${active ? ' is-active' : ''}`;
      btn.style.backgroundColor = c.hex;
      btn.title = c.name;
      btn.setAttribute('aria-label', c.name);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(active));
      btn.dataset.hex = c.hex;
      btn.addEventListener('click', () => {
        setActiveColor(c.hex);
      });
      colorSwatchesEl.appendChild(btn);
    }

    if (stampQuickColorsEl) {
      stampQuickColorsEl.innerHTML = '';
      for (const c of PALETTE) {
        const active = c.hex.toLowerCase() === board.color.toLowerCase();
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `stamp-quick-swatch${active ? ' is-active' : ''}`;
        btn.style.backgroundColor = c.hex;
        btn.title = c.name;
        btn.setAttribute('aria-label', `Цвет живой фигуры: ${c.name}`);
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(active));
        btn.dataset.hex = c.hex;
        btn.addEventListener('click', () => {
          setActiveColor(c.hex);
        });
        stampQuickColorsEl.appendChild(btn);
      }
    }
  }

  function renderBrushTextureGrid() {
    if (!studioTextureGridEl) return;
    const styleId = board.brushTextureStyle || 'cartoon';
    const isPixel = styleId === 'minecraft';
    const isPhoto = styleId === 'realistic';
    const isTextureMode = board.paintMode === 'texture';
    studioTextureGridEl.innerHTML = '';

    for (const tile of FILL_TILES) {
      const active = isTextureMode && tile.id === board.brushTexture;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `studio-texture-card${active ? ' is-active' : ''}`;
      btn.dataset.brushTextureId = tile.id;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(active));
      const fullLabel = `${tile.name} (${getTileStyleLabel(styleId)})`;
      btn.title = fullLabel;
      btn.setAttribute('aria-label', `Текстура «${tile.name}», стиль ${getTileStyleLabel(styleId)}`);

      const thumb = document.createElement('span');
      thumb.className = `studio-texture-thumb${isPixel ? ' is-pixelated' : ''}${isPhoto ? ' is-photo' : ''}`;
      thumb.style.backgroundImage = `url("${getTilePreviewUrl(tile.id, styleId)}")`;

      const nameEl = document.createElement('span');
      nameEl.className = 'studio-texture-name';
      nameEl.textContent = tile.name;

      btn.append(thumb, nameEl);
      btn.addEventListener('click', () => {
        setActiveBrushTexture(tile.id);
      });
      studioTextureGridEl.appendChild(btn);
    }
  }

  function updateBrushTextureUi() {
    const isTextureMode = board.paintMode === 'texture' && board.tool !== 'stamp';
    if (studioTextureStyleGroupEl) {
      for (const btn of studioTextureStyleGroupEl.querySelectorAll('[data-brush-texture-style]')) {
        const active = btn.dataset.brushTextureStyle === board.brushTextureStyle;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      }
    }
    if (studioTextureGridEl) {
      for (const btn of studioTextureGridEl.querySelectorAll('[data-brush-texture-id]')) {
        const active =
          isTextureMode && btn.dataset.brushTextureId === board.brushTexture;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', String(active));
      }
    }
    for (const btn of colorSwatchesEl.querySelectorAll('.color-swatch')) {
      const active =
        !isTextureMode &&
        btn.dataset.hex.toLowerCase() === board.color.toLowerCase();
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    }
    if (stampQuickColorsEl) {
      for (const btn of stampQuickColorsEl.querySelectorAll('.stamp-quick-swatch')) {
        const active = btn.dataset.hex.toLowerCase() === board.color.toLowerCase();
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', String(active));
      }
    }
    updatePaletteTriggerTooltip();
  }

  function updateBrushPreview() {
    if (!brushPreviewBoxEl) return;

    const isDrawingPreview =
      board.tool === 'pen' ||
      board.tool === 'stamp' ||
      board.tool === 'line' ||
      board.tool === 'rect' ||
      board.tool === 'ellipse' ||
      board.tool === 'eraser' ||
      board.tool === 'text';

    brushPreviewBoxEl.classList.toggle('is-hidden', !isDrawingPreview);
    if (!isDrawingPreview) {
      studioLoop?.refreshNow();
      return;
    }

    studioLoop?.refreshNow();
  }

  function updateLineStyleUi() {
    const activeStyle = board.lineStyle || 'normal';
    if (lineStyleGroupEl) {
      for (const el of lineStyleGroupEl.querySelectorAll('[data-line-style]')) {
        const active = el.dataset.lineStyle === activeStyle;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-checked', String(active));
      }
    }
    updatePaletteTriggerTooltip();
    studioLoop?.refreshNow();
  }

  function updateShapeFillUi() {
    const activeFill = board.shapeFillMode || 'none';
    if (shapeFillGroupEl) {
      for (const el of shapeFillGroupEl.querySelectorAll('[data-shape-fill]')) {
        const active = el.dataset.shapeFill === activeFill;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-checked', String(active));
      }
    }
    studioLoop?.refreshNow();
  }

  function renderDrawAnimColor2Swatches() {
    if (!drawAnimColor2SwatchesEl) return;
    drawAnimColor2SwatchesEl.innerHTML = '';
    for (const c of DRAW_ANIM_COLOR2_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `draw-anim-color2-dot${
        c.hex.toLowerCase() === board.drawAnimColor2.toLowerCase() ? ' is-active' : ''
      }`;
      btn.style.backgroundColor = c.hex;
      btn.title = `Второй цвет: ${c.name}`;
      btn.setAttribute('aria-label', `Второй цвет: ${c.name}`);
      btn.dataset.hex = c.hex;
      btn.addEventListener('click', () => setDrawAnimColor2(c.hex));
      drawAnimColor2SwatchesEl.appendChild(btn);
    }
  }

  function setDrawAnimColor2(hex) {
    board.setDrawAnimColor2(hex);
    if (inputDrawAnimColor2) {
      inputDrawAnimColor2.value = hex;
    }
    if (drawAnimColor2SwatchesEl) {
      for (const btn of drawAnimColor2SwatchesEl.querySelectorAll('.draw-anim-color2-dot')) {
        btn.classList.toggle(
          'is-active',
          btn.dataset.hex.toLowerCase() === hex.toLowerCase(),
        );
      }
    }
    updateDrawAnimUi();
    updateBrushPreview();
    studioLoop?.refreshNow();
  }

  function updateDrawAnimUi() {
    const activeAnim = board.drawAnim || 'none';
    const isAnimated = activeAnim !== 'none';

    if (drawAnimGridEl) {
      for (const btn of drawAnimGridEl.querySelectorAll('[data-draw-anim]')) {
        const active = btn.dataset.drawAnim === activeAnim;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', String(active));
      }
    }

    const showColor2 = activeAnim === 'fade';
    drawAnimColor2RowEl?.classList.toggle('is-hidden', !showColor2);
    drawAnimSpeedRowEl?.classList.toggle('is-hidden', !isAnimated);
    studioAnimExtras?.classList.toggle('is-hidden', !showColor2 && !isAnimated);

    if (drawAnimSpeedGroupEl) {
      for (const btn of drawAnimSpeedGroupEl.querySelectorAll('[data-draw-anim-speed]')) {
        btn.classList.toggle(
          'is-active',
          btn.dataset.drawAnimSpeed === board.drawAnimSpeed,
        );
      }
    }

    updatePaletteTriggerTooltip();
    studioLoop?.refreshNow();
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
      const multiLabel = `${tile.name} (${getTileStyleLabel(styleId)})`;
      btn.title = multiLabel;
      btn.setAttribute('aria-label', `Узор «${tile.name}», стиль ${getTileStyleLabel(styleId)}`);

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
      fillTileLabelEl.textContent = isFillTool ? 'Заливка' : 'Узор фигуры';
    }

    if (fillActiveReadoutEl) {
      if (showingTiles) {
        const meta = getTileMeta(board.fillTile);
        const styleLbl = getTileStyleLabel(board.fillTileStyle);
        fillActiveReadoutEl.textContent = meta ? `${meta.name} · ${styleLbl}` : styleLbl;
      } else {
        fillActiveReadoutEl.textContent = getColorDisplayName(board.color);
      }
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
    const wasTexture = board.paintMode === 'texture';
    board.setPaintMode('color');
    board.setColor(hex);
    if (wasTexture && prevBrushSizeBeforeTexture != null) {
      board.setBrushSize(prevBrushSizeBeforeTexture);
      prevBrushSizeBeforeTexture = null;
    }
    if (studioCustomColorInput) studioCustomColorInput.value = hex;
    updateBrushTextureUi();
    if (board.tool === 'fill') {
      board.setFillMode('color');
      updateFillTileUi();
    }
    updateLineStyleUi();
    updateDrawAnimUi();
    updateShapeFillUi();
    updateSizeVisuals(board.tool);
    updateBrushPreview();
    studioLoop?.refreshNow();
    stampLibraryLoop?.refreshNow();
  }

  function setActiveBrushTexture(tileId, {styleId = null} = {}) {
    const wasColor = board.paintMode !== 'texture';
    board.setPaintMode('texture');
    if (tileId) {
      board.setBrushTexture(tileId);
      board.setFillTile(tileId);
    }
    if (styleId) {
      board.setBrushTextureStyle(styleId);
      board.setFillTileStyle(styleId);
    } else {
      board.setFillTileStyle(board.brushTextureStyle);
    }
    // Color-cycling animations hide textures; keep motion/sparkle/blink/flow effects intact
    if (board.drawAnim === 'rainbow' || board.drawAnim === 'fade') {
      board.setDrawAnim('none');
    }
    // Auto-bump thin brushes so textures like wood, leaves, water, and fire are clearly visible
    if (
      wasColor &&
      (board.tool === 'pen' || board.tool === 'line') &&
      board.brushSize < 18
    ) {
      prevBrushSizeBeforeTexture = board.brushSize;
      board.setBrushSize(24);
    }
    if (board.tool === 'fill') {
      board.setFillMode('tile');
    }
    if (styleId) {
      renderBrushTextureGrid();
      renderTilePalette();
    }
    updateBrushTextureUi();
    updateFillTileUi();
    updateLineStyleUi();
    updateDrawAnimUi();
    updateShapeFillUi();
    updateSizeVisuals(board.tool);
    updateBrushPreview();
    studioLoop?.refreshNow();
  }

  // Open Board-Area Style Studio Window from the live preview bar, palette, or texture button
  brushPreviewBoxEl?.addEventListener('click', () => {
    if (board.tool === 'eraser') return;
    toggleStyleStudio(brushPreviewBoxEl, studioColorArea);
  });

  btnColorPicker?.addEventListener('click', () => {
    toggleStyleStudio(btnColorPicker, studioColorArea, 'color');
  });

  btnStampColorPicker?.addEventListener('click', () => {
    toggleStyleStudio(btnStampColorPicker, studioColorArea, 'color');
  });

  btnTexturePicker?.addEventListener('click', () => {
    if (board.tool === 'stamp') return;
    if (board.paintMode !== 'texture') {
      setActiveBrushTexture(board.brushTexture);
    }
    toggleStyleStudio(btnTexturePicker, studioColorArea, 'texture');
  });

  studioPaintModeGroupEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-paint-mode]');
    if (!btn) return;
    const mode = btn.dataset.paintMode === 'texture' ? 'texture' : 'color';
    studioPaintTab = mode;
    syncStudioPaintTabUi();
    if (mode === 'texture') {
      setActiveBrushTexture(board.brushTexture);
    } else {
      setActiveColor(board.color);
    }
  });

  studioTextureStyleGroupEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-brush-texture-style]');
    if (!btn) return;
    setActiveBrushTexture(board.brushTexture, {
      styleId: btn.dataset.brushTextureStyle,
    });
  });

  studioCustomColorInput?.addEventListener('input', () => {
    setActiveColor(studioCustomColorInput.value);
  });

  lineStyleGroupEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-line-style]');
    if (!btn) return;
    board.setLineStyle(btn.dataset.lineStyle);
    updateLineStyleUi();
    updateShapeFillUi();
    updateBrushPreview();
    studioLoop?.refreshNow();
  });

  drawAnimGridEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-draw-anim]');
    if (!btn) return;
    board.setDrawAnim(btn.dataset.drawAnim);
    updateDrawAnimUi();
    updateBrushPreview();
    studioLoop?.refreshNow();
  });

  inputDrawAnimColor2?.addEventListener('input', () => {
    setDrawAnimColor2(inputDrawAnimColor2.value);
  });

  drawAnimSpeedGroupEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-draw-anim-speed]');
    if (!btn) return;
    board.setDrawAnimSpeed(btn.dataset.drawAnimSpeed);
    updateDrawAnimUi();
    studioLoop?.refreshNow();
  });

  shapeFillGroupEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-shape-fill]');
    if (!btn) return;
    board.setShapeFillMode(btn.dataset.shapeFill);
    updateShapeFillUi();
    updateFillTileUi();
    studioLoop?.refreshNow();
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

  // ============================================
  // Brush Size Scroll Bar & Live Circle Indicator
  // ============================================
  let sizeFloatHideTimer = null;

  function getSizeMode(tool) {
    if (tool === 'eraser') return 'eraser';
    if (tool === 'text') return 'text';
    if (tool === 'stamp') return 'stamp';
    return 'brush';
  }

  function getCurrentSizeForTool(tool) {
    const mode = getSizeMode(tool);
    if (mode === 'eraser') return board.eraserSize;
    if (mode === 'text') return board.textSize;
    if (mode === 'stamp') return board.stampSize;
    return board.brushSize;
  }

  function updateSizeVisuals(tool) {
    if (!sizeSliderEl || !sizeCircleDotEl || !sizeReadoutEl) return;
    const mode = getSizeMode(tool);
    const cfg = SIZE_CONFIG[mode];
    const current = getCurrentSizeForTool(tool);

    sizeSliderEl.min = String(cfg.min);
    sizeSliderEl.max = String(cfg.max);
    sizeSliderEl.step = String(cfg.step);
    sizeSliderEl.value = String(current);
    sizeSliderEl.title = `${cfg.label}: ${current}px`;
    sizeSliderEl.setAttribute('aria-label', cfg.label);

    sizeReadoutEl.textContent = `${current}px`;
    if (sizeCircleBadgeEl) {
      sizeCircleBadgeEl.title = `${cfg.label}: ${current}px`;
    }

    // Compact proportional circle inside the slider badge (5px..22px)
    const ratio = (current - cfg.min) / Math.max(1, cfg.max - cfg.min);
    const compactDiameter = Math.round(5 + ratio * 17);
    sizeCircleDotEl.style.width = `${compactDiameter}px`;
    sizeCircleDotEl.style.height = `${compactDiameter}px`;

    const useTextureDot =
      mode !== 'eraser' &&
      mode !== 'stamp' &&
      board.paintMode === 'texture' &&
      Boolean(getTileMeta(board.brushTexture));
    const texPreviewUrl = useTextureDot
      ? getTilePreviewUrl(board.brushTexture, board.brushTextureStyle)
      : '';
    const texMeta = useTextureDot ? getTileMeta(board.brushTexture) : null;

    if (mode === 'eraser') {
      sizeCircleDotEl.style.background = '#e2e8f0';
      sizeCircleDotEl.style.border = '1.5px dashed #64748b';
    } else if (useTextureDot) {
      sizeCircleDotEl.style.background = `url("${texPreviewUrl}") center / cover no-repeat`;
      sizeCircleDotEl.style.border = '1.5px solid rgba(15, 23, 42, 0.28)';
    } else {
      sizeCircleDotEl.style.background = board.color;
      sizeCircleDotEl.style.border =
        board.color.toLowerCase() === '#ffffff' ? '1.5px solid #94a3b8' : 'none';
    }

    // Floating actual-size circle preview
    if (brushSizeFloatCircleEl && brushSizeFloatTextEl && brushSizeFloatReadoutEl) {
      brushSizeFloatReadoutEl.textContent = `${current}px`;
      const isText = mode === 'text';
      brushSizeFloatCircleEl.classList.toggle('is-hidden', isText);
      brushSizeFloatTextEl.classList.toggle('is-hidden', !isText);

      if (isText) {
        const fontPx = Math.max(16, Math.min(54, Math.round(current * 0.65)));
        const textPreviewColor =
          useTextureDot && texMeta ? texMeta.fallbackColor : board.color;
        brushSizeFloatTextEl.style.fontSize = `${fontPx}px`;
        brushSizeFloatTextEl.style.color = textPreviewColor;
        brushSizeFloatTextEl.style.textShadow =
          textPreviewColor.toLowerCase() === '#ffffff'
            ? '0 0 2px rgba(15, 23, 42, 0.7)'
            : 'none';
      } else {
        const visualDiameter = Math.max(3, Math.min(76, current));
        brushSizeFloatCircleEl.style.width = `${visualDiameter}px`;
        brushSizeFloatCircleEl.style.height = `${visualDiameter}px`;
        if (mode === 'eraser') {
          brushSizeFloatCircleEl.style.background = '#e2e8f0';
          brushSizeFloatCircleEl.style.border = '2px dashed #64748b';
        } else if (useTextureDot) {
          brushSizeFloatCircleEl.style.background = `url("${texPreviewUrl}") center / cover no-repeat`;
          brushSizeFloatCircleEl.style.border = '1.5px solid rgba(15, 23, 42, 0.28)';
        } else {
          brushSizeFloatCircleEl.style.background = board.color;
          brushSizeFloatCircleEl.style.border =
            board.color.toLowerCase() === '#ffffff' ? '1.5px solid #94a3b8' : 'none';
        }
      }
    }
  }

  function showBrushSizeFloat() {
    if (!brushSizeFloatEl || !sizeSectionEl) return;
    clearTimeout(sizeFloatHideTimer);
    brushSizeFloatEl.classList.remove('is-hidden');
    const panelRect = toolsPanel.getBoundingClientRect();
    const sizeRect = sizeSectionEl.getBoundingClientRect();
    const floatRect = brushSizeFloatEl.getBoundingClientRect();
    const margin = 10;

    let left = panelRect.right + 12;
    if (left + floatRect.width > window.innerWidth - margin) {
      left = Math.max(margin, window.innerWidth - floatRect.width - margin);
    }
    let top = sizeRect.top + sizeRect.height / 2 - floatRect.height / 2;
    top = Math.max(margin, Math.min(window.innerHeight - floatRect.height - margin, top));

    brushSizeFloatEl.style.left = `${Math.round(left)}px`;
    brushSizeFloatEl.style.top = `${Math.round(top)}px`;
    requestAnimationFrame(() => brushSizeFloatEl.classList.add('is-visible'));
  }

  function scheduleHideBrushSizeFloat(delay = 650) {
    if (!brushSizeFloatEl) return;
    clearTimeout(sizeFloatHideTimer);
    sizeFloatHideTimer = setTimeout(() => {
      brushSizeFloatEl.classList.remove('is-visible');
      setTimeout(() => {
        if (!brushSizeFloatEl.classList.contains('is-visible')) {
          brushSizeFloatEl.classList.add('is-hidden');
        }
      }, 170);
    }, delay);
  }

  sizeSliderEl?.addEventListener('pointerdown', () => {
    updateSizeVisuals(board.tool);
    showBrushSizeFloat();
  });

  sizeSliderEl?.addEventListener('input', () => {
    const px = Number(sizeSliderEl.value);
    const mode = getSizeMode(board.tool);
    if (mode === 'eraser') {
      board.setEraserSize(px);
    } else if (mode === 'text') {
      board.setTextSize(px);
    } else if (mode === 'stamp') {
      board.setStampSize(px);
      syncStampSizeControls();
    } else {
      board.setBrushSize(px);
      prevBrushSizeBeforeTexture = null;
    }
    updateSizeVisuals(board.tool);
    updateBrushPreview();
    studioLoop?.refreshNow();
    showBrushSizeFloat();
    scheduleHideBrushSizeFloat(750);
  });

  sizeSliderEl?.addEventListener('pointerup', () => scheduleHideBrushSizeFloat(500));
  sizeSliderEl?.addEventListener('pointercancel', () => scheduleHideBrushSizeFloat(250));
  sizeSliderEl?.addEventListener('change', () => scheduleHideBrushSizeFloat(500));

  // ============================================
  // Animated Shapes Stamp Library (replaces right Gallery on Kaleidoscope tap)
  // ============================================
  const stampCanvases = new Map();

  function renderStampLibraryGrid() {
    if (!stampLibraryGridEl) return;
    stampLibraryGridEl.innerHTML = '';
    stampCanvases.clear();
    for (const stamp of ANIMATED_STAMPS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `stamp-card${stamp.id === board.stampId ? ' is-active' : ''}`;
      btn.dataset.stampId = stamp.id;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(stamp.id === board.stampId));
      btn.title = stamp.label;
      btn.setAttribute('aria-label', stamp.label);

      const canvas = document.createElement('canvas');
      canvas.className = 'stamp-card-canvas';
      canvas.width = 116;
      canvas.height = 116;
      btn.appendChild(canvas);
      stampCanvases.set(stamp.id, canvas);

      btn.addEventListener('click', () => {
        board.setStampId(stamp.id);
        updateStampLibrarySelection();
        if (board.tool !== 'stamp') {
          setActiveTool('stamp');
        } else {
          updatePaletteTriggerTooltip();
          updateBrushPreview();
        }
        if (isOverlayGalleryViewport()) {
          closeMobileDrawers();
        }
      });

      stampLibraryGridEl.appendChild(btn);
    }

    stampLibraryLoop = new StampLibraryPreviewLoop(() => board.color, stampCanvases);
  }

  function updateStampLibrarySelection() {
    if (!stampLibraryGridEl) return;
    for (const btn of stampLibraryGridEl.querySelectorAll('[data-stamp-id]')) {
      const active = btn.dataset.stampId === board.stampId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    }
  }

  function syncStampSizeControls() {
    const px = board.stampSize;
    if (stampSizeSliderEl) stampSizeSliderEl.value = String(px);
    if (stampSizeReadoutEl) stampSizeReadoutEl.textContent = `${px}px`;
  }

  stampSizeSliderEl?.addEventListener('input', () => {
    const px = Number(stampSizeSliderEl.value);
    board.setStampSize(px);
    syncStampSizeControls();
    if (board.tool === 'stamp') {
      updateSizeVisuals('stamp');
      updateBrushPreview();
      studioLoop?.refreshNow();
    }
  });

  stampGapGroupEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-stamp-gap]');
    if (!btn) return;
    const gap = Number(btn.dataset.stampGap);
    board.setStampGap(gap);
    for (const b of stampGapGroupEl.querySelectorAll('[data-stamp-gap]')) {
      b.classList.toggle('is-active', b === btn);
    }
  });

  function setRightPanelMode(mode, {openPanel = true} = {}) {
    rightPanelMode = mode === 'stamps' ? 'stamps' : 'stickers';
    const isStamps = rightPanelMode === 'stamps';
    stickerGalleryView?.classList.toggle('is-hidden', isStamps);
    stampLibraryView?.classList.toggle('is-hidden', !isStamps);

    if (openPanel) {
      if (isOverlayGalleryViewport()) {
        toolsPanel.classList.remove('is-open');
        drawerBackdrop.classList.remove('is-hidden');
      }
      galleryPanel.classList.remove('is-collapsed');
      btnToggleGallery?.setAttribute('aria-expanded', 'true');
    }

    const panelVisible = !galleryPanel.classList.contains('is-collapsed');
    btnOpenGalleryTool?.classList.toggle('is-active', !isStamps && panelVisible);
    if (isStamps && panelVisible) {
      stampLibraryLoop?.start();
    } else {
      stampLibraryLoop?.stop();
    }
  }

  btnOpenGalleryTool?.addEventListener('click', () => {
    const collapsed = galleryPanel.classList.contains('is-collapsed');
    if (!collapsed && rightPanelMode === 'stickers') {
      galleryPanel.classList.add('is-collapsed');
      btnToggleGallery?.setAttribute('aria-expanded', 'false');
      btnOpenGalleryTool?.classList.remove('is-active');
      if (isOverlayGalleryViewport()) {
        drawerBackdrop.classList.add('is-hidden');
      }
      return;
    }
    setRightPanelMode('stickers', {openPanel: true});
  });

  btnSwitchToStickers?.addEventListener('click', () => {
    setRightPanelMode('stickers', {openPanel: true});
  });

  btnCloseStampLibrary?.addEventListener('click', () => {
    galleryPanel.classList.add('is-collapsed');
    btnToggleGallery?.setAttribute('aria-expanded', 'false');
    btnOpenGalleryTool?.classList.remove('is-active');
    stampLibraryLoop?.stop();
    if (isOverlayGalleryViewport()) {
      drawerBackdrop.classList.add('is-hidden');
    }
  });

  function setActiveTool(tool) {
    closeStyleStudio();
    closeFileMenu();
    lastDrawingTool = tool;
    board.setTool(tool);
    for (const btn of document.querySelectorAll('.tool-btn')) {
      btn.classList.toggle('is-active', btn.dataset.tool === tool);
    }

    const showSizes =
      tool === 'pen' ||
      tool === 'stamp' ||
      tool === 'eraser' ||
      tool === 'line' ||
      tool === 'rect' ||
      tool === 'ellipse' ||
      tool === 'text';
    const showColor =
      tool === 'pen' ||
      tool === 'line' ||
      tool === 'rect' ||
      tool === 'ellipse' ||
      tool === 'fill' ||
      tool === 'text';
    const showControlsSection = showColor || showSizes;

    drawControlsSectionEl?.classList.toggle('is-hidden', !showControlsSection);
    colorSectionEl?.classList.toggle('is-hidden', !showColor);
    btnTexturePicker?.classList.toggle('is-hidden', tool === 'stamp');
    sizeSectionEl?.classList.toggle('is-hidden', !showSizes);

    if (showSizes) {
      updateSizeVisuals(tool);
    }
    if (tool === 'stamp') {
      syncStampSizeControls();
      setRightPanelMode('stamps', {openPanel: true});
    }
    updateBrushTextureUi();
    updateLineStyleUi();
    updateDrawAnimUi();
    updateShapeFillUi();
    updateBrushPreview();
    updateFillTileUi();
  }

  for (const btn of document.querySelectorAll('.tool-btn')) {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      const nextTool = btn.dataset.tool;
      setActiveTool(nextTool);
      if (isPhoneViewport() && nextTool !== 'fill' && nextTool !== 'stamp') {
        closeMobileDrawers();
      } else if (isOverlayGalleryViewport() && nextTool !== 'stamp') {
        closeMobileDrawers();
      }
    });
  }

  renderPalette();
  renderBrushTextureGrid();
  updateBrushTextureUi();
  renderDrawAnimColor2Swatches();
  renderTilePalette();
  renderStampLibraryGrid();
  syncStampSizeControls();
  onRealisticTilesReady(() => {
    if (board.fillTileStyle === 'realistic') {
      renderTilePalette();
    }
    if (board.brushTextureStyle === 'realistic') {
      renderBrushTextureGrid();
      updateSizeVisuals(board.tool);
      studioLoop?.refreshNow();
    }
  });
  preloadRealisticTiles();
  setActiveTool('pen');

  // ============================================
  // Selection Contextual Bar
  // ============================================
  function renderSelectionBar(selection) {
    if (!selection || !sync.canEdit()) {
      selectionBar.classList.add('is-hidden');
      return;
    }
    selectionBar.classList.remove('is-hidden');

    if (selection.isMultiSelection || selection.isAreaSelection) {
      const count = selection.count || 0;
      if (selectionCountWrap && selectionCountLabel) {
        selectionCountWrap.classList.remove('is-hidden');
        selectionCountLabel.textContent =
          count > 0 ? `Выбрано: ${count}` : 'Выделенная область';
      }
      selectionAnimWrap?.classList.add('is-hidden');
      selectionLayerWrap?.classList.add('is-hidden');
      btnSelUp?.classList.add('is-hidden');
      btnSelDown?.classList.add('is-hidden');
      btnSelDup?.classList.toggle('is-hidden', count === 0);
      return;
    }

    const obj = selection;
    selectionCountWrap?.classList.add('is-hidden');
    selectionLayerWrap?.classList.remove('is-hidden');
    btnSelUp?.classList.remove('is-hidden');
    btnSelDown?.classList.remove('is-hidden');
    btnSelDup?.classList.remove('is-hidden');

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
      lbl.textContent = 'Действие';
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
  // History & Camera Controls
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
    if (isPhoneViewport() || isOverlayGalleryViewport()) {
      drawerBackdrop.classList.remove('is-hidden');
    }
  }

  function closeMobileDrawers() {
    closeStyleStudio();
    closeFileMenu();
    toolsPanel.classList.remove('is-open');
    if (isOverlayGalleryViewport()) {
      galleryPanel.classList.add('is-collapsed');
      btnToggleGallery?.setAttribute('aria-expanded', 'false');
      btnOpenGalleryTool?.classList.remove('is-active');
      stampLibraryLoop?.stop();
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

  btnToggleGallery?.addEventListener('click', () => {
    const collapsed = galleryPanel.classList.contains('is-collapsed');
    if (!collapsed && rightPanelMode === 'stamps') {
      setRightPanelMode('stickers', {openPanel: true});
      return;
    }

    if (collapsed) {
      setRightPanelMode('stickers', {openPanel: true});
    } else {
      galleryPanel.classList.add('is-collapsed');
      btnToggleGallery?.setAttribute('aria-expanded', 'false');
      btnOpenGalleryTool?.classList.remove('is-active');
      stampLibraryLoop?.stop();
      if (isOverlayGalleryViewport()) {
        drawerBackdrop.classList.add('is-hidden');
      }
    }
  });

  btnCloseGallery.addEventListener('click', () => {
    galleryPanel.classList.add('is-collapsed');
    btnToggleGallery?.setAttribute('aria-expanded', 'false');
    btnOpenGalleryTool?.classList.remove('is-active');
    stampLibraryLoop?.stop();
    if (isOverlayGalleryViewport()) {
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
    if (isOverlayGalleryViewport()) return;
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
    if (!isOverlayGalleryViewport()) {
      if (!galleryPanel.classList.contains('is-collapsed')) {
        const current = Number.parseFloat(
          galleryPanel.style.width || getComputedStyle(galleryPanel).width,
        );
        if (Number.isFinite(current)) applyGalleryWidth(current);
      }
      if (!isPhoneViewport()) {
        toolsPanel.classList.remove('is-open');
        drawerBackdrop.classList.add('is-hidden');
      }
    } else {
      galleryPanel.style.width = '';
      galleryPanel.style.minWidth = '';
      galleryPanel.style.maxWidth = '';
    }
    if (!isPhoneViewport()) {
      const currentTools = Number.parseFloat(
        toolsPanel.style.width || getComputedStyle(toolsPanel).width,
      );
      if (Number.isFinite(currentTools)) applyToolsWidth(currentTools);
    } else {
      toolsPanel.style.width = '';
      toolsPanel.style.minWidth = '';
      toolsPanel.style.maxWidth = '';
      document.documentElement.style.setProperty('--tools-scale', '1');
    }
    if (fileMenuOpen) {
      positionFileMenu();
    }
  });

  // Desktop & tablet resizable left tools menu handle (drag right edge to scale menu & icon sizes)
  let toolsResizePointerId = null;
  let toolsResizeRaf = 0;
  let toolsResizeNextX = 0;

  function flushToolsResize() {
    toolsResizeRaf = 0;
    if (toolsResizePointerId == null) return;
    const panelLeft = toolsPanel.getBoundingClientRect().left;
    applyToolsWidth(toolsResizeNextX - panelLeft);
    updateBrushPreview();
    studioLoop?.refreshNow();
  }

  function onToolsResizeMove(e) {
    if (toolsResizePointerId == null || e.pointerId !== toolsResizePointerId) return;
    toolsResizeNextX = e.clientX;
    if (!toolsResizeRaf) {
      toolsResizeRaf = requestAnimationFrame(flushToolsResize);
    }
  }

  function stopToolsResize(e) {
    if (toolsResizePointerId == null) return;
    if (e && e.pointerId !== toolsResizePointerId) return;
    const pointerId = toolsResizePointerId;
    if (toolsResizeRaf) {
      cancelAnimationFrame(toolsResizeRaf);
      toolsResizeRaf = 0;
    }
    const panelLeft = toolsPanel.getBoundingClientRect().left;
    applyToolsWidth(toolsResizeNextX - panelLeft);
    updateBrushPreview();
    studioLoop?.refreshNow();
    toolsResizePointerId = null;
    toolsResizeHandle?.classList.remove('is-dragging');
    document.body.classList.remove('is-resizing-tools');
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    document.removeEventListener('pointermove', onToolsResizeMove, true);
    document.removeEventListener('pointerup', stopToolsResize, true);
    document.removeEventListener('pointercancel', stopToolsResize, true);
    try {
      toolsResizeHandle?.releasePointerCapture?.(pointerId);
    } catch {
      /* already released */
    }
  }

  toolsResizeHandle?.addEventListener('pointerdown', (e) => {
    if (isPhoneViewport()) return;
    if (e.button != null && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    toolsResizePointerId = e.pointerId;
    toolsResizeNextX = e.clientX;
    toolsResizeHandle.classList.add('is-dragging');
    document.body.classList.add('is-resizing-tools');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    try {
      toolsResizeHandle.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    document.addEventListener('pointermove', onToolsResizeMove, true);
    document.addEventListener('pointerup', stopToolsResize, true);
    document.addEventListener('pointercancel', stopToolsResize, true);
  });

  // ============================================
  // Modals: Share Link, Session Switcher, New, Save, Load, Export JPG
  // ============================================
  function openModal(modal) {
    closeStyleStudio();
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
      hint.textContent = 'Персональных ссылок пока нет. Нажмите «Создать ссылку», чтобы сделать новую.';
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
      labelEl.textContent = item.label || 'Ссылка ученика';

      const metaEl = document.createElement('span');
      metaEl.className = 'link-item-meta';
      metaEl.textContent = item.revoked
        ? 'Отозвана'
        : new Date(item.createdAt || Date.now()).toLocaleDateString('ru-RU');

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
      copyBtn.textContent = 'Копировать ссылку';
      copyBtn.disabled = Boolean(item.revoked);
      copyBtn.addEventListener('click', async () => {
        const ok = await copyText(url);
        showToast(ok ? 'Ссылка ученика скопирована!' : 'Не удалось скопировать — выделите ссылку вручную');
      });

      const revokeBtn = document.createElement('button');
      revokeBtn.type = 'button';
      revokeBtn.className = 'action-btn';
      revokeBtn.textContent = item.revoked ? 'Отозвана' : 'Отозвать';
      revokeBtn.disabled = Boolean(item.revoked);
      revokeBtn.addEventListener('click', () => {
        sync.revokeStudentLink(item.token);
        showToast('Ссылка отозвана');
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
    showToast('Создана новая ссылка для ученика');
  });

  btnCopyDirectStudent?.addEventListener('click', async () => {
    const ok = await copyText(directStudentUrlInput.value);
    showToast(ok ? 'Прямая ссылка скопирована!' : 'Не удалось скопировать');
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

  // New Black / White Page Modal (Teacher)
  let pendingClearBg = '#000000';
  const modalClearTitleEl = document.getElementById('modal-clear-title');

  function openNewPageConfirm(bgHex) {
    if (!isTeacher) return;
    pendingClearBg = bgHex;
    const isWhite = bgHex.toLowerCase() === '#ffffff';
    if (modalClearTitleEl) {
      modalClearTitleEl.textContent = isWhite
        ? 'Начать новый белый лист?'
        : 'Начать новый чёрный лист?';
    }
    if (btnConfirmClear) {
      btnConfirmClear.textContent = isWhite ? 'Новый белый лист' : 'Новый чёрный лист';
    }
    openModal(modalClear);
  }

  btnNewBoardBlack?.addEventListener('click', () => {
    closeFileMenu({restoreTool: true});
    openNewPageConfirm('#000000');
  });
  btnNewBoardWhite?.addEventListener('click', () => {
    closeFileMenu({restoreTool: true});
    openNewPageConfirm('#ffffff');
  });

  btnConfirmClear?.addEventListener('click', () => {
    if (!isTeacher) return;
    const targetBg = pendingClearBg || '#000000';
    sync.clearBoard(targetBg);
    board.renderFullState(sync.state);
    board.clearHistory();
    // Auto-flip pen color if it matches the new page background so strokes are immediately visible
    if (board.paintMode !== 'texture') {
      if (targetBg.toLowerCase() === '#000000' && board.color.toLowerCase() === '#000000') {
        setActiveColor('#ffffff');
      } else if (targetBg.toLowerCase() === '#ffffff' && board.color.toLowerCase() === '#ffffff') {
        setActiveColor('#000000');
      }
    }
    closeModal(modalClear);
    if (lastDrawingTool && board.tool !== lastDrawingTool) {
      setActiveTool(lastDrawingTool);
    }
    showToast(
      targetBg.toLowerCase() === '#ffffff'
        ? 'Открыт новый белый лист'
        : 'Открыт новый чёрный лист',
    );
  });

  // Export Board as JPG
  btnExportJpg?.addEventListener('click', () => {
    closeFileMenu({restoreTool: true});
    closeStyleStudio();
    const ok = board.exportBoardAsJpg(formatExportFilename(session.student));
    showToast(ok ? 'Доска сохранена как JPG' : 'Не удалось сохранить JPG');
  });

  // Save Current Board Modal (per-student)
  btnSaveBoard?.addEventListener('click', () => {
    closeFileMenu({restoreTool: true});
    if (!sync.canEdit()) {
      showToast('Рисование приостановлено учителем');
      return;
    }
    pendingSaveThumbnail = board.captureThumbnailDataUrl();
    if (savePreviewImg) {
      savePreviewImg.src = pendingSaveThumbnail || '';
    }
    if (saveStudentNameEl) {
      saveStudentNameEl.textContent = session.student;
    }
    if (inputSaveName) {
      const dateStr = formatSaveTimestamp(Date.now());
      inputSaveName.value = `${session.student} — ${dateStr}`;
    }
    openModal(modalSave);
    if (inputSaveName) {
      inputSaveName.focus();
      inputSaveName.select();
    }
  });

  formSaveBoard?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!sync.canEdit()) {
      showToast('Рисование приостановлено учителем');
      return;
    }
    const name = (inputSaveName?.value || '').trim();
    if (!name) return;

    if (btnConfirmSave) btnConfirmSave.disabled = true;
    try {
      const res = await fetch(
        `/api/saves?st=${encodeURIComponent(session.student)}`,
        {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            name,
            thumbnail: pendingSaveThumbnail,
            role: session.role,
          }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || 'Не удалось сохранить доску');
        return;
      }
      closeModal(modalSave);
      showToast(`Сохранено: «${name}»`);
    } catch {
      showToast('Сейчас не удалось сохранить доску');
    } finally {
      if (btnConfirmSave) btnConfirmSave.disabled = false;
    }
  });

  // Load Student Saves Modal (strictly this student only)
  async function refreshStudentSavesList() {
    if (!savesListEl) return;
    savesListEl.innerHTML = '';
    const loadingEl = document.createElement('div');
    loadingEl.className = 'saves-empty';
    loadingEl.textContent = 'Загрузка сохранённых досок...';
    savesListEl.appendChild(loadingEl);

    try {
      const res = await fetch(
        `/api/saves?st=${encodeURIComponent(session.student)}`,
        {cache: 'no-store'},
      );
      if (!res.ok) {
        loadingEl.textContent = 'Не удалось загрузить сохранённые доски.';
        return;
      }
      const data = await res.json();
      const saves = Array.isArray(data.saves) ? data.saves : [];
      savesListEl.innerHTML = '';

      if (saves.length === 0) {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'saves-empty';
        emptyEl.textContent = `У ученика ${session.student} пока нет сохранённых досок. Нажмите «Сохранить», чтобы оставить рисунок.`;
        savesListEl.appendChild(emptyEl);
        return;
      }

      for (const item of saves) {
        const card = document.createElement('div');
        card.className = 'save-card';

        const thumbWrap = document.createElement('div');
        thumbWrap.className = 'save-card-thumb-wrap';
        if (item.thumbnail) {
          const img = document.createElement('img');
          img.className = 'save-card-thumb';
          img.src = item.thumbnail;
          img.alt = item.name || 'Сохранённая доска';
          thumbWrap.appendChild(img);
        } else {
          const emptyThumb = document.createElement('span');
          emptyThumb.className = 'save-card-thumb-empty';
          emptyThumb.textContent = 'Без превью';
          thumbWrap.appendChild(emptyThumb);
        }

        const body = document.createElement('div');
        body.className = 'save-card-body';

        const titleEl = document.createElement('div');
        titleEl.className = 'save-card-title';
        titleEl.textContent = item.name || 'Без названия';
        titleEl.title = item.name || 'Без названия';

        const metaEl = document.createElement('div');
        metaEl.className = 'save-card-meta';
        const itemCount = Number(item.objectCount) || 0;
        const countLabel = formatRuItemsCount(itemCount);
        metaEl.textContent = `${formatSaveTimestamp(item.createdAt)} · ${countLabel}`;

        const actions = document.createElement('div');
        actions.className = 'save-card-actions';

        const loadBtn = document.createElement('button');
        loadBtn.type = 'button';
        loadBtn.className = 'action-btn action-btn-primary';
        loadBtn.textContent = 'Загрузить';
        loadBtn.addEventListener('click', async () => {
          if (!sync.canEdit()) {
            showToast('Рисование приостановлено учителем');
            return;
          }
          loadBtn.disabled = true;
          try {
            const loadRes = await fetch(
              `/api/saves/load?st=${encodeURIComponent(session.student)}`,
              {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                  saveId: item.id,
                  role: session.role,
                }),
              },
            );
            const loadData = await loadRes.json().catch(() => ({}));
            if (!loadRes.ok) {
              showToast(loadData.error || 'Не удалось загрузить сохранённую доску');
              loadBtn.disabled = false;
              return;
            }
            board.clearHistory();
            closeModal(modalLoad);
            showToast(`Загружено: «${item.name || 'сохранённая доска'}»`);
          } catch {
            showToast('Не удалось загрузить сохранённую доску');
            loadBtn.disabled = false;
          }
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'action-btn save-delete-btn';
        delBtn.title = 'Удалить это сохранение';
        delBtn.setAttribute('aria-label', `Удалить ${item.name || 'сохранённую доску'}`);
        delBtn.innerHTML =
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>';
        delBtn.addEventListener('click', async () => {
          if (!sync.canEdit()) {
            showToast('Рисование приостановлено учителем');
            return;
          }
          delBtn.disabled = true;
          try {
            const delRes = await fetch(
              `/api/saves?st=${encodeURIComponent(session.student)}&id=${encodeURIComponent(item.id)}&role=${encodeURIComponent(session.role)}`,
              {method: 'DELETE'},
            );
            if (!delRes.ok) {
              showToast('Не удалось удалить сохранение');
              delBtn.disabled = false;
              return;
            }
            showToast('Сохранённая доска удалена');
            void refreshStudentSavesList();
          } catch {
            showToast('Не удалось удалить сохранение');
            delBtn.disabled = false;
          }
        });

        actions.append(loadBtn, delBtn);
        body.append(titleEl, metaEl, actions);
        card.append(thumbWrap, body);
        savesListEl.appendChild(card);
      }
    } catch {
      savesListEl.innerHTML = '';
      const errEl = document.createElement('div');
      errEl.className = 'saves-empty';
      errEl.textContent = 'Не удалось загрузить сохранённые доски.';
      savesListEl.appendChild(errEl);
    }
  }

  btnLoadBoard?.addEventListener('click', () => {
    closeFileMenu({restoreTool: true});
    if (!sync.canEdit()) {
      showToast('Рисование приостановлено учителем');
      return;
    }
    if (loadStudentNameEl) loadStudentNameEl.textContent = session.student;
    if (loadStudentDescNameEl) loadStudentDescNameEl.textContent = session.student;
    openModal(modalLoad);
    void refreshStudentSavesList();
  });

  // ============================================
  // Keyboard Shortcuts
  // ============================================
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping =
      tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (e.key === 'Escape') {
      if (fileMenuOpen) {
        closeFileMenu();
        return;
      }
      if (studioOpen) {
        closeStyleStudio();
        return;
      }
      closeModal(modalShare);
      closeModal(modalSession);
      closeModal(modalClear);
      closeModal(modalSave);
      closeModal(modalLoad);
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
      if (board.hasSelection() && sync.canEdit()) {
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
      k: 'stamp',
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
