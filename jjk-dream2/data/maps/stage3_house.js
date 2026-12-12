// 임시 초안입니다. 마음대로 고치세요.
// 1장 스테이지 3 「악몽이 새는 집」 맵 3개: 마당(장막 앞 골목 포함) / 집 안의 방들 / 안방
//  + 1장 엔딩의 고전 의무실
//  새 맵 데이터 (docs/script_guide.md 「맵 데이터」):
//    rooms: { 방ID: { area: [x1,y1,x2,y2], entry: [x,y], dir, name, onFirst } } 한 맵 안의 방 (카메라가 방 안만 비춤)
//    doors: [{ id, at, hint }] 확인 키로 여는 문 / doorGraph: { 문ID: 방ID | [1번째, 2번째, …] | { map, at, dir, script } }
//    doorHintIf: 이 조건이면 hint 문이 옅게 빛남 (config.doorHint) / breath: 노인의 숨소리를 쓰는 맵

// ───────────── 마당 (28×22) ─────────────
//  [집] x5~22, y0~5 (현관 미닫이 (13,5), 문패 (15,5)) / [툇마루] y6 / [연못] x3~7, y9~11 / [빨래 건조대] x18~21, y10
//  [대문] x13~15, y18 / [장막] y19 / [골목] y20~21 (3-0, 3-6)
DATA.maps.stage3_yard = {
  name: '오다기리 집 마당',
  w: 28, h: 22,
  snow: 0,
  dark: 0.6, darkColor: '#140828',
  tiles: [
    'NNNNNhhhhhhhhhhhhhhhhhhNNNNN', // 0
    'NNNNNhhhhhhhhhhhhhhhhhhNNNNN', // 1
    'NNNNNhhhhhhhhhhhhhhhhhhNNNNN', // 2
    'NNNNNhhhhhhhhhhhhhhhhhhNNNNN', // 3
    'NNNNNVVVVVVVVVVVVVVVVVVNNNNN', // 4
    'NyyyyVVVVVVVVfVVVVVVVVVyyyyN', // 5
    'NyyyyvvvvvvvvvvvvvvvvvvyyyyN', // 6
    'NyyyyyyyyyyyyyYyyyyyyyyyyyyN', // 7
    'NyyyyyyyyyyyyyYyyyyyyyyyyyyN', // 8
    'NyyiiiiiyyyyyyYyyyyyyyyyyyyN', // 9
    'NyyiiiiiyyyyyyYyyy&&&&yyyyyN', // 10
    'NyyiiiiiyyyyyyYyyyyyyyyyyyyN', // 11
    'NyyyyyyyyyyyyyYyyyyyyyyyyyyN', // 12
    'NyyyyyyyyyyyyyYyyyyyyyyyyyyN', // 13
    'NyyyyyyyyyyyyyYyyyyyyyyyyyyN', // 14
    'NyyyyyyyyyyyyyYyyyyyyyyyyyyN', // 15
    'NyyyyyyyyyyyyyYyyyyyyyyyyyyN', // 16
    'NyyyyyyyyyyyyyYyyyyyyyyyyyyN', // 17
    'NNNNNNNNNNNNguuugNNNNNNNNNNN', // 18
    '%%%%%%%%%%%%%~~~%%%%%%%%%%%%', // 19
    'aaaaaaaaaaaaaaaaaaaaaaaaaaaa', // 20
    'pppppppppppppppppppppppppppp', // 21
  ],
  shadow: [
    '............................', // 0
    '............................', // 1
    '............................', // 2
    '............................', // 3
    '............................', // 4
    '............................', // 5
    '.....######.......#####.....', // 6
    '.#........................#.', // 7
    '..#######...................', // 8
    '..................####......', // 9
    '............................', // 10
    '..................####......', // 11
    '..#######...................', // 12
    '.#........................#.', // 13
    '.#........................#.', // 14
    '.#........................#.', // 15
    '.#........................#.', // 16
    '.##......................##.', // 17
    '............................', // 18
    '............................', // 19
    '............................', // 20
    '............................', // 21
  ],
  start: { at: [14, 17], dir: 'up' },
  decor: [
    { id: 'plate', type: 'plate', at: [15, 5], w: 1, text: '小田切', bg: '#c8b48a' },
    { id: 'bonsai1', type: 'bonsai', at: [9, 14] }, { id: 'bonsai2', type: 'bonsai', at: [10, 14] },
    { id: 'bonsai3', type: 'bonsai', at: [21, 15] },
    { id: 'lamp', type: 'lamp_post', at: [7, 20] },
    { id: 'car', type: 'car', at: [20, 19], hidden: true },
  ],
  lights: [
    { id: 'door_lamp', at: [13, 6], r: 2.4, color: '#ffb070', alpha: 0.45 },
    { id: 'sky', at: [14, 10], r: 6, color: '#c8a0ff', alpha: 0.18 },
    { id: 'street', at: [7, 20], r: 3, color: '#ffd59a', alpha: 0.5 },
  ],
  dream: [[1, 7, 26, 17]],
  dreamMode: 'blink', dreamBlink: 8,
  actors: [
    { id: 'fumi', sprite: 'npc_b:1', at: [16, 20], dir: 'up', block: true },
    { id: 'medic1', sprite: 'npc_b:3', at: [11, 20], dir: 'right', block: true },
    { id: 'medic2', sprite: 'npc_b:0', at: [18, 20], dir: 'left', block: true },
    { id: 'ijichi', sprite: 'npc_b:4', at: [19, 21], dir: 'left', hidden: true },
  ],
  // 마당 주령 5마리 — 전부 linkGroup "yard" (한 마리가 의심하면 다 같이 그 칸을 봄)
  enemies: [
    { id: 'y_sol1', enemy: 'nightmare_yard', at: [5, 13], dir: 'right', pattern: { type: 'patrol', route: [[3, 13], [10, 13]], pause: 1.8 } },
    { id: 'y_sol2', enemy: 'nightmare_yard', at: [21, 8], dir: 'left', pattern: { type: 'patrol', route: [[18, 8], [25, 8]], pause: 1.6 } },
    { id: 'y_dog', enemy: 'nightmare_dog', at: [17, 13], dir: 'down', pattern: { type: 'turn', dirs: ['left', 'down', 'right', 'down'], every: 2.2 } },
    { id: 'y_child1', enemy: 'nightmare_child', at: [10, 8], dir: 'down', pattern: { type: 'turn', angles: [50, 130], every: 2.6 } },
    { id: 'y_child2', enemy: 'nightmare_child', at: [23, 14], dir: 'left', pattern: { type: 'patrol', route: [[20, 16], [25, 12]], pause: 2 } },
  ],
  events: [
    { id: 'laundry', on: 'check', at: [[18, 10], [19, 10], [20, 10], [21, 10]], script: 'ch1_s3_laundry' },
    { id: 'plate', on: 'check', at: [15, 5], script: 'ch1_s3_plate' },
    { id: 'house_door', on: 'check', at: [13, 5], if: '!s3_처단', script: 'ch1_s3_enter_house' },
    { id: 'gate_out', area: [13, 19, 15, 19], once: false, if: '!s3_처단', script: 'ch1_s3_gate' },
  ],
  checkpoints: [
    { id: 'yard', area: [13, 16, 15, 17], label: '마당' },
  ],
};

