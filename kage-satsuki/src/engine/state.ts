import {
  CHAR_IDS,
  FLAG_IDS,
  ROUTE_CHARS,
  type CharId,
  type Effect,
  type FlagId,
  type GameState,
  type RouteCharId,
} from './types';

export const RANGES = {
  affection: [0, 100],
  alignment: [-50, 50],
  aesthetic: [0, 10],
} as const;

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function createInitialState(): GameState {
  return {
    affection: Object.fromEntries(CHAR_IDS.map((c) => [c, 0])) as Record<CharId, number>,
    alignment: 0,
    aesthetic: 0,
    battles: {},
    flags: Object.fromEntries(FLAG_IDS.map((f) => [f, false])) as Record<FlagId, boolean>,
    choices: {},
  };
}

/** 모든 수치를 범위 안으로 맞춘다 (불러오기·디버그 수정 후에도 호출) */
export function clampState(s: GameState): GameState {
  for (const c of CHAR_IDS) {
    s.affection[c] = clamp(Number(s.affection[c]) || 0, ...RANGES.affection);
  }
  s.alignment = clamp(Number(s.alignment) || 0, ...RANGES.alignment);
  s.aesthetic = clamp(Number(s.aesthetic) || 0, ...RANGES.aesthetic);
  return s;
}

/** 저장 파일이 예전 형식이어도 빠진 값을 채워서 돌려준다 */
export function normalizeState(raw: Partial<GameState> | undefined): GameState {
  const base = createInitialState();
  if (!raw) return base;
  const s: GameState = {
    ...base,
    ...raw,
    affection: { ...base.affection, ...(raw.affection ?? {}) },
    flags: { ...base.flags, ...(raw.flags ?? {}) },
    battles: { ...(raw.battles ?? {}) },
    choices: { ...(raw.choices ?? {}) },
  };
  return clampState(s);
}

export function cloneState(s: GameState): GameState {
  return JSON.parse(JSON.stringify(s));
}

export function applyEffect(s: GameState, e: Effect | undefined): GameState {
  if (!e) return s;
  if (e.affection) {
    for (const [c, d] of Object.entries(e.affection)) {
      if (c in s.affection) s.affection[c as CharId] += d ?? 0;
    }
  }
  if (e.alignment) s.alignment += e.alignment;
  if (e.aesthetic) s.aesthetic += e.aesthetic;
  if (e.flag) {
    for (const [f, v] of Object.entries(e.flag)) s.flags[f as FlagId] = !!v;
  }
  if (e.choice) Object.assign(s.choices, e.choice);
  if (e.set) {
    if (e.set.route2) s.route2 = e.set.route2;
    if (e.set.affiliation) s.affiliation = e.set.affiliation;
    if (e.set.clanFate) s.clanFate = e.set.clanFate;
  }
  return clampState(s);
}

/**
 * 호감도 1위 루트 인물. 동점이면 choices.eve_pick 이 동점자 중에 있으면 그 인물,
 * 아니면 ROUTE_CHARS 순서상 앞 인물.
 */
export function topRouteChar(s: GameState): RouteCharId {
  const max = Math.max(...ROUTE_CHARS.map((c) => s.affection[c]));
  const tied = ROUTE_CHARS.filter((c) => s.affection[c] === max);
  const pick = s.choices.eve_pick as RouteCharId | undefined;
  if (pick && tied.includes(pick)) return pick;
  return tied[0];
}

/**
 * 조건식에서 읽는 값. 상태 필드 외에 계산값도 제공한다.
 * - topChar: 호감도 1위 루트 인물 id
 * - topAffection: 그 인물의 호감도
 * - ifCount: 켜진 IF 플래그 수
 */
export function resolveVar(s: GameState, path: string[]): unknown {
  switch (path.join('.')) {
    case 'topChar':
      return topRouteChar(s);
    case 'topAffection':
      return s.affection[topRouteChar(s)];
    case 'ifCount':
      return FLAG_IDS.filter((f) => s.flags[f]).length;
  }
  let cur: unknown = s;
  for (const key of path) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[key];
  }
  return cur;
}
