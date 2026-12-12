// 임시 초안입니다. 마음대로 고치세요.
// 1장 스테이지 2 「잠든 병동」 맵 4개: 1층(주차장 포함) / 비상계단 / 5층 서쪽 병동 / 2-7 편의점 앞
//  tiles: 글자 = data/tiles.js 의 legend / shadow: "#" 그림자 칸
//  새 맵 데이터 (docs/script_guide.md 「맵 데이터」):
//    schedule: [{ id, at: "02:00", if, script }] 게임 안 시각이 되면 장면
//    dream: [[x1, y1, x2, y2] 또는 [x, y]] 꿈 칸 후보 / dreamMode: "blink"(몇 칸만 깜빡) / dreamBlink: 한 번에 몇 칸
//    적의 goneIf(조건이 맞으면 사라짐) · if(조건이 맞아야 나타남) · talk(혼잣말)

// ───────────── 1층 (아래쪽 줄 16~19 = 직원 주차장) ─────────────
//  [대기실] x1~14 / [복도] x16~32, y6~8 / [직원 휴게실] x22~32, y10~13 (창문 = 들어오는 곳)
//  [비상계단 문] (2,1) / [정문 유리문] x6~8, y14~15 / [접수대] x4~9, y4 / [자판기] (12,2)
DATA.maps.stage2_hospital_1f = {
  name: '도립 병원 1층',
  w: 34, h: 20,
  snow: 0,
  darkColor: '#04070c',
  tiles: [
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO', // 0
    'FFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF', // 1
    'OJJJJJJJJJJJJJJOOOOOOOOOOOOOOOOOOO', // 2
    'OJJJJJJJJJJJJJJOOOOOOOOOOOOOOOOOOO', // 3
    'OJJJJJJJJJJJJJJOOOOOOOOOOOOOOOOOOO', // 4
    'OJJJJJJJJJJJJJJOFFFFDFFFFFDFFFFFFO', // 5
    'OJJJJJJJJJJJJJJjjjjjjjjjjjjjjjjjjO', // 6
    'OJJJJJJJJJJJJJJjjjjjjjjjjjjjjjjjjO', // 7
    'OJJJJJJJJJJJJJJjjjjjjjjjjjjjjjjjjO', // 8
    'OJJJJJJJJJJJJJJOOOOOOOOOOOOjOOOOOO', // 9
    'OJJJJJJJJJJJJJJOOOOOOOkkkkkkkkkkkO', // 10
    'OJJJJJJJJJJJJJJOOOOOOOkkkkkkkkkkkO', // 11
    'OJJJJJJJJJJJJJJOOOOOOOkkkkkkkkkkkO', // 12
    'OJJJJJJJJJJJJJJOOOOOOOkkkkkkkkkkkO', // 13
    'OOOOOOZZZOOOOOOOOOOOOOOOOOOOOOOOOO', // 14
    'FFFFFFZZZFFFFFFFFFFFFFFFFFFFQFFFFF', // 15
    'PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP', // 16
    'PPPPPPPPPPlPPPlPPPlPPPlPPPPPPPPPPP', // 17
    'PPPPPPPPPPlPPPlPPPlPPPlPPPPPPPPPPP', // 18
    'PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP', // 19
  ],
  shadow: [
    '..................................', // 0
    '..................................', // 1
    '.##...............................', // 2
    '.##...............................', // 3
    '..................................', // 4
    '..................................', // 5
    '................####....###.......', // 6
    '................####....###.......', // 7
    '................####....###.......', // 8
    '...#######........................', // 9
    '.##...............................', // 10
    '.#########........................', // 11
    '.##...........................##..', // 12
    '.##.......................#.......', // 13
    '..................................', // 14
    '..................................', // 15
    '#####...........#########.###.....', // 16
    '#####.............................', // 17
    '..................................', // 18
    '..................................', // 19
  ],

  // 처음 자리: 직원 주차장, 자전거 보관대 그림자
  start: { at: [3, 17], dir: 'up' },

  props: [
    { p: 'counter_l', at: [4, 4] }, { p: 'counter_r', at: [7, 4] },
    { p: 'laptop', at: [5, 3] },
    { p: 'chairs', at: [3, 8] }, { p: 'chairs', at: [7, 8] },
    { p: 'chairs', at: [3, 10] }, { p: 'chairs', at: [7, 10] },
    { p: 'vending', at: [12, 2] },
    { p: 'wheelchair', at: [13, 12] },
    { p: 'desk', at: [24, 11] }, { p: 'stool', at: [25, 12] },
    { p: 'shelf', at: [30, 10] },
    { p: 'trash', at: [22, 13] },
  ],
  decor: [
    { id: 'sign_reception', type: 'sign', at: [5, 2], w: 3, text: '접수 · 수납', bg: '#d8e8f0' },
    { id: 'sign_exit', type: 'sign', at: [1, 2], w: 1, text: '비상구', bg: '#1a6a3a', color: '#d8ffe0' },
  ],
  lights: [
    { id: 'lobby', at: [7, 6], r: 3.2, color: '#e8f0ff', alpha: 0.45 },
    { id: 'vending', at: [12, 4], r: 2, color: '#9fd8ff', alpha: 0.5 },
    { id: 'entrance', at: [7, 13], r: 2.6, color: '#e8f0ff', alpha: 0.4 },
    { id: 'hall1', at: [21, 7], r: 2.4, color: '#e8f0ff', alpha: 0.45 },
    { id: 'hall2', at: [30, 7], r: 2.4, color: '#e8f0ff', alpha: 0.45 },
    { id: 'exit_sign', at: [2, 2], r: 1.4, color: '#5aff9a', alpha: 0.4 },
    { id: 'staff', at: [27, 11], r: 2.2, color: '#ffd59a', alpha: 0.3 },
    { id: 'park_lamp', at: [28, 18], r: 3, color: '#ffd59a', alpha: 0.4 },
    { id: 'ward5', at: [16, 16], r: 1.2, color: '#5aff9a', alpha: 0.2 },
  ],
  actors: [],

  // 경비원: 교대 전 A·B (교대가 끝나면 사라짐) / 교대 후 C·D (교대가 끝나야 나타남)
  //  교대 중(s2_교대중)엔 정문 앞에 모여 정문 쪽을 봄. 탈출(s2_탈출) 땐 새 경비원이 정문에서 하품
  enemies: [
    { id: 'guardA', enemy: 'guard', sprite: 'npc_a:2', at: [3, 6], dir: 'right', goneIf: 's2_교대끝',
      pattern: [{ if: 's2_교대중', type: 'patrol', route: [[6, 12]], pause: 1, lookAt: ['down'] },
                { type: 'patrol', route: [[2, 6], [12, 6], [12, 12], [2, 12]], pause: 1.2 }],
      onTakedown: 'ch1_s2_guard_ko' },
    { id: 'guardB', enemy: 'guard', sprite: 'npc_b:2', at: [14, 7], dir: 'right', goneIf: 's2_교대끝',
      pattern: [{ if: 's2_교대중', type: 'patrol', route: [[8, 12]], pause: 1, lookAt: ['down'] },
                { type: 'patrol', route: [[14, 7], [31, 7]], pause: 1.6 }],
      onTakedown: 'ch1_s2_guard_ko' },
    { id: 'guardC', enemy: 'guard', sprite: 'npc_b:3', at: [6, 12], dir: 'up', if: 's2_교대끝',
      pattern: [{ if: 's2_탈출', type: 'patrol', route: [[6, 12]], pause: 2, lookAt: ['down'] },
                { type: 'patrol', route: [[12, 12], [12, 6], [2, 6], [2, 12]], pause: 1.2 }],
      onTakedown: 'ch1_s2_guard_ko' },
    { id: 'guardD', enemy: 'guard', sprite: 'npc_b:0', at: [8, 12], dir: 'up', if: 's2_교대끝',
      pattern: [{ if: 's2_탈출', type: 'patrol', route: [[8, 12]], pause: 2, lookAt: ['down'] },
                { type: 'patrol', route: [[31, 7], [14, 7]], pause: 1.6 }],
      onTakedown: 'ch1_s2_guard_ko' },
  ],

  events: [
    // 1층 직원 출입구 옆 창문 (밖에서 조사 → 들어감 / 탈출 때 안에서 조사 → 나감)
    { id: 'window_in', on: 'check', at: [28, 15], if: '!s2_탈출', script: 'ch1_s2_window_in' },
    { id: 'window_out', on: 'check', at: [28, 14], if: 's2_탈출', script: 'ch1_s2_exit' },
    { id: 'window_look', on: 'check', at: [28, 14], if: '!s2_탈출', script: 'ch1_s2_window_look' },
    // 대기실에 들어서면 경비원 잡담
    { id: 'lobby_talk', area: [14, 6, 15, 8], if: '!s2_탈출 && !s2_교대중 && !s2_교대끝', script: 'ch1_s2_lobby_talk' },
    { id: 'visitors', on: 'check', at: [[4, 4], [5, 4], [6, 4], [7, 4], [8, 4], [9, 4]], if: '!단서:s2_visitors', script: 'ch1_s2_visitors' },
    { id: 'visitors2', on: 'check', at: [[4, 4], [5, 4], [6, 4], [7, 4], [8, 4], [9, 4]], if: '단서:s2_visitors', script: 'ch1_s2_visitors_again' },
    { id: 'vending', on: 'check', at: [12, 3], script: 'ch1_s2_vending' },
    { id: 'entrance', on: 'check', at: [[6, 14], [7, 14], [8, 14]], script: 'ch1_s2_entrance' },
    // 비상계단
    { id: 'stairs_door', on: 'check', at: [2, 1], script: 'ch1_s2_to_stairs' },
  ],
  checkpoints: [],
};

