import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const IS_DEV_MODE = import.meta.env.VITE_DEV_MODE === 'true';

const QUEUE_STORAGE_KEY = 'birthday_supabase_retry_queue_v1';
const BASE_BACKOFF_MS = 2000;
const MAX_BACKOFF_MS = 60000;

const hasValidConfig =
  Boolean(SUPABASE_URL) &&
  Boolean(SUPABASE_ANON_KEY) &&
  !SUPABASE_URL.includes('your-project-id') &&
  !SUPABASE_ANON_KEY.includes('your-anon-publishable-key');

export const supabase = hasValidConfig
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

let memoryQueue = loadQueueFromStorage();
let flushTimerId = null;
let isFlushing = false;
let initializedListeners = false;
const inFlightIds = new Set();

function loadQueueFromStorage() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(QUEUE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistQueueToStorage(queue) {
  if (typeof window === 'undefined') return;
  try {
    if (queue.length === 0) {
      window.localStorage.removeItem(QUEUE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
    }
  } catch {
    // Storage full or unavailable; in-memory queue still protects current session.
  }
}

function createQueueId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function enqueueItem(type, payload) {
  const item = {
    id: createQueueId(),
    type,
    payload,
    attempts: 0,
    nextRetryAt: Date.now(),
  };
  memoryQueue = [...memoryQueue, item];
  persistQueueToStorage(memoryQueue);
  return item;
}

function removeQueueItem(id) {
  memoryQueue = memoryQueue.filter((item) => item.id !== id);
  persistQueueToStorage(memoryQueue);
}

function scheduleNextFlush(delayMs = BASE_BACKOFF_MS) {
  if (typeof window === 'undefined' || memoryQueue.length === 0) return;
  if (flushTimerId !== null) {
    window.clearTimeout(flushTimerId);
  }
  flushTimerId = window.setTimeout(() => {
    flushTimerId = null;
    void flushRetryQueue();
  }, delayMs);
}

async function sendItemToSupabase(item) {
  if (IS_DEV_MODE) {
    console.info('[DEV MODE] Skipping Supabase write:', item.type, item.payload);
    return { ok: true };
  }

  if (!supabase) {
    return { ok: false, error: new Error('Supabase client is not configured') };
  }

  if (inFlightIds.has(item.id)) {
    return { ok: false, inFlight: true };
  }

  inFlightIds.add(item.id);
  try {
    if (item.type === 'entrance') {
      // Do NOT chain .select(): anon role only has INSERT permission.
      const { error } = await supabase
        .from('entrance_attempts')
        .insert({ no_count: item.payload.no_count });
      if (error) return { ok: false, error };
      return { ok: true };
    }

    if (item.type === 'wish') {
      const { error } = await supabase
        .from('wishes')
        .insert({ wish_text: item.payload.wish_text });
      if (error) return { ok: false, error };
      return { ok: true };
    }

    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  } finally {
    inFlightIds.delete(item.id);
  }
}

export async function flushRetryQueue() {
  if (isFlushing || memoryQueue.length === 0) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    scheduleNextFlush(BASE_BACKOFF_MS * 2);
    return;
  }

  isFlushing = true;
  try {
    const snapshot = [...memoryQueue];
    let earliestPendingDelay = null;

    for (const item of snapshot) {
      if (inFlightIds.has(item.id)) {
        earliestPendingDelay =
          earliestPendingDelay === null ? BASE_BACKOFF_MS : Math.min(earliestPendingDelay, BASE_BACKOFF_MS);
        continue;
      }

      if (item.nextRetryAt > Date.now()) {
        const waitMs = item.nextRetryAt - Date.now();
        earliestPendingDelay =
          earliestPendingDelay === null ? waitMs : Math.min(earliestPendingDelay, waitMs);
        continue;
      }

      const result = await sendItemToSupabase(item);
      if (result.ok) {
        removeQueueItem(item.id);
      } else if (!result.inFlight) {
        const nextAttempts = item.attempts + 1;
        const backoff = Math.min(MAX_BACKOFF_MS, BASE_BACKOFF_MS * 2 ** (nextAttempts - 1));
        memoryQueue = memoryQueue.map((entry) =>
          entry.id === item.id
            ? { ...entry, attempts: nextAttempts, nextRetryAt: Date.now() + backoff }
            : entry
        );
        persistQueueToStorage(memoryQueue);
        earliestPendingDelay =
          earliestPendingDelay === null ? backoff : Math.min(earliestPendingDelay, backoff);
      }
    }

    if (memoryQueue.length > 0) {
      scheduleNextFlush(earliestPendingDelay ?? BASE_BACKOFF_MS);
    }
  } finally {
    isFlushing = false;
  }
}

export function initApiRetryListeners() {
  if (typeof window === 'undefined' || initializedListeners) return;
  initializedListeners = true;

  window.addEventListener('online', () => {
    memoryQueue = memoryQueue.map((item) => ({ ...item, nextRetryAt: Date.now() }));
    persistQueueToStorage(memoryQueue);
    void flushRetryQueue();
  });

  if (memoryQueue.length > 0) {
    void flushRetryQueue();
  }
}

/**
 * Save entrance gate completion (`no_count`).
 * Never throws or blocks UI; falls back to persistent retry queue on failure.
 */
export async function saveEntrance(noCount) {
  initApiRetryListeners();
  const safeCount = Math.max(0, Math.min(1000, Math.round(Number(noCount) || 0)));

  if (IS_DEV_MODE) {
    console.info('[DEV MODE] saveEntrance ->', { no_count: safeCount, is_test: true });
    return { ok: true, devMode: true };
  }

  const queued = enqueueItem('entrance', { no_count: safeCount });
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    scheduleNextFlush(BASE_BACKOFF_MS);
    return { ok: false, queued: true };
  }

  const result = await sendItemToSupabase(queued);

  if (result.ok) {
    removeQueueItem(queued.id);
    return { ok: true };
  }

  scheduleNextFlush(BASE_BACKOFF_MS);
  return { ok: false, queued: true };
}

/**
 * Save a birthday wish (1..140 chars after trimming).
 * Never throws or blocks UI; falls back to persistent retry queue on failure.
 */
export async function saveWish(text) {
  initApiRetryListeners();
  const trimmed = String(text ?? '').trim().slice(0, 140);
  if (!trimmed) {
    return { ok: false, ignored: true };
  }

  if (IS_DEV_MODE) {
    console.info('[DEV MODE] saveWish ->', { wish_text: trimmed, is_test: true });
    return { ok: true, devMode: true };
  }

  const queued = enqueueItem('wish', { wish_text: trimmed });
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    scheduleNextFlush(BASE_BACKOFF_MS);
    return { ok: false, queued: true };
  }

  const result = await sendItemToSupabase(queued);

  if (result.ok) {
    removeQueueItem(queued.id);
    return { ok: true };
  }

  scheduleNextFlush(BASE_BACKOFF_MS);
  return { ok: false, queued: true };
}

export function getPendingQueueLength() {
  return memoryQueue.length;
}
