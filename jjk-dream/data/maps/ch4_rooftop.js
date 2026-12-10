/* ─────────────────────────────────────────
   4장 · 기숙사 옥상
   · 4일째 밤 (별이 너무 많다) / 메인 ① 해 질 녘의 커튼콜
   · 테두리(T)가 난간. 아래 가운데가 계단 문
   ───────────────────────────────────────── */
DATA.maps.ch4_rooftop = {
  name: "기숙사 옥상",
  tileset: "vx_stone",
  tint: [
    { if: "옥상_장면 == 1", color: "#0a1236", alpha: 0.42, mode: "multiply" },
    { color: "#ff9a50", alpha: 0.2, mode: "screen" },
  ],
  ground: [
    "TTTTTTTTTTTTT",
    "T...........T",
    "T...........T",
    "T...........T",
    "T...........T",
    "T...........T",
    "TTTTTT.TTTTTT",
  ],
  props: [ { prop: "water_cooler", at: [10, 1] } ],
  portals: [],
  events: [
    // 난간 앞의 '또 하나의 메구미'
    { id: "donggi", name: "동기 메구미", sprite: "megumi", at: [6, 1], dir: "up", show: "옥상_장면 >= 1 && !칸야_정체공개" },
    { id: "kanya", name: "칸야", sprite: "kanya", at: [6, 1], dir: "down", show: "옥상_장면 >= 1 && 칸야_정체공개" },
    // 문가에 멈춰 선 둘 (메인 ①)
    { id: "satsuki", name: "사츠키", sprite: "satsuki", at: [5, 5], dir: "up", show: "옥상_장면 == 2" },
    { id: "hiro", name: "히로", sprite: "hiro", at: [7, 5], dir: "up", show: "옥상_장면 == 2" },
  ],
  start: [6, 5],
};
