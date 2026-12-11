// 임시 초안입니다. 마음대로 고치세요.
// 1장 스테이지 1 「밤의 골목」 맵 (40×30칸, 밤, 눈)
//  tiles: 글자 = data/tiles.js 의 legend / shadow: "#" 그림자 칸, "f" 형광등이 꺼지면 그림자가 되는 칸
//  [옥상] x1~12, y1~7 → 비상계단 x11 → [골목 A] y11~14 → [뒷문 통로] x29~30 → [창고] x24~37, y23~27
//  골목 입구 대로변(1-7)은 왼쪽 아래 y23~29
DATA.maps.stage1_alley = {
  name: '신주쿠 외곽 뒷골목',
  w: 40, h: 30,
  snow: 2,
  tiles: [
    'HHHHHHHHHHHHHHTTTTTTTTTTTTTTTTTTTTTTTTTT', // 0
    'HRRRRRRRRRRRRHTTTTTTTTTTTTTTTTTTTTTTTTTT', // 1
    'HRqqRRRRRRRRRHTTTTTTTTTTTTTTTTTTTTTTTTTT', // 2
    'HRqqRRRRRRRRRHTTTTTTTTTTTTTTTTTTTTTTTTTT', // 3
    'HRRRRRRRRRRRRHTTTTTTTTTTTTTTTTTTTTTTTTTT', // 4
    'HRRRRRRRRRRRRHTTTTTTTTTTTTTTTTTTTTTTTTTT', // 5
    'HRRRRRRRRRRRRHTTTTTTTTTTTTTTTTTTTTTTTTTT', // 6
    'HRRRRRRRRRRRRHTTTTTTTTTTTTTTTTTTTTTTTTTT', // 7
    'HHHHHHHHHHH=HHTTTTTTTTTTTTTTTTTTTTTTTTTT', // 8
    'WWWWWWWWWWW=WWKKKKKKKKKKKKKKKKKKTTTTTTTT', // 9
    'WWWWWWWWWWW=WWKKKKKKKKKKKKKKKKKKTTTTTTTT', // 10
    'WaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaTTTTTTTTT', // 11
    'WaaaaaaaabbaaaaaaaaaaabbaaaaaaaTTTTTTTTT', // 12
    'WaaaaaaaaaaaaaaaabaaaaaaaaaaaabTTTTTTTTT', // 13
    'WaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaTTTTTTTTT', // 14
    'TTaaTTTTTTTTTTTTTTTTTTUUUUUUUaaTTTTTTTTT', // 15
    'TTaaTTTTTTTTTTTTTTTTTTUUUUUUUaaTTTTTTTTT', // 16
    'TTaaTTTTTTTTTTTTTTTTTTUUUUUUUaaTTTTTTTTT', // 17
    'TTaaTTTTTTTTTTTTTTTTTTUUUUUUUaaTTTTTTTTT', // 18
    'TTaaTTTTTTTTTTTTTTTTTTUUUUUUUaaKKKKKKKKT', // 19
    'TTaaTTTTTTTTTTTTTTTTTTWWWWWWWaaKKKKKKKKT', // 20
    'WWaaKKKKKKKKKKKKKKKKKKWWWWWWWaaKKKKKKKKT', // 21
    'WWaaKKKKKKKKKKKKKKKKKKKGGGGGGSSGGGGGGGGT', // 22
    'aaaaaaaaaaaaaaaaaaaaaaaGwwwwwwwwwwwwwwGT', // 23
    'aaaaaaaaaaaaaaaaaaaaaaaGwwwwwwwwwwwwwwGT', // 24
    'pppppppppppppppppppppppGwwwwwwwwwwwwwwGT', // 25
    'rrrrrrrrzzzrrrrrrrrrrrrGwwwwwwwwwwwwwwGT', // 26
    'rrrrrrrrzzzrrrrrrrrrrrrGwwwwwwwwwwwwwwGT', // 27
    'rrrrrrrrzzzrrrrrrrrrrrrGGGGGGGGGGGGGGGGT', // 28
    'pppppppppppppppppppppppTTTTTTTTTTTTTTTTT', // 29
  ],
  shadow: [
    '........................................', // 0
    '.#......................................', // 1
    '.#..#...................................', // 2
    '.#..#...................................', // 3
    '.####...................................', // 4
    '........................................', // 5
    '........................................', // 6
    '........................................', // 7
    '........................................', // 8
    '...........#............................', // 9
    '...........#............................', // 10
    '.#####.............#.#..................', // 11
    '.#####.............#....................', // 12
    '.##.........###.........##.##...........', // 13
    '.##....##...###.........##.###..........', // 14
    '.............................#..........', // 15
    '.............................#..........', // 16
    '.............................#..........', // 17
    '.............................#..........', // 18
    '.............................#..........', // 19
    '.............................#..........', // 20
    '........................................', // 21
    '........................................', // 22
    '........................#####..######...', // 23
    '................................fffff...', // 24
    '................................fffff...', // 25
    '................................fffff...', // 26
    '........................###.....fffff...', // 27
    '........................................', // 28
    '........................................', // 29
  ],

  // 처음 자리 (옥상, 물탱크 옆)
  start: { at: [4, 3], dir: 'down' },

  // 소품: at = 그림 왼쪽 위 칸
  props: [
    { p: 'ac_unit', at: [6, 1] }, { p: 'ac_unit', at: [7, 1] },
    { p: 'gas', at: [12, 1] },
    { p: 'vending', at: [20, 9] },
    { p: 'neon', at: [26, 8] },
    { p: 'flyer', at: [14, 10] },
    { p: 'shutter_shop', at: [16, 8] },
    { p: 'sign_blue', at: [3, 9] },
    { p: 'trash', at: [3, 11] }, { p: 'trash', at: [4, 11] },
    { p: 'crate', at: [13, 14] },
    { p: 'trash', at: [24, 14] },
    { p: 'crate', at: [28, 14] },
    { p: 'postbox', at: [1, 14] },
    { p: 'door_back', at: [28, 20] },
    { p: 'crate', at: [29, 18] },
    { p: 'pallet', at: [26, 23] },
    { p: 'pallet', at: [31, 23] },
    { p: 'pallet', at: [24, 26] },
    { p: 'chair', at: [34, 26] },
  ],

  // 도형으로 그리는 장식
  decor: [
    { id: 'tank', type: 'tank', at: [2, 2] },
    { id: 'billboard', type: 'billboard', at: [16, 2], w: 7, h: 3, states: {
      news: { bg: '#0a2a55', color: '#d8ecff', text: '심야 뉴스 — …도내 각지에서 잠든 채 깨어나지 않는 환자가 잇따르고 있으며… 원인은 아직…' },
      ad: { bg: '#5a2a10', color: '#ffe8c8', text: '따뜻한 침구 대세일 ✦ 오늘 밤은 푹 주무세요.' },
    } },
    { id: 'chalk', type: 'chalk', at: [36, 26], r: 20 },
    { id: 'notebook', type: 'item', at: [27, 26] },
    { id: 'car', type: 'car', at: [4, 26], hidden: true },
  ],

  // 불빛 (밝은 칸). flicker: "fluor" 형광등(config.flickerSec), true 가로등 지직거림
  lights: [
    { id: 'vending', at: [20, 11], r: 2.2, color: '#9fd8ff', alpha: 0.55 },
    { id: 'neon', at: [27, 11], r: 2.6, color: '#ff6a8a', alpha: 0.45 },
    { id: 'alley_lamp', at: [6, 12], r: 2.4, color: '#ffd59a', alpha: 0.5 },
    { id: 'lane_lamp', at: [3, 22], r: 2.4, color: '#ffd59a', alpha: 0.45 },
    { id: 'road_lamp1', at: [12, 25], r: 3, color: '#ffd59a', alpha: 0.45 },
    { id: 'road_lamp2', at: [20, 25], r: 3, color: '#ffd59a', alpha: 0.45 },
    { id: 'fluor', at: [34, 25], r: 3.2, color: '#e8f0ff', alpha: 0.55, flicker: 'fluor' },
    { id: 'billboard_glow', at: [19, 4], r: 3, color: '#9fd8ff', alpha: 0.25 },
  ],

  // 대사에 나오는 인물 (적이 아닌 사람·물건). block: 레케가 못 지나감
  actors: [
    { id: 'salaryman', sprite: 'npc_b:0', at: [34, 26], dir: 'down', pose: 'kneel', block: true },
    { id: 'mud', sprite: 'img:mud_small', at: [36, 26], block: true },
    { id: 'ijichi', sprite: 'npc_b:4', at: [6, 25], dir: 'left', hidden: true },
    { id: 'medic', sprite: 'npc_b:3', at: [9, 25], dir: 'up', hidden: true },
  ],

  // 적. pattern — turn { angles 또는 dirs, every } / look { every, dur } / patrol { route, pause } / stand
  //  조건이 있는 패턴은 배열 [{ if, type… }, { type… }] (맞는 첫 것)
  enemies: [
    // 골목 A 벽의 눈알 주령 3마리
    { id: 'eye1', enemy: 'eye_curse', at: [8, 10], dir: 'down', pattern: { type: 'turn', angles: [65, 115], every: 2.4 } },
    { id: 'eye2', enemy: 'eye_curse', at: [16, 15], dir: 'up', pattern: { type: 'turn', angles: [245, 295], every: 2.8 } },
    { id: 'eye3', enemy: 'eye_curse', at: [23, 10], dir: 'down', pattern: { type: 'turn', angles: [115, 65], every: 2.1 } },
    // 뒷문 통로의 하수인 (통화가 끝나면 순찰)
    { id: 'henchman', enemy: 'henchman', at: [30, 17], dir: 'down',
      pattern: [{ if: '하수인_순찰', type: 'patrol', route: [[30, 19], [30, 15]], pause: 1.4 }, { type: 'stand', dir: 'down' }],
      onDetect: 'ch1_s1_backdoor_fail', onTakedown: 'ch1_s1_backdoor_ko' },
    // 창고: 표적 하가 (4초마다 1초 동안 360도) + 벽의 눈알 주령 2마리 (들키면 하가가 도망)
    { id: 'haga', enemy: 'haga', at: [34, 25], dir: 'down', pattern: { type: 'look', every: 4, dur: 1, dir: 'down' }, onKill: 'ch1_s1_yuanki' },
    { id: 'eye_w1', enemy: 'eye_curse', at: [23, 25], dir: 'right', alertsTarget: true, pattern: { type: 'turn', angles: [-25, 25], every: 2.6 } },
    { id: 'eye_w2', enemy: 'eye_curse', at: [38, 24], dir: 'left', alertsTarget: true, pattern: { type: 'turn', angles: [155, 205], every: 2.3 } },
  ],

  // 이벤트. on: "touch" 밟으면(기본, 한 번) / "check" 앞을 보고 확인 키 (여러 번)
  //  at: [x, y] 또는 [[x, y], …] / area: [x1, y1, x2, y2] / if: 조건
  events: [
    { id: 'tut_shadow', area: [10, 6, 12, 7], script: 'ch1_s1_roof_stairs' },
    { id: 'tank', on: 'check', area: [2, 2, 3, 3], script: 'ch1_s1_roof_tank' },
    { id: 'billboard', on: 'check', area: [13, 1, 13, 7], script: 'ch1_s1_roof_billboard' },
    { id: 'corner', at: [11, 10], script: 'ch1_s1_eyes' },
    { id: 'vending', on: 'check', at: [20, 10], script: 'ch1_s1_eyes_vending' },
    { id: 'flyer', on: 'check', at: [14, 10], script: 'ch1_s1_eyes_flyer' },
    { id: 'eye_look', on: 'check', at: [[8, 10], [16, 15], [23, 10]], script: 'ch1_s1_eyes_look' },
    { id: 'backdoor', area: [24, 11, 28, 14], script: 'ch1_s1_backdoor' },
    { id: 'warehouse', area: [29, 23, 30, 23], script: 'ch1_s1_warehouse' },
    { id: 'notebook', on: 'check', at: [27, 26], once: true, if: '!단서:haga_note', script: 'ch1_s1_warehouse_note' },
  ],

  // 체크포인트 칸 (밟으면 자동 저장. 실패하면 여기서 다시)
  checkpoints: [
    { id: 'alley_a', at: [11, 10], label: '골목 A 입구' },
    { id: 'warehouse_front', area: [29, 21, 30, 21], label: '창고 앞' },
  ],
};
