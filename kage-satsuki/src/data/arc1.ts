// 1차 아크: 챕터 1~7 (프롤로그 ~ 교류회)
// 기획 대사는 그대로, 빈 곳은 같은 톤의 짧은 오리지널 대사로 채우고 // TODO 대사 검수 를 달았다.
// 원작 장면은 "무슨 일이 일어났는지"만 따라가고 원작 대사는 쓰지 않는다.

import type { Node, RouteCharId, Scene } from '../engine/types';

// ───────── 작은 도우미 ─────────

const say = (speaker: string, text: string): Node => ({ type: 'line', speaker, text });
const think = (text: string): Node => ({ type: 'line', speaker: '사츠키', text, inner: true });
const narr = (text: string): Node => ({ type: 'line', speaker: '', text });
const go = (scene: string): Node => ({ type: 'goto', scene });

const ROUTE: RouteCharId[] = ['itadori', 'fushiguro', 'kugisaki', 'maki', 'gojo'];

/** 호감도 1위 인물별 짧은 장면 5종 → 모두 next 로 합류 */
function byTop(
  id: string,
  chapter: number,
  title: string,
  bg: string,
  variants: Record<RouteCharId, Node[]>,
  next: string,
): Scene[] {
  return [
    {
      id,
      chapter,
      title,
      bg,
      nodes: [{ type: 'branch', cases: ROUTE.map((c) => ({ if: `topChar == '${c}'`, goto: `${id}_${c}` })), else: `${id}_gojo` }],
    },
    ...ROUTE.map((c) => ({ id: `${id}_${c}`, chapter, title, bg, nodes: [...variants[c], go(next)] })),
  ];
}

/** 1위 인물별 × 성향(고전 쪽 / 가문 쪽) 장면 10종 */
function byTopTone(
  id: string,
  chapter: number,
  title: string,
  bg: string,
  variants: Record<RouteCharId, { school: Node[]; clan: Node[] }>,
  next: string,
): Scene[] {
  const scenes: Scene[] = [];
  const split: Record<RouteCharId, Node[]> = {} as never;
  for (const c of ROUTE) {
    split[c] = [{ type: 'branch', cases: [{ if: 'alignment >= 0', goto: `${id}_${c}_school` }], else: `${id}_${c}_clan` }];
    scenes.push(
      { id: `${id}_${c}_school`, chapter, title, bg, nodes: [...variants[c].school, go(next)] },
      { id: `${id}_${c}_clan`, chapter, title, bg, nodes: [...variants[c].clan, go(next)] },
    );
  }
  // byTop 이 만드는 장면은 branch 뒤에 go(next) 가 붙지만 branch 에서 먼저 이동하므로 닿지 않는다
  return [...byTop(id, chapter, title, bg, split, next), ...scenes];
}

// ───────── 챕터 1. 프롤로그 ─────────

