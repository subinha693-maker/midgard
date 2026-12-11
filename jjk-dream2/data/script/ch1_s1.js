// 임시 초안입니다. 마음대로 고치세요.
// 1장 「잠든 사람들」 스테이지 1 · 밤의 골목 — 대본 0 ~ 1-7
// 한 줄 = 한 동작. 쓸 수 있는 동작은 docs/script_guide.md
// 인물 id: reke(레케) salaryman(회사원) henchman(하수인) haga(하가) mud(진흙 주령) ijichi(이지치) medic(수습반)
//          eye1~3(골목 눈알) eye_w1·eye_w2(창고 눈알)  / 장식: billboard chalk notebook car

// ───────────── 0. 오프닝 ─────────────
DATA.script.ch1_s1_opening = [
  { hud: false },
  { fade: 'out', time: 1 },
  { wait: 20 },
  { card: ['2018년 12월. 신주쿠.', '싸움은 끝났다.', '도시는 아직, 잠들지 못한다.'] },
  { warp: 'salaryman', to: [13, 25], dir: 'left' },
  { pose: 'salaryman', as: 'stand' },
  { warp: 'henchman', to: [3, 17], dir: 'down' },
  { pose: 'reke', as: 'crouch' },
  { cam: [8, 24], time: 0 },
  { snow: 2 },
  { bgm: 'night' },
  { fade: 'in', time: 60 },
  { text: '신주쿠 외곽, 무너진 고가도로 아래 번화가 뒷골목. 밤. 눈이 흩날린다.' },
  { text: '반쯤 꺼진 네온사인. 셔터가 내려간 가게들. 길 위엔 결전의 흔적처럼 갈라진 아스팔트.' },
  { move: 'salaryman', to: [9, 25], speed: 1.6 },
  { text: '술 취한 회사원 하나가 비틀거리며 걸어간다. 넥타이가 풀려 있다.' },
  { say: '회사원', text: '끝났다며… 다 끝났다며, 뉴스에서…' },
  { move: 'salaryman', to: [6, 25], speed: 1.6 },
  { say: '회사원', text: '회사는 안 끝났잖아… 하하…' },
  { text: '골목 안쪽에서 누군가 부른다.' },
  { move: 'henchman', to: [3, 22], speed: 2.6 },
  { say: '???', text: '아저씨. 이쪽 길이 역까지 빨라요.' },
  { face: 'salaryman', dir: 'henchman' },
  { text: '후드티를 입은 젊은 남자가 웃으며 손짓한다. 회사원이 고개를 끄덕이며 골목으로 들어간다.' },
  { move: 'henchman', to: [3, 13], speed: 2.4, wait: false },
  { move: 'salaryman', to: [3, 15], speed: 2.4, wait: false },
  { cam: [6, 14], time: 110 },
  { wait: 30 },
  { cam: [8, 12], time: 40 },
  { text: '골목 벽에 붙은 커다란 눈알 같은 것이 깜빡인다. 회사원은 보지 못한다.' },
  { move: 'henchman', to: [29, 14], speed: 3, wait: false },
  { move: 'salaryman', to: [28, 13], speed: 3, wait: false },
  { cam: 'salaryman', follow: true },
  { wait: 160 },
  { text: '회사원이 골목 끝 창고 쪽으로 사라진다.' },
  { fade: 'out', time: 30 },
  { sfx: 'shutter', wait: 70 },
  { text: '셔터가 내려가는 소리.' },
  { warp: 'salaryman', to: [34, 26], dir: 'down' },
  { pose: 'salaryman', as: 'kneel' },
  { warp: 'henchman', to: [30, 17], dir: 'down' },
  { cam: [6, 13], time: 0 },
  { fade: 'in', time: 40 },
  { text: '카메라가 천천히 위로 올라간다. 건물 옥상. 녹슨 물탱크 옆.' },
  { cam: [5, 4], time: 150 },
  { text: '눈 속에 누군가 웅크려 앉아 있다. 빨간 털후드. 후드 끝에 눈이 쌓여 있다.' },
  { text: '높은 옷깃이 코와 입을 가리고 있다. 보이는 건 금발 몇 가닥과, 파란 눈뿐.' },
  { face: 'reke', dir: 'down' },
  { text: '그 눈이 골목 아래 창고를 내려다본다. 깜빡이지 않는다.' },
  { sfx: 'tap', wait: 30 },
  { text: '장갑 낀 손가락이 한 번, 옥상 난간을 톡 친다.' },
  { nameplate: '미도카와 레케', sub: '1급 주술사' },
  { pose: 'reke', as: 'stand' },
  { shake: 1, time: 10 },
  { text: '레케가 일어선다. 후드에 쌓인 눈이 털려 떨어진다.' },
  { fade: 'out', time: 30 },
  { cam: 'reke' },
  { wait: 20 },
  { fade: 'in', time: 30 },
  { goto: 'ch1_s1_roof' },
];

