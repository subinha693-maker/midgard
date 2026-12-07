/* ─────────────────────────────────────────
   불러올 데이터 파일 목록
   · data/ 안에 새 파일(대사, 맵 등)을 만들면 여기에 한 줄 추가하세요.
   · 순서는 상관없지만 config 는 맨 위에 두세요.
   · 브라우저는 폴더 안을 스스로 볼 수 없어서 이 목록이 필요합니다.
   ───────────────────────────────────────── */
var DATA_FILES = [
  // 공통 설정
  "data/config/game_config.js",
  "data/config/battle_config.js",
  "data/flags.js",
  "data/memories.js",

  // 캐릭터·스킬·아이템
  "data/actors/oc.js",
  "data/actors/guests.js",
  "data/actors/speakers.js",
  "data/sprites.js",
  "data/skills.js",
  "data/states.js",
  "data/items.js",
  "data/equipment.js",
  "data/enemies.js",
  "data/troops.js",
  "data/animations.js",

  // 타일·맵
  "data/tilesets.js",
  "data/props.js",
  "data/maps/test_room.js",
  "data/maps/test_corridor.js",
  "data/maps/test_vx_hall.js",

  // 대사·컷신 (장면 하나 = 파일 하나)
  "data/script/prologue.js",
  "data/script/oc_select.js",
  "data/script/dorm_bed.js",
  "data/script/test_opening.js",
  "data/script/test_calendar.js",
  "data/script/test_desk.js",
  "data/script/test_itadori.js",
  "data/script/test_itadori_after.js",
  "data/script/test_gojo.js",
  "data/script/test_gojo_battle.js",
  "data/script/test_kugisaki.js",
  "data/script/test_board.js",
  "data/script/test_trap.js",
];
