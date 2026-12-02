const STYLES = [
  {
    rank: 1,
    id: 'paper-studio',
    name: 'Scandinavian Paper Studio',
    tag: 'Most Recommended',
    groups: ['all', 'top', 'kids', 'minimal'],
    image: '/src/assets/images/ui_style_01_paper_studio_1796066702145.jpg',
    summary:
      'Calm warm-white artboard framed by a soft dotted backdrop, clean rounded-square tool buttons with Cobalt Blue active states, circular paint-well color dots, and a distraction-free right sticker dictionary.',
    whyRank:
      'Best balance for 45-minute language lessons: colorful vocabulary stickers and multilingual text (EN/RU/HE) stay the clear focal point while large touch buttons prevent mis-taps.',
    specimens: [
      {label: 'Pen', style: 'background:#2563eb;color:#fff;border:1px solid #2563eb;border-radius:10px;'},
      {label: 'Play', style: 'background:#ecfdf5;color:#047857;border:1px solid #34d399;border-radius:10px;'},
      {label: 'Share', style: 'background:#fff;color:#0f172a;border:1px solid #cbd5e1;border-radius:10px;'},
    ],
  },
  {
    rank: 2,
    id: 'tactile-toybox',
    name: 'Tactile Toybox (3D Push-Buttons)',
    tag: 'Best for Ages 4-8',
    groups: ['all', 'top', 'kids'],
    image: '/src/assets/images/ui_style_02_tactile_toybox_1796066705492.jpg',
    summary:
      'Chunky Duolingo / Toca Boca style 3D push-buttons with darker bottom bevels, bright emerald Play button, oversized crayon color pickers, and colorful rounded sticker tabs.',
    whyRank:
      'Unbeatable instant excitement and clear "press me" affordance for younger children. Ranked #2 only because colorful chrome competes slightly more with complex stickers.',
    specimens: [
      {label: 'Pen', style: 'background:#38bdf8;color:#fff;border:none;border-bottom:4px solid #0284c7;border-radius:12px;'},
      {label: 'PLAY', style: 'background:#22c55e;color:#fff;border:none;border-bottom:4px solid #15803d;border-radius:12px;'},
      {label: 'Share', style: 'background:#fb7185;color:#fff;border:none;border-bottom:4px solid #e11d48;border-radius:12px;'},
    ],
  },
  {
    rank: 3,
    id: 'montessori-wood',
    name: 'Montessori Warm Wood & Linen',
    tag: 'Calm Focus',
    groups: ['all', 'top', 'kids'],
    image: '/src/assets/images/ui_style_03_montessori_wood_1796066707583.jpg',
    summary:
      'Soft oat-linen side panels with delicate birch-wood dividers, forest sage green & terracotta buttons, watercolor palette dots, and spacious vocabulary cards.',
    whyRank:
      'Reduces eye strain for long one-on-one tutoring sessions and makes realistic, cartoon, and hand-drawn stickers feel like a cozy classroom art table.',
    specimens: [
      {label: 'Pencil', style: 'background:#15803d;color:#fff;border:1px solid #15803d;border-radius:11px;'},
      {label: 'Play', style: 'background:#c2410c;color:#fff;border:1px solid #c2410c;border-radius:11px;'},
      {label: 'Undo', style: 'background:#faf7f2;color:#57534e;border:1px solid #d6c7b2;border-radius:11px;'},
    ],
  },
  {
    rank: 4,
    id: 'floating-glass',
    name: 'Floating Glass Islands (Freeform)',
    tag: 'Maximum Canvas',
    groups: ['all', 'minimal'],
    image: '/src/assets/images/ui_style_04_floating_glass_1796066708884.jpg',
    summary:
      'Edge-to-edge infinite dotted whiteboard with compact frosted-glass floating docks at top, left, and right, giving maximum space for drawing and animated sticker scenes.',
    whyRank:
      'Outstanding on iPads and smaller screens where every pixel of drawing room matters; slightly trickier for very young kids if they draw near floating bar edges.',
    specimens: [
      {label: 'Pen', style: 'background:#2563eb;color:#fff;border:none;border-radius:999px;box-shadow:0 4px 12px rgba(37,99,235,0.28);'},
      {label: 'Play', style: 'background:rgba(255,255,255,0.92);color:#0f172a;border:1px solid #e2e8f0;border-radius:999px;box-shadow:0 4px 12px rgba(15,23,42,0.08);'},
      {label: 'Share', style: 'background:rgba(255,255,255,0.92);color:#0f172a;border:1px solid #e2e8f0;border-radius:999px;'},
    ],
  },
  {
    rank: 5,
    id: 'storybook-crayon',
    name: 'Storybook Crayon Desk',
    tag: 'Playful Art Tray',
    groups: ['all', 'kids'],
    image: '/src/assets/images/ui_style_05_storybook_crayon_1796066711569.jpg',
    summary:
      'Sky-tinted header with bold rounded controls, a bottom crayon-box dock where physical crayon tips act as color pickers, and a picture-book sticker dictionary on the right.',
    whyRank:
      'Kids intuitively understand picking up a crayon from the bottom tray; takes a bit more vertical space on phones in landscape mode.',
    specimens: [
      {label: 'Crayon', style: 'background:#fef3c7;color:#92400e;border:2px solid #d97706;border-radius:12px;'},
      {label: 'PLAY', style: 'background:#22c55e;color:#fff;border:2px solid #15803d;border-radius:12px;'},
      {label: 'Undo', style: 'background:#bae6fd;color:#075985;border:2px solid #0284c7;border-radius:12px;'},
    ],
  },
  {
    rank: 6,
    id: 'bold-accessibility',
    name: 'High-Contrast Bold Ink Classroom',
    tag: 'Projector & Smartboard',
    groups: ['all', 'kids'],
    image: '/src/assets/images/ui_style_06_bold_accessibility_1796066711378.jpg',
    summary:
      'Pure white panels with crisp 2px ink borders, high-contrast sunshine yellow & royal blue active states, and oversized icons paired with clear text labels on every button.',
    whyRank:
      'Unbeatable visibility on classroom projectors, bright sunlit tablets, and for early readers or low-vision learners—slightly starker for casual home lessons.',
    specimens: [
      {label: 'Pen', style: 'background:#facc15;color:#0f172a;border:2px solid #0f172a;border-radius:8px;'},
      {label: 'Play', style: 'background:#1d4ed8;color:#fff;border:2px solid #0f172a;border-radius:8px;'},
      {label: 'Pause Kids', style: 'background:#fff;color:#0f172a;border:2px solid #0f172a;border-radius:8px;'},
    ],
  },
  {
    rank: 7,
    id: 'pastel-cloud',
    name: 'Soft Pastel Cloud (Kawaii Minimal)',
    tag: 'Gentle & Cozy',
    groups: ['all', 'kids'],
    liveThemeClass: 'theme-pastel',
    summary:
      'Whisper-soft lavender, mint, and cloud-white surfaces with pillowy rounded buttons and gentle colored elevation shadows.',
    whyRank:
      'Warm and welcoming for young students, though soft pastel button states need extra contrast care on older or dim classroom screens.',
    specimens: [
      {label: 'Pen', style: 'background:#8b5cf6;color:#fff;border:none;border-radius:14px;'},
      {label: 'Play', style: 'background:#a7f3d0;color:#065f46;border:none;border-radius:14px;'},
      {label: 'Stickers', style: 'background:#f3e8ff;color:#5b21b6;border:none;border-radius:14px;'},
    ],
  },
  {
    rank: 8,
    id: 'pro-compact',
    name: 'Pro Studio Compact Rail',
    tag: 'Older Kids & Teachers',
    groups: ['all', 'minimal'],
    liveThemeClass: 'theme-compact',
    summary:
      'Ultra-slim 50px icon-only left rail inspired by Figma and Excalidraw, tight monochrome chrome, electric indigo active highlight, and crisp hairline dividers.',
    whyRank:
      'Fast and efficient for teachers and older students (ages 10+), but tiny icon-only buttons are harder for 5-year-olds on touchscreens.',
    specimens: [
      {label: 'P · Pen', style: 'background:#4f46e5;color:#fff;border:1px solid #4f46e5;border-radius:6px;'},
      {label: 'Play', style: 'background:#111827;color:#fff;border:1px solid #111827;border-radius:6px;'},
      {label: '100%', style: 'background:#f9fafb;color:#374151;border:1px solid #d1d5db;border-radius:6px;'},
    ],
  },
  {
    rank: 9,
    id: 'chalkboard-slate',
    name: 'Chalkboard & Warm Slate',
    tag: 'Dark Classroom Mode',
    groups: ['all'],
    liveThemeClass: 'theme-chalk',
    summary:
      'Deep forest-slate chalkboard frame with warm chalk-yellow and coral controls, cozy evening-study contrast, and glowing pen strokes that pop dramatically.',
    whyRank:
      'Fun nostalgic classroom vibe and great for Glow pen effects, but dark canvases reduce legibility for stickers that have dark outlines.',
    specimens: [
      {label: 'Pen', style: 'background:#facc15;color:#132a24;border:1px solid #facc15;border-radius:8px;'},
      {label: 'Play', style: 'background:#fb7185;color:#fff;border:1px solid #fb7185;border-radius:8px;'},
      {label: 'Share', style: 'background:#23473e;color:#e2e8f0;border:1px solid #35665a;border-radius:8px;'},
    ],
  },
  {
    rank: 10,
    id: 'arcade-pixel',
    name: 'Arcade Pixel Blocks',
    tag: 'Minecraft / Game Theme',
    groups: ['all', 'kids'],
    liveThemeClass: 'theme-pixel',
    summary:
      'Chunky square pixel-art bevel buttons with hard 2px borders, retro block shadows, emerald & gold action buttons, and playful arcade display type.',
    whyRank:
      'Huge hit as an optional fun skin for Minecraft-loving kids, ranked #10 for general language teaching because busy pixel borders distract from Hebrew/Cyrillic/English reading.',
    specimens: [
      {label: 'PEN', style: 'background:#22c55e;color:#fff;border:2px solid #0f172a;box-shadow:inset -2px -2px 0 #15803d;border-radius:0;font-family:Silkscreen,monospace;font-size:10px;'},
      {label: 'PLAY', style: 'background:#facc15;color:#0f172a;border:2px solid #0f172a;box-shadow:inset -2px -2px 0 #ca8a04;border-radius:0;font-family:Silkscreen,monospace;font-size:10px;'},
      {label: 'SHARE', style: 'background:#f8fafc;color:#0f172a;border:2px solid #0f172a;box-shadow:inset -2px -2px 0 #94a3b8;border-radius:0;font-family:Silkscreen,monospace;font-size:10px;'},
    ],
  },
];

