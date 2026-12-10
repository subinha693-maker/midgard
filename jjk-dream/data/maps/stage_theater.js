/* ─────────────────────────────────────────
   4장 엔딩 · 무너지는 무대와 빈 객석
   · 위: 나무 무대 / 아래: 붉은 융단 사이로 의자가 끝없이
   · 장면 전용 (나가는 문 없음)
   ───────────────────────────────────────── */
DATA.maps.stage_theater = {
  name: "빈 객석",
  tileset: "vx_stone",
  tint: { color: "#2a0008", alpha: 0.3, mode: "multiply" },
  ground: [
    "UUUUUUUUUUUUUUUU",
    "VVVVVVVVVVVVVVVV",
    ",,,,,,,,,,,,,,,,",
    ",,,,,,,,,,,,,,,,",
    "TTTTTTTTTTTTTTTT",
    "rrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrr",
  ],
  props: [
    { prop: "chair_back", at: [2, 6] }, { prop: "chair_back", at: [4, 6] }, { prop: "chair_back", at: [6, 6] },
    { prop: "chair_back", at: [9, 6] }, { prop: "chair_back", at: [11, 6] }, { prop: "chair_back", at: [13, 6] },
    { prop: "chair_back", at: [2, 8] }, { prop: "chair_back", at: [4, 8] }, { prop: "chair_back", at: [6, 8] },
    { prop: "chair_back", at: [9, 8] }, { prop: "chair_back", at: [11, 8] }, { prop: "chair_back", at: [13, 8] },
    { prop: "chair_back", at: [2, 10] }, { prop: "chair_back", at: [4, 10] }, { prop: "chair_back", at: [6, 10] },
    { prop: "chair_back", at: [9, 10] }, { prop: "chair_back", at: [11, 10] }, { prop: "chair_back", at: [13, 10] },
  ],
  portals: [],
  events: [
    // 객석 한가운데에 앉은 단 한 사람
    { id: "kanya", name: "칸야", sprite: "kanya", at: [8, 8], dir: "up", show: "!엔딩_막" },
    // 막 앞에 선 넷 (E-2)
    { id: "satsuki", name: "사츠키", sprite: "satsuki", at: [5, 3], dir: "down", show: "엔딩_막 && 엔딩_작별 < 1" },
    { id: "hiro",    name: "히로",   sprite: "hiro",    at: [6, 3], dir: "down", show: "엔딩_막 && 엔딩_작별 < 2" },
    { id: "yoru",    name: "요루",   sprite: "yoru",    at: [9, 3], dir: "down", show: "엔딩_막 && 엔딩_작별 < 3" },
    { id: "saki",    name: "사키",   sprite: "saki",    at: [10, 3], dir: "down", show: "엔딩_막 && 엔딩_작별 < 4" },
  ],
  start: [7, 3],
};
