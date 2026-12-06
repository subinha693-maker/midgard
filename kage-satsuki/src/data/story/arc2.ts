// 2차 아크 · 챕터 8~12 · 교류회 이후 ~ 시부야 사변 직전
// 대사는 전부 오리지널. 원작 사건은 "무슨 일이 있었는지"만 따른다.
import type { Scene } from '../../engine/types';
import { N, L, I, G, E, S, byTop, training } from './helpers';

export const arc2: Scene[] = [
  // ───────── 챕터 8. 돌아온 일상 ─────────
  {
    id: 'ch08_01', chapter: 8, title: '돌아온 일상', bg: 'field_day', nodes: [
      N('교류회가 끝나고 사흘. 부서진 숲에는 아직 탄내가 남아 있다.'),
      N('사츠키는 쓰러진 삼나무 위에 앉아 스케치북을 폈다. 부러진 결이 생각보다 예쁘다.'),
      I('망가진 것에도 선은 남는다. 다만, 고르는 눈이 있어야 보일 뿐.'),
      { type: 'branch', cases: [{ if: 'flags.if_black', goto: 'ch08_black' }], else: 'ch08_check_junpei' },
    ],
  },
  {
    id: 'ch08_black', chapter: 8, title: '돌아온 일상 · 뺨의 입', bg: 'field_day', nodes: [
      L('이타도리', '사츠키! 매점 가는데 뭐 먹을래?'),
      N('대답하려던 순간, 이타도리의 뺨에 작은 입이 열렸다.'),
      L('스쿠나', '그때의 계집이군. 아직도 보이지 않는 척하나? 우습구나.'),
      L('스쿠나', '네 칼은 한 번도 나를 속이지 못했다. 그래도 그 선은, 나쁘지 않았지.'),
      L('이타도리', '야, 너 또 무슨 소리 하는 거야! …미안, 신경 쓰지 마.'),
      I('신경 쓰지 말라니. 왕이 내 선을 기억하고 있는데.'),
      E({ affection: { itadori: -5 }, alignment: -5 }),
      G('ch08_check_junpei'),
    ],
  },
  {
    id: 'ch08_check_junpei', chapter: 8, title: '돌아온 일상', bg: 'school_gate', nodes: [
      { type: 'branch', cases: [{ if: 'flags.if_junpei', goto: 'ch08_junpei' }], else: 'ch08_check_vault' },
    ],
  },
  {
    id: 'ch08_junpei', chapter: 8, title: '돌아온 일상 · 정문 앞 소년', bg: 'school_gate', nodes: [
      N('정문 앞에 앞머리가 긴 소년이 서 있다. 손에 든 봉투에서 단팥빵 냄새가 난다.'),
      L('준페이', '어, 저기… 그때 우리 집 앞 골목에 있던 사람, 맞죠?'),
      L('준페이', '엄마가 꼭 고맙다고 전하래요. 저도요.'),
      I('살아 있는 사람의 얼굴은, 그림보다 어렵다.'),
      L('이타도리', '준페이! 진짜 왔네! 사츠키, 얘가 그 영화 좋아하는 애야!'),
      E({ affection: { itadori: 10 } }),
      G('ch08_check_vault'),
    ],
  },
  {
    id: 'ch08_check_vault', chapter: 8, title: '돌아온 일상', bg: 'school_gate', nodes: [
      { type: 'branch', cases: [{ if: 'flags.if_vault', goto: 'ch08_vault' }], else: 'ch08_letter' },
    ],
  },
  {
    id: 'ch08_vault', chapter: 8, title: '돌아온 일상 · 학장실', bg: 'night_room', nodes: [
      N('학장실. 야가 학장이 인형을 꿰매던 손을 멈췄다.'),
      L('야가', '보관실의 물건 일부를 지킨 건 네 덕이다. 고맙다.'),
      L('야가', '다만 기억해라. 위에서도 네 이름을 들었다. 그건 칭찬만은 아니야.'),
      I('보이지 않으려고 배운 기술로, 이름이 알려졌다. 아이러니하네.'),
      E({ alignment: 10 }),
      G('ch08_letter'),
    ],
  },
  {
    id: 'ch08_letter', chapter: 8, title: '돌아온 일상 · 가문의 그림자', bg: 'night_room', nodes: [
      { type: 'branch', cases: [{ if: "choices.ch6_order != 'obey' && choices.ch6_order != 'refuse'", goto: 'ch08_summon' }], else: 'ch08_confide' },
    ],
  },
  {
    id: 'ch08_summon', chapter: 8, title: '돌아온 일상 · 교문의 그림자', bg: 'school_gate', nodes: [
      N('저녁. 교문 기둥 그늘에 검은 정장의 남자가 서 있다. 카게 가문의 사람이다.'),
      L('사자', '아가씨. 장녀께서 "곧 직접 가겠다"고 전하라 하셨습니다.'),
      I('언니가 직접. 편지로 끝날 일이 아니라는 뜻이다.'),
      G('ch08_confide'),
    ],
  },
  {
    id: 'ch08_confide', chapter: 8, title: '돌아온 일상 · 털어놓기', bg: 'night_room', nodes: [
      N('밤. 기숙사 휴게실에 둘만 남았다. 지금이라면 말할 수 있을지도 모른다.'),
      { type: 'choice', prompt: '가문 이야기를 털어놓을까?', options: [
        { label: '털어놓는다 (감시 임무까지 전부)', effect: { affection: { itadori: 0 }, alignment: 10, choice: { told: 'yes' } }, goto: 'ch08_told' },
        { label: '아직은 숨긴다', effect: { choice: { told: 'no' } }, goto: 'ch08_end' },
      ] },
    ],
  },
  ...byTop('ch08_told', 8, '돌아온 일상 · 털어놓기', 'night_room', {
    itadori: [
      I('감시 대상에게 감시하고 있었다고 말했다. 칼을 뽑을 생각도 했었다고.'),
      L('이타도리', '…그랬구나. 근데 너, 결국 안 뽑았잖아.'),
      L('이타도리', '그럼 됐어. 다음에 내가 이상해지면, 그땐 진짜 네가 멈춰 줘.'),
      E({ affection: { itadori: 15 } }),
    ],
    fushiguro: [
      L('후시구로', '…가문 일로 움직이는 거, 알고 있었어. 기척이 너무 깨끗했으니까.'),
      L('후시구로', '말해 줘서 다행이다. 집안 일은, 혼자 들고 있으면 무거워져.'),
      E({ affection: { fushiguro: 15 } }),
    ],
    kugisaki: [
      L('쿠기사키', '뭐야, 암살 가문? 그럼 그 칼질이 다 그거였어?'),
      L('쿠기사키', '…야, 그런 집에서 나와서 여기 있는 거면, 너 꽤 멋진 거야.'),
      E({ affection: { kugisaki: 15 } }),
    ],
    maki: [
      L('마키', '집이 칼을 쥐여 줬다는 거지. 나는 집이 칼을 뺏으려 들었고.'),
      L('마키', '어느 쪽이든 결론은 같아. 자기 칼은 자기가 쥐는 거다.'),
      E({ affection: { maki: 15 } }),
    ],
    gojo: [
      L('고죠', '응, 알아. 처음부터 알았어.'),
      L('고죠', '그래도 네 입으로 들으니까 좋네. 이제 이건 네 얘기가 된 거야.'),
      E({ affection: { gojo: 15 } }),
    ],
  }, 'ch08_end'),
  {
    id: 'ch08_end', chapter: 8, title: '돌아온 일상', bg: 'night_room', nodes: [
      I('여름이 끝나간다. 숲의 탄내도, 이제 거의 나지 않는다.'),
      G('tr_p6'),
    ],
  },
  training('tr_p6', 8, 'p6_after', '교류회 뒤', 'training', 'ch09_01'),

  // ───────── 챕터 9. 다리 밑의 소문 ─────────
  {
    id: 'ch09_01', chapter: 9, title: '다리 밑의 소문', bg: 'city_day', nodes: [
      N('사이타마의 한 다리 근처에서 사람이 연달아 죽었다. 1학년 넷이 조사를 맡았다.'),
      L('후시구로', '공통점은 하나. 죽기 전에, 밤에 그 다리에 갔다는 것.'),
      L('쿠기사키', '담력 시험 같은 거네. 그런 거 하는 애들 꼭 있지.'),
      N('유족의 집. 거실에 놓인 영정 사진들을 사츠키가 오래 들여다본다.'),
      { type: 'branch', cases: [{ if: 'aesthetic >= 3', goto: 'ch09_clue' }], else: 'ch09_noclue' },
    ],
  },
  {
    id: 'ch09_clue', chapter: 9, title: '다리 밑의 소문 · 단서', bg: 'city_day', nodes: [
      I('사진 속 사람들, 다들 같은 쪽으로 손을 뻗고 있다. 우연이 이렇게 단정할 리 없어.'),
      L('사츠키', '다리 아래쪽이야. 다들 그쪽을 보고 있었어.'),
      L('후시구로', '…좋은 눈이다. 그럼 오늘 밤에 확인하자.'),
      E({ aesthetic: 1, affection: { fushiguro: 5 } }),
      G('ch09_split'),
    ],
  },
  {
    id: 'ch09_noclue', chapter: 9, title: '다리 밑의 소문', bg: 'city_day', nodes: [
      I('구도가 이상한 사진들. …뭐가 이상한지는, 아직 모르겠다.'),
      G('ch09_split'),
    ],
  },
  {
    id: 'ch09_split', chapter: 9, title: '다리 밑의 소문 · 밤', bg: 'night_room', nodes: [
      N('밤. 다리를 양쪽에서 조사하기로 했다. 누구와 갈지 정해야 한다.'),
      { type: 'choice', prompt: '누구와 같은 조로 갈까?', options: [
        { label: '이타도리·쿠기사키와 간다', effect: { set: { route2: 'A' }, affection: { itadori: 5, kugisaki: 5 } }, goto: 'ch10_A' },
        { label: '후시구로와 간다', effect: { set: { route2: 'B' }, affection: { fushiguro: 10 } }, goto: 'ch10_B' },
        { label: '마키 선배에게 조언을 구하고 먼저 간다', if: 'affection.maki >= 50', effect: { set: { route2: 'A' }, affection: { maki: 10 }, aesthetic: 1 }, goto: 'ch10_A_maki' },
      ] },
    ],
  },

  // ───────── 챕터 10. 다리 아래 ─────────
  {
    id: 'ch10_A_maki', chapter: 10, title: '다리 아래 · 선배의 말', bg: 'night_room', nodes: [
      L('마키', '보이지 않는 상대랑 싸울 땐 눈 말고 발을 믿어. 땅이 먼저 알려 줘.'),
      L('마키', '그리고 추한 놈이 나와도 표정 관리해. 네 얼굴에 다 쓰여.'),
      G('ch10_A'),
    ],
  },
  {
    id: 'ch10_A', chapter: 10, title: '다리 아래 · 형제', bg: 'alley', nodes: [
      N('다리 아래 둑길. 이타도리와 쿠기사키가 앞서 걷는다.'),
      N('물비린내 사이로, 무언가가 터지는 소리. 이형의 둘이 둑 위에서 내려온다.'),
      L('???', '동생아, 저것들이다. 형님께 가져갈 손가락의 냄새.'),
      N('형제. 사람의 형태를 흉내 낸 듯한, 일그러진 몸.'),
      { type: 'branch', cases: [{ if: 'aesthetic >= 5', goto: 'ch10_A_calm' }], else: 'ch10_A_shaken' },
    ],
  },
  {
    id: 'ch10_A_calm', chapter: 10, title: '다리 아래 · 형제', bg: 'alley', nodes: [
      I('추하다. …그래도 추함 속에도 선은 있다. 저 관절의 꺾임은, 오히려 정직해.'),
      L('사츠키', '이타도리, 쿠기사키. 연결부는 내가 끊을게. 둘은 본체를 맡아.'),
      { type: 'battle', battleId: 'ch10_brothers', record: 'ch10', goto: {} },
      G('ch10_A_after'),
    ],
  },
  {
    id: 'ch10_A_shaken', chapter: 10, title: '다리 아래 · 형제', bg: 'alley', nodes: [
      I('추해. 너무 추해. 손이, 칼자루를 제대로 못 쥐겠어.'),
      L('쿠기사키', '사츠키! 정신 차려! 얼굴 하얘졌어!'),
      { type: 'battle', battleId: 'ch10_brothers_shaken', record: 'ch10', goto: {} },
      G('ch10_A_after'),
    ],
  },
  {
    id: 'ch10_A_after', chapter: 10, title: '다리 아래 · 끝', bg: 'alley', nodes: [
      { type: 'branch', cases: [{ if: "aesthetic >= 5 && alignment >= 20 && battles.ch10 == 'perfect'", goto: 'ch10_A_if' }], else: 'ch10_A_canon' },
    ],
  },
  {
    id: 'ch10_A_if', chapter: 10, title: 'IF · 형제', bg: 'alley', nodes: [
      N('쓰러진 동생 쪽의 목 앞에서, 사츠키의 칼끝이 멈췄다.'),
      L('???', '…끝내라. 형님께는, 우리가 졌다고만.'),
      I('끝을 고르는 건 나야. 이번엔, 끝내지 않는 쪽을 고를래.'),
      { type: 'choice', prompt: '칼끝이 목 앞에 있다.', options: [
        { label: '끝을 내지 않는다 (포획한다)', effect: { flag: { if_brothers: true }, alignment: 5 }, goto: 'ch10_A_if_spare' },
        { label: '끝낸다', goto: 'ch10_A_canon' },
      ] },
    ],
  },
  {
    id: 'ch10_A_if_spare', chapter: 10, title: 'IF · 형제', bg: 'alley', nodes: [
      L('이타도리', '사츠키…? 살려 두는 거야?'),
      L('사츠키', '형이 있대. 기다리는 사람이 있는 건, 끝이 아니야.'),
      N('형제는 고전으로 이송되었다. 이 선택이 무엇을 바꿀지는, 아직 아무도 모른다.'),
      E({ affection: { itadori: 10 } }),
      G('ch11_01'),
    ],
  },
  {
    id: 'ch10_A_canon', chapter: 10, title: '다리 아래 · 끝', bg: 'alley', nodes: [
      N('형제는 쓰러졌다. 이타도리가 오래도록 그 자리를 떠나지 못했다.'),
      L('이타도리', '저것들도… 누군가의 형제였던 거지.'),
      I('끝은 났다. 그런데 이번 선은, 아무것도 남기지 않았다.'),
      G('ch11_01'),
    ],
  },
  {
    id: 'ch10_B', chapter: 10, title: '다리 아래 · 영역', bg: 'veil', nodes: [
      N('다리 아래로 내려선 순간, 풍경이 뒤집혔다. 주령의 생득영역 안이다.'),
      L('후시구로', '시야가 엉망이야. 위아래도 모르겠어.'),
      I('보는 게 엉망인 곳이면, 안 보이는 쪽이 이긴다.'),
      L('사츠키', '후시구로. 네 식신으로 길을 열어. 나는 그 그림자에 숨을게.'),
      { type: 'battle', battleId: 'ch10_bridge', record: 'ch10', goto: {} },
      N('주령이 무너지고, 풍경이 다시 다리 아래 둑길로 돌아왔다.'),
      L('후시구로', '…너, 숨는 거 말고도 할 줄 아는 게 많잖아. 왜 늘 숨어서 시작해?'),
      L('사츠키', '첫 선이 제일 중요하니까. 들키면 그림이 망가져.'),
      L('후시구로', '그럼 다음엔 첫 선, 내가 만들어 줄게.'),
      E({ affection: { fushiguro: 15 } }),
      { type: 'branch', cases: [{ if: 'affection.fushiguro >= 60', goto: 'ch10_B_more' }], else: 'ch10_B_end' },
    ],
  },
  {
    id: 'ch10_B_more', chapter: 10, title: '다리 아래 · 그림자', bg: 'night_room', nodes: [
      L('후시구로', '우리 집안 술식은… 그림자에서 짐승을 꺼내는 거야. 남한테 길게 말한 적은 없어.'),
      L('후시구로', '너한테는, 왠지 말해도 될 것 같았다.'),
      I('그림자를 쓰는 사람과, 그림자에 숨는 사람. 좋은 구도다.'),
      G('ch10_B_end'),
    ],
  },
  {
    id: 'ch10_B_end', chapter: 10, title: '다리 아래 · 끝', bg: 'alley', nodes: [
      N('합류했을 때, 둑길 반대편의 싸움도 끝나 있었다. 이타도리의 얼굴이 어둡다.'),
      L('이타도리', '형제였대. 저쪽 둘.'),
      G('ch11_01'),
    ],
  },

  // ───────── 챕터 11. 각자의 고향 ─────────
  {
    id: 'ch11_01', chapter: 11, title: '각자의 고향', bg: 'night_room', nodes: [
      N('사건이 끝난 밤. 쿠기사키가 사츠키 방 문을 두드렸다. 손에는 편의점 푸딩 두 개.'),
      L('쿠기사키', '잠 안 와. 같이 먹자.'),
      L('쿠기사키', '시골이 싫어서 나왔어. 후회는 안 해. 근데 거기 두고 온 사람은 가끔 생각나.'),
      L('쿠기사키', '너희 집은? 어떤 데야?'),
      { type: 'choice', prompt: '쿠기사키가 묻는다.', options: [
        { label: '사실대로 말한다', effect: { affection: { kugisaki: 15 }, alignment: 10 }, goto: 'ch11_truth' },
        { label: '얼버무린다', effect: { alignment: -5 }, goto: 'ch11_dodge' },
      ] },
    ],
  },
  {
    id: 'ch11_truth', chapter: 11, title: '각자의 고향', bg: 'night_room', nodes: [
      L('사츠키', '조용한 집이야. 다들 예쁘게 웃으면서 칼을 갈아.'),
      L('사츠키', '나는 두고 온 사람이 없어. 대신 두고 온 그림은 많아.'),
      L('쿠기사키', '…그럼 여기서 새로 그려. 모델은 내가 해 줄게. 예쁘게 그려야 한다?'),
      G('ch11_event'),
    ],
  },
  {
    id: 'ch11_dodge', chapter: 11, title: '각자의 고향', bg: 'night_room', nodes: [
      L('사츠키', '그냥… 오래된 집이야. 마당이 넓어.'),
      L('쿠기사키', '흐응. 말하기 싫으면 됐어. 푸딩이나 먹어.'),
      G('ch11_event'),
    ],
  },
  ...byTop('ch11_event', 11, '각자의 고향 · 외출', 'city_day', {
    itadori: [
      N('주말. 이타도리가 영화표 두 장을 흔들며 왔다.'),
      L('이타도리', '공포 영화! 같이 보자. 무서우면 팔 잡아도 돼.'),
      N('상영 내내, 이타도리는 비명을 지르고 사츠키는 미장센을 분석했다.'),
      L('사츠키', '마지막 장면 조명, 좋았어. 피가 검게 보이게 찍은 거.'),
      L('이타도리', '너 진짜 특이하다. …근데 그거 듣고 나니까 영화가 두 번 재밌어졌어.'),
      E({ affection: { itadori: 10 } }),
    ],
    fushiguro: [
      N('주말. 고서점 골목. 후시구로가 문고본 코너에서 오래 서 있다.'),
      L('사츠키', '해부학 도감, 이 판이 그림이 제일 좋아.'),
      L('후시구로', '…그런 거 보면서 무섭지 않아?'),
      L('사츠키', '사람이 어떻게 생겼는지 아는 건, 지키는 데도 쓸 수 있어.'),
      L('후시구로', '그렇게 생각하는구나. 나쁘지 않네.'),
      E({ affection: { fushiguro: 10 } }),
    ],
    kugisaki: [
      N('주말. 하라주쿠. 쿠기사키에게 끌려 옷가게 다섯 곳째.'),
      L('쿠기사키', '이거 어때? 솔직하게!'),
      L('사츠키', '허리선이 반 뼘 낮아. 이쪽이 너한테 더 맞아.'),
      L('쿠기사키', '…너 이 일 해라, 진짜로.'),
      E({ affection: { kugisaki: 10 } }),
    ],
    maki: [
      N('주말. 마키가 무기 손질 가게에 데려갔다.'),
      L('마키', '칼은 주인 닮는다. 네 칼, 너무 예쁘게 관리돼 있어서 짜증 나.'),
      L('사츠키', '선배 봉은 상처가 많아서 좋아요. 다 이긴 흔적이잖아요.'),
      L('마키', '…가끔 너 말이 칭찬인지 헷갈린다니까.'),
      E({ affection: { maki: 10 } }),
    ],
    gojo: [
      N('주말. 고죠가 디저트 가게 앞에서 손을 흔든다. 교사가 학생을 불러낸 명분은 "견학".'),
      L('고죠', '자, 이게 도쿄 최고의 몽블랑. 단면 좀 봐. 예술이지?'),
      L('사츠키', '…크림 층이 일곱 겹이네요. 인정할게요.'),
      L('고죠', '거봐. 세상엔 칼 말고도 예쁜 단면이 많다니까.'),
      E({ affection: { gojo: 10 } }),
    ],
  }, 'tr_p7'),
  training('tr_p7', 11, 'p7_autumn', '가을', 'training', 'ch12_01'),

  // ───────── 챕터 12. 가문의 그림자 (오리지널) ─────────
  {
    id: 'ch12_01', chapter: 12, title: '가문의 그림자', bg: 'school_gate', nodes: [
      N('시월 중순. 교문 앞에 기모노 차림의 여자가 서 있다. 사츠키와 같은 보랏빛 눈.'),
      L('언니', '오랜만이야, 사츠키. 칼은 잘 갈고 있니?'),
      L('언니', '가을에 시부야에서 큰일이 벌어져. 가문은 그 판에 손을 댄다.'),
      L('언니', '그러니까 돌아와. 아버지의 명이야.'),
      I('언니는 늘 빨리 끝냈다. 대화도, 칼도.'),
      { type: 'choice', prompt: '언니가 손을 내민다.', options: [
        { label: '돌아간다', effect: { set: { affiliation: 'clan' }, alignment: -30 }, goto: 'ch12_return' },
        { label: '거부한다', goto: 'ch12_duel' },
      ] },
    ],
  },
  {
    id: 'ch12_return', chapter: 12, title: '가문의 그림자 · 귀가', bg: 'kage_room', nodes: [
      N('그날 밤, 사츠키의 방은 비어 있었다. 책상 위에 그리다 만 그림 한 장만 남기고.'),
      L('언니', '잘 왔어. 이제 우리는 같은 그림자야.'),
      I('같은 그림자. 그런데 왜, 그림 한 장이 마음에 걸릴까.'),
      G('ch12_end'),
    ],
  },
  {
    id: 'ch12_duel', chapter: 12, title: '가문의 그림자 · 거울', bg: 'alley', nodes: [
      L('사츠키', '싫어. 나는 여기서 그리는 중이야.'),
      L('언니', '그럼 가져갈게. 칼로.'),
      N('두 사람의 기척이 동시에 사라졌다. 보이지 않는 칼과, 보이지 않는 칼.'),
      I('눈으로는 안 된다. 소리, 숨, 바닥의 떨림. 그리고 해부도.'),
      { type: 'battle', battleId: 'ch12_sister', record: 'ch12', goto: { lose: 'ch12_lose' } },
      L('언니', '…늘었네. 그 선, 아버지는 싫어하시겠지만.'),
      N('언니는 웃으며 물러났다. 그 웃음이 칭찬인지 경고인지, 사츠키는 알 수 없었다.'),
      E({ set: { affiliation: 'school' }, alignment: 20 }),
      G('ch12_end'),
    ],
  },
  {
    id: 'ch12_lose', chapter: 12, title: '가문의 그림자 · 패배', bg: 'alley', nodes: [
      N('칼이 손에서 떨어졌다. 언니의 칼끝이 사츠키의 목에 닿는다.'),
      { type: 'branch', cases: [{ if: "choices.told == 'yes'", goto: 'ch12_rescue' }], else: 'ch12_taken' },
    ],
  },
  ...byTop('ch12_rescue', 12, '가문의 그림자 · 구원', 'alley', {
    itadori: [
      L('이타도리', '거기까지! 사츠키한테서 떨어져!'),
      N('이타도리의 주먹이 골목 벽을 부쉈다. 언니는 한 발 물러선다.'),
      L('언니', '감시 대상이 감시자를 구하러 오다니. 재밌는 그림이네.'),
      E({ affection: { itadori: 20 } }),
    ],
    fushiguro: [
      N('그림자에서 검은 개가 튀어나와 언니의 칼을 물었다.'),
      L('후시구로', '얘기 들었어. 이건 집안 일이 아니라, 우리 일이야.'),
      E({ affection: { fushiguro: 20 } }),
    ],
    kugisaki: [
      N('못 세 개가 언니의 발밑에 박혔다.'),
      L('쿠기사키', '남의 동기한테 손대지 마. 모델 계약 아직 안 끝났거든?'),
      E({ affection: { kugisaki: 20 } }),
    ],
    maki: [
      N('봉 끝이 언니의 칼을 쳐올렸다.'),
      L('마키', '집안이 데리러 왔다고? 그런 건 쫓아내는 거다. 내가 해 봐서 알아.'),
      E({ affection: { maki: 20 } }),
    ],
    gojo: [
      N('언니의 칼이, 닿기 직전에 멈췄다. 정확히는 멈춰졌다.'),
      L('고죠', '우리 학생이야. 데려가려면 나부터 지나가야지?'),
      L('언니', '…오늘은 물러나죠. 최강과 싸울 그림은 아니니까.'),
      E({ affection: { gojo: 20 } }),
    ],
  }, 'ch12_rescued'),
  {
    id: 'ch12_rescued', chapter: 12, title: '가문의 그림자', bg: 'night_room', nodes: [
      I('털어놓길 잘했다. 혼자였다면, 지금쯤 가문의 방이었을 거야.'),
      E({ set: { affiliation: 'school' }, alignment: 15 }),
      G('ch12_end'),
    ],
  },
  {
    id: 'ch12_taken', chapter: 12, title: '가문의 그림자 · 끌려감', bg: 'kage_room', nodes: [
      N('눈을 떴을 때, 익숙한 천장이 보였다. 카게 저택, 사츠키의 옛 방.'),
      L('언니', '미안해. 그래도 여기가 네 자리야.'),
      E({ set: { affiliation: 'clan' }, alignment: -20 }),
      G('ch12_end'),
    ],
  },
  {
    id: 'ch12_end', chapter: 12, title: '2차 결산', bg: 'night_room', nodes: [
      S('2차 아크 결산'),
      N('— 3차 아크 「시부야 사변」으로 이어집니다. —'),
      G('tr_p8'),
    ],
  },
  training('tr_p8', 12, 'p8_halloween', '시월 말', 'night_room', 'ch13_01'),
];
