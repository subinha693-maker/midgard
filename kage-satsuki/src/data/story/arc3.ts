// 3차 아크 · 챕터 13~18 · 시부야 사변 (2018년 10월 31일)
// 확정: 카게 가문은 켄자쿠와 거래한 적 세력. 시부야의 IF는 나나미 생존.
// 고죠 봉인, 스쿠나의 학살, 켄자쿠의 등장은 원작 고정.
import type { Scene } from '../../engine/types';
import { N, L, I, G, E, S } from './helpers';

export const arc3: Scene[] = [
  // ───────── 챕터 13. 할로윈의 장막 ─────────
  {
    id: 'ch13_01', chapter: 13, title: '할로윈의 장막', bg: 'veil', nodes: [
      N('10월 31일, 밤 8시 무렵. 시부야 한복판에 장막이 내려앉았다.'),
      N('일반인만 가두는 장막. 안에서 사람들이 외친다. "고죠 사토루를 데려와."'),
      { type: 'branch', cases: [{ if: "affiliation == 'clan'", goto: 'ch13_clan' }], else: 'ch13_school' },
    ],
  },
  {
    id: 'ch13_school', chapter: 13, title: '할로윈의 장막 · 고전', bg: 'veil', nodes: [
      N('고전의 술사들이 여러 조로 나뉘어 투입된다. 고죠는 혼자 장막 안으로 들어갔다.'),
      L('이지치', '카게 씨는 원하는 조에 합류해 주세요. 인원이 모자랍니다.'),
      { type: 'choice', prompt: '어느 조에 합류할까?', options: [
        { label: '나나미 조', effect: { affection: { nanami: 10 }, choice: { shibuya_team: 'nanami' } } },
        { label: '이타도리가 있는 조', effect: { affection: { itadori: 10 }, choice: { shibuya_team: 'itadori' } } },
        { label: '후시구로가 있는 조', effect: { affection: { fushiguro: 10 }, choice: { shibuya_team: 'fushiguro' } } },
      ] },
      { type: 'branch', cases: [{ if: "choices.shibuya_team == 'nanami'", goto: 'ch13_nanami' }], else: 'ch14_school' },
    ],
  },
  {
    id: 'ch13_nanami', chapter: 13, title: '할로윈의 장막 · 7:3', bg: 'veil', nodes: [
      L('나나미', '카게 학생. 오늘은 잔업이 길어질 겁니다. 각오하세요.'),
      L('사츠키', '잔업은 싫어하시죠?'),
      L('나나미', '싫어합니다. 그래서 빨리, 정확하게 끝냅니다.'),
      I('빨리, 정확하게. 이 사람의 칼은 계산이 아름답다.'),
      G('ch14_school'),
    ],
  },
  {
    id: 'ch13_clan', chapter: 13, title: '할로윈의 장막 · 가문', bg: 'veil', nodes: [
      N('같은 밤. 사츠키는 언니와 함께 역 주변 빌딩 옥상에 있다.'),
      L('언니', '우리 일은 경계야. 장막 바깥에서 들어오는 술사를 늦추는 것.'),
      L('사츠키', '누구의 의뢰야?'),
      L('언니', '묻지 마. 우리는 선을 긋는 사람이지, 그림을 고르는 사람이 아니야.'),
      I('그림을 고르지 않는 사람이, 어떻게 선을 긋지.'),
      E({ alignment: -10 }),
      G('ch14_clan'),
    ],
  },

  // ───────── 챕터 14. 봉인 ─────────
  {
    id: 'ch14_school', chapter: 14, title: '봉인', bg: 'veil', nodes: [
      N('지하 깊은 곳에서 무언가가 닫히는 감각. 무전이 일제히 끊겼다.'),
      L('무전', '…고죠 사토루, 봉인. 반복한다, 고죠 사토루가 봉인되었다.'),
      { type: 'branch', cases: [{ if: 'affection.gojo >= 60', goto: 'ch14_school_gojo' }], else: 'ch14_school_end' },
    ],
  },
  {
    id: 'ch14_school_gojo', chapter: 14, title: '봉인', bg: 'veil', nodes: [
      I('거짓말. 그 사람이, 닫혀?'),
      I('선생님은 "네 칼이 누구 그림을 그리는지는 네가 정해"라고 했다. 그럼 지금은, 내가 정해야 해.'),
      E({ alignment: 5 }),
      G('ch14_school_end'),
    ],
  },
  {
    id: 'ch14_school_end', chapter: 14, title: '봉인', bg: 'veil', nodes: [
      N('최강이 사라진 시부야. 밤은 이제부터 시작이다.'),
      G('ch15_01'),
    ],
  },
  {
    id: 'ch14_clan', chapter: 14, title: '봉인 · 목격', bg: 'veil', nodes: [
      N('지하로 이어진 환기구 틈. 사츠키는 은기척골로 숨어 아래를 내려다봤다.'),
      N('사람들로 가득한 승강장. 그 한가운데, 눈가리개를 한 남자가 상자 같은 것에 삼켜진다.'),
      I('고죠 선생님. …가문이 손을 댄 판이, 이거였어.'),
      L('언니', '봤구나. 그럼 알겠지. 이제 돌아갈 곳은 하나야.'),
      { type: 'choice', prompt: '언니가 등을 돌린다. 지금이라면 빠져나갈 수 있다.', options: [
        { label: '이탈한다', effect: { choice: { shibuya_defect: 'yes' } }, goto: 'ch14_chase' },
        { label: '남는다', effect: { alignment: -20, choice: { shibuya_defect: 'no' } }, goto: 'ch14_stay' },
      ] },
    ],
  },
  {
    id: 'ch14_chase', chapter: 14, title: '봉인 · 이탈', bg: 'alley', nodes: [
      N('사츠키의 기척이 지워졌다. 같은 순간, 언니의 기척도 지워졌다.'),
      L('언니', '같은 기술로 도망칠 수 있다고 생각해?'),
      { type: 'battle', battleId: 'ch14_chase', record: 'ch14', goto: { lose: 'ch14_caught' } },
      N('골목 셋을 지나, 언니의 숨소리가 멀어졌다. 사츠키는 고전 술사들의 무전 주파수를 찾았다.'),
      E({ set: { affiliation: 'school' }, alignment: 30 }),
      G('ch15_01'),
    ],
  },
  {
    id: 'ch14_caught', chapter: 14, title: '봉인 · 붙잡힘', bg: 'alley', nodes: [
      N('목덜미에 칼등이 닿았다. 언니는 베지 않았다.'),
      L('언니', '오늘 밤은 길어. 한 번 더 기회를 줄게. 그때도 같은 선택이면, 그땐 몰라.'),
      E({ alignment: 10 }),
      G('ch15_01'),
    ],
  },
  {
    id: 'ch14_stay', chapter: 14, title: '봉인 · 남다', bg: 'veil', nodes: [
      I('남았다. 칼을 쥔 손이 차갑다. 이게 가문의 온도인가.'),
      G('ch15_01'),
    ],
  },

  // ───────── 챕터 15. 형 ─────────
  {
    id: 'ch15_01', chapter: 15, title: '형', bg: 'veil', nodes: [
      { type: 'branch', cases: [
        { if: "affiliation == 'clan'", goto: 'ch15_clan' },
        { if: 'flags.if_brothers', goto: 'ch15_if' },
      ], else: 'ch15_canon' },
    ],
  },
  {
    id: 'ch15_clan', chapter: 15, title: '형 · 멀리서', bg: 'veil', nodes: [
      N('언니와 함께 이동하던 중, 역 화장실 쪽에서 피 냄새가 짙게 흘러나온다.'),
      N('피를 다루는 술사가 이타도리를 몰아붙이고 있다. 형제의 원수라며.'),
      I('형제. 다리 아래의 그 둘. …끝은 저렇게 다음 끝을 부른다.'),
      G('ch16_01'),
    ],
  },
  {
    id: 'ch15_if', chapter: 15, title: 'IF · 형', bg: 'veil', nodes: [
      N('피의 술사가 이타도리 앞을 막아선다. 그런데 공격하지 않는다.'),
      L('???', '동생들이 살아 있다고 들었다. 너희 쪽에 있다고.'),
      L('???', '어디 있는지 말해라. 그러면 오늘은 싸우지 않겠다.'),
      { type: 'choice', prompt: '그는 동생들의 행방을 묻는다.', options: [
        { label: '알려 준다', effect: { choice: { choso: 'deal' }, alignment: 5 }, goto: 'ch15_if_deal' },
        { label: '숨긴다', effect: { choice: { choso: 'fight' } }, goto: 'ch15_canon' },
      ] },
    ],
  },
  {
    id: 'ch15_if_deal', chapter: 15, title: 'IF · 형', bg: 'veil', nodes: [
      L('사츠키', '고전에 있어. 다치지 않았어. 끝을 내지 않은 건, 나야.'),
      N('남자는 오래 사츠키를 바라보다가, 피로 만든 칼을 거뒀다.'),
      L('???', '…빚을 졌다. 형으로서 갚겠다.'),
      I('빚. 끝을 내지 않은 선이, 이렇게 돌아온다.'),
      E({ affection: { itadori: 10 } }),
      G('ch16_01'),
    ],
  },
  {
    id: 'ch15_canon', chapter: 15, title: '형', bg: 'veil', nodes: [
      N('피의 술사와 이타도리의 싸움. 사츠키는 사이를 비집고 들어간다.'),
      L('이타도리', '사츠키! 저 피 공격, 멀리서도 날아와!'),
      L('사츠키', '그럼 내가 끊을게. 흐름이 보여. 피도 결국 선이야.'),
      { type: 'battle', battleId: 'ch15_choso', record: 'ch15', goto: {} },
      N('싸움은 이상한 방식으로 끝났다. 남자가 갑자기 손을 멈추고, 이타도리를 동생이라 불렀다.'),
      I('형이라는 말에는, 칼보다 강한 무언가가 있는 모양이다.'),
      G('ch16_01'),
    ],
  },

  // ───────── 챕터 16. 왕의 귀환 ─────────
  {
    id: 'ch16_01', chapter: 16, title: '왕의 귀환', bg: 'ruin', nodes: [
      N('스쿠나가 깨어났다. 시부야의 한 구역이, 숨 한 번에 지워졌다.'),
      N('살아남으려면 버텨야 한다. 이기는 것은 처음부터 선택지에 없다.'),
      { type: 'battle', battleId: 'ch16_sukuna', record: 'ch16', goto: {} },
      { type: 'branch', cases: [{ if: 'flags.if_black', goto: 'ch16_black' }], else: 'ch16_after' },
    ],
  },
  {
    id: 'ch16_black', chapter: 16, title: '왕의 귀환 · 선', bg: 'ruin', nodes: [
      L('스쿠나', '그때의 계집. 아직 살아 있었나.'),
      L('스쿠나', '그 선은 아직 미완성이군. 완성되면 다시 와라. 그때 꺾어 주마.'),
      N('스쿠나는 사츠키를 지나쳐 갔다. 바람만으로 머리카락이 잘려 나갔다.'),
      I('살려 둔 게 아니야. 아직 벨 가치가 없다는 거야.'),
      E({ aesthetic: 2 }),
      G('ch16_after'),
    ],
  },
  {
    id: 'ch16_after', chapter: 16, title: '왕의 귀환', bg: 'ruin', nodes: [
      { type: 'branch', cases: [{ if: "topChar == 'fushiguro' && affiliation == 'school'", goto: 'ch16_fushi' }], else: 'ch17_01' },
    ],
  },
  {
    id: 'ch16_fushi', chapter: 16, title: '왕의 귀환 · 그림자의 끝', bg: 'ruin', nodes: [
      N('잔해 사이에서 후시구로를 찾았다. 피투성이인 채로, 무언가를 부르려 하고 있다.'),
      L('사츠키', '그만해! 그건 너도 같이 끝나는 거잖아!'),
      L('후시구로', '…카게. 네가 여기 왜.'),
      N('사츠키는 후시구로의 손을 붙잡았다. 그 뒤에 벌어진 일은, 원작대로 흘러갔다.'),
      I('손을 잡는 것밖에 못 했다. 그래도, 잡았다.'),
      E({ affection: { fushiguro: 15 } }),
      G('ch17_01'),
    ],
  },

  // ───────── 챕터 17. 영혼의 손 ─────────
  {
    id: 'ch17_01', chapter: 17, title: '영혼의 손', bg: 'veil', nodes: [
      { type: 'branch', cases: [
        { if: "affiliation == 'school' && (choices.shibuya_team == 'nanami' || affection.nanami >= 30) && aesthetic >= 7 && alignment >= 30", goto: 'ch17_if' },
      ], else: 'ch17_canon' },
    ],
  },
  {
    id: 'ch17_if', chapter: 17, title: 'IF · 영혼의 손', bg: 'veil', nodes: [
      N('불탄 몸으로 걷는 나나미. 그 앞에, 손을 뻗은 채 웃는 특급 주령.'),
      I('저 손이 닿으면 끝이다. 아직 닿지 않았어.'),
      L('사츠키', '나나미 씨, 엎드려요!'),
      N('사츠키의 기척이 지워졌다. 마히토의 손바닥이, 허공을 쥐었다.'),
      L('마히토', '어라? 영혼이 안 보이네. …아, 아직 안 만져 봐서 그렇구나.'),
      { type: 'battle', battleId: 'ch17_mahito', record: 'ch17', goto: { lose: 'ch17_if_lose' } },
      N('칼끝이 마히토의 팔을 갈랐다. 마히토는 웃으며 물러난다. 놀이가 끝난 아이처럼.'),
      L('나나미', '…늦었다고 말하려 했는데. 아니, 딱 맞게 왔군요.'),
      N('나나미는 중상이지만 살아남았다. 그는 후방으로 이송된다.'),
      E({ flag: { if_nanami: true }, affection: { nanami: 20 } }),
      G('ch17_nobara'),
    ],
  },
  {
    id: 'ch17_if_lose', chapter: 17, title: 'IF · 영혼의 손', bg: 'veil', nodes: [
      N('차가운 손바닥이 사츠키의 어깨에 닿았다. 숨어도, 이제 들킨다.'),
      N('그리고 그 손은, 결국 원래 닿으려던 곳에 닿았다.'),
      I('보이지 않는 칼로도, 지킬 수 없는 게 있다.'),
      G('ch17_nobara'),
    ],
  },
  {
    id: 'ch17_canon', chapter: 17, title: '영혼의 손', bg: 'veil', nodes: [
      N('무전으로 소식이 전해진다. 나나미 켄토, 전사.'),
      { type: 'branch', cases: [{ if: 'affection.nanami >= 30', goto: 'ch17_canon_close' }], else: 'ch17_nobara' },
    ],
  },
  {
    id: 'ch17_canon_close', chapter: 17, title: '영혼의 손', bg: 'veil', nodes: [
      I('바다가 보이는 곳에서 살고 싶다고 했다. 그 바다를, 그려 주겠다고 했는데.'),
      G('ch17_nobara'),
    ],
  },
  {
    id: 'ch17_nobara', chapter: 17, title: '영혼의 손 · 못', bg: 'veil', nodes: [
      N('그리고 쿠기사키도, 마히토의 손에 쓰러졌다. 생사는 알 수 없다. (원작 고정)'),
      { type: 'branch', cases: [{ if: 'affection.kugisaki >= 60', goto: 'ch17_nobara_close' }], else: 'ch18_01' },
    ],
  },
  {
    id: 'ch17_nobara_close', chapter: 17, title: '영혼의 손 · 못', bg: 'veil', nodes: [
      I('모델 계약, 아직 안 끝났다고 했잖아. …그림, 아직 반밖에 안 그렸어.'),
      E({ alignment: 5 }),
      G('ch18_01'),
    ],
  },

  // ───────── 챕터 18. 밤의 끝 ─────────
  {
    id: 'ch18_01', chapter: 18, title: '밤의 끝', bg: 'ruin', nodes: [
      N('이타도리와 도쿄 학생이 아닌 거구의 술사가 마히토를 몰아붙인다.'),
      N('끝에, 이마에 꿰맨 자국이 있는 남자가 나타나 마히토를 거두어 갔다.'),
      { type: 'branch', cases: [{ if: "affiliation == 'clan'", goto: 'ch18_clan' }], else: 'ch18_school' },
    ],
  },
  {
    id: 'ch18_school', chapter: 18, title: '밤의 끝 · 얼굴', bg: 'ruin', nodes: [
      I('저 얼굴. 그리고 저 남자 뒤의 그림자들… 소매에 카게 가문의 문양.'),
      I('가문의 의뢰인. 이제 이름 대신 얼굴을 알았다.'),
      L('사츠키', '(우리 집이, 저쪽이야.)'),
      E({ alignment: 10 }),
      G('ch18_end'),
    ],
  },
  {
    id: 'ch18_clan', chapter: 18, title: '밤의 끝 · 대가', bg: 'ruin', nodes: [
      N('폐허 뒤편. 꿰맨 자국의 남자가 언니에게 작은 상자를 건넨다.'),
      L('켄자쿠', '약속한 대가다. 카게는 일을 깔끔하게 하는군.'),
      L('언니', '다음 판에도 불러 주세요.'),
      I('다음 판. 이 밤으로도, 모자란 거야?'),
      { type: 'choice', prompt: '지금이 마지막 기회일지도 모른다.', options: [
        { label: '이 자리를 떠난다', goto: 'ch18_clan_leave' },
        { label: '가문에 남는다', effect: { alignment: -15 }, goto: 'ch18_end' },
      ] },
    ],
  },
  {
    id: 'ch18_clan_leave', chapter: 18, title: '밤의 끝 · 떠남', bg: 'ruin', nodes: [
      L('언니', '두 번째야, 사츠키. 이번엔 봐주지 않아.'),
      { type: 'battle', battleId: 'ch18_sister', record: 'ch18', goto: { lose: 'ch18_clan_fail' } },
      N('언니의 칼이 부러졌다. 사츠키는 뒤돌아보지 않고 폐허 속으로 사라졌다.'),
      E({ set: { affiliation: 'school' }, alignment: 30 }),
      G('ch18_end'),
    ],
  },
  {
    id: 'ch18_clan_fail', chapter: 18, title: '밤의 끝 · 실패', bg: 'ruin', nodes: [
      N('무릎이 꺾였다. 언니는 사츠키를 끌어안듯 붙잡았다.'),
      L('언니', '도망치는 그림은 안 어울려. 너는 우리 집 칼이야.'),
      E({ alignment: -10 }),
      G('ch18_end'),
    ],
  },
  {
    id: 'ch18_end', chapter: 18, title: '3차 결산', bg: 'night_room', nodes: [
      N('시부야의 밤이 끝났다. 도시의 한 구획은 지도에서 사라졌다.'),
      S('3차 아크 결산'),
      N('— 4차 아크 「사형 집행 ~ 사멸회유」로 이어집니다. —'),
      G('ch19_01'),
    ],
  },
];
