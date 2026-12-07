/* ─────────────────────────────────────────
   타일 시트와 타일 이름표
   · 맵(data/maps)의 ground 는 한 글자 = 한 칸. 그 글자가 무엇인지 여기 적는다.
   · tile  : "시트:열,행"  (열·행은 시트를 타일 크기로 나눈 칸 번호, 왼쪽 위가 0,0)
             여러 층을 겹치려면 배열: ["vxA2i:1,3", "vxB:12,9"]  (앞이 아래층)
             배열 안에 한 글자를 쓰면 이름표의 그 글자 그림을 그대로 씀: [".", "vxB:12,9"]
   · over  : 캐릭터보다 위에 그릴 그림 (나무 윗부분, 문틀 등). 형식은 tile 과 같음
   · solid : true 면 지나갈 수 없음
   · color : 그림 대신 단색으로 채울 때 (예: 바깥 어둠)
   ───────────────────────────────────────── */

/* 그림 시트 등록 — size 는 원본 타일 크기(px). 48이 아니면 48로 키워서 그림 */
DATA.sheets = {
  rb: { file: "assets/tilesets/room_builder.png", size: 48 },  // Modern Interiors 벽·바닥
  mi: { file: "assets/tilesets/interiors.png",    size: 48 },  // Modern Interiors 가구
  apt: { file: "assets/tilesets/apartment_A5.png", size: 32 }, // 아파트 데모 타일
  // 쯔꾸르 VX Ace 형식 시트 (32px → 1.5배로 그림. 캐릭터 도트도 32px라 같은 배율)
  //  type "A2" : 바닥·땅 자동 이음 타일. "시트:열,행" 의 열·행은 타일 덩어리 번호 (가로 0~7, 세로 0~3)
  //  type "A4" : 벽 자동 이음 타일. 행 0·2·4 = 벽 윗면, 행 1·3·5 = 그 아래 벽 옆면 (가로 0~7)
  //  나머지(A5·B·C)는 32px 한 칸씩
  vxA2f:  { file: "assets/tilesets/vx/A2_field.png",    size: 32, type: "A2" },
  vxA2f2: { file: "assets/tilesets/vx/A2_field2.png",   size: 32, type: "A2" },
  vxA2i:  { file: "assets/tilesets/vx/A2_interior.png", size: 32, type: "A2" },
  vxA4:   { file: "assets/tilesets/vx/A4_walls.png",    size: 32, type: "A4" },
  vxA5a: { file: "assets/tilesets/vx/A5_a.png", size: 32 },
  vxA5b: { file: "assets/tilesets/vx/A5_b.png", size: 32 },
  vxB:   { file: "assets/tilesets/vx/B_interior.png", size: 32 },
  vxC:   { file: "assets/tilesets/vx/C_items.png", size: 32 },
  vxD:   { file: "assets/tilesets/vx/C_dungeon.png", size: 32 },
  // 사용자가 보낸 현대식 B 시트 (원본 JPG의 검은 바탕을 투명하게 바꿈)
  vxShelf:   { file: "assets/tilesets/vx/B_bookshelves.png",    size: 32 },  // 책장·나무 벽
  vxOffice:  { file: "assets/tilesets/vx/B_modern_office.png",  size: 32 },  // 침대·소파·책상·사무실
  vxStreet:  { file: "assets/tilesets/vx/B_modern_street.png",  size: 32 },  // 나무·울타리·자판기·거리 소품
  vxKitchen: { file: "assets/tilesets/vx/B_modern_kitchen.png", size: 32 },  // 주방·욕실·가전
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

  // VX Ace 석조 실내 (꿈속 극장·고전 본관 같은 곳)
  vx_stone: {
    " ": { name: "바깥(어둠)", color: "#000000", solid: true },
    // 벽: T = 윗면, W = 옆면 (보통 T 아래에 W 두 줄)
    "T": { name: "회색 석벽 윗면", tile: "vxA4:4,2", solid: true },
    "W": { name: "회색 석벽 옆면", tile: "vxA4:4,3", solid: true },
    "U": { name: "베이지 벽 윗면", tile: "vxA4:0,2", solid: true },
    "V": { name: "베이지 벽 옆면", tile: "vxA4:0,3", solid: true },
    // 바닥
    ".": { name: "흰 돌 바닥",   tile: "vxA2i:1,3" },
    ",": { name: "나무 바닥",    tile: "vxA2i:0,0" },
    "r": { name: "붉은 융단",    tile: "vxA2i:2,3" },
    "p": { name: "보라 융단",    tile: "vxA2i:3,3" },
    "~": { name: "물웅덩이",     tile: [".", "vxA2i:6,3"], solid: true },
    "g": { name: "풀",           tile: [".", "vxA2i:6,2"] },
  },

  // 도쿄 고전 바깥 (VX Ace 들판 + 벽 타일로 지은 건물)
  kogen_out: {
    " ": { name: "바깥(어둠)", color: "#000000", solid: true },
    // 땅
    ".": { name: "풀밭",       tile: "vxA2f:0,0" },
    ",": { name: "옅은 풀밭",  tile: "vxA2f:2,0" },
    "_": { name: "흙 운동장",  tile: "vxA2f:2,1" },
    "=": { name: "돌길",       tile: [".", "vxA2f:5,2"] },
    "t": { name: "나무 덤불",  tile: [".", "vxA2f:4,0"], solid: true },
    // 숲 벽: f = 우거진 숲(위에서 본 모습), F = 숲 가장자리 나무줄기 (f 아래 한 줄)
    "f": { name: "숲",         tile: "vxA4:5,4", solid: true },
    "F": { name: "숲 줄기",    tile: "vxA4:5,5", solid: true },
    // 건물: 대문자 = 지붕(윗면), 짝이 되는 글자 = 벽(옆면)
    "R": { name: "본관 지붕",  tile: "vxA4:0,0", solid: true },
    "H": { name: "본관 벽",    tile: "vxA4:2,3", solid: true },
    "Q": { name: "기숙사 지붕", tile: "vxA4:3,0", solid: true },
    "q": { name: "기숙사 벽",  tile: "vxA4:0,3", solid: true },
    "K": { name: "수련장 지붕", tile: "vxA4:1,0", solid: true },
    "J": { name: "수련장 벽(나무)", tile: "vxA5a:5,1", solid: true },
  },
};
