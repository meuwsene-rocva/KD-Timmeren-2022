import { MANIFEST, SITE_META } from './manifest.js';
import { renderWestpoortLogo } from './logo-svg.js';
import { createAudioEngine } from './audio.js';
import { getWorkshopDefs, renderCertSeal } from './svg-workshop.js';

export const STORAGE_KEY = SITE_META.storageKey;
export const PASS_THRESHOLD = SITE_META.passThreshold;

const DUTCH_MONTHS = Object.freeze([
  'januari',
  'februari',
  'maart',
  'april',
  'mei',
  'juni',
  'juli',
  'augustus',
  'september',
  'oktober',
  'november',
  'december',
]);

const CERT_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function calculateScore(totalSteps, mistakes) {
  const numSteps = Number(totalSteps);
  const numMistakes = Number(mistakes);
  if (!Number.isFinite(numSteps)) return 0;
  const steps = Math.floor(numSteps);
  if (steps <= 0) return 0;
  if (numMistakes === Infinity) return 0;
  const errs = Number.isFinite(numMistakes) ? Math.max(0, Math.floor(numMistakes)) : 0;
  return Math.max(0, Math.min(100, Math.round((steps / (steps + errs)) * 100)));
}

export function isPassingScore(score, threshold = PASS_THRESHOLD) {
  return typeof score === 'number' && Number.isFinite(score) && score >= threshold;
}

export function detectEmbedMode(env = null) {
  try {
    let search = '';
    if (env && typeof env === 'object') {
      if (typeof env.search === 'string') {
        search = env.search;
      } else if (env.location && typeof env.location.search === 'string') {
        search = env.location.search;
      }
    } else if (typeof window !== 'undefined' && window.location) {
      search = window.location.search || '';
    }

    if (search) {
      const params = new URLSearchParams(search);
      for (const [key, value] of params.entries()) {
        if (String(key).trim().toLowerCase() === 'embed') {
          const embedParam = String(value ?? '').trim().toLowerCase();
          if (embedParam === 'true' || embedParam === '1') {
            return true;
          }
        }
      }
    }
  } catch {
    // Ignore malformed query string; continue to frame check
  }

  if (env && typeof env === 'object') {
    if (env.throwOnTopCheck) return true;
    if ('isFramed' in env) return Boolean(env.isFramed);
    if ('self' in env || 'top' in env) {
      try {
        return env.self !== env.top;
      } catch {
        return true;
      }
    }
    return false;
  }

  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function generateCertCode(code, date = new Date(), randFn = Math.random) {
  const safeCode =
    String(code ?? 'TIMMEREN')
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '') || 'TIMMEREN';

  let d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) {
    d = new Date();
  }

  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');

  let rnd = '';
  for (let i = 0; i < 4; i += 1) {
    const raw = typeof randFn === 'function' ? Number(randFn()) : Math.random();
    const clamped = Math.min(0.9999999, Math.max(0, Number.isFinite(raw) ? raw : 0));
    const idx = Math.floor(clamped * CERT_CODE_ALPHABET.length);
    rnd += CERT_CODE_ALPHABET[idx];
  }

  return `WP-${safeCode}-${yy}${mm}${dd}-${rnd}`;
}

export function formatDutchDate(date = new Date()) {
  let d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) {
    d = new Date();
  }
  const day = d.getDate();
  const month = DUTCH_MONTHS[d.getMonth()] || DUTCH_MONTHS[0];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

export const STUDENT_NAME_MAX_LENGTH = 80;
export const STUDENT_CLASS_MAX_LENGTH = 48;

const INVISIBLE_FORMAT_CHARS_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD]/g;

export function sanitizeStudentText(raw, maxLength = STUDENT_NAME_MAX_LENGTH) {
  if (typeof raw !== 'string') return '';
  const stripped = raw.replace(INVISIBLE_FORMAT_CHARS_RE, '').trim();
  if (!Number.isFinite(maxLength) || maxLength <= 0) {
    return stripped;
  }
  return stripped.slice(0, Math.floor(maxLength)).trim();
}

export function validateStudentName(name) {
  const cleaned = sanitizeStudentText(name, STUDENT_NAME_MAX_LENGTH);
  if (cleaned.length === 0) {
    return {
      valid: false,
      value: '',
      error:
        'Vul eerst je volledige naam in om het certificaat te printen of op te slaan als PDF.',
    };
  }
  return {
    valid: true,
    value: cleaned,
    error: '',
  };
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const FORBIDDEN_STORAGE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isSafeGameKey(key) {
  return Boolean(key) && !FORBIDDEN_STORAGE_KEYS.has(key);
}

function hasOwn(obj, key) {
  return Boolean(obj) && Object.prototype.hasOwnProperty.call(obj, key);
}

function defaultStorageState() {
  return {
    studentName: '',
    studentClass: '',
    muted: false,
    games: {},
  };
}

function normalizeStorageState(raw) {
  const base = defaultStorageState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  base.studentName = sanitizeStudentText(raw.studentName, STUDENT_NAME_MAX_LENGTH);
  base.studentClass = sanitizeStudentText(raw.studentClass, STUDENT_CLASS_MAX_LENGTH);
  base.muted = raw.muted === true;
  if (raw.games && typeof raw.games === 'object' && !Array.isArray(raw.games)) {
    for (const [rawId, entry] of Object.entries(raw.games)) {
      const id = typeof rawId === 'string' ? rawId.trim().toLowerCase() : '';
      if (!isSafeGameKey(id)) continue;
      if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
        const isPassed = entry.passed === true;
        const hasFiniteBestScore =
          typeof entry.bestScore === 'number' && Number.isFinite(entry.bestScore);
        if (!isPassed && !hasFiniteBestScore) continue;
        const sanitizedEntry = {
          passed: isPassed,
          completedAt: typeof entry.completedAt === 'string' ? entry.completedAt : '',
        };
        if (hasFiniteBestScore) {
          const clamped = Math.max(0, Math.min(100, Math.round(entry.bestScore)));
          sanitizedEntry.bestScore = clamped === 0 ? 0 : clamped;
        }
        base.games[id] = sanitizedEntry;
      }
    }
  }
  return base;
}

