// 턴제 전투 계산. 화면과 분리된 순수 로직 (난수는 주입받아 테스트에서 고정 가능).
// 피해·체력·주력은 육성 스탯에서 계산한다. 스탯이 모두 0 이면 예전 고정 수치와 같다.

import { evalCondition } from './condition';
import { STAT_IDS, type BattleResult, type CharId, type Effect, type GameState, type Stats } from './types';

export type StealthResistance = 'none' | 'half' | 'immune' | 'until_touch';

export interface EnemyMove {
  name: string;
  power: number;
  /** 고를 확률 가중치 (기본 1) */
  weight?: number;
  /** 맞으면 '접촉' 처리 (until_touch 적: 이후 은기척골 무효) */
  touch?: boolean;
  text?: string;
}

export interface EnemyDef {
  name: string;
  /** 초상화를 찾을 인물 이름 (characters.ts) */
  portrait?: string;
  /** 생존전 상대처럼 쓰러뜨릴 수 없으면 생략 */
  hp?: number;
  parts: string[];
  /** 약점이 될 수 있는 부위 (없으면 parts 전부) */
  weakParts?: string[];
  /** 약점이 바뀌는 간격(턴). 0 이면 고정 */
  shiftEvery?: number;
  moves: EnemyMove[];
  stealthResistance: StealthResistance;
  /** 약점이 아닌 곳을 베면 받아치는 확률 (0~1) */
  counterChance?: number;
  counterPower?: number;
  /** 약점이 아닌 곳을 벴을 때 피해 배율 (기본 1, 몸을 바꾸는 적은 낮게) */
  offWeakMult?: number;
  /** 영역전개: every 턴마다 피할 수 없는 공격. 간이영역으로만 막는다 */
  domain?: { name: string; every: number; power: number };
  lines?: {
    /** 은기척골이 안 통할 때 (immune / 접촉 후) */
    stealthFail?: string;
    /** 접촉했을 때 */
    touch?: string;
    counter?: string;
    defeated?: string;
  };
}

export interface ExtraAction {
  label: string;
  /** 보이는 조건 (조건식) */
  if?: string;
  /** 'last' = 생존전 마지막 턴, 숫자 = 그 턴, 생략 = 언제나 */
  onTurn?: 'last' | number;
  text?: string;
  effect?: Effect;
  /** 이 결과로 끝났을 때만 effect 적용 (예: ['survive']) */
  applyOn?: BattleResult[];
  /** 적에게 주는 피해 (연출용, 기본 0) */
  damage?: number;
}

/** 지원 요청을 할 수 있는 동료 (호감도 40 이상일 때. 호감도가 없는 인물은 always) */
export interface AllyDef {
  id: string;
  name: string;
  text: string;
  /** 호감도와 상관없이 지원 가능 (언니·쵸소처럼 호감도가 없는 동료) */
  always?: boolean;
}

export type VowId = 'no_stealth' | 'no_defend';

export interface BattleDef {
  id: string;
  title: string;
  enemy: EnemyDef;
  mode: 'defeat' | 'survive';
  /** 생존전: 버텨야 하는 턴 수 */
  turns?: number;
  /** 질 수 없는 전투 (튜토리얼): 체력이 1 아래로 안 내려감 */
  cannotLose?: boolean;
  /** 시작할 때 보여 줄 문장 */
  intro?: string[];
  extraActions?: ExtraAction[];
  /** 사츠키 기본 체력 (기본 100, 체력 스탯만큼 더해진다) */
  playerHp?: number;
  /** 이 전투에서 쓸 수 없는 행동 (예: 칼만 쓰는 대련은 ['stealth']) */
  disabledActions?: Action['type'][];
  /** 함께 싸우는 동료 */
  allies?: AllyDef[];
  /** 추천 속박 (전투 전 선택 화면에 표시) */
  recommendVow?: VowId;
  /** 속박 선택을 건너뛴다 (튜토리얼 등) */
  noVow?: boolean;
  /** 조건식이 참이면 은기척골이 안 통하는 상대에게도 첫 공격 1회만 기습 판정 */
  firstStrikeIf?: string;
}

