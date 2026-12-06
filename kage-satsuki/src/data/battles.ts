// 전투 데이터. 씬의 battle 노드가 battleId 로 여기서 찾는다.
// 대사는 오리지널. 원작 대사가 아닌 것만 넣는다. 빈 곳은 // TODO 대사 검수

import type { AllyDef, BattleDef, EnemyDef } from '../engine/battle';
import type { CharId } from '../engine/types';
import { battlesExt, enemiesExt } from './story/battles-ext';
import { TRAINING } from './training';

/** 호감도가 없는 동료 (언제나 지원 가능) */
const EXTRA_ALLIES: Record<string, AllyDef> = {
  sister: { id: 'sister', name: '언니', text: '언니가 같은 각도로 칼을 겹쳤다.', always: true },
  choso: { id: 'choso', name: '쵸소', text: '쵸소의 피가 화살처럼 쏟아져 상대의 시야를 가렸다.', always: true }, // TODO 대사 검수
};

/** 지원 요청 동료 (문장은 training.ts 의 인물 데이터) */
const ally = (id: CharId | string): AllyDef => {
  if (EXTRA_ALLIES[id]) return EXTRA_ALLIES[id];
  const p = TRAINING.people.find((x) => x.id === id);
  if (!p) throw new Error(`없는 동료: ${id}`);
  return { id, name: p.name, text: p.support };
};

const BODY = ['머리', '목', '몸통', '팔', '다리'];

export const ENEMIES = {
  lesser_curse: {
    name: '하급 주령',
    hp: 60,
    parts: ['머리', '몸통', '촉수', '다리'],
    moves: [
      { name: '할퀴기', power: 10, weight: 3 },
      { name: '몸통 박치기', power: 14 },
    ],
    stealthResistance: 'none',
  },
  maki_spar: {
    name: '마키',
    portrait: '마키',
    hp: 100,
    parts: ['머리', '어깨', '몸통', '손목', '다리'],
    shiftEvery: 4,
    moves: [
      { name: '봉 찌르기', power: 13, weight: 2 },
      { name: '횡베기', power: 17 },
    ],
    stealthResistance: 'half',
    counterChance: 0.3,
    counterPower: 12,
    lines: { counter: '마키가 봉 끝으로 받아쳤다. "빈틈 보인다."' }, // TODO 대사 검수
  },
  miwa: {
    name: '미와',
    portrait: '미와',
    hp: 100,
    parts: ['머리', '목', '몸통', '오른팔', '다리'],
    weakParts: ['목', '오른팔', '다리'],
    moves: [
      { name: '발도', power: 16, weight: 2 },
      { name: '칼집 치기', power: 10 },
    ],
    stealthResistance: 'immune',
    counterChance: 0.35,
    counterPower: 16,
    lines: {
      stealthFail: '안 보여도 상관없어요. 여기 들어오면 베니까요!',
      counter: '원 안에 들어간 순간, 발도가 날아왔다.', // TODO 대사 검수
    },
  },
  mahito_clone: {
    name: '마히토 분신',
    portrait: '마히토',
    hp: 100,
    parts: BODY,
    shiftEvery: 3,
    moves: [
      { name: '변형 주먹', power: 17, weight: 2 },
      { name: '손바닥', power: 13, touch: true },
    ],
    stealthResistance: 'until_touch',
    offWeakMult: 0.5,
    lines: {
      touch: '차가운 손바닥이 닿았다. 숨어도, 이제 들킨다.', // TODO 대사 검수
      stealthFail: '한번 만진 영혼은 안 잊어버려.', // TODO 대사 검수
    },
  },
  sukuna: {
    name: '스쿠나',
    portrait: '스쿠나',
    parts: BODY,
    moves: [
      { name: '손끝 한 번', power: 24, weight: 2 },
      { name: '무심한 발길질', power: 30 },
    ],
    stealthResistance: 'immune',
    lines: { stealthFail: '보이지 않아도, 냄새는 나는군.' }, // TODO 대사 검수
  },
  sukuna_easy: {
    name: '스쿠나',
    portrait: '스쿠나',
    parts: BODY,
    moves: [{ name: '흘끗 휘두른 손', power: 13 }],
    stealthResistance: 'immune',
    lines: { stealthFail: '보이지 않아도, 냄새는 나는군.' }, // TODO 대사 검수
  },
  kaizo: {
    name: '개조인간',
    hp: 85,
    parts: ['머리', '목', '몸통', '팔', '다리'],
    weakParts: ['목', '몸통'],
    moves: [
      { name: '부풀어 오른 팔', power: 15, weight: 2 },
      { name: '물어뜯기', power: 19 },
    ],
    stealthResistance: 'none',
    lines: { defeated: '일그러진 몸이 천천히 무너져 내렸다.' }, // TODO 대사 검수
  },
  intruder: {
    name: '정체 모를 침입자',
    hp: 110,
    parts: ['머리', '목', '몸통', '팔', '다리'],
    shiftEvery: 4,
    moves: [
      { name: '주력 탄', power: 16, weight: 2 },
      { name: '근접 타격', power: 20 },
    ],
    stealthResistance: 'none',
    counterChance: 0.2,
    counterPower: 14,
  },
  special_grade: {
    name: '특급 주령',
    portrait: '하나미',
    hp: 160,
    parts: ['머리', '어깨', '몸통', '팔', '다리'],
    weakParts: ['머리', '몸통'],
    shiftEvery: 4,
    moves: [
      { name: '뿌리 채찍', power: 15, weight: 2 },
      { name: '꽃밭', power: 11 },
    ],
    stealthResistance: 'half',
    domain: { name: '꽃이 피는 땅', every: 4, power: 34 }, // TODO 대사 검수
  },
} satisfies Record<string, EnemyDef>;