// ───────────── 비상계단 (1층 문 (4,15) ↔ 5층 문 (4,1)) ─────────────
DATA.maps.stage2_stairs = {
  name: '비상계단',
  w: 10, h: 16,
  snow: 0,
  dark: 0.72, darkColor: '#020806',
  tiles: [
    'OOOOOOOOOO', // 0
    'FFFFEFFFFF', // 1
    'OjjjjjjjjO', // 2  5층 계단참
    'OjjjjjjjjO', // 3
    'OOO====OOO', // 4
    'OOO====OOO', // 5
    'OjjjjjjjjO', // 6  4층과 5층 사이 계단참 (컷신)
    'OjjjjjjjjO', // 7
    'OOO====OOO', // 8
    'OOO====OOO', // 9
    'OjjjjjjjjO', // 10 2~4층
    'OjjjjjjjjO', // 11
    'OOO====OOO', // 12
    'OjjjjjjjjO', // 13 1층 계단참
    'OjjjjjjjjO', // 14
    'OOOOEOOOOO', // 15
  ],
  shadow: [
    '..........', '..........', '.#......#.', '.#......#.', '..........', '..........',
    '.#......#.', '.##....##.', '..........', '..........', '.#......#.', '.#......#.',
    '..........', '.#......#.', '.#......#.', '..........',
  ],
  start: { at: [4, 14], dir: 'up' },
  decor: [
    { id: 'f5', type: 'sign', at: [6, 2], w: 2, text: '5F', bg: '#1a6a3a', color: '#d8ffe0' },
    { id: 'f45', type: 'sign', at: [6, 6], w: 2, text: '4F ↑', bg: '#30403a', color: '#c8d8d0' },
    { id: 'f2', type: 'sign', at: [6, 10], w: 2, text: '2F·3F', bg: '#30403a', color: '#c8d8d0' },
    { id: 'f1', type: 'sign', at: [6, 13], w: 2, text: '1F', bg: '#1a6a3a', color: '#d8ffe0' },
  ],
  lights: [
    { id: 'exit5', at: [4, 2], r: 2, color: '#5aff9a', alpha: 0.45 },
    { id: 'exit_mid', at: [4, 7], r: 1.6, color: '#5aff9a', alpha: 0.25, flicker: true },
    { id: 'exit1', at: [4, 14], r: 2, color: '#5aff9a', alpha: 0.45 },
  ],
  events: [
    { id: 'stairs_mid', area: [1, 6, 8, 7], if: '!s2_탈출', script: 'ch1_s2_stairs' },
    { id: 'stairs_up', on: 'check', at: [4, 1], script: 'ch1_s2_stairs_up' },
    { id: 'stairs_down', on: 'check', at: [4, 15], script: 'ch1_s2_stairs_down' },
  ],
};

