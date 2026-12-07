/* ─────────────────────────────────────────
   도쿄 고전 · 1학년 교실 — 임무 게시판
   ───────────────────────────────────────── */
DATA.maps.kogen_classroom = {
  name: "도쿄 고전 · 1학년 교실",
  tileset: "dorm",
  base: true,
  ground: [
    "#BBBBBBBBBBBBB#",
    "#bbbbbbbbbbbbb#",
    "#.............#",
    "#.............#",
    "#.............#",
    "#.............#",
    "#.............#",
    "#.............#",
    "#.............#",
    "#######.#######",
  ],
  props: [
    { prop: "window",       at: [1, 1] },
    { prop: "window",       at: [4, 1] },
    { prop: "notice_board", at: [10, 1] },
    { prop: "whiteboard",   at: [6, 2] },
    { prop: "desk_long",    at: [2, 4] },
    { prop: "desk_long",    at: [6, 4] },
    { prop: "desk_long",    at: [10, 4] },
    { prop: "desk_long",    at: [2, 6] },
    { prop: "desk_long",    at: [6, 6] },
    { prop: "desk_long",    at: [10, 6] },
    { prop: "chair_back",   at: [3, 5] },
    { prop: "chair_back",   at: [7, 5] },
    { prop: "chair_back",   at: [11, 5] },
    { prop: "chair_back",   at: [3, 7] },
    { prop: "chair_back",   at: [11, 7] },
  ],
  portals: [
    { at: [7, 9], to: "kogen_grounds", pos: [12, 7], dir: "down" },
  ],
  events: [
    // 임무 게시판
    { id: "board", at: [10, 1], w: 2, mark: "sign", pages: [ { run: "kogen_board" } ] },
    // 칠판 (1회차 균열: 날짜가 하루씩 틀려 있다)
    { id: "whiteboard", at: [6, 2], w: 2, pages: [ { run: "kogen_whiteboard" } ] },
    // 쿠기사키 (노바라)
    { id: "kugisaki", name: "쿠기사키", sprite: "kugisaki", at: [7, 7], dir: "up",
      show: "!파티:kugisaki",
      pages: [ { run: "kogen_kugisaki" } ] },
    // 1장 합류 장면용: 이타도리·메구미 (거점 개방 전)
    { id: "itadori_join", name: "이타도리", sprite: "itadori", at: [5, 7], dir: "up", show: "!거점개방" },
    { id: "megumi_join", name: "메구미", sprite: "megumi", at: [9, 7], dir: "up", show: "!거점개방" },
    // 고죠 선생님: 교탁 옆
    { id: "gojo", name: "고죠", sprite: "gojo", at: [9, 2], dir: "down",
      pages: [ { run: "kogen_gojo" } ] },
  ],
};
