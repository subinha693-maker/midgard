/* ─────────────────────────────────────────
   4장 메인 ③ · 시부야역 지하 (메아리 통로)
   · copyOf: 3장 mission_shibuya_station + 어둠
   · 위 벽에 액자 일곱 개 (메아리 1~7). 1~3 은 아무 순서로, 4 부터는 앞의 것을 본 뒤에만 보인다
   · 일곱 개를 다 보면 오른쪽 끝에 지하 5층으로 내려가는 계단
   ───────────────────────────────────────── */
DATA.maps.ch4_shadow_station = {
  copyOf: "mission_shibuya_station",
  name: "그림자 속 시부야 · 역 지하",
  tint: { color: "#04040a", alpha: 0.5, mode: "multiply" },
  portals: [
    { at: [0, 6], to: "ch4_shadow_street", pos: [20, 6], dir: "left" },
  ],
  events: [
    { id: "echo1", at: [4, 1],  mark: "sign", show: "!메아리_1", pages: [ { run: "ch4_m3_echo1" } ] },
    { id: "echo2", at: [6, 1],  mark: "sign", show: "!메아리_2", pages: [ { run: "ch4_m3_echo2" } ] },
    { id: "echo3", at: [8, 1],  mark: "sign", show: "!메아리_3", pages: [ { run: "ch4_m3_echo3" } ] },
    { id: "echo4", at: [11, 1], mark: "curse", show: "메아리_1 && 메아리_2 && 메아리_3 && !메아리_4", pages: [ { run: "ch4_m3_echo4" } ] },
    { id: "echo5", at: [13, 1], mark: "curse", show: "메아리_4 && !메아리_5", pages: [ { run: "ch4_m3_echo5" } ] },
    { id: "echo6", at: [15, 1], mark: "curse", show: "메아리_5 && !메아리_6", pages: [ { run: "ch4_m3_echo6" } ] },
    { id: "echo7", at: [18, 1], mark: "curse", show: "메아리_6 && !메아리_7", pages: [ { run: "ch4_m3_echo7" } ] },
    { id: "down", at: [18, 5], h: 2, mark: "goal", trigger: "touch", show: "메아리_7", pages: [ { run: "ch4_m3_to_b5f" } ] },
  ],
  start: [1, 6],
};
