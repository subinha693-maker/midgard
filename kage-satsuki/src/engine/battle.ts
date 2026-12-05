// 턴제 전투 계산. 화면과 분리된 순수 로직 (난수는 주입받아 테스트에서 고정 가능).

import { evalCondition } from './condition';
import type { BattleResult, Effect, GameState } from './types';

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
  /** 사츠키 체력 (기본 100) */
  playerHp?: number;
  /** 이 전투에서 쓸 수 없는 행동 (예: 칼만 쓰는 대련은 ['stealth']) */
  disabledActions?: Action['type'][];
}

/** 수치 (조정은 여기서) */
export const TUNING = {
  slash: 14,
  slashVar: 3,
  weakMult: 2,
  stealthMult: { none: 2, half: 1.5, immune: 1, until_touch: 2 } as Record<StealthResistance, number>,
  gauge: { hit: 10, weak: 25, stealth: 40, defend: 10, anatomy: 10, max: 100 },
  stealthCooldown: 6,
  art: { weak: 60, miss: 20 },
  defendTaken: 0.4,
  enemyVar: 0.2,
  shiftEvery: 3,
};

export type Action =
  | { type: 'slash'; part: string }
  | { type: 'stealth' }
  | { type: 'anatomy' }
  | { type: 'defend' }
  | { type: 'art'; part: string }
  | { type: 'extra'; index: number };

export interface BattleState {
  def: BattleDef;
  turn: number; // 1부터
  playerHp: number;
  playerMax: number;
  enemyHp: number; // 생존전은 Infinity
  enemyMax: number;
  gauge: number;
  stealth: boolean;
  stealthCd: number; // 0 이면 사용 가능
  weakPart: string;
  weakKnown: boolean;
  touched: boolean;
  defending: boolean;
  artSuccess: number;
  log: string[];
  result?: BattleResult;
  pendingEffects: { effect: Effect; applyOn?: BattleResult[] }[];
  usedExtra: number[];
}

export type Rng = () => number;

const pick = <T,>(arr: T[], rng: Rng) => arr[Math.floor(rng() * arr.length) % arr.length];

export function createBattle(def: BattleDef, rng: Rng = Math.random): BattleState {
  const e = def.enemy;
  const max = def.playerHp ?? 100;
  const b: BattleState = {
    def,
    turn: 1,
    playerHp: max,
    playerMax: max,
    enemyHp: e.hp ?? Infinity,
    enemyMax: e.hp ?? Infinity,
    gauge: 0,
    stealth: false,
    stealthCd: 0,
    weakPart: pick(e.weakParts ?? e.parts, rng),
    weakKnown: false,
    touched: false,
    defending: false,
    artSuccess: 0,
    log: [...(def.intro ?? [])],
    pendingEffects: [],
    usedExtra: [],
  };
  return b;
}

export interface ActionInfo {
  action: Action['type'];
  label: string;
  enabled: boolean;
  note?: string;
  index?: number;
}

/** 지금 쓸 수 있는 행동 목록 (UI 버튼용) */
export function availableActions(b: BattleState, gs: GameState): ActionInfo[] {
  if (b.result) return [];
  const list: ActionInfo[] = [
    { action: 'slash', label: '베기', enabled: true },
    {
      action: 'stealth',
      label: '은기척골',
      enabled: !b.stealth && b.stealthCd === 0,
      note: b.stealth ? '발동 중' : b.stealthCd > 0 ? `${b.stealthCd}턴 뒤` : undefined,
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
  const off = b.def.disabledActions ?? [];
  for (const a of list) {
    if (off.includes(a.action)) {
      a.enabled = false;
      a.note = '쓰지 않기로 함';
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

function stealthWorks(b: BattleState): boolean {
  const r = b.def.enemy.stealthResistance;
  if (r === 'immune') return false;
  if (r === 'until_touch' && b.touched) return false;
  return true;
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
  if (b.def.disabledActions?.includes(a.type)) return b;
  const e = b.def.enemy;
  const r = e.stealthResistance;
  const L = (s: string) => b.log.push(s);
  b.defending = false;

  switch (a.type) {
    case 'slash': {
      const weak = a.part === b.weakPart;
      let dmg = vary(TUNING.slash, TUNING.slashVar, rng);
      let gauge = TUNING.gauge.hit;
      let msg = `사츠키의 베기 — ${a.part}.`;
      if (weak) {
        dmg *= TUNING.weakMult;
        gauge = TUNING.gauge.weak;
        msg += ' 약점을 정확히 갈랐다.';
        b.weakKnown = true;
      } else if (e.offWeakMult) {
        dmg *= e.offWeakMult;
        msg += ' 몸이 흘러내리듯 비켜 간다.';
      }
      if (b.stealth) {
        const mult = TUNING.stealthMult[r];
        dmg *= mult;
        gauge += r === 'half' ? TUNING.gauge.stealth / 2 : TUNING.gauge.stealth;
        msg = `기습! ${msg}${r === 'half' ? ' (감각으로 반쯤 읽혔다)' : ''}`;
        b.stealth = false; // 공격하는 순간 해제
      }
      dmg = Math.round(dmg);
      hitEnemy(b, dmg);
      addGauge(b, gauge);
      L(b.enemyHp === Infinity ? `${msg} 하지만 상처가 남지 않는다.` : `${msg} ${dmg} 피해.`);
      // 받아치기: 약점이 아닌 곳을 정면에서 베었을 때
      if (!weak && e.counterChance && rng() < e.counterChance && b.enemyHp > 0) {
        const c = vary(e.counterPower ?? 12, 3, rng);
        takeDamage(b, c);
        L(e.lines?.counter ?? `${e.name}이(가) 받아쳤다. ${c} 피해.`);
      }
      break;
    }
    case 'stealth': {
      b.stealthCd = TUNING.stealthCooldown + 1; // 턴 끝에서 1 줄어 6턴 대기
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
      const surprise = b.stealth;
      b.stealth = false;
      if (a.part === b.weakPart) {
        let dmg = TUNING.art.weak * (surprise ? TUNING.stealthMult[r] : 1);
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
  if (b.defending) dmg = Math.max(1, Math.round(dmg * TUNING.defendTaken));
  takeDamage(b, dmg);
  b.log.push(`${move.text ?? `${e.name}의 ${move.name}.`} ${dmg} 피해${b.defending ? ' (방어)' : ''}.`);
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
