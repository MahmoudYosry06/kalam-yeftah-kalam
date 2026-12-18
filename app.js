const {
  INTRO_STEPS,
  FIRST_EXPERIENCE,
  CATEGORIES,
  findCategory,
  findSession,
  findCardById
} = window.KYK_DATA;

const STORAGE_KEYS = {
  FAVS: 'kyk_favorites_v1',
  DONE: 'kyk_completed_sessions_v1',
  VISITED: 'kyk_visited_v1'
};

const appEl = document.getElementById('app');
const toastEl = document.getElementById('toast');

const state = {
  screen: 'welcome',
  params: {},
  history: [],
  favorites: loadJson(STORAGE_KEYS.FAVS, []),
  completedSessions: loadJson(STORAGE_KEYS.DONE, [])
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function toArabicDigits(num) {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

let toastTimer = null;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  toastEl.setAttribute('aria-hidden', 'false');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('show');
    toastEl.setAttribute('aria-hidden', 'true');
  }, 2000);
}

function navigate(screen, params = {}, { pushHistory = true } = {}) {
  if (pushHistory && state.screen) {
    state.history.push({ screen: state.screen, params: { ...state.params } });
    if (state.history.length > 60) state.history.shift();
  }
  state.screen = screen;
  state.params = params;
  try {
  render();
} catch (err) {
  appEl.innerHTML = `<div style="padding:32px 20px;text-align:center;color:#E55A4A;font-weight:700;">حدث خطأ أثناء تشغيل اللعبة: ${err.message}</div>`;
}
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function goBack() {
  if (state.history.length > 0) {
    const prev = state.history.pop();
    state.screen = prev.screen;
    state.params = prev.params;
    try {
  render();
} catch (err) {
  appEl.innerHTML = `<div style="padding:32px 20px;text-align:center;color:#E55A4A;font-weight:700;">حدث خطأ أثناء تشغيل اللعبة: ${err.message}</div>`;
}
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else {
    navigate('categories', {}, { pushHistory: false });
  }
}

function goHome() {
  state.history = [];
  navigate('categories', {}, { pushHistory: false });
}

function toggleFavorite(cardId) {
  const idx = state.favorites.indexOf(cardId);
  if (idx === -1) {
    state.favorites.push(cardId);
    showToast('تم حفظ الكارت في المفضلة ❤️');
  } else {
    state.favorites.splice(idx, 1);
    showToast('تمت إزالة الكارت من المفضلة');
  }
  saveJson(STORAGE_KEYS.FAVS, state.favorites);
  try {
  render();
} catch (err) {
  appEl.innerHTML = `<div style="padding:32px 20px;text-align:center;color:#E55A4A;font-weight:700;">حدث خطأ أثناء تشغيل اللعبة: ${err.message}</div>`;
}
}

function markSessionCompleted(sessionNumber) {
  if (!state.completedSessions.includes(sessionNumber)) {
    state.completedSessions.push(sessionNumber);
    saveJson(STORAGE_KEYS.DONE, state.completedSessions);
  }
}

function openRandomCard() {
  const allCats = CATEGORIES;
  const randCat = allCats[Math.floor(Math.random() * allCats.length)];
  const randSession = randCat.sessions[Math.floor(Math.random() * randCat.sessions.length)];
  const randCardIdx = Math.floor(Math.random() * randSession.cards.length);
  navigate('session-card', { sessionNumber: randSession.number, cardIndex: randCardIdx });
}

// SVG Icons
const ICONS = {
  back: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
  home: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>`,
  heart: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
  heartFilled: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
  copy: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  check: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  shuffle: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`,
  smile: `<svg width="28" height="28" viewBox="0 0 24 24" fill="#F9C74F" stroke="#23313F" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2" fill="none" stroke-linecap="round"/><circle cx="9" cy="10" r="1" fill="#23313F" stroke="none"/><circle cx="15" cy="10" r="1" fill="#23313F" stroke="none"/></svg>`,
  search: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2E7D8B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  clock: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#546A7B" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
  star: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#C4931F" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  catHeart: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#C95B78" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
  chat: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2C8A78" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
  chatBubbleOutline: `<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><circle cx="8.5" cy="10" r="1" fill="currentColor"/><circle cx="12" cy="10" r="1" fill="currentColor"/><circle cx="15.5" cy="10" r="1" fill="currentColor"/></svg>`,
  twoFaces: `
    <svg width="150" height="72" viewBox="0 0 150 72" fill="none">
      <circle cx="48" cy="36" r="27" fill="#6CC5BE"/>
      <circle cx="40" cy="30" r="2.3" fill="#23313F"/>
      <circle cx="56" cy="30" r="2.3" fill="#23313F"/>
      <path d="M38 41c3 5 17 5 20 0" stroke="#23313F" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="102" cy="36" r="27" fill="#F46B5B"/>
      <circle cx="94" cy="30" r="2.3" fill="#23313F"/>
      <circle cx="110" cy="30" r="2.3" fill="#23313F"/>
      <path d="M92 41c3 5 17 5 20 0" stroke="#23313F" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
  heroBubbles: `
    <svg width="210" height="130" viewBox="0 0 210 130" fill="none">
      <rect x="24" y="34" width="102" height="74" rx="16" fill="#6CC5BE"/>
      <polygon points="48,108 68,108 42,126" fill="#6CC5BE"/>
      <rect x="86" y="14" width="102" height="74" rx="16" fill="#F46B5B"/>
      <polygon points="112,88 132,88 106,106" fill="#F46B5B"/>
      <rect x="103" y="30" width="68" height="42" rx="10" stroke="#FFFFFF" stroke-width="3.5"/>
      <circle cx="122" cy="51" r="3" fill="#FFFFFF"/>
      <circle cx="137" cy="51" r="3" fill="#FFFFFF"/>
      <circle cx="152" cy="51" r="3" fill="#FFFFFF"/>
      <circle cx="16" cy="22" r="4" fill="#C4931F"/>
      <circle cx="195" cy="96" r="3.5" fill="#2E7D8B"/>
    </svg>`
};

function renderTopNav({ showBack = true, showHome = true, extraRight = '' } = {}) {
  return `
    <header class="top-nav">
      <div class="nav-actions">
        ${showBack ? `<button class="icon-btn" data-action="back" aria-label="رجوع">${ICONS.back}</button>` : ''}
      </div>
      <div class="nav-actions">
        ${extraRight}
        ${showHome ? `<button class="icon-btn" data-action="home" aria-label="الرئيسية">${ICONS.home}</button>` : ''}
      </div>
    </header>
  `;
}

function renderCardActions(cardId, isFav) {
  return `
    <div class="card-actions">
      <button class="card-copy-btn" data-action="copy" data-card-id="${cardId}" aria-label="نسخ السؤال" title="نسخ السؤال">
        ${ICONS.copy}
      </button>
      <button class="card-fav-btn ${isFav ? 'active' : ''}" data-action="fav" data-card-id="${cardId}" aria-label="حفظ في المفضلة" title="حفظ في المفضلة">
        ${isFav ? ICONS.heartFilled : ICONS.heart}
      </button>
    </div>
  `;
}

async function copyCardText(cardId, btnEl) {
  const info = findCardById(cardId);
  if (!info) return;
  const text = info.card.text;
  let copied = false;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    document.body.removeChild(ta);
  }

  if (copied) {
    showToast('تم نسخ السؤال 📋');
    if (btnEl) {
      btnEl.classList.add('copied');
      btnEl.innerHTML = ICONS.check;
      setTimeout(() => {
        if (btnEl.isConnected) {
          btnEl.classList.remove('copied');
          btnEl.innerHTML = ICONS.copy;
        }
      }, 1400);
    }
  } else {
    showToast('تعذر نسخ السؤال');
  }
}

function render() {
  const { screen, params } = state;

  if (screen === 'welcome') {
    appEl.innerHTML = `
      <div class="center-col" style="padding-top: 24px;">
        <p class="subtitle-tag">لعبة محادثة للمخطوبين</p>
        <div style="display:flex;gap:14px;color:var(--teal);margin:6px 0;">
          <span>♡</span><span style="color:var(--coral);">💬</span>
        </div>
        <h1 class="hero-title">
          <span class="accent-coral">كلام</span>
          <span class="accent-teal">يفتح كلام</span>
        </h1>
        <p class="page-desc">
          أسئلة تفتح حكايات، وتكشف تفاصيل، وتديكم مساحة تعرفوا بعض أكثر. اختاروا نوع الكلام اللي على مزاجكم، وسيبوا الحوار ياخد وقته.
        </p>
        <div class="illus-box">${ICONS.heroBubbles}</div>
        <div class="btn-stack">
          <div class="btn btn-pill-info">٣٦٥ سؤال · ٤٥ قعدة · ٦ تصنيفات</div>
          <button class="btn btn-coral" data-action="go" data-screen="ready">ابدأوا</button>
        </div>
      </div>
    `;
  } else if (screen === 'ready') {
    appEl.innerHTML = `
      ${renderTopNav({ showBack: true, showHome: true })}
      <div class="center-col">
        <div class="illus-box">${ICONS.twoFaces}</div>
        <h1 class="page-title">جاهزين تفتحوا كلام؟</h1>
        <p class="page-desc">
          أسئلة تفتح حكايات، وتكشف تفاصيل، وتديكم مساحة تعرفوا بعض أكثر. اختاروا نوع الكلام اللي على مزاجكم، وسيبوا الحوار ياخد وقته.
        </p>
        <div class="btn-stack">
          <button class="btn btn-coral" data-action="go" data-screen="instructions" data-step="1">أول مرة</button>
          <button class="btn btn-white" data-action="go" data-screen="categories">دخلنا قبل كده</button>
        </div>
      </div>
    `;
  } else if (screen === 'instructions') {
    const step = Number(params.step || 1);
    const data = INTRO_STEPS[step - 1] || INTRO_STEPS[0];
    const isLast = step === INTRO_STEPS.length;
    appEl.innerHTML = `
      ${renderTopNav({ showBack: true, showHome: true })}
      <h1 class="page-title">قبل ما تبدأوا</h1>
      <div class="divider-line"></div>
      <div class="step-indicator">${toArabicDigits(data.step)} من ${toArabicDigits(data.total)}</div>
      <div class="bullets-list">
        ${data.bullets.map((b) => `
          <div class="bullet-card">
            <span class="bullet-dot"></span>
            <p>${b}</p>
          </div>
        `).join('')}
      </div>
      <div class="bottom-row">
        <button class="btn btn-white" data-action="${step > 1 ? 'go' : 'back'}" ${step > 1 ? `data-screen="instructions" data-step="${step - 1}"` : ''}>السابق</button>
        <button class="btn btn-coral" data-action="go" data-screen="${isLast ? 'first-exp-intro' : 'instructions'}" ${!isLast ? `data-step="${step + 1}"` : ''}>
          ${isLast ? 'نجرب اللعبة' : 'التالي'}
        </button>
      </div>
    `;
  } else if (screen === 'first-exp-intro') {
    appEl.innerHTML = `
      ${renderTopNav({ showBack: true, showHome: true })}
      <div class="center-col">
        <div class="illus-box">
          <div class="circle-badge lg" style="background: var(--cat-coral-bg); color: var(--coral);">
            ${ICONS.chatBubbleOutline}
          </div>
        </div>
        <h1 class="cover-title" style="color: var(--coral);">${FIRST_EXPERIENCE.title}</h1>
        <p class="page-desc">${FIRST_EXPERIENCE.description}</p>
        <div class="btn-stack">
          <button class="btn btn-coral" data-action="go" data-screen="first-exp-card" data-index="0">نبدأ</button>
          <button class="text-link" data-action="go" data-screen="categories">اختاروا نوع الكلام</button>
        </div>
      </div>
    `;
  } else if (screen === 'first-exp-card') {
    const idx = Number(params.index || 0);
    const cards = FIRST_EXPERIENCE.cards;
    const card = cards[idx];
    const total = cards.length;
    const isLast = idx === total - 1;
    const isFav = state.favorites.includes(card.id);
    const pct = Math.round(((idx + 1) / total) * 100);

    appEl.innerHTML = `
      ${renderTopNav({ showBack: true, showHome: true })}
      <div class="card-header-meta">
        <p class="card-cat-label" style="color: var(--coral);">${FIRST_EXPERIENCE.title}</p>
        <p class="card-session-label">${FIRST_EXPERIENCE.subtitle}</p>
      </div>
      <div class="progress-pill">
        <div class="progress-track"><div class="progress-fill" style="width: ${pct}%"></div></div>
        <span>الكارت ${toArabicDigits(idx + 1)} من ${toArabicDigits(total)}</span>
      </div>
      <div class="question-card" id="swipe-card">
        ${renderCardActions(card.id, isFav)}
        <p class="question-text">${card.text}</p>
      </div>
      <p class="swipe-hint">اسحب الكارت يمين أو شمال للتنقل</p>
      <div class="bottom-row">
        <button class="btn btn-white" ${idx === 0 ? 'data-action="go" data-screen="first-exp-intro"' : `data-action="go" data-screen="first-exp-card" data-index="${idx - 1}"`}>السابق</button>
        <button class="home-square-btn" data-action="home" aria-label="الرئيسية">${ICONS.home}</button>
        <button class="btn btn-coral" data-action="go" data-screen="${isLast ? 'after-first-exp' : 'first-exp-card'}" ${!isLast ? `data-index="${idx + 1}"` : ''}>
          ${isLast ? 'نكمل' : 'التالي'}
        </button>
      </div>
    `;
    bindSwipe(
      () => navigate(isLast ? 'after-first-exp' : 'first-exp-card', isLast ? {} : { index: idx + 1 }),
      () => idx > 0 && navigate('first-exp-card', { index: idx - 1 })
    );
  } else if (screen === 'after-first-exp') {
    appEl.innerHTML = `
      ${renderTopNav({ showBack: true, showHome: true })}
      <div class="center-col">
        <div class="illus-box">${ICONS.twoFaces}</div>
        <h1 class="page-title">بعد أول تجربة</h1>
        <p class="page-desc">
          لو الكارت فتح حكاية، ارجعوا لها وكملوا. ولما تحبوا تبدأوا موضوع جديد، اختاروا قعدة تانية على مزاجكم.
        </p>
        <div class="btn-stack">
          <button class="btn btn-teal" data-action="go" data-screen="categories">اختاروا نوع الكلام</button>
        </div>
      </div>
    `;
  } else if (screen === 'categories') {
    const doneCount = state.completedSessions.length;
    const favCount = state.favorites.length;
    appEl.innerHTML = `
      ${renderTopNav({ showBack: true, showHome: false })}
      <h1 class="page-title" style="font-size: 1.65rem; margin-bottom: 12px;">نفسكم الكلام النهارده يبقى عامل إزاي؟</h1>
      <div class="quick-actions-bar">
        <button class="quick-pill" data-action="random">
          ${ICONS.shuffle}
          <span>سؤال عشوائي</span>
        </button>
        <button class="quick-pill" data-action="go" data-screen="favorites">
          <span style="color:var(--coral);display:inline-flex;">${ICONS.heartFilled}</span>
          <span>المفضلة (${toArabicDigits(favCount)})</span>
        </button>
      </div>
      <div class="categories-grid">
        ${CATEGORIES.map((cat) => `
          <button class="category-tile theme-${cat.theme} theme-bg" data-action="go" data-screen="category-sessions" data-cat-id="${cat.id}">
            <div class="category-tile-icon">${ICONS[cat.icon === 'heart' ? 'catHeart' : cat.icon]}</div>
            <p class="category-tile-title">${cat.title}</p>
            <span class="category-tile-count">${cat.countLabel}</span>
          </button>
        `).join('')}
      </div>
      ${doneCount > 0 ? `<p class="muted-desc" style="margin-bottom:8px;font-size:0.84rem;">خلّصتم ${toArabicDigits(doneCount)} من ٤٥ قعدة لحد دلوقتي</p>` : ''}
      <div class="home-footer-links">
        <button class="text-link" data-action="go" data-screen="instructions" data-step="1">قبل ما تبدأوا</button>
        <button class="text-link" data-action="go" data-screen="first-exp-intro">أول تجربة</button>
      </div>
    `;
  } else if (screen === 'category-sessions') {
    const cat = findCategory(params.catId);
    if (!cat) return goHome();
    appEl.innerHTML = `
      <div class="theme-${cat.theme}" style="display:flex;flex-direction:column;flex:1;">
        ${renderTopNav({ showBack: true, showHome: true })}
        <div class="center-col" style="flex:0;">
          <div class="circle-badge theme-bg" style="width:68px;height:68px;margin-bottom:8px;">
            ${ICONS[cat.icon === 'heart' ? 'catHeart' : cat.icon]}
          </div>
          <h1 class="page-title theme-fg" style="margin:4px 0 8px;">${cat.title}</h1>
          <p class="muted-desc" style="margin-bottom:14px;">${cat.description}</p>
        </div>
        <div class="sessions-grid">
          ${cat.sessions.map((s) => {
            const isDone = state.completedSessions.includes(s.number);
            return `
              <button class="session-tile ${isDone ? 'completed' : ''}" data-action="go" data-screen="session-cover" data-session="${s.number}">
                ${isDone ? `<span class="session-done-badge" title="مكتملة">✓</span>` : ''}
                <p class="session-tile-title">${s.title}</p>
                <span class="session-tile-meta">القعدة ${toArabicDigits(s.number)} · ${toArabicDigits(s.cards.length)} كروت</span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="btn-stack" style="padding-top:4px;">
          <button class="text-link" data-action="home">العودة للرئيسية</button>
        </div>
      </div>
    `;
  } else if (screen === 'session-cover') {
    const found = findSession(params.session);
    if (!found) return goHome();
    const { category, session } = found;
    appEl.innerHTML = `
      <div class="theme-${category.theme}" style="display:flex;flex-direction:column;flex:1;">
        ${renderTopNav({ showBack: true, showHome: true })}
        <div class="center-col">
          <span class="cover-pill theme-bg">${category.title}</span>
          <div class="illus-box">
            <div class="circle-badge lg theme-bg">${ICONS.chatBubbleOutline}</div>
          </div>
          <h1 class="cover-title">${session.title}</h1>
          <span class="cover-pill theme-bg">القعدة ${toArabicDigits(session.number)} · ${toArabicDigits(session.cards.length)} كروت</span>
          <div class="btn-stack">
            <button class="btn btn-coral" data-action="go" data-screen="session-card" data-session="${session.number}" data-index="0">ابدأوا القعدة</button>
            <button class="text-link" data-action="go" data-screen="category-sessions" data-cat-id="${category.id}">العودة للتصنيف</button>
          </div>
        </div>
      </div>
    `;
  } else if (screen === 'session-card') {
    const found = findSession(params.session || params.sessionNumber);
    if (!found) return goHome();
    const { category, session } = found;
    const idx = Number(params.index ?? params.cardIndex ?? 0);
    const card = session.cards[idx];
    const total = session.cards.length;
    const isLast = idx === total - 1;
    const isFav = state.favorites.includes(card.id);
    const pct = Math.round(((idx + 1) / total) * 100);

    appEl.innerHTML = `
      <div class="theme-${category.theme}" style="display:flex;flex-direction:column;flex:1;">
        ${renderTopNav({ showBack: true, showHome: true })}
        <div class="card-header-meta">
          <p class="card-cat-label theme-fg">${category.title}</p>
          <p class="card-session-label">${session.title}</p>
        </div>
        <div class="progress-pill">
          <div class="progress-track"><div class="progress-fill" style="width: ${pct}%"></div></div>
          <span>الكارت ${toArabicDigits(idx + 1)} من ${toArabicDigits(total)}</span>
        </div>
        <div class="question-card" id="swipe-card">
          ${card.badge ? `<span class="challenge-badge theme-bg">${card.badge}</span>` : ''}
          ${renderCardActions(card.id, isFav)}
          <p class="question-text">${card.text}</p>
        </div>
        <p class="swipe-hint">اسحب الكارت يمين أو شمال للتنقل</p>
        <div class="bottom-row">
          <button class="btn btn-white" ${idx === 0 ? `data-action="go" data-screen="session-cover" data-session="${session.number}"` : `data-action="go" data-screen="session-card" data-session="${session.number}" data-index="${idx - 1}"`}>السابق</button>
          <button class="home-square-btn" data-action="home" aria-label="الرئيسية">${ICONS.home}</button>
          <button class="btn btn-coral" ${isLast ? `data-action="finish-session" data-session="${session.number}"` : `data-action="go" data-screen="session-card" data-session="${session.number}" data-index="${idx + 1}"`}>
            ${isLast ? 'بعد القعدة' : 'التالي'}
          </button>
        </div>
      </div>
    `;
    bindSwipe(
      () => {
        if (isLast) {
          markSessionCompleted(session.number);
          navigate('after-session', { session: session.number });
        } else {
          navigate('session-card', { session: session.number, index: idx + 1 });
        }
      },
      () => idx > 0 && navigate('session-card', { session: session.number, index: idx - 1 })
    );
  } else if (screen === 'after-session') {
    appEl.innerHTML = `
      ${renderTopNav({ showBack: true, showHome: true })}
      <div class="center-col">
        <div class="illus-box">${ICONS.twoFaces}</div>
        <h1 class="page-title">بعد القعدة</h1>
        <p class="page-desc">
          لو الكارت فتح حكاية، ارجعوا لها وكملوا. ولما تحبوا تبدأوا موضوع جديد، اختاروا قعدة تانية على مزاجكم.
        </p>
        <div class="btn-stack">
          <button class="btn btn-coral" data-action="go" data-screen="categories">قعدة تانية</button>
          <button class="btn btn-teal" data-action="go" data-screen="first-exp-intro">أول تجربة</button>
        </div>
      </div>
    `;
  } else if (screen === 'favorites') {
    const favItems = state.favorites.map((id) => findCardById(id)).filter(Boolean);
    appEl.innerHTML = `
      ${renderTopNav({ showBack: true, showHome: true })}
      <h1 class="page-title">الكروت المفضلة</h1>
      <p class="muted-desc">الأسئلة اللي حفظتوها عشان ترجعوا لها في أي وقت</p>
      ${favItems.length === 0
        ? `<div class="empty-state">لسه مفيش كروت محفوظة.<br/>اضغطوا على علامة القلب فوق أي كارت عشان تحفظوه هنا.</div>`
        : `<div class="fav-list">
            ${favItems.map((item) => `
              <div class="fav-item" data-action="open-fav" data-card-id="${item.card.id}">
                <div class="fav-item-head">
                  <span class="fav-item-meta">${item.category ? `${item.category.title} · ${item.title}` : item.title}</span>
                  <div class="nav-actions">
                    <button class="icon-btn" style="width:30px;height:30px;" data-action="copy" data-card-id="${item.card.id}" aria-label="نسخ السؤال" title="نسخ السؤال">${ICONS.copy}</button>
                    <button class="icon-btn fav-active" style="width:30px;height:30px;" data-action="fav" data-card-id="${item.card.id}" aria-label="إزالة من المفضلة">${ICONS.heartFilled}</button>
                  </div>
                </div>
                <p class="fav-item-text">${item.card.text}</p>
              </div>
            `).join('')}
          </div>`
      }
    `;
  }
}

function bindSwipe(onNext, onPrev) {
  const card = document.getElementById('swipe-card');
  if (!card) return;
  let startX = 0;
  let startY = 0;
  card.addEventListener('touchstart', (e) => {
    startX = e.changedTouches[0].clientX;
    startY = e.changedTouches[0].clientY;
  }, { passive: true });
  card.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      // In RTL, swipe left-to-right or right-to-left: swipe right -> Next, swipe left -> Prev
      if (dx > 0) onNext();
      else onPrev();
    }
  }, { passive: true });
}

appEl.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  if (action === 'back') {
    goBack();
  } else if (action === 'home') {
    goHome();
  } else if (action === 'fav') {
    e.stopPropagation();
    toggleFavorite(target.dataset.cardId);
  } else if (action === 'copy') {
    e.stopPropagation();
    copyCardText(target.dataset.cardId, target);
  } else if (action === 'random') {
    openRandomCard();
  } else if (action === 'finish-session') {
    const sessionNum = Number(target.dataset.session);
    markSessionCompleted(sessionNum);
    navigate('after-session', { session: sessionNum });
  } else if (action === 'open-fav') {
    const info = findCardById(target.dataset.cardId);
    if (!info) return;
    if (info.type === 'first-experience') {
      navigate('first-exp-card', { index: info.index });
    } else {
      navigate('session-card', { session: info.session.number, index: info.index });
    }
  } else if (action === 'go') {
    const nextScreen = target.dataset.screen;
    const params = {};
    if (target.dataset.step) params.step = Number(target.dataset.step);
    if (target.dataset.index !== undefined) params.index = Number(target.dataset.index);
    if (target.dataset.catId) params.catId = target.dataset.catId;
    if (target.dataset.session) params.session = Number(target.dataset.session);
    navigate(nextScreen, params);
  }
});

// Register Service Worker for offline PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

try {
  render();
} catch (err) {
  appEl.innerHTML = `<div style="padding:32px 20px;text-align:center;color:#E55A4A;font-weight:700;">حدث خطأ أثناء تشغيل اللعبة: ${err.message}</div>`;
}