// ───────────── 1-1. 지붕 위 (조작 시작) ─────────────
DATA.script.ch1_s1_roof = [
  { hud: { name: 'STAGE 1 — 밤의 골목', target: '주저사 하가 류지', cond: '처단' } },
  { wait: 70 },
  { tutorial: '방향키로 이동합니다. Shift를 누르고 있으면 발소리를 죽이고 천천히 걷습니다.', id: 'move' },
  { checkpoint: 'start' },
];

// 비상계단 앞
DATA.script.ch1_s1_roof_stairs = [
  { text: '옥상 끝에 비상계단. 계단 아래 골목은 어둡고, 자판기 불빛만 한 줄 새어 나온다.' },
  { tutorial: '그림자(어두운 칸)에 서 있으면 적에게 잘 보이지 않습니다. 밝은 칸은 조심하세요.', id: 'shadow' },
];

// 조사: 옥상 물탱크
DATA.script.ch1_s1_roof_tank = [
  { text: '낡은 물탱크에 누군가 낙서를 해 놓았다. 「신주쿠 무사 귀환 ♡」' },
  { text: '레케는 그냥 지나간다.' },
];

// 조사: 옥상 난간 아래 전광판
DATA.script.ch1_s1_roof_billboard = [
  { decor: 'billboard', state: 'news' },
  { text: '건너편 빌딩 전광판에 심야 뉴스가 흐른다.' },
  { text: '「…도내 각지에서 잠든 채 깨어나지 않는 환자가 잇따르고 있으며… 원인은 아직…」' },
  { decor: 'billboard', state: 'ad' },
  { text: '화면이 광고로 바뀐다. 따뜻한 침구 세일. "오늘 밤은 푹 주무세요."' },
  { text: '레케가 전광판을 한 번 본다. 그리고 등을 돌린다.' },
  { face: 'reke', dir: 'left' },
];

// ───────────── 1-2. 감시하는 눈 ─────────────
// 계단 아래 모퉁이 (자동 정지)
DATA.script.ch1_s1_eyes = [
  { text: '레케가 계단을 내려간다. 쇠 계단이 삐걱이지 않는다.' },
  { cam: [16, 12], time: 60 },
  { text: '골목 A. 쓰레기 봉투, 맥주 상자, 꺼진 간판. 벽 곳곳에 주먹만 한 눈알 주령이 붙어 있다.' },
  { text: '눈알 주령이 천천히 좌우로 굴러가며 골목을 비춘다. 바닥에 부채꼴 모양의 붉은 시야가 그려진다.' },
  { cam: [11, 11], time: 40 },
  { cam: 'reke' },
  { text: '레케가 모퉁이 뒤에서 멈춘다.' },
  { tutorial: [
    '붉은 부채꼴은 적의 시야입니다.',
    '시야 안에 들어가면 머리 위의 발각 게이지가 차오릅니다. 그림자 안이나 천천히 걸을 때는 더 느리게 찹니다.',
    '게이지가 가득 차면 "발각". 적이 경보를 울리고, 처단 대신 정면 전투가 시작됩니다.',
    '시야가 다른 곳을 볼 때를 기다렸다가 지나가세요.',
  ], id: 'vision' },
];

// 게이지가 처음 반을 넘었을 때 (data/stages.js hooks) — "@hook" = 그 눈알 주령
DATA.script.ch1_s1_eyes_hold = [
  { sfx: 'squelch' },
  { emote: '@hook', icon: '?', wait: false },
  { text: '눈알 주령이 레케 쪽으로 멈춘다. 끈적한 소리를 내며 동공이 커진다.' },
  { breath: false },
  { text: '레케가 숨을 멈춘다. 옷깃 너머로 하얀 입김이 사라진다.' },
  { wait: 100 },
  { enemy: '@hook', state: 'turnAway' },
  { wait: 50 },
  { text: '몇 초 뒤, 주령이 다시 굴러간다.' },
  { breath: true },
  { tutorial: '시야에서 벗어나면 게이지는 천천히 줄어듭니다.', id: 'gauge' },
];

