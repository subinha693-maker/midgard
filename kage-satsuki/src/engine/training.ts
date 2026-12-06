// 주 단위 육성: 스케줄 실행, 주간 결산, 대화, 선물, 호감도 단계 이벤트.
// 화면과 분리된 순수 로직. 내용(수치·대사·취향)은 src/data/training.ts 에 둔다.

import { evalCondition } from './condition';
import { applyEffect, clampState } from './state';
import { STAT_IDS, type CharId, type Condition, type Effect, type GameState, type StatId, type Stats } from './types';

export type Rng = () => number;

export type ScheduleKind = 'class' | 'train' | 'mission' | 'outing' | 'rest';

export interface ScheduleOption {
  id: string;
  label: string;
  desc?: string;
  /** 기본 스탯 상승량 */
  gains?: Partial<Stats>;
  fatigue?: number;
  stress?: number;
  /** 드는 돈 (외출 입장료 등) */
  cost?: number;
  /** 우연히 만날 수 있는 인물과 확률 */
  meet?: { chars: CharId[]; chance: number };
  /** 이 선택지가 보이는 조건 */
  if?: Condition;
  /** 휴식: 초상화 한 장 */
  paint?: boolean;
  /** 외출: 가게 id */
  shop?: string;
  /** 외출: 미학 +1 기회 */
  aestheticChance?: number;
  /** 임무 */
  mission?: { rank: string; difficulty: number; reward: number };
  /** 동행·대련 상대를 고른다 (임무·대련) */
  partner?: 'mission' | 'spar';
}

export interface ScheduleDef {
  kind: ScheduleKind;
  label: string;
  desc: string;
  options: ScheduleOption[];
}

export interface ItemDef {
  id: string;
  label: string;
  price: number;
  /** 디자인이 흉한 물건: 고를 때 사츠키가 망설인다 */
  ugly?: boolean;
  /** gift: 선물(기본) / gear: 장비, 사면 바로 효과·하나만 / heal: 회복, 가방에서 사용 */
  kind?: 'gift' | 'gear' | 'heal';
  /** 장비·회복 효과 */
  effect?: Effect;
  desc?: string;
}

export interface ShopDef {
  id: string;
  label: string;
  items: string[];
}

export interface TopicDef {
  id: string;
  label: string;
}

export interface Line {
  speaker: string;
  text: string;
  inner?: boolean;
}

export interface PersonDef {
  id: CharId;
  name: string;
  likedTopics: string[];
  dislikedTopics: string[];
  favGifts: string[];
  likedGifts: string[];
  dislikedGifts: string[];
  /** 좋아하는 화제 반응 (취향 힌트가 섞인 대사) */
  likeLines: Record<string, string>;
  /** 좋아하는 화제를 듣고 알게 되는 선물 힌트: 화제 id → 아이템 id */
  topicGiftHint: Record<string, string>;
  dislikeLines: Record<string, string>;
  neutralLines: string[];
  giftLines: { fav: string; like: string; normal: string; dislike: string; painting: string };
  /** 20/40/60/80 단계 이벤트 */
  milestones: Record<number, Line[]>;
  /** 전투 지원 요청 문장 */
  support: string;
}

export interface PeriodDef {
  id: string;
  title: string;
  weeks: number;
  /** 만날 수 있는 인물. 값은 조건식 ('' 이면 항상) */
  available: Partial<Record<CharId, Condition>>;
  /** 열린 임무 등급 */
  missionRanks: string[];
  /** 시작하는 달 (상단 띠의 ○월 ○주차) */
  month?: number;
  /** 만날 수 없는 인물의 이유 (기본 화면에서 회색 카드 아래 한 줄) */
  away?: Partial<Record<CharId, string>>;
}

export interface TrainingData {
  schedules: ScheduleDef[];
  items: ItemDef[];
  shops: ShopDef[];
  topics: TopicDef[];
  people: PersonDef[];
  periods: PeriodDef[];
}

/** 수치 (조정은 여기서) */
export const TRAIN_TUNING = {
  allowance: 3000,
  /** 피로가 이 이상이면 스탯 상승 감소 */
  tiredAt: 70,
  tiredMult: 0.6,
  /** 체력 999 일 때 피로 증가 감소율 */
  staminaFatigueCut: 0.4,
  weeklyRecover: 10,
  faintFatigueAfter: 60,
  outburstStressAfter: 50,
  outburstAlignment: -3,
  talk: { like: 4, neutral: 1, dislike: -3 },
  gift: { fav: 10, like: 5, normal: 1, dislike: -5 },
  inviteAt: 60,
  inviteBonus: 3,
  supportAt: 40,
  milestoneLevels: [20, 40, 60, 80],
  missionCompanionBonus: 0.1,
  dormVisitChance: 0.3,
};