// ───────────── 집 안의 방들 (한 맵에 방 5개를 떨어뜨려 놓고 문으로 순간이동) ─────────────
//  학교 복도 x0~11 / 장례식장 x16~27 / 폐허 신주쿠 x32~43 / 회전목마 앞 x48~59 / 다다미방 x64~75
//  정답 길: 학교 B → 장례식장 C → 다다미방 D → 안방 앞 복도.  틀려도 어느 방에서든 정답 길로 돌아올 수 있음
//    학교 A: 1번째 → 회전목마, 2번째부터 → 장례식장 / 회전목마 A → 학교
//    장례식장 D: 1번째 → 신주쿠, 2번째부터 → 다다미방 / 신주쿠 B → 장례식장, C → 다다미방
//    다다미방 C → 학교 (처음부터 다시)
DATA.maps.stage3_house_rooms = {
  name: '바뀌는 집',
  w: 80, h: 12,
  snow: 0,
  dark: 0.55, darkColor: '#100818',
  tiles: [
    '                                                                                ', // 0
    'OOOOOOOOOOOO    NNNNNNNNNNNN    KKKKKKKKKKKK    %%%%%%%%%%%%    NNNNNNNNNNNN    ', // 1
    'FFFLFFFFLFFF    NNNfNNNNfNNN    KKKIKKKKKIKK    %%%%%L%%%%%%    NNfNNNNNeNNN    ', // 2
    'OCCCCCCCCCCO    NssssssssssN    KaaaaaaaaaaK    %tttttttttt%    NmmmmmmmmmmN    ', // 3
    'OCCCCCCCCCCO    NssssssssssN    KaaaaaaadaaK    %tttttttttt%    NmmmmmmmmmmN    ', // 4
    'OCCCCCCCCCCO    NssssssssssN    KaaabaaaaaaK    %tttt@@@ttt%    NmmmmmmmmmmN    ', // 5
    'OCCCCCCCCCCO    NssssssssssN    KaaaaaaaaabK    %tttt@@@ttt%    NmmmmmmmmmmN    ', // 6
    'OCCCCCCCCCCO    NssssssssssN    KaddabaaaaaK    %tttttttttt%    NmmmmmmmmmmN    ', // 7
    'OCCCCCCCCCCO    NssssssssssN    KaaaaaabdadK    %tttttttttt%    NmmmmmmmmmmN    ', // 8
    'OCCCCCCCCCCO    NssssssssssN    KaaaaaaaaaaK    %tttttttttt%    NmmmmmmmmmmN    ', // 9
    'OOOOOOOOOOOO    NNNNNNNNNNNN    KKKKKKKKKKKK    %%%%%%%%%%%%    NNNNNNNNNNNN    ', // 10
    '                                                                                ', // 11
  ],
  shadow: [
    '................................................................................', // 0
    '................................................................................', // 1
    '................................................................................', // 2
    '.#........#......#.........#................#....................#........#.....', // 3
    '.#..............................................................................', // 4
    '................................................................................', // 5
    '................................................................................', // 6
    '................................................................................', // 7
    '.................................#..#...........................................', // 8
    '.#........#......#.........#.....#..........#....................#........##....', // 9
    '................................................................................', // 10
    '................................................................................', // 11
  ],
  start: { at: [5, 9], dir: 'up' },
  rooms: {
    school:   { area: [0, 0, 11, 11], entry: [5, 9], dir: 'up', name: '학교 복도' },
    funeral:  { area: [16, 0, 27, 11], entry: [21, 9], dir: 'up', name: '장례식장', onFirst: 'ch1_s3_funeral' },
    shinjuku: { area: [32, 0, 43, 11], entry: [37, 9], dir: 'up', name: '폐허가 된 신주쿠', onFirst: 'ch1_s3_shinjuku' },
    carousel: { area: [48, 0, 59, 11], entry: [54, 9], dir: 'up', name: '회전목마 앞', onFirst: 'ch1_s3_carousel' },
    tatami:   { area: [64, 0, 75, 11], entry: [70, 9], dir: 'up', name: '다다미방', onFirst: 'ch1_s3_tatami' },
  },
  doors: [
    { id: 'school_A', at: [3, 2] },
    { id: 'school_B', at: [8, 2], hint: true },
    { id: 'funeral_C', at: [19, 2], hint: true },
    { id: 'funeral_D', at: [24, 2] },
    { id: 'shinjuku_B', at: [35, 2] },
    { id: 'shinjuku_C', at: [41, 2], hint: true },
    { id: 'carousel_A', at: [53, 2] },
    { id: 'tatami_C', at: [66, 2] },
    { id: 'tatami_D', at: [72, 2], hint: true },
  ],
  doorGraph: {
    school_A: ['carousel', 'funeral'],
    school_B: 'funeral',
    carousel_A: 'school',
    funeral_C: 'tatami',
    funeral_D: ['shinjuku', 'tatami'],
    shinjuku_B: 'funeral',
    shinjuku_C: 'tatami',
    tatami_C: 'school',
    tatami_D: { map: 'stage3_bedroom', at: [6, 10], dir: 'up', script: 'ch1_s3_bedroom_front' },
  },
  doorHintIf: '단서:s3_photo || 단서:s3_note || s3_길잃음',
  props: [
    { p: 'desk', at: [2, 5] }, { p: 'desk', at: [7, 5] }, { p: 'desk', at: [2, 7] }, { p: 'desk', at: [7, 7] },
    { p: 'desk', at: [68, 6] },
    { p: 'shelf', at: [73, 4] },
  ],
  decor: [
    { id: 'board', type: 'board', at: [4, 2], w: 3, text: '6월 ○일 (월)' },
    { id: 'portraits', type: 'portraits', at: [20, 2], n: 3 },
    { id: 'ribbon_c', type: 'ribbon', at: [55, 6] },
    { id: 'photo', type: 'photo', at: [68, 2] },
    { id: 'note', type: 'item', at: [69, 6] },
  ],
  lights: [
    { id: 'school', at: [5, 5], r: 4, color: '#fff0c8', alpha: 0.3 },
    { id: 'candle1', at: [18, 3], r: 1.6, color: '#ffb070', alpha: 0.4 },
    { id: 'candle2', at: [25, 3], r: 1.6, color: '#ffb070', alpha: 0.4 },
    { id: 'fire', at: [38, 6], r: 3, color: '#ff8050', alpha: 0.3, flicker: true },
    { id: 'bulbs', at: [54, 5], r: 3.6, color: '#ffd0f0', alpha: 0.35 },
    { id: 'lamp_t', at: [70, 5], r: 3, color: '#ffd59a', alpha: 0.4 },
  ],
  dream: [[1, 3, 10, 9], [17, 3, 26, 9], [65, 3, 74, 9]],
  dreamMode: 'blink', dreamBlink: 10,
  enemies: [
    // 장례식장: 조문객 그림자 둘 (linkGroup "funeral") + 향 연기 둘 (둘레가 그림자)
    { id: 'smoke1', enemy: 'funeral_smoke', at: [19, 5] },
    { id: 'smoke2', enemy: 'funeral_smoke', at: [24, 7] },
    { id: 'mourner1', enemy: 'nightmare_mourner', at: [18, 4], dir: 'down', pattern: { type: 'turn', angles: [45, 135], every: 2.6 } },
    { id: 'mourner2', enemy: 'nightmare_mourner', at: [26, 8], dir: 'left', pattern: { type: 'turn', angles: [180, 250], every: 2.2 } },
    // 신주쿠: 하늘을 가로지르는 손 그림자 (감지 구역, 닿으면 즉시 발각) + 군복 형체
    { id: 'hand', enemy: 'sky_hand', at: [34, 4], pattern: { type: 'sweep', route: [[34, 4], [42, 4], [42, 6], [34, 6]], speed: 1.3 }, onDetect: 'ch1_s3_hand' },
    { id: 'sj_sol', enemy: 'nightmare_yard', at: [41, 7], dir: 'left', linkGroup: 'shinjuku', pattern: { type: 'turn', dirs: ['left', 'down', 'up'], every: 2.4 } },
  ],
  events: [
    { id: 'board', on: 'check', at: [[4, 2], [5, 2], [6, 2]], script: 'ch1_s3_board' },
    { id: 'portraits', on: 'check', at: [[20, 2], [21, 2], [22, 2]], script: 'ch1_s3_portraits' },
    { id: 'ribbon_fly', area: [52, 7, 56, 8], if: '!s3_리본날아감', script: 'ch1_s3_ribbon_fly' },
    { id: 'carousel_look', on: 'check', area: [53, 5, 55, 6], script: 'ch1_s3_carousel_look' },
    { id: 'photo', on: 'check', at: [[68, 2], [69, 2]], script: 'ch1_s3_photo' },
    { id: 'note', on: 'check', at: [[68, 6], [69, 6], [70, 6]], script: 'ch1_s3_note' },
  ],
  checkpoints: [
    { id: 'tatami', area: [65, 3, 74, 9], label: '다다미방' },
  ],
};

