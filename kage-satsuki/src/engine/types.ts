// 게임 전체에서 쓰는 타입. 스토리 내용은 여기 두지 않는다 (src/data/ 에 둔다).

/** 루트가 있는 인물 5명 */
export const ROUTE_CHARS = ['itadori', 'fushiguro', 'kugisaki', 'maki', 'gojo'] as const;
/** 호감도를 가진 인물 전체 (나나미는 루트 없는 보조 호감도) */
export const CHAR_IDS = [...ROUTE_CHARS, 'nanami'] as const;
export const FLAG_IDS = ['if_black', 'if_junpei', 'if_vault', 'if_brothers', 'if_nanami'] as const;

/** 육성 스탯 5개 (0~999) */
export const STAT_IDS = ['technique', 'energy', 'barrier', 'stamina', 'strength'] as const;
export type StatId = (typeof STAT_IDS)[number];
export type Stats = Record<StatId, number>;

export type RouteCharId = (typeof ROUTE_CHARS)[number];
export type CharId = (typeof CHAR_IDS)[number];
export type FlagId = (typeof FLAG_IDS)[number];

export type BattleResult = 'win' | 'perfect' | 'lose' | 'survive' | 'faint';
export const BATTLE_RESULTS: BattleResult[] = ['win', 'perfect', 'lose', 'survive', 'faint'];

export type Route2 = 'A' | 'B';
export type Affiliation = 'school' | 'clan';
export type ClanFate = 'dissolved' | 'severed' | 'returned';

export interface GameState {
  affection: Record<CharId, number>; // 0~100
  alignment: number; // -50(가문) ~ +50(고전)
  aesthetic: number; // 0~10
  battles: Record<string, BattleResult>;
  flags: Record<FlagId, boolean>;
  choices: Record<string, string>;
  route2?: Route2;
  affiliation?: Affiliation;
  clanFate?: ClanFate;

  // ── 육성 ──
  stats: Stats;
  /** 피로 0~100. 100 이면 쓰러짐 */
  fatigue: number;
  /** 스트레스 0~100. 100 이면 폭주 */
  stress: number;
  /** 용돈 (엔) */
  money: number;
  /** 지금까지 보낸 주 수 (선물 주 1회 판정에 씀) */
  week: number;
  /** 가진 물건: 아이템 id → 개수 */
  inventory: Record<string, number>;
  /** 휴식에서 그린 초상화 수 */
  paintings: number;
  /** 인물 수첩: 인물별로 알아낸 취향 key */
  notebook: Partial<Record<CharId, string[]>>;
  /** 인물별 마지막으로 선물한 주 */
  giftWeek: Partial<Record<CharId, number>>;
  /** 인물별 본 호감도 단계 이벤트 (20/40/60/80 중 가장 높은 것) */
  milestones: Partial<Record<CharId, number>>;
  /** 쓰러져서 다음 주 첫 칸이 강제 휴식 */
  forcedRest?: boolean;
  /** 진행 중인 육성 기간 (저장 후 이어하기용) */
  training?: { period: string; weekIndex: number; slot: number };
}

/** 상태 변화. 수치는 더하기(+/-), flag·choice·set 은 덮어쓰기 */
export interface Effect {
  affection?: Partial<Record<CharId, number>>;
  alignment?: number;
  aesthetic?: number;
  flag?: Partial<Record<FlagId, boolean>>;
  choice?: Record<string, string>;
  set?: { route2?: Route2; affiliation?: Affiliation; clanFate?: ClanFate };
  stats?: Partial<Stats>;
  fatigue?: number;
  stress?: number;
  money?: number;
}

/** 조건식 문자열. 예: "aesthetic >= 3 && affection.itadori >= 40 && choices.report == 'hide'" */
export type Condition = string;

export interface ChoiceOption {
  label: string;
  effect?: Effect;
  /** 지정하면 그 씬으로 이동, 없으면 다음 노드로 */
  goto?: string;
  /** 조건을 만족할 때만 보이는 선택지 */
  if?: Condition;
}

export type Node =
  | { type: 'line'; speaker: string; text: string; inner?: boolean }
  | { type: 'choice'; prompt?: string; options: ChoiceOption[] }
  /** record: battles 에 기록할 이름 (생략하면 battleId). 같은 장면의 난이도 버전을 한 이름으로 기록할 때 */
  | { type: 'battle'; battleId: string; record?: string; goto: Partial<Record<BattleResult, string>> }
  | { type: 'branch'; cases: { if: Condition; goto: string }[]; else: string }
  /** fx: 'artCutIn' 이면 예술적 일격 컷인을 보여 준 뒤 다음 노드로 */
  | { type: 'effect'; effect: Effect; fx?: 'artCutIn' }
  | { type: 'goto'; scene: string }
  /** 챕터 결산 화면 (변수 요약). 확인하면 다음 노드로 */
  | { type: 'summary'; title: string }
  /** 주 단위 육성 기간 (src/data/training.ts 의 PERIODS id). 끝나면 다음 노드로 */
  | { type: 'training'; period: string }
  /** 엔딩 화면. 갤러리에 id 를 기록하고 타이틀로 */
  | { type: 'ending'; id: string; title: string; grade: EndingGrade };

export type EndingGrade = 'true' | 'good' | 'bitter' | 'bad' | 'special' | 'hidden';

export interface Scene {
  id: string;
  chapter: number;
  title: string;
  /** 배경 그라데이션 키 (src/data/backgrounds.ts). 없으면 기본 */
  bg?: string;
  nodes: Node[];
}

/** 진행 위치 */
export interface Position {
  scene: string;
  index: number;
}

export interface LogEntry {
  speaker: string;
  text: string;
  inner?: boolean;
  /** 선택한 선택지 기록 */
  choice?: boolean;
}