const CH1: Scene[] = [
  {
    id: 'ch01_p1',
    chapter: 1,
    title: '프롤로그 · 칼을 차는 새벽',
    bg: 'kage_dawn',
    nodes: [
      narr('카게 저택, 새벽. 다도와 서예 수업이 끝나면 목검을 쥔다. 열일곱 해 동안 하루도 거른 적 없는 순서다.'), // TODO 대사 검수
      narr('훈련이 끝날 무렵, 가주가 사츠키를 불렀다.'), // TODO 대사 검수
      say('가주', '주술고전에 들어가라. 스쿠나의 그릇이 그곳에 있다.'), // TODO 대사 검수
      say('가주', '그릇을 감시하고, 명이 떨어지면 처리해라. 의뢰는 위에서 왔다.'), // TODO 대사 검수
      think('위. 주술계 상층부 중 누군가. 이름은 묻지 않는 것이 이 집의 예의다.'), // TODO 대사 검수
      narr('가주가 칼 한 자루를 내민다. 콘크리트도 벤다는, 가문에 대대로 내려온 카타나.'), // TODO 대사 검수
      say('가주', '사츠키. 칼은 아름답게 휘두르는 것이 아니다. 끝나 있게 하는 것이다.'),
      think('그렇다면 아버지, 끝나는 순간이 아름다우면 안 되는 건가요.'),
      narr('사츠키는 처음으로 그 칼을 허리에 찼다.'), // TODO 대사 검수
      go('ch01_p2'),
    ],
  },
  {
    id: 'ch01_p2',
    chapter: 1,
    title: '프롤로그 · 정문',
    bg: 'school_gate',
    nodes: [
      narr('도쿄 주술고전 정문. 눈을 가린 키 큰 남자가 손을 흔들고 있다.'), // TODO 대사 검수
      say('고죠', '어서 와~. 카게네 둘째지? 소문은 들었어. 이것저것.'), // TODO 대사 검수
      think('웃고 있지만, 무언가 알고 있는 얼굴이다.'), // TODO 대사 검수
      {
        type: 'choice',
        prompt: '고죠에게 첫인사를 한다.',
        options: [
          {
            label: '"카게 가의 차녀, 사츠키입니다. 신세 지겠습니다."',
            effect: { affection: { gojo: 5 }, choice: { greeting: 'polite' } },
          },
          {
            label: '"교복이 별로네요. 소매선이 둔해요."',
            effect: { affection: { gojo: 10 }, alignment: 5, choice: { greeting: 'honest' } },
          },
          {
            label: '(대답 없이 그의 눈가리개만 응시한다)',
            effect: { alignment: -10, choice: { greeting: 'wary' } },
          },
        ],
      },
      {
        type: 'branch',
        cases: [
          { if: "choices.greeting == 'polite'", goto: 'ch01_p2_polite' },
          { if: "choices.greeting == 'honest'", goto: 'ch01_p2_honest' },
        ],
        else: 'ch01_p2_wary',
      },
    ],
  },
  {
    id: 'ch01_p2_polite',
    chapter: 1,
    title: '프롤로그 · 정문',
    bg: 'school_gate',
    nodes: [say('고죠', '오, 반듯하네. 반듯한 애들이 제일 무서운 법인데.'), go('ch01_p3')], // TODO 대사 검수
  },
  {
    id: 'ch01_p2_honest',
    chapter: 1,
    title: '프롤로그 · 정문',
    bg: 'school_gate',
    nodes: [say('고죠', '하하! 첫마디가 그거야? 마음에 들었어. 수선은 알아서 해.'), go('ch01_p3')], // TODO 대사 검수
  },
  {
    id: 'ch01_p2_wary',
    chapter: 1,
    title: '프롤로그 · 정문',
    bg: 'school_gate',
    nodes: [say('고죠', '…응, 그 눈. 집에서 잘 배웠네. 여기선 좀 풀어도 돼.'), go('ch01_p3')], // TODO 대사 검수
  },
  {
    id: 'ch01_p3',
    chapter: 1,
    title: '프롤로그 · 그릇',
    bg: 'school_gate',
    nodes: [
      narr('복도 끝에서 분홍 머리 소년이 먼저 다가왔다. 감시 대상. 스쿠나의 그릇.'), // TODO 대사 검수
      say('이타도리', '너 칼 들고 다녀? 무거워 보인다. 들어줄까?'),
      say('사츠키', '…쇄골의 각도가 좋네. 무게 중심도. 아, 미안. 칼은 남한테 안 맡겨.'),
      say('이타도리', '쇄골? 어… 칭찬이지? 칭찬으로 들을게!'), // TODO 대사 검수
      think('이기는 건 쉽다. 내가 원하는 건, 상대가 쓰러진 뒤에도 그 선이 남아 있는 일격이다.'),
      go('ch01_p4'),
    ],
  },
  {
    id: 'ch01_p4',
    chapter: 1,
    title: '프롤로그 · 동기',
    bg: 'school_gate',
    nodes: [
      narr('검은 머리 소년과, 짐이 많은 소녀가 합류했다. 1학년은 이걸로 넷.'), // TODO 대사 검수
      say('후시구로', '후시구로다. …카게 가문이면, 주술사 집안이지.'), // TODO 대사 검수
      say('사츠키', '응. 칼 쓰는 집.'), // TODO 대사 검수
      say('쿠기사키', '쿠기사키 노바라. 넷 중에 여자가 둘이라 다행이네. 너, 옷 보는 눈은 있어 보이는데?'), // TODO 대사 검수
      say('사츠키', '네 코트, 어깨선이 예뻐.'), // TODO 대사 검수
      say('쿠기사키', '…합격.'), // TODO 대사 검수
      think('감시 대상 하나, 그 옆의 둘. 넷이서 지내게 될 곳.'), // TODO 대사 검수
      go('tr_p1'),
    ],
  },
];

// ───────── 챕터 2. 첫 임무 ─────────

const CH2: Scene[] = [
  {
    id: 'ch02_01',
    chapter: 2,
    title: '첫 임무 · 롯폰기',
    bg: 'city_day',
    nodes: [
      narr('고죠가 1학년 넷을 데리고 시내로 나왔다. 쿠기사키는 도쿄 거리에 들떠 있다.'), // TODO 대사 검수
      say('쿠기사키', '저기 저 가게! 끝나면 무조건 들를 거야!'), // TODO 대사 검수
      narr('사츠키는 쇼윈도의 기모노 원단 앞에서 걸음이 느려졌다.'),
      think('저 남색, 접히는 자리에서 색이 한 번 죽는다. 좋은 염색이야.'), // TODO 대사 검수
      say('고죠', '자, 조 편성! 유지는 혼자 실습, 노바라랑 사츠키는 건물 반대편. 메구미는 나랑 구경.'), // TODO 대사 검수
      narr('롯폰기 외곽의 폐건물. 사츠키와 쿠기사키는 뒷문으로 들어갔다.'), // TODO 대사 검수
      narr('계단참에서 주령 여럿이 쿠기사키를 둘러쌌다.'), // TODO 대사 검수
      {
        type: 'choice',
        prompt: '쿠기사키가 둘러싸였다.',
        options: [
          { label: '"뒤는 내가 맡을게." (함께 싸운다)', effect: { affection: { kugisaki: 10 }, alignment: 5, choice: { ch2: 'together' } } },
          { label: '은기척골로 사라져 주령 본체만 노린다 (혼자 처리)', effect: { aesthetic: 1, affection: { kugisaki: -5 }, choice: { ch2: 'alone' } } },
        ],
      },
      { type: 'branch', cases: [{ if: "choices.ch2 == 'alone'", goto: 'ch02_alone' }], else: 'ch02_together' },
    ],
  },
  {
    id: 'ch02_together',
    chapter: 2,
    title: '첫 임무 · 폐건물',
    bg: 'ruin',
    nodes: [say('쿠기사키', '좋아, 등 맡긴다!'), go('ch02_battle')], // TODO 대사 검수
  },
  {
    id: 'ch02_alone',
    chapter: 2,
    title: '첫 임무 · 폐건물',
    bg: 'ruin',
    nodes: [
      narr('사츠키의 기척이 계단참에서 지워졌다.'), // TODO 대사 검수
      say('쿠기사키', '말이라도 하고 사라져!'),
      go('ch02_battle'),
    ],
  },
  {
    id: 'ch02_battle',
    chapter: 2,
    title: '첫 임무 · 폐건물',
    bg: 'ruin',
    nodes: [
      { type: 'battle', battleId: 'ch2_tutorial', record: 'ch2', goto: {} },
      say('쿠기사키', '너 방금 어디 갔다 온 거야? 기척이 아예 없었잖아.'),
      say('사츠키', '집안 기술이야. …방금 그 주령, 베인 단면이 별로였어. 다음엔 더 깨끗하게 할게.'),
      say('쿠기사키', '그걸 신경 쓰는 거야? …뭐, 나도 못 끝낸 일은 싫어하니까 이해는 해.'),
      go('tr_p2'),
    ],
  },
];

