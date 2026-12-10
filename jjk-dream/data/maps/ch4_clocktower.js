/* ─────────────────────────────────────────
   4장 메인 ② · 시계탑 안 (거대한 태엽 장치)
   · VX 타일: 석벽 + 괘종시계(vxB) 를 태엽 대신 늘어놓음
   · 가운데 위 = 태엽(조사) / 아래 가운데 = 운동장으로
   ───────────────────────────────────────── */
DATA.maps.ch4_clocktower = {
  name: "시계탑 · 태엽 장치",
  tileset: "vx_stone",
  tint: [
    { if: "완료:ch4_m2", color: "#1a0612", alpha: 0.34, mode: "multiply" },
    { color: "#ffcc80", alpha: 0.12, mode: "screen" },
  ],
  ground: [
    "TTTTTTTTTTTTT",
    "WKWKWWWWWKWKW",
    "Tk.k.....k.kT",
    "T...pppppp..T",
    "T...pppppp..T",
    "T...........T",
    "T.h.......h.T",
    "T...........T",
    "TTTTTT.TTTTTT",
  ],
  legend: {
    "k": { name: "태엽 아래", tile: [".", "vxB:8,5"], solid: true },
    "K": { name: "태엽 위(벽)", tile: ["W", "vxB:8,4"], solid: true },
    "h": { name: "톱니 항아리", tile: [".", "vxB:8,9"], solid: true },
  },
  props: [],
  portals: [
    { at: [6, 8], to: "ch4_grounds", pos: [21, 8], dir: "down" },
  ],
  events: [
    // 태엽 (메인 ② 단서 · 보스)
    { id: "gears", at: [6, 1], w: 2, mark: "sign", pages: [ { run: "ch4_tower_gears" } ] },
    // 문자판 위의 칸야
    { id: "kanya", name: "칸야", sprite: "kanya", at: [6, 2], dir: "down", show: "칸야_시계탑" },
  ],
  start: [6, 7],
};
