import {inferDefaultAnimation} from './animations.js';

const DEFAULT_STYLES = ['realistic', 'cartoon', 'minecraft', 'lego'];
const PAGE_SIZE = 48;

const STYLE_LABELS_RU = {
  realistic: 'Реализм',
  cartoon: 'Мультяшный',
  minecraft: 'Майнкрафт',
  lego: 'Лего',
};

const CATEGORY_LABELS_RU = {
  animated: 'анимация',
  animals: 'животные',
  animal: 'животные',
  nature: 'природа',
  food: 'еда',
  fruit: 'фрукты',
  fruits: 'фрукты',
  vegetables: 'овощи',
  vehicles: 'транспорт',
  vehicle: 'транспорт',
  transport: 'транспорт',
  people: 'люди',
  person: 'люди',
  characters: 'персонажи',
  character: 'персонажи',
  space: 'космос',
  buildings: 'здания',
  building: 'здания',
  home: 'дом',
  house: 'дом',
  objects: 'предметы',
  object: 'предметы',
  toys: 'игрушки',
  toy: 'игрушки',
  sports: 'спорт',
  sport: 'спорт',
  music: 'музыка',
  fantasy: 'сказка',
  magic: 'магия',
  weather: 'погода',
  sea: 'море',
  ocean: 'океан',
  water: 'вода',
  plants: 'растения',
  flowers: 'цветы',
  trees: 'деревья',
  clothes: 'одежда',
  school: 'школа',
  shapes: 'фигуры',
  symbols: 'символы',
  sky: 'небо',
  insects: 'насекомые',
  birds: 'птицы',
  dinosaurs: 'динозавры',
  holidays: 'праздники',
  city: 'город',
};

function getStyleLabelRu(style) {
  return STYLE_LABELS_RU[String(style || '').toLowerCase()] || style;
}

function getCategoryLabelRu(cat) {
  const key = String(cat || '').trim().toLowerCase();
  return CATEGORY_LABELS_RU[key] || cat;
}

function joinAssetUrl(relPath) {
  const cleaned = String(relPath || '').replace(/^\/+/, '');
  return `/assets/drawing/${cleaned}`;
}

function buildSearchBlob(item) {
  const parts = [
    item.id || '',
    item.baseId || '',
    item.style || '',
    item.name?.en || '',
    item.name?.ru || '',
    item.name?.he || '',
    ...(Array.isArray(item.categories?.en) ? item.categories.en : []),
    ...(Array.isArray(item.categories?.ru) ? item.categories.ru : []),
    ...(Array.isArray(item.categories?.he) ? item.categories.he : []),
  ];
  return parts.join(' ').toLowerCase();
}

export class StickerGallery {
  constructor({
    tabsEl,
    searchEl,
    categoriesEl,
    footerNoteEl,
    sizeSliderEl,
    sizeReadoutEl,
    layerGroupEl,
    gridEl,
    gridWrapEl,
    sentinelEl,
    emptyEl,
    countEl,
    dragGhostEl,
    dragGhostImgEl,
    stageContainerEl,
    onPlaceSticker,
    canInteract,
  }) {
    this.tabsEl = tabsEl;
    this.searchEl = searchEl;
    this.categoriesEl = categoriesEl;
    this.footerNoteEl = footerNoteEl;
    this.sizeSliderEl = sizeSliderEl;
    this.sizeReadoutEl = sizeReadoutEl;
    this.layerGroupEl = layerGroupEl;
    this.gridEl = gridEl;
    this.gridWrapEl = gridWrapEl;
    this.sentinelEl = sentinelEl;
    this.emptyEl = emptyEl;
    this.countEl = countEl;
    this.dragGhostEl = dragGhostEl;
    this.dragGhostImgEl = dragGhostImgEl;
    this.stageContainerEl = stageContainerEl;
    this.onPlaceSticker = onPlaceSticker;
    this.canInteract = canInteract;

    this.styles = [...DEFAULT_STYLES];
    this.activeStyle = 'cartoon';
    this.searchQuery = '';
    this.activeCategory = '';
    this.stickerSize = Number(sizeSliderEl?.value || 180);
    this.targetLayer = 'fg-stickers';

    this.allItems = [];
    this.filteredItems = [];
    this.renderedCount = 0;
    this.catalogMissing = false;

    this.touchDragState = null;
    this.draggingItem = null;
    this.suppressNextClick = false;

    this.bindControls();
    this.setupInfiniteScroll();
    this.setupStageDropZone();
  }