// ───────── 챕터 3. 소년원 ─────────

const CH3: Scene[] = [
  {
    id: 'ch03_01',
    chapter: 3,
    title: '소년원',
    bg: 'detention',
    nodes: [
      narr('소년원에 특급 주령이 나타났다. 이타도리, 후시구로, 쿠기사키가 투입됐다.'), // TODO 대사 검수
      narr('사츠키는 외곽 경계 지원으로 따로 배치됐다. 휴대전화가 짧게 울린다. 가문이다.'), // TODO 대사 검수
      say('가주', '그릇이 통제를 잃으면 그 자리에서 끝내라.'),
      think('네, 라고 대답하는 데 반 박자가 걸렸다.'), // TODO 대사 검수
      narr('장막 바깥으로 하급 주령이 흘러나온다.'), // TODO 대사 검수
      { type: 'battle', battleId: 'ch3_outer', goto: {} },
      narr('정리를 끝냈을 때, 건물 안쪽의 공기가 통째로 바뀌었다.'), // TODO 대사 검수
      narr('현장에 도착했다. 이타도리의 몸으로 서 있는 것은, 이타도리가 아니었다. 그 앞에 후시구로가 있다.'), // TODO 대사 검수
      think('통제를 잃었다. 명령의 조건이 채워졌다.'), // TODO 대사 검수
      {
        type: 'choice',
        prompt: '스쿠나가 서 있다.',
        options: [
          { label: '칼을 뽑는다', effect: { alignment: -20, affection: { itadori: -10 }, choice: { juvenile: 'sword' } } },
          { label: '후시구로를 끌어내 거리를 벌린다', effect: { alignment: 15, affection: { fushiguro: 15 }, choice: { juvenile: 'save_fushiguro' } } },
          { label: '숨어서 지켜본다', effect: { choice: { juvenile: 'watch' } } },
        ],
      },
      {
        type: 'branch',
        cases: [
          { if: "choices.juvenile == 'sword'", goto: 'ch03_sword' },
          { if: "choices.juvenile == 'save_fushiguro'", goto: 'ch03_save' },
        ],
        else: 'ch03_watch',
      },
    ],
  },
  {
    id: 'ch03_sword',
    chapter: 3,
    title: '소년원 · 칼',
    bg: 'detention',
    nodes: [
      narr('칼이 칼집을 떠나는 소리. 붉은 눈이 사츠키 쪽으로 돌아간다.'), // TODO 대사 검수
      { type: 'battle', battleId: 'ch3_sukuna', record: 'ch3', goto: {} },
      { type: 'branch', cases: [{ if: 'flags.if_black', goto: 'ch03_black' }], else: 'ch03_result' },
    ],
  },
  {
    id: 'ch03_black',
    chapter: 3,
    title: '소년원 · 선',
    bg: 'detention',
    nodes: [
      narr('칼끝이 지나간 자리, 스쿠나의 뺨에 얕은 선 하나.'), // TODO 대사 검수
      say('스쿠나', '보이지 않는 칼이라. 재주는 좋군, 계집. 그 선이 마음에 든다면 기억해 두지.'),
      go('ch03_result'),
    ],
  },
  {
    id: 'ch03_save',
    chapter: 3,
    title: '소년원 · 후퇴',
    bg: 'detention',
    nodes: [
      narr('사츠키는 후시구로의 팔을 잡아끌었다. 거리를 벌려야 한다.'), // TODO 대사 검수
      { type: 'battle', battleId: 'ch3_sukuna_easy', record: 'ch3', goto: {} },
      go('ch03_result'),
    ],
  },
  {
    id: 'ch03_watch',
    chapter: 3,
    title: '소년원 · 그늘',
    bg: 'detention',
    nodes: [
      narr('사츠키는 기척을 지운 채 벽 그늘에 섰다. 칼자루에 얹은 손은 끝내 움직이지 않았다.'), // TODO 대사 검수
      think('아직 판단할 수 없다.'),
      go('ch03_result'),
    ],
  },
  {
    id: 'ch03_result',
    chapter: 3,
    title: '소년원 · 끝',
    bg: 'veil',
    nodes: [
      narr('그리고 이타도리 유지는 죽었다. 그렇게 처리되었다.'), // TODO 대사 검수
      think('끝내라고 했다. 그런데 끝은 내가 낸 게 아니었다. 이렇게 엉망인 마지막이라니, 그 애한테는 어울리지 않아.'),
      {
        type: 'branch',
        cases: [
          { if: "choices.juvenile == 'sword'", goto: 'ch03_fushi_sword' },
          { if: "choices.juvenile == 'save_fushiguro'", goto: 'ch03_fushi_save' },
        ],
        else: 'ch03_end',
      },
    ],
  },
  {
    id: 'ch03_fushi_sword',
    chapter: 3,
    title: '소년원 · 끝',
    bg: 'veil',
    nodes: [say('후시구로', '…카게. 방금 누구를 베려고 했어.'), go('ch03_end')],
  },
  {
    id: 'ch03_fushi_save',
    chapter: 3,
    title: '소년원 · 끝',
    bg: 'veil',
    nodes: [say('후시구로', '고마워. 근데 다음엔 너도 같이 도망쳐.'), go('ch03_end')],
  },
  {
    id: 'ch03_end',
    chapter: 3,
    title: '소년원 · 끝',
    bg: 'veil',
    nodes: [
      think('안도인지 실망인지, 이름 붙일 수 없는 감정이 칼자루에 남아 있었다.'), // TODO 대사 검수
      go('tr_p3'),
    ],
  },
];

