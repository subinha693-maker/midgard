/* ─────────────────────────────────────────
   도쿄 고전 · 수련장 — 하루 한 번 수련 (작은 능력치 영구 상승)
   ───────────────────────────────────────── */
DATA.maps.kogen_dojo = {
  name: "도쿄 고전 · 수련장",
  tileset: "dorm",
  base: true,
  ground: [
    "#AAAAAAAAAAA#",
    "#aaaaaaaaaaa#",
    "#:::::::::::#",
    "#:::::::::::#",
    "#:::::::::::#",
    "#:::::::::::#",
    "#:::::::::::#",
    "#:::::::::::#",
    "#:::::::::::#",
    "######:######",
  ],
  props: [
    { prop: "window_small", at: [2, 1] },
    { prop: "window_small", at: [9, 1] },
    { prop: "rack",         at: [1, 2] },
    { prop: "rack",         at: [11, 2] },
    { prop: "rug_red",      at: [4, 4] },
    { prop: "stool",        at: [1, 7] },
    { prop: "heater",       at: [10, 8] },
  ],
  portals: [
    { at: [6, 9], to: "kogen_grounds", pos: [21, 8], dir: "down" },
  ],
  events: [
    // 마키 선배 = 수련 상대
    { id: "maki", name: "마키", sprite: "maki", at: [6, 3], dir: "down",
      pages: [ { run: "kogen_maki" } ] },
    // 혼자 하는 수련 자리
    { id: "train_spot", at: [9, 5], mark: "sign", pages: [ { run: "kogen_train" } ] },
  ],
};
