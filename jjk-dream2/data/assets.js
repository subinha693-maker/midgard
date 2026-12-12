// 그림·소리 파일 이름. 파일이 없으면 도형·합성음으로 대신한다.
// 나중에 그림을 바꾸려면 같은 이름으로 파일을 덮어쓰거나, 여기 경로를 바꾸면 된다.
DATA.assets = {
  // 타일 시트 (32px 칸) — data/tiles.js 의 sheets 와 이름이 같아야 함
  tilesets: {
    mod: 'assets/tilesets/A5_modern.png',       // 바닥: 아스팔트·콘크리트·보도·횡단보도
    a3: 'assets/tilesets/A3_buildings.png',     // 건물 지붕·벽 (자동 이음)
    st: 'assets/tilesets/B_street.png',         // 거리 소품: 자판기·우체통·셔터·네온·철망
    of: 'assets/tilesets/B_office.png',         // 사무 소품: 나무 깔판(팔레트)·의자·휴지통
    hos: 'assets/tilesets/B_hospital.png',      // 병원 소품: 침대·링거·휠체어·커튼·접수대 (스테이지 2·엔딩)
    roof: 'assets/tilesets/B_roofs_eu.png',     // (예비)
    a3b: 'assets/tilesets/A3_brick.png',        // (예비) 벽돌 건물
    a4w: 'assets/tilesets/A4_white.png',        // 흰 벽 (병원·의무실)
    a5f: 'assets/tilesets/A5_fantasy.png',      // 풀·흙·다다미·붉은 카펫·나무 바닥·돌 (스테이지 3 집)
    a5w: 'assets/tilesets/A5_white.png',        // 흰 바닥 (병원)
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
  // 스테이지 2·3 주령 그림. 파일을 넣고 줄 앞의 // 를 지우면 대체 그림 대신 그 파일을 씀
  //  필드 그림 = 이름 그대로, 전투 그림 = 'bt_' + 이름 (예: nm_soldier / bt_nm_soldier)
  creatures: {
    // nightmare: 'assets/enemies/nightmare.png',             // 병원 악몽 주령 (아이 그림처럼 삐뚤빼뚤)
    // nm_soldier: 'assets/enemies/nm_soldier.png',           // 낡은 군복 형체
    // nm_dog: 'assets/enemies/nm_dog.png',                   // 머리 셋 달린 개
    // nm_child: 'assets/enemies/nm_child.png',               // 얼굴 없는 아이
    // nm_mourner: 'assets/enemies/nm_mourner.png',           // 조문객
    // mushokki: 'assets/enemies/mushokki.png',               // 몽식귀 (필드, 천장)
    // bt_mushokki: 'assets/enemies/mushokki_battle.png',     // 몽식귀 (전투)
    // mushokki_clone: 'assets/enemies/mushokki_clone.png',   // 분신
  },
  // 꿈 조각 그림 (420×280 정도). 없으면 systems/Art.js 가 그린 대체 그림
  fragments: {
    // carousel: 'assets/fragments/fragment_carousel.png',    // 507호의 회전목마
    // funeral: 'assets/fragments/fragment_funeral.png',      // 얼굴 없는 영정
    // shinjuku: 'assets/fragments/fragment_shinjuku.png',    // 무너진 신주쿠, 하늘의 손
    // classroom: 'assets/fragments/fragment_classroom.png',  // 6월의 교실 (state 'look' 은 대체 그림만)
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
    // 스테이지 2·3·엔딩
    guard: 'assets/characters/guard.png',               // 병원 경비원 (지금은 npc 시트)
    nurse: 'assets/characters/nurse.png',               // 간호사
    sleepwalker: 'assets/characters/sleepwalker.png',   // 몽유 환자 (환자복)
    maiko: 'assets/characters/maiko.png',               // 507호 마이코 (누운 모습)
    fumi: 'assets/characters/fumi.png',                 // 오다기리 후미
    genzai: 'assets/characters/genzai.png',             // 오다기리 겐사이 (누운 모습)
    ieiri: 'assets/characters/ieiri.png',               // 이에이리 쇼코
    megumi: 'assets/characters/megumi.png',             // 후시구로 메구미 (침대)
    carousel_bg: 'assets/props/carousel_overlay.png',   // 겹쳐 비치는 놀이공원 (overlay 'carousel')
    ribbon: 'assets/props/red_ribbon.png',              // 빨간 리본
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
