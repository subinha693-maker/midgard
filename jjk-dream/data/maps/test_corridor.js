/* ─────────────────────────────────────────
   테스트 맵 2 : 기숙사 복도 (화면보다 넓어서 카메라가 따라감)
   형식 설명은 test_room.js 맨 위 참고
   ───────────────────────────────────────── */
DATA.maps.test_corridor = {
  name: "기숙사 · 복도",
  tileset: "dorm",
  ground: [
    "#BBBBBBBBBBBBBBBBBBBBBBBB#",
    "#bbbbbbbbbbbbbbbbbbbbbbbb#",
    "#,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,,,,,,,,,,,,#",
    "##########################",
  ],
  props: [
    { prop: "door",        at: [3, 1] },
    { prop: "door",        at: [19, 1] },
    { prop: "window",      at: [6, 1] },
    { prop: "window",      at: [16, 1] },
    { prop: "window",      at: [21, 1] },
    { prop: "rack",        at: [1, 2] },
    { prop: "sofa",        at: [17, 6] },
    { prop: "vase",        at: [24, 2] },
    { prop: "rug_red",     at: [9, 3] },
  ],
  portals: [
    { at: [3, 1], to: "test_room", pos: [6, 2], dir: "down" },
    { at: [19, 1], to: "test_vx_hall", pos: [7, 9], dir: "up" },
  ],
  events: [
    { id: "itadori", name: "이타도리", sprite: "itadori", at: [8, 4], dir: "down",
      show: "!파티:itadori",
      pages: [
        { if: "테스트_이타도리_합류", run: "test_itadori_after" },
        { run: "test_itadori" },
      ] },

    { id: "gojo", name: "고죠", sprite: "gojo", at: [15, 3], dir: "left",
      pages: [
        { if: "파티:itadori && !테스트_고죠_전투", run: "test_gojo_battle" },
        { run: "test_gojo" },
      ] },

    { id: "kugisaki", name: "쿠기사키", sprite: "kugisaki", at: [22, 5], dir: "left",
      pages: [ { run: "test_kugisaki" } ] },

    // 게시판 (벽, 보이지 않는 조사 지점 2칸)
    { id: "board", at: [12, 1], w: 2,
      pages: [ { run: "test_board" } ] },

    // 복도 끝 발판 (밟으면 실행)
    { id: "trap", trigger: "touch", at: [20, 4],
      pages: [ { if: "!테스트_발판_밟음", run: "test_trap" } ] },
  ],
};
