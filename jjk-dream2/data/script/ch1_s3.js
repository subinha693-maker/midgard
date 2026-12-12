// 임시 초안입니다. 마음대로 고치세요.
// 1장 「잠든 사람들」 스테이지 3 · 악몽이 새는 집 — 대본 3-0 ~ 3-6
// 한 줄 = 한 동작. 쓸 수 있는 동작은 docs/script_guide.md
// 맵: stage3_yard(골목·마당) stage3_house_rooms(바뀌는 집: 방 school funeral shinjuku carousel tatami) stage3_bedroom(안방)
// 인물 id: reke / 골목 fumi medic1 medic2 ijichi / 마당 y_sol1 y_sol2 y_dog y_child1 y_child2
//          안방 genzai(잠든 노인) mushokki(표적) clone1~clone3(분신)

// ───────────── 3-0. 장막 앞 (오프닝) ─────────────
DATA.script.ch1_s3_opening = [
  { hud: false },
  { fade: 'out', time: 1 },
  { bgm: 'night' },
  { snow: 0 },
  { warp: 'reke', to: [3, 20], dir: 'right' },
  { cam: [14, 19], time: 0 },
  { wait: 20 },
  { fade: 'in', time: 60 },
  { text: '스기나미 주택가. 새벽 5시. 아직 어둡다. 가로등 아래 서리가 반짝인다.' },
  { text: '골목 끝 오래된 2층 목조 주택 하나가 검은 장막에 덮여 있다. 고전 수습반이 급히 친 것이다.' },
  { text: '장막 앞에 수습반 직원 둘과, 담요를 두른 할머니 한 사람. 오다기리 후미.' },
  { text: '할머니가 장막을 바라보며 손을 모으고 있다.' },
  { say: '수습반 직원', text: '할머님, 차에 계세요. 춥습니다.' },
  { say: '후미', text: '영감이 안에 있어요. 영감 혼자.' },
  { cam: 'reke', time: 40 },
  { move: 'reke', to: [9, 20], speed: 2.2 },
  { text: '레케가 골목으로 걸어 들어온다. 수습반 직원이 레케를 알아보고 비켜선다.' },
  { move: 'medic1', to: [11, 21], speed: 2 },
  { move: 'reke', to: [13, 20], speed: 2.2 },
  { face: 'fumi', dir: 'left' },
  { face: 'reke', dir: 'right' },
  { text: '할머니가 레케를 본다. 빨간 후드, 가려진 얼굴.' },
  { say: '후미', text: '…주술사 양반이에요?' },
  { say: '레케', text: '……' },
  { text: '레케가 고개를 아주 조금 끄덕인다.' },
  { say: '후미', text: '우리 영감도 옛날에 그 일을 했어요. 2급이었대요. 은퇴한 지 이십 년.' },
  { say: '후미', text: '병원 가자고 했는데, 쓰러지기 전에 그랬어요. 혹시 자기가 안 깨어나면 병원에 보내지 말라고. 주술사가 잠든 채로 병원에 있으면 일반인이 다친다고.' },
  { say: '후미', text: '열흘을 그렇게 자면서… 매일 밤 누구한테 미안하다고 해요. 이름을 불러요. 내가 모르는 이름들을.' },
  { text: '할머니의 손이 떨린다.' },
  { say: '후미', text: '깨워 달라는 말은 안 할게요. 그건 못 한다고 다들 그러니까.' },
  { say: '후미', text: '그냥… 무서운 꿈만 좀, 덜 꾸게 해 줘요.' },
  { move: 'reke', to: [14, 20], speed: 1.6 },
  { face: 'reke', dir: 'up' },
  { text: '레케가 할머니를 지나친다. 지나치면서, 아주 낮게.' },
  { say: '레케', text: '……알았다.' },
  { move: 'reke', to: [14, 19], speed: 1.6 },
  { text: '레케가 장막 안으로 들어간다.' },
  { fade: 'out', time: 30 },
  { bgm: 'ward' },
  { warp: 'reke', to: [14, 17], dir: 'up' },
  { cam: 'reke', time: 0 },
  { fade: 'in', time: 40 },
  { hud: { name: 'STAGE 3 — 악몽이 새는 집', target: '몽식귀', cond: '처단 / 잠든 사람을 해치지 말 것' } },
  { wait: 40 },
  { goto: 'ch1_s3_yard' },
];

