/* ─────────────────────────────────────────
   4장 메인 ③ · 시부야역 지하 5층 (그림자 거인이 웅크린 플랫폼)
   · copyOf: 3장 mission_shibuya_b5f + 더 짙은 어둠
   ───────────────────────────────────────── */
DATA.maps.ch4_shadow_b5f = {
  copyOf: "mission_shibuya_b5f",
  name: "그림자 속 시부야 · 지하 5층",
  tint: { color: "#000004", alpha: 0.56, mode: "multiply" },
  portals: [
    { at: [0, 6], to: "ch4_shadow_station", pos: [17, 6], dir: "left" },
  ],
  events: [
    // 플랫폼 한가운데의 그림자 거인 (메구미의 얼굴, 눈이 없다)
    { id: "giant", name: "내면 주령", sprite: "megumi_shadow", at: [15, 4], dir: "left", show: "!4장_클리어" },
    { id: "last", at: [14, 5], h: 3, mark: "goal", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch4_m3\"", pages: [ { run: "ch4_m3_final" } ] },
  ],
};
