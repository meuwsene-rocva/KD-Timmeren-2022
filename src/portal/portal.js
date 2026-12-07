import { MANIFEST, SITE_META } from '../shared/manifest.js';
import { renderWestpoortLogo } from '../shared/logo-svg.js';
import { createAudioEngine } from '../shared/audio.js';
import {
  STUDENT_CLASS_MAX_LENGTH,
  STUDENT_NAME_MAX_LENGTH,
  applyEmbedMode,
  escapeHtml,
  sanitizeStudentText,
} from '../shared/shell.js';
import { renderThumbnailSvg } from '../shared/thumbnails-svg.js';

export const PORTAL_FILTERS = Object.freeze({
  ALL: 'ALL',
  B1: 'B1-K1',
  P2: 'P2-K1',
});

const RING_RADIUS = 27;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function safeString(value, fallback = '') {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return String(value);
  return fallback;
}

function safeText(value, fallback = '') {
  const text = safeString(value, '').trim();
  return text || fallback;
}

function safeFiniteNumber(value, fallback = 0) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : fallback;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed !== '') {
      const parsed = Number(trimmed);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return fallback;
}

function safeEscapeHtml(value, fallback = '') {
  return escapeHtml(safeString(value, fallback));
}

function isValidManifestItem(item) {
  return Boolean(
    item &&
      typeof item === 'object' &&
      typeof item.id === 'string' &&
      item.id.trim().length > 0,
  );
}

function safeReadProp(obj, key) {
  if (obj === null || obj === undefined) return undefined;
  try {
    return obj[key];
  } catch {
    return undefined;
  }
}

function isNonArrayObject(value) {
  if (!value || typeof value !== 'object') return false;
  try {
    return !Array.isArray(value);
  } catch {
    return false;
  }
}

function safeObjectKeys(obj) {
  if (!isNonArrayObject(obj)) return [];
  try {
    return Object.keys(obj);
  } catch {
    return [];
  }
}

function safeOwnProp(obj, key) {
  if (!isNonArrayObject(obj)) return null;
  try {
    return Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : null;
  } catch {
    return null;
  }
}

function getSafeGamesMap(storageState) {
  if (!isNonArrayObject(storageState)) {
    return {};
  }
  const games = safeReadProp(storageState, 'games');
  return isNonArrayObject(games) ? games : {};
}

const FORBIDDEN_STORAGE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const STRICT_PORTAL_STORAGE_TAG = Symbol('wpStrictPortalStorage');

function defaultStrictStorageState() {
  return {
    studentName: '',
    studentClass: '',
    muted: false,
    games: {},
  };
}

function isSafeStorageKeyName(key) {
  return Boolean(key) && !FORBIDDEN_STORAGE_KEYS.has(key);
}

export function sanitizeStorageState(raw) {
  const base = defaultStrictStorageState();
  if (!isNonArrayObject(raw)) {
    return base;
  }

  const rawName = safeReadProp(raw, 'studentName');
  const rawClass = safeReadProp(raw, 'studentClass');
  const rawMuted = safeReadProp(raw, 'muted');
  const rawGames = safeReadProp(raw, 'games');

  base.studentName = sanitizeStudentText(rawName, STUDENT_NAME_MAX_LENGTH);
  base.studentClass = sanitizeStudentText(rawClass, STUDENT_CLASS_MAX_LENGTH);
  base.muted = typeof rawMuted === 'boolean' ? rawMuted : false;

  if (isNonArrayObject(rawGames)) {
    for (const rawId of safeObjectKeys(rawGames)) {
      const id = safeString(rawId, '').trim().toLowerCase();
      if (!isSafeStorageKeyName(id)) continue;
      const entry = safeReadProp(rawGames, rawId);
      if (!isNonArrayObject(entry)) continue;

      const rawPassed = safeReadProp(entry, 'passed');
      const rawBestScore = safeReadProp(entry, 'bestScore');
      const rawCompletedAt = safeReadProp(entry, 'completedAt');

      const isPassed = rawPassed === true;
      const hasFiniteBestScore =
        typeof rawBestScore === 'number' && Number.isFinite(rawBestScore);
      if (!isPassed && !hasFiniteBestScore) continue;

      const sanitizedEntry = {
        passed: isPassed,
        completedAt: typeof rawCompletedAt === 'string' ? rawCompletedAt : '',
      };
      if (hasFiniteBestScore) {
        const clamped = Math.max(0, Math.min(100, Math.round(rawBestScore)));
        sanitizedEntry.bestScore = clamped === 0 ? 0 : clamped;
      }
      base.games[id] = sanitizedEntry;
    }
  }

  return base;
}

function applyStrictGameResult(state, gameId, score, passed, completedAt) {
  const id = safeString(gameId, '').trim().toLowerCase();
  if (!isSafeStorageKeyName(id)) {
    return { changed: false, state };
  }

  const prev = Object.prototype.hasOwnProperty.call(state.games, id) ? state.games[id] : null;
  const prevPassed = Boolean(prev && prev.passed === true);
  const incomingPassed = passed === true;
  const prevHasScore = Boolean(
    prev && typeof prev.bestScore === 'number' && Number.isFinite(prev.bestScore),
  );
  const hasIncomingScore = typeof score === 'number' && Number.isFinite(score);
  const nextPassed = prevPassed || incomingPassed;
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
  const safeCompletedAt = shouldUpdateCompletedAt ? incomingCompletedAt : prevCompletedAt;

  if (!hasIncomingScore && !prevHasScore) {
    if (!nextPassed) {
      return { changed: false, state };
    }
    state.games[id] = {
      passed: true,
      completedAt: safeCompletedAt,
    };
    return { changed: true, state };
  }

  const rawBest = hasIncomingScore
    ? prevHasScore
      ? Math.max(clampedPrev, safeIncoming)
      : safeIncoming
    : clampedPrev;
  const bestScore = rawBest === 0 ? 0 : rawBest;

  state.games[id] = {
    bestScore,
    passed: nextPassed,
    completedAt: safeCompletedAt,
  };
  return { changed: true, state };
}