// ───────── 챕터 4. 공백기 ─────────

const CH4: Scene[] = [
  {
    id: 'ch04_01',
    chapter: 4,
    title: '공백기',
    bg: 'training',
    nodes: [
      narr('교류회 참가가 정해지고, 2학년 선배들과 합동 훈련이 시작됐다. 빈자리 하나 때문에 1학년들은 말수가 줄었다.'), // TODO 대사 검수
      narr('교토 쪽 학생들이 찾아왔다. 후시구로와 쿠기사키와 부딪치는 소리가 운동장 끝까지 들린다.'), // TODO 대사 검수
      say('마이', '어머, 마키. 아직도 그 안경 없인 아무것도 못 보는 거야? 집안 망신이 따로 없네.'), // TODO 대사 검수
      {
        type: 'choice',
        prompt: '마이가 마키를 비웃는다.',
        options: [
          { label: '"그 말투, 보기 흉해요." (맞선다)', effect: { affection: { maki: 10, kugisaki: 5 }, choice: { ch4_mai: 'confront' } } },
          { label: '무시하고 마이의 자세와 습관만 관찰한다', effect: { aesthetic: 1, choice: { ch4_mai: 'observe' } } },
        ],
      },
      { type: 'branch', cases: [{ if: "choices.ch4_mai == 'confront'", goto: 'ch04_confront' }], else: 'ch04_observe' },
    ],
  },
  {
    id: 'ch04_confront',
    chapter: 4,
    title: '공백기',
    bg: 'training',
    nodes: [
      say('마이', '…뭐야, 이 애.'), // TODO 대사 검수
      say('마키', '신경 꺼. …근데 고맙다.'), // TODO 대사 검수
      go('ch04_spar'),
    ],
  },
  {
    id: 'ch04_observe',
    chapter: 4,
    title: '공백기',
    bg: 'training',
    nodes: [
      think('웃을 때 왼쪽 어깨가 먼저 올라간다. 총을 뽑는 손도 왼쪽이겠지.'), // TODO 대사 검수
      go('ch04_spar'),
    ],
  },
  {
    id: 'ch04_spar',
    chapter: 4,
    title: '공백기 · 대련',
    bg: 'training',
    nodes: [
      say('마키', '카게. 한 판 하자. 집안 기술 쓰는 거, 한번 보고 싶었거든.'), // TODO 대사 검수
      think('마키 선배는 주력이 거의 없다. 기척을 지워도, 몸으로 읽힐지 모른다.'), // TODO 대사 검수
      {
        type: 'choice',
        prompt: '대련 방식',
        options: [
          { label: '은기척골을 쓴다', effect: { affection: { maki: -5 }, aesthetic: 1, choice: { ch4_spar: 'stealth' } }, goto: 'ch04_spar_stealth' },
          { label: '칼 하나로만 겨룬다', effect: { choice: { ch4_spar: 'sword' } }, goto: 'ch04_spar_sword' },
        ],
      },
    ],
  },
  {
    id: 'ch04_spar_stealth',
    chapter: 4,
    title: '공백기 · 대련',
    bg: 'training',
    nodes: [
      { type: 'battle', battleId: 'ch4_maki', goto: {} },
      say('마키', '그거 반칙 아냐?'),
      say('사츠키', '집안 기술이에요. 선배도 보고 싶다고 했잖아요.'), // TODO 대사 검수
      go('ch04_night'),
    ],
  },
  {
    id: 'ch04_spar_sword',
    chapter: 4,
    title: '공백기 · 대련',
    bg: 'training',
    nodes: [
      { type: 'battle', battleId: 'ch4_maki_sword', record: 'ch4_maki', goto: { lose: 'ch04_sword_lose' } },
      { type: 'effect', effect: { affection: { maki: 15 } } },
      say('마키', '…칼만으로 나한테 이겼다고? 다음엔 안 봐준다.'), // TODO 대사 검수
      go('ch04_night'),
    ],
  },
  {
    id: 'ch04_sword_lose',
    chapter: 4,
    title: '공백기 · 대련',
    bg: 'training',
    nodes: [
      { type: 'effect', effect: { affection: { maki: 5 } } },
      say('마키', '정직하게 덤빈 건 마음에 든다. 또 와.'), // TODO 대사 검수
      go('ch04_night'),
    ],
  },
  ...byTop(
    'ch04_night',
    4,
    '공백기 · 밤',
    'night_room',
    {
      itadori: [
        narr('기숙사 방. 해부학 도감 위로, 사츠키는 무심코 쇄골 하나를 그리고 있었다.'), // TODO 대사 검수
        think('…그 애 쇄골이다. 이제 볼 수 없는.'), // TODO 대사 검수
      ],
      fushiguro: [
        narr('기숙사 방. 해부학 도감을 넘기며 마키의 근육 움직임을 스케치하고 있는데, 문이 열렸다.'),
        say('후시구로', '불이 켜져 있길래. …그거, 사람 근육이냐.'), // TODO 대사 검수
        say('사츠키', '응. 베기 전에 알아 두면, 덜 추해져.'), // TODO 대사 검수
        say('후시구로', '…너무 늦게까지 하지 마.'), // TODO 대사 검수
      ],
      kugisaki: [
        narr('기숙사 방. 해부학 도감을 넘기며 마키의 근육 움직임을 스케치하고 있는데, 문이 열렸다.'),
        say('쿠기사키', '야, 과자 남은 거… 뭐야 이 그림. 징그럽게 잘 그렸네.'), // TODO 대사 검수
        say('사츠키', '징그러운 건 빼고, 잘 그렸다는 것만 들을게.'), // TODO 대사 검수
      ],
      maki: [
        narr('기숙사 방. 해부학 도감을 넘기며 마키의 근육 움직임을 스케치하고 있는데, 문이 열렸다.'),
        say('마키', '너, 칼 휘두를 때 꼭 그림 그리는 것 같다.'),
        say('사츠키', '맞아요. 선배 칼끝은 붓으로 치면 너무 굵어요. 그래도 힘이 있어서 좋아요.'),
        say('마키', '칭찬이냐 그거?'),
      ],
      gojo: [
        narr('기숙사 방. 해부학 도감을 넘기며 마키의 근육 움직임을 스케치하고 있는데, 창문이 열렸다.'),
        say('고죠', '야근하는 학생 발견~. 오, 근육 그림? 선생님 것도 그려 줄래?'), // TODO 대사 검수
        say('사츠키', '선생님은 눈을 가려서 표정을 못 그려요.'), // TODO 대사 검수
        say('고죠', '그거 꽤 아픈 지적이다.'), // TODO 대사 검수
      ],
    },
    'tr_p4',
  ),
];