// 조사: 자판기
DATA.script.ch1_s1_eyes_vending = [
  { text: '따뜻한 음료 칸에 불이 다 꺼져 있다. "품절".' },
  { text: '레케는 그냥 지나간다.' },
];

// 조사: 벽의 전단지
DATA.script.ch1_s1_eyes_flyer = [
  { text: '「찾습니다. 우리 엄마가 일주일째 잠에서 깨지 않습니다. 비슷한 증상을 아시는 분은 연락 주세요」' },
  { text: '전단지 아래쪽, 아이 글씨로 덧붙인 한 줄. 「엄마가 자면서 울어요」' },
  { text: '레케가 전단지를 한참 본다. 손을 뻗었다가, 떼지 않고 그대로 둔다.' },
  { flag: '전단지봄' },
];

// 조사: 눈알 주령 가까이 (시야 밖에서)
DATA.script.ch1_s1_eyes_look = [
  { think: '하가의 조복 주령. 본 것을 주인에게 보낸다.' },
  { think: '들키면, 표적이 도망친다.' },
];

// ───────────── 1-3. 뒷문의 하수인 ─────────────
DATA.script.ch1_s1_backdoor = [
  { cam: 'henchman', time: 50 },
  { text: '골목 끝. 이자카야 뒷문과 창고 사이 좁은 통로.' },
  { text: '아까 회사원을 부른 후드티 남자가 담배를 피우며 서성인다. 손에 휴대폰.' },
  { say: '하수인', text: '(통화 중) 네, 하나 들어갔어요. 술 취한 아저씨. 네, 네.' },
  { say: '하수인', text: '근데 형님, 요즘 이런 거 할 필요 있어요? 잠든 사람들 근처 가면 주령이 알아서 꼬이던데.' },
  { say: '하수인', text: '…알았어요. 알았다고요. 형님 취향 존중합니다.' },
  { flag: '하수인_순찰' },
  { text: '하수인이 휴대폰을 넣고 통로를 오가기 시작한다. 시야는 좁지만 가까이 지나가야 하는 길이다.' },
  { cam: 'reke' },
  { text: '레케가 그림자 속에서 하수인의 등을 본다.' },
  { tutorial: [
    '적의 등 뒤로 다가가면 [체술]을 쓸 수 있습니다. (Z 키)',
    '[체술]은 사람을 소리 없이 기절시킵니다. 유암귀와 달리 쿨타임이 없지만, 정면이나 시야 안에서는 실패합니다.',
    '표적이 아닌 자는 체술로 정리하세요. 유암귀는 아껴 두는 겁니다.',
  ], id: 'takedown' },
];

// 등 뒤에서 체술 성공 (맵 henchman 의 onTakedown)
DATA.script.ch1_s1_backdoor_ko = [
  { text: '레케의 손날이 하수인의 목덜미에 내리꽂힌다. 짧고 둔한 소리.' },
  { text: '하수인이 담배를 문 채 무너진다. 레케가 쓰러지는 몸을 한 팔로 받아 소리 없이 내려놓는다.' },
  { sfx: 'hiss' },
  { text: '담배가 눈 위에 떨어져 치익, 꺼진다.' },
  { text: '레케가 하수인의 주머니에서 휴대폰을 꺼낸다. 화면에 최근 메시지가 떠 있다.' },
  { phone: ['형님: 오늘 거 끝나면 다음 주소 줄게. 이번엔 잠든 놈 있는 집. 거기 주령 상태 좋다'] },
  { clue: 'henchman_phone' },
  { text: '레케가 휴대폰을 자기 품에 넣는다.' },
  { flag: '하수인_기절' },
];

// 정면 체술 실패·발각 (맵 henchman 의 onDetect) → 전투 → 하가 도주 → 실패
DATA.script.ch1_s1_backdoor_fail = [
  { face: 'henchman', dir: 'reke' },
  { say: '하수인', text: '어? 뭐야, 너—' },
  { sfx: 'whistle', wait: 40 },
  { text: '하수인이 손가락을 입에 물고 날카롭게 휘파람을 분다.' },
  { warp: 'haga', to: [30, 22], dir: 'up' },
  { move: 'haga', to: [30, 20], speed: 5 },
  { text: '창고 셔터 밑에서 마른 남자가 뛰쳐나온다.' },
  { battle: 'backdoor_fail', lose: true },
  { alarm: false },
  { if: '전투결과 == 2', then: [{ fail: 'battle' }] },
  { hide: 'haga' },
  { text: '하가는 이미 골목 저편으로 사라졌다.' },
  { fail: 'fled' },
];