/** 수치 (조정은 여기서) */
export const TUNING = {
  slash: 14,
  slashVar: 3,
  weakMult: 2,
  stealthMult: { none: 2, half: 1.5, immune: 1, until_touch: 2 } as Record<StealthResistance, number>,
  gauge: { hit: 10, weak: 25, stealth: 40, defend: 10, anatomy: 10, blackFlash: 35, support: 20, max: 100 },
  stealthCooldown: 6,
  art: { weak: 60, miss: 20 },
  defendTaken: 0.4,
  enemyVar: 0.2,
  shiftEvery: 3,
  ce: { base: 40, regen: 5, zoneRegen: 10, stealth: 12, powerSlash: 15, simpleDomain: 20, blackFlashGain: 15 },
  powerSlashMult: 1.5,
  blackFlash: { mult: 2.5, window: 0.1, zoneWindow: 0.1, zoneTurns: 3 },
  supportDamage: 25,
  simpleDomainTaken: 0.5,
  vow: { strengthMult: 1.5, windowBonus: 0.06 },
  revealBonus: 0.5,
  revealCounterChance: 0.5,
};

/** 스탯으로 열리는 전투 기술 */
export const UNLOCKS = {
  powerSlash: { stat: 'energy', at: 150, label: '주력 강화 베기' },
  reveal: { stat: 'technique', at: 200, label: '술식 공개' },
  simpleDomain: { stat: 'barrier', at: 150, label: '간이영역' },
  katana: { stat: 'strength', at: 300, label: '가문 카타나의 절단' },
  endure: { stat: 'stamina', at: 250, label: '생존전 버티기' },
} as const;

export const VOWS: { id: VowId; label: string; desc: string }[] = [
  { id: 'no_stealth', label: '은기척골 봉인', desc: '은기척골을 쓰지 않는 대신 베기 피해 1.5배' },
  { id: 'no_defend', label: '방어 금지', desc: '방어하지 않는 대신 흑섬 타이밍 창이 넓어진다' },
];

/** 스탯에서 나오는 전투 수치 */
export function derived(st: Stats) {
  const r = (v: number) => v / 999;
  return {
    slash: TUNING.slash + st.strength / 40,
    hpBonus: Math.floor(st.stamina / 8),
    defendTaken: TUNING.defendTaken - r(st.stamina) * 0.15,
    ceMax: Math.floor(TUNING.ce.base + st.energy / 10),
    stealthBonus: r(st.technique) * 0.5,
    stealthCd: Math.max(4, TUNING.stealthCooldown - Math.floor(st.technique / 300)),
    bfMult: TUNING.blackFlash.mult + r(st.energy) * 0.5,
    bfWindow: TUNING.blackFlash.window + r(st.technique) * 0.05,
  };
}

export const unlocked = (st: Stats, k: keyof typeof UNLOCKS) => st[UNLOCKS[k].stat] >= UNLOCKS[k].at;

export type Action =
  | { type: 'slash'; part: string; /** 흑섬 타이밍 바를 누른 위치 0~1 (생략하면 흑섬 시도 없음) */ timing?: number; power?: boolean }
  | { type: 'stealth' }
  | { type: 'anatomy' }
  | { type: 'defend' }
  | { type: 'art'; part: string }
  | { type: 'extra'; index: number }
  | { type: 'reveal' }
  | { type: 'simple_domain' }
  | { type: 'support'; ally: string };

