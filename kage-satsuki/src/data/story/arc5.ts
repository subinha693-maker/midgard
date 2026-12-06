// 5차(최종) 아크 · 챕터 26~30 · 신주쿠 결전
// 확정: 고죠 사망 원작 고정 / 사츠키는 결정적 보조(마무리는 이타도리) / 배드에 사츠키 사망 포함.
// 이 아크가 기록하는 값 (엔딩 판정이 읽는다)
//   choices.ch26_turn : 'turn'(복귀 루트에서 돌아섬) | 'stay'(끝까지 가문)
//   battles.ch27      : 가문 결판 (win / perfect / lose)
//   choices.ch27      : 'settled' | 'rescued' | 'wounded' | 'stay'
//   battles.ch28      : 교대 생존전 (survive / faint)
//   choices.ch28      : 'alive' | 'wounded' | 'down' | 'stay'
//   choices.ch29      : 'complete' | 'partial' | 'none'
import type { Scene } from '../../engine/types';
import { N, L, I, G, E, S, byTop } from './helpers';

export const arc5: Scene[] = [
  // ───────── 챕터 26. 결전 전야 ─────────
  {
    id: 'ch26_01', chapter: 26, title: '결전 전야', bg: 'night_room', nodes: [
      N('12월 23일. 고죠 사토루가 돌아왔고, 내일 신주쿠에서 스쿠나와 맞선다.'),
      N('도쿄의 하늘이 이상하리만치 맑았다. 사츠키는 오랜만에 붓을 들었다가, 그냥 내려놓았다.'),
      I('내일 그릴 선은 종이 위에 있지 않다.'),
      { type: 'branch', cases: [
        { if: "clanFate == 'returned'", goto: 'ch26_returned' },
        { if: "clanFate == 'dissolved'", goto: 'ch26_dissolved' },
      ], else: 'ch26_severed' },
    ],
  },
  {
    id: 'ch26_dissolved', chapter: 26, title: '결전 전야 · 이어받은 칼', bg: 'night_room', nodes: [
      N('카게 가문은 이제 없다. 남은 것은 허리의 카타나와, 그 칼에 새겨진 이름뿐이다.'),
      L('사츠키', '집은 지웠지만 칼은 버리지 않았어요. 이건 제가 고른 무게니까.'),
      L('야가', '고전 측 전력으로 등록하마. 배치는 켄자쿠 쪽 외곽이다.'),
      E({ alignment: 10 }),
      G('ch26_night'),
    ],
  },
  {
    id: 'ch26_severed', chapter: 26, title: '결전 전야 · 남은 이름', bg: 'night_room', nodes: [
      N('이지치가 한 장의 보고서를 건넸다. 남은 카게 가문 사람들이 켄자쿠 쪽 전력에 이름을 올렸다는 내용이다.'),
      I('끊은 줄 알았던 실이, 내일 같은 전장에 묶여 있다.'),
      { type: 'choice', prompt: '배치를 정한다.', options: [
        { label: '켄자쿠 쪽 전장을 자원한다', effect: { aesthetic: 1, choice: { ch26_post: 'kenjaku' } }, goto: 'ch26_severed_go' },
        { label: '정해진 배치를 따른다', effect: { alignment: 5, choice: { ch26_post: 'assigned' } }, goto: 'ch26_severed_go' },
      ] },
    ],
  },
  {
    id: 'ch26_severed_go', chapter: 26, title: '결전 전야 · 남은 이름', bg: 'night_room', nodes: [
      N('어느 쪽을 고르든, 카게의 사람들은 사츠키를 찾아올 것이다. 그들은 그런 식으로 일한다.'),
      G('ch26_night'),
    ],
  },
  {
    id: 'ch26_returned', chapter: 26, title: '결전 전야 · 반대편', bg: 'kage_room', nodes: [
      N('사츠키는 카게 저택에 있다. 내일, 켄자쿠 쪽 전력으로 신주쿠에 선다.'),
      L('가주', '이기는 쪽에 서는 것. 그게 카게가 몇 백 년을 살아남은 방식이다.'),
      N('밤이 깊었을 때, 저택 담장 너머에서 익숙한 기척이 느껴졌다.'),
      G('ch26_visit'),
    ],
  },
  ...byTop('ch26_visit', 26, '결전 전야 · 찾아온 사람', 'kage_dawn', {
    itadori: [
      L('이타도리', '담 넘는 거 처음 해 봐. 생각보다 쉽네. …아니, 그게 중요한 게 아니고.'),
      L('이타도리', '내일 반대편에 서면, 나 너한테 주먹 못 쓸 것 같아. 그러니까 이쪽으로 와.'),
    ],
    fushiguro: [
      N('담장 아래, 그림자에서 옥견 한 마리가 고개를 내밀었다. 주인은 이미 스쿠나에게 몸을 빼앗겼는데도. [추측: 남은 식신은 오리지널 연출]'),
      N('옥견이 물고 온 쪽지에는 후시구로의 글씨가 짧게 적혀 있었다. "돌아올 자리는 비워 뒀다."'),
    ],
    kugisaki: [
      N('담장 위에 판다가 앉아 있었다. 손에는 쿠기사키의 병실에서 가져온 스케치북이 들려 있다.'),
      L('판다', '노바라가 깨어 있었으면 이렇게 말했을 거래. "그 촌스러운 집안 옷 입고 나오면 절교야."'),
      N('스케치북 마지막 장에는, 사츠키가 그리다 만 쿠기사키의 옆얼굴이 있었다.'),
    ],
    maki: [
      L('마키', '젠인도 카게도 똑같아. 안에서 썩는 거 기다리다간 같이 썩는다.'),
      L('마키', '나와. 칼은 들고. 그건 네 거니까.'),
    ],
    gojo: [
      L('고죠', '선생님이 학생 집 담장에 걸터앉아 있는 건 좀 수상하지? 근데 오늘만 봐 줘.'),
      L('고죠', '내일 난 꽤 바쁠 거야. 그러니까 지금 말해 둘게. 네 칼은 네가 골라.'),
    ],
  }, 'ch26_turn'),
  {
    id: 'ch26_turn', chapter: 26, title: '결전 전야 · 선택', bg: 'kage_dawn', nodes: [
      { type: 'choice', prompt: '담장 너머의 목소리에 답한다.', options: [
        { label: '돌아선다', effect: { alignment: 30, set: { clanFate: 'severed', affiliation: 'school' }, choice: { ch26_turn: 'turn' } }, goto: 'ch26_turned' },
        { label: '남는다', effect: { alignment: -10, choice: { ch26_turn: 'stay' } }, goto: 'ch26_stayed' },
      ] },
    ],
  },
  {
    id: 'ch26_turned', chapter: 26, title: '결전 전야 · 돌아서다', bg: 'kage_dawn', nodes: [
      N('사츠키는 가문의 문장이 박힌 하오리를 벗어 마루에 개어 두었다. 칼만 들고 담을 넘었다.'),
      I('아버지, 이번 선은 제가 그었어요. 삐뚤어도 제 것이에요.'),
      G('ch26_night'),
    ],
  },
  {
    id: 'ch26_stayed', chapter: 26, title: '결전 전야 · 남다', bg: 'kage_room', nodes: [
      L('사츠키', '…돌아가. 내일 만나면, 나는 카게로서 서 있을 거야.'),
      N('기척이 멀어진다. 사츠키는 그 발소리가 사라질 때까지 숨을 쉬지 않았다.'),
      G('ch27_01'),
    ],
  },
  ...byTop('ch26_night', 26, '결전 전야 · 마지막 밤', 'night_room', {
    itadori: [
      N('기숙사 옥상. 이타도리가 편의점 봉지를 흔들며 올라왔다.'),
      L('이타도리', '내일 끝나면 뭐 할 거야? 난 일단 잠부터 잘래. 사흘 정도.'),
      L('사츠키', '네 얼굴 그릴 거야. 처음 만났을 때부터 미뤄 둔 거.'),
      L('이타도리', '진짜? 그럼 나 살아 있어야겠네. 모델이 없으면 곤란하잖아.'),
      E({ affection: { itadori: 10 } }),
    ],
    fushiguro: [
      N('후시구로의 빈 방 앞. 사츠키는 문을 두드리지 않고 등을 기댔다.'),
      I('내일 그 몸 안에서 네가 아직 버티고 있다면, 그 틈은 내가 찾을게.'),
      N('복도 끝에서 츠미키의 사진을 든 이타도리가 사츠키를 보고 고개를 숙였다.'),
      E({ affection: { fushiguro: 10 } }),
    ],
    kugisaki: [
      N('쿠기사키의 침대 옆. 시부야 이후로 그녀는 아직 깨어나지 않았다.'),
      N('사츠키는 쿠기사키가 좋아하던 머리핀 하나를 주머니에 넣고, 작은 스케치 한 장을 베개 옆에 두었다.'),
      L('사츠키', '일어나면 혼내 줘. 그림 마음대로 그렸다고. 핀은 내일 돌려줄게.'),
      E({ affection: { kugisaki: 10 } }),
    ],
    maki: [
      N('도장. 마키가 말없이 목검 하나를 던졌다.'),
      L('마키', '한 판. 내일 손이 굳으면 안 되니까.'),
      N('세 합 만에 승부가 났다. 누가 이겼는지는 둘 다 말하지 않았다.'),
      L('마키', '살아서 와. 다음 판 해야 하니까.'),
      E({ affection: { maki: 10 } }),
    ],
    gojo: [
      N('교무실 불이 하나만 켜져 있다. 고죠가 눈가리개를 내리고 창밖을 보고 있었다.'),
      L('고죠', '내가 이기면 오늘 밤 한 얘기는 다 잊어버려.'),
      L('고죠', '지면, 그때는 네 선으로 마무리해 줘. 이타도리 혼자 그리게 두지 말고.'),
      L('사츠키', '선생님은 모델로는 최악이에요. 가만히 있질 않으니까.'),
      L('고죠', '하하. 그럼 내일은 꽤 가만히 있을지도 모르겠네.'),
      E({ affection: { gojo: 10 } }),
    ],
  }, 'ch27_01'),

  // ───────── 챕터 27. 최강의 끝 ─────────
  {
    id: 'ch27_01', chapter: 27, title: '최강의 끝', bg: 'ruin', nodes: [
      N('12월 24일, 신주쿠. 거리 하나가 통째로 비워졌다.'),
      N('멀리서 두 개의 영역이 부딪쳤다. 하늘이 몇 번이고 갈라졌다 닫혔다. 화면 너머로 보던 사람들은 숨을 쉬지 않았다.'),
      I('저건 선이 아니다. 세계를 다시 그리는 일이다.'),
      N('그리고 어느 순간, 소리가 멈췄다. 고죠 사토루가 쓰러졌다는 소식이 무전으로 들어왔다.'),
      { type: 'branch', cases: [{ if: "affection.gojo >= 60", goto: 'ch27_gojo_fall_high' }], else: 'ch27_gojo_fall' },
    ],
  },
  {
    id: 'ch27_gojo_fall_high', chapter: 27, title: '최강의 끝', bg: 'ruin', nodes: [
      N('사츠키는 칼자루를 쥔 손이 떨리는 것을 처음으로 느꼈다.'),
      I('네 선으로 마무리해 달라고 했지. 알았어요. 그러니까, 지금은 울지 않아요.'),
      E({ stress: 10 }),
      G('ch27_field'),
    ],
  },
  {
    id: 'ch27_gojo_fall', chapter: 27, title: '최강의 끝', bg: 'ruin', nodes: [
      N('누군가 무전기를 떨어뜨렸다. 아무도 줍지 않았다.'),
      I('최강이 끝나는 장면에도, 선은 남는구나.'),
      G('ch27_field'),
    ],
  },
  {
    id: 'ch27_field', chapter: 27, title: '최강의 끝 · 반대편 전장', bg: 'ruin', nodes: [
      N('켄자쿠 쪽 전장. 그곳에 카게 가문의 사람들이 있었다.'),
      { type: 'branch', cases: [
        { if: "choices.ch26_turn == 'stay'", goto: 'ch27_stay' },
        { if: "clanFate == 'dissolved'", goto: 'ch27_remnant' },
      ], else: 'ch27_father' },
    ],
  },
  {
    id: 'ch27_remnant', chapter: 27, title: '최강의 끝 · 카게의 잔당', bg: 'ruin', nodes: [
      N('해체된 가문에서 떨어져 나간 사람들이 켄자쿠의 깃발 아래 서 있었다. 사츠키에게 칼 쥐는 법을 처음 가르친 사범도 그중에 있었다.'),
      L('사범', '아가씨. 집을 지웠으면 그 칼도 내려놓으셨어야지요.'),
      L('사츠키', '이 칼은 집이 아니라 제 손에 붙어 있어요.'),
      { type: 'battle', battleId: 'ch27_remnant', record: 'ch27', goto: { lose: 'ch27_lost' } },
      G('ch27_settled'),
    ],
  },
  {
    id: 'ch27_father', chapter: 27, title: '최강의 끝 · 가주', bg: 'ruin', nodes: [
      L('가주', '연을 끊었다더니, 결국 나를 찾아왔구나.'),
      L('사츠키', '찾아온 게 아니에요. 끝을 보러 왔어요.'),
      { type: 'branch', cases: [
        { if: "choices.sister == 'alive'", goto: 'ch27_father_sister_ally' },
        { if: "choices.sister == 'stood_aside' || choices.sister == 'wounded'", goto: 'ch27_father_sister_foe' },
      ], else: 'ch27_father_alone' },
    ],
  },
  {
    id: 'ch27_father_sister_ally', chapter: 27, title: '최강의 끝 · 언니', bg: 'ruin', nodes: [
      N('가주의 등 뒤에서, 머리를 짧게 자른 여자가 걸어 나왔다. 언니였다. 칼끝은 가주를 향해 있었다.'),
      L('언니', '머리끈 값은 받아야지. 이번엔 네 옆에 설게.'),
      { type: 'battle', battleId: 'ch27_father_duo', record: 'ch27', goto: { lose: 'ch27_lost' } },
      G('ch27_settled'),
    ],
  },
  {
    id: 'ch27_father_sister_foe', chapter: 27, title: '최강의 끝 · 언니와 가주', bg: 'ruin', nodes: [
      L('언니', '네 번째야, 사츠키. 이번엔 아버지도 계셔.'),
      I('둘의 기척이 동시에 사라진다. 카게의 기술을 카게 둘이서. 가장 보기 싫은 그림이다.'),
      { type: 'battle', battleId: 'ch27_kage_both', record: 'ch27', goto: { lose: 'ch27_lost' } },
      G('ch27_settled'),
    ],
  },
  {
    id: 'ch27_father_alone', chapter: 27, title: '최강의 끝 · 가주', bg: 'ruin', nodes: [
      { type: 'battle', battleId: 'ch27_father', record: 'ch27', goto: { lose: 'ch27_lost' } },
      G('ch27_settled'),
    ],
  },
  {
    id: 'ch27_settled', chapter: 27, title: '최강의 끝 · 결판', bg: 'ruin', nodes: [
      N('마지막 카게의 칼이 땅에 떨어졌다. 사츠키는 그것을 줍지 않았다.'),
      L('사츠키', '카게의 이야기는 여기서 끝이에요. 다음 장은 제가 쓸게요.'),
      E({ alignment: 10, choice: { ch27: 'settled' } }),
      G('ch27_kenjaku'),
    ],
  },
  {
    id: 'ch27_lost', chapter: 27, title: '최강의 끝 · 패배', bg: 'ruin', nodes: [
      N('무릎이 꺾였다. 내려오는 칼날이 보였다. 그리고—'),
      { type: 'branch', cases: [{ if: 'topAffection >= 60', goto: 'ch27_rescue' }], else: 'ch27_wounded' },
    ],
  },
  ...byTop('ch27_rescue', 27, '최강의 끝 · 구하러 온 사람', 'ruin', {
    itadori: [
      N('주먹 하나가 칼날을 옆으로 쳐냈다. 이타도리가 숨을 몰아쉬며 사츠키 앞에 섰다.'),
      L('이타도리', '미안, 늦었지. 근데 혼자 다 하지 마. 너 그거 버릇이야.'),
    ],
    fushiguro: [
      N('그림자가 일어서며 칼날을 삼켰다. 하지만 그 그림자의 주인은 여기 없다.'),
      N('옥견 한 마리가 사츠키의 소매를 물고 끌었다. 주인이 떠나기 전에 남겨 둔 마지막 명령이었다. [추측: 식신의 잔존은 오리지널 연출]'),
    ],
    kugisaki: [
      N('주머니 속 머리핀이 손에 걸렸다. 사츠키는 그것으로 상대의 눈가를 찔렀다. 쿠기사키라면 분명 웃었을 방식이었다.'),
      I('돌려주기로 했으니까. 여기서 잃어버릴 수는 없지.'),
    ],
    maki: [
      N('묵직한 칼등이 상대를 벽까지 날려 보냈다. 마키가 어깨에 칼을 걸쳤다.'),
      L('마키', '가문 일은 가문 사람끼리라며. 나도 그 일 끝내 본 사람이야.'),
    ],
    gojo: [
      N('아무도 오지 않았다. 대신 사츠키는 귓가에서 들리던 목소리를 기억해 냈다. "네 칼은 네가 골라."'),
      N('쓰러진 채로 뽑은 칼이 상대의 발목을 그었다. 언젠가 고죠가 장난처럼 가르쳐 준 각도였다.'),
    ],
  }, 'ch27_rescued'),
  {
    id: 'ch27_rescued', chapter: 27, title: '최강의 끝 · 결판', bg: 'ruin', nodes: [
      N('카게의 사람들은 물러났다. 끝을 본 것은 아니지만, 사츠키는 살아남았다.'),
      E({ choice: { ch27: 'rescued' } }),
      G('ch27_kenjaku'),
    ],
  },
  {
    id: 'ch27_wounded', chapter: 27, title: '최강의 끝 · 중상', bg: 'ruin', nodes: [
      N('칼날은 어깨를 깊게 갈랐다. 사츠키는 은기척골로 겨우 몸을 숨겨 전선에서 빠져나왔다.'),
      I('오른팔이 무겁다. 선이 흔들릴 거다.'),
      E({ choice: { ch27: 'wounded' }, stats: { stamina: -10, strength: -10 }, fatigue: 30 }),
      G('ch27_kenjaku'),
    ],
  },
  {
    id: 'ch27_stay', chapter: 27, title: '최강의 끝 · 반대편', bg: 'ruin', nodes: [
      N('사츠키는 카게의 하오리를 입고 켄자쿠 쪽 진영에 서 있었다. 고전 측 술사 하나가 앞을 막았다.'),
      L('술사', '카게 사츠키. 너는 그쪽 사람이 아니었잖아.'),
      L('사츠키', '처음부터 이쪽 사람이었어요. 잠깐 길을 잃었을 뿐.'),
      { type: 'battle', battleId: 'ch27_vs_school', record: 'ch27', goto: {} },
      E({ choice: { ch27: 'stay' }, alignment: -10 }),
      G('ch27_kenjaku'),
    ],
  },
  {
    id: 'ch27_kenjaku', chapter: 27, title: '최강의 끝 · 천 년의 끝', bg: 'ruin', nodes: [
      N('켄자쿠의 최후는 사츠키의 몫이 아니었다. 다른 술사들이 그 일을 끝냈고, 사츠키는 멀리서 그것을 보았다.'),
      I('천 년을 그려 온 손이 멈춘다. 완성되지 않은 그림은 이렇게 끝나는구나.'),
      { type: 'branch', cases: [{ if: "choices.ch26_turn == 'stay'", goto: 'ch27_stay_after' }], else: 'ch28_01' },
    ],
  },
  {
    id: 'ch27_stay_after', chapter: 27, title: '최강의 끝 · 빈 왕좌', bg: 'kage_room', nodes: [
      L('가주', '켄자쿠가 죽었다. 이긴 쪽은 없다. 그렇다면 남은 쪽이 이긴 거다.'),
      L('가주', '사츠키. 이제부터 카게는 어둠 전체를 맡는다.'),
      N('사츠키는 대답하지 않았다. 멀리 신주쿠에서, 아직 싸움이 계속되고 있었다.'),
      E({ choice: { ch28: 'stay', ch29: 'none' } }),
      G('ch28_stay'),
    ],
  },

  // ───────── 챕터 28. 이어받은 싸움 ─────────
  {
    id: 'ch28_stay', chapter: 28, title: '이어받은 싸움 · 바깥에서', bg: 'kage_room', nodes: [
      N('술사들이 하나씩 스쿠나 앞에 섰다가 쓰러졌다. 사츠키는 그 소식을 저택에서 들었다.'),
      { type: 'choice', prompt: '지금이라도 신주쿠로 갈 수 있다.', options: [
        { label: '칼을 들고 나간다', effect: { alignment: 20, choice: { ch26_turn: 'late', ch28: '' } }, goto: 'ch28_late' },
        { label: '저택에 남는다', effect: { alignment: -10 }, goto: 'ch30_01' },
      ] },
    ],
  },
  {
    id: 'ch28_late', chapter: 28, title: '이어받은 싸움 · 늦은 걸음', bg: 'ruin', nodes: [
      N('사츠키는 하오리를 입은 채 달렸다. 가문의 문장을 등에 단 채로 고전 쪽 진영에 들어섰다.'),
      L('이에이리', '…카게. 설명은 나중에. 다음 교대 구간이 비었어.'),
      G('ch28_01'),
    ],
  },
  {
    id: 'ch28_01', chapter: 28, title: '이어받은 싸움', bg: 'ruin', nodes: [
      N('고죠가 쓰러진 뒤, 술사들은 정해진 순서대로 스쿠나 앞에 섰다. 한 사람이 쓰러지면 다음 사람이 그 자리를 잇는다.'),
      N('사츠키의 차례가 왔다.'),
      { type: 'branch', cases: [{ if: 'flags.if_black', goto: 'ch28_black' }], else: 'ch28_team' },
    ],
  },
  {
    id: 'ch28_black', chapter: 28, title: '이어받은 싸움 · 기억', bg: 'ruin', nodes: [
      L('스쿠나', '그 소년원의 계집이군. 뺨에 남긴 선은 아직 기억한다.'),
      L('스쿠나', '완성되면 다시 오라고 했지. 완성됐나?'),
      L('사츠키', '지금부터 볼 거예요.'),
      G('ch28_team'),
    ],
  },
  {
    id: 'ch28_team', chapter: 28, title: '이어받은 싸움', bg: 'ruin', nodes: [
      { type: 'branch', cases: [
        { if: 'flags.if_nanami', goto: 'ch28_with_nanami' },
        { if: "flags.if_brothers && choices.choso == 'deal'", goto: 'ch28_with_choso' },
      ], else: 'ch28_alone' },
    ],
  },
  {
    id: 'ch28_with_nanami', chapter: 28, title: '이어받은 싸움 · 같은 구간', bg: 'ruin', nodes: [
      N('나나미가 넥타이를 풀어 손목에 감았다. 시부야에서 살아남은 어른이 사츠키의 옆에 섰다.'),
      L('나나미', '시간 외 근무입니다. 그러니 빨리 끝냅시다. 당신은 7:3 지점만 보세요. 나머지는 제가 막습니다.'),
      { type: 'battle', battleId: 'ch28_relay_nanami', record: 'ch28', goto: {} },
      G('ch28_result'),
    ],
  },
  {
    id: 'ch28_with_choso', chapter: 28, title: '이어받은 싸움 · 같은 구간', bg: 'ruin', nodes: [
      N('붉은 피가 화살처럼 날아와 스쿠나의 시야를 가렸다. 쵸소가 사츠키의 앞에 섰다.'),
      L('쵸소', '동생들이 살아 있는 건 네 덕이다. 형은 빚을 지고 넘어가지 않는다.'),
      { type: 'battle', battleId: 'ch28_relay_choso', record: 'ch28', goto: {} },
      G('ch28_result'),
    ],
  },
  {
    id: 'ch28_alone', chapter: 28, title: '이어받은 싸움', bg: 'ruin', nodes: [
      I('혼자다. 괜찮다. 칼은 원래 혼자 쥐는 거니까.'),
      { type: 'battle', battleId: 'ch28_relay', record: 'ch28', goto: {} },
      G('ch28_result'),
    ],
  },
  {
    id: 'ch28_result', chapter: 28, title: '이어받은 싸움 · 교대', bg: 'ruin', nodes: [
      { type: 'branch', cases: [
        { if: "battles.ch28 == 'faint'", goto: 'ch28_down' },
        { if: "choices.ch27 == 'wounded'", goto: 'ch28_wounded' },
      ], else: 'ch28_alive' },
    ],
  },
  {
    id: 'ch28_alive', chapter: 28, title: '이어받은 싸움 · 버텨 내다', bg: 'ruin', nodes: [
      N('정해진 시간을 버티고, 사츠키는 다음 술사에게 자리를 넘겼다. 숨이 찼지만 칼끝은 흔들리지 않았다.'),
      L('스쿠나', '…아직 덜 그렸군. 끝까지 지켜보마.'),
      E({ choice: { ch28: 'alive' } }),
      G('ch29_01'),
    ],
  },
  {
    id: 'ch28_wounded', chapter: 28, title: '이어받은 싸움 · 버텨 내다', bg: 'ruin', nodes: [
      N('구간은 지켰다. 하지만 어깨의 상처가 다시 벌어졌고, 사츠키는 의료반에게 끌려 나갔다.'),
      E({ choice: { ch28: 'wounded' } }),
      G('ch29_01'),
    ],
  },
  {
    id: 'ch28_down', chapter: 28, title: '이어받은 싸움 · 쓰러지다', bg: 'ruin', nodes: [
      N('구간이 끝나기 전에 사츠키가 쓰러졌다. 다음 술사가 앞당겨 뛰어들었다.'),
      I('선이… 끊겼다.'),
      E({ choice: { ch28: 'down' } }),
      G('ch29_01'),
    ],
  },

  // ───────── 챕터 29. 완성된 선 ─────────
  {
    id: 'ch29_01', chapter: 29, title: '완성된 선', bg: 'ruin', nodes: [
      N('그리고 마지막 공세. 이타도리 유지가 스쿠나 앞에 섰다. 그는 지쳐 있었고, 그래서 더 단단해 보였다.'),
      { type: 'branch', cases: [{ if: "choices.ch28 == 'down'", goto: 'ch29_down' }], else: 'ch29_ready' },
    ],
  },
  {
    id: 'ch29_down', chapter: 29, title: '완성된 선 · 땅바닥에서', bg: 'ruin', nodes: [
      N('사츠키는 쓰러진 채로 그 장면을 보았다. 손가락 하나 움직이지 않았다. 아니, 움직일 수 없었다.'),
      I('이 마지막을, 그리지도 못하고 보기만 하는구나.'),
      E({ choice: { ch29: 'none' } }),
      G('ch30_01'),
    ],
  },
  {
    id: 'ch29_ready', chapter: 29, title: '완성된 선 · 틈', bg: 'ruin', nodes: [
      N('그 순간, 익숙한 망치 소리가 울렸다. 쿠기사키 노바라가 돌아와 있었다. (원작)'),
      { type: 'branch', cases: [{ if: "topChar == 'kugisaki'", goto: 'ch29_nobara' }], else: 'ch29_call' },
    ],
  },
  {
    id: 'ch29_nobara', chapter: 29, title: '완성된 선 · 돌아온 사람', bg: 'ruin', nodes: [
      L('쿠기사키', '내 핀 어딨어, 카게. …됐어, 나중에 받을게. 지금은 저 녀석부터.'),
      E({ affection: { kugisaki: 5 } }),
      G('ch29_call'),
    ],
  },
  {
    id: 'ch29_call', chapter: 29, title: '완성된 선 · 틈', bg: 'ruin', nodes: [
      L('이타도리', '카게! 한 번만. 한 번만 저 녀석 눈 돌리게 해 줘!'),
      I('스쿠나에게 은기척골은 통하지 않는다. 그렇다면 보여 주면 된다. 피할 수 없는 선을.'),
      { type: 'battle', battleId: 'ch29_line', record: 'ch29', goto: {} },
      { type: 'branch', cases: [{ if: "aesthetic >= 9 && choices.ch28 == 'alive'", goto: 'ch29_complete' }], else: 'ch29_partial' },
    ],
  },
  {
    id: 'ch29_complete', chapter: 29, title: '완성된 선 · 완성', bg: 'ruin', nodes: [
      { type: 'effect', effect: { choice: { ch29: 'complete' } }, fx: 'artCutIn' },
      N('사츠키의 칼이 허공에 한 줄의 선을 그었다. 그 선은 스쿠나의 시선을 정확히 반으로 갈랐다.'),
      N('스쿠나의 눈이, 처음으로 이타도리가 아닌 곳을 향했다. 그 반 박자.'),
      N('이타도리의 주먹이 그 틈으로 들어갔다.'),
      { type: 'branch', cases: [{ if: 'flags.if_black', goto: 'ch29_sukuna_line' }], else: 'ch30_01' },
    ],
  },
  {
    id: 'ch29_sukuna_line', chapter: 29, title: '완성된 선 · 인정', bg: 'ruin', nodes: [
      L('스쿠나', '완성됐군, 계집. …이 선은 인정하마.'),
      I('칭찬 같은 건 바란 적 없다. 그런데 왜, 손이 떨리지.'),
      E({ aesthetic: 1 }),
      G('ch30_01'),
    ],
  },
  {
    id: 'ch29_partial', chapter: 29, title: '완성된 선 · 미완', bg: 'ruin', nodes: [
      E({ choice: { ch29: 'partial' } }),
      N('칼끝은 스쿠나의 소매를 스쳤을 뿐이다. 그래도 이타도리에게는 그 정도면 충분했다.'),
      I('완벽하진 않았다. 하지만 이 선이 없었다면, 저 주먹은 닿지 않았을 거다.'),
      G('ch30_01'),
    ],
  },

  // ───────── 챕터 30. 끝난 뒤 ─────────
  {
    id: 'ch30_01', chapter: 30, title: '끝난 뒤', bg: 'field_day', nodes: [
      N('스쿠나가 쓰러졌다. 후시구로 메구미가 돌아왔다. 신주쿠의 하늘에 처음으로 평범한 아침이 왔다.'),
      N('살아남은 사람들은 서로의 이름을 불렀다. 대답이 돌아오지 않는 이름도 있었다.'),
      S('최종 결산'),
      G('ending_eval'),
    ],
  },
];