// 표적이 눈치챘을 때 (창고 눈알·하가에게 발각) → 실패
DATA.script.ch1_s1_target_fled = [
  { face: 'haga', dir: 'reke' },
  { emote: 'haga', icon: '!' },
  { text: '하가가 눈치챘다. 회사원을 버려두고 창고 뒤쪽 어둠으로 달아난다.' },
  { hide: 'haga', fade: 20 },
  { alarm: false },
  { fail: 'fled' },
];

// ───────────── 1-4. 창고 안의 표적 ─────────────
DATA.script.ch1_s1_warehouse = [
  { pose: 'haga', as: 'crouch' },
  { text: '창고 셔터가 한 뼘 들려 있다. 레케가 그 틈으로 미끄러져 들어간다.' },
  { cam: [33, 25], time: 60 },
  { text: '창고 안. 쌓인 팔레트, 찢어진 비닐. 형광등 하나가 깜빡인다.' },
  { text: '한가운데 의자에 아까의 회사원이 묶여 있다. 정신을 잃은 듯 고개가 떨궈져 있다.' },
  { text: '그 앞에 마른 남자가 쭈그려 앉아 있다. 하가 류지. 손가락에 반지가 여러 개. 바닥에 분필로 그린 원.' },
  { text: '원 안에서 검은 진흙 같은 주령이 꿈틀거린다. 회사원의 발목을 향해 혀를 뻗었다 거둔다.' },
  { say: '하가', text: '아직. 아직이야. 겁을 먹어야 맛있다니까.' },
  { say: '하가', text: '일어나 봐요, 아저씨. 일어나서 울어 봐요. 응?' },
  { shake: 1, time: 8 },
  { text: '하가가 회사원의 뺨을 툭툭 친다. 회사원은 깨어나지 않는다.' },
  { say: '하가', text: '…뭐야, 자는 거야? 요즘 왜 이렇게 다들 잠만 자.' },
  { say: '하가', text: '뭐, 상관없나. 자는 놈 근처가 요즘은 더 잘 꼬이니까. 히히.' },
  { text: '하가 뒤쪽 벽에도 눈알 주령 두 마리. 하가 자신도 가끔 고개를 돌려 주변을 본다.' },
  { flag: '표적표시' },
  { flag: '창고진입' },
  { sfx: 'found' },
  { wait: 40 },
  { tutorial: [
    '표적입니다.',
    '표적에게 들키지 않고 가까이(2칸 안) 다가가면 [유암귀]를 쓸 수 있습니다. (X 키)',
    '유암귀는 어떤 공격이든 반드시 맞힙니다. 들키지만 않으면, 한 번으로 끝납니다.',
    '단, 한 번 쓰면 약 7분 동안 다시 쓸 수 없습니다.',
  ], id: 'yuanki' },
  { cam: 'reke' },
];

// 조사: 바닥의 공책 (선택)
DATA.script.ch1_s1_warehouse_note = [
  { text: '하가의 공책. 주소 여러 개가 적혀 있고, 몇 개에는 동그라미가 쳐져 있다.' },
  { text: '동그라미 옆 메모. 「잠든 사람 있음. 악몽 주령 多」 「3일째 안 깸」 「병원 이송됨 → 아깝다」' },
  { hide: 'notebook' },
  { clue: 'haga_note' },
  { think: '잠든 자들 곁에 주령이 꼬인다. 이 자는 그걸 주워 먹고 있었다.' },
  { think: '원인은 아니다.' },
];

// 유암귀 암살 직후 (맵 haga 의 onKill). 흑백·붉은 실·컷인은 StageScene 이 그림
DATA.script.ch1_s1_yuanki = [
  { text: '하가가 무언가 말하려고 입을 연다.' },
  { say: '하가', text: '어…?' },
  { pose: 'haga', as: 'fall' },
  { sfx: 'thud' },
  { decor: 'chalk', state: 'blood' },
  { text: '하가의 몸이 앞으로 쓰러진다. 분필 원이 피로 지워진다.' },
  { text: '레케는 돌아보지 않는다.' },
  { flag: '하가처단' },
  { hud: '표적 처단' },
  { wait: 50 },
  { goto: 'ch1_s1_rampage' },
];