// ───────────── 3-1. 마당 (악몽 주령 무리) ─────────────
DATA.script.ch1_s3_yard = [
  { cam: [14, 9], time: 60 },
  { text: '장막 안. 하늘이 없다. 위를 보면 크레파스로 칠한 것 같은 보라색 밤하늘이 출렁인다.' },
  { text: '작은 마당. 얼어붙은 연못, 분재, 빨래 건조대. 그 사이를 악몽 주령들이 떼 지어 돌아다닌다.' },
  { text: '2장 병원의 것보다 크다. 모양도 다르다. 낡은 군복 같은 것을 입은 형체, 머리가 셋 달린 개, 얼굴 없는 아이.' },
  { think: '하나하나가 누군가의 악몽이다.' },
  { think: '…이 노인의 것만이 아니다.' },
  { cam: 'reke', time: 40 },
  { tutorial: [
    '이번 스테이지의 주령들은 서로 시야를 나눕니다. 한 마리가 의심하면 근처 주령도 같이 그쪽을 봅니다.',
    '연결된 주령은 시야 끝이 실처럼 이어져 보입니다.',
    '마당을 가로질러 툇마루(현관)까지 가세요. 연못가 그림자, 빨래 건조대에 걸린 이불 뒤가 숨을 곳입니다.',
  ], id: 'link' },
  { checkpoint: 'start' },
];

// 조사: 빨래 건조대
DATA.script.ch1_s3_laundry = [
  { text: '열흘 동안 걷지 않은 이불이 얼어 있다. 남자 잠옷 한 벌. 소매 끝이 해져 있다.' },
];
// 조사: 현관 옆 문패
DATA.script.ch1_s3_plate = [
  { text: '「小田切 玄斎 · 文」 두 이름이 나란히.' },
];
// 장막 쪽으로 되돌아가려 할 때
DATA.script.ch1_s3_gate = [
  { text: '장막 너머에서 할머니의 기도 소리가 희미하게 들린다.' },
  { think: '…아직이다.' },
  { move: 'reke', to: [14, 17], speed: 2.4 },
];

// ───────────── 3-2. 바뀌는 집 ─────────────
// 툇마루의 미닫이문
DATA.script.ch1_s3_enter_house = [
  { sfx: 'door' },
  { text: '툇마루에서 미닫이문을 연다.' },
  { fade: 'out', time: 24 },
  { mapGo: 'stage3_house_rooms', at: [5, 9], dir: 'up' },
  { fade: 'in', time: 30 },
  { goto: 'ch1_s3_house' },
];
DATA.script.ch1_s3_house = [
  { text: '거실이어야 할 곳에 학교 복도가 이어진다. 복도 끝에 다시 미닫이문.' },
  { face: 'reke', dir: 'down' },
  { text: '레케가 한 번 뒤를 돌아본다. 방금 지나온 문 너머가 마당이 아니라 병원 507호다.' },
  { sfx: 'door' },
  { text: '문이 저절로 닫힌다.' },
  { face: 'reke', dir: 'up' },
  { tutorial: [
    '꿈이 집을 덮었습니다. 문을 열 때마다 다른 사람의 악몽으로 이어질 수 있습니다.',
    '같은 문이라도 여는 순서에 따라 이어지는 방이 바뀝니다. 노인의 방(안방)으로 가는 길을 찾으세요.',
  ], id: 'door' },
  { checkpoint: 'house', label: '학교 복도' },
];
// 학교 복도: 칠판 (단서 아님)
DATA.script.ch1_s3_board = [
  { text: '칠판에 날짜가 적혀 있다. 지금이 아니다.' },
  { think: '…6월?' },
];
// 장례식장 (처음 들어갔을 때)
DATA.script.ch1_s3_funeral = [
  { text: '장례식장. 향 연기가 낮게 깔려 있다. 연기 속에서는 아무것도 보이지 않는다.' },
  { text: '조문객 같은 형체들이 고개를 숙인 채 서 있다.' },
];
DATA.script.ch1_s3_portraits = [
  { text: '영정 사진이 전부 얼굴 없이 비어 있다.' },
];
// 폐허가 된 신주쿠 (처음 들어갔을 때)
DATA.script.ch1_s3_shinjuku = [
  { shake: 2, time: 16 },
  { text: '무너진 빌딩. 갈라진 아스팔트. 먼 데서 불길이 일렁인다.' },
  { text: '하늘에서 커다란 손 그림자가 천천히 지나간다.' },
  { think: '…누구의 악몽인지는 알 수 없다.' },
];
// 하늘 손 그림자에 닿음 → 발각
DATA.script.ch1_s3_hand = [
  { text: '거대한 손 그림자가 레케 위를 덮는다. 꿈 전체가 레케 쪽을 돌아본다.' },
  { detect: 'sj_sol' },
];
// 회전목마 앞 (처음 들어갔을 때)
DATA.script.ch1_s3_carousel = [
  { overlay: 'carousel', area: [50, 3, 9, 4], state: 'empty', time: 40 },
  { text: '2장 병원에서 본 놀이공원. 회전목마는 멈춰 있다. 아무도 없다.' },
  { text: '레케가 멈춘다. 회전목마 뒤, 붉은 드레스 자락은 없다. 오르골 소리도 없다.' },
  { text: '레케가 빈 목마를 한참 본다.' },
  { think: '여기에는 없다.' },
  { think: '…먹다 남긴 접시다.' },
];
// 목마에 다가가면 리본이 풀려 날아감
DATA.script.ch1_s3_ribbon_fly = [
  { text: '목마 하나에 빨간 리본이 묶여 있다.' },
  { decor: 'ribbon_c', state: 'fly' },
  { sfx: 'rustle' },
  { text: '레케가 다가가자, 리본이 저절로 풀려 날아간다.' },
  { flag: 's3_리본날아감' },
];
DATA.script.ch1_s3_carousel_look = [
  { text: '빈 목마. 고삐에 리본이 묶였던 자국만 남아 있다.', if: 's3_리본날아감' },
  { text: '빈 목마. 아무도 타지 않았다.', if: '!s3_리본날아감' },
];

