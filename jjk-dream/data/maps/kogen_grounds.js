/* ─────────────────────────────────────────
   도쿄 고전 · 운동장 (거점 바깥 중심)
   · 위: 본관(교실) / 왼쪽 위: 기숙사 / 오른쪽 위: 수련장 / 오른쪽 아래: 비품 창고(상점)
   · 아래 돌길 → 고전 입구 숲
   · base: true = 거점 맵 (임무 중 장막 표시 안 함)
   글자 뜻은 data/tilesets.js 의 kogen_out
   ───────────────────────────────────────── */
DATA.maps.kogen_grounds = {
  name: "도쿄 고전 · 운동장",
  tileset: "kogen_out",
  base: true,
  ground: [
    "ffffffffffffffffffffffffff",
    "fFFFFFFFFFFFFFFFFFFFFFFFFf",
    "ftt..ttRRRRRRRRRRRRtt...tf",
    "ftQQQQ.RRRRRRRRRRRR.KKKKtf",
    "f.QQQQ.RRRRRRRRRRRR.KKKKtf",
    "f.QQQQ.HHHHHHHHHHHH.KKKKtf",
    "f.qqqq.HHHHHHHHHHHH.JJJJ.f",
    "f.qqqq......==......JJJJ.f",
    "f..====================..f",
    "ft..........==.........ttf",
    "ft.________.==..........tf",
    "ft.________.==.....RRRR.tf",
    "ft.________.==.....RRRR.tf",
    "ft.________.==.....HHHH..f",
    "ft.________.==.....HHHH.tf",
    "ft.________.=========...tf",
    "ftt.........==.........ttf",
    "ffffffffffff==ffffffffffff",
    "ffffffffffff==ffffffffffff",
  ],
  props: [
    { prop: "double_door", at: [12, 6] },
    { prop: "door",        at: [3, 7] },
    { prop: "door",        at: [21, 7] },
    { prop: "door",        at: [20, 14] },
    { prop: "window",      at: [8, 5] },
    { prop: "window",      at: [16, 5] },
    { prop: "statue",      at: [9, 7] },
    { prop: "bench_h",     at: [4, 9] },
    { prop: "bench_h",     at: [7, 9] },
    { prop: "tree_big",    at: [15, 10] },
    { prop: "vending_blue",  at: [17, 14] },
    { prop: "vending_black", at: [18, 14] },
    { prop: "trash_can",   at: [14, 9] },
    { prop: "gate_pillar", at: [11, 16] },
    { prop: "gate_pillar", at: [14, 16] },
  ],
  portals: [
    { at: [12, 6], to: "kogen_classroom", pos: [7, 8], dir: "up" },
    { at: [13, 6], to: "kogen_classroom", pos: [7, 8], dir: "up" },
    { at: [3, 7],  to: "kogen_dorm",      pos: [6, 7], dir: "up" },
    { at: [21, 7], to: "kogen_dojo",      pos: [6, 8], dir: "up" },
    { at: [20, 14], to: "kogen_shop",     pos: [5, 6], dir: "up" },
    { at: [12, 18], to: "kogen_forest",   pos: [8, 1], dir: "down" },
    { at: [13, 18], to: "kogen_forest",   pos: [8, 1], dir: "down" },
  ],
  events: [
    // 이타도리: 운동장에서 몸을 풀고 있다 (진행·회차에 따라 대사가 바뀜)
    { id: "itadori", name: "이타도리", sprite: "itadori", at: [6, 12], dir: "down",
      show: "거점개방 && !파티:itadori && (!이타도리_사망 || 이타도리_부활)",
      pages: [ { run: "kogen_itadori" } ] },
    // 판다 자리 대신 마키 선배는 수련장에 있음. 운동장 동상
    { id: "statue", at: [9, 7], pages: [ { run: "kogen_statue" } ] },
    // 칸야: 두 번째 꿈부터, 또는 첫 메인 임무를 끝낸 뒤 동상 옆에 서 있다
    { id: "kanya", name: "칸야", sprite: "kanya", at: [10, 7], dir: "down",
      show: "회차 >= 2 || 메인진행 >= 1",
      pages: [ { run: "kogen_kanya" } ] },
    // 자판기
    { id: "vending", at: [17, 14], w: 2, pages: [ { run: "kogen_vending" } ] },
  ],
};