// ───────── 챕터 5. 죽은 그릇이 살아 있다 ─────────

const CH5: Scene[] = [
  {
    id: 'ch05_01',
    chapter: 5,
    title: '죽은 그릇이 살아 있다',
    bg: 'kage_room',
    nodes: [
      say('정보원', '아가씨. 죽었다는 그릇과 꼭 닮은 소년을 봤습니다.'), // TODO 대사 검수
      think('죽었다. 그렇게 처리되었다. …처리된 것과 죽은 것은 다르다.'), // TODO 대사 검수
      narr('사츠키는 은기척골로 기척을 지우고 그 소년을 따라갔다.'), // TODO 대사 검수
      narr('살아 있었다. 이타도리는 처음 보는 소년과 웃으며 이야기하고 있었다.'), // TODO 대사 검수
      narr('은기척골이 풀린 순간, 등 뒤에 누군가 서 있었다.'), // TODO 대사 검수
      say('고죠', '숨는 솜씨 좋네. 근데 나한텐 다 보여. 자, 이제 어쩔래? 집에 편지 쓸 거야?'),
      say('사츠키', '…선생님은 제가 뭘 하길 바라세요?'),
      say('고죠', '글쎄. 네 칼이 누구 그림을 그리는지는 네가 정해야지.'),
      {
        type: 'choice',
        prompt: '이타도리가 살아 있다는 사실을',
        options: [
          { label: '가문에 보고한다', effect: { alignment: -20, affection: { gojo: -10 }, choice: { report: 'report' } } },
          { label: '숨긴다', effect: { alignment: 20, affection: { gojo: 10, itadori: 10 }, choice: { report: 'hide' } } },
        ],
      },
      { type: 'branch', cases: [{ if: "choices.report == 'report'", goto: 'ch05_report' }], else: 'ch05_hide' },
    ],
  },
  {
    id: 'ch05_report',
    chapter: 5,
    title: '죽은 그릇이 살아 있다',
    bg: 'kage_room',
    nodes: [
      narr('짧은 보고서 한 장. 쓰는 데 걸린 시간보다 봉투를 닫는 데 걸린 시간이 길었다.'), // TODO 대사 검수
      go('ch05_sister'),
    ],
  },
  {
    id: 'ch05_hide',
    chapter: 5,
    title: '죽은 그릇이 살아 있다',
    bg: 'night_room',
    nodes: [
      say('사츠키', '못 봤어요. 아무것도.'), // TODO 대사 검수
      say('고죠', '응. 나도 아무것도 못 봤어.'), // TODO 대사 검수
      go('ch05_sister'),
    ],
  },
  {
    id: 'ch05_sister',
    chapter: 5,
    title: '언니',
    bg: 'kage_room',
    nodes: [
      narr('며칠 뒤, 가문의 장녀가 직접 찾아왔다. 사츠키의 언니.'), // TODO 대사 검수
      say('언니', '학교는 재미있니, 사츠키. 칼 쥐는 손이 조금 부드러워진 것 같은데.'), // TODO 대사 검수
      say('사츠키', '손목이 풀린 거예요. 좋은 쪽으로.'), // TODO 대사 검수
      say('언니', '그래? 아버지는 결과만 보셔. 나는 과정도 보고.'), // TODO 대사 검수
      think('언니는 칼을 뽑지 않고도 사람을 베는 법을 안다.'), // TODO 대사 검수
      {
        type: 'branch',
        cases: [{ if: "choices.report == 'hide' && affection.itadori >= 40 && aesthetic >= 3", goto: 'ch05_if' }],
        else: 'ch05_canon',
      },
    ],
  },
  {
    id: 'ch05_canon',
    chapter: 5,
    title: '전해 들은 일',
    bg: 'night_room',
    nodes: [
      narr('그 소년의 일은 비극으로 끝났다고 했다. 사츠키는 그것을 전해 들었을 뿐이다.'), // TODO 대사 검수
      think('내가 거기 있었다면, 무엇이 달라졌을까. …아무것도 안 달라졌을지도.'), // TODO 대사 검수
      go('tr_p5'),
    ],
  },
  {
    id: 'ch05_if',
    chapter: 5,
    title: 'IF · 잔예',
    bg: 'alley',
    nodes: [
      narr('이타도리를 미행하던 길, 그 소년의 집 근처에 낯선 잔예가 남아 있었다.'), // TODO 대사 검수
      think('아름답지 않은 손길이다. 사람을 사람이 아닌 모양으로 빚은 흔적.'), // TODO 대사 검수
      {
        type: 'choice',
        prompt: '이 잔예를',
        options: [
          { label: '이타도리에게 알린다', effect: { affection: { itadori: 10 }, choice: { ch5_if: 'tell' } } },
          { label: '혼자 확인한다', effect: { choice: { ch5_if: 'alone' } } },
        ],
      },
      { type: 'battle', battleId: 'ch5_junpei', goto: { lose: 'ch05_if_lose' } },
      { type: 'effect', effect: { flag: { if_junpei: true } } },
      narr('함정이 무너졌다. 그 소년은 그날, 학교로 가지 않았다.'), // TODO 대사 검수
      think('끝을 하나 바꿨다. 이번 선은, 꽤 마음에 든다.'), // TODO 대사 검수
      go('tr_p5'),
    ],
  },
  {
    id: 'ch05_if_lose',
    chapter: 5,
    title: 'IF · 잔예',
    bg: 'alley',
    nodes: [
      narr('막지 못했다. 일은 결국, 들었던 그대로 흘러갔다.'), // TODO 대사 검수
      go('ch05_canon'),
    ],
  },
];