// ───────────── 3-3. 노인의 악몽 (다다미방) ─────────────
DATA.script.ch1_s3_tatami = [
  { text: '다다미방. 낡은 장롱, 찻상, 벽에 걸린 오래된 사진.' },
  { text: '꿈이 아니다. 이 집의 원래 방이다.' },
];
DATA.script.ch1_s3_photo = [
  { text: '사진 속 젊은 남자 넷. 고전 제복.' },
  { text: '셋의 얼굴이 검게 번져 있다. 남은 하나만 웃고 있다. 젊은 시절의 겐사이.' },
  { clue: 's3_photo' },
  { call: 'ch1_s3_tatami_voice' },
];
DATA.script.ch1_s3_note = [
  { text: '찻상 위 노트. 손 떨린 글씨.' },
  { text: '「요즘 같은 꿈을 꾼다. 그 녀석들이 나를 부른다. 빨간 리본을 단 아가씨가 문을 열어 준다고 한다. 들어가면 다시 만날 수 있다고.」' },
  { text: '「들어가지 않을 것이다. 안 들어갈 것이다.」' },
  { text: '「후미. 혹시 내가 못 깨면 병원에 보내지 마라. 거기엔 사람이 많다.」' },
  { clue: 's3_note' },
  { text: '레케가 노트를 덮는다. 장갑 낀 손가락이 "빨간 리본"이라는 글자 위에 잠깐 머문다.' },
  { call: 'ch1_s3_tatami_voice' },
];
// 단서 둘을 다 보면 장지문 너머의 잠꼬대
DATA.script.ch1_s3_tatami_voice = [
  { if: '단서:s3_photo && 단서:s3_note', then: [
    { wait: 30 },
    { text: '다다미방 안쪽 장지문 너머에서 소리. 잠꼬대.' },
    { say: '겐사이', text: '(잠꼬대) …미안하다… 내가 늦었다… 미안하다…' },
    { sfx: 'squelch' },
    { text: '그리고 뭔가가 씹는 소리. 아주 천천히.' },
    { text: '안쪽 장지문 하나에 희미하게 표시가 떠오른다.' },
  ] },
];