function buildMiniUiNode(themeClass) {
  const wrap = document.createElement('div');
  wrap.className = `mini-ui ${themeClass}`;
  const isPixel = themeClass === 'theme-pixel';
  const styleFolder = isPixel ? 'minecraft' : 'cartoon';

  wrap.innerHTML = `
    <div class="mini-top">
      <div class="mini-brand">Draw &amp; Learn</div>
      <div class="mini-group">
        <span class="mini-btn">Undo</span>
        <span class="mini-btn">100%</span>
        <span class="mini-btn is-play">&#9654; Play</span>
      </div>
      <div class="mini-group">
        <span class="mini-btn">Pause Kids</span>
        <span class="mini-btn is-primary">Share</span>
      </div>
    </div>
    <div class="mini-workspace">
      <div class="mini-left">
        <div class="mini-tools-grid">
          <span class="mini-tool">Sel</span>
          <span class="mini-tool is-active">Pen</span>
          <span class="mini-tool">Ers</span>
          <span class="mini-tool">Shp</span>
          <span class="mini-tool">Fil</span>
          <span class="mini-tool">Txt</span>
        </div>
        <div class="mini-colors">
          <span class="mini-dot" style="background:#ef4444"></span>
          <span class="mini-dot" style="background:#facc15"></span>
          <span class="mini-dot" style="background:#22c55e"></span>
          <span class="mini-dot" style="background:#2563eb"></span>
        </div>
      </div>
      <div class="mini-stage">
        <div class="mini-paper">
          <img class="mini-sticker-img" src="/assets/drawing/items/${styleFolder}/car.svg" alt="car" />
          <img class="mini-sticker-img" src="/assets/drawing/items/${styleFolder}/person.svg" alt="walking man" />
          <img class="mini-sticker-img" src="/assets/drawing/items/${styleFolder}/apple.svg" alt="apple" />
        </div>
      </div>
      <div class="mini-right">
        <div class="mini-search">Search...</div>
        <div class="mini-tabs">
          <span class="mini-tab is-active">Cartoon</span>
          <span class="mini-tab">Lego</span>
        </div>
        <div class="mini-gallery">
          <div class="mini-tile"><img src="/assets/drawing/items/${styleFolder}/cat.svg" alt="cat" /></div>
          <div class="mini-tile"><img src="/assets/drawing/items/${styleFolder}/airplane.svg" alt="airplane" /></div>
          <div class="mini-tile"><img src="/assets/drawing/items/${styleFolder}/sun.svg" alt="sun" /></div>
          <div class="mini-tile"><img src="/assets/drawing/items/${styleFolder}/fish.svg" alt="fish" /></div>
        </div>
      </div>
    </div>
  `;
  return wrap;
}