export interface BattleState {
  def: BattleDef;
  stats: Stats;
  vow?: VowId;
  turn: number; // 1부터
  playerHp: number;
  playerMax: number;
  enemyHp: number; // 생존전은 Infinity
  enemyMax: number;
  gauge: number;
  ce: number;
  ceMax: number;
  stealth: boolean;
  stealthCd: number; // 0 이면 사용 가능
  weakPart: string;
  weakKnown: boolean;
  touched: boolean;
  defending: boolean;
  simpleDomain: boolean;
  /** 흑섬 뒤 '존' 남은 턴 */
  zone: number;
  /** 이번 턴 흑섬 타이밍 바의 중심 (0~1) */
  bfCenter: number;
  blackFlashes: number;
  revealed: boolean;
  revealCounter: boolean;
  supportUsed: boolean;
  /** firstStrikeIf 로 첫 기습을 이미 썼는지 */
  firstStrikeUsed: boolean;
  artSuccess: number;
  log: string[];
  result?: BattleResult;
  pendingEffects: { effect: Effect; applyOn?: BattleResult[] }[];
  usedExtra: number[];
}

export type Rng = () => number;

const pick = <T,>(arr: T[], rng: Rng) => arr[Math.floor(rng() * arr.length) % arr.length];
const zeroStats = () => Object.fromEntries(STAT_IDS.map((k) => [k, 0])) as Stats;

export function createBattle(def: BattleDef, rng: Rng = Math.random, gs?: GameState, vow?: VowId): BattleState {
  const e = def.enemy;
  const stats = { ...(gs?.stats ?? zeroStats()) };
  const d = derived(stats);
  const max = (def.playerHp ?? 100) + d.hpBonus;
  const b: BattleState = {
    def,
    stats,
    vow,
    turn: 1,
    playerHp: max,
    playerMax: max,
    enemyHp: e.hp ?? Infinity,
    enemyMax: e.hp ?? Infinity,
    gauge: 0,
    ce: d.ceMax,
    ceMax: d.ceMax,
    stealth: false,
    stealthCd: 0,
    weakPart: pick(e.weakParts ?? e.parts, rng),
    weakKnown: false,
    touched: false,
    defending: false,
    simpleDomain: false,
    zone: 0,
    bfCenter: 0.5,
    blackFlashes: 0,
    revealed: false,
    revealCounter: false,
    supportUsed: false,
    firstStrikeUsed: false,
    artSuccess: 0,
    log: [...(def.intro ?? [])],
    pendingEffects: [],
    usedExtra: [],
  };
  if (vow) b.log.push(`속박 — ${VOWS.find((v) => v.id === vow)?.label}.`);
  b.bfCenter = 0.25 + rng() * 0.5;
  return b;
}

export interface ActionInfo {
  action: Action['type'];
  label: string;
  enabled: boolean;
  note?: string;
  index?: number;
  ally?: string;
}

const vowBlocks = (b: BattleState): Action['type'][] =>
  b.vow === 'no_stealth' ? ['stealth'] : b.vow === 'no_defend' ? ['defend'] : [];

