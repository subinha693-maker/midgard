/* ─────────────────────────────────────────
   4장 · 6월의 운동장 (평온한 고전)
   · copyOf: kogen_grounds 의 땅·건물을 빌려 오고 밝은 색조
   · 오른쪽 위 건물은 4장에서 '시계탑' (문으로 들어가면 태엽 장치)
   · 아래 돌길 끝 = 교문 (츠미키가 기다리던 곳)
   ───────────────────────────────────────── */
DATA.maps.ch4_grounds = {
  copyOf: "kogen_grounds",
  name: "도쿄 고전 · 운동장 (6월)",
  base: true,
  tint: [
    { if: "완료:ch4_m2", color: "#1a0612", alpha: 0.38, mode: "multiply" },
    { if: "임무중 && 진행임무 == \"ch4_m2\"", color: "#ffd8a0", alpha: 0.18, mode: "screen" },
    { color: "#fff0c8", alpha: 0.16, mode: "screen" },
  ],
  portals: [
    { at: [12, 6], to: "ch4_classroom", pos: [7, 8], dir: "up" },
    { at: [13, 6], to: "ch4_classroom", pos: [7, 8], dir: "up" },
    { at: [3, 7],  to: "ch4_dorm",      pos: [6, 7], dir: "up" },
    { at: [20, 14], to: "ch4_shop",     pos: [5, 6], dir: "up" },
  ],
  events: [
    // 시계탑 문: 문 앞에서 확인 키 (메인 ② 3회차에는 잠겨 있다)
    { id: "tower", at: [21, 7], mark: "sign", pages: [ { run: "ch4_tower_door" } ] },
    // 교문 (밖으로는 나가지 않는다 / 임무 중이면 그만둘지)
    { id: "gate", at: [12, 18], w: 2, trigger: "touch", pages: [ { run: "ch4_gate" } ] },
    // 1-1 교문 앞의 츠미키 (장면 동안만)
    { id: "tsumiki", name: "츠미키", sprite: "tsumiki", at: [12, 15], dir: "up", show: "평온_장면 == 1" },
    // 이타도리 · 쿠기사키 (공 던지기). 메인 ② 뒤에는 굳어 있다
    { id: "itadori", name: "이타도리", sprite: "itadori", at: [5, 12], dir: "right",
      show: "평온_일수 >= 1 && 평온_장면 == 0",
      pages: [ { if: "완료:ch4_m2", run: "ch4_frozen" }, { run: "ch4_npc_itadori" } ] },
    { id: "kugisaki", name: "쿠기사키", sprite: "kugisaki", at: [8, 12], dir: "left",
      show: "평온_일수 >= 1 && 평온_장면 == 0",
      pages: [ { if: "완료:ch4_m2", run: "ch4_frozen" }, { run: "ch4_npc_kugisaki" } ] },
    // 2일째 오후: 벤치의 동기 메구미 (들어오면 자동)
    { id: "donggi", name: "동기 메구미", sprite: "megumi", at: [5, 10], dir: "down", show: "평온_일수 == 2 && !평온_벤치" },
    { id: "day2", at: [3, 8], trigger: "auto", show: "평온_일수 == 2 && !평온_벤치 && !임무중", pages: [ { run: "ch4_calm_day2" } ] },
    // 이름 모를 사람들 (서로를 기억하지 못하는 넷) — 메인 ① 전까지
    { id: "cameo_yoru", name: "요루", sprite: "yoru", at: [22, 8], dir: "left",
      show: "평온_일수 >= 1 && !임무중 && !완료:ch4_m1", pages: [ { run: "ch4_cameo_yoru" } ] },
    { id: "cameo_saki", name: "사키", sprite: "saki", at: [15, 16], dir: "left",
      show: "평온_일수 >= 2 && !임무중 && !완료:ch4_m1", pages: [ { run: "ch4_cameo_saki" } ] },
    { id: "cameo_hiro", name: "히로", sprite: "hiro", at: [21, 15], dir: "down",
      show: "평온_일수 >= 3 && !임무중 && !완료:ch4_m1", pages: [ { run: "ch4_cameo_hiro" } ] },
    // 메인 ① 1-4: 벚나무 그림자 속의 사츠키
    { id: "satsuki", name: "사츠키", sprite: "satsuki", at: [16, 11], dir: "left",
      show: "임무중 && 진행임무 == \"ch4_m1\" && !합류_사츠키 && 사츠키_보임" },
    // 메인 ① 1-5: 매점 앞 벤치의 히로
    { id: "hiro", name: "히로", sprite: "hiro", at: [21, 15], dir: "down", mark: "curse",
      show: "임무중 && 진행임무 == \"ch4_m1\" && 합류_사츠키 && !합류_히로",
      pages: [ { run: "ch4_m1_hiro" } ] },
    // 메인 ① 1-6: 기숙사 옥상으로 가는 계단
    { id: "stairs", at: [1, 7], mark: "goal",
      show: "임무중 && 진행임무 == \"ch4_m1\" && 합류_히로",
      pages: [ { run: "ch4_m1_rooftop" } ] },
    // 메인 ② 뒤: 굳은 운동장을 걸어오는 칸야 (3-1)
    { id: "kanya", name: "칸야", sprite: "kanya", at: [12, 12], dir: "up", show: "칸야_등장 == 1" },
    // 자판기
    { id: "vending", at: [17, 14], w: 2, pages: [ { run: "kogen_vending" } ] },
  ],
};