  bindControls() {
    let searchTimer = null;
    this.searchEl.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        this.searchQuery = this.searchEl.value.trim().toLowerCase();
        this.applyFilters();
      }, 90);
    });

    this.categoriesEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (!btn) return;
      this.activeCategory = btn.dataset.category;
      for (const el of this.categoriesEl.querySelectorAll('[data-category]')) {
        el.classList.toggle('is-active', el === btn);
      }
      this.applyFilters();
    });

    this.sizeSliderEl.addEventListener('input', () => {
      this.stickerSize = Number(this.sizeSliderEl.value);
      this.sizeReadoutEl.textContent = `${this.stickerSize}px`;
    });

    this.layerGroupEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sticker-layer]');
      if (!btn) return;
      this.targetLayer = btn.dataset.stickerLayer;
      for (const el of this.layerGroupEl.querySelectorAll('[data-sticker-layer]')) {
        el.classList.toggle('is-active', el === btn);
      }
    });
  }

  setupInfiniteScroll() {
    if (!('IntersectionObserver' in window)) return;
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && this.renderedCount < this.filteredItems.length) {
            this.renderNextBatch();
          }
        }
      },
      {
        root: this.gridWrapEl,
        rootMargin: '260px',
      },
    );
    this.observer.observe(this.sentinelEl);
  }

  setupStageDropZone() {
    const stageEl = this.stageContainerEl;
    const dropHost = stageEl.closest('.stage-area') || stageEl;

    const handleDragOver = (e) => {
      if (!this.canInteract()) return;
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
      stageEl.classList.add('is-drop-target');
    };

    dropHost.addEventListener('dragenter', handleDragOver);
    dropHost.addEventListener('dragover', handleDragOver);

    dropHost.addEventListener('dragleave', (e) => {
      if (!dropHost.contains(e.relatedTarget)) {
        stageEl.classList.remove('is-drop-target');
      }
    });

    dropHost.addEventListener('drop', (e) => {
      e.preventDefault();
      stageEl.classList.remove('is-drop-target');
      if (!this.canInteract()) {
        this.draggingItem = null;
        return;
      }

      let item = this.draggingItem;
      this.draggingItem = null;

      if (!item && e.dataTransfer) {
        const raw =
          e.dataTransfer.getData('application/x-draw-sticker') ||
          e.dataTransfer.getData('text/plain');
        if (raw) {
          try {
            item = JSON.parse(raw);
          } catch {
            item = null;
          }
        }
      }

      if (!item || !item.file) return;
      this.onPlaceSticker(item, {
        clientX: e.clientX,
        clientY: e.clientY,
        size: this.stickerSize,
        layer: this.targetLayer,
      });
    });
  }

  async loadCatalog() {
    this.catalogMissing = false;
    this.emptyEl.classList.add('is-hidden');
    this.countEl.textContent = 'Загрузка...';

    try {
      const res = await fetch('/assets/drawing/catalog.json', {cache: 'no-cache'});
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      const styles =
        Array.isArray(data.styles) && data.styles.length > 0
          ? data.styles
          : DEFAULT_STYLES;
      const items = Array.isArray(data.items) ? data.items : [];

      this.styles = styles;
      if (!this.styles.includes(this.activeStyle)) {
        this.activeStyle = this.styles[0];
      }

      this.allItems = items.map((item) => {
        const defaultAnimation = inferDefaultAnimation(item);
        const enCats = Array.isArray(item.categories?.en)
          ? [...item.categories.en]
          : [];
        if (defaultAnimation !== 'none' && !enCats.includes('animated')) {
          enCats.unshift('animated');
        }
        const rawRuCats =
          Array.isArray(item.categories?.ru) && item.categories.ru.length > 0
            ? [...item.categories.ru]
            : enCats.map(getCategoryLabelRu);
        const ruCats = Array.from(new Set(rawRuCats.filter(Boolean)));
        if (defaultAnimation !== 'none' && !ruCats.includes('анимация')) {
          ruCats.unshift('анимация');
        }
        const enriched = {
          ...item,
          defaultAnimation,
          categories: {
            ...(item.categories || {}),
            en: enCats,
            ru: ruCats,
          },
          thumbUrl: joinAssetUrl(item.thumb || item.file),
          fileUrl: joinAssetUrl(item.file),
        };
        enriched._search = buildSearchBlob(enriched);
        return enriched;
      });

      if (this.footerNoteEl) {
        this.footerNoteEl.classList.toggle('is-hidden', !data.fallback);
      }

      this.renderStyleTabs();
      this.rebuildCategories();
      this.applyFilters();
    } catch {
      this.catalogMissing = true;
      this.allItems = [];
      this.filteredItems = [];
      this.renderStyleTabs();
      this.gridEl.innerHTML = '';
      this.countEl.textContent = '0 шт.';
      this.renderMissingCatalogState();
    }
  }

  renderMissingCatalogState() {
    this.emptyEl.innerHTML = '';
    const title = document.createElement('strong');
    title.textContent = 'Каталог картинок не найден';

    const desc = document.createElement('p');
    desc.style.margin = '0';
    desc.style.fontSize = '12.5px';
    desc.textContent =
      'Поместите каталог стикеров (catalog.json, items/, thumbs/) в папку:';

    const code = document.createElement('code');
    code.textContent = 'dist/assets/drawing/catalog.json';

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'action-btn';
    retryBtn.textContent = 'Обновить каталог';
    retryBtn.addEventListener('click', () => void this.loadCatalog());

    this.emptyEl.append(title, desc, code, retryBtn);
    this.emptyEl.classList.remove('is-hidden');
  }

  renderStyleTabs() {
    this.tabsEl.innerHTML = '';
    for (const style of this.styles) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `style-tab-btn${style === this.activeStyle ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(style === this.activeStyle));
      btn.dataset.style = style;
      btn.textContent = getStyleLabelRu(style);
      btn.addEventListener('click', () => {
        if (this.activeStyle === style) return;
        this.activeStyle = style;
        this.renderStyleTabs();
        this.rebuildCategories();
        this.applyFilters();
      });
      this.tabsEl.appendChild(btn);
    }
  }

  rebuildCategories() {
    const categories = new Set();
    for (const item of this.allItems) {
      if (item.style !== this.activeStyle) continue;
      if (Array.isArray(item.categories?.ru)) {
        for (const c of item.categories.ru) {
          if (c) categories.add(c);
        }
      }
    }

    const sorted = Array.from(categories).sort((a, b) => {
      if (a === 'анимация') return -1;
      if (b === 'анимация') return 1;
      return a.localeCompare(b, 'ru');
    });
    if (this.activeCategory && !categories.has(this.activeCategory)) {
      this.activeCategory = '';
    }

    this.categoriesEl.innerHTML = '';
    const makeBtn = (value, label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `category-tab-btn${value === this.activeCategory ? ' is-active' : ''}`;
      btn.dataset.category = value;
      btn.textContent = label;
      return btn;
    };

    this.categoriesEl.appendChild(makeBtn('', 'Все'));
    for (const cat of sorted) {
      this.categoriesEl.appendChild(makeBtn(cat, cat));
    }
  }

  applyFilters() {
    if (this.catalogMissing) return;

    const queryTokens = this.searchQuery
      ? this.searchQuery.split(/\s+/).filter(Boolean)
      : [];

    this.filteredItems = this.allItems.filter((item) => {
      if (item.style !== this.activeStyle) return false;
      if (
        this.activeCategory &&
        !(
          Array.isArray(item.categories?.ru) &&
          item.categories.ru.includes(this.activeCategory)
        )
      ) {
        return false;
      }
      if (queryTokens.length > 0) {
        for (const token of queryTokens) {
          if (!item._search.includes(token)) return false;
        }
      }
      return true;
    });

    this.countEl.textContent = `${this.filteredItems.length} шт.`;
    this.gridEl.innerHTML = '';
    this.renderedCount = 0;
    this.gridWrapEl.scrollTop = 0;

    if (this.filteredItems.length === 0) {
      this.emptyEl.innerHTML = '';
      const msg = document.createElement('strong');
      msg.textContent = 'Подходящих стикеров нет';
      const sub = document.createElement('p');
      sub.style.margin = '0';
      sub.style.fontSize = '12.5px';
      sub.textContent = 'Попробуйте другое слово или выберите другой стиль.';
      this.emptyEl.append(msg, sub);
      this.emptyEl.classList.remove('is-hidden');
      return;
    }

    this.emptyEl.classList.add('is-hidden');
    this.renderNextBatch();
  }

  renderNextBatch() {
    const start = this.renderedCount;
    const end = Math.min(start + PAGE_SIZE, this.filteredItems.length);
    if (start >= end) return;

    const frag = document.createDocumentFragment();
    for (let i = start; i < end; i++) {
      frag.appendChild(this.createStickerCard(this.filteredItems[i]));
    }
    this.gridEl.appendChild(frag);
    this.renderedCount = end;
  }

  createStickerCard(item) {
    // Use <div role="button"> instead of <button> so HTML5 drag-and-drop works reliably in all browsers
    const card = document.createElement('div');
    card.className = 'sticker-card';
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    card.draggable = true;

    const primaryName = item.name?.ru || item.name?.en || item.baseId || item.id;
    const altParts = [];
    if (item.name?.ru && item.name?.en) altParts.push(item.name.en);
    if (item.name?.he) altParts.push(item.name.he);
    const altNames = altParts.join(' · ');
    card.title = altNames ? `${primaryName} (${altNames})` : primaryName;
    card.setAttribute('aria-label', `Добавить стикер «${primaryName}»`);

    const thumbBox = document.createElement('div');
    thumbBox.className = 'sticker-thumb-box';

    const img = document.createElement('img');
    img.className = 'sticker-thumb';
    img.src = item.thumbUrl;
    img.alt = primaryName;
    img.draggable = false;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => {
      if (img.dataset.triedFull !== '1' && item.fileUrl !== item.thumbUrl) {
        img.dataset.triedFull = '1';
        img.src = item.fileUrl;
        return;
      }
      thumbBox.innerHTML = '';
      const fb = document.createElement('span');
      fb.className = 'sticker-fallback';
      fb.textContent = primaryName;
      thumbBox.appendChild(fb);
    });
    thumbBox.appendChild(img);

    const nameEl = document.createElement('span');
    nameEl.className = 'sticker-name';
    nameEl.textContent = primaryName;

    card.append(thumbBox, nameEl);

    if (item.defaultAnimation && item.defaultAnimation !== 'none') {
      const animMark = document.createElement('span');
      animMark.className = 'sticker-anim-mark';
      animMark.title = 'Анимированный стикер';
      animMark.innerHTML =
        '<svg viewBox="0 0 12 12" aria-hidden="true"><polygon points="3,2 10,6 3,10"/></svg>';
      card.appendChild(animMark);
    }

    if (altNames) {
      const subEl = document.createElement('span');
      subEl.className = 'sticker-sub';
      subEl.dir = 'auto';
      subEl.textContent = altNames;
      card.appendChild(subEl);
    }

    const placeCentered = () => {
      if (!this.canInteract()) return;
      this.onPlaceSticker(item, {
        size: this.stickerSize,
        layer: this.targetLayer,
      });
    };

    // Click / Tap to place near center of viewport
    card.addEventListener('click', () => {
      if (this.suppressNextClick) {
        this.suppressNextClick = false;
        return;
      }
      placeCentered();
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        placeCentered();
      }
    });

    // Desktop HTML5 Drag & Drop onto canvas
    card.addEventListener('dragstart', (e) => {
      if (!this.canInteract()) {
        e.preventDefault();
        return;
      }
      const payload = {
        id: item.id,
        baseId: item.baseId,
        style: item.style,
        file: item.file,
        fileUrl: item.fileUrl,
        name: item.name,
        isCharacter: Boolean(item.isCharacter),
        defaultAnimation: item.defaultAnimation || 'none',
      };
      this.draggingItem = payload;
      card.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'copy';
        const serialized = JSON.stringify(payload);
        e.dataTransfer.setData('application/x-draw-sticker', serialized);
        e.dataTransfer.setData('text/plain', serialized);
      }
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('is-dragging');
      this.stageContainerEl.classList.remove('is-drop-target');
      this.draggingItem = null;
    });

    // Mobile / Touch drag-to-canvas with horizontal pull or short hold so vertical scrolling stays smooth
    this.attachTouchDrag(card, item);

    return card;
  }

  attachTouchDrag(card, item) {
    let startX = 0;
    let startY = 0;
    let dragging = false;
    let cancelled = false;
    let holdTimer = null;

    const startGhost = (x, y) => {
      dragging = true;
      this.dragGhostImgEl.src = item.thumbUrl;
      this.dragGhostEl.style.left = `${x}px`;
      this.dragGhostEl.style.top = `${y}px`;
      this.dragGhostEl.classList.remove('is-hidden');
      this.stageContainerEl.classList.add('is-drop-target');
    };

    const cleanup = () => {
      clearTimeout(holdTimer);
      holdTimer = null;
      if (dragging) {
        dragging = false;
        this.dragGhostEl.classList.add('is-hidden');
        this.stageContainerEl.classList.remove('is-drop-target');
      }
    };

    card.addEventListener(
      'touchstart',
      (e) => {
        if (!this.canInteract() || e.touches.length !== 1) return;
        const touch = e.touches[0];
        startX = touch.clientX;
        startY = touch.clientY;
        dragging = false;
        cancelled = false;

        holdTimer = setTimeout(() => {
          if (!cancelled) {
            startGhost(startX, startY);
          }
        }, 180);
      },
      {passive: true},
    );

    card.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length !== 1) {
          cleanup();
          return;
        }
        const touch = e.touches[0];
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;

        if (!dragging) {
          // Pull left toward canvas starts drag immediately; vertical swipe scrolls smoothly
          if (!cancelled && dx < -14 && Math.abs(dx) > Math.abs(dy) * 1.25) {
            clearTimeout(holdTimer);
            holdTimer = null;
            startGhost(touch.clientX, touch.clientY);
          } else if (Math.abs(dy) > 12) {
            cancelled = true;
            clearTimeout(holdTimer);
            holdTimer = null;
            return;
          } else {
            return;
          }
        }

        e.preventDefault();
        this.dragGhostEl.style.left = `${touch.clientX}px`;
        this.dragGhostEl.style.top = `${touch.clientY}px`;
      },
      {passive: false},
    );

    card.addEventListener('touchend', (e) => {
      if (!dragging) {
        cleanup();
        return;
      }
      this.suppressNextClick = true;
      const touch = e.changedTouches[0];
      const rect = this.stageContainerEl.getBoundingClientRect();
      const insideStage =
        touch.clientX >= rect.left &&
        touch.clientX <= rect.right &&
        touch.clientY >= rect.top &&
        touch.clientY <= rect.bottom;

      cleanup();

      if (insideStage && this.canInteract()) {
        this.onPlaceSticker(item, {
          clientX: touch.clientX,
          clientY: touch.clientY,
          size: this.stickerSize,
          layer: this.targetLayer,
        });
      }
    });

    card.addEventListener('touchcancel', cleanup);
  }
}
