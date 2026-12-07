/* ─────────────────────────────────────────
   테스트 맵 3 : VX Ace 타일셋 시험 (석조 홀)
   · 벽(T/W)과 융단(r)은 자동 이음 타일 — 글자만 늘어놓으면 테두리가 알아서 맞춰짐
   · 가구는 legend 로 이 맵에서만 쓰는 글자를 더함 (B 시트, 바닥 위에 겹침)
   · 복도 오른쪽 문에서 들어옴
   ───────────────────────────────────────── */
DATA.maps.test_vx_hall = {
  name: "꿈속 석조 홀 (VX 타일)",
  tileset: "vx_stone",
  ground: [
    "TTTTTTTTTTTTTTT",
    "TWWnWFWWWFWnWWT",
    "TWKNWfQWQfWNWWT",
    "T.k...P.P...h.T",
    "T....rrrrr....T",
    "T.o..rrrrr..g.T",
    "T.q..rrrrr.gq.T",
    "T.P..rrrrr..P.T",
    "T~~...rrr..b..T",
    "T~~...rrr.....T",
    "TTTTTTTrTTTTTTT",
  ],
  legend: {
    // 바닥(.)이나 벽 옆면(W) 위에 B 시트 물건 겹치기.  [".", "시트:열,행"]
    // 두 칸 높이 물건은 아랫칸(막힘)과 윗칸(over = 캐릭터 위에 그림)으로 나눔
    "P": { name: "돌기둥 아래",     tile: [".", "vxB:12,10"], solid: true },
    "q": { name: "돌기둥 위",       tile: ".", over: "vxB:12,9" },
    "Q": { name: "돌기둥 위(벽)",   tile: ["W", "vxB:12,9"], solid: true },
    "k": { name: "괘종시계 아래",   tile: [".", "vxB:8,5"], solid: true },
    "K": { name: "괘종시계 위(벽)", tile: ["W", "vxB:8,4"], solid: true },
    "n": { name: "아치 창 위",      tile: ["W", "vxB:0,4"], solid: true },
    "N": { name: "아치 창 아래",    tile: ["W", "vxB:0,5"], solid: true },
    "F": { name: "깃발 위",         tile: ["W", "vxB:14,0"], solid: true },
    "f": { name: "깃발 아래",       tile: ["W", "vxB:14,1"], solid: true },
    "h": { name: "항아리",          tile: [".", "vxB:8,9"], solid: true },
    "o": { name: "둥근 탁자",       tile: [".", "vxB:0,12"], solid: true },
    "b": { name: "통",              tile: [".", "vxB:9,10"], solid: true },
  },
  props: [],
  portals: [
    { at: [7, 10], to: "test_corridor", pos: [19, 2], dir: "down" },
  ],
  events: [],
  start: [7, 9],
};