/** 한 주의 칸: 평일 3칸 + 주말 1칸 */
export const SLOTS = [
  { id: 'mon', label: '월·화', kinds: ['class', 'train', 'mission', 'rest'] as ScheduleKind[] },
  { id: 'wed', label: '수·목', kinds: ['class', 'train', 'mission', 'rest'] as ScheduleKind[] },
  { id: 'fri', label: '금', kinds: ['class', 'train', 'mission', 'outing', 'rest'] as ScheduleKind[] },
  { id: 'weekend', label: '주말', kinds: ['outing', 'rest', 'mission'] as ScheduleKind[] },
];

export const pick = <T,>(arr: T[], rng: Rng): T => arr[Math.floor(rng() * arr.length) % arr.length];

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1)) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const findPeriod = (d: TrainingData, id: string) => d.periods.find((p) => p.id === id);
export const findPerson = (d: TrainingData, id: CharId) => d.people.find((p) => p.id === id);
export const findItem = (d: TrainingData, id: string) => d.items.find((i) => i.id === id);

/** 이 기간에 만날 수 있는 인물 */
export function availableChars(d: TrainingData, period: PeriodDef, s: GameState): CharId[] {
  return (Object.entries(period.available) as [CharId, Condition][])
    .filter(([, cond]) => evalCondition(cond, s))
    .map(([c]) => c)
    .filter((c) => !!findPerson(d, c));
}

/** 이 칸에서 고를 수 있는 스케줄과 세부 선택 */
export function slotOptions(d: TrainingData, period: PeriodDef, slot: number, s: GameState) {
  const kinds = SLOTS[slot].kinds;
  return d.schedules
    .filter((sc) => kinds.includes(sc.kind))
    .map((sc) => ({
      ...sc,
      options: sc.options.filter(
        (o) =>
          evalCondition(o.if, s) &&
          (!o.mission || period.missionRanks.includes(o.mission.rank)) &&
          (!o.cost || s.money >= o.cost),
      ),
    }))
    .filter((sc) => sc.options.length > 0);
}

export interface SlotPlan {
  kind: ScheduleKind;
  option: string;
  /** 임무 동행·대련 상대 (인물 id 이거나 이름) */
  partner?: string;
  /** 주말 약속: 불러낸 인물 */
  invite?: CharId;
}

export interface SlotResult {
  lines: string[];
  /** 실제로 오른 스탯 */
  gains: Partial<Stats>;
  fatigue: number;
  stress: number;
  money: number;
  aesthetic: number;
  /** 만난 인물 (대화·선물 가능) */
  met?: CharId;
  /** 약속으로 만났는지 */
  invited?: boolean;
  /** 들를 수 있는 가게 */
  shop?: string;
  mission?: { success: boolean; rank: string };
  forced?: boolean;
}