// ───────────── 3-4. 안방 · 몽식귀 ─────────────
// 다다미방 안쪽 장지문(tatami_D) → 안방 앞 복도
DATA.script.ch1_s3_bedroom_front = [
  { text: '안방 앞. 장지문 틈으로 희미한 불빛이 새어 나온다.' },
  { checkpoint: 'shoji', label: '안방 장지문 앞' },
];
// 안방에서 나가려 할 때
DATA.script.ch1_s3_bedroom_back = [
  { text: '등 뒤의 문은 열리지 않는다. 꿈이 닫아 버렸다.' },
];
// 장지문 틈으로 들여다봄
DATA.script.ch1_s3_peek = [
  { cam: [6, 4], time: 50 },
  { text: '장지문 틈으로 안방을 들여다본다.' },
  { text: '이불 위에 마른 노인이 누워 있다. 오다기리 겐사이. 얼굴이 고통으로 일그러져 있다.' },
  { text: '노인의 가슴 위 천장에 거대한 것이 매달려 있다.' },
  { text: '몽식귀. 수십 개의 이불을 덧대 기운 것 같은 몸. 몸 곳곳에 사람 얼굴이 떠올랐다 가라앉는다. 울고, 소리 지르고, 빌고 있는 얼굴들.' },
  { text: '몸 아래로 길게 늘어진 혀 같은 관이 노인의 입가에 닿아 있다. 악몽이 새어 나오는 대로 받아먹는다.' },
  { cam: [6, 4], time: 20 },
  { text: '방 네 귀퉁이에 몽식귀의 분신 셋이 서 있다. 키 큰 그림자. 눈 대신 감긴 눈꺼풀이 그려져 있다.' },
  { flag: 's3_장지문' },
  { hud: '표적' },
  { cam: 'reke', time: 40 },
  { breathWave: true },
  { tutorial: [
    '몽식귀는 노인의 잠꼬대에 맞춰 깨어납니다.',
    '노인이 조용할 때 몽식귀는 먹는 데 빠져 주변을 보지 않습니다. 노인이 비명을 지르면 몽식귀와 분신이 모두 눈을 뜹니다.',
    '노인의 숨소리(화면 아래 파형)를 보고, 조용한 틈에 다가가세요.',
    '분신은 체술로 잠깐 흩뜨릴 수 있습니다. 10초 뒤 다시 모입니다.',
    '몽식귀는 천장에 있어, 이불 머리맡 칸(노인 바로 옆)에서만 유암귀가 닿습니다. 노인과 같은 칸은 밟을 수 없습니다.',
  ], id: 'breath' },
];
// 머리맡에 처음 닿았을 때 (잠꼬대)
DATA.script.ch1_s3_headside = [
  { text: '레케가 이불 머리맡에 한쪽 무릎을 꿇는다. 노인의 얼굴이 바로 옆에 있다.' },
  { say: '겐사이', text: '(잠꼬대) …누구냐… 마사오냐…' },
  { text: '레케는 대답하지 않는다. 고개를 든다. 천장의 몽식귀를 본다.' },
];
// 노인과 같은 칸을 밟음 → 비명 → 발각
DATA.script.ch1_s3_old_scream = [
  { say: '겐사이', text: '(비명) 으아아아…!' },
  { shake: 3, time: 16 },
  { text: '노인이 비명을 지른다. 몽식귀와 분신이 모두 눈을 뜬다.' },
  { detect: 'mushokki' },
];
// 유암귀 암살 직후 (mushokki 의 onKill). 흑백·붉은 실·컷인은 StageScene 이 그림
DATA.script.ch1_s3_kill = [
  { text: '붉은 실이 천장의 몽식귀 몸속 한가운데까지 곧게 뻗는다. 수십 개의 얼굴 사이, 가장 안쪽에 웅크린 작은 핵을 꿰뚫는다.' },
  { unravel: 'mushokki' },
  { text: '몽식귀의 몸이 실밥 풀리듯 터진다. 얼굴들이 비명 없이 흩어진다.' },
  { enemy: ['clone1', 'clone2', 'clone3'], state: 'gone' },
  { text: '분신들이 연기처럼 꺼진다.' },
  { breathWave: false },
  { flag: 's3_처단' },
  { hud: '표적 처단' },
  { wait: 40 },
  { goto: 'ch1_s3_fragments' },
];
// 발각 (data/stages.js onTargetFlee) → 보스 전투
DATA.script.ch1_s3_boss_battle = [
  { text: '몽식귀의 얼굴들이 일제히 레케 쪽으로 돌아간다.' },
  { text: '몽식귀는 노인 위에서 내려오지 않는다. 혀를 더 깊이 늘어뜨린다.' },
  { battle: 'mushokki_boss' },
  { alarm: false },
  { breathWave: false },
  { unravel: 'mushokki' },
  { enemy: ['mushokki'], state: 'dead' },
  { text: '몽식귀의 몸이 실밥 풀리듯 터진다. 얼굴들이 비명 없이 흩어진다.' },
  { enemy: ['clone1', 'clone2', 'clone3'], state: 'gone' },
  { text: '분신들이 연기처럼 꺼진다.' },
  { flag: 's3_처단' },
  { hud: '표적 처단' },
  { wait: 40 },
  { goto: 'ch1_s3_fragments' },
];