/** 지금 쓸 수 있는 행동 목록 (UI 버튼용) */
export function availableActions(b: BattleState, gs: GameState): ActionInfo[] {
  if (b.result) return [];
  const C = TUNING.ce;
  const list: ActionInfo[] = [
    { action: 'slash', label: '베기', enabled: true },
    {
      action: 'stealth',
      label: '은기척골',
      enabled: !b.stealth && b.stealthCd === 0 && b.ce >= C.stealth,
      note: b.stealth ? '발동 중' : b.stealthCd > 0 ? `${b.stealthCd}턴 뒤` : b.ce < C.stealth ? '주력 부족' : `주력 ${C.stealth}`,
    },
    { action: 'anatomy', label: '해부도 보기', enabled: !b.weakKnown, note: b.weakKnown ? '파악함' : undefined },
    { action: 'defend', label: '방어', enabled: true },
    {
      action: 'art',
      label: '예술적 일격',
      enabled: b.gauge >= TUNING.gauge.max,
      note: b.gauge >= TUNING.gauge.max ? undefined : `${Math.floor(b.gauge)}%`,
    },
  ];
  if (unlocked(b.stats, 'reveal')) {
    list.push({ action: 'reveal', label: '술식 공개', enabled: !b.revealed, note: b.revealed ? '공개함' : '전투당 1회' });
  }
  if (unlocked(b.stats, 'simpleDomain')) {
    list.push({
      action: 'simple_domain',
      label: '간이영역',
      enabled: b.ce >= C.simpleDomain,
      note: b.ce >= C.simpleDomain ? `주력 ${C.simpleDomain}` : '주력 부족',
    });
  }
  for (const a of supportAllies(b, gs)) {
    list.push({ action: 'support', label: `지원 요청 · ${a.name}`, enabled: !b.supportUsed, note: b.supportUsed ? '사용함' : '전투당 1회', ally: a.id });
  }
  const off = [...(b.def.disabledActions ?? []), ...vowBlocks(b)];
  for (const a of list) {
    if (off.includes(a.action)) {
      a.enabled = false;
      a.note = b.vow && vowBlocks(b).includes(a.action) ? '속박' : '쓰지 않기로 함';
    }
  }
  (b.def.extraActions ?? []).forEach((x, index) => {
    if (b.usedExtra.includes(index)) return;
    if (x.onTurn === 'last' && b.turn !== b.def.turns) return;
    if (typeof x.onTurn === 'number' && b.turn !== x.onTurn) return;
    if (!evalCondition(x.if, gs)) return;
    list.push({ action: 'extra', label: x.label, enabled: true, index });
  });
  return list;
}

/** 지원 요청이 가능한 동료 (호감도 40 이상) */
export function supportAllies(b: BattleState, gs: GameState): AllyDef[] {
  return (b.def.allies ?? []).filter((a) => a.always || (gs.affection[a.id as CharId] ?? 0) >= 40);
}

/** 주력 강화 베기를 쓸 수 있는지 */
export const canPowerSlash = (b: BattleState) => unlocked(b.stats, 'powerSlash') && b.ce >= TUNING.ce.powerSlash;

/** 지금 흑섬 타이밍 창 (중심 ± 반폭) */
export function blackFlashWindow(b: BattleState): { center: number; width: number } {
  let width = derived(b.stats).bfWindow;
  if (b.zone > 0) width += TUNING.blackFlash.zoneWindow;
  if (b.vow === 'no_defend') width += TUNING.vow.windowBonus;
  return { center: b.bfCenter, width };
}

/** firstStrikeIf: 조건이 맞으면 첫 공격 한 번만 기습 (immune 상대여도) */
function firstStrike(b: BattleState, gs: GameState): boolean {
  if (!b.def.firstStrikeIf || b.firstStrikeUsed) return false;
  b.firstStrikeUsed = true;
  return evalCondition(b.def.firstStrikeIf, gs);
}

function stealthWorks(b: BattleState): boolean {
  const r = b.def.enemy.stealthResistance;
  if (r === 'immune') return false;
  if (r === 'until_touch' && b.touched) return false;
  return true;
}

function stealthMult(b: BattleState): number {
  const base = TUNING.stealthMult[b.def.enemy.stealthResistance];
  if (base <= 1) return base;
  return base + derived(b.stats).stealthBonus + (b.revealed ? TUNING.revealBonus : 0);
}

function vary(base: number, spread: number, rng: Rng) {
  return Math.max(1, Math.round(base + (rng() * 2 - 1) * spread));
}

function addGauge(b: BattleState, n: number) {
  b.gauge = Math.min(TUNING.gauge.max, b.gauge + n);
}

function hitEnemy(b: BattleState, dmg: number) {
  if (b.enemyHp === Infinity) return;
  b.enemyHp = Math.max(0, b.enemyHp - dmg);
}

