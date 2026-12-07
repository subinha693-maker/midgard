/* ─────────────────────────────────────────
   소품 카탈로그 (여러 칸짜리 가구·창문 등)
   · src  : data/tilesets.js 의 시트 이름
   · rect : 시트 안의 픽셀 영역 [x, y, 너비, 높이]
   · foot : 바닥에서 차지하는 칸 [가로, 세로] — 그림은 이 칸의 아래쪽에 맞춰 그려짐
   · flat : true 면 바닥 깔개 (밟고 지나감, 캐릭터 아래에 그림)
   · wall : true 면 벽에 거는 물건 (창문·문틀)
   · 맵 파일의 props 에서 { prop: "이름", at: [x, y] } 로 놓는다 (at = 차지하는 칸의 왼쪽 위)
   ───────────────────────────────────────── */
DATA.props = {
  bed_teal:      { src: "mi", rect: [276, 48, 123, 96],  foot: [2, 2] },
  bed_white:     { src: "mi", rect: [276, 144, 123, 96], foot: [2, 2] },
  bed_single:    { src: "mi", rect: [432, 51, 48, 93],   foot: [1, 2] },
  table_dark:    { src: "mi", rect: [39, 483, 114, 111], foot: [2, 2] },
  table_light:   { src: "mi", rect: [279, 483, 114, 111], foot: [2, 2] },
  coffee_table:  { src: "mi", rect: [351, 648, 114, 63], foot: [2, 1] },
  stool:         { src: "mi", rect: [291, 627, 42, 42],  foot: [1, 1] },
  bookshelf:     { src: "mi", rect: [240, 672, 96, 96],  foot: [2, 1] },
  bookshelf2:    { src: "mi", rect: [240, 768, 96, 96],  foot: [2, 1] },
  rug_red:       { src: "mi", rect: [342, 732, 180, 120], foot: [4, 3], flat: true },
  rug_blue_v:    { src: "mi", rect: [636, 534, 120, 180], foot: [3, 4], flat: true },
  rug_small:     { src: "mi", rect: [636, 1098, 72, 54], foot: [2, 1], flat: true },
  sofa:          { src: "mi", rect: [384, 864, 144, 78], foot: [3, 1] },
  rack:          { src: "mi", rect: [306, 891, 63, 93],  foot: [1, 1] },
  heater:        { src: "mi", rect: [390, 990, 84, 39],  foot: [2, 1] },
  chair_front:   { src: "mi", rect: [96, 1023, 48, 78],  foot: [1, 1] },
  chair_back:    { src: "mi", rect: [192, 1023, 48, 78], foot: [1, 1] },
  vase:          { src: "mi", rect: [243, 1038, 42, 66], foot: [1, 1] },
  tv:            { src: "mi", rect: [144, 414, 48, 66],  foot: [1, 1] },
  double_door:   { src: "mi", rect: [528, 1161, 96, 84], foot: [2, 1], wall: true },
  window_curtain:{ src: "mi", rect: [210, 1173, 100, 75], foot: [2, 1], wall: true },
  window:        { src: "mi", rect: [345, 1173, 75, 60], foot: [2, 1], wall: true },
  window_small:  { src: "mi", rect: [156, 651, 75, 45],  foot: [2, 1], wall: true },
  door:          { src: "mi", rect: [339, 417, 42, 63],  foot: [1, 1], wall: true },
  counter:       { src: "mi", rect: [48, 759, 189, 84],  foot: [4, 1] },
  shutter:       { src: "mi", rect: [39, 1269, 114, 75], foot: [2, 1], wall: true },

  // ── VX 현대 시트 (32px 원본 → 1.5배) ──
  tree_big:      { src: "vxStreet", rect: [96, 0, 64, 64],   foot: [2, 1] },
  vending_blue:  { src: "vxStreet", rect: [320, 0, 32, 64],  foot: [1, 1] },
  vending_black: { src: "vxStreet", rect: [352, 0, 32, 64],  foot: [1, 1] },
  bench_v:       { src: "vxStreet", rect: [192, 416, 32, 64], foot: [1, 1] },
  bench_h:       { src: "vxStreet", rect: [192, 480, 64, 32], foot: [2, 1] },
  trash_can:     { src: "vxStreet", rect: [96, 480, 32, 32], foot: [1, 1] },
  manhole:       { src: "vxStreet", rect: [64, 480, 32, 32], foot: [1, 1], flat: true },
  statue:        { src: "vxStreet", rect: [64, 416, 32, 64], foot: [1, 1] },
  gate_pillar:   { src: "vxStreet", rect: [0, 224, 32, 64],  foot: [1, 1] },
  notice_board:  { src: "vxStreet", rect: [320, 64, 64, 64], foot: [2, 1], wall: true },
  whiteboard:    { src: "vxStreet", rect: [320, 352, 64, 64], foot: [2, 1] },
  fence_wood:    { src: "vxStreet", rect: [96, 288, 160, 64], foot: [5, 1] },
  desk_long:     { src: "vxOffice", rect: [64, 320, 64, 32], foot: [2, 1] },
  sofa_brown:    { src: "vxOffice", rect: [0, 320, 64, 32],  foot: [2, 1] },
  rug_round:     { src: "vxOffice", rect: [256, 256, 96, 96], foot: [2, 2], flat: true },
  mirror:        { src: "vxOffice", rect: [448, 0, 32, 64],  foot: [1, 1] },
  water_cooler:  { src: "vxOffice", rect: [480, 256, 32, 64], foot: [1, 1] },
};