/** 칸 하나를 실행한다. state 를 바로 바꾼다. */
export function runSlot(d: TrainingData, period: PeriodDef, s: GameState, plan: SlotPlan, rng: Rng): SlotResult {
  const sched = d.schedules.find((sc) => sc.kind === plan.kind);
  const opt = sched?.options.find((o) => o.id === plan.option);
  if (!sched || !opt) throw new Error(`없는 스케줄: ${plan.kind}/${plan.option}`);
  const r: SlotResult = { lines: [], gains: {}, fatigue: 0, stress: 0, money: 0, aesthetic: 0 };
  const avail = availableChars(d, period, s);

  // 스탯 상승: 피로가 쌓이면 효율이 떨어진다
  let mult = s.fatigue >= TRAIN_TUNING.tiredAt ? TRAIN_TUNING.tiredMult : 1;
  let gains: Partial<Stats> = { ...(opt.gains ?? {}) };

  if (opt.mission) {
    const power = STAT_IDS.reduce((sum, k) => sum + s.stats[k], 0) / STAT_IDS.length;
    const companion = plan.partner && avail.includes(plan.partner as CharId) ? TRAIN_TUNING.missionCompanionBonus : 0;
    const chance = Math.min(0.97, Math.max(0.1, 0.6 + (power - opt.mission.difficulty) / 200 + companion));
    const success = rng() < chance;
    r.mission = { success, rank: opt.mission.rank };
    if (success) {
      r.money = opt.mission.reward;
      r.lines.push(`${opt.mission.rank} 임무 성공. 보수 ${opt.mission.reward.toLocaleString()}엔.`);
    } else {
      mult *= 0.5;
      r.money = Math.floor(opt.mission.reward / 4);
      r.fatigue += 25;
      r.lines.push(`${opt.mission.rank} 임무 실패. 부상을 입고 돌아왔다.`);
    }
  }

  for (const k of Object.keys(gains) as StatId[]) {
    const base = gains[k] ?? 0;
    const v = Math.max(0, Math.round(base * mult * (0.85 + rng() * 0.3)));
    gains[k] = v;
  }
  gains = Object.fromEntries(Object.entries(gains).filter(([, v]) => v)) as Partial<Stats>;
  r.gains = gains;

  // 피로·스트레스: 체력이 높으면 피로가 덜 쌓인다
  let fat = opt.fatigue ?? 0;
  if (fat > 0) fat = Math.round(fat * (1 - (s.stats.stamina / 999) * TRAIN_TUNING.staminaFatigueCut));
  r.fatigue += fat;
  r.stress += opt.stress ?? 0;
  if (opt.cost) r.money -= opt.cost;

  if (opt.paint) {
    s.paintings++;
    r.lines.push('초상화를 한 장 그렸다. 선물할 수 있다.');
  }
  if (opt.aestheticChance && rng() < opt.aestheticChance) {
    r.aesthetic = 1;
    r.lines.push('한 작품 앞에서 오래 서 있었다. 선이 하나 보였다. (미학 +1)');
  }
  if (opt.shop) r.shop = opt.shop;

  // 만남: 약속 > 동행·대련 상대 > 우연
  if (plan.invite && avail.includes(plan.invite) && s.affection[plan.invite] >= TRAIN_TUNING.inviteAt) {
    r.met = plan.invite;
    r.invited = true;
  } else if (plan.partner && avail.includes(plan.partner as CharId)) {
    r.met = plan.partner as CharId;
  } else if (opt.meet) {
    const can = opt.meet.chars.filter((c) => avail.includes(c));
    if (can.length && rng() < opt.meet.chance) r.met = pick(can, rng);
  } else if (plan.kind === 'rest' && avail.length && rng() < TRAIN_TUNING.dormVisitChance) {
    r.met = pick(avail, rng);
    r.lines.push('누군가 기숙사 방문을 두드렸다.');
  }

  applyEffect(s, { stats: gains, fatigue: r.fatigue, stress: r.stress, money: r.money, aesthetic: r.aesthetic });
  if (r.invited && r.met) applyEffect(s, { affection: { [r.met]: TRAIN_TUNING.inviteBonus } });
  return r;
}

/** 쓰러진 다음 주 첫 칸: 강제 휴식 */
export function forcedRestPlan(d: TrainingData): SlotPlan {
  const rest = d.schedules.find((sc) => sc.kind === 'rest')!;
  return { kind: 'rest', option: rest.options.find((o) => o.id === 'sleep')?.id ?? rest.options[0].id };
}

export interface WeekReport {
  allowance: number;
  recovered: number;
  faint: boolean;
  outburst: boolean;
  clan?: 'warning' | 'praise';
  lines: string[];
}

/** 주간 결산: 피로·스트레스 정산, 용돈, 가문 연락 */
export function endWeek(s: GameState, rng: Rng): WeekReport {
  const rep: WeekReport = { allowance: TRAIN_TUNING.allowance, recovered: 0, faint: false, outburst: false, lines: [] };
  s.week++;
  s.money += rep.allowance;
  if (s.fatigue >= 100) {
    rep.faint = true;
    s.forcedRest = true;
    s.fatigue = TRAIN_TUNING.faintFatigueAfter;
  } else {
    rep.recovered = Math.min(s.fatigue, TRAIN_TUNING.weeklyRecover + Math.floor(s.stats.stamina / 50));
    s.fatigue -= rep.recovered;
  }
  if (s.stress >= 100) {
    rep.outburst = true;
    s.stress = TRAIN_TUNING.outburstStressAfter;
    s.alignment += TRAIN_TUNING.outburstAlignment;
    if (s.paintings > 0) s.paintings--;
  }
  // 가문 연락: 매주가 아니라 성향이 한쪽으로 기울었을 때 가끔
  if (s.alignment >= 15 && rng() < 0.4) {
    rep.clan = 'warning';
    s.stress += 10;
  } else if (s.alignment <= -15 && rng() < 0.4) {
    rep.clan = 'praise';
    s.money += 2000;
  }
  clampState(s);
  return rep;
}