/** 플레이어 행동 하나 → 적 행동 → 턴 넘김. 로그는 b.log 에 쌓인다. */
export function act(b: BattleState, a: Action, gs: GameState, rng: Rng = Math.random): BattleState {
  if (b.result) return b;
  if (b.def.disabledActions?.includes(a.type) || vowBlocks(b).includes(a.type)) return b;
  const e = b.def.enemy;
  const r = e.stealthResistance;
  const C = TUNING.ce;
  const d = derived(b.stats);
  const L = (s: string) => b.log.push(s);
  b.defending = false;
  b.simpleDomain = false;

  switch (a.type) {
    case 'slash': {
      const power = !!a.power && canPowerSlash(b);
      if (power) b.ce -= C.powerSlash;
      const weak = a.part === b.weakPart;
      const katana = unlocked(b.stats, 'katana');
      let dmg = vary(d.slash, TUNING.slashVar, rng);
      let gauge = TUNING.gauge.hit;
      let msg = `사츠키의 ${power ? '주력 강화 ' : ''}베기 — ${a.part}.`;
      if (power) dmg *= TUNING.powerSlashMult;
      if (b.vow === 'no_stealth') dmg *= TUNING.vow.strengthMult;
      if (weak) {
        dmg *= TUNING.weakMult;
        gauge = TUNING.gauge.weak;
        msg += ' 약점을 정확히 갈랐다.';
        b.weakKnown = true;
      } else if (e.offWeakMult && !katana) {
        dmg *= e.offWeakMult;
        msg += ' 몸이 흘러내리듯 비켜 간다.';
      } else if (e.offWeakMult && katana) {
        msg += ' 가문의 칼날이 형태째 갈랐다.';
      }
      const first = firstStrike(b, gs);
      if (first) {
        dmg *= TUNING.stealthMult.none;
        gauge += TUNING.gauge.stealth;
        L('단 한 번, 선이 먼저 닿았다.');
      }
      const wasStealth = b.stealth;
      if (b.stealth && !first) {
        dmg *= stealthMult(b);
        gauge += r === 'half' ? TUNING.gauge.stealth / 2 : TUNING.gauge.stealth;
        msg = `기습! ${msg}${r === 'half' ? ' (감각으로 반쯤 읽혔다)' : ''}`;
        b.stealth = false; // 공격하는 순간 해제
      }
      // 흑섬: 타이밍 바의 창 안에서 눌렀을 때
      if (a.timing !== undefined) {
        const w = blackFlashWindow(b);
        if (Math.abs(a.timing - w.center) <= w.width / 2) {
          dmg *= d.bfMult;
          gauge += TUNING.gauge.blackFlash;
          b.blackFlashes++;
          b.zone = TUNING.blackFlash.zoneTurns;
          b.ce = Math.min(b.ceMax, b.ce + C.blackFlashGain);
          msg = `흑섬! ${msg} 주력이 검게 번뜩였다.`;
        }
      }
      dmg = Math.round(dmg);
      hitEnemy(b, dmg);
      addGauge(b, gauge);
      L(b.enemyHp === Infinity ? `${msg} 하지만 상처가 남지 않는다.` : `${msg} ${dmg} 피해.`);
      // 술식 공개 뒤 첫 기습은 상대가 예상하고 받아친다
      if (wasStealth && b.revealCounter && b.enemyHp > 0) {
        b.revealCounter = false;
        if (rng() < TUNING.revealCounterChance) {
          const c = vary(e.counterPower ?? 12, 3, rng);
          takeDamage(b, c);
          L(`${e.name}이(가) 기습을 예상하고 있었다. ${c} 피해.`);
        }
      }
      // 받아치기: 약점이 아닌 곳을 정면에서 베었을 때
      const counter = (e.counterChance ?? 0) * (katana ? 0.5 : 1);
      if (!weak && counter && rng() < counter && b.enemyHp > 0) {
        const c = vary(e.counterPower ?? 12, 3, rng);
        takeDamage(b, c);
        L(e.lines?.counter ?? `${e.name}이(가) 받아쳤다. ${c} 피해.`);
      }
      break;
    }
    case 'stealth': {
      if (b.ce < C.stealth || b.stealthCd > 0 || b.stealth) return b;
      b.ce -= C.stealth;
      b.stealthCd = d.stealthCd + 1; // 턴 끝에서 1 줄어 쿨다운만큼 대기
      if (stealthWorks(b)) {
        b.stealth = true;
        L(r === 'half' ? '은기척골. 기척을 지웠다… 상대가 감각으로 무언가를 쫓는다.' : '은기척골. 사츠키의 기척이 사라졌다.');
      } else {
        L('은기척골 — 통하지 않는다.');
        if (e.lines?.stealthFail) L(`${e.name}: "${e.lines.stealthFail}"`);
      }
      break;
    }
    case 'anatomy':
      b.weakKnown = true;
      addGauge(b, TUNING.gauge.anatomy);
      L(`해부도를 펼친다. ${e.name}의 약점은 「${b.weakPart}」.`);
      break;
    case 'defend':
      b.defending = true;
      addGauge(b, TUNING.gauge.defend);
      L('칼을 세워 방어 자세를 잡는다.');
      break;
    case 'art': {
      if (b.gauge < TUNING.gauge.max) return b;
      b.gauge = 0;
      const first = firstStrike(b, gs);
      if (first) L('단 한 번, 선이 먼저 닿았다.');
      const surprise = b.stealth || first;
      b.stealth = false;
      if (a.part === b.weakPart) {
        let dmg = TUNING.art.weak * (first ? TUNING.stealthMult.none : surprise ? stealthMult(b) : 1);
        dmg = Math.round(dmg);
        hitEnemy(b, dmg);
        b.artSuccess++;
        L(`예술적 일격 — 「${a.part}」. 선이 남았다.${b.enemyHp === Infinity ? '' : ` ${dmg} 피해.`}`);
      } else {
        hitEnemy(b, TUNING.art.miss);
        L(`예술적 일격 — 「${a.part}」. …선이 어긋났다.${b.enemyHp === Infinity ? '' : ` ${TUNING.art.miss} 피해.`}`);
      }
      break;
    }
    case 'reveal': {
      if (b.revealed || !unlocked(b.stats, 'reveal')) return b;
      b.revealed = true;
      b.revealCounter = true;
      L('술식 공개. "내 술식은 기척을 지우는 것. 보이지 않는 선이 너를 벤다." — 기습 위력이 오른다.');
      break;
    }
    case 'simple_domain': {
      if (!unlocked(b.stats, 'simpleDomain') || b.ce < C.simpleDomain) return b;
      b.ce -= C.simpleDomain;
      b.simpleDomain = true;
      L('간이영역. 발밑에 작은 원을 펼쳤다.');
      break;
    }
    case 'support': {
      const ally = supportAllies(b, gs).find((x) => x.id === a.ally);
      if (!ally || b.supportUsed) return b;
      b.supportUsed = true;
      hitEnemy(b, TUNING.supportDamage);
      addGauge(b, TUNING.gauge.support);
      L(`${ally.text}${b.enemyHp === Infinity ? '' : ` ${TUNING.supportDamage} 피해.`}`);
      break;
    }
    case 'extra': {
      const x = b.def.extraActions?.[a.index];
      if (!x || b.usedExtra.includes(a.index) || !evalCondition(x.if, gs)) return b;
      b.usedExtra.push(a.index);
      if (x.text) L(x.text);
      if (x.damage) hitEnemy(b, x.damage);
      if (x.effect) b.pendingEffects.push({ effect: x.effect, applyOn: x.applyOn });
      break;
    }
  }

  // 적 격파
  if (b.enemyHp <= 0) {
    if (e.lines?.defeated) L(e.lines.defeated);
    return finish(b, b.artSuccess > 0 ? 'perfect' : 'win');
  }

  enemyTurn(b, rng);
  if (b.playerHp <= 0) {
    return finish(b, b.def.mode === 'survive' ? 'faint' : 'lose');
  }

  // 턴 넘김
  if (b.def.mode === 'survive' && b.turn >= (b.def.turns ?? 6)) {
    L('버텼다.');
    return finish(b, 'survive');
  }
  b.turn++;
  if (b.stealthCd > 0) b.stealthCd--;
  b.ce = Math.min(b.ceMax, b.ce + (b.zone > 0 ? C.zoneRegen : C.regen));
  if (b.zone > 0) b.zone--;
  b.bfCenter = 0.25 + rng() * 0.5;
  const shift = e.shiftEvery ?? 0;
  if (shift > 0 && (b.turn - 1) % shift === 0) {
    const options = (e.weakParts ?? e.parts).filter((p) => p !== b.weakPart);
    if (options.length) {
      b.weakPart = pick(options, rng);
      if (b.weakKnown) L('상대가 자세를 바꿨다. 약점이 달라진다.');
      b.weakKnown = false;
    }
  }
  return b;
}