const IF_BLACK = {
  label: '그 틈을 벤다',
  if: "choices.juvenile == 'sword' && alignment <= -10",
  onTurn: 'last' as const,
  text: '사츠키의 칼끝이 스쿠나의 뺨에 얕은 선을 남겼다.',
  effect: { flag: { if_black: true } },
  applyOn: ['survive' as const],
};

export const BATTLES: BattleDef[] = [
  // ── 2단계 테스트용 ──
  {
    id: 'test_lesser',
    title: '하급 주령',
    enemy: ENEMIES.lesser_curse,
    mode: 'defeat',
    cannotLose: true,
    intro: ['폐건물 복도 끝에서 주령이 몸을 일으킨다. (질 수 없는 전투)'],
  },
  { id: 'test_maki', title: '마키와 대련', enemy: ENEMIES.maki_spar, mode: 'defeat', recommendVow: 'no_stealth', intro: ['"봐주지 않는다."'] }, // TODO 대사 검수
  { id: 'test_miwa', title: '미와 카스미', enemy: ENEMIES.miwa, mode: 'defeat', intro: ['발밑에 원이 그려진다. 간이영역.'] },
  { id: 'test_mahito', title: '마히토 분신', enemy: ENEMIES.mahito_clone, mode: 'defeat', intro: ['기분 나쁘게 웃는 형체가 다가온다.'] }, // TODO 대사 검수
  {
    id: 'test_domain',
    title: '특급 주령 · 영역전개',
    enemy: ENEMIES.special_grade,
    mode: 'defeat',
    intro: ['4턴마다 영역전개가 온다. 간이영역이 없으면 피할 수 없다.'],
  },
  {
    id: 'test_support',
    title: '지원 요청 시험 (하급 주령)',
    enemy: { ...ENEMIES.lesser_curse, hp: 120 },
    mode: 'defeat',
    allies: [ally('itadori'), ally('fushiguro'), ally('kugisaki'), ally('maki'), ally('gojo'), ally('nanami')],
    intro: ['호감도 40 이상인 동료에게 전투당 1회 지원을 부탁할 수 있다.'],
  },
  {
    id: 'test_sukuna',
    title: '스쿠나 앞에서 버티기',
    enemy: ENEMIES.sukuna,
    mode: 'survive',
    turns: 6,
    intro: ['6턴을 버텨라.'],
    extraActions: [IF_BLACK],
  },
];

