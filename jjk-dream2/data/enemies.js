// 적: 필드(잠입)와 전투 능력치를 한곳에.
//  필드: human(사람이면 체술 가능) / vision { range, angle } / sprite(걷는 그림) / eye(벽의 눈알, 도형으로 그림)
//        target(표적) / wall(움직이지 않음) / alertsTarget(이 적이 발각하면 표적이 도망)
//  전투: battle { hp, atk, def, agi, img, scale, actions: [{ id, name, power, prepare, escape, text, w }], pattern }
DATA.enemies = {
  eye_curse: {
    name: '눈알 주령', human: false, eye: true, wall: true,
    vision: { range: 4, angle: 50 },
    battle: {
      hp: 60, atk: 14, def: 4, agi: 20, img: 'bt_eye', scale: 0.55, y: 230,
      actions: [{ id: 'stare', name: '응시', power: 0.8, text: '{name}이(가) 레케를 노려본다! 머리가 지끈거린다.' },
                { id: 'bite', name: '물기', power: 1.1 }],
    },
  },
  henchman: {
    name: '하수인', human: true, sprite: 'npc_c:2',
    vision: { range: 3, angle: 70 },
    battle: {
      hp: 120, atk: 22, def: 8, agi: 26, scale: 4,
      actions: [{ id: 'punch', name: '주먹질', power: 1.0, w: 3 }, { id: 'knife', name: '접이식 칼', power: 1.4, w: 1, text: '{name}이(가) 칼을 휘두른다!' }],
    },
  },
  haga: {
    name: '하가 류지', title: '주저사', human: true, target: true, noTakedown: true, sprite: 'npc_a:0',
    vision: { range: 5, angle: 60 },
    battle: {
      hp: 200, atk: 26, def: 10, agi: 40, scale: 4,
      actions: [{ id: 'flee', name: '도주', escape: true, text: '하가가 비명을 지르며 창고 뒷문으로 달아났다!' }],
    },
  },
  mud_curse: {
    name: '굶주린 진흙 주령', human: false,
    battle: {
      hp: 230, atk: 30, def: 10, agi: 24, img: 'mud_battle', scale: 0.62, y: 250,
      actions: [
        { id: 'tongue', name: '혀 휘두르기', power: 0.8, text: '{name}의 혀가 채찍처럼 휘어진다!' },
        { id: 'splash', name: '진흙 튀기기', power: 0.6, text: '{name}이(가) 진흙을 흩뿌린다!' },
        { id: 'swallow', name: '삼키기', power: 2.4, prepare: '{name}이(가) 몸을 크게 부풀린다… 무언가를 삼키려 한다! (삼키기 준비)', text: '{name}이(가) 레케를 통째로 삼키려 덮쳐 온다!' },
      ],
      pattern: ['tongue', 'splash', 'swallow', 'tongue', 'swallow'],
    },
  },
};