// ───────────── 안방 (13×13) ─────────────
//  [안방] x1~11, y1~7 / [장지문] y8 (틈 (6,8)) / [안방 앞 복도] y9~11
//  노인 (6,5) 이불 위 (밟을 수 없음, 닿으면 비명) / 몽식귀 천장 (6,5) / 머리맡 (5,4) (6,4) = 유암귀 칸
//  breath: true — 노인의 숨소리 (잠잠함 → 뒤척임 → 비명, config.breathCycleSec)
DATA.maps.stage3_bedroom = {
  name: '안방',
  w: 13, h: 13,
  snow: 0,
  dark: 0.6, darkColor: '#0c0610',
  breath: true,
  tiles: [
    'NNNNNNNNNNNNN', // 0
    'NmmmmmmmmmmmN', // 1
    'NmmmmmmmmmmmN', // 2
    'NmmmmmmmmmmmN', // 3
    'NmmmmmmmmmmmN', // 4
    'NmmmmmmmmmmmN', // 5
    'NmmmmmmmmmmmN', // 6
    'NmmmmmmmmmmmN', // 7
    'NeeeeeneeeeeN', // 8
    'NMMMMMMMMMMMN', // 9
    'NMMMMMMMMMMMN', // 10
    'NMMMMMMMMMMMN', // 11
    'NNNNNNNNNNNNN', // 12
  ],
  shadow: [
    '.............', // 0
    '.#.........#.', // 1
    '.............', // 2
    '.............', // 3
    '.#.........#.', // 4
    '.............', // 5
    '.............', // 6
    '.#.........#.', // 7
    '.............', // 8
    '.#.........#.', // 9
    '.............', // 10
    '.#.........#.', // 11
    '.............', // 12
  ],
  start: { at: [6, 10], dir: 'up' },
  decor: [
    { id: 'futon', type: 'futon', at: [5, 5], w: 3, h: 1 },
    { id: 'pillow_ribbon', type: 'ribbon', at: [5, 5], hidden: true },
  ],
  lights: [
    { id: 'andon', at: [10, 3], r: 2.4, color: '#ffb070', alpha: 0.35 },
    { id: 'hall', at: [6, 10], r: 2, color: '#ffd59a', alpha: 0.3 },
  ],
  actors: [
    { id: 'genzai', sprite: 'npc_a:4', at: [6, 5], dir: 'left', pose: 'lie', block: true, onBump: [{ call: 'ch1_s3_old_scream' }] },
  ],
  enemies: [
    { id: 'mushokki', enemy: 'mushokki', at: [6, 5], dir: 'down', pattern: { type: 'stand', dir: 'down' }, onKill: 'ch1_s3_kill' },
    { id: 'clone1', enemy: 'mushokki_clone', at: [2, 2], dir: 'right', pattern: { type: 'turn', angles: [0, 90], every: 3 } },
    { id: 'clone2', enemy: 'mushokki_clone', at: [10, 2], dir: 'left', pattern: { type: 'turn', angles: [90, 180], every: 3.4 } },
    { id: 'clone3', enemy: 'mushokki_clone', at: [10, 7], dir: 'left', pattern: { type: 'turn', angles: [180, 270], every: 2.8 } },
  ],
  events: [
    { id: 'peek', area: [5, 9, 7, 9], if: '!s3_장지문', script: 'ch1_s3_peek' },
    { id: 'headside', area: [5, 4, 6, 4], if: 's3_장지문 && !s3_처단', script: 'ch1_s3_headside' },
    { id: 'back', on: 'check', at: [[0, 10], [12, 10]], script: 'ch1_s3_bedroom_back' },
  ],
  checkpoints: [
    { id: 'shoji', area: [5, 10, 7, 11], label: '안방 장지문 앞' },
  ],
};