function cloneState(state) {
  const games = {};
  if (state.games && typeof state.games === 'object') {
    for (const [id, entry] of Object.entries(state.games)) {
      if (!isSafeGameKey(id)) continue;
      games[id] = { ...entry };
    }
  }
  return {
    studentName: state.studentName,
    studentClass: state.studentClass,
    muted: state.muted,
    games,
  };
}

export function createStorage(storageBackend = undefined, storageKey = STORAGE_KEY) {
  let backend = null;
  let persistent = false;
  let memDirty = false;

  if (storageBackend === undefined) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        backend = window.localStorage;
      }
    } catch {
      backend = null;
    }
  } else {
    backend = storageBackend;
  }

  let memState = defaultStorageState();

  function loadFromBackend() {
    if (memDirty) {
      persistent = false;
      return cloneState(memState);
    }
    if (!backend || typeof backend.getItem !== 'function') {
      persistent = false;
      return cloneState(memState);
    }
    try {
      const rawStr = backend.getItem(storageKey);
      persistent = true;
      if (!rawStr) {
        memState = defaultStorageState();
        return cloneState(memState);
      }
      try {
        const parsed = JSON.parse(rawStr);
        memState = normalizeStorageState(parsed);
      } catch {
        memState = defaultStorageState();
      }
      return cloneState(memState);
    } catch {
      persistent = false;
      return cloneState(memState);
    }
  }

  function persistState(nextState) {
    memState = normalizeStorageState(nextState);
    if (!backend || typeof backend.setItem !== 'function') {
      persistent = false;
      memDirty = true;
      return cloneState(memState);
    }
    try {
      backend.setItem(storageKey, JSON.stringify(memState));
      persistent = true;
      memDirty = false;
    } catch {
      persistent = false;
      memDirty = true;
    }
    return cloneState(memState);
  }

  loadFromBackend();

  function read() {
    return loadFromBackend();
  }

  function saveGameResult(gameId, score, passed, completedAt = new Date().toISOString()) {
    const key = typeof gameId === 'string' ? gameId.trim().toLowerCase() : '';
    const state = read();
    if (!isSafeGameKey(key)) return state;
    const prev = hasOwn(state.games, key) ? state.games[key] : null;
    const prevPassed = Boolean(prev && prev.passed === true);
    const incomingPassed = passed === true;
    const nextPassed = prevPassed || incomingPassed;
    const prevHasScore = Boolean(
      prev && typeof prev.bestScore === 'number' && Number.isFinite(prev.bestScore),
    );
    const hasIncomingScore = typeof score === 'number' && Number.isFinite(score);
    const clampedPrev = prevHasScore
      ? Math.max(0, Math.min(100, Math.round(prev.bestScore)))
      : 0;
    const clampedIncoming = hasIncomingScore
      ? Math.max(0, Math.min(100, Math.round(score)))
      : 0;
    const safeIncoming = clampedIncoming === 0 ? 0 : clampedIncoming;
    const prevCompletedAt = prev && typeof prev.completedAt === 'string' ? prev.completedAt : '';
    const incomingCompletedAt =
      typeof completedAt === 'string' && completedAt.length > 0 ? completedAt : '';

    let shouldUpdateCompletedAt = false;
    if (incomingCompletedAt) {
      if (prevPassed) {
        shouldUpdateCompletedAt =
          !prevCompletedAt ||
          (incomingPassed && (!hasIncomingScore || !prevHasScore || safeIncoming >= clampedPrev));
      } else {
        shouldUpdateCompletedAt =
          incomingPassed ||
          !prevCompletedAt ||
          (hasIncomingScore && (!prevHasScore || safeIncoming >= clampedPrev));
      }
    }
    const nextCompletedAt = shouldUpdateCompletedAt ? incomingCompletedAt : prevCompletedAt;

    if (!hasIncomingScore && !prevHasScore) {
      if (!nextPassed) {
        return state;
      }
      state.games[key] = {
        passed: true,
        completedAt: nextCompletedAt,
      };
      return persistState(state);
    }

    const rawBest = hasIncomingScore
      ? prevHasScore
        ? Math.max(clampedPrev, safeIncoming)
        : safeIncoming
      : clampedPrev;
    state.games[key] = {
      bestScore: rawBest === 0 ? 0 : rawBest,
      passed: nextPassed,
      completedAt: nextCompletedAt,
    };
    return persistState(state);
  }

  function setStudentInfo(studentName, studentClass = undefined) {
    const state = read();
    state.studentName = sanitizeStudentText(studentName, STUDENT_NAME_MAX_LENGTH);
    if (studentClass !== undefined) {
      state.studentClass = sanitizeStudentText(studentClass, STUDENT_CLASS_MAX_LENGTH);
    }
    return persistState(state);
  }

  function setMuted(muted) {
    const state = read();
    state.muted = Boolean(muted);
    return persistState(state);
  }

  function getGameProgress(gameId) {
    const key = typeof gameId === 'string' ? gameId.trim().toLowerCase() : '';
    if (!isSafeGameKey(key)) return null;
    const state = read();
    return hasOwn(state.games, key) ? { ...state.games[key] } : null;
  }

  function getSummary(manifest = MANIFEST) {
    const state = read();
    const list = Array.isArray(manifest) ? manifest : [];
    const total = list.length;
    let attempted = 0;
    let scoredCount = 0;
    let passed = 0;
    let scoreSum = 0;

    for (const item of list) {
      const key = typeof item?.id === 'string' ? item.id.trim().toLowerCase() : '';
      if (!isSafeGameKey(key)) continue;
      const entry = hasOwn(state.games, key) ? state.games[key] : null;
      if (entry) {
        attempted += 1;
        if (typeof entry.bestScore === 'number' && Number.isFinite(entry.bestScore)) {
          scoredCount += 1;
          scoreSum += entry.bestScore;
        }
        if (entry.passed === true) passed += 1;
      }
    }

    const percent = total > 0 ? Math.round((passed / total) * 100) : 0;
    const averageBestScore = scoredCount > 0 ? Math.round(scoreSum / scoredCount) : 0;

    return {
      total,
      attempted,
      passed,
      percent,
      averageBestScore,
    };
  }

  function clear() {
    memState = defaultStorageState();
    if (backend && typeof backend.removeItem === 'function') {
      try {
        backend.removeItem(storageKey);
        persistent = true;
        memDirty = false;
      } catch {
        persistent = false;
        memDirty = true;
      }
    } else {
      persistent = false;
      memDirty = true;
    }
    return cloneState(memState);
  }

  function isPersistent() {
    return persistent;
  }

  return {
    read,
    saveGameResult,
    setStudentInfo,
    setMuted,
    getGameProgress,
    getSummary,
    clear,
    isPersistent,
  };
}