function takeDamage(b: BattleState, dmg: number) {
  b.playerHp = Math.max(0, b.playerHp - dmg);
  if (b.def.cannotLose && b.playerHp < 1) b.playerHp = 1;
}

function enemyTurn(b: BattleState, rng: Rng) {
  const e = b.def.enemy;
  const d = derived(b.stats);

  // 영역전개: 필중. 간이영역으로만 막는다
  if (e.domain && b.turn % e.domain.every === 0) {
    if (b.simpleDomain) {
      b.log.push(`${e.name}의 영역전개 「${e.domain.name}」 — 간이영역이 필중을 흘려보냈다.`);
    } else {
      const dmg = vary(e.domain.power, e.domain.power * TUNING.enemyVar, rng);
      takeDamage(b, dmg);
      b.stealth = false;
      b.log.push(`${e.name}의 영역전개 「${e.domain.name}」. 피할 수 없다. ${dmg} 피해.`);
    }
    return;
  }

  const total = e.moves.reduce((s, m) => s + (m.weight ?? 1), 0);
  let roll = rng() * total;
  const move = e.moves.find((m) => (roll -= m.weight ?? 1) < 0) ?? e.moves[0];

  if (b.stealth) {
    const r = e.stealthResistance;
    const finds = r === 'immune' || (r === 'until_touch' && b.touched) || (r === 'half' && rng() < 0.5);
    if (!finds) {
      b.log.push(`${e.name}의 ${move.name} — 사츠키를 찾지 못했다.`);
      return;
    }
  }
  let dmg = vary(move.power, move.power * TUNING.enemyVar, rng);
  if (b.defending) dmg = Math.max(1, Math.round(dmg * d.defendTaken));
  if (b.simpleDomain) dmg = Math.max(1, Math.round(dmg * TUNING.simpleDomainTaken));
  if (b.def.mode === 'survive' && unlocked(b.stats, 'endure')) dmg = Math.max(1, Math.round(dmg * 0.85));
  takeDamage(b, dmg);
  b.log.push(`${move.text ?? `${e.name}의 ${move.name}.`} ${dmg} 피해${b.defending ? ' (방어)' : b.simpleDomain ? ' (간이영역)' : ''}.`);
  if (move.touch && !b.touched && e.stealthResistance === 'until_touch') {
    b.touched = true;
    if (b.stealth) b.stealth = false;
    b.log.push(e.lines?.touch ?? '닿았다. 이제 기척을 지워도 소용없다.');
  }
}

function finish(b: BattleState, result: BattleResult): BattleState {
  b.result = result;
  return b;
}

/** 끝난 전투가 상태에 남기는 효과 (예술적 일격 성공마다 미학 +1, 조건부 추가 행동 효과) */
export function battleEffects(b: BattleState): Effect[] {
  if (!b.result) return [];
  const out: Effect[] = [];
  if (b.artSuccess > 0) out.push({ aesthetic: b.artSuccess });
  for (const p of b.pendingEffects) {
    if (!p.applyOn || p.applyOn.includes(b.result)) out.push(p.effect);
  }
  return out;
}
