/* ─────────────────────────────────────────
   타일 시트와 타일 이름표
   · 맵(data/maps)의 ground 는 한 글자 = 한 칸. 그 글자가 무엇인지 여기 적는다.
   · tile  : "시트:열,행"  (열·행은 시트를 타일 크기로 나눈 칸 번호, 왼쪽 위가 0,0)
   · solid : true 면 지나갈 수 없음
   · color : 그림 대신 단색으로 채울 때 (예: 바깥 어둠)
   ───────────────────────────────────────── */

/* 그림 시트 등록 — size 는 원본 타일 크기(px). 48이 아니면 48로 키워서 그림 */
DATA.sheets = {
  rb: { file: "assets/tilesets/room_builder.png", size: 48 },  // Modern Interiors 벽·바닥
  mi: { file: "assets/tilesets/interiors.png",    size: 48 },  // Modern Interiors 가구
  apt: { file: "assets/tilesets/apartment_A5.png", size: 32 }, // 아파트 데모 타일
  // 쯔꾸르 VX Ace 형식 시트 (32px) — 지금은 한 칸씩만 쓸 수 있음 (자동 타일은 나중에)
  vxA5a: { file: "assets/tilesets/vx/A5_a.png", size: 32 },
  vxA5b: { file: "assets/tilesets/vx/A5_b.png", size: 32 },
  vxB:   { file: "assets/tilesets/vx/B_interior.png", size: 32 },
  vxC:   { file: "assets/tilesets/vx/C_items.png", size: 32 },
  vxD:   { file: "assets/tilesets/vx/C_dungeon.png", size: 32 },
};

/* 타일 이름표 — 맵마다 tileset: "이름" 으로 고름 */
DATA.tilesets = {
  // 도쿄 고전 기숙사 (현대 실내)
  dorm: {
    " ": { name: "바깥(어둠)", color: "#000000", solid: true },
    "#": { name: "바깥(어둠)", color: "#000000", solid: true },
    // 바닥
    ".": { name: "나무 바닥(헤링본)", tile: "rb:12,13" },
    ",": { name: "회색 바닥",         tile: "rb:15,11" },
    "_": { name: "민트 타일",         tile: "rb:12,9" },
    ":": { name: "노란 체크 타일",    tile: "rb:12,7" },
    // 벽 (윗줄 대문자 / 아랫줄 소문자 — 두 줄을 겹쳐 한 벽)
    "A": { name: "짙은 나무 벽 위", tile: "rb:1,13", solid: true },
    "a": { name: "짙은 나무 벽 아래", tile: "rb:1,14", solid: true },
    "B": { name: "베이지 벽 위", tile: "rb:1,19", solid: true },
    "b": { name: "베이지 벽 아래", tile: "rb:1,20", solid: true },
    "D": { name: "회청 벽 위", tile: "rb:1,17", solid: true },
    "d": { name: "회청 벽 아래", tile: "rb:1,18", solid: true },
  },
};