// ───────────── 5층 서쪽 병동 ─────────────
//  [복도] x1~38, y7~9 / [간호사 스테이션] x30~35, y4~6 / [507호] x8~14, y11~14 (문 (11,10))
//  [512호 문] (24,6) / [비상계단 문] (39,8) / [복도 창문] (12,6) (20,6)
DATA.maps.stage2_hospital_5f = {
  name: '5층 서쪽 병동',
  w: 40, h: 16,
  snow: 0,
  dark: 0.66, darkColor: '#021209',
  tiles: [
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO', // 0
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO', // 1
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO', // 2
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO', // 3
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJOOOO', // 4
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJOOOO', // 5
    'OFFDFFFFDFFFQFFFFDFFQFFFDFFFDFJJJJJJFDFO', // 6
    'OjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjO', // 7
    'OjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjE', // 8
    'OjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjO', // 9
    'OOOOOOOOOOOAOOOOOOOOOOOOOOOOOOOOOOOOOOOO', // 10
    'OOOOOOOOFFFAFFFOOOOOOOOOOOOOOOOOOOOOOOOO', // 11
    'OOOOOOOOkkkkkkkOOOOOOOOOOOOOOOOOOOOOOOOO', // 12
    'OOOOOOOOkkkkkkkOOOOOOOOOOOOOOOOOOOOOOOOO', // 13
    'OOOOOOOOkkkkkkkOOOOOOOOOOOOOOOOOOOOOOOOO', // 14
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO', // 15
  ],
  shadow: [
    '........................................', // 0
    '........................................', // 1
    '........................................', // 2
    '........................................', // 3
    '..............................#.........', // 4
    '........................................', // 5
    '........................................', // 6
    '.##.....##..........##..........#....##.', // 7
    '........................................', // 8
    '.##..........##.........###.........###.', // 9
    '........................................', // 10
    '........................................', // 11
    '........#...............................', // 12
    '........................................', // 13
    '........#.....#.........................', // 14
    '........................................', // 15
  ],
  start: { at: [37, 8], dir: 'left' },

  props: [
    { p: 'desk', at: [31, 5] }, { p: 'shelf', at: [34, 4] },
    { p: 'bed_v', at: [12, 12] },
    { p: 'iv', at: [10, 11] },
    { p: 'wheelchair', at: [36, 9] },
    { p: 'iv', at: [26, 8], flat: true },
  ],
  decor: [
    { id: 'sign512', type: 'sign', at: [23, 5], w: 1, text: '512', bg: '#d8e8f0' },
    { id: 'sign507', type: 'sign', at: [10, 9], w: 1, text: '507', bg: '#f0d8c0' },
    { id: 'sign_station', type: 'sign', at: [31, 4], w: 2, text: '간호사실', bg: '#d8e8f0' },
    { id: 'cranes', type: 'cranes', at: [8, 12], n: 4 },
    { id: 'drawing', type: 'drawing', at: [13, 12] },
    { id: 'ribbon507', type: 'ribbon', at: [12, 13] },
  ],
  lights: [
    { id: 'em1', at: [5, 7], r: 3, color: '#5aff9a', alpha: 0.32 },
    { id: 'em2', at: [16, 7], r: 3, color: '#5aff9a', alpha: 0.32 },
    { id: 'em3', at: [27, 7], r: 3, color: '#5aff9a', alpha: 0.32 },
    { id: 'em4', at: [37, 7], r: 2.6, color: '#5aff9a', alpha: 0.32 },
    { id: 'station', at: [32, 5], r: 2.2, color: '#ffd59a', alpha: 0.35 },
    { id: 'room507', at: [12, 13], r: 2.8, color: '#ffb070', alpha: 0.5 },
    { id: 'door507', at: [11, 10], r: 1.4, color: '#ffb070', alpha: 0.4 },
  ],
  // 꿈 칸: 복도 바닥 몇 칸이 가끔 카펫 무늬로 (탈출 때 507호 쪽부터 늘어남)
  dream: [[1, 7, 38, 9]],
  dreamMode: 'blink', dreamBlink: 4, dreamFrom: [11, 8],

  actors: [
    { id: 'maiko', sprite: 'npc_b:6', at: [12, 12], dir: 'down', pose: 'lie' },
  ],

  // 몽유 환자 (civilian · sleepwalker): 시야 없음, 듣는 범위 2칸. 탈출 땐 507호 쪽으로 모여듦
  // 악몽 주령: 환자 곁을 맴돎. 탈출 땐 셋이 더 나옴 (if: s2_탈출)
  enemies: [
    { id: 'w1', enemy: 'sleepwalker', sprite: 'npc_a:1', at: [6, 7], dir: 'up',
      pattern: [{ if: 's2_탈출', type: 'gather', to: [11, 8], stop: 2 }, { type: 'stand', dir: 'up' }],
      talk: ['…찾았다… 아니야…', '…아직이야… 다시 숨어…'], onTakedown: 'ch1_s2_walker_refuse' },
    { id: 'w2', enemy: 'sleepwalker', sprite: 'npc_a:3', at: [15, 8], dir: 'down',
      pattern: [{ if: 's2_탈출', type: 'gather', to: [11, 8], stop: 3 }, { type: 'spin', turn: 90, turnSpeed: 80 }],
      talk: ['술래가… 술래가 오면 안 돼…'], onTakedown: 'ch1_s2_walker_refuse' },
    { id: 'w3', enemy: 'sleepwalker', sprite: 'npc_b:7', at: [19, 9], dir: 'left',
      pattern: [{ if: 's2_탈출', type: 'gather', to: [11, 8], stop: 3 }, { type: 'wander', radius: 2, pause: 3 }],
      talk: ['…하나… 둘… 셋…'], onTakedown: 'ch1_s2_walker_refuse' },
    { id: 'w512', enemy: 'sleepwalker', sprite: 'npc_a:1', at: [24, 8], dir: 'left',
      pattern: [{ if: 's2_탈출', type: 'gather', to: [11, 8], stop: 4 }, { type: 'patrol', route: [[23, 8], [25, 8]], pause: 2.6, speed: 0.3 }],
      talk: ['…놀이… 아직… 안 끝났… 어…'], onTakedown: 'ch1_s2_walker_refuse' },
    { id: 'w4', enemy: 'sleepwalker', sprite: 'npc_a:3', at: [30, 9], dir: 'up',
      pattern: [{ if: 's2_탈출', type: 'gather', to: [11, 8], stop: 4 }, { type: 'wander', radius: 1, pause: 3.5 }],
      onTakedown: 'ch1_s2_walker_refuse' },
    { id: 'w5', enemy: 'sleepwalker', sprite: 'npc_b:7', at: [34, 7], dir: 'down',
      pattern: [{ if: 's2_탈출', type: 'gather', to: [11, 8], stop: 5 }, { type: 'wander', radius: 1, pause: 4 }],
      talk: ['…엄마… 어디 있어…'], onTakedown: 'ch1_s2_walker_refuse' },
    // 512호 환자 등에 매달린 주령 (유암귀로만)
    { id: 'nm512', enemy: 'nightmare_512', at: [24, 8], dir: 'left', onKill: 'ch1_s2_512_save' },
    // 졸고 있는 간호사 (깨면 시야. 레케를 보면 1층에 신고)
    { id: 'nurse', enemy: 'nurse', at: [32, 4], dir: 'down', visionIf: 's2_간호사_깸 && !s2_경비증원', pattern: { type: 'stand', dir: 'down' }, onDetect: 'ch1_s2_nurse_call' },
    // 악몽 주령 3마리
    { id: 'nm1', enemy: 'nightmare_s', at: [9, 9], dir: 'left', pattern: { type: 'patrol', route: [[4, 9], [10, 9], [10, 7]], pause: 1.6 } },
    { id: 'nm2', enemy: 'nightmare_s', at: [18, 7], dir: 'right', pattern: { type: 'patrol', route: [[16, 7], [22, 7], [22, 9]], pause: 1.4 } },
    { id: 'nm3', enemy: 'nightmare_s', at: [29, 8], dir: 'left', pattern: { type: 'patrol', route: [[27, 9], [33, 9], [33, 7]], pause: 1.8 } },
    // 탈출: 셋 더 (두 배)
    { id: 'nm4', enemy: 'nightmare_s', at: [14, 9], dir: 'right', if: 's2_탈출', pattern: { type: 'patrol', route: [[13, 9], [20, 9]], pause: 1 } },
    { id: 'nm5', enemy: 'nightmare_s', at: [27, 7], dir: 'left', if: 's2_탈출', pattern: { type: 'patrol', route: [[23, 7], [30, 7]], pause: 1 } },
    { id: 'nm6', enemy: 'nightmare_s', at: [35, 9], dir: 'left', if: 's2_탈출', pattern: { type: 'turn', dirs: ['left', 'up', 'left', 'down'], every: 1.8 } },
    // 간호사 신고 → 1층 경비원이 올라옴
    { id: 'g5a', enemy: 'guard', sprite: 'npc_b:3', at: [37, 7], dir: 'left', if: 's2_경비증원', pattern: { type: 'patrol', route: [[37, 7], [17, 7]], pause: 1.4 } },
    { id: 'g5b', enemy: 'guard', sprite: 'npc_b:0', at: [37, 9], dir: 'left', if: 's2_경비증원', pattern: { type: 'patrol', route: [[37, 9], [24, 9]], pause: 1.4 } },
  ],

  events: [
    { id: 'ward_enter', area: [35, 7, 36, 9], if: '!s2_탈출', script: 'ch1_s2_ward' },
    { id: 'window5', on: 'check', at: [[12, 6], [20, 6]], script: 'ch1_s2_window' },
    { id: 'nurse_log', on: 'check', at: [[31, 5], [32, 5], [33, 5]], if: '!s2_간호사_깸 && !단서:s2_nurse_log', script: 'ch1_s2_nurse_log' },
    { id: 'nurse_awake', on: 'check', at: [[31, 5], [32, 5], [33, 5]], if: 's2_간호사_깸', script: 'ch1_s2_nurse_awake' },
    { id: 'p512', area: [27, 7, 28, 9], if: '적:nm512 == 0 && !s2_탈출', script: 'ch1_s2_512' },
    { id: 'p512_pass', area: [19, 7, 20, 9], if: '적:nm512 == 0 && !s2_탈출', script: 'ch1_s2_512_pass' },
    { id: 'room507', at: [11, 10], if: '!s2_리본', script: 'ch1_s2_507' },
    { id: 'drawing', on: 'check', at: [13, 12], script: 'ch1_s2_drawing' },
    { id: 'ribbon', on: 'check', at: [[12, 12], [12, 13]], if: '!s2_리본', script: 'ch1_s2_dream' },
    { id: 'maiko_after', on: 'check', at: [[12, 12], [12, 13]], if: 's2_리본', script: 'ch1_s2_maiko_after' },
    { id: 'escape_nurse', area: [30, 7, 35, 9], if: 's2_탈출', script: 'ch1_s2_escape_nurse' },
    { id: 'door5', on: 'check', at: [39, 8], script: 'ch1_s2_from_5f' },
  ],
  checkpoints: [
    { id: 'f5_entry', area: [36, 7, 38, 9], if: '!s2_탈출', label: '5층 복도 입구' },
  ],
};

