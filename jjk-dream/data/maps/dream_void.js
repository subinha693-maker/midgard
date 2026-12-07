/* ─────────────────────────────────────────
   알 수 없는 공간 — 오프닝(ch1_opening) 전용
   · 검은 배경에 별빛 같은 점이 천천히 흐르고, 가운데에 작은 원형 바닥만 떠 있다
   · 맵 이동 포털 없음
   · space.floor 의 at(가운데 칸) · r(반지름, 칸) · flat(세로 비율) 을 바꾸면 바닥 그림 크기가 바뀜.
     걸을 수 있는 칸은 ground 의 'o'
   ───────────────────────────────────────── */
DATA.maps.dream_void = {
  name: "알 수 없는 공간",
  tileset: "vx_stone",
  legend: {
    " ": { name: "허공", color: "#000000", solid: true },
    "o": { name: "떠 있는 바닥", color: "#000000", solid: false },
  },
  ground: [
    "                 ",
    "                 ",
    "                 ",
    "                 ",
    "        o        ",
    "      ooooo      ",
    "      ooooo      ",
    "      ooooo      ",
    "        o        ",
    "                 ",
    "                 ",
    "                 ",
    "                 ",
  ],
  space: { stars: 80, floor: { at: [8, 6], r: 3, flat: 0.9, color: "#221832", edge: "#b98ad8", glow: "#5a3a8a" } },
  events: [
    // 칸야(이름표는 ???): 주인공 맞은편에 서 있고, 말할 때 살짝 떠오른다
    { id: "kanya", name: "칸야", sprite: "kanya", at: [8, 4], dir: "down", float: "talk", speakers: ["???", "칸야"] },
  ],
};
