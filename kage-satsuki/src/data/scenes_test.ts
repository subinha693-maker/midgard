// 1단계 동작 확인용 테스트 씬 3개: 대사 → 선택지 → 조건 분기
// 대사 일부는 기획서의 오리지널 대사를 그대로 썼다.

import type { Scene } from '../engine/types';
import { battlesExt } from './story/battles-ext';

export const TEST_SCENES: Scene[] = [
  {
    id: 'test_01_lines',
    chapter: 0,
    title: '테스트 1 · 대사',
    bg: 'kage_dawn',
    nodes: [
      { type: 'line', speaker: '', text: '카게 저택, 새벽. 목검이 바람을 가르는 소리만 마당에 남아 있다.' },
      { type: 'line', speaker: '가주', text: '사츠키. 칼은 아름답게 휘두르는 것이 아니다. 끝나 있게 하는 것이다.' },
      { type: 'line', speaker: '사츠키', text: '그렇다면 아버지, 끝나는 순간이 아름다우면 안 되는 건가요.', inner: true },
      { type: 'line', speaker: '사츠키', text: '…네, 아버지. 명심하겠습니다.' }, // TODO 대사 검수
      { type: 'goto', scene: 'test_02_choice' },
    ],
  },
  {
    id: 'test_02_choice',
    chapter: 0,
    title: '테스트 2 · 선택지',
    bg: 'school_gate',
    nodes: [
      { type: 'line', speaker: '고죠', text: '어서 와. 네가 카게네 둘째구나.' }, // TODO 대사 검수
      {
        type: 'choice',
        prompt: '고죠에게 어떻게 인사할까?',
        options: [
          { label: '"카게 가의 차녀, 사츠키입니다. 신세 지겠습니다."', effect: { affection: { gojo: 5 } } },
          { label: '"교복이 별로네요. 소매선이 둔해요."', effect: { affection: { gojo: 10 }, alignment: 5 } },
          { label: '(대답 없이 그의 눈가리개만 응시한다)', effect: { alignment: -10 } },
        ],
      },
      { type: 'line', speaker: '고죠', text: '흐응. 재밌네.' }, // TODO 대사 검수
      {
        type: 'choice',
        prompt: '(숨은 선택지 시험: 성향 −10 이하일 때만 세 번째가 보임)',
        options: [
          { label: '고개를 숙인다', effect: { choice: { test_bow: 'bow' } } },
          { label: '그냥 지나간다', effect: { choice: { test_bow: 'pass' } } },
          {
            label: '[가문] 칼자루에 손을 얹은 채 지나간다',
            if: 'alignment <= -10',
            effect: { alignment: -5, choice: { test_bow: 'hilt' } },
          },
        ],
      },
      { type: 'goto', scene: 'test_03_branch' },
    ],
  },
  {
    id: 'test_03_branch',
    chapter: 0,
    title: '테스트 3 · 조건 분기',
    bg: 'school_gate',
    nodes: [
      { type: 'effect', effect: { aesthetic: 1 } },
      {
        type: 'branch',
        cases: [
          { if: "choices.test_bow == 'hilt' && alignment <= -15", goto: 'test_03_clan' },
          { if: 'affection.gojo >= 10', goto: 'test_03_gojo' },
        ],
        else: 'test_03_plain',
      },
    ],
  },
  {
    id: 'test_03_clan',
    chapter: 0,
    title: '분기 · 가문',
    bg: 'night_room',
    nodes: [
      { type: 'line', speaker: '사츠키', text: '여기는 적진이다. 잊지 말자.', inner: true }, // TODO 대사 검수
      { type: 'goto', scene: 'test_end' },
    ],
  },
  {
    id: 'test_03_gojo',
    chapter: 0,
    title: '분기 · 고죠 호감',
    nodes: [
      { type: 'line', speaker: '고죠', text: '솔직한 애는 좋아. 선생님 말은 잘 안 듣겠지만.' }, // TODO 대사 검수
      { type: 'goto', scene: 'test_end' },
    ],
  },
  {
    id: 'test_03_plain',
    chapter: 0,
    title: '분기 · 기본',
    nodes: [
      { type: 'line', speaker: '사츠키', text: '아직은 아무것도 판단할 수 없다.', inner: true }, // TODO 대사 검수
      { type: 'goto', scene: 'test_end' },
    ],
  },
  {
    id: 'test_end',
    chapter: 0,
    title: '테스트 결산',
    nodes: [
      { type: 'summary', title: '테스트 결산' },
      { type: 'goto', scene: 'test_04_battles' },
    ],
  },
  {
    id: 'test_04_battles',
    chapter: 0,
    title: '테스트 4 · 전투',
    bg: 'ruin',
    nodes: [
      {
        type: 'choice',
        prompt: '시험할 전투를 고르세요. (IF-흑 선택지는 디버그에서 choices.juvenile=sword, 성향 −10 이하로)',
        options: [
          { label: '하급 주령 (보통 · 질 수 없음)', goto: 'test_b_lesser' },
          { label: '마키 대련 (기습 절반)', goto: 'test_b_maki' },
          { label: '미와 (은기척골 무효)', goto: 'test_b_miwa' },
          { label: '마히토 분신 (접촉 전까지만)', goto: 'test_b_mahito' },
          { label: '스쿠나 생존전 (6턴)', goto: 'test_b_sukuna' },
          { label: '특급 주령 (영역전개 · 간이영역 필요)', goto: 'test_b_domain' },
          { label: '지원 요청 시험 (호감도 40 이상 동료)', goto: 'test_b_support' },
          { label: '육성 1주 해 보기', goto: 'test_training' },
          { label: '2~5차 전투 25개 →', goto: 'test_ext_battles' },
          { label: '그만하고 챕터 1로', goto: 'ch01_p1' },
        ],
      },
    ],
  },
  {
    id: 'test_training',
    chapter: 0,
    title: '테스트 5 · 육성',
    bg: 'training',
    nodes: [
      { type: 'training', period: 'p1_enroll' },
      { type: 'summary', title: '육성 결과' },
      { type: 'goto', scene: 'test_04_battles' },
    ],
  },
  ...(['lesser', 'maki', 'miwa', 'mahito', 'sukuna', 'domain', 'support'] as const).map(
    (k): Scene => ({
      id: `test_b_${k}`,
      chapter: 0,
      title: '테스트 4 · 전투',
      bg: 'ruin',
      nodes: [
        { type: 'battle', battleId: `test_${k}`, goto: {} },
        {
          type: 'branch',
          cases: [
            { if: `battles.test_${k} == 'perfect'`, goto: 'test_b_perfect' },
            { if: `battles.test_${k} == 'win' || battles.test_${k} == 'survive'`, goto: 'test_b_good' },
          ],
          else: 'test_b_bad',
        },
      ],
    }),
  ),
  {
    id: 'test_b_perfect',
    chapter: 0,
    title: '전투 결과',
    nodes: [
      { type: 'line', speaker: '사츠키', text: '…좋은 선이었어.', inner: true }, // TODO 대사 검수
      { type: 'summary', title: '전투 기록' },
      { type: 'goto', scene: 'test_04_battles' },
    ],
  },
  {
    id: 'test_b_good',
    chapter: 0,
    title: '전투 결과',
    nodes: [
      { type: 'line', speaker: '사츠키', text: '끝났다. 단면은, 아직 별로.', inner: true }, // TODO 대사 검수
      { type: 'summary', title: '전투 기록' },
      { type: 'goto', scene: 'test_04_battles' },
    ],
  },
  {
    id: 'test_b_bad',
    chapter: 0,
    title: '전투 결과',
    nodes: [
      { type: 'line', speaker: '사츠키', text: '…추한 패배. 그래도 이야기는 이어진다.', inner: true }, // TODO 대사 검수
      { type: 'summary', title: '전투 기록' },
      { type: 'goto', scene: 'test_04_battles' },
    ],
  },
  {
    id: 'test_ext_battles',
    chapter: 0,
    title: '테스트 6 · 2~5차 전투',
    bg: 'ruin',
    nodes: [
      {
        type: 'choice',
        prompt: '2~5차 전투 25개. 결과는 저장되지만 이야기는 진행되지 않습니다.',
        options: [
          ...battlesExt.map((b) => ({ label: `${b.id.replace(/^ch(\d+)_.*/, '$1장')} · ${b.title}`, goto: `test_x_${b.id}` })),
          { label: '← 전투 시험으로', goto: 'test_04_battles' },
        ],
      },
    ],
  },
  ...battlesExt.map(
    (b): Scene => ({
      id: `test_x_${b.id}`,
      chapter: 0,
      title: '테스트 6 · 2~5차 전투',
      bg: 'ruin',
      nodes: [
        { type: 'battle', battleId: b.id, goto: {} },
        { type: 'summary', title: '전투 기록' },
        { type: 'goto', scene: 'test_ext_battles' },
      ],
    }),
  ),
];
