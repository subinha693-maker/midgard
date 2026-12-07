/* ─────────────────────────────────────────
   도쿄 고전 · 입구 숲
   · 위: 운동장으로 / 아래: 결계의 경계 (임무가 아니면 나갈 수 없음)
   ───────────────────────────────────────── */
DATA.maps.kogen_forest = {
  name: "도쿄 고전 · 입구 숲",
  tileset: "kogen_out",
  base: true,
  ground: [
    "fffffff===fffffff",
    "fffffff===fffffff",
    "fftt....==...ttff",
    "fft.....==....tff",
    "ff......==....tff",
    "ff...=====.....ff",
    "ff...==........ff",
    "ff...==......ttff",
    "ff...==.......tff",
    "ff...========..ff",
    "ff.........==..ff",
    "fft........==..ff",
    "fftt...tt..==.tff",
    "ffttt..tt..==.tff",
    "ff........====.ff",
    "ffffffffff====fff",
  ],
  props: [
    { prop: "gate_pillar", at: [9, 13] },
    { prop: "gate_pillar", at: [14, 13] },
    { prop: "tree_big",    at: [11, 6] },
    { prop: "bench_v",     at: [3, 9] },
  ],
  portals: [
    { at: [7, 0], to: "kogen_grounds", pos: [12, 16], dir: "up" },
    { at: [8, 0], to: "kogen_grounds", pos: [12, 16], dir: "up" },
    { at: [9, 0], to: "kogen_grounds", pos: [13, 16], dir: "up" },
  ],
  events: [
    // 1장 튜토리얼: 고죠가 숲길에서 기다린다 (거점 개방 전까지)
    { id: "gojo_tut", name: "고죠", sprite: "gojo", at: [9, 8], dir: "left", show: "!거점개방", pages: [ { run: "ch1_tutorial_gojo" } ] },
    { id: "sign", at: [7, 4], mark: "sign", pages: [ { run: "kogen_forest_sign" } ] },
    // 결계 경계: 밟으면 되돌아옴
    { id: "border", at: [10, 15], w: 4, trigger: "touch", pages: [ { run: "kogen_forest_border" } ] },
    // 메구미: 숲길에서 개를 부르는 연습 (공백기에만)
    { id: "megumi", name: "메구미", sprite: "megumi", at: [4, 6], dir: "right",
      show: "공백기",
      pages: [ { run: "kogen_megumi_forest" } ] },
  ],
};
