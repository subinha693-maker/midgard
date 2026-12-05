// 전투 데이터. 씬의 battle 노드가 battleId 로 여기서 찾는다.
// 대사는 오리지널. 원작 대사가 아닌 것만 넣는다. 빈 곳은 // TODO 대사 검수

import type { BattleDef, EnemyDef } from '../engine/battle';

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
  { id: 'test_maki', title: '마키와 대련', enemy: ENEMIES.maki_spar, mode: 'defeat', intro: ['"봐주지 않는다."'] }, // TODO 대사 검수
  { id: 'test_miwa', title: '미와 카스미', enemy: ENEMIES.miwa, mode: 'defeat', intro: ['발밑에 원이 그려진다. 간이영역.'] },
  { id: 'test_mahito', title: '마히토 분신', enemy: ENEMIES.mahito_clone, mode: 'defeat', intro: ['기분 나쁘게 웃는 형체가 다가온다.'] }, // TODO 대사 검수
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

export const findBattle = (id: string) => BATTLES.find((b) => b.id === id);
