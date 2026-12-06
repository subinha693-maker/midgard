// localStorage 저장/불러오기 (슬롯 3개)

import { normalizeState } from './state';
import type { GameState, LogEntry, Position } from './types';

export const SLOT_COUNT = 3;
const KEY_PREFIX = 'kage-satsuki/save/';
const SAVE_VERSION = 1;

export interface SaveData {
  version: number;
  savedAt: number;
  sceneTitle: string;
  chapter: number;
  state: GameState;
  pos: Position;
  log: LogEntry[];
}

/** 테스트에서 바꿔 끼울 수 있게 저장소를 주입받는다 */
export interface KV {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

const defaultStore = (): KV => globalThis.localStorage;

const LOG_KEEP = 200;

export function saveSlot(slot: number, data: Omit<SaveData, 'version' | 'savedAt'>, store: KV = defaultStore()) {
  const full: SaveData = { ...data, log: data.log.slice(-LOG_KEEP), version: SAVE_VERSION, savedAt: Date.now() };
  store.setItem(KEY_PREFIX + slot, JSON.stringify(full));
}

export function loadSlot(slot: number, store: KV = defaultStore()): SaveData | null {
  const raw = store.getItem(KEY_PREFIX + slot);
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as SaveData;
    return { ...d, state: normalizeState(d.state), log: d.log ?? [] };
  } catch {
    return null;
  }
}

export function deleteSlot(slot: number, store: KV = defaultStore()) {
  store.removeItem(KEY_PREFIX + slot);
}

export function listSlots(store: KV = defaultStore()): (SaveData | null)[] {
  return Array.from({ length: SLOT_COUNT }, (_, i) => loadSlot(i, store));
}

// ───────── 엔딩 갤러리 (세이브 슬롯과 따로, 한 번 본 엔딩은 계속 남는다) ─────────

const ENDINGS_KEY = 'kage-satsuki/endings';

export function seenEndings(store: KV = defaultStore()): string[] {
  try {
    const v = JSON.parse(store.getItem(ENDINGS_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function recordEnding(id: string, store: KV = defaultStore()) {
  const seen = seenEndings(store);
  if (!seen.includes(id)) store.setItem(ENDINGS_KEY, JSON.stringify([...seen, id]));
}