// ───────────── 스테이지 2 · 잠든 병동 ─────────────
//  civilian: 일반인 (유암귀 표식 없음, 다치면 실패) / sleepwalker: 몽유 환자 (시야 없음, 듣는 범위 hear 칸)
//  visionIf: 이 조건일 때만 눈을 뜸 / goneIf: 조건이 맞으면 사라짐 / if: 조건이 맞아야 나타남
//  ride: 다른 적 등에 매달림 / blind: 시야 없음 / noBattle: 전투에 끼지 않음 / talk: 혼잣말 말풍선
Object.assign(DATA.enemies, {
  guard: {
    name: '경비원', human: true, civilian: true, sprite: 'npc_a:2',
    vision: { range: 5, angle: 45 },         // 손전등 = 시야
  },
  nurse: {
    name: '야간 간호사', human: true, civilian: true, sprite: 'npc_b:5', wall: true, noBattle: true,
    vision: { range: 4, angle: 60 },
    visionIf: 's2_간호사_깸',                 // 평소엔 졸고 있음
  },
  sleepwalker: {
    name: '몽유 환자', human: true, civilian: true, sleepwalker: true, noBattle: true, noBody: true, noDrag: true, sprite: 'npc_a:1',
    hear: 2,                                  // 듣는 범위 (칸). 비우면 config.walkerHearRadius
  },
  nightmare_s: {
    name: '악몽 주령', human: false, sprite: 'img:nightmare',
    vision: { range: 4, angle: 50 },
    battle: {
      hp: 90, atk: 18, def: 5, agi: 24, img: 'bt_nightmare', scale: 0.75, y: 250,
      actions: [
        { id: 'claw', name: '긴 손톱', power: 0.9, w: 3, text: '{name}의 너무 긴 손이 휘어 온다!' },
        { id: 'lullaby', name: '자장가', status: 'drowsy', w: 2, text: '{name}이(가) 크게 웃는 입으로 자장가를 흥얼거린다…' },
        { id: 'grin', name: '웃는 입', power: 1.3, w: 1, text: '{name}의 웃는 입이 쩍 벌어진다!' },
      ],
    },
  },
  nightmare_512: {
    name: '목을 감은 악몽 주령', human: false, sprite: 'img:nightmare_small',
    blind: true, wall: true, noBattle: true, ride: 'w512',
  },

  // ───────────── 스테이지 3 · 악몽이 새는 집 ─────────────
  //  linkGroup: 같은 그룹은 의심을 나눔 / zone: 움직이는 감지 구역 { w, h } / smoke: 둘레를 그림자로 { r }
  //  breathLink: "body"(비명 때만 눈뜸) "clone"(뒤척임·비명 때 눈뜸) / ceiling: 천장 높이(px) / yuankiFrom: 유암귀를 쓸 수 있는 칸
  //  takedownable + scatter: 주령이지만 체술이 통하고, 쓰러지지 않고 흩어짐 (config.cloneScatterSec 뒤 다시 모임)
  nightmare_yard: {
    name: '마당의 악몽 주령', human: false, sprite: 'img:nm_soldier', linkGroup: 'yard',
    vision: { range: 4, angle: 55 },
    battle: {
      hp: 120, atk: 22, def: 7, agi: 24, img: 'bt_nm_soldier', scale: 0.7, y: 250,
      actions: [
        { id: 'march', name: '행군', power: 1.0, w: 3, text: '{name}이(가) 군화 소리를 내며 짓밟아 온다!' },
        { id: 'lullaby', name: '자장가', status: 'drowsy', w: 1, text: '{name}이(가) 낮게 흥얼거린다…' },
      ],
    },
  },
  nightmare_dog: {
    name: '머리 셋 달린 개', human: false, sprite: 'img:nm_dog', linkGroup: 'yard',
    vision: { range: 3, angle: 90 },
    battle: {
      hp: 110, atk: 24, def: 5, agi: 34, img: 'bt_nm_dog', scale: 0.7, y: 260,
      actions: [{ id: 'bite3', name: '세 번 물기', power: 1.3, w: 2, text: '{name}의 세 머리가 차례로 문다!' }, { id: 'howl', name: '울부짖음', power: 0.8, w: 1 }],
    },
  },
  nightmare_child: {
    name: '얼굴 없는 아이', human: false, sprite: 'img:nm_child', linkGroup: 'yard',
    vision: { range: 5, angle: 35 },
    battle: {
      hp: 80, atk: 18, def: 4, agi: 30, img: 'bt_nm_child', scale: 0.7, y: 250,
      actions: [{ id: 'cry', name: '울음', status: 'drowsy', w: 1, text: '{name}이(가) 입 없는 얼굴로 운다…' }, { id: 'pull', name: '옷자락 당기기', power: 0.9, w: 2 }],
    },
  },
  nightmare_mourner: {
    name: '조문객 그림자', human: false, sprite: 'img:nm_mourner', linkGroup: 'funeral',
    vision: { range: 4, angle: 50 },
    battle: {
      hp: 100, atk: 20, def: 6, agi: 22, img: 'bt_nm_mourner', scale: 0.7, y: 250,
      actions: [{ id: 'bow', name: '절', power: 1.0, w: 2, text: '{name}이(가) 깊이 절하며 덮쳐 온다!' }, { id: 'lullaby', name: '곡소리', status: 'drowsy', w: 1, text: '{name}의 곡소리가 귓속을 채운다…' }],
    },
  },
  funeral_smoke: {
    name: '향 연기', human: false, blind: true, wall: true, noBattle: true, smoke: { r: 1 },
  },
  sky_hand: {
    name: '하늘의 손 그림자', human: false, noBattle: true, zone: { w: 3, h: 3 },
  },
  mushokki: {
    name: '몽식귀', title: '1장 보스', human: false, target: true, sprite: 'img:mushokki', wall: true,
    ceiling: 58, breathLink: 'body', yuankiFrom: [[5, 4], [6, 4]],
    vision: { range: 4, angle: 70 },
    battle: {
      hp: 520, atk: 26, def: 10, agi: 22, img: 'bt_mushokki', scale: 0.8, y: 220,
      actions: [
        { id: 'spew', name: '악몽 토해 내기', power: 0.9, all: true, protectPower: 1.0, text: '{name}이(가) 삼킨 악몽을 방 안 가득 토해 낸다!' },
        { id: 'tongue', name: '혀 관', power: 1.1, text: '{name}의 혀 같은 관이 레케를 휘감는다!' },
        { id: 'chew', name: '되새김', heal: 0.12, scream: 0.7, interrupt: 0.08,
          prepare: '{name}이(가) 노인의 입가로 관을 깊이 늘어뜨린다… (되새김 준비 — 큰 피해를 주면 끊을 수 있다)',
          text: '{name}이(가) 노인의 악몽을 되새김질한다!', screamText: '오다기리 겐사이가 비명을 지른다!',
          cancelText: '레케의 일격에 관이 끊어졌다! {name}의 되새김이 멈췄다!' },
      ],
      pattern: ['tongue', 'spew', 'chew', 'tongue', 'spew', 'tongue', 'chew'],
    },
  },
  mushokki_clone: {
    name: '몽식귀의 분신', human: false, sprite: 'img:mushokki_clone', takedownable: true, scatter: true,
    breathLink: 'clone', vision: { range: 3, angle: 70 },
    battle: {
      hp: 70, atk: 14, def: 4, agi: 26, img: 'bt_mushokki_clone', scale: 0.62, y: 240,
      actions: [{ id: 'lullaby', name: '자장가', status: 'drowsy', text: '{name}이(가) 감긴 눈꺼풀로 자장가를 부른다…' }, { id: 'shade', name: '그림자 손', power: 0.7 }],
      pattern: ['lullaby', 'shade', 'shade'],
    },
  },
});