// ───────────── 1-5. 남은 것 (강제 발각 → 튜토리얼 전투) ─────────────
DATA.script.ch1_s1_rampage = [
  { cam: 'mud', time: 30 },
  { sfx: 'squelch' },
  { text: '주인을 잃은 분필 원이 부글부글 끓는다.' },
  { pose: 'mud', as: 'swell' },
  { shake: 3, time: 20 },
  { text: '원 안의 검은 진흙 주령이 갑자기 부풀어 오른다. 묶여 있던 회사원 쪽으로 몸을 기울인다.' },
  { gauge: ['eye_w1', 'eye_w2'], value: 100 },
  { text: '벽의 눈알 주령들이 일제히 레케를 본다. 발각 게이지가 단숨에 가득 찬다.' },
  { alarm: true },
  { hud: '발각' },
  { tutorial: [
    '표적을 잃은 주령이 폭주했습니다.',
    '들키면 턴제 전투가 시작됩니다. 유암귀가 돌아오기 전까지는 체술과 도구로 버텨야 합니다.',
  ], id: 'rampage' },
  { cam: 'reke' },
  { text: '레케가 천천히 장갑을 고쳐 낀다. 회사원과 주령 사이로 한 걸음 들어선다.' },
  { move: 'reke', to: [35, 27], speed: 3 },
  { face: 'reke', dir: 'right' },
  { think: '7분.' },
  { think: '…충분하다.' },
  { battle: 'mud_rampage', forced: true },
  { alarm: false },
  { pose: 'mud', as: 'melt' },
  { text: '진흙 주령이 바닥에 녹아 스며든다. 남은 건 젖은 분필 자국뿐.' },
  { hide: 'mud' },
  { enemy: ['eye_w1', 'eye_w2'], state: 'gone' },
  { lamp: 'fluor', mode: 'flicker' },
  { text: '경보가 멎는다. 형광등이 다시 깜빡인다.' },
  { tutorial: '들키지 않고 끝냈다면 이 전투는 없었습니다. 스테이지 평가에도 반영됩니다.', id: 'battle_end' },
  { flag: '폭주끝' },
  { goto: 'ch1_s1_end' },
];

// ───────────── 1-6. 눈 내리는 골목 (스테이지 종료) ─────────────
DATA.script.ch1_s1_end = [
  { face: 'reke', dir: 'left' },
  { sfx: 'chop' },
  { pose: 'salaryman', as: 'lie' },
  { text: '레케가 회사원의 밧줄을 끊는다. 회사원이 의자에서 미끄러져 바닥에 눕는다.' },
  { text: '회사원은 깨어나지 않는다. 숨은 고르다. 그런데 이마에 식은땀이 맺혀 있다.' },
  { say: '회사원', text: '(잠꼬대) …싫어… 그만… 아직… 안 끝났…' },
  { pose: 'reke', as: 'kneel' },
  { text: '레케가 회사원 곁에 한쪽 무릎을 꿇는다. 손등으로 이마를 짚는다. 차갑다.' },
  { text: '레케가 회사원의 눈꺼풀을 살짝 들어 본다. 눈동자가 빠르게 움직인다. 꿈을 꾸고 있다.' },
  { think: '기절이 아니다.' },
  { think: '…잠들어 있다.' },
  { pose: 'reke', as: 'stand' },
  { text: '레케가 일어선다. 휴대폰을 꺼내 짧게 문자를 친다.' },
  { phone: ['신주쿠 3번가 창고. 일반인 1. 수면. 회수 요망.'], send: true },
  { text: '보낸다.' },
  { fade: 'out', time: 40 },
  { enemy: ['eye1', 'eye2', 'eye3'], state: 'gone' },
  { warp: 'reke', to: [29, 15], dir: 'up' },
  { cam: 'reke' },
  { snow: 3 },
  { wait: 20 },
  { fade: 'in', time: 40 },
  { text: '창고 밖 골목. 눈이 조금 더 굵어졌다.' },
  { text: '쓰러진 하수인 위에도 눈이 쌓이기 시작한다.' },
  { move: 'reke', to: [21, 13], speed: 2.2 },
  { text: '레케가 골목 입구 쪽으로 걸어간다. 발자국이 눈 위에 하나씩 찍힌다.' },
  { move: 'reke', to: [9, 13], speed: 2.2 },
  { lamp: 'alley_lamp', mode: 'flicker' },
  { text: '가로등 하나가 깜빡인다.' },
  { wait: 40 },
  { text: '(아주 작게) 웃음소리. 어린 여자아이 같기도, 어른 같기도 한.' },
  { say: '???', text: '후후.' },
  { face: 'reke', dir: 'right' },
  { text: '레케가 걸음을 멈춘다. 고개만 돌린다.' },
  { cam: [17, 12], time: 60 },
  { text: '골목 안쪽. 아무도 없다. 눈알 주령도 이미 사라졌다.' },
  { cam: [8, 12], time: 30 },
  { snow: 3, reverse: 70 },
  { text: '가로등 불빛 아래, 눈송이가 잠깐 거꾸로 올라가는 것처럼 보인다. 한 번 깜빡이자 원래대로 떨어진다.' },
  { cam: 'reke' },
  { text: '레케가 그쪽을 한참 바라본다. 옷깃 너머 표정은 보이지 않는다.' },
  { lamp: 'alley_lamp', mode: 'on' },
  { move: 'reke', to: [3, 16], speed: 3.4 },
  { text: '레케가 다시 걸어간다. 이번엔 조금 빠르게.' },
  { fade: 'out', time: 50 },
  { stageEnd: true },
  { result: true },
  { goto: 'ch1_s1_after' },
];