// ───────── 대화 ─────────

export type Taste = 'like' | 'neutral' | 'dislike';

/** 화제 3개: 좋아하는 것·싫어하는 것·보통 하나씩 (섞어서) */
export function topicChoices(d: TrainingData, who: CharId, rng: Rng): TopicDef[] {
  const p = findPerson(d, who)!;
  const like = pick(p.likedTopics, rng);
  const neutralPool = d.topics.filter((t) => !p.likedTopics.includes(t.id) && !p.dislikedTopics.includes(t.id));
  const picks = [like, pick(neutralPool, rng).id];
  if (p.dislikedTopics.length) picks.push(pick(p.dislikedTopics, rng));
  else picks.push(pick(neutralPool.filter((t) => t.id !== picks[1]), rng).id);
  return shuffle(picks, rng).map((id) => d.topics.find((t) => t.id === id)!);
}

function note(s: GameState, who: CharId, key: string): boolean {
  const list = (s.notebook[who] ??= []);
  if (list.includes(key)) return false;
  list.push(key);
  return true;
}

export interface TalkResult {
  taste: Taste;
  delta: number;
  line: string;
  /** 새로 알게 된 수첩 항목 */
  learned: string[];
}

export function talk(d: TrainingData, s: GameState, who: CharId, topic: string, rng: Rng): TalkResult {
  const p = findPerson(d, who)!;
  const taste: Taste = p.likedTopics.includes(topic) ? 'like' : p.dislikedTopics.includes(topic) ? 'dislike' : 'neutral';
  const delta = TRAIN_TUNING.talk[taste];
  const learned: string[] = [];
  let line: string;
  if (taste === 'like') {
    line = p.likeLines[topic] ?? pick(p.neutralLines, rng);
    if (note(s, who, `like:${topic}`)) learned.push(`like:${topic}`);
    const hint = p.topicGiftHint[topic];
    if (hint && note(s, who, `gift:${hint}`)) learned.push(`gift:${hint}`);
  } else if (taste === 'dislike') {
    line = p.dislikeLines[topic] ?? '…그 얘기는 됐어.';
    if (note(s, who, `dislike:${topic}`)) learned.push(`dislike:${topic}`);
  } else {
    line = pick(p.neutralLines, rng);
  }
  applyEffect(s, { affection: { [who]: delta } });
  return { taste, delta, line, learned };
}

// ───────── 선물 ─────────

export type GiftTier = 'fav' | 'like' | 'normal' | 'dislike' | 'painting';

export const canGift = (s: GameState, who: CharId) => s.giftWeek[who] !== s.week;

export function giftTier(d: TrainingData, who: CharId, item: string): GiftTier {
  if (item === 'painting') return 'painting';
  const p = findPerson(d, who)!;
  if (p.favGifts.includes(item)) return 'fav';
  if (p.likedGifts.includes(item)) return 'like';
  if (p.dislikedGifts.includes(item)) return 'dislike';
  return 'normal';
}

/** 초상화: 미학에 비례하고 누구에게나 '좋아함' 이상 */
export const paintingValue = (s: GameState) => Math.min(TRAIN_TUNING.gift.fav, TRAIN_TUNING.gift.like + Math.floor(s.aesthetic / 2));

export interface GiftResult {
  tier: GiftTier;
  delta: number;
  line: string;
  learned: string[];
}

/** 선물하기. 같은 인물에게는 주 1회. 'painting' 이면 초상화 */
export function giveGift(d: TrainingData, s: GameState, who: CharId, item: string): GiftResult | null {
  if (!canGift(s, who)) return null;
  if (item === 'painting') {
    if (s.paintings <= 0) return null;
    s.paintings--;
  } else {
    if (!s.inventory[item]) return null;
    s.inventory[item]--;
    if (s.inventory[item] <= 0) delete s.inventory[item];
  }
  const p = findPerson(d, who)!;
  const tier = giftTier(d, who, item);
  const delta = tier === 'painting' ? paintingValue(s) : TRAIN_TUNING.gift[tier];
  const learned: string[] = [];
  if (tier === 'fav' || tier === 'like') {
    if (note(s, who, `gift:${item}`)) learned.push(`gift:${item}`);
  } else if (tier === 'dislike') {
    if (note(s, who, `nogift:${item}`)) learned.push(`nogift:${item}`);
  }
  s.giftWeek[who] = s.week;
  applyEffect(s, { affection: { [who]: delta } });
  return { tier, delta, line: p.giftLines[tier], learned };
}