function cloneStrictState(state) {
  const safe = sanitizeStorageState(state);
  const games = {};
  for (const id of Object.keys(safe.games)) {
    if (!isSafeStorageKeyName(id)) continue;
    games[id] = { ...safe.games[id] };
  }
  return {
    studentName: safe.studentName,
    studentClass: safe.studentClass,
    muted: safe.muted,
    games,
  };
}

function resolveBrowserLocalStorage() {
  try {
    if (
      typeof window !== 'undefined' &&
      window.localStorage &&
      typeof window.localStorage.getItem === 'function'
    ) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function createStrictPortalStorage(
  storageBackend = undefined,
  storageKey = SITE_META.storageKey,
) {
  const key = safeText(storageKey, SITE_META.storageKey);
  let backend = null;
  let persistent = false;
  let memDirty = false;

  if (storageBackend === undefined) {
    backend = resolveBrowserLocalStorage();
  } else {
    backend = storageBackend;
  }

  let memState = defaultStrictStorageState();

  function loadFromBackend() {
    if (memDirty) {
      persistent = false;
      return cloneStrictState(memState);
    }
    if (!backend) {
      persistent = false;
      return cloneStrictState(memState);
    }
    let rawStr;
    try {
      const getItemFn = backend.getItem;
      if (typeof getItemFn !== 'function') {
        persistent = false;
        return cloneStrictState(memState);
      }
      rawStr = getItemFn.call(backend, key);
      persistent = true;
    } catch {
      persistent = false;
      return cloneStrictState(memState);
    }
    if (typeof rawStr !== 'string' || !rawStr) {
      memState = defaultStrictStorageState();
      return cloneStrictState(memState);
    }
    try {
      const parsed = JSON.parse(rawStr);
      memState = sanitizeStorageState(parsed);
      return cloneStrictState(memState);
    } catch {
      persistent = false;
      memState = defaultStrictStorageState();
      return cloneStrictState(memState);
    }
  }

  function persistState(nextState) {
    memState = sanitizeStorageState(nextState);
    if (!backend) {
      persistent = false;
      memDirty = true;
      return cloneStrictState(memState);
    }
    try {
      const setItemFn = backend.setItem;
      if (typeof setItemFn !== 'function') {
        persistent = false;
        memDirty = true;
        return cloneStrictState(memState);
      }
      setItemFn.call(backend, key, JSON.stringify(memState));
      persistent = true;
      memDirty = false;
    } catch {
      persistent = false;
      memDirty = true;
    }
    return cloneStrictState(memState);
  }

  loadFromBackend();

  function read() {
    return loadFromBackend();
  }

  function write(nextState) {
    return persistState(nextState);
  }

  function saveGameResult(gameId, score, passed, completedAt = new Date().toISOString()) {
    const state = read();
    const result = applyStrictGameResult(state, gameId, score, passed, completedAt);
    return result.changed ? persistState(result.state) : result.state;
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
    const id = safeString(gameId, '').trim().toLowerCase();
    if (!isSafeStorageKeyName(id)) return null;
    const state = read();
    return Object.prototype.hasOwnProperty.call(state.games, id) ? { ...state.games[id] } : null;
  }

  function getSummary(manifest = MANIFEST) {
    const stats = computePortalStats(manifest, read());
    return {
      total: stats.total,
      attempted: stats.attempted,
      passed: stats.passed,
      percent: stats.percent,
      averageBestScore: stats.averageBestScore,
    };
  }

  function clear() {
    memState = defaultStrictStorageState();
    if (!backend) {
      persistent = false;
      memDirty = true;
      return cloneStrictState(memState);
    }
    try {
      const removeItemFn = backend.removeItem;
      if (typeof removeItemFn !== 'function') {
        persistent = false;
        memDirty = true;
        return cloneStrictState(memState);
      }
      removeItemFn.call(backend, key);
      persistent = true;
      memDirty = false;
    } catch {
      persistent = false;
      memDirty = true;
    }
    return cloneStrictState(memState);
  }

  function isPersistent() {
    return persistent;
  }

  const store = {
    read,
    write,
    saveGameResult,
    setStudentInfo,
    setMuted,
    getGameProgress,
    getSummary,
    clear,
    isPersistent,
  };
  Object.defineProperty(store, STRICT_PORTAL_STORAGE_TAG, {
    value: true,
    enumerable: false,
  });
  return store;
}

function shellCompatiblePreview(raw) {
  const base = defaultStrictStorageState();
  if (!isNonArrayObject(raw)) return base;
  base.studentName = sanitizeStudentText(raw.studentName, STUDENT_NAME_MAX_LENGTH);
  base.studentClass = sanitizeStudentText(raw.studentClass, STUDENT_CLASS_MAX_LENGTH);
  base.muted = raw.muted === true;
  if (isNonArrayObject(raw.games)) {
    for (const rawId of Object.keys(raw.games)) {
      const id = safeString(rawId, '').trim().toLowerCase();
      if (!isSafeStorageKeyName(id)) continue;
      const entry = raw.games[rawId];
      if (isNonArrayObject(entry)) {
        const isPassed = entry.passed === true;
        const hasFiniteBestScore =
          typeof entry.bestScore === 'number' && Number.isFinite(entry.bestScore);
        if (isPassed || hasFiniteBestScore) {
          base.games[id] = true;
        }
      }
    }
  }
  return base;
}

function isBrowserLocalStorageBacked(candidateStorage, storageKey) {
  if (!isNonArrayObject(candidateStorage)) {
    return false;
  }
  const readFn = safeReadProp(candidateStorage, 'read');
  const isPersistentFn = safeReadProp(candidateStorage, 'isPersistent');
  if (typeof readFn !== 'function' || typeof isPersistentFn !== 'function') {
    return false;
  }
  try {
    if (isPersistentFn.call(candidateStorage) !== true) {
      return false;
    }
  } catch {
    return false;
  }

  const ls = resolveBrowserLocalStorage();
  if (!ls) return false;

  let rawStr;
  try {
    const getItemFn = ls.getItem;
    if (typeof getItemFn !== 'function') return false;
    rawStr = getItemFn.call(ls, storageKey);
  } catch {
    return false;
  }

  let candidateState;
  try {
    candidateState = readFn.call(candidateStorage);
  } catch {
    return false;
  }
  if (!isNonArrayObject(candidateState)) {
    return false;
  }

  let expected;
  if (typeof rawStr === 'string' && rawStr.length > 0) {
    try {
      expected = shellCompatiblePreview(JSON.parse(rawStr));
    } catch {
      return false;
    }
  } else {
    expected = defaultStrictStorageState();
  }

  if (
    safeReadProp(candidateState, 'studentName') !== expected.studentName ||
    safeReadProp(candidateState, 'studentClass') !== expected.studentClass ||
    safeReadProp(candidateState, 'muted') !== expected.muted
  ) {
    return false;
  }

  const rawCandidateGames = safeReadProp(candidateState, 'games');
  const candidateGames = isNonArrayObject(rawCandidateGames)
    ? safeObjectKeys(rawCandidateGames)
    : [];
  const expectedGames = Object.keys(expected.games);
  if (candidateGames.length !== expectedGames.length) {
    return false;
  }
  for (const gameId of expectedGames) {
    try {
      if (!Object.prototype.hasOwnProperty.call(rawCandidateGames, gameId)) {
        return false;
      }
    } catch {
      return false;
    }
  }
  return true;
}

function wrapCustomStorage(customStorage) {
  function read() {
    try {
      const readFn = safeReadProp(customStorage, 'read');
      const raw = typeof readFn === 'function' ? readFn.call(customStorage) : null;
      return sanitizeStorageState(raw);
    } catch {
      return defaultStrictStorageState();
    }
  }

  function write(nextState) {
    const sanitized = sanitizeStorageState(nextState);
    const writeFn = safeReadProp(customStorage, 'write');
    if (typeof writeFn === 'function') {
      try {
        writeFn.call(customStorage, sanitized);
      } catch {
        // Ignore custom storage write errors
      }
    }
    return sanitized;
  }

  function setMuted(muted) {
    const nextMuted = Boolean(muted);
    const setMutedFn = safeReadProp(customStorage, 'setMuted');
    if (typeof setMutedFn === 'function') {
      try {
        return sanitizeStorageState(setMutedFn.call(customStorage, nextMuted));
      } catch {
        return read();
      }
    }
    const state = read();
    state.muted = nextMuted;
    return write(state);
  }

  function setStudentInfo(studentName, studentClass = undefined) {
    const safeName = sanitizeStudentText(studentName, STUDENT_NAME_MAX_LENGTH);
    const safeClass =
      studentClass !== undefined
        ? sanitizeStudentText(studentClass, STUDENT_CLASS_MAX_LENGTH)
        : undefined;
    const setStudentInfoFn = safeReadProp(customStorage, 'setStudentInfo');
    if (typeof setStudentInfoFn === 'function') {
      try {
        return sanitizeStorageState(
          setStudentInfoFn.call(customStorage, safeName, safeClass),
        );
      } catch {
        return read();
      }
    }
    const state = read();
    state.studentName = safeName;
    if (safeClass !== undefined) {
      state.studentClass = safeClass;
    }
    return write(state);
  }

  function saveGameResult(gameId, score, passed, completedAt = new Date().toISOString()) {
    const saveFn = safeReadProp(customStorage, 'saveGameResult');
    if (typeof saveFn === 'function') {
      try {
        return sanitizeStorageState(
          saveFn.call(customStorage, gameId, score, passed, completedAt),
        );
      } catch {
        return read();
      }
    }
    const state = read();
    const result = applyStrictGameResult(state, gameId, score, passed, completedAt);
    return result.changed ? write(result.state) : result.state;
  }

  function getGameProgress(gameId) {
    const id = safeString(gameId, '').trim().toLowerCase();
    if (!isSafeStorageKeyName(id)) return null;
    const state = read();
    return Object.prototype.hasOwnProperty.call(state.games, id) ? { ...state.games[id] } : null;
  }

  function getSummary(manifest = MANIFEST) {
    const stats = computePortalStats(manifest, read());
    return {
      total: stats.total,
      attempted: stats.attempted,
      passed: stats.passed,
      percent: stats.percent,
      averageBestScore: stats.averageBestScore,
    };
  }

  function clear() {
    const clearFn = safeReadProp(customStorage, 'clear');
    if (typeof clearFn === 'function') {
      try {
        return sanitizeStorageState(clearFn.call(customStorage));
      } catch {
        return defaultStrictStorageState();
      }
    }
    return write(defaultStrictStorageState());
  }

  function isPersistent() {
    const isPersistentFn = safeReadProp(customStorage, 'isPersistent');
    if (typeof isPersistentFn === 'function') {
      try {
        return Boolean(isPersistentFn.call(customStorage));
      } catch {
        return false;
      }
    }
    return false;
  }

  return {
    read,
    write,
    saveGameResult,
    setStudentInfo,
    setMuted,
    getGameProgress,
    getSummary,
    clear,
    isPersistent,
  };
}

function wrapAudioWithStrictStore(baseAudio, strictStore) {
  function safeCall(methodName, ...args) {
    const fn = safeReadProp(baseAudio, methodName);
    if (typeof fn === 'function') {
      try {
        return fn.call(baseAudio, ...args);
      } catch {
        return undefined;
      }
    }
    return undefined;
  }

  return {
    isMuted() {
      return Boolean(safeCall('isMuted'));
    },
    setMuted(nextMuted) {
      const preState = strictStore.read();
      const result = safeCall('setMuted', nextMuted);
      const finalMuted = typeof result === 'boolean' ? result : Boolean(nextMuted);
      strictStore.write({ ...preState, muted: finalMuted });
      return finalMuted;
    },
    toggleMute() {
      const preState = strictStore.read();
      const result = safeCall('toggleMute');
      const finalMuted = typeof result === 'boolean' ? result : !preState.muted;
      strictStore.write({ ...preState, muted: finalMuted });
      return finalMuted;
    },
    unlock() {
      return safeCall('unlock');
    },
    dispose() {
      return safeCall('dispose');
    },
    playOk() {
      return safeCall('playOk');
    },
    playErr() {
      return safeCall('playErr');
    },
    playStep() {
      return safeCall('playStep');
    },
    playWin() {
      return safeCall('playWin');
    },
    playWood() {
      return safeCall('playWood');
    },
    playMeasure() {
      return safeCall('playMeasure');
    },
    playSaw() {
      return safeCall('playSaw');
    },
    playLevel() {
      return safeCall('playLevel');
    },
  };
}

function parseGameProgress(entry) {
  if (!isNonArrayObject(entry)) {
    return {
      isPassed: false,
      hasBestScore: false,
      bestScore: 0,
      attempted: false,
    };
  }
  const isPassed = safeReadProp(entry, 'passed') === true;
  const rawBestScore = safeReadProp(entry, 'bestScore');
  const hasBestScore = typeof rawBestScore === 'number' && Number.isFinite(rawBestScore);
  const clamped = hasBestScore ? Math.max(0, Math.min(100, Math.round(rawBestScore))) : 0;
  const bestScore = clamped === 0 ? 0 : clamped;
  return {
    isPassed,
    hasBestScore,
    bestScore,
    attempted: isPassed || hasBestScore,
  };
}

export function normalizeFilter(filterKey) {
  const raw = safeString(filterKey, '').trim().toUpperCase();
  if (raw === 'B1' || raw === 'B1-K1') return PORTAL_FILTERS.B1;
  if (raw === 'P2' || raw === 'P2-K1') return PORTAL_FILTERS.P2;
  return PORTAL_FILTERS.ALL;
}

export function filterManifestItems(manifest = MANIFEST, filterKey = PORTAL_FILTERS.ALL) {
  const rawList = Array.isArray(manifest) ? manifest : MANIFEST;
  const validList = rawList.filter(isValidManifestItem);
  const normalized = normalizeFilter(filterKey);
  if (normalized === PORTAL_FILTERS.ALL) {
    return validList;
  }
  return validList.filter((item) => item.kerntaak === normalized);
}

export function computePortalStats(manifest = MANIFEST, storageState = null) {
  const rawList = Array.isArray(manifest) ? manifest : MANIFEST;
  const validItems = rawList.filter(isValidManifestItem);
  const rawState = isNonArrayObject(storageState) ? storageState : null;
  const games = getSafeGamesMap(rawState);

  let attempted = 0;
  let scoredCount = 0;
  let passed = 0;
  let scoreSum = 0;
  let b1Total = 0;
  let b1Passed = 0;
  let p2Total = 0;
  let p2Passed = 0;

  for (const item of validItems) {
    const isB1 = item.kerntaak === PORTAL_FILTERS.B1;
    const isP2 = item.kerntaak === PORTAL_FILTERS.P2;
    if (isB1) b1Total += 1;
    if (isP2) p2Total += 1;

    const entry = safeOwnProp(games, item.id);
    const progress = parseGameProgress(entry);
    if (progress.attempted) {
      attempted += 1;
    }
    if (progress.hasBestScore) {
      scoredCount += 1;
      scoreSum += progress.bestScore;
    }
    if (progress.isPassed) {
      passed += 1;
      if (isB1) b1Passed += 1;
      if (isP2) p2Passed += 1;
    }
  }

  const total = validItems.length;
  const percent = total > 0 ? Math.round((passed / total) * 100) : 0;
  const averageBestScore = scoredCount > 0 ? Math.round(scoreSum / scoredCount) : 0;
  const rawStudentName = rawState ? safeReadProp(rawState, 'studentName') : undefined;
  const studentName = sanitizeStudentText(rawStudentName, STUDENT_NAME_MAX_LENGTH);

  return {
    total,
    attempted,
    passed,
    percent,
    averageBestScore,
    b1Total,
    b1Passed,
    p2Total,
    p2Passed,
    studentName,
  };
}

export function renderProgressRingSvg(options) {
  const opts = options && typeof options === 'object' ? options : {};
  const safePercent = Math.max(0, Math.min(100, Math.round(safeFiniteNumber(opts.percent, 0))));
  const safeTotal = Math.max(0, Math.floor(safeFiniteNumber(opts.total, 0)));
  const safePassed = Math.max(
    0,
    Math.min(safeTotal, Math.floor(safeFiniteNumber(opts.passed, 0))),
  );
  const safeSize = Math.max(48, Math.min(512, Math.floor(safeFiniteNumber(opts.size, 68))));
  const dashOffset = RING_CIRCUMFERENCE * (1 - safePercent / 100);
  const completeClass = safePercent >= 100 && safeTotal > 0 ? ' is-complete' : '';
  const ariaLabel = `Totale voortgang: ${safePassed} van ${safeTotal} werkprocessen behaald (${safePercent}%)`;

  return (
    `<svg viewBox="0 0 68 68" width="${safeSize}" height="${safeSize}" class="wp-progress-ring-svg" role="img" aria-label="${safeEscapeHtml(ariaLabel)}">` +
    `<circle class="wp-progress-ring-track" cx="34" cy="34" r="${RING_RADIUS}"/>` +
    `<circle class="wp-progress-ring-fill${completeClass}" cx="34" cy="34" r="${RING_RADIUS}" stroke-dasharray="${RING_CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="${dashOffset.toFixed(2)}"/>` +
    `<circle cx="34" cy="34" r="19" fill="none" stroke="#3F3B38" stroke-width="1" stroke-dasharray="2.5 3.5" opacity="0.8"/>` +
    `</svg>`
  );
}

function getFilterSummaryText(visibleCount, totalCount, activeFilter) {
  const safeVisible = Math.max(0, Math.floor(safeFiniteNumber(visibleCount, 0)));
  const safeTotal = Math.max(0, Math.floor(safeFiniteNumber(totalCount, 0)));
  const normalized = normalizeFilter(activeFilter);
  if (normalized === PORTAL_FILTERS.B1) {
    return `${safeVisible} van ${safeTotal} werkprocessen zichtbaar — Basisdeel B1-K1 (Niv. 2 & 3)`;
  }
  if (normalized === PORTAL_FILTERS.P2) {
    return `${safeVisible} van ${safeTotal} werkprocessen zichtbaar — Profieldeel P2-K1 (Allround Niv. 3)`;
  }
  return `${safeVisible} van ${safeTotal} werkprocessen zichtbaar — Alle kerntaken`;
}

export function renderGameCardHtml(item, progress = null, renderThumbnailFn = renderThumbnailSvg) {
  if (!isValidManifestItem(item)) {
    return '';
  }

  const parsedProgress = parseGameProgress(progress);
  const isPassed = parsedProgress.isPassed;
  const hasAttempt = parsedProgress.hasBestScore;
  const bestScore = parsedProgress.bestScore;
  const isExam = item.isExam === true;

  const cardClasses = [
    'wp-game-card',
    isPassed ? 'is-passed' : '',
    isExam ? 'is-exam' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const itemId = item.id.trim();
  const itemKerntaak = safeString(item.kerntaak, '');
  const itemCode = safeString(item.code, '');
  const itemLevel = safeString(item.level, '');
  const itemTitle = safeString(item.title, '');
  const itemGameTitle = safeString(item.gameTitle, '');
  const itemSummary = safeString(item.summary, '');
  const estimatedMinutes = Math.max(
    1,
    Math.min(180, Math.round(safeFiniteNumber(item.estimatedMinutes, 6))),
  );

  const levelClass = itemLevel === 'Niv. 3' ? 'wp-level-chip is-niv3' : 'wp-level-chip';
  const examBadge = isExam
    ? '<span class="wp-status-pill is-exam">Praktijkexamen</span>'
    : '';

  let statusPill = `<span class="wp-status-pill">${estimatedMinutes} min</span>`;
  if (isPassed) {
    statusPill = hasAttempt
      ? `<span class="wp-status-pill is-passed">✓ Geslaagd · ${bestScore}%</span>`
      : '<span class="wp-status-pill is-passed">✓ Geslaagd</span>';
  } else if (hasAttempt) {
    statusPill = `<span class="wp-status-pill is-progress">Hoogste: ${bestScore}%</span>`;
  }

  let ctaLabel = 'Start oefening';
  if (isPassed) {
    ctaLabel = 'Opnieuw oefenen';
  } else if (hasAttempt) {
    ctaLabel = 'Verbeteren';
  }

  const ctaBtnClass = isPassed ? 'wp-btn wp-btn-dark wp-card-cta' : 'wp-btn wp-btn-primary wp-card-cta';
  const ctaAria = `${ctaLabel}: ${itemCode} ${itemTitle}`.trim();
  const normsList = Array.isArray(item.norms) ? item.norms : [];
  const normsMarkup = normsList
    .map((norm) => safeString(norm, '').trim())
    .filter(Boolean)
    .map((norm) => `<span class="wp-card-norm">${safeEscapeHtml(norm)}</span>`)
    .join('');

  const thumbSvg =
    typeof renderThumbnailFn === 'function'
      ? safeString(renderThumbnailFn(itemId, { className: 'wp-thumb-svg', decorative: true }), '')
      : renderThumbnailSvg(itemId, { className: 'wp-thumb-svg', decorative: true });

  return `
    <article class="${cardClasses}" data-wp-game-card="${safeEscapeHtml(itemId)}" data-kerntaak="${safeEscapeHtml(itemKerntaak)}">
      <div class="wp-card-thumb" aria-hidden="true">${thumbSvg}</div>
      <div class="wp-card-body">
        <div class="wp-game-card-head">
          <div class="wp-game-card-badges">
            <span class="wp-code-badge">${safeEscapeHtml(itemCode)}</span>
            <span class="${levelClass}">${safeEscapeHtml(itemLevel)}</span>
            ${examBadge}
          </div>
          ${statusPill}
        </div>
        <h2 class="wp-game-card-title">${safeEscapeHtml(itemTitle)}</h2>
        <p class="wp-game-card-sub">${safeEscapeHtml(itemGameTitle)}</p>
        <p class="wp-game-card-desc">${safeEscapeHtml(itemSummary)}</p>
        <div class="wp-game-card-norms">${normsMarkup}</div>
        <div class="wp-card-footer">
          <button type="button" class="${ctaBtnClass}" data-launch-game="${safeEscapeHtml(itemId)}" aria-label="${safeEscapeHtml(ctaAria)}">${safeEscapeHtml(ctaLabel)}</button>
        </div>
      </div>
    </article>
  `;
}

export function renderPortalMarkup(options) {
  const opts = options && typeof options === 'object' ? options : {};
  const manifest = opts.manifest !== undefined ? opts.manifest : MANIFEST;
  const siteMeta = opts.siteMeta !== undefined ? opts.siteMeta : SITE_META;
  const activeFilter = opts.activeFilter !== undefined ? opts.activeFilter : PORTAL_FILTERS.ALL;
  const storageState = opts.storageState !== undefined ? opts.storageState : null;
  const isMuted = Boolean(opts.isMuted);
  const renderThumbnail =
    typeof opts.renderThumbnail === 'function' ? opts.renderThumbnail : renderThumbnailSvg;

  const list = Array.isArray(manifest) ? manifest : MANIFEST;
  const meta = siteMeta && typeof siteMeta === 'object' ? siteMeta : SITE_META;
  const normalizedFilter = normalizeFilter(activeFilter);
  const stats = computePortalStats(list, storageState);
  const visibleItems = filterManifestItems(list, normalizedFilter);
  const gamesMap = getSafeGamesMap(storageState);

  const passThreshold = Math.max(
    1,
    Math.min(100, Math.round(safeFiniteNumber(meta.passThreshold, 80))),
  );
  const creboDossier = safeText(meta.creboDossier, '23331');
  const creboP1 = safeText(meta.creboP1, '25829');
  const creboP2 = safeText(meta.creboP2, '25828');
  const shortTitle = safeText(meta.shortTitle, 'KD Timmeren 2022');
  const school = safeText(meta.school, 'MBO College Westpoort');
  const institution = safeText(meta.institution, 'ROC van Amsterdam');

  const cardsHtml = visibleItems
    .map((item) => {
      const progress = safeOwnProp(gamesMap, item.id);
      return renderGameCardHtml(item, progress, renderThumbnail);
    })
    .join('');

  const welcomeChip = stats.studentName
    ? `<span class="wp-hub-welcome">Welkom terug, ${safeEscapeHtml(stats.studentName)}</span>`
    : '';

  const muteLabel = isMuted ? 'Geluid uit' : 'Geluid aan';
  const muteAria = isMuted ? 'Geluid inschakelen' : 'Geluid dempen';
  const ringSvg = renderProgressRingSvg({
    percent: stats.percent,
    passed: stats.passed,
    total: stats.total,
    size: 68,
  });

  const isAll = normalizedFilter === PORTAL_FILTERS.ALL;
  const isB1 = normalizedFilter === PORTAL_FILTERS.B1;
  const isP2 = normalizedFilter === PORTAL_FILTERS.P2;
  const summaryText = getFilterSummaryText(visibleItems.length, stats.total, normalizedFilter);

  return `
    <div class="wp-app">
      <header class="wp-header" data-wp-role="header">
        <div class="wp-header-inner">
          <div class="wp-header-brand">
            ${renderWestpoortLogo({ variant: 'header', className: 'wp-logo-svg' })}
            <div class="wp-header-title-wrap">
              <div class="wp-header-code-row">
                <span class="wp-code-badge">Crebo ${safeEscapeHtml(creboDossier)}</span>
                <span class="wp-level-chip">P1 ${safeEscapeHtml(creboP1)} · P2 ${safeEscapeHtml(creboP2)}</span>
              </div>
              <p class="wp-header-title">${safeEscapeHtml(shortTitle)} — Interactieve Oefengames</p>
            </div>
          </div>
          <div class="wp-header-actions">
            <button type="button" class="wp-btn wp-btn-ghost wp-btn-sm" data-wp-role="mute-btn" aria-pressed="${isMuted ? 'true' : 'false'}" aria-label="${safeEscapeHtml(muteAria)}">${safeEscapeHtml(muteLabel)}</button>
          </div>
        </div>
      </header>

      <main class="wp-main">
        <div class="wp-hub" data-wp-role="portal-hub">
          <section class="wp-hub-hero" aria-label="Voortgangsoverzicht">
            <div class="wp-hub-hero-copy">
              <div class="wp-hub-kicker-row">
                <span class="wp-hub-kicker">${safeEscapeHtml(school)} · ${safeEscapeHtml(institution)}</span>
                ${welcomeChip}
              </div>
              <h1>KD Timmeren 2022 — Werkproces Oefengames</h1>
              <p>Oefen alle ${stats.total} werkprocessen uit het Basisdeel (B1-K1, Niv. 2 &amp; 3) en Profieldeel Allround (P2-K1, Niv. 3). Behaal minimaal ${passThreshold}% per werkproces voor een printbaar A4 PDF-certificaat.</p>
            </div>

            <div class="wp-hub-dashboard">
              <div class="wp-progress-ring-card">
                ${ringSvg}
                <div class="wp-progress-ring-meta">
                  <span class="wp-progress-ring-pct" data-wp-role="portal-percent">${stats.percent}%</span>
                  <span class="wp-progress-ring-sub">${stats.passed} / ${stats.total} behaald</span>
                </div>
              </div>
              <div class="wp-hub-stats">
                <div class="wp-hub-stat-box">
                  <span class="wp-hub-stat-num">${stats.passed} / ${stats.total}</span>
                  <span class="wp-hub-stat-label">Behaald (≥ ${passThreshold}%)</span>
                </div>
                <div class="wp-hub-stat-box">
                  <span class="wp-hub-stat-num">${stats.b1Passed}/${stats.b1Total} · ${stats.p2Passed}/${stats.p2Total}</span>
                  <span class="wp-hub-stat-label">B1 / P2</span>
                </div>
                <div class="wp-hub-stat-box">
                  <span class="wp-hub-stat-num">${stats.averageBestScore}%</span>
                  <span class="wp-hub-stat-label">Gem. hoogste score</span>
                </div>
              </div>
            </div>
          </section>

          <div class="wp-filter-row">
            <div class="wp-filter-bar" role="group" aria-label="Filter op kerntaak">
              <button type="button" class="wp-filter-tab${isAll ? ' is-active' : ''}" data-wp-role="filter-all" data-filter="ALL" aria-pressed="${isAll ? 'true' : 'false'}">Alle <span class="wp-filter-count">${stats.total}</span></button>
              <button type="button" class="wp-filter-tab${isB1 ? ' is-active' : ''}" data-wp-role="filter-b1" data-filter="B1-K1" aria-pressed="${isB1 ? 'true' : 'false'}">Basisdeel B1-K1 <span class="wp-filter-count">${stats.b1Total}</span></button>
              <button type="button" class="wp-filter-tab${isP2 ? ' is-active' : ''}" data-wp-role="filter-p2" data-filter="P2-K1" aria-pressed="${isP2 ? 'true' : 'false'}">Profieldeel P2-K1 <span class="wp-filter-count">${stats.p2Total}</span></button>
            </div>
            <p class="wp-filter-summary" data-wp-role="filter-summary" aria-live="polite">${safeEscapeHtml(summaryText)}</p>
          </div>

          <section class="wp-hub-grid" data-wp-role="game-grid" aria-label="Overzicht werkprocessen">
            ${cardsHtml}
          </section>
        </div>
      </main>

      <footer class="wp-footer wp-hide-embed">
        ${safeEscapeHtml(school)} · ${safeEscapeHtml(institution)} · Kwalificatiedossier Timmeren (Crebonr. ${safeEscapeHtml(creboDossier)} — P1 ${safeEscapeHtml(creboP1)} &amp; P2 ${safeEscapeHtml(creboP2)})
      </footer>
    </div>
  `;
}

export function mountPortal(options) {
  const opts = options && typeof options === 'object' ? options : {};
  const {
    rootEl,
    manifest = MANIFEST,
    siteMeta = SITE_META,
    getGameModule,
    mountGameShell,
    storage = null,
    audio = null,
    renderThumbnail = renderThumbnailSvg,
  } = opts;
  if (!rootEl) {
    throw new Error('mountPortal requires rootEl');
  }
  if (typeof getGameModule !== 'function') {
    throw new Error('mountPortal requires getGameModule function');
  }
  if (typeof mountGameShell !== 'function') {
    throw new Error('mountPortal requires mountGameShell function');
  }

  const list = (Array.isArray(manifest) ? manifest : MANIFEST).filter(isValidManifestItem);
  const storageKey = safeText(
    isNonArrayObject(siteMeta) ? safeReadProp(siteMeta, 'storageKey') : '',
    SITE_META.storageKey,
  );
  let store;
  let browserBackedOverride = false;
  if (!storage) {
    store = createStrictPortalStorage(undefined, storageKey);
  } else if (safeReadProp(storage, STRICT_PORTAL_STORAGE_TAG) === true) {
    store = storage;
  } else if (isBrowserLocalStorageBacked(storage, storageKey)) {
    store = createStrictPortalStorage(resolveBrowserLocalStorage(), storageKey);
    browserBackedOverride = true;
  } else {
    store = wrapCustomStorage(storage);
  }

  const initialState = store.read();
  const ownsAudio = !audio;
  let audioEngine;
  if (audio) {
    audioEngine = browserBackedOverride ? wrapAudioWithStrictStore(audio, store) : audio;
    if (
      browserBackedOverride &&
      typeof audioEngine.isMuted === 'function' &&
      audioEngine.isMuted() !== initialState.muted
    ) {
      audioEngine.setMuted(initialState.muted);
    }
  } else {
    audioEngine = createAudioEngine({
      initialMuted: initialState.muted === true,
      onMuteChange: (muted) => store.setMuted(muted),
    });
  }

  let activeFilter = PORTAL_FILTERS.ALL;
  let activeShell = null;
  let activeGameId = null;
  let hubCleanupFns = [];

  function detachHubListeners() {
    for (const fn of hubCleanupFns) {
      try {
        fn();
      } catch {
        // Ignore cleanup errors on detached nodes
      }
    }
    hubCleanupFns = [];
  }

  function teardownActiveShell() {
    if (activeShell) {
      try {
        activeShell.destroy();
      } catch {
        // Ignore shell teardown errors
      }
      activeShell = null;
    }
    activeGameId = null;
  }

  function safeScrollTop() {
    try {
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo(0, 0);
      }
    } catch {
      // Ignore scroll errors in headless/sandbox environments
    }
  }

  function updateGridInPlace() {
    const gridEl = rootEl.querySelector('[data-wp-role="game-grid"]');
    if (!gridEl) return;

    const storageState = store.read();
    const gamesMap = getSafeGamesMap(storageState);
    const visibleItems = filterManifestItems(list, activeFilter);

    gridEl.innerHTML = visibleItems
      .map((item) => {
        const progress = safeOwnProp(gamesMap, item.id);
        return renderGameCardHtml(item, progress, renderThumbnail);
      })
      .join('');

    const filterBtns = rootEl.querySelectorAll('.wp-filter-tab[data-filter]');
    filterBtns.forEach((btn) => {
      const btnFilter = normalizeFilter(btn.getAttribute('data-filter'));
      const isSelected = btnFilter === activeFilter;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });

    const summaryEl = rootEl.querySelector('[data-wp-role="filter-summary"]');
    if (summaryEl) {
      summaryEl.textContent = getFilterSummaryText(visibleItems.length, list.length, activeFilter);
    }
  }

  function setFilter(nextFilter) {
    activeFilter = normalizeFilter(nextFilter);
    if (!activeShell) {
      updateGridInPlace();
    }
    return activeFilter;
  }

  function launchGame(gameId) {
    const key = safeString(gameId, '').trim().toLowerCase();
    const item = list.find((entry) => entry && entry.id === key);
    if (!item) return false;

    detachHubListeners();
    teardownActiveShell();

    activeGameId = item.id;
    activeShell = mountGameShell({
      rootEl,
      manifestItem: item,
      gameModule: getGameModule(item.id),
      storage: store,
      audio: audioEngine,
      backAction: {
        label: '← Overzicht',
        roleAttr: 'back-to-hub',
        onClick: () => returnToHub(),
      },
    });
    safeScrollTop();
    return true;
  }

  function renderHub() {
    detachHubListeners();
    teardownActiveShell();

    if (typeof document !== 'undefined') {
      applyEmbedMode(document);
    }

    const storageState = store.read();
    rootEl.innerHTML = renderPortalMarkup({
      manifest: list,
      siteMeta,
      activeFilter,
      storageState,
      isMuted: audioEngine.isMuted(),
      renderThumbnail,
    });

    let unlockAttached = true;
    const detachUnlock = () => {
      if (!unlockAttached) return;
      unlockAttached = false;
      rootEl.removeEventListener('pointerdown', onUnlockAudio);
      rootEl.removeEventListener('keydown', onUnlockAudio);
    };
    const onUnlockAudio = (event) => {
      if (typeof audioEngine.isMuted === 'function' && audioEngine.isMuted()) return;
      const target = event && event.target;
      if (
        target &&
        typeof target.closest === 'function' &&
        target.closest('[data-wp-role="mute-btn"]')
      ) {
        return;
      }
      detachUnlock();
      audioEngine.unlock();
    };
    rootEl.addEventListener('pointerdown', onUnlockAudio, { passive: true });
    rootEl.addEventListener('keydown', onUnlockAudio);
    hubCleanupFns.push(detachUnlock);

    const muteBtn = rootEl.querySelector('[data-wp-role="mute-btn"]');
    if (muteBtn) {
      const onMuteClick = () => {
        const nextMuted = audioEngine.toggleMute();
        muteBtn.setAttribute('aria-pressed', nextMuted ? 'true' : 'false');
        muteBtn.setAttribute('aria-label', nextMuted ? 'Geluid inschakelen' : 'Geluid dempen');
        muteBtn.textContent = nextMuted ? 'Geluid uit' : 'Geluid aan';
      };
      muteBtn.addEventListener('click', onMuteClick);
      hubCleanupFns.push(() => muteBtn.removeEventListener('click', onMuteClick));
    }

    const filterBar = rootEl.querySelector('.wp-filter-bar');
    if (filterBar) {
      const onFilterClick = (event) => {
        const btn = event.target && event.target.closest ? event.target.closest('.wp-filter-tab[data-filter]') : null;
        if (!btn) return;
        const next = normalizeFilter(btn.getAttribute('data-filter'));
        if (next !== activeFilter) {
          audioEngine.playStep();
          activeFilter = next;
          updateGridInPlace();
        }
      };
      filterBar.addEventListener('click', onFilterClick);
      hubCleanupFns.push(() => filterBar.removeEventListener('click', onFilterClick));
    }

    const gridEl = rootEl.querySelector('[data-wp-role="game-grid"]');
    if (gridEl) {
      const onGridClick = (event) => {
        const card = event.target && event.target.closest ? event.target.closest('[data-wp-game-card]') : null;
        if (!card) return;
        const id = card.getAttribute('data-wp-game-card');
        if (!id) return;
        audioEngine.playStep();
        launchGame(id);
      };
      gridEl.addEventListener('click', onGridClick);
      hubCleanupFns.push(() => gridEl.removeEventListener('click', onGridClick));
    }
  }

  function returnToHub() {
    renderHub();
    safeScrollTop();
  }

  function refresh() {
    if (!activeShell) {
      renderHub();
    }
  }

  function destroy() {
    detachHubListeners();
    teardownActiveShell();
    if (ownsAudio && typeof audioEngine.dispose === 'function') {
      audioEngine.dispose();
    }
    rootEl.innerHTML = '';
  }

  function getState() {
    return {
      activeFilter,
      activeGameId,
      isGameActive: Boolean(activeShell),
      isMuted: audioEngine.isMuted(),
      stats: computePortalStats(list, store.read()),
    };
  }

  renderHub();

  return {
    getState,
    setFilter,
    launchGame,
    returnToHub,
    refresh,
    destroy,
  };
}
