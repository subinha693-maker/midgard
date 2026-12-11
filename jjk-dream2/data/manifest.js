// 데이터 파일 목록. index.html 이 이 순서대로 불러온다.
// 새 데이터 파일(맵·대사 등)을 만들면 꼭 여기에 한 줄 추가할 것.
const DATA_FILES = [
  'data/config.js',      // 모든 수치 (시야·게이지·쿨타임·전투…)
  'data/flags.js',       // 플래그·변수 목록 (설명 포함)
  'data/assets.js',      // 그림·소리 파일 이름
  'data/actors.js',      // 레케 능력치, 말하는 사람 이름표
  'data/enemies.js',     // 필드 적 + 전투 능력치
  'data/troops.js',      // 전투 무리 (튜토리얼 전투 등)
  'data/skills.js',      // 레케 스킬, 도구
  'data/stages.js',      // 스테이지 정의, 평가 기준, 단서
  'data/tiles.js',       // 타일 시트, 글자 → 타일, 소품
  'data/maps/stage1_alley.js',
  'data/script/ch1_s1.js',
];