// ───────────── 1-7. 의뢰 ─────────────
DATA.script.ch1_s1_after = [
  { fade: 'out', time: 1 },
  { hud: false },
  { snow: 2 },
  { show: 'car' },
  { show: 'ijichi' },
  { warp: 'ijichi', to: [7, 25], dir: 'left' },
  { hide: 'henchman' },
  { show: 'salaryman' },
  { warp: 'salaryman', to: [11, 25], dir: 'down' },
  { pose: 'salaryman', as: 'lie' },
  { show: 'medic' },
  { warp: 'medic', to: [12, 25], dir: 'left' },
  { warp: 'reke', to: [3, 22], dir: 'down' },
  { cam: [7, 24], time: 0 },
  { lamp: 'alley_lamp', mode: 'on' },
  { fade: 'in', time: 50 },
  { text: '30분 뒤. 골목 입구 대로변. 검은 승용차 한 대가 비상등을 켜고 서 있다.' },
  { text: '차 옆에서 정장 차림의 남자가 우산도 없이 서성인다. 안경에 눈이 묻어 있다. 이지치 키요타카.' },
  { text: '구급차 대신 온 고전 쪽 수습반이 회사원을 들것에 실어 간다. 하수인은 수갑을 찬 채 끌려간다.' },
  { hide: 'salaryman', fade: 40 },
  { move: 'medic', to: [16, 25], speed: 2, wait: false },
  { move: 'reke', to: [4, 24], speed: 2.4 },
  { hide: 'medic', fade: 30 },
  { face: 'ijichi', dir: 'reke' },
  { emote: 'ijichi', icon: '!' },
  { text: '이지치가 레케를 발견하고 허리를 숙인다.' },
  { say: '이지치', text: '미, 미도카와 씨. 수고하셨습니다.' },
  { say: '이지치', text: '연락 주셔서 감사합니다. 저쪽 남자는 저희가 상층부… 아니, 지금은 상층부가 아니라… 아무튼 저희 쪽에서 인계하겠습니다.' },
  { say: '레케', text: '……' },
  { move: 'reke', to: [6, 25], speed: 2.4 },
  { face: 'reke', dir: 'right' },
  { text: '레케가 품에서 하수인의 휴대폰과 하가의 공책을 꺼내 이지치에게 내민다.' },
  { say: '이지치', text: '아, 네. 이건…' },
  { text: '이지치가 공책을 넘긴다. 손가락이 동그라미 친 주소에서 멈춘다.' },
  { say: '이지치', text: '……역시.' },
  { say: '이지치', text: '미도카와 씨. 실은 오늘 연락드리려던 건이 따로 있었습니다. 마침 겹치네요.' },
  { text: '이지치가 차 보닛 위에 태블릿을 올린다. 도쿄 지도 위에 붉은 점이 여기저기 찍혀 있다.' },
  { say: '이지치', text: '신주쿠 결전 이후로, 도내에서 "잠든 채 깨어나지 않는 사람"이 늘고 있습니다.' },
  { say: '이지치', text: '지금까지 확인된 것만 서른한 명. 나이도, 직업도, 사는 곳도 제각각입니다.' },
  { say: '이지치', text: '의식불명은 아닙니다. 뇌파도, 맥박도 정상이에요. 그냥… 자고 있습니다.' },
  { say: '이지치', text: '다만 다들, 자면서 웁니다. 비명을 지르거나, 땀을 흘리거나, 누군가에게 잘못했다고 빌거나.' },
  { text: '레케가 지도를 본다. 붉은 점 하나가 방금 그 골목 위에 새로 찍힌다.' },
  { say: '이지치', text: '주령의 짓이라고 보기엔 잔예가 거의 안 남아 있습니다. 오히려 잠든 사람들 주변에 나중에 주령이 꼬여요. 악몽에서 새어 나온 감정을 먹으러 오는 것처럼.' },
  { say: '이지치', text: '오늘 그 주저사도, 그걸 주워 먹고 있던 쪽이고요.' },
  { say: '레케', text: '……원인은.' },
  { say: '이지치', text: '모릅니다. 그래서 미도카와 씨께 부탁드리는 겁니다.' },
  { say: '이지치', text: '고전은 지금… 아시다시피 사람이 없습니다. 다친 사람, 돌아오지 못한 사람. 학생들도 이제 막 돌아와서.' },
  { text: '이지치의 목소리가 잠깐 작아진다. 안경을 고쳐 쓴다.' },
  { say: '이지치', text: '…죄송합니다. 쓸데없는 말을.' },
  { say: '이지치', text: '첫 번째로 보셨으면 하는 곳이 있습니다.' },
  { text: '태블릿 화면이 바뀐다. 「도립 ○○병원 — 수면 환자 7명 입원 중」' },
  { say: '이지치', text: '가장 많은 환자가 모여 있는 병원입니다. 문제는, 여긴 주술계와 연이 없는 일반 병원이라서요.' },
  { say: '이지치', text: '정식으로 들어가면 설명할 수가 없습니다. 게다가 요 며칠, 병원 측이 이상할 정도로 경비를 늘렸어요. 야간엔 보호자도 못 들어갑니다.' },
  { say: '이지치', text: '그래서, 그… 정식이 아닌 방법으로…' },
  { say: '레케', text: '언제.' },
  { say: '이지치', text: '네?' },
  { say: '레케', text: '언제 들어가면 되지.' },
  { say: '이지치', text: '아, 오, 오늘 밤 안에 가능하시다면 제일 좋습니다. 새벽 두 시에 경비 교대가 있습니다.' },
  { text: '이지치가 병원 평면도 파일을 넘긴다. 레케가 그걸 한 번 훑어보고 돌려준다.' },
  { say: '이지치', text: '…가지고 계셔도 되는데요.' },
  { say: '레케', text: '외웠다.' },
  { say: '이지치', text: '아, 네.' },
  { face: 'reke', dir: 'left' },
  { move: 'reke', to: [4, 25], speed: 2.4 },
  { text: '레케가 등을 돌린다. 이지치가 다급하게 부른다.' },
  { say: '이지치', text: '미도카와 씨!' },
  { say: '이지치', text: '그… 피해자분들 가족 말로는, 잠들기 전에 공통적으로 본 게 있다고 합니다.' },
  { say: '이지치', text: '빨간 옷을 입은 여자를요. 정확히는 모르겠지만, 드레스 같은 걸.' },
  { text: '레케의 걸음이 멈춘다. 아주 잠깐.' },
  { cutin: 'fist' },
  { text: '화면에 레케의 손만 비친다. 장갑 낀 주먹이 한 번 꽉 쥐어졌다가 풀린다.' },
  { say: '레케', text: '……그래.' },
  { move: 'reke', to: [0, 24], speed: 2.2, wait: false },
  { snow: 3 },
  { text: '레케가 눈 속으로 걸어간다. 빨간 후드가 금세 하얗게 덮인다.' },
  { hide: 'reke', fade: 40 },
  { say: '이지치', text: '(혼잣말) …인사 정도는 해 주셔도 될 텐데.' },
  { say: '이지치', text: '(혼잣말) …방금, 화나신 건가?' },
  { fade: 'out', time: 60 },
  { comingSoon: 'STAGE 2 — 잠든 병동', sub: '준비 중' },
  { title: true },
];