// ───────────── 1장 엔딩 · 고전 의무실 (14×12, 컷신 전용) ─────────────
DATA.maps.ending_infirmary = {
  name: '고전 의무실',
  w: 14, h: 12,
  snow: 0,
  dark: 0.12, darkColor: '#1a1a22',
  footprints: false,
  tiles: [
    'OOOOOOOOOOOOOO', // 0
    'FFFFFFFFFQQFFF', // 1
    'OkkkkkkkkkkkkO', // 2
    'OkkkkkkkkkkkkO', // 3
    'OkkkkkkkkkkkkO', // 4
    'OkkkkkkkkkkkkO', // 5
    'OkkkkkkkkkkkkO', // 6
    'OOOOOOjOOOOOOO', // 7
    'FFFFFFAFFFFFFF', // 8
    'OjjjjjjjjjjjjO', // 9
    'OjjjjjjjjjjjjO', // 10
    'OOOOOOOOOOOOOO', // 11
  ],
  start: { at: [2, 10], dir: 'right' },
  props: [
    { p: 'bed_v', at: [10, 3] },
    { p: 'iv', at: [11, 2] },
    { p: 'curtain', at: [1, 2] },
    { p: 'shelf', at: [4, 2] },
    { p: 'stool', at: [9, 5] },
  ],
  lights: [
    { id: 'window', at: [10, 3], r: 4, color: '#fff8e8', alpha: 0.35 },
  ],
  actors: [
    { id: 'ieiri', sprite: 'npc_c:4', at: [7, 9], dir: 'left' },
    { id: 'megumi', sprite: 'npc_a:0', at: [10, 3], dir: 'down' },
  ],
  decor: [
    { id: 'ribbon_end', type: 'ribbon', at: [10, 4], hidden: true },
  ],
  enemies: [],
  events: [],
};
