/* ─────────────────────────────────────────
   도쿄 고전 · 기숙사 (내 방) — 저장·회복·하루 넘기기
   아래쪽 문(가운데 빈칸)으로 나가면 운동장
   ───────────────────────────────────────── */
DATA.maps.kogen_dorm = {
  name: "도쿄 고전 · 기숙사",
  tileset: "dorm",
  base: true,
  ground: [
    "#AAAAAAAAAAA#",
    "#aaaaaaaaaaa#",
    "#...........#",
    "#...........#",
    "#...........#",
    "#...........#",
    "#...........#",
    "#...........#",
    "######.######",
  ],
  props: [
    { prop: "bed_single",     at: [1, 2] },
    { prop: "window_curtain", at: [2, 1] },
    { prop: "window_curtain", at: [7, 1] },
    { prop: "bookshelf",      at: [9, 2] },
    { prop: "table_light",    at: [8, 5] },
    { prop: "chair_back",     at: [7, 6] },
    { prop: "rug_small",      at: [3, 6] },
    { prop: "tv",             at: [5, 2] },
    { prop: "vase",           at: [11, 7] },
    { prop: "mirror",         at: [11, 2] },
  ],
  portals: [
    { at: [6, 8], to: "kogen_grounds", pos: [3, 8], dir: "down" },
  ],
  events: [
    // 침대: 쉬기(회복 + 다음 날) · 저장
    { id: "bed", at: [1, 2], h: 2, pages: [ { run: "kogen_bed" } ] },
    // 거울 (균열을 3개 이상 알아채면 다른 얼굴이 스친다)
    { id: "mirror", at: [11, 2], pages: [ { run: "kogen_mirror" } ] },
    // 달력
    { id: "calendar", at: [4, 1], pages: [ { run: "kogen_calendar" } ] },
    // 메구미 (이 꿈의 주인). 임무 전날 밤엔 방에 와 있다
    { id: "megumi", name: "메구미", sprite: "megumi", at: [10, 5], dir: "left",
      show: "거점개방 && !공백기 && !임무중",
      pages: [ { run: "kogen_megumi" } ] },
  ],
};