// ── 1차 아크 (챕터 1~7) ──
BATTLES.push(
  {
    id: 'ch2_tutorial',
    title: '첫 임무 · 폐건물',
    enemy: ENEMIES.lesser_curse,
    mode: 'defeat',
    cannotLose: true,
    noVow: true,
    allies: [ally('itadori'), ally('fushiguro'), ally('kugisaki')],
    intro: [
      '튜토리얼: 「은기척골」로 기척을 지우면 다음 공격이 기습이 된다.',
      '쿨다운 동안에는 「해부도 보기」로 약점을 찾아 베어라.',
    ],
  },
  {
    id: 'ch3_outer',
    title: '소년원 외곽',
    enemy: { ...ENEMIES.lesser_curse, hp: 70 },
    mode: 'defeat',
    allies: [ally('fushiguro'), ally('kugisaki')],
    intro: ['장막 바깥으로 흘러나온 하급 주령들. 정리해야 한다.'], // TODO 대사 검수
  },
  {
    id: 'ch3_sukuna',
    title: '스쿠나 앞',
    enemy: ENEMIES.sukuna,
    mode: 'survive',
    turns: 6,
    intro: ['칼을 뽑았다. 6턴을 버텨라.'],
    extraActions: [IF_BLACK],
  },
  {
    id: 'ch3_sukuna_easy',
    title: '스쿠나 앞 · 후퇴',
    enemy: ENEMIES.sukuna_easy,
    mode: 'survive',
    turns: 6,
    intro: ['후시구로를 끌고 거리를 벌린다. 6턴을 버텨라.'],
  },
  {
    id: 'ch4_maki',
    title: '마키와 대련',
    enemy: ENEMIES.maki_spar,
    mode: 'defeat',
    recommendVow: 'no_stealth',
    intro: ['목검 대신 진검. 마키는 봉을 고쳐 쥔다.'], // TODO 대사 검수
  },
  {
    id: 'ch4_maki_sword',
    title: '마키와 대련 · 칼 하나로',
    enemy: ENEMIES.maki_spar,
    mode: 'defeat',
    disabledActions: ['stealth'],
    noVow: true,
    intro: ['은기척골은 쓰지 않는다. 칼 하나로만.'],
  },
  {
    id: 'ch5_junpei',
    title: '개조인간 저지',
    enemy: ENEMIES.kaizo,
    mode: 'defeat',
    allies: [ally('itadori')],
    intro: ['집 앞 골목, 사람이었던 무언가가 몸을 일으킨다.'], // TODO 대사 검수
  },
  {
    id: 'ch6',
    title: '미와 카스미',
    enemy: ENEMIES.miwa,
    mode: 'defeat',
    allies: [ally('maki'), ally('itadori')],
    recommendVow: 'no_defend',
    intro: ['발밑에 원이 그려진다. 간이영역 — 들어가면 베인다.', '은기척골은 원 안에서 통하지 않는다. 해부도로 빈틈을 읽어라.'],
  },
  {
    id: 'ch6_vault',
    title: '침입자 저지',
    enemy: ENEMIES.intruder,
    mode: 'defeat',
    intro: ['장막 틈으로 스며든 낯선 주력. 고전 깊은 곳으로 향하고 있다.'], // TODO 대사 검수
  },
);

// ── 2차~5차 (스토리 데이터 묶음의 battles-ext) ──
BATTLES.push(...battlesExt.map((d): BattleDef => ({ ...d, allies: d.allies?.map(ally) })));
export const ALL_ENEMIES = { ...ENEMIES, ...enemiesExt };

export const findBattle = (id: string) => BATTLES.find((b) => b.id === id);
