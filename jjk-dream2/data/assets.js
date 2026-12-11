// 그림·소리 파일 이름. 파일이 없으면 도형·합성음으로 대신한다.
// 나중에 그림을 바꾸려면 같은 이름으로 파일을 덮어쓰거나, 여기 경로를 바꾸면 된다.
DATA.assets = {
  // 타일 시트 (32px 칸) — data/tiles.js 의 sheets 와 이름이 같아야 함
  tilesets: {
    mod: 'assets/tilesets/A5_modern.png',       // 바닥: 아스팔트·콘크리트·보도·횡단보도
    a3: 'assets/tilesets/A3_buildings.png',     // 건물 지붕·벽 (자동 이음)
    st: 'assets/tilesets/B_street.png',         // 거리 소품: 자판기·우체통·셔터·네온·철망
    of: 'assets/tilesets/B_office.png',         // 사무 소품: 나무 깔판(팔레트)·의자·휴지통
    hos: 'assets/tilesets/B_hospital.png',      // (스테이지 2 병원용)
    roof: 'assets/tilesets/B_roofs_eu.png',     // (예비)
    a3b: 'assets/tilesets/A3_brick.png',        // (예비) 벽돌 건물
    a4w: 'assets/tilesets/A4_white.png',        // (예비) 흰 벽
    a5f: 'assets/tilesets/A5_fantasy.png',      // (예비)
    a5w: 'assets/tilesets/A5_white.png',        // (예비)
  },
  // 걷는 그림 (32×32 칸, 한 사람 = 가로 3 × 세로 4). cols = 시트 가로 칸 수
  characters: {
    reke: { file: 'assets/characters/reke.png', cols: 3 },     // 레케 (임시 그림)
    npc_a: { file: 'assets/characters/npc_a.png', cols: 12 },  // 0 하가 / …
    npc_b: { file: 'assets/characters/npc_b.png', cols: 12 },  // 0 회사원 / 4 이지치
    npc_c: { file: 'assets/characters/npc_c.png', cols: 12 },  // 2 하수인(후드)
  },
  // 얼굴 (96×96)
  faces: {
    reke: { file: 'assets/faces/reke.png', frame: 96 },        // 레케 (임시) — 1번째 칸
  },
  // 전투 그림 (검은 바탕을 지운 PNG)
  battlers: {
    eye: 'assets/enemies/eye_curse.png',          // 눈알 주령
    serpent: 'assets/enemies/serpent_curse.png',  // 진흙 주령의 바탕 그림 (까맣게 칠해 씀)
    tree: 'assets/enemies/tree_curse.png',        // (나중 스테이지)
    centaur: 'assets/enemies/centaur_curse.png',  // (나중 스테이지)
  },
  // 미리 칠해서 만드는 그림 { 새 이름: { from, color, scale } }
  derived: {
    mud_battle: { from: 'bt_serpent', color: 'rgba(14,8,10,0.78)', scale: 0.9 },
    mud_small: { from: 'bt_serpent', color: 'rgba(14,8,10,0.8)', scale: 0.11 },
  },
  // 나중에 넣을 그림 파일 이름 (아직 없음 — 지금은 도형으로 그림)
  planned: {
    reke_walk: 'assets/characters/reke_v2.png',        // 레케 정식 걷는 그림
    reke_face: 'assets/faces/reke_v2.png',             // 레케 정식 얼굴
    cutin_yuanki: 'assets/cutin/yuanki_eye.png',       // 유암귀 컷인 (눈 클로즈업, 640×190)
    eye_field: 'assets/characters/eye_curse_wall.png', // 벽에 붙은 눈알 주령 (필드)
    haga: 'assets/characters/haga.png',
    henchman: 'assets/characters/henchman.png',
    salaryman: 'assets/characters/salaryman.png',
    ijichi: 'assets/characters/ijichi.png',
    billboard: 'assets/props/billboard.png',
    car: 'assets/props/black_car.png',
    title_bg: 'assets/title/title_bg.png',
  },
  // 소리: 파일을 넣고 later 를 file 로 바꾸면 그 파일을 씀. 지금은 합성음
  sounds: {
    orgel: { later: 'assets/sounds/orgel_cut.ogg' },
    step: { later: 'assets/sounds/step_snow.ogg' },
    alarm: { later: 'assets/sounds/alarm.ogg' },
    suspect: { later: 'assets/sounds/suspect.ogg' },
    found: { later: 'assets/sounds/found.ogg' },
    ready: { later: 'assets/sounds/yuanki_ready.ogg' },
    slash: { later: 'assets/sounds/yuanki_slash.ogg' },
    chop: { later: 'assets/sounds/chop.ogg' },
    night: { later: 'assets/sounds/bgm_night.ogg' },
    battle: { later: 'assets/sounds/bgm_battle.ogg' },
  },
};