export function applyEmbedMode(doc = typeof document !== 'undefined' ? document : null, env = null) {
  const isEmbed = detectEmbedMode(env);
  if (doc) {
    if (doc.body && doc.body.classList) {
      doc.body.classList.toggle('is-embed', isEmbed);
    }
    if (doc.documentElement && doc.documentElement.dataset) {
      doc.documentElement.dataset.wpEmbed = String(isEmbed);
    }
  }
  return isEmbed;
}

export function bindAccessibleHotspot(el, handler, label = '') {
  if (!el || typeof handler !== 'function') return () => {};
  const isDisabled = () =>
    (typeof el.getAttribute === 'function' && el.getAttribute('aria-disabled') === 'true') ||
    (typeof el.hasAttribute === 'function' && el.hasAttribute('disabled')) ||
    Boolean(el.classList && typeof el.classList.contains === 'function' && el.classList.contains('is-disabled'));

  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', isDisabled() ? '-1' : '0');
  if (label) {
    el.setAttribute('aria-label', label);
  }
  if (el.classList) {
    el.classList.add('wp-hotspot');
  }
  if (el.dataset) {
    el.dataset.wpHotspotBound = '1';
  }

  const onClick = (e) => {
    if (isDisabled()) return;
    handler(e);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (isDisabled()) return;
      e.preventDefault();
      handler(e);
    }
  };

  el.addEventListener('click', onClick);
  el.addEventListener('keydown', onKeyDown);

  return () => {
    el.removeEventListener('click', onClick);
    el.removeEventListener('keydown', onKeyDown);
  };
}

function triggerShake(el) {
  if (!el || !el.classList) return;
  el.classList.remove('wp-shake');
  void el.offsetWidth;
  el.classList.add('wp-shake');
}

function renderConfetti(containerEl, onCleanup = null) {
  if (!containerEl || typeof window === 'undefined') return null;
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return null;
    }
  } catch {
    // Proceed cleanly if matchMedia unavailable
  }
  const layer = document.createElement('div');
  layer.className = 'wp-confetti-layer wp-no-print';
  layer.setAttribute('aria-hidden', 'true');
  const colors = ['#ED1A3B', '#1B1918', '#15803D', '#D97706'];
  for (let i = 0; i < 18; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'wp-confetti-piece';
    piece.style.left = `${4 + ((i * 5.2) % 92)}%`;
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.animationDelay = `${(i % 6) * 75}ms`;
    layer.appendChild(piece);
  }
  containerEl.appendChild(layer);
  const timerId = setTimeout(() => {
    layer.remove();
    if (typeof onCleanup === 'function') {
      onCleanup();
    }
  }, 2200);
  return { timerId, layer };
}

