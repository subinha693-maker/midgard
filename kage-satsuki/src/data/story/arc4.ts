// 4차 아크 · 챕터 19~25 · 사형 집행 ~ 사멸회유 ~ 고죠 봉인 해제
// 확정: 사멸회유는 도쿄 제1 결계 고정. 스쿠나의 후시구로 강탈은 원작 고정.
import type { Scene } from '../../engine/types';
import { N, L, I, G, E, S, byTop, training } from './helpers';

export const arc4: Scene[] = [
  // ───────── 챕터 19. 처형 명령 ─────────
  {
    id: 'ch19_01', chapter: 19, title: '처형 명령', bg: 'night_room', nodes: [
      N('시부야 이후. 상층부는 이타도리 유지의 즉시 처형을 명했다. 집행자는 특급 술사 오코츠 유타.'),
      { type: 'branch', cases: [{ if: "affiliation == 'clan'", goto: 'ch19_clan' }], else: 'ch19_school' },
    ],
  },
  {
    id: 'ch19_school', chapter: 19, title: '처형 명령 · 위에서 온 말', bg: 'night_room', nodes: [
      N('사츠키의 휴대전화에 낯선 번호. 처음 카게 가문에 의뢰했던, "위"의 목소리다.'),
      L('???', '카게의 차녀. 오코츠를 보조해라. 그릇을 끝내는 일이다. 네 집이 원래 받았던 일이지.'),
      G('ch19_nanami_check'),
    ],
  },
  {
    id: 'ch19_clan', chapter: 19, title: '처형 명령 · 집의 명령', bg: 'kage_room', nodes: [
      L('가주', '위에서 다시 의뢰가 왔다. 그릇을 끝내라. 이번엔 네 손으로.'),
      I('결국 처음 받은 일로 돌아왔다. 감시하고, 명이 떨어지면 처리한다.'),
      G('ch19_nanami_check'),
    ],
  },
  {
    id: 'ch19_nanami_check', chapter: 19, title: '처형 명령', bg: 'night_room', nodes: [
      { type: 'branch', cases: [{ if: 'flags.if_nanami', goto: 'ch19_nanami' }], else: 'ch19_choice' },
    ],
  },
  {
    id: 'ch19_nanami', chapter: 19, title: '처형 명령 · 병실', bg: 'night_room', nodes: [
      N('붕대를 감은 나나미가 병실 침대에서 사츠키를 불렀다.'),
      L('나나미', '어른이 내린 명령이라고 해서, 그게 옳다는 보장은 없습니다.'),
      L('나나미', '저는 그걸 너무 늦게 배웠습니다. 학생은 일찍 배우세요.'),
      E({ affection: { nanami: 10 }, alignment: 5 }),
      G('ch19_choice'),
    ],
  },
  {
    id: 'ch19_choice', chapter: 19, title: '처형 명령 · 선택', bg: 'night_room', nodes: [
      { type: 'choice', prompt: '처형 보조 명령을 받았다.', options: [
        { label: '따른다', effect: { alignment: -15, choice: { execution: 'obey' } }, goto: 'ch19_obey' },
        { label: '거부한다', effect: { alignment: 15, affection: { itadori: 10 }, choice: { execution: 'refuse' } }, goto: 'ch19_refuse' },
        { label: '따르는 척한다', effect: { aesthetic: 1, choice: { execution: 'pretend' } }, goto: 'ch19_pretend' },
      ] },
    ],
  },
  {
    id: 'ch19_obey', chapter: 19, title: '처형 명령 · 따르다', bg: 'alley', nodes: [
      N('사츠키는 오코츠의 뒤를 따랐다. 그런데 오코츠는 한 번도 뒤를 돌아보지 않았다. 정확히는, 사츠키를 따돌렸다.'),
      N('며칠 뒤에야 알았다. 처형은 처음부터 연극이었다는 것을.'),
      L('오코츠', '미안해. 너까지 속여야 했어. 네 집 사정은 들었거든.'),
      I('나는 또, 끝을 고르지 못했다.'),
      G('ch20_01'),
    ],
  },
  {
    id: 'ch19_refuse', chapter: 19, title: '처형 명령 · 거부', bg: 'night_room', nodes: [
      L('사츠키', '싫어요. 그 그림은 제가 그리지 않을 거예요.'),
      L('???', '그럼 너도 같은 줄에 선 것이다.'),
      N('전화가 끊겼다. 그 밤부터, 사츠키 주변에도 감시의 기척이 붙었다.'),
      G('ch20_01'),
    ],
  },
  {
    id: 'ch19_pretend', chapter: 19, title: '처형 명령 · 연극', bg: 'alley', nodes: [
      N('사츠키는 명령에 응했다. 그리고 집행 장소에서, 오코츠와 눈이 마주쳤다.'),
      L('오코츠', '…너도구나?'),
      L('사츠키', '처음부터 끝까지 연기할 거면, 피의 각도까지 맞춰야 해요. 제가 도울게요.'),
      N('기척을 지우는 기술은, 죽음을 꾸미는 데에도 쓸모가 있었다.'),
      L('오코츠', '든든하다. 고마워.'),
      G('ch20_01'),
    ],
  },

  // ───────── 챕터 20. 젠인의 밤 ─────────
  {
    id: 'ch20_01', chapter: 20, title: '젠인의 밤', bg: 'night_room', nodes: [
      N('소식이 들려왔다. 젠인 가문의 저택에서 피가 흘렀다. 마키의 동생이 죽고, 마키가 가문을 무너뜨렸다고.'),
      { type: 'branch', cases: [{ if: 'affection.maki >= 50', goto: 'ch20_maki' }], else: 'ch20_alone' },
    ],
  },
  {
    id: 'ch20_maki', chapter: 20, title: '젠인의 밤 · 선배', bg: 'night_room', nodes: [
      N('며칠 뒤, 고전 뒷마당. 마키가 혼자 앉아 있다. 안경을 쓰지 않은 채로.'),
      L('마키', '너네 집도 내 집이랑 비슷하냐?'),
      L('사츠키', '더 조용해요. 다들 예쁘게 웃으면서 칼을 갈아요.'),
      L('마키', '그럼 언젠가 너도 할 거냐. 내가 한 거.'),
      I('선배는 끝을 냈다. 그 끝은, 아름답지 않았을 거다. 그래도.'),
      L('사츠키', '저는… 제 방식으로 끝낼게요. 선이 남는 쪽으로.'),
      E({ affection: { maki: 20 } }),
      G('ch21_01'),
    ],
  },
  {
    id: 'ch20_alone', chapter: 20, title: '젠인의 밤', bg: 'night_room', nodes: [
      I('집안을 끝낸 사람이 있다. 그 사람도, 동기와 비슷한 나이에.'),
      I('그럼 나는. 카게는.'),
      G('ch21_01'),
    ],
  },

  // ───────── 챕터 21. 카게의 밤 (오리지널) ─────────
  {
    id: 'ch21_01', chapter: 21, title: '카게의 밤', bg: 'kage_dawn', nodes: [
      { type: 'branch', cases: [{ if: "affiliation == 'clan'", goto: 'ch21_clan' }], else: 'ch21_school' },
    ],
  },
  {
    id: 'ch21_school', chapter: 21, title: '카게의 밤 · 귀향', bg: 'kage_dawn', nodes: [
      N('사츠키는 혼자 카게 본가로 향하려 했다. 그런데 정문에 누군가 기다리고 있다.'),
      { type: 'choice', prompt: '함께 가겠다고 한다.', options: [
        { label: '데려간다', effect: { choice: { ch21_with: 'yes' } }, goto: 'ch21_with' },
        { label: '혼자 간다', effect: { aesthetic: 2, choice: { ch21_with: 'no' } }, goto: 'ch21_gate' },
      ] },
    ],
  },
  ...byTop('ch21_with', 21, '카게의 밤 · 동행', 'kage_dawn', {
    itadori: [L('이타도리', '네 집 일이면 이제 내 일이기도 해. 감시받던 사이잖아, 우리.'), E({ affection: { itadori: 15 } })],
    fushiguro: [L('후시구로', '집안을 정리하러 가는 거지. …나도 언젠가 해야 할 일이야. 옆에서 보게 해 줘.'), E({ affection: { fushiguro: 15 } })],
    kugisaki: [L('쿠기사키', '…'), N('쿠기사키는 아직 돌아오지 않았다. 대신 그녀의 망치가 사츠키의 가방에 들어 있다. 쿠기사키 쪽 사람들이 맡겨 준 것.'), E({ affection: { kugisaki: 10 } })],
    maki: [L('마키', '먼저 해 본 사람이 옆에 있는 게 낫지. 가자.'), E({ affection: { maki: 15 } })],
    gojo: [N('고죠는 아직 봉인되어 있다. 정문에는 아무도 없다.'), I('선생님이라면 "다녀와"라고 했겠지.'), E({ affection: { gojo: 5 } })],
  }, 'ch21_gate'),
  {
    id: 'ch21_clan', chapter: 21, title: '카게의 밤 · 집 안에서', bg: 'kage_room', nodes: [
      N('카게 저택. 가문은 켄자쿠에게 받은 대가로 사멸회유에 참가할 준비를 하고 있다.'),
      I('나는 이 집의 칼이다. …정말 그래?'),
      { type: 'choice', prompt: '마지막으로 고를 수 있다.', options: [
        { label: '돌아선다', effect: { alignment: 20 }, goto: 'ch21_gate' },
        { label: '받아들인다', effect: { set: { clanFate: 'returned' }, alignment: -20 }, goto: 'ch21_returned' },
      ] },
    ],
  },
  {
    id: 'ch21_gate', chapter: 21, title: '카게의 밤 · 언니', bg: 'kage_room', nodes: [
      N('안뜰. 달빛 아래 언니가 서 있다. 이번에는 웃지 않는다.'),
      L('언니', '세 번째야. 이번엔 끝까지 가자, 사츠키.'),
      { type: 'battle', battleId: 'ch21_sister', record: 'ch21_sister', goto: {} },
      { type: 'branch', cases: [{ if: "aesthetic >= 8 && battles.ch21_sister == 'perfect'", goto: 'ch21_sister_live' }], else: 'ch21_sister_fall' },
    ],
  },
  {
    id: 'ch21_sister_live', chapter: 21, title: '카게의 밤 · 언니', bg: 'kage_room', nodes: [
      N('사츠키의 칼끝은 언니의 머리끈만 끊었다. 긴 머리가 달빛에 흩어진다.'),
      L('언니', '…예쁘게 끝냈네. 처음으로 졌다고 인정할게.'),
      N('언니는 칼을 내려놓고 저택을 떠났다. 다시 돌아오지 않을 걸음으로.'),
      E({ choice: { sister: 'alive' }, aesthetic: 1 }),
      G('ch21_father'),
    ],
  },
  {
    id: 'ch21_sister_fall', chapter: 21, title: '카게의 밤 · 언니', bg: 'kage_room', nodes: [
      { type: 'branch', cases: [{ if: "battles.ch21_sister == 'lose'", goto: 'ch21_sister_win' }], else: 'ch21_sister_down' },
    ],
  },
  {
    id: 'ch21_sister_down', chapter: 21, title: '카게의 밤 · 언니', bg: 'kage_room', nodes: [
      N('언니가 쓰러졌다. 숨은 붙어 있지만, 다시는 칼을 쥐지 못할 상처다.'),
      L('언니', '빨리 끝내는 게… 내 방식이었는데. 너는 늦게, 깊게 베는구나.'),
      E({ choice: { sister: 'wounded' } }),
      G('ch21_father'),
    ],
  },
  {
    id: 'ch21_sister_win', chapter: 21, title: '카게의 밤 · 패배', bg: 'kage_room', nodes: [
      N('사츠키가 무릎을 꿇었다. 언니는 칼을 거두고 저택 안으로 향하는 길을 비켜 주었다.'),
      L('언니', '아버지한테 가. 거기서 질 거면, 나한테 진 걸로 충분하니까.'),
      E({ choice: { sister: 'stood_aside' } }),
      G('ch21_father'),
    ],
  },
  {
    id: 'ch21_father', chapter: 21, title: '카게의 밤 · 가주', bg: 'kage_room', nodes: [
      N('다실. 가주가 차를 우리고 있다. 처음 칼을 건네받았던 그 자리.'),
      L('가주', '끝나 있게 하라고 가르쳤다.'),
      L('사츠키', '네. 그래서 오늘은 제가 끝을 고를게요.'),
      { type: 'choice', prompt: '무엇을 고를까.', options: [
        { label: '가문을 끝낸다', goto: 'ch21_end_fight' },
        { label: '연을 끊고 떠난다', effect: { set: { clanFate: 'severed' }, alignment: 10 }, goto: 'ch21_severed' },
        { label: '돌아간다', effect: { set: { clanFate: 'returned', affiliation: 'clan' }, alignment: -30 }, goto: 'ch21_returned' },
      ] },
    ],
  },
  {
    id: 'ch21_end_fight', chapter: 21, title: '카게의 밤 · 결전', bg: 'kage_room', nodes: [
      N('찻잔이 쓰러지고, 다다미 위로 차가 번졌다. 두 사람의 기척이 동시에 지워진다.'),
      { type: 'battle', battleId: 'ch21_father', record: 'ch21', goto: { lose: 'ch21_father_lose' } },
      N('가주의 칼이 두 동강 났다. 콘크리트도 벤다는 가문의 칼은, 결국 가문을 베었다.'),
      L('가주', '…그 선. 내가 가르친 게 아니군.'),
      L('사츠키', '네. 제가 그린 거예요.'),
      N('그날 밤, 카게 가문은 해체되었다. 사츠키는 가문의 칼만 들고 저택을 나섰다.'),
      E({ set: { clanFate: 'dissolved', affiliation: 'school' }, alignment: 20 }),
      G('ch22_01'),
    ],
  },
  {
    id: 'ch21_father_lose', chapter: 21, title: '카게의 밤 · 탈출', bg: 'kage_room', nodes: [
      N('칼이 밀렸다. 사츠키는 마지막 힘으로 기척을 지워 저택을 빠져나왔다.'),
      I('끝내지 못했다. 대신, 끊었다.'),
      E({ set: { clanFate: 'severed', affiliation: 'school' } }),
      G('ch22_01'),
    ],
  },
  {
    id: 'ch21_severed', chapter: 21, title: '카게의 밤 · 떠남', bg: 'kage_dawn', nodes: [
      L('사츠키', '저는 이 집의 칼이 아니에요. 오늘부터.'),
      N('사츠키는 등을 돌렸다. 가주는 막지 않았다. 카게 가문은 남았고, 사멸회유에 참가한다.'),
      E({ set: { affiliation: 'school' } }),
      G('ch22_01'),
    ],
  },
  {
    id: 'ch21_returned', chapter: 21, title: '카게의 밤 · 귀가', bg: 'kage_room', nodes: [
      L('가주', '잘 돌아왔다.'),
      I('잘 돌아왔다. …그 말이, 왜 이렇게 추하게 들리지.'),
      E({ set: { affiliation: 'clan' } }),
      G('ch22_01'),
    ],
  },

  // ───────── 챕터 22. 텐겐과 규칙 ─────────
  {
    id: 'ch22_01', chapter: 22, title: '텐겐과 규칙', bg: 'veil', nodes: [
      { type: 'branch', cases: [{ if: "affiliation == 'clan'", goto: 'ch22_clan' }], else: 'ch22_school' },
    ],
  },
  {
    id: 'ch22_school', chapter: 22, title: '텐겐과 규칙', bg: 'veil', nodes: [
      N('결계의 가장 깊은 곳. 텐겐이 켄자쿠의 계획과, 전국에 펼쳐진 살육의 놀이 "사멸회유"를 설명한다.'),
      N('후시구로의 누나도 참가자라는 사실이 드러났다. 이타도리와 후시구로는 도쿄 제1 결계로 가기로 한다.'),
      L('후시구로', '카게. 너는 안 와도 돼. 우리 집 일이야.'),
      L('사츠키', '방금 우리 집 일 하나 끝내고 왔어. 이번엔 네 차례 도울게.'),
      E({ affection: { fushiguro: 10 } }),
      { type: 'branch', cases: [{ if: "flags.if_brothers && choices.choso == 'deal'", goto: 'ch22_choso' }], else: 'ch22_end' },
    ],
  },
  {
    id: 'ch22_choso', chapter: 22, title: '텐겐과 규칙 · 형제', bg: 'veil', nodes: [
      N('텐겐의 결계 입구. 피의 술사와 두 동생이 나란히 서 있다.'),
      L('쵸소', '빚을 갚으러 왔다. 이곳은 우리가 지킨다.'),
      I('끝내지 않은 선이, 셋이 되어 돌아왔다.'),
      G('ch22_end'),
    ],
  },
  {
    id: 'ch22_clan', chapter: 22, title: '텐겐과 규칙 · 참가자', bg: 'kage_room', nodes: [
      N('카게 가문은 켄자쿠에게서 사멸회유의 규칙을 미리 전해 받았다.'),
      L('언니', '도쿄 제1 결계. 그릇과 그 친구들이 들어온대. 우리가 맞을 상대야.'),
      I('그 친구들. …나도 그 안에 있었는데.'),
      G('ch22_end'),
    ],
  },
  {
    id: 'ch22_end', chapter: 22, title: '텐겐과 규칙', bg: 'veil', nodes: [
      N('결계 진입까지 며칠이 남았다.'),
      G('tr_p9'),
    ],
  },
  training('tr_p9', 22, 'p9_culling', '결계 진입 전', 'training', 'ch23_01'),

  // ───────── 챕터 23. 도쿄 제1 결계 ─────────
  {
    id: 'ch23_01', chapter: 23, title: '도쿄 제1 결계', bg: 'ruin', nodes: [
      N('결계 안. 무너진 도시에서 참가자들이 점수를 노리고 서로를 사냥한다.'),
      { type: 'branch', cases: [{ if: "affiliation == 'clan'", goto: 'ch23_clan' }], else: 'ch23_school' },
    ],
  },
  {
    id: 'ch23_school', chapter: 23, title: '도쿄 제1 결계 · 갈림길', bg: 'ruin', nodes: [
      N('이타도리는 사형 판결을 내리는 영역을 쓰는 참가자 쪽으로, 후시구로는 영수증으로 물건을 꺼내는 참가자 쪽으로 갈라졌다.'),
      { type: 'choice', prompt: '누구 쪽으로 갈까?', options: [
        { label: '이타도리 쪽', effect: { choice: { colony: 'itadori' }, affection: { itadori: 10 } }, goto: 'ch23_itadori' },
        { label: '후시구로 쪽', effect: { choice: { colony: 'fushiguro' }, affection: { fushiguro: 10 } }, goto: 'ch23_fushiguro' },
      ] },
    ],
  },
  {
    id: 'ch23_itadori', chapter: 23, title: '도쿄 제1 결계 · 법정 밖', bg: 'ruin', nodes: [
      N('이타도리는 재판의 영역에 갇혔다. 그 안은 사츠키가 들어갈 수 없는 곳이다.'),
      N('영역 밖에서, 점수를 노리는 참가자들이 몰려든다.'),
      L('사츠키', '재판 끝날 때까지, 아무도 저 안에 손대지 못하게 할게.'),
      { type: 'branch', cases: [{ if: 'flags.if_nanami', goto: 'ch23_itadori_nanami' }], else: 'ch23_itadori_fight' },
    ],
  },
  {
    id: 'ch23_itadori_nanami', chapter: 23, title: '도쿄 제1 결계 · 7:3', bg: 'ruin', nodes: [
      N('익숙한 넥타이. 결계에 들어온 나나미가 사츠키 옆에 섰다.'),
      L('나나미', '잔업입니다. 오늘도 길어지겠군요.'),
      L('사츠키', '빨리, 정확하게 끝내죠.'),
      E({ affection: { nanami: 10 } }),
      { type: 'battle', battleId: 'ch23_colony_nanami', record: 'ch23', goto: {} },
      G('ch23_end'),
    ],
  },
  {
    id: 'ch23_itadori_fight', chapter: 23, title: '도쿄 제1 결계 · 법정 밖', bg: 'ruin', nodes: [
      { type: 'battle', battleId: 'ch23_colony', record: 'ch23', goto: {} },
      G('ch23_end'),
    ],
  },
  {
    id: 'ch23_fushiguro', chapter: 23, title: '도쿄 제1 결계 · 영수증', bg: 'ruin', nodes: [
      N('후시구로가 상대하는 참가자는, 영수증에 적힌 것을 그대로 꺼내 쓴다.'),
      I('가진 걸 꺼내는 술식. 그럼, 안 보이는 건 꺼낼 수 없겠지.'),
      L('사츠키', '후시구로. 첫 선, 네가 만들어 준다고 했지?'),
      L('후시구로', '…기억하고 있었냐. 간다.'),
      { type: 'battle', battleId: 'ch23_reggie', record: 'ch23', goto: {} },
      E({ affection: { fushiguro: 10 } }),
      G('ch23_end'),
    ],
  },
  {
    id: 'ch23_clan', chapter: 23, title: '도쿄 제1 결계 · 반대편', bg: 'ruin', nodes: [
      N('사츠키는 카게 가문의 참가자로 결계에 들어왔다. 목표는 그릇과 그 동료들의 점수.'),
      byTopLine(),
      { type: 'choice', prompt: '칼끝 앞에, 아는 얼굴이 있다.', options: [
        { label: '벤다', effect: { alignment: -20 }, goto: 'ch23_clan_fight' },
        { label: '칼을 거둔다', effect: { alignment: 25 }, goto: 'ch23_clan_turn' },
      ] },
    ],
  },
  {
    id: 'ch23_clan_fight', chapter: 23, title: '도쿄 제1 결계 · 적', bg: 'ruin', nodes: [
      { type: 'battle', battleId: 'ch23_vs_friend', record: 'ch23', goto: {} },
      I('이겼든 졌든, 이 선은 추하다. 처음으로, 내 선이 싫다.'),
      G('ch23_end'),
    ],
  },
  {
    id: 'ch23_clan_turn', chapter: 23, title: '도쿄 제1 결계 · 돌아섬', bg: 'ruin', nodes: [
      L('사츠키', '…못 하겠어. 이건 내 그림이 아니야.'),
      N('그 순간부터 사츠키는 가문의 참가자가 아니라, 가문의 표적이 되었다.'),
      E({ set: { affiliation: 'school' } }),
      G('ch23_end'),
    ],
  },
  {
    id: 'ch23_end', chapter: 23, title: '도쿄 제1 결계', bg: 'ruin', nodes: [
      N('결계 안의 싸움이 한 고비를 넘겼다. 그리고 그날, 가장 나쁜 일이 일어난다.'),
      G('ch24_01'),
    ],
  },

  // ───────── 챕터 24. 빼앗긴 그릇 (원작 고정) ─────────
  {
    id: 'ch24_01', chapter: 24, title: '빼앗긴 그릇', bg: 'veil', nodes: [
      N('후시구로의 누나를 둘러싼 일이 벌어지던 그때, 스쿠나가 이타도리의 몸을 버리고 후시구로의 몸으로 옮겨 갔다. (원작 고정)'),
      N('후시구로의 얼굴로, 왕이 웃는다.'),
      { type: 'branch', cases: [{ if: 'flags.if_black', goto: 'ch24_black' }], else: 'ch24_after' },
    ],
  },
  {
    id: 'ch24_black', chapter: 24, title: '빼앗긴 그릇 · 약속', bg: 'veil', nodes: [
      L('스쿠나', '계집. 아직 미완성이군.'),
      L('스쿠나', '완성된 선을 기다리겠다. 마지막에 와라. 그때 꺾어 주지.'),
      I('기다린다고 했다. 그럼 나는, 완성해서 간다.'),
      G('ch24_after'),
    ],
  },
  {
    id: 'ch24_after', chapter: 24, title: '빼앗긴 그릇', bg: 'veil', nodes: [
      { type: 'branch', cases: [{ if: "topChar == 'fushiguro'", goto: 'ch24_fushi' }], else: 'ch25_01' },
    ],
  },
  {
    id: 'ch24_fushi', chapter: 24, title: '빼앗긴 그릇 · 되찾을 것', bg: 'veil', nodes: [
      I('후시구로의 얼굴. 후시구로의 손. 그런데 그 안에, 후시구로가 없다.'),
      I('되찾는다. 이건 처음으로, 누가 시켜서가 아니라 내가 그리고 싶은 끝이다.'),
      E({ affection: { fushiguro: 10 }, choice: { goal: 'reclaim_fushiguro' } }),
      G('ch25_01'),
    ],
  },

  // ───────── 챕터 25. 옥문강 ─────────
  {
    id: 'ch25_01', chapter: 25, title: '옥문강', bg: 'veil', nodes: [
      N('봉인을 여는 작전. 사츠키는 주변을 지키는 역할을 맡았다.'),
      { type: 'battle', battleId: 'ch25_guard', record: 'ch25', goto: {} },
      N('그리고, 상자가 열렸다. 눈가리개를 한 남자가, 아무 일도 없었다는 듯 기지개를 켠다.'),
      { type: 'branch', cases: [
        { if: 'affection.gojo >= 60', goto: 'ch25_gojo_high' },
        { if: 'affection.gojo >= 30', goto: 'ch25_gojo_mid' },
      ], else: 'ch25_gojo_low' },
    ],
  },
  {
    id: 'ch25_gojo_high', chapter: 25, title: '옥문강 · 귀환', bg: 'veil', nodes: [
      L('고죠', '어라, 칼 쥐는 법이 달라졌네. 누구 그림이야, 그거?'),
      L('사츠키', '제 거예요. 이제는.'),
      L('고죠', '좋아. 그럼 그 그림, 마지막까지 보여 줘.'),
      G('ch25_end'),
    ],
  },
  {
    id: 'ch25_gojo_mid', chapter: 25, title: '옥문강 · 귀환', bg: 'veil', nodes: [
      L('고죠', '카게네 둘째, 아직 살아 있었구나. 잘했어.'),
      G('ch25_end'),
    ],
  },
  {
    id: 'ch25_gojo_low', chapter: 25, title: '옥문강 · 귀환', bg: 'veil', nodes: [
      N('고죠는 사츠키를 한 번 보고, 아무 말 없이 지나쳤다.'),
      I('나를 기억하지 못하는 걸까. 아니면, 아직 볼 게 없는 걸까.'),
      G('ch25_end'),
    ],
  },
  {
    id: 'ch25_end', chapter: 25, title: '4차 결산', bg: 'night_room', nodes: [
      S('4차 아크 결산'),
      N('— 최종 아크 「신주쿠 결전」으로 이어집니다. —'),
      G('tr_p10'),
    ],
  },
  training('tr_p10', 25, 'p10_before_final', '결전 전', 'training', 'ch26_01'),
];

/** 가문 측 루트에서 결계 안 첫 대면: 호감도 1위 인물의 얼굴이 보인다 */
function byTopLine() {
  return { type: 'line' as const, speaker: '', text: '폐허 너머, 가장 자주 그렸던 얼굴이 보인다.' };
}