// ───────────── 3-5. 끝나지 않는 꿈 (꿈 조각) ─────────────
DATA.script.ch1_s3_fragments = [
  { cam: [6, 4], time: 40 },
  { text: '몽식귀가 터진 자리에서 수많은 빛 조각이 쏟아진다. 깨진 유리 같은, 비눗방울 같은.' },
  { shards: true },
  { text: '조각 하나하나에 다른 풍경이 비친다. 몽식귀가 먹은 꿈들이다.' },
  { text: '레케 주위로 조각들이 천천히 떨어진다.' },
  { fragment: 'carousel', text: '507호의 회전목마. 맨발의 마이코.', time: 120 },
  { fragment: 'funeral', text: '장례식장. 얼굴 없는 영정.', time: 120 },
  { fragment: 'shinjuku', text: '무너진 신주쿠. 하늘의 커다란 손.', time: 120 },
  { fragment: false },
  { text: '그리고.' },
  { fragment: 'classroom', text: '마지막 조각. 다른 것들보다 오래되고, 색이 바랬다.', time: 100 },
  { text: '학교 교실. 6월의 햇살. 책상 네 개.' },
  { text: '창가 맨 뒷자리. 검은 머리, 뻗친 뒷머리의 소년이 앉아 있다. 고전 제복.' },
  { text: '소년의 옆자리에 똑같은 얼굴의 소년이 하나 더. 그쪽만 다리를 꼬고 앉아 있다.' },
  { text: '다리를 꼰 소년의 손목에, 빨간 리본.' },
  { fragment: 'classroom', state: 'look', text: '다리를 꼰 소년이 고개를 돌린다. 조각 너머로, 레케를 똑바로 본다.', time: 110 },
  { text: '웃는다. 입꼬리만, 아주 조금.' },
  { fragment: 'classroom', shatter: true },
  { text: '조각이 깨진다.' },
  { wait: 30 },
  { cam: 'reke', time: 30 },
  { text: '레케가 그대로 서 있다. 장갑 낀 손이 허리 옆에서 굳어 있다.' },
  { think: '고전 제복.' },
  { think: '그 꿈에서, 그 여자와 함께 있었던 소년.' },
  { think: '……살아서 나온 자가 있다.' },
  { cam: [6, 5], time: 30 },
  { text: '이불 위의 겐사이. 얼굴의 고통이 조금 풀려 있다. 하지만 눈은 뜨지 않는다.' },
  { say: '겐사이', text: '(잠꼬대) …아직이야… 아직… 놀이가…' },
  { face: 'reke', dir: 'down' },
  { text: '레케가 노인을 내려다본다.' },
  { decor: 'pillow_ribbon', state: 'show' },
  { wait: 30 },
  { decor: 'pillow_ribbon', state: 'fly' },
  { text: '노인의 베개 밑에서, 빨간 리본 한 가닥이 스르르 빠져나와 사라진다.' },
  { cutin: 'fist' },
  { text: '레케의 주먹이 쥐어진다. 이번엔 풀리지 않는다.' },
  { think: '현실에서는, 아무리 베어도.' },
  { think: '끝나지 않는다.' },
  { fade: 'out', time: 60 },
  { goto: 'ch1_s3_after' },
];