// ───────────── 2-7 새벽 4시, 병원에서 두 블록 떨어진 편의점 앞 (컷신 전용) ─────────────
DATA.maps.stage2_store = {
  name: '편의점 앞',
  w: 18, h: 10,
  snow: 0,
  dark: 0.5,
  tiles: [
    'KKKKKKKKKKKKKKKKKK', // 0
    'KKKKKKKKKKKKKKKKKK', // 1
    'KKKKKKKKKKKKKKKKKK', // 2
    'KKKKKKKKKKKKKKKKKK', // 3
    'pppppppppppppppppp', // 4
    'pppppppppppppppppp', // 5
    'cccccccccccccccccc', // 6
    'rrrrrrrrrrrrrrrrrr', // 7
    'rrrrrrrrrrrrrrrrrr', // 8
    'pppppppppppppppppp', // 9
  ],
  start: { at: [6, 5], dir: 'right' },
  decor: [
    { id: 'store', type: 'store', at: [3, 3], w: 6, text: '24H  편의점' },
    { id: 'car', type: 'car', at: [9, 6] },
    { id: 'lamp', type: 'lamp_post', at: [14, 5] },
  ],
  lights: [
    { id: 'store_glow', at: [6, 4], r: 4, color: '#e8f4ff', alpha: 0.5 },
    { id: 'lamp', at: [14, 5], r: 2.6, color: '#ffd59a', alpha: 0.45 },
  ],
  actors: [
    { id: 'ijichi', sprite: 'npc_b:4', at: [10, 5], dir: 'left' },
  ],
  enemies: [],
  events: [],
};