// ───────── 챕터 6. 교류회 1일차 ─────────

const CH6: Scene[] = [
  {
    id: 'ch06_01',
    chapter: 6,
    title: '교류회 1일차',
    bg: 'forest',
    nodes: [
      narr('도쿄·교토 자매학교 교류회. 숲에 풀어 둔 주령을 먼저 퇴치하는 쪽이 이기는 단체전.'), // TODO 대사 검수
      narr('개막 직전, 고죠가 상자 하나를 끌고 왔다. 상자에서 나온 것은 죽었다던 이타도리였다.'), // TODO 대사 검수
      { type: 'branch', cases: [{ if: "choices.report == 'hide'", goto: 'ch06_reveal_hide' }], else: 'ch06_reveal_report' },
    ],
  },
  {
    id: 'ch06_reveal_hide',
    chapter: 6,
    title: '교류회 1일차',
    bg: 'forest',
    nodes: [
      { type: 'effect', effect: { affection: { itadori: 5 } } },
      narr('모두가 소리를 지르는 사이, 사츠키만 놀라지 않았다. 이타도리가 그걸 봤다.'), // TODO 대사 검수
      say('이타도리', '…너, 알고 있었지? 고마워. 말 안 해 줘서.'), // TODO 대사 검수
      go('ch06_order'),
    ],
  },
  {
    id: 'ch06_reveal_report',
    chapter: 6,
    title: '교류회 1일차',
    bg: 'forest',
    nodes: [narr('모두가 소리를 지른다. 사츠키는 같이 놀란 척을 했다.'), go('ch06_order')], // TODO 대사 검수
  },
  {
    id: 'ch06_order',
    chapter: 6,
    title: '가문의 명령',
    bg: 'forest',
    nodes: [
      narr('휴대전화에 짧은 문장이 떴다. 교토 측 일부가 단체전 중에 그릇을 제거하려 한다는 정보와 함께.'), // TODO 대사 검수
      { type: 'branch', cases: [{ if: "choices.report == 'report'", goto: 'ch06_order_must' }], else: 'ch06_order_watch' },
    ],
  },
  {
    id: 'ch06_order_must',
    chapter: 6,
    title: '가문의 명령',
    bg: 'forest',
    nodes: [say('가주', '그 혼란을 틈타 끝내라. 반드시.'), go('ch06_choice')], // TODO 대사 검수
  },
  {
    id: 'ch06_order_watch',
    chapter: 6,
    title: '가문의 명령',
    bg: 'forest',
    nodes: [say('가주', '그 혼란을 틈타 끝내라. 상황을 보고.'), go('ch06_choice')], // TODO 대사 검수
  },
  {
    id: 'ch06_choice',
    chapter: 6,
    title: '가문의 명령',
    bg: 'forest',
    nodes: [
      {
        type: 'choice',
        prompt: '가문의 최종 명령',
        options: [
          { label: '명령을 따른다', effect: { alignment: -25, choice: { ch6_order: 'obey' } } },
          { label: '명령을 거부하고 팀 작전에 집중한다', effect: { alignment: 15, choice: { ch6_order: 'refuse' } } },
          { label: '교토 측의 제거 시도를 막으러 간다', effect: { alignment: 25, affection: { itadori: 10, fushiguro: 5 }, choice: { ch6_order: 'stop' } } },
        ],
      },
      go('ch06_top'),
    ],
  },
  ...byTop(
    'ch06_top',
    6,
    '교류회 1일차',
    'forest',
    {
      itadori: [
        say('이타도리', '카게! 어디 가? …표정 무섭다. 같이 가자.'), // TODO 대사 검수
      ],
      fushiguro: [
        say('후시구로', '카게. 네가 어느 쪽으로 가든, 나중에 이유는 들을 거다.'), // TODO 대사 검수
      ],
      kugisaki: [
        say('쿠기사키', '야, 혼자 사라지지 말랬지. 가는 거면 끝까지 해.'), // TODO 대사 검수
      ],
      maki: [
        say('마키', '망설이면 칼끝이 흐려진다. 정했으면 가.'), // TODO 대사 검수
      ],
      gojo: [
        narr('나무 위에서 고죠가 손만 흔들었다. 아무 말도 하지 않는 게, 오히려 무거웠다.'), // TODO 대사 검수
      ],
    },
    'ch06_miwa',
  ),
  {
    id: 'ch06_miwa',
    chapter: 6,
    title: '교류회 · 원',
    bg: 'forest',
    nodes: [
      narr('숲길에서 교토의 검사가 앞을 막았다. 미와 카스미.'), // TODO 대사 검수
      say('미와', '안 보여도 상관없어요. 여기 들어오면 베니까요!'),
      say('사츠키', '좋은 원이네. 그럼 나는 원 밖에서 선을 그을게.'),
      { type: 'battle', battleId: 'ch6', goto: {} },
      {
        type: 'branch',
        cases: [
          { if: "battles.ch6 == 'perfect'", goto: 'ch06_miwa_perfect' },
          { if: "battles.ch6 == 'win'", goto: 'ch06_miwa_win' },
        ],
        else: 'ch06_miwa_lose',
      },
    ],
  },
  {
    id: 'ch06_miwa_perfect',
    chapter: 6,
    title: '교류회 · 원',
    bg: 'forest',
    nodes: [
      { type: 'effect', effect: { aesthetic: 3 } },
      think('원 안에 선 하나. 지워지지 않는 선.'), // TODO 대사 검수
      go('ch06_attack'),
    ],
  },
  {
    id: 'ch06_miwa_win',
    chapter: 6,
    title: '교류회 · 원',
    bg: 'forest',
    nodes: [{ type: 'effect', effect: { aesthetic: 1 } }, think('이겼다. 하지만 아직 덜 그렸다.'), go('ch06_attack')], // TODO 대사 검수
  },
  {
    id: 'ch06_miwa_lose',
    chapter: 6,
    title: '교류회 · 원',
    bg: 'forest',
    nodes: [say('미와', '…죄송해요, 진짜로 들어오실 줄은!'), go('ch06_attack')], // TODO 대사 검수
  },
  {
    id: 'ch06_attack',
    chapter: 6,
    title: '장막',
    bg: 'veil',
    nodes: [
      narr('그때, 하늘이 검게 닫혔다. 장막. 특급 주령들의 습격이었다.'), // TODO 대사 검수
      narr('학생들은 각자 있던 자리에서 싸우기 시작했다.'), // TODO 대사 검수
      {
        type: 'branch',
        cases: [{ if: "alignment >= 20 || battles.ch4_maki == 'win' || battles.ch4_maki == 'perfect'", goto: 'ch06_vault' }],
        else: 'ch06_end',
      },
    ],
  },
  {
    id: 'ch06_vault',
    chapter: 6,
    title: 'IF · 보관실',
    bg: 'veil',
    nodes: [
      narr('은기척골로 숲을 빠져나가던 사츠키는, 장막 틈으로 고전 깊은 곳에 스며드는 낯선 주력을 감지했다.'), // TODO 대사 검수
      {
        type: 'choice',
        prompt: '낯선 주력을',
        options: [
          { label: '따라간다', goto: 'ch06_vault_fight' },
          { label: '동료들 곁으로 돌아간다', goto: 'ch06_end' },
        ],
      },
    ],
  },
  {
    id: 'ch06_vault_fight',
    chapter: 6,
    title: 'IF · 보관실',
    bg: 'veil',
    nodes: [
      { type: 'battle', battleId: 'ch6_vault', goto: { lose: 'ch06_vault_lose' } },
      { type: 'effect', effect: { flag: { if_vault: true } } },
      narr('침입자는 물러났다. 보관실 안쪽 상자 몇 개가, 제자리에 남았다.'), // TODO 대사 검수
      go('ch06_end'),
    ],
  },
  {
    id: 'ch06_vault_lose',
    chapter: 6,
    title: 'IF · 보관실',
    bg: 'veil',
    nodes: [narr('놓쳤다. 무엇을 가져갔는지는, 나중에야 알게 된다.'), go('ch06_end')], // TODO 대사 검수
  },
  {
    id: 'ch06_end',
    chapter: 6,
    title: '장막',
    bg: 'veil',
    nodes: [narr('장막이 깨졌다. 고죠가 들어왔고, 습격은 그걸로 끝났다.'), go('ch07_01')], // TODO 대사 검수
  },
];

