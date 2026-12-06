// 2차~5차 아크 전투 정의 (25개)
// 지금 빌드의 적·전투 형식을 그대로 따른다.
// allies 는 인물 id 문자열로 적었다. 빌드의 o(id) 로 감싸서 넣는다:  allies: def.allies?.map(o)
// 수치는 1차 전투(하급 주령 hp60, 마키 대련 hp100, 미와 hp100)를 기준으로 아크마다 조금씩 올렸다. 밸런스 검수 전 초안.
// 새로 쓰는 선택 필드: firstStrikeIf (아래 ch28 참고, README에 구현 방법)

import type { BattleDef, EnemyDef } from '../../engine/battle';

/** allies 를 인물 id 문자열로 적은 전투 정의 (battles.ts 에서 ally() 로 바꿔 넣는다) */
export type RawBattleDef = Omit<BattleDef, 'allies'> & { allies?: string[] };

const P5 = ['머리', '목', '몸통', '팔', '다리'];

export const enemiesExt = {
  // ── 2차 ──
  brothers: { name: '주태 형제', hp: 130, parts: ['머리', '목', '몸통', '팔', '연결부'], weakParts: ['연결부', '목'], shiftEvery: 4,
    moves: [{ name: '부식 혈액', power: 16, weight: 2 }, { name: '체액 분사', power: 20 }], stealthResistance: 'none',
    lines: { defeated: '형제가 서로를 부르며 무너졌다.' } },
  brothers_shaken: { name: '주태 형제', hp: 130, parts: ['머리', '목', '몸통', '팔', '연결부'], weakParts: ['연결부'], shiftEvery: 3,
    moves: [{ name: '부식 혈액', power: 19, weight: 2 }, { name: '체액 분사', power: 23 }], stealthResistance: 'none', offWeakMult: 0.6,
    lines: { defeated: '형제가 서로를 부르며 무너졌다.' } },
  bridge_curse: { name: '다리 밑의 주령', hp: 140, parts: ['머리', '눈', '몸통', '다리'], weakParts: ['눈'], shiftEvery: 3,
    moves: [{ name: '뒤집힌 시야', power: 14, weight: 2 }, { name: '수면 아래로', power: 20 }], stealthResistance: 'none',
    domain: { name: '뒤집힌 다리', every: 5, power: 26 }, lines: { defeated: '뒤집힌 풍경이 원래대로 돌아왔다.' } },
  sister1: { name: '언니 (카게 장녀)', hp: 120, parts: P5, weakParts: ['목'], shiftEvery: 3,
    moves: [{ name: '보이지 않는 베기', power: 18, weight: 2 }, { name: '카게류 발도', power: 24 }], stealthResistance: 'half',
    counterChance: 0.3, counterPower: 14,
    lines: { stealthFail: '같은 기술이야, 사츠키. 네 숨소리까지 알아.', counter: '언니의 칼이 먼저 와 있었다.', defeated: '언니가 한쪽 무릎을 꿇었다.' } },

  // ── 3차 시부야 ──
  sister_chase: { name: '언니 (추격)', hp: 110, parts: P5, weakParts: ['다리'], shiftEvery: 3,
    moves: [{ name: '그림자 밟기', power: 17, weight: 2 }, { name: '발도', power: 23 }], stealthResistance: 'half', counterChance: 0.3, counterPower: 14,
    lines: { stealthFail: '도망치는 그림자는 더 진해.' } },
  choso: { name: '쵸소', portrait: '쵸소', hp: 150, parts: P5, weakParts: ['몸통'], shiftEvery: 4,
    moves: [{ name: '천혈', power: 20, weight: 2 }, { name: '혈인', power: 15, weight: 2 }, { name: '초신성', power: 26 }], stealthResistance: 'half',
    lines: { stealthFail: '피는 흐름을 읽는다. 숨어도 흐름은 남는다.', defeated: '쵸소가 한 걸음 물러섰다. 눈빛이 흔들리고 있었다.' } },
  sukuna_shibuya: { name: '스쿠나', portrait: '스쿠나', parts: P5,
    moves: [{ name: '해', power: 26, weight: 2 }, { name: '팔', power: 32 }], stealthResistance: 'immune',
    domain: { name: '복마어주자', every: 6, power: 40 }, lines: { stealthFail: '숨는 법은 늘었군. 소용은 없다.' } },
  mahito_shibuya: { name: '마히토', portrait: '마히토', hp: 150, parts: P5, shiftEvery: 3,
    moves: [{ name: '변형 칼날', power: 19, weight: 2 }, { name: '무위전변', power: 24, touch: true }], stealthResistance: 'until_touch', offWeakMult: 0.5,
    lines: { touch: '닿았다. 이제 네 영혼이 보여.', stealthFail: '한번 만진 건 안 잊어버린다니까.', defeated: '마히토가 웃으며 몸을 흩뜨렸다. 아직 놀이는 안 끝났다는 듯이.' } },
  sister2: { name: '언니 (두 번째)', hp: 140, parts: P5, weakParts: ['목'], shiftEvery: 3,
    moves: [{ name: '보이지 않는 베기', power: 20, weight: 2 }, { name: '카게류 발도', power: 27 }], stealthResistance: 'half', counterChance: 0.35, counterPower: 16,
    lines: { stealthFail: '두 번째야. 이제 네 버릇도 알아.', defeated: '언니의 칼끝이 처음으로 땅에 닿았다.' } },

  // ── 4차 사멸회유 ──
  sister3: { name: '언니 (세 번째)', hp: 160, parts: P5, weakParts: ['목'], shiftEvery: 3,
    moves: [{ name: '보이지 않는 베기', power: 22, weight: 2 }, { name: '카게류 발도', power: 29 }], stealthResistance: 'half', counterChance: 0.35, counterPower: 18,
    lines: { stealthFail: '끝까지 가자고 했잖아.', defeated: '언니가 숨을 고르며 웃었다.' } },
  father: { name: '카게 가주', hp: 180, parts: P5, weakParts: ['팔'], shiftEvery: 4,
    moves: [{ name: '종지부', power: 26, weight: 2 }, { name: '무음 발도', power: 32 }], stealthResistance: 'immune', counterChance: 0.4, counterPower: 20,
    lines: { stealthFail: '그 기술은 내가 가르쳤다.', counter: '가주의 칼은 소리조차 내지 않았다.', defeated: '가주의 칼이 처음으로 멈췄다.' } },
  colonist: { name: '결계 참가자', hp: 140, parts: P5, weakParts: ['목', '몸통'], shiftEvery: 4,
    moves: [{ name: '점수 사냥', power: 18, weight: 2 }, { name: '술식 난사', power: 23 }], stealthResistance: 'none',
    lines: { defeated: '참가자의 점수판이 꺼졌다.' } },
  reggie: { name: '레지', portrait: '레지', hp: 150, parts: P5, weakParts: ['팔'], shiftEvery: 3,
    moves: [{ name: '영수증 재현', power: 20, weight: 2 }, { name: '대형 영수증', power: 27 }], stealthResistance: 'none',
    lines: { defeated: '흩날리는 영수증 사이로 레지가 쓰러졌다.' } },
  old_friend: { name: '가로막은 동기', hp: 140, parts: P5, shiftEvery: 4,
    moves: [{ name: '망설이는 일격', power: 15, weight: 2 }, { name: '진심의 일격', power: 24 }], stealthResistance: 'half',
    lines: { stealthFail: '네 기척은 몰라도, 네 버릇은 알아.' } },
  prison_guard: { name: '옥문강 주변의 주령 떼', hp: 160, parts: ['머리', '몸통', '촉수', '다리'], weakParts: ['머리'], shiftEvery: 4,
    moves: [{ name: '떼 지어 덮치기', power: 18, weight: 3 }, { name: '거대 촉수', power: 26 }], stealthResistance: 'none',
    lines: { defeated: '주령 떼가 흩어졌다. 등 뒤에서 봉인이 열리는 소리가 났다.' } },

  // ── 5차 신주쿠 ──
  kage_remnant: { name: '카게 잔당 (사범)', hp: 170, parts: P5, weakParts: ['다리'], shiftEvery: 4,
    moves: [{ name: '사범의 본보기', power: 22, weight: 2 }, { name: '잔당 합격', power: 28 }], stealthResistance: 'half', counterChance: 0.3, counterPower: 18,
    lines: { stealthFail: '아가씨 첫 은신을 봐 준 게 저였습니다.', defeated: '사범이 칼을 내려놓았다. "…아름답게 베셨군요."' } },
  father_final: { name: '카게 가주 (최후)', hp: 200, parts: P5, weakParts: ['팔'], shiftEvery: 4,
    moves: [{ name: '종지부', power: 28, weight: 2 }, { name: '무음 발도', power: 34 }], stealthResistance: 'immune', counterChance: 0.4, counterPower: 22,
    lines: { stealthFail: '그 기술은 내가 가르쳤다.', defeated: '가주가 칼을 놓았다. "…끝나 있구나."' } },
  kage_both: { name: '가주와 언니', hp: 240, parts: P5, weakParts: ['팔', '목'], shiftEvery: 3,
    moves: [{ name: '협공', power: 26, weight: 2 }, { name: '보이지 않는 두 칼', power: 33 }], stealthResistance: 'immune', counterChance: 0.4, counterPower: 22,
    lines: { stealthFail: '카게 둘 앞에서 숨는다고?', defeated: '두 자루의 칼이 동시에 떨어졌다.' } },
  school_sorcerer: { name: '고전 측 술사', hp: 160, parts: P5, shiftEvery: 4,
    moves: [{ name: '주력 타격', power: 20, weight: 2 }, { name: '연계 공격', power: 26 }], stealthResistance: 'half',
    lines: { defeated: '상대는 쓰러지면서도 사츠키의 이름을 불렀다.' } },
  sukuna_final: { name: '스쿠나 (신주쿠)', portrait: '스쿠나', parts: P5,
    moves: [{ name: '해', power: 30, weight: 2 }, { name: '팔', power: 36 }, { name: '불꽃 화살', power: 42 }], stealthResistance: 'immune',
    domain: { name: '복마어주자', every: 5, power: 48 }, lines: { stealthFail: '보이지 않는 칼은 지겹다. 보여 줘라.' } },
  sukuna_last: { name: '스쿠나 (마지막 공세)', portrait: '스쿠나', hp: 120, parts: ['눈', '목', '몸통', '팔', '다리'], weakParts: ['눈'],
    moves: [{ name: '지친 일격', power: 20, weight: 2 }, { name: '마지막 해', power: 28 }], stealthResistance: 'immune',
    lines: { stealthFail: '숨지 마라. 그 선을 보여라.', defeated: '스쿠나의 시선이 갈라졌다. 그 반 박자.' } },
} satisfies Record<string, EnemyDef>;

