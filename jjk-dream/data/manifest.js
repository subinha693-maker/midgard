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
  "data/missions.js",
  "data/shops.js",
  "data/training.js",
  "data/animations.js",

  // 타일·맵
  "data/tilesets.js",
  "data/props.js",
  "data/maps/test_room.js",
  "data/maps/test_corridor.js",
  "data/maps/test_vx_hall.js",
  // 도쿄 고전 거점
  "data/maps/kogen_grounds.js",
  "data/maps/kogen_forest.js",
  "data/maps/kogen_dorm.js",
  "data/maps/kogen_classroom.js",
  "data/maps/kogen_dojo.js",
  "data/maps/kogen_shop.js",
  // 임무 필드
  "data/maps/mission_school.js",
  "data/maps/mission_park.js",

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
  // 거점 (도쿄 고전) · 임무
  "data/script/kogen_intro.js",
  "data/script/kogen_bed.js",
  "data/script/kogen_calendar.js",
  "data/script/kogen_megumi.js",
  "data/script/kogen_megumi_forest.js",
  "data/script/kogen_itadori.js",
  "data/script/kogen_kugisaki.js",
  "data/script/kogen_gojo.js",
  "data/script/kogen_board.js",
  "data/script/kogen_statue.js",
  "data/script/kogen_kanya.js",
  "data/script/kogen_vending.js",
  "data/script/kogen_forest_sign.js",
  "data/script/kogen_forest_border.js",
  "data/script/kogen_maki.js",
  "data/script/kogen_train.js",
  "data/script/kogen_shop.js",
  "data/script/mission_exit.js",
  "data/script/m01_briefing.js",
  "data/script/m01_intro.js",
  "data/script/mission_school_boss.js",
  "data/script/m01_after.js",
  "data/script/m02_intro.js",
  "data/script/s01_intro.js",
  "data/script/park_s01.js",
  "data/script/park_s02.js",
  "data/script/park_s03.js",
  "data/script/park_s04.js",
];