export function mountGameShell({
  rootEl,
  manifestItem,
  gameModule,
  backAction = null,
  storage = null,
  audio = null,
}) {
  if (!rootEl) {
    throw new Error('mountGameShell requires a valid rootEl');
  }
  if (!manifestItem || !manifestItem.id) {
    throw new Error('mountGameShell requires a valid manifestItem');
  }
  if (
    !gameModule ||
    !Array.isArray(gameModule.STEPS) ||
    gameModule.STEPS.length === 0 ||
    typeof gameModule.createGame !== 'function'
  ) {
    throw new Error('mountGameShell requires a valid gameModule with STEPS and createGame');
  }

  applyEmbedMode(document);

  const store = storage || createStorage();
  const initialStored = store.read();
  const ownsAudio = !audio;
  const audioEngine =
    audio ||
    createAudioEngine({
      initialMuted: initialStored.muted,
      onMuteChange: (nextMuted) => store.setMuted(nextMuted),
    });

  const steps = gameModule.STEPS;
  const stepMap = new Map(steps.map((s) => [s.id, s]));
  const completedSteps = new Set();
  let mistakes = 0;
  let mistakeLog = [];
  let completed = false;
  let destroyed = false;
  let confettiHandle = null;
  let gameInstance = null;

  function clearConfettiTimer() {
    if (confettiHandle) {
      clearTimeout(confettiHandle.timerId);
      if (confettiHandle.layer && typeof confettiHandle.layer.remove === 'function') {
        confettiHandle.layer.remove();
      }
      confettiHandle = null;
    }
  }

  const backBtnMarkup =
    backAction && typeof backAction.onClick === 'function'
      ? `<button type="button" class="wp-btn wp-btn-ghost wp-btn-sm" data-wp-role="${escapeHtml(backAction.roleAttr || 'back')}">${escapeHtml(backAction.label || '← Terug')}</button>`
      : '';

  const levelClass = manifestItem.level === 'Niv. 3' ? 'wp-level-chip is-niv3' : 'wp-level-chip';
  const normsLine = (manifestItem.norms || []).join(' · ');

  rootEl.innerHTML = `
    <div class="wp-app">
      <header class="wp-header wp-no-print" data-wp-role="header">
        <div class="wp-header-inner">
          <div class="wp-header-brand">
            ${backBtnMarkup}
            ${renderWestpoortLogo({ variant: 'header', className: 'wp-logo-svg' })}
            <div class="wp-header-title-wrap">
              <div class="wp-header-code-row">
                <span class="wp-code-badge">${escapeHtml(manifestItem.code)}</span>
                <span class="${levelClass}">${escapeHtml(manifestItem.level)}</span>
                ${manifestItem.isExam ? '<span class="wp-norm-tag">Praktijkexamen</span>' : ''}
              </div>
              <p class="wp-header-title">${escapeHtml(manifestItem.title)}</p>
            </div>
          </div>
          <div class="wp-header-actions">
            <div class="wp-stat-pill" data-wp-role="progress" aria-live="polite">Voortgang 0 / ${steps.length}</div>
            <div class="wp-stat-pill" data-wp-role="mistakes" aria-live="polite">Fouten 0</div>
            <button type="button" class="wp-btn wp-btn-ghost wp-btn-sm" data-wp-role="mute-btn" aria-pressed="${audioEngine.isMuted() ? 'true' : 'false'}">${audioEngine.isMuted() ? 'Geluid uit' : 'Geluid aan'}</button>
            <button type="button" class="wp-btn wp-btn-dark wp-btn-sm" data-wp-role="reset-btn">Opnieuw</button>
          </div>
        </div>
      </header>

      <main class="wp-main">
        <div class="wp-workspace wp-no-print">
          <section class="wp-stage-card" aria-label="Werkbank">
            <div class="wp-ruler-trim" aria-hidden="true"></div>
            <div class="wp-stage-head">
              <div class="wp-stage-head-left">
                <h1 class="wp-stage-title">${escapeHtml(manifestItem.gameTitle)}</h1>
              </div>
              <span class="wp-substatus" data-wp-role="sub-status"></span>
            </div>
            <div class="wp-stage-canvas" data-wp-role="stage"></div>
            <div class="wp-controls-tray" data-wp-role="controls"></div>
          </section>

          <aside class="wp-sidebar" aria-label="Voortgang en feedback">
            <section class="wp-feedback is-neutral" data-wp-role="feedback" aria-live="polite" aria-atomic="true">
              <div class="wp-feedback-head">
                <h2 class="wp-feedback-title"></h2>
                <span class="wp-norm-tag" data-wp-role="feedback-norm" hidden></span>
              </div>
              <p class="wp-feedback-body"></p>
            </section>

            <section class="wp-card">
              <h2 class="wp-card-title">Werkstappen</h2>
              <div class="wp-progress-track" aria-hidden="true">
                <div class="wp-progress-fill" data-wp-role="progress-bar"></div>
              </div>
              <ol class="wp-checklist-list" data-wp-role="checklist">
                ${steps
                  .map(
                    (step, index) => `
                  <li class="wp-step-item${index === 0 ? ' is-current' : ''}" data-step-id="${escapeHtml(step.id)}" data-step-done="false">
                    <span class="wp-step-bullet" aria-hidden="true">${index + 1}</span>
                    <div class="wp-step-content">
                      <span>${escapeHtml(step.label)}</span>
                      <div class="wp-step-meta">
                        ${step.norm ? `<span class="wp-norm-tag">${escapeHtml(step.norm)}</span>` : ''}
                        ${step.level ? `<span class="wp-level-chip">${escapeHtml(step.level)}</span>` : ''}
                      </div>
                    </div>
                  </li>`,
                  )
                  .join('')}
              </ol>
            </section>
          </aside>
        </div>

        <section class="wp-result-panel wp-fade-in" data-wp-role="result-panel" hidden></section>
      </main>

      <footer class="wp-footer wp-hide-embed wp-no-print">
        ${escapeHtml(SITE_META.school)} (${escapeHtml(SITE_META.institution)}) · ${escapeHtml(SITE_META.department)} · KD Timmeren 2022 (Crebonr. ${escapeHtml(SITE_META.creboDossier)})
      </footer>
    </div>
  `;

  const stageEl = rootEl.querySelector('[data-wp-role="stage"]');
  const controlsEl = rootEl.querySelector('[data-wp-role="controls"]');
  const subStatusEl = rootEl.querySelector('[data-wp-role="sub-status"]');
  const progressEl = rootEl.querySelector('[data-wp-role="progress"]');
  const progressBarEl = rootEl.querySelector('[data-wp-role="progress-bar"]');
  const mistakesEl = rootEl.querySelector('[data-wp-role="mistakes"]');
  const checklistEl = rootEl.querySelector('[data-wp-role="checklist"]');
  const feedbackEl = rootEl.querySelector('[data-wp-role="feedback"]');
  const feedbackTitleEl = feedbackEl.querySelector('.wp-feedback-title');
  const feedbackBodyEl = feedbackEl.querySelector('.wp-feedback-body');
  const feedbackNormEl = feedbackEl.querySelector('[data-wp-role="feedback-norm"]');
  const muteBtn = rootEl.querySelector('[data-wp-role="mute-btn"]');
  const resetBtn = rootEl.querySelector('[data-wp-role="reset-btn"]');
  const resultPanelEl = rootEl.querySelector('[data-wp-role="result-panel"]');

  const backBtn =
    backAction && typeof backAction.onClick === 'function'
      ? rootEl.querySelector(`[data-wp-role="${backAction.roleAttr || 'back'}"]`)
      : null;

  function syncMuteUi() {
    const isMuted = audioEngine.isMuted();
    muteBtn.setAttribute('aria-pressed', String(isMuted));
    muteBtn.textContent = isMuted ? 'Geluid uit' : 'Geluid aan';
  }

  function syncProgressUi() {
    const doneCount = completedSteps.size;
    const total = steps.length;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

    progressEl.textContent = `Voortgang ${doneCount} / ${total}`;
    progressEl.classList.toggle('is-complete', doneCount === total && total > 0);
    progressBarEl.style.width = `${pct}%`;
    progressBarEl.classList.toggle('is-complete', doneCount === total && total > 0);

    mistakesEl.textContent = `Fouten ${mistakes}`;
    mistakesEl.classList.toggle('is-has-mistakes', mistakes > 0);

    let firstPendingMarked = false;
    const items = checklistEl.querySelectorAll('li[data-step-id]');
    items.forEach((li, index) => {
      const id = li.getAttribute('data-step-id');
      const isDone = completedSteps.has(id);
      li.setAttribute('data-step-done', String(isDone));
      li.classList.toggle('is-done', isDone);
      const isCurrent = !isDone && !firstPendingMarked;
      li.classList.toggle('is-current', isCurrent);
      if (isCurrent) firstPendingMarked = true;
      const bullet = li.querySelector('.wp-step-bullet');
      if (bullet) {
        bullet.textContent = isDone ? '✓' : String(index + 1);
      }
    });
  }

  function setFeedback(tone, title, body, normTag = '') {
    feedbackEl.classList.remove('is-neutral', 'is-ok', 'is-warn', 'is-err');
    feedbackEl.classList.add(`is-${tone}`);
    feedbackTitleEl.textContent = String(title ?? '');
    feedbackBodyEl.textContent = String(body ?? '');
    if (normTag) {
      feedbackNormEl.textContent = String(normTag);
      feedbackNormEl.hidden = false;
    } else {
      feedbackNormEl.textContent = '';
      feedbackNormEl.hidden = true;
    }
  }

  function renderResultPanel() {
    const score = calculateScore(steps.length, mistakes);
    const passed = isPassingScore(score);
    store.saveGameResult(manifestItem.id, score, passed);

    resultPanelEl.hidden = false;
    resultPanelEl.innerHTML = '';

    if (passed) {
      const stored = store.read();
      const now = new Date();
      const certCode = generateCertCode(manifestItem.code, now);
      const dutchDate = formatDutchDate(now);
      const initialName = sanitizeStudentText(stored.studentName, STUDENT_NAME_MAX_LENGTH);
      const initialClass = sanitizeStudentText(stored.studentClass, STUDENT_CLASS_MAX_LENGTH);

      resultPanelEl.innerHTML = `
        <div class="wp-cert-form wp-no-print">
          <div class="wp-feedback-head">
            <h2 class="wp-stage-title">Gefeliciteerd! Geslaagd met ${score}% (${steps.length} stappen, ${mistakes} ${mistakes === 1 ? 'fout' : 'fouten'})</h2>
            <span class="wp-norm-tag">Norm ≥ ${PASS_THRESHOLD}% behaald</span>
          </div>
          <p class="wp-feedback-body">Vul je volledige naam in (verplicht) en optioneel je klas of studentnummer om je officiële A4-certificaat te printen of op te slaan als PDF.</p>
          <div class="wp-cert-form-grid">
            <div>
              <label class="wp-label" for="wp-student-name">Volledige naam *</label>
              <input id="wp-student-name" type="text" class="wp-input" data-wp-role="student-name-input" maxlength="${STUDENT_NAME_MAX_LENGTH}" placeholder="Bijv. Sanne de Vries" value="${escapeHtml(initialName)}" autocomplete="name" required />
            </div>
            <div>
              <label class="wp-label" for="wp-student-class">Klas / studentnummer (optioneel)</label>
              <input id="wp-student-class" type="text" class="wp-input" data-wp-role="student-class-input" maxlength="${STUDENT_CLASS_MAX_LENGTH}" placeholder="Bijv. TIM2A · 123456" value="${escapeHtml(initialClass)}" />
            </div>
          </div>
          <div class="wp-cert-actions">
            <button type="button" class="wp-btn wp-btn-primary" data-wp-role="print-btn">Printen / Opslaan als PDF</button>
            <button type="button" class="wp-btn wp-btn-ghost" data-wp-action="reset">Opnieuw oefenen</button>
          </div>
          <div class="wp-cert-error" data-wp-role="cert-error" role="alert" hidden></div>
        </div>

        <article id="wp-cert-printable" class="wp-cert-sheet" data-wp-role="certificate" aria-label="Certificaat van vakbekwaamheid">
          <div class="wp-cert-inner">
            <div class="wp-cert-top">
              ${renderWestpoortLogo({ variant: 'certificate', className: 'wp-cert-logo' })}
              <span class="wp-code-badge">${escapeHtml(manifestItem.code)}</span>
            </div>
            <p class="wp-cert-kicker">Officieel oefencertificaat · ${escapeHtml(SITE_META.school)}</p>
            <h2 class="wp-cert-heading">Certificaat van Vakbekwaamheid</h2>
            <p class="wp-cert-recipient-label">Uitgereikt aan</p>
            <p class="wp-cert-name-display" data-wp-role="cert-name-display">${escapeHtml(initialName || '— Vul naam in —')}</p>
            <p class="wp-cert-class-display" data-wp-role="cert-class-display">${initialClass ? `Klas / studentnr.: ${escapeHtml(initialClass)}` : ''}</p>
            <dl class="wp-cert-meta-grid">
              <div class="wp-cert-meta-item">
                <dt>Kwalificatiedossier</dt>
                <dd>Timmeren (Crebonr. ${escapeHtml(SITE_META.creboDossier)} · 2022)</dd>
              </div>
              <div class="wp-cert-meta-item">
                <dt>Werkproces</dt>
                <dd>${escapeHtml(manifestItem.code)} — ${escapeHtml(manifestItem.title)}</dd>
              </div>
              <div class="wp-cert-meta-item">
                <dt>Oefengame</dt>
                <dd>${escapeHtml(manifestItem.gameTitle)}</dd>
              </div>
              <div class="wp-cert-meta-item">
                <dt>Niveau &amp; Kerntaak</dt>
                <dd>${escapeHtml(manifestItem.level)} · ${escapeHtml(manifestItem.kerntaak)}</dd>
              </div>
              <div class="wp-cert-meta-item">
                <dt>Behaalde score</dt>
                <dd>${score}% (${mistakes} ${mistakes === 1 ? 'fout' : 'fouten'})</dd>
              </div>
              <div class="wp-cert-meta-item">
                <dt>Datum</dt>
                <dd>${escapeHtml(dutchDate)}</dd>
              </div>
            </dl>
            <div class="wp-cert-foot">
              <div>
                <p class="wp-cert-recipient-label">Verificatiecode</p>
                <span class="wp-cert-code" data-wp-role="cert-code">${escapeHtml(certCode)}</span>
              </div>
              ${renderCertSeal({ size: 96, standalone: true })}
            </div>
          </div>
        </article>
      `;

      const nameInput = resultPanelEl.querySelector('[data-wp-role="student-name-input"]');
      const classInput = resultPanelEl.querySelector('[data-wp-role="student-class-input"]');
      const nameDisplay = resultPanelEl.querySelector('[data-wp-role="cert-name-display"]');
      const classDisplay = resultPanelEl.querySelector('[data-wp-role="cert-class-display"]');
      const certError = resultPanelEl.querySelector('[data-wp-role="cert-error"]');
      const printBtn = resultPanelEl.querySelector('[data-wp-role="print-btn"]');
      const replayBtn = resultPanelEl.querySelector('[data-wp-action="reset"]');

      nameInput.addEventListener('input', () => {
        const cleaned = sanitizeStudentText(nameInput.value, STUDENT_NAME_MAX_LENGTH);
        const cleanedClass = sanitizeStudentText(classInput.value, STUDENT_CLASS_MAX_LENGTH);
        nameDisplay.textContent = cleaned || '— Vul naam in —';
        store.setStudentInfo(cleaned, cleanedClass);
        if (cleaned.length > 0) {
          certError.hidden = true;
          certError.textContent = '';
          nameInput.removeAttribute('aria-invalid');
          nameInput.classList.remove('wp-input-invalid');
        }
      });

      classInput.addEventListener('input', () => {
        const cleanedName = sanitizeStudentText(nameInput.value, STUDENT_NAME_MAX_LENGTH);
        const cleaned = sanitizeStudentText(classInput.value, STUDENT_CLASS_MAX_LENGTH);
        classDisplay.textContent = cleaned ? `Klas / studentnr.: ${cleaned}` : '';
        store.setStudentInfo(cleanedName, cleaned);
      });

      printBtn.addEventListener('click', () => {
        const check = validateStudentName(nameInput.value);
        if (!check.valid) {
          certError.textContent = check.error;
          certError.hidden = false;
          nameInput.setAttribute('aria-invalid', 'true');
          nameInput.classList.add('wp-input-invalid');
          nameDisplay.textContent = '— Vul naam in —';
          nameInput.focus();
          audioEngine.playErr();
          return;
        }
        const cleanedClass = sanitizeStudentText(classInput.value, STUDENT_CLASS_MAX_LENGTH);
        certError.hidden = true;
        certError.textContent = '';
        nameInput.removeAttribute('aria-invalid');
        nameInput.classList.remove('wp-input-invalid');
        nameDisplay.textContent = check.value;
        classDisplay.textContent = cleanedClass ? `Klas / studentnr.: ${cleanedClass}` : '';
        store.setStudentInfo(check.value, cleanedClass);
        try {
          if (typeof window !== 'undefined' && typeof window.print === 'function') {
            window.print();
          }
        } catch {
          // Ignore headless print exceptions
        }
      });

      replayBtn.addEventListener('click', () => reset());
      audioEngine.playWin();
      clearConfettiTimer();
      confettiHandle = renderConfetti(resultPanelEl, () => {
        confettiHandle = null;
      });
    } else {
      const reviewItems =
        mistakeLog.length > 0
          ? mistakeLog
              .map(
                (entry) =>
                  `<li><strong>${escapeHtml(entry.title)}</strong>${entry.normTag ? ` (${escapeHtml(entry.normTag)})` : ''}: ${escapeHtml(entry.body)}</li>`,
              )
              .join('')
          : '<li>Let op de volgorde, veiligheidsvoorschriften en maatvoering bij iedere stap.</li>';

      resultPanelEl.innerHTML = `
        <div class="wp-retry-card" data-wp-role="retry-panel">
          <div class="wp-feedback-head">
            <h2 class="wp-stage-title">Score: ${score}% — Nog net niet voldoende voor het certificaat</h2>
            <span class="wp-norm-tag">Vereist ≥ ${PASS_THRESHOLD}%</span>
          </div>
          <div class="wp-retry-banner">
            Je hebt alle ${steps.length} werkstappen afgerond met ${mistakes} ${mistakes === 1 ? 'fout' : 'fouten'} (${score}%). Voor het MBO College Westpoort-certificaat is minimaal ${PASS_THRESHOLD}% vereist. Bekijk je leerpunten en probeer het direct opnieuw!
          </div>
          <h3 class="wp-card-title">Leerpunten uit deze ronde</h3>
          <ul class="wp-mistake-review">${reviewItems}</ul>
          <button type="button" class="wp-btn wp-btn-primary" data-wp-action="reset">Opnieuw proberen</button>
        </div>
      `;

      const retryBtn = resultPanelEl.querySelector('[data-wp-action="reset"]');
      retryBtn.addEventListener('click', () => reset());
      audioEngine.playErr();
    }

    if (typeof resultPanelEl.scrollIntoView === 'function') {
      let reducedMotion = false;
      try {
        reducedMotion = Boolean(
          typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        );
      } catch {
        reducedMotion = false;
      }
      try {
        resultPanelEl.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      } catch {
        resultPanelEl.scrollIntoView(true);
      }
    }
  }

  const engine = {
    completeStep(stepId, feedbackTitle, feedbackBody, normTag = '') {
      if (destroyed || completed || !stepMap.has(stepId) || completedSteps.has(stepId)) {
        return false;
      }
      completedSteps.add(stepId);
      setFeedback('ok', feedbackTitle, feedbackBody, normTag);
      syncProgressUi();

      if (completedSteps.size === steps.length) {
        completed = true;
        renderResultPanel();
      } else {
        audioEngine.playOk();
      }
      return true;
    },

    recordMistake(feedbackTitle, feedbackBody, normTag = '') {
      if (destroyed || completed) return false;
      mistakes += 1;
      mistakeLog.push({
        title: String(feedbackTitle ?? 'Let op'),
        body: String(feedbackBody ?? ''),
        normTag: String(normTag ?? ''),
      });
      setFeedback('err', feedbackTitle, feedbackBody, normTag);
      syncProgressUi();
      triggerShake(feedbackEl);
      audioEngine.playErr();
      return true;
    },

    setInfo(title, body, normTag = '') {
      if (destroyed) return;
      setFeedback('neutral', title, body, normTag);
    },

    setSubStatus(text) {
      if (destroyed) return;
      subStatusEl.textContent = String(text ?? '');
    },

    audio: {
      playOk: () => audioEngine.playOk(),
      playErr: () => audioEngine.playErr(),
      playStep: () => audioEngine.playStep(),
      playWin: () => audioEngine.playWin(),
      playWood: () => audioEngine.playWood(),
      playMeasure: () => audioEngine.playMeasure(),
      playSaw: () => audioEngine.playSaw(),
      playLevel: () => audioEngine.playLevel(),
    },

    svgDefs: getWorkshopDefs(),

    isStepDone(stepId) {
      return completedSteps.has(stepId);
    },

    isCompleted() {
      return completed;
    },

    getMistakes() {
      return mistakes;
    },

    getProgress() {
      const done = completedSteps.size;
      const total = steps.length;
      return {
        done,
        total,
        percent: total > 0 ? Math.round((done / total) * 100) : 0,
      };
    },

    bindHotspot(el, handler, label = '') {
      return bindAccessibleHotspot(
        el,
        (event) => {
          if (destroyed) return;
          if (typeof audioEngine.isMuted !== 'function' || !audioEngine.isMuted()) {
            audioEngine.unlock();
          }
          handler(event);
        },
        label,
      );
    },

    manifestItem,
  };

  function reset() {
    if (destroyed) return;
    clearConfettiTimer();
    completedSteps.clear();
    mistakes = 0;
    mistakeLog = [];
    completed = false;
    resultPanelEl.hidden = true;
    resultPanelEl.innerHTML = '';
    subStatusEl.textContent = '';
    setFeedback('neutral', manifestItem.gameTitle, manifestItem.summary, normsLine);
    syncProgressUi();
    if (gameInstance && typeof gameInstance.reset === 'function') {
      gameInstance.reset();
    }
    audioEngine.playStep();
  }

  let unlockListenersAttached = true;
  function detachUnlockListeners() {
    if (!unlockListenersAttached) return;
    unlockListenersAttached = false;
    rootEl.removeEventListener('pointerdown', onUnlock);
    rootEl.removeEventListener('keydown', onUnlock);
  }

  function onUnlock(event) {
    if (destroyed) return;
    if (typeof audioEngine.isMuted === 'function' && audioEngine.isMuted()) return;
    const target = event && event.target;
    if (
      target &&
      typeof target.closest === 'function' &&
      target.closest('[data-wp-role="mute-btn"]')
    ) {
      return;
    }
    detachUnlockListeners();
    audioEngine.unlock();
  }
  rootEl.addEventListener('pointerdown', onUnlock, { passive: true });
  rootEl.addEventListener('keydown', onUnlock);

  const onStageKeyDown = (e) => {
    if (destroyed) return;
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const target = e.target && e.target.closest ? e.target.closest('.wp-hit-target[role="button"]') : null;
    if (!target || !stageEl.contains(target)) return;
    if (target.dataset && target.dataset.wpHotspotBound === '1') return;
    if (target.getAttribute('aria-disabled') === 'true') return;
    e.preventDefault();
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  };
  stageEl.addEventListener('keydown', onStageKeyDown);

  const onMuteClick = () => {
    if (destroyed) return;
    audioEngine.toggleMute();
    syncMuteUi();
  };
  muteBtn.addEventListener('click', onMuteClick);

  const onResetClick = () => {
    reset();
  };
  resetBtn.addEventListener('click', onResetClick);

  const onBackClick = () => {
    if (destroyed) return;
    if (backAction && typeof backAction.onClick === 'function') {
      backAction.onClick();
    }
  };
  if (backBtn) {
    backBtn.addEventListener('click', onBackClick);
  }

  setFeedback('neutral', manifestItem.gameTitle, manifestItem.summary, normsLine);
  syncProgressUi();
  syncMuteUi();
  gameInstance = gameModule.createGame(engine);
  gameInstance.mount(stageEl, controlsEl);

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    clearConfettiTimer();
    detachUnlockListeners();
    stageEl.removeEventListener('keydown', onStageKeyDown);
    muteBtn.removeEventListener('click', onMuteClick);
    resetBtn.removeEventListener('click', onResetClick);
    if (backBtn) {
      backBtn.removeEventListener('click', onBackClick);
    }
    if (gameInstance && typeof gameInstance.destroy === 'function') {
      try {
        gameInstance.destroy();
      } catch {
        // Ignore game cleanup errors on teardown
      }
    }
    if (ownsAudio && typeof audioEngine.dispose === 'function') {
      try {
        audioEngine.dispose();
      } catch {
        // Ignore audio dispose errors
      }
    }
    rootEl.innerHTML = '';
  }

  function getStats() {
    return {
      completed,
      mistakes,
      doneSteps: completedSteps.size,
      totalSteps: steps.length,
      score: calculateScore(steps.length, mistakes),
    };
  }

  return {
    engine,
    reset,
    destroy,
    getStats,
  };
}