function init() {
  const listEl = document.getElementById('styles-list');
  const lightbox = document.getElementById('lightbox');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxMeta = document.getElementById('lightbox-meta');
  const lightboxBody = document.getElementById('lightbox-body');
  const btnClose = document.getElementById('btn-lightbox-close');

  let activeFilter = 'all';

  function openLightbox(style) {
    lightboxTitle.textContent = `#${style.rank} — ${style.name}`;
    lightboxMeta.textContent = `${style.tag} · ${style.whyRank}`;
    lightboxBody.innerHTML = '';
    if (style.image) {
      const img = document.createElement('img');
      img.src = style.image;
      img.alt = `${style.name} UI preview`;
      lightboxBody.appendChild(img);
    } else {
      const host = document.createElement('div');
      host.className = 'lightbox-mini-host';
      host.appendChild(buildMiniUiNode(style.liveThemeClass));
      lightboxBody.appendChild(host);
    }
    lightbox.classList.remove('is-hidden');
  }

  function closeLightbox() {
    lightbox.classList.add('is-hidden');
  }

  btnClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  function render() {
    listEl.innerHTML = '';
    const filtered = STYLES.filter((s) => s.groups.includes(activeFilter));

    for (const style of filtered) {
      const card = document.createElement('article');
      card.className = `style-card${style.rank === 1 && activeFilter === 'all' ? ' style-card-featured' : ''}`;

      const preview = document.createElement('div');
      preview.className = 'preview-wrap';
      preview.title = 'Click to view larger preview';
      preview.addEventListener('click', () => openLightbox(style));

      if (style.image) {
        const img = document.createElement('img');
        img.className = 'preview-img';
        img.src = style.image;
        img.alt = `Rank ${style.rank}: ${style.name} interface mockup`;
        img.loading = style.rank <= 2 ? 'eager' : 'lazy';
        img.referrerPolicy = 'no-referrer';
        preview.appendChild(img);
      } else {
        preview.appendChild(buildMiniUiNode(style.liveThemeClass));
      }

      const body = document.createElement('div');
      body.className = 'card-body';

      const meta = document.createElement('div');
      meta.className = 'card-meta';
      meta.innerHTML = `<span class="rank-num">#${String(style.rank).padStart(2, '0')}</span><span aria-hidden="true">&middot;</span><span>${style.tag}</span>`;

      const title = document.createElement('h2');
      title.className = 'card-title';
      title.textContent = style.name;

      const desc = document.createElement('p');
      desc.className = 'card-desc';
      desc.textContent = style.summary;

      const pros = document.createElement('p');
      pros.className = 'card-pros';
      pros.innerHTML = `<strong>Language-learning verdict:</strong> ${style.whyRank}`;

      const strip = document.createElement('div');
      strip.className = 'specimen-strip';

      const btns = document.createElement('div');
      btns.className = 'specimen-buttons';
      for (const sp of style.specimens) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'spec-btn';
        b.style.cssText = sp.style;
        b.textContent = sp.label;
        btns.appendChild(b);
      }

      const zoomBtn = document.createElement('button');
      zoomBtn.type = 'button';
      zoomBtn.className = 'zoom-btn';
      zoomBtn.textContent = 'Expand';
      zoomBtn.addEventListener('click', () => openLightbox(style));

      strip.append(btns, zoomBtn);
      body.append(meta, title, desc, pros, strip);
      card.append(preview, body);
      listEl.appendChild(card);
    }
  }

  for (const btn of document.querySelectorAll('.nav-filter')) {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      for (const el of document.querySelectorAll('.nav-filter')) {
        el.classList.toggle('is-active', el === btn);
      }
      render();
    });
  }

  render();
}

window.addEventListener('DOMContentLoaded', init);
