/* ─────────────────────────────────────────
   테스트 맵 1 : 기숙사 방
   · ground : 한 줄 = 맵의 한 행, 한 글자 = 한 칸 (글자 뜻은 data/tilesets.js)
              모든 줄의 글자 수가 같아야 함
   · props  : 가구·창문 { prop: "이름", at: [x, y] }  (data/props.js)
   · portals: 밟으면(벽에 난 문이면 그쪽으로 걸어가면) 다른 맵으로
              { at: [x, y], to: "맵ID", pos: [x, y], dir: "down" }
   · events : NPC·조사 지점. pages 는 위에서부터 if 가 맞는 첫 번째 장면을 재생
       trigger : "action"(마주 보고 확인 키, 기본) / "touch"(밟으면) / "auto"(맵에 들어오면 자동)
       show    : 이 조건일 때만 맵에 나타남
       sprite  : data/sprites.js 이름 (없으면 보이지 않는 조사 지점)
       w, h    : 보이지 않는 조사 지점이 여러 칸일 때
   · 좌표 [x, y] 는 왼쪽 위가 [0, 0]
   ───────────────────────────────────────── */
DATA.maps.test_room = {
  name: "기숙사 · 내 방",
  tileset: "dorm",
  ground: [
    "#AAAAAAAAAAA#",
    "#aaaaaaaaaaa#",
    "#...........#",
    "#...........#",
    "#...........#",
    "#...........#",
    "#...........#",
    "#...........#",
    "#############",
  ],
  props: [
    { prop: "bed_single",     at: [1, 2] },
    { prop: "window_curtain", at: [2, 1] },
    { prop: "door",           at: [6, 1] },
    { prop: "bookshelf",      at: [9, 2] },
    { prop: "table_light",    at: [8, 5] },
    { prop: "rug_small",      at: [3, 6] },
    { prop: "vase",           at: [11, 7] },
  ],
  portals: [
    { at: [6, 1], to: "test_corridor", pos: [3, 2], dir: "down" },
  ],
  events: [
    // 오프닝 (맵에 들어오면 자동, 한 번만)
    { id: "opening", trigger: "auto",
      pages: [ { if: "!테스트_오프닝_봄", run: "test_opening" } ] },

    // 칸야 (오프닝 뒤 사라짐)
    { id: "kanya", name: "칸야", sprite: "kanya", at: [4, 4], dir: "down",
      show: "!테스트_칸야_퇴장",
      pages: [ { run: "test_opening" } ] },

    // 침대 = 저장 장소
    { id: "bed", at: [1, 2], h: 2,
      pages: [ { run: "dorm_bed" } ] },

    // 벽걸이 달력 (꿈의 균열)
    { id: "calendar", at: [5, 1],
      pages: [ { run: "test_calendar" } ] },

    // 책상
    { id: "desk", at: [8, 5], w: 2, h: 2,
      pages: [ { run: "test_desk" } ] },
  ],
};