export function buy(d: TrainingData, s: GameState, item: string): boolean {
  const it = findItem(d, item);
  if (!it || s.money < it.price) return false;
  if (it.kind === 'gear' && s.inventory[item]) return false; // 장비는 하나만
  s.money -= it.price;
  s.inventory[item] = (s.inventory[item] ?? 0) + 1;
  if (it.kind === 'gear' && it.effect) applyEffect(s, it.effect);
  return true;
}

/** 회복 아이템 사용 */
export function useItem(d: TrainingData, s: GameState, item: string): boolean {
  const it = findItem(d, item);
  if (!it || it.kind !== 'heal' || !s.inventory[item]) return false;
  s.inventory[item]--;
  if (s.inventory[item] <= 0) delete s.inventory[item];
  applyEffect(s, it.effect);
  return true;
}

/** 선물로 줄 수 있는 물건 (장비·회복 제외) */
export const isGift = (d: TrainingData, item: string) => (findItem(d, item)?.kind ?? 'gift') === 'gift';

/** 상단 띠: ○월 ○주차 */
export function calendar(period: PeriodDef, weekIndex: number): { month: number; week: number } {
  const start = period.month ?? 4;
  return { month: ((start - 1 + Math.floor(weekIndex / 4)) % 12) + 1, week: (weekIndex % 4) + 1 };
}

/** 이 기간에 만날 수 없는 인물과 이유 */
export function awayChars(d: TrainingData, period: PeriodDef, s: GameState): { id: CharId; reason: string }[] {
  const avail = availableChars(d, period, s);
  return d.people
    .filter((p) => !avail.includes(p.id))
    .map((p) => ({ id: p.id, reason: period.away?.[p.id] ?? '이번 기간에는 만날 수 없다' }));
}

// ───────── 호감도 단계 이벤트 ─────────

/** 새로 열린 단계 이벤트가 있으면 돌려주고 본 것으로 기록 */
export function takeMilestone(d: TrainingData, s: GameState, who: CharId): { level: number; lines: Line[] } | null {
  const p = findPerson(d, who);
  if (!p) return null;
  const seen = s.milestones[who] ?? 0;
  const level = TRAIN_TUNING.milestoneLevels.find((lv) => lv > seen && s.affection[who] >= lv);
  if (!level) return null;
  s.milestones[who] = level;
  return { level, lines: p.milestones[level] ?? [] };
}

/** 주말 약속을 잡을 수 있는 인물 */
export function invitable(d: TrainingData, period: PeriodDef, s: GameState): CharId[] {
  return availableChars(d, period, s).filter((c) => s.affection[c] >= TRAIN_TUNING.inviteAt);
}

/** 수첩 항목을 사람이 읽는 글로 */
export function noteText(d: TrainingData, key: string): string {
  const [kind, id] = key.split(':');
  const topic = d.topics.find((t) => t.id === id)?.label;
  const item = findItem(d, id)?.label;
  switch (kind) {
    case 'like':
      return `「${topic}」 이야기를 좋아한다`;
    case 'dislike':
      return `「${topic}」 이야기는 싫어한다`;
    case 'gift':
      return `「${item}」을(를) 받으면 기뻐할 것 같다`;
    case 'nogift':
      return `「${item}」은(는) 별로인 것 같다`;
  }
  return key;
}

/** 인물마다 수첩에 열 수 있는 칸 전체 (모르는 칸은 ??? 로 보여 준다) */
export function notebookKeys(p: PersonDef): string[] {
  return [
    ...p.likedTopics.map((t) => `like:${t}`),
    ...p.dislikedTopics.map((t) => `dislike:${t}`),
    ...p.favGifts.map((g) => `gift:${g}`),
    ...p.likedGifts.map((g) => `gift:${g}`),
    ...p.dislikedGifts.map((g) => `nogift:${g}`),
  ];
}