// ───────────── 3-6. 동이 틀 무렵 ─────────────
DATA.script.ch1_s3_after = [
  { fade: 'out', time: 1 },
  { hud: false },
  { bgm: 'night' },
  { mapGo: 'stage3_yard', at: [14, 18], dir: 'down' },
  { edgeWave: false },
  { cam: [14, 17], time: 0 },
  { fade: 'in', time: 60 },
  { text: '장막이 걷힌다. 하늘이 회색으로 밝아 오고 있다. 진짜 하늘이다.' },
  { move: 'fumi', to: [14, 19], speed: 3 },
  { text: '할머니 후미가 집으로 뛰어 들어간다.' },
  { move: 'fumi', to: [13, 6], speed: 3.4 },
  { hide: 'fumi' },
  { wait: 40 },
  { text: '잠시 뒤 안방 쪽에서 작은 목소리.' },
  { say: '후미', text: '(안에서) …영감. 오늘은 조용히 자네.' },
  { say: '후미', text: '(안에서) 다행이다. 다행이에요.' },
  { move: 'reke', to: [14, 20], speed: 2 },
  { text: '레케가 대문 밖에서 그 소리를 듣는다.' },
  { face: 'reke', dir: 'down' },
  { text: '그리고 등을 돌린다.' },
  { fade: 'out', time: 40 },
  { stageEnd: true },
  { result: true },
  { goto: 'ch1_s3_report' },
];
// 결과 화면 뒤: 골목 입구의 이지치
DATA.script.ch1_s3_report = [
  { fade: 'out', time: 1 },
  { hud: false },
  { decor: 'car', state: 'show' },
  { show: 'ijichi' },
  { warp: 'reke', to: [15, 21], dir: 'right' },
  { cam: [18, 20], time: 0 },
  { fade: 'in', time: 50 },
  { text: '골목 입구. 이지치의 차. 이지치가 차에서 내리며 허리를 숙인다.' },
  { face: 'ijichi', dir: 'left' },
  { say: '이지치', text: '미도카와 씨! 반응이 다 사라졌습니다. 수습반에서도 확인했어요. 정말 감사합니다.' },
  { say: '이지치', text: '오다기리 씨는…' },
  { say: '레케', text: '안 깼다.' },
  { say: '이지치', text: '…그렇군요.' },
  { say: '이지치', text: '아, 그리고 507호요. 병원 쪽에 확인했더니 환자분 손목에 리본이 다시 묶여 있진 않았답니다.' },
  { text: '이지치가 손수건에 싼 빨간 리본을 레케에게 내민다.' },
  { say: '이지치', text: '이것도 잔예가 전혀 없어서, 저희가 갖고 있어도 알아낼 게 없더라고요. 미도카와 씨가 가지고 계시는 게…' },
  { giveItem: 'ribbon' },
  { text: '레케가 리본을 받아 품에 넣는다.' },
  { say: '레케', text: '이지치.' },
  { emote: 'ijichi', icon: '!' },
  { text: '이지치가 깜짝 놀란다. 레케가 그의 이름을 부른 건 처음이다.' },
  { say: '이지치', text: '네, 네!' },
  { say: '레케', text: '신주쿠에서 돌아온 고전 학생. 검은 머리. 뻗친 머리.' },
  { say: '레케', text: '그 여자의 꿈에 있었다.' },
  { text: '이지치의 얼굴이 굳는다. 안경을 벗었다가 다시 쓴다.' },
  { say: '이지치', text: '……후시구로 군 말씀이세요?' },
  { say: '이지치', text: '후시구로 메구미 군. 신주쿠 결전 때… 아주 오랫동안 의식이 없었다가, 며칠 전에 돌아왔습니다. 지금 고전 의무실에 있어요.' },
  { say: '이지치', text: '그러고 보니 이에이리 씨가 그랬어요. 깨어난 뒤로 가끔, 긴 꿈 이야기를 한다고. 6월의 고전 꿈이라고.' },
  { move: 'reke', to: [19, 20], speed: 2 },
  { text: '레케가 차 문을 연다. 조수석에 앉는다.' },
  { hide: 'reke' },
  { say: '이지치', text: '네?' },
  { say: '레케', text: '고전.' },
  { say: '이지치', text: '아, 지, 지금요? 그 학생은 아직 회복 중이라서… 이에이리 씨한테 먼저 연락을…' },
  { text: '레케가 안전벨트를 맨다. 앞만 본다.' },
  { say: '이지치', text: '……출발하겠습니다.' },
  { fade: 'out', time: 60 },
  { stage: 'ending1' },
];