// ───────── 챕터 7. 교류회 2일차 · 1차 마무리 ─────────

const CH7: Scene[] = [
  {
    id: 'ch07_01',
    chapter: 7,
    title: '교류회 2일차',
    bg: 'field_day',
    nodes: [
      narr('습격의 여파로 2일차 개인전은 취소됐다. 대신 열린 건, 어째서인지 야구였다.'), // TODO 대사 검수
      say('쿠기사키', '왜 야구인데?!'), // TODO 대사 검수
      think('배트 휘두르는 궤적. 칼과 비슷한데, 끝이 둔하다. …나쁘지 않아.'), // TODO 대사 검수
      go('ch07_night'),
    ],
  },
  ...byTopTone(
    'ch07_night',
    7,
    '교류회 · 밤',
    'night_room',
    {
      itadori: {
        school: [say('이타도리', '다음엔 진짜 같이 임무 나가자. 이번엔 숨지 말고.'), say('사츠키', '…응. 약속.')], // TODO 대사 검수
        clan: [say('이타도리', '너, 가끔 나 볼 때 눈이 칼 같아.'), say('사츠키', '…기분 탓이야. 일찍 자.')], // TODO 대사 검수
      },
      fushiguro: {
        school: [say('후시구로', '다음 임무, 같이 하자고 위에 말해 둘게.'), say('사츠키', '그럼 뒤는 내가 맡을게.')], // TODO 대사 검수
        clan: [say('후시구로', '네 집안 일엔 안 묻는다. …아직은.'), say('사츠키', '고마워. 아직은.')], // TODO 대사 검수
      },
      kugisaki: {
        school: [say('쿠기사키', '다음 휴일에 그 원단 가게 가자. 네가 골라 줘.'), say('사츠키', '네 어깨선에 맞는 걸로.')], // TODO 대사 검수
        clan: [say('쿠기사키', '너 요즘 휴대폰만 보면 얼굴 굳더라.'), say('사츠키', '집이야. 신경 쓰지 마.')], // TODO 대사 검수
      },
      maki: {
        school: [say('마키', '다음 대련은 진짜로 한다. 도망치지 마.'), say('사츠키', '그때는 선배 칼끝도 그려 드릴게요.')], // TODO 대사 검수
        clan: [say('마키', '집이 무거우면 내려놔도 돼. 나도 그랬다.'), say('사츠키', '…저는 아직, 칼집에서 못 꺼냈어요.')], // TODO 대사 검수
      },
      gojo: {
        school: [say('고죠', '이번 학기 수고했어. 다음 학기엔 좀 더 어려운 숙제 줄게.'), say('사츠키', '그림 숙제면 좋겠어요.')], // TODO 대사 검수
        clan: [say('고죠', '집에 편지, 결국 썼구나. 뭐, 괜찮아. 아직 늦지 않았어.'), say('사츠키', '…무엇이요?')], // TODO 대사 검수
      },
    },
    'ch07_letter',
  ),
  {
    id: 'ch07_letter',
    chapter: 7,
    title: '가문의 편지',
    bg: 'night_room',
    nodes: [
      narr('가문에서 편지가 왔다.'), // TODO 대사 검수
      {
        type: 'branch',
        cases: [
          { if: "choices.ch6_order == 'obey'", goto: 'ch07_letter_praise' },
          { if: "choices.ch6_order == 'refuse'", goto: 'ch07_letter_warn' },
        ],
        else: 'ch07_letter_summon',
      },
    ],
  },
  {
    id: 'ch07_letter_praise',
    chapter: 7,
    title: '가문의 편지 · 칭찬',
    bg: 'night_room',
    nodes: [say('가주', '명을 따랐다고 들었다. 결과가 없어도, 그 마음가짐은 카게의 것이다.'), go('ch07_draw')], // TODO 대사 검수
  },
  {
    id: 'ch07_letter_warn',
    chapter: 7,
    title: '가문의 편지 · 경고',
    bg: 'night_room',
    nodes: [say('가주', '움직이지 않았다고 들었다. 칼을 녹슬게 두지 마라. 다음은 없다.'), go('ch07_draw')], // TODO 대사 검수
  },
  {
    id: 'ch07_letter_summon',
    chapter: 7,
    title: '가문의 편지 · 소환',
    bg: 'night_room',
    nodes: [say('가주', '집으로 와라. 네가 어느 쪽의 칼인지, 직접 묻겠다.'), go('ch07_draw')], // TODO 대사 검수
  },
  ...byTop(
    'ch07_draw',
    7,
    '한 장의 그림',
    'night_room',
    {
      itadori: [narr('편지를 접고, 사츠키는 그림을 한 장 그렸다. 웃고 있는 소년의 쇄골과 어깨.')], // TODO 대사 검수
      fushiguro: [narr('편지를 접고, 사츠키는 그림을 한 장 그렸다. 그림자 위에 선 소년의 옆얼굴.')], // TODO 대사 검수
      kugisaki: [narr('편지를 접고, 사츠키는 그림을 한 장 그렸다. 망치를 든 소녀의 손목.')], // TODO 대사 검수
      maki: [narr('편지를 접고, 사츠키는 그림을 한 장 그렸다. 봉을 휘두르는 선배의 등.')], // TODO 대사 검수
      gojo: [narr('편지를 접고, 사츠키는 그림을 한 장 그렸다. 눈가리개를 내린, 상상 속의 얼굴.')], // TODO 대사 검수
    },
    'ch07_end',
  ),
  {
    id: 'ch07_end',
    chapter: 7,
    title: '1차 결산',
    bg: 'night_room',
    nodes: [
      think('이 그림은, 아직 끝나지 않았다.'), // TODO 대사 검수
      { type: 'summary', title: '1차 아크 결산' },
      narr('— 2차 아크 「다리 밑의 소문」으로 이어집니다. —'), // TODO 대사 검수
      go('ch08_01'),
    ],
  },
];

export const ARC1_SCENES: Scene[] = [...CH1, ...CH2, ...CH3, ...CH4, ...CH5, ...CH6, ...CH7];

// ───────── 챕터 사이 육성 기간 (src/data/training.ts 의 PERIODS) ─────────

const bridge = (id: string, chapter: number, period: string, title: string, bg: string, next: string): Scene => ({
  id,
  chapter,
  title: `육성 · ${title}`,
  bg,
  nodes: [
    narr(`— ${title} —  다음 이야기까지 시간이 있다. 한 주씩 계획을 세우자.`),
    { type: 'training', period },
    go(next),
  ],
});

ARC1_SCENES.push(
  bridge('tr_p1', 1, 'p1_enroll', '입학 직후', 'school_gate', 'ch02_01'),
  bridge('tr_p2', 2, 'p2_first', '첫 임무 뒤', 'training', 'ch03_01'),
  bridge('tr_p3', 3, 'p3_gap1', '공백기 (1)', 'training', 'ch04_01'),
  bridge('tr_p4', 4, 'p4_gap2', '공백기 (2)', 'training', 'ch05_01'),
  bridge('tr_p5', 5, 'p5_exchange', '교류회 준비', 'training', 'ch06_01'),
);