const e = enemiesExt;
export const battlesExt: RawBattleDef[] = [
  // 2차
  { id: 'ch10_brothers', title: '주태 형제', enemy: e.brothers, mode: 'defeat', allies: ['itadori', 'kugisaki'], intro: ['연결부를 끊어라. 본체는 둘이 맡는다.'] },
  { id: 'ch10_brothers_shaken', title: '주태 형제 · 흔들림', enemy: e.brothers_shaken, mode: 'defeat', allies: ['itadori', 'kugisaki'], intro: ['손이 떨린다. 약점이 자꾸 흐려진다.'] },
  { id: 'ch10_bridge', title: '다리 밑 영역', enemy: e.bridge_curse, mode: 'defeat', allies: ['fushiguro'], intro: ['뒤집힌 영역 안. 후시구로의 그림자에 숨어 눈을 노려라.'] },
  { id: 'ch12_sister', title: '언니', enemy: e.sister1, mode: 'defeat', recommendVow: 'no_defend', intro: ['같은 기술끼리의 싸움. 은기척골은 절반만 통한다.'] },
  // 3차
  { id: 'ch14_chase', title: '이탈 · 추격', enemy: e.sister_chase, mode: 'defeat', intro: ['언니를 떼어 내야 시부야로 갈 수 있다.'] },
  { id: 'ch15_choso', title: '쵸소', enemy: e.choso, mode: 'defeat', allies: ['itadori'], intro: ['피도 선이다. 흐름을 끊어라.'] },
  { id: 'ch16_sukuna', title: '왕의 귀환', enemy: e.sukuna_shibuya, mode: 'survive', turns: 8, intro: ['8턴을 버텨라. 이기는 것은 처음부터 선택지에 없다.'] },
  { id: 'ch17_mahito', title: 'IF · 영혼의 손', enemy: e.mahito_shibuya, mode: 'defeat', allies: ['nanami'], recommendVow: 'no_defend', intro: ['손바닥에 닿기 전까지만 숨을 수 있다.'] },
  { id: 'ch18_sister', title: '언니 · 두 번째', enemy: e.sister2, mode: 'defeat', intro: ['이번엔 봐주지 않는다.'] },
  // 4차
  { id: 'ch21_sister', title: '언니 · 세 번째', enemy: e.sister3, mode: 'defeat', recommendVow: 'no_stealth', intro: ['예술적 일격으로 끝내면, 다른 결말이 있을지도 모른다.'] },
  { id: 'ch21_father', title: '카게 가주', enemy: e.father, mode: 'defeat', recommendVow: 'no_defend', intro: ['아버지에게 은기척골은 통하지 않는다. 해부도와 흑섬으로.'] },
  { id: 'ch23_colony', title: '도쿄 제1 결계', enemy: e.colonist, mode: 'defeat', allies: ['itadori'], intro: ['법정 밖에서 점수를 노리는 참가자를 막아라.'] },
  { id: 'ch23_colony_nanami', title: '도쿄 제1 결계 · 어른과 함께', enemy: e.colonist, mode: 'defeat', allies: ['itadori', 'nanami'], intro: ['나나미가 길을 연다.'] },
  { id: 'ch23_reggie', title: '레지', enemy: e.reggie, mode: 'defeat', allies: ['fushiguro'], intro: ['꺼낼 수 있는 건 보이는 것뿐이다.'] },
  { id: 'ch23_vs_friend', title: '결계 안의 적', enemy: e.old_friend, mode: 'defeat', intro: ['가장 자주 그렸던 얼굴이 칼끝 앞에 있다.'] },
  { id: 'ch25_guard', title: '옥문강 · 방어', enemy: e.prison_guard, mode: 'defeat', intro: ['봉인이 풀릴 때까지 아무것도 들이지 마라.'] },
  // 5차
  { id: 'ch27_remnant', title: '카게의 잔당', enemy: e.kage_remnant, mode: 'defeat', intro: ['칼 쥐는 법을 가르친 사람이다.'] },
  { id: 'ch27_father', title: '가주 · 최후', enemy: e.father_final, mode: 'defeat', recommendVow: 'no_stealth', intro: ['마지막 결판. 은기척골은 통하지 않는다.'] },
  { id: 'ch27_father_duo', title: '가주 · 언니와 함께', enemy: e.father_final, mode: 'defeat', allies: ['sister'], intro: ['언니가 옆에 섰다. 카게 둘이, 카게 하나를.'] },
  { id: 'ch27_kage_both', title: '가주와 언니', enemy: e.kage_both, mode: 'defeat', recommendVow: 'no_defend', intro: ['둘의 기척이 동시에 사라진다.'] },
  { id: 'ch27_vs_school', title: '반대편의 술사', enemy: e.school_sorcerer, mode: 'defeat', intro: ['카게로서 선다.'] },
  { id: 'ch28_relay', title: '교대 · 스쿠나', enemy: e.sukuna_final, mode: 'survive', turns: 8, firstStrikeIf: 'aesthetic >= 8',
    intro: ['정해진 8턴을 버티고 다음 술사에게 넘겨라.', '미학이 8 이상이면 첫 일격 한 번만 기습으로 들어간다.'] },
  { id: 'ch28_relay_nanami', title: '교대 · 나나미와 함께', enemy: e.sukuna_final, mode: 'survive', turns: 6, allies: ['nanami'], firstStrikeIf: 'aesthetic >= 8',
    intro: ['나나미가 정면을 막는다. 6턴.'] },
  { id: 'ch28_relay_choso', title: '교대 · 쵸소와 함께', enemy: e.sukuna_final, mode: 'survive', turns: 6, allies: ['choso'], firstStrikeIf: 'aesthetic >= 8',
    intro: ['쵸소의 피가 시야를 가린다. 6턴.'] },
  { id: 'ch29_line', title: '완성된 선', enemy: e.sukuna_last, mode: 'defeat', cannotLose: true, noVow: true, allies: ['itadori'],
    intro: ['이타도리에게 반 박자를 만들어라. 예술적 일격으로 끝내면 「완성」에 가까워진다.'] },
];
// 참고: 'sister' 는 인물 목록에 없다. 인물 목록에 { id: 'sister', name: '언니', color: '#5b4a6b', support: '언니가 같은 각도로 칼을 겹쳤다.' } 를 추가한다.
