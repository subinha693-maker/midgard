/* ─────────────────────────────────────────
   전투 이펙트(애니메이션) 목록 — 임시
   · 그림: assets/effects/<file>.png  (쯔꾸르 MV 형식, 가로 5칸)
     용량을 줄이려고 반으로 줄여 둠: 한 칸 96×96 (원본 192×192 은 assets/source/effects_original/)
     원본을 다시 쓰려면 effectFrame 을 192 로. 화면 크기는 자동으로 맞춰짐
   · frames : 재생할 칸 번호 [처음, 끝]  (왼쪽 위가 0, 오른쪽으로 0~4, 다음 줄 5~9 …)
   · fps    : 1초에 몇 칸 (높을수록 빠름)
   · scale  : 크기 배율
   · blend  : "add" = 빛나는 합성(검은·회색 바탕이 사라짐), "normal" = 그대로
   · stack  : 두 칸을 위아래로 겹쳐 한 장면을 만드는 시트 (offset 만큼 뒤 칸을 dy 아래에)
   · flash  : 맞는 순간 화면 번쩍임 색 (없으면 생략)
   · use    : 어디에 쓸지 메모 (스킬 파일에서는 anim: "아이디" 로 연결)
   ───────────────────────────────────────── */
DATA.effectFrame = 96;   // 이펙트 그림 한 칸 크기 (px)

DATA.animations = {
  slash_cyan: {
    file: "slash_cyan", frames: [0, 5], fps: 20, scale: 1.2, blend: "add",
    use: "아군 기본 체술 공격, 검 베기",
  },
  slash_ice: {
    file: "slash_ice", frames: [0, 12], fps: 18, scale: 1.3, blend: "add",
    use: "결과선행 베기(요루) · 해부학 일격(사츠키) — 베고 산산조각",
  },
  slash_green: {
    file: "slash_green", frames: [0, 13], fps: 18, scale: 1.3, blend: "add",
    use: "발도(사츠키) — 교차 베기 후 폭발",
  },
  claw_red: {
    file: "claw_red", frames: [0, 22], fps: 24, scale: 1.4, blend: "add",
    use: "주령 할퀴기 공격 · 작품 완성(사츠키)",
  },
  burst_fire: {
    file: "burst_fire", frames: [0, 29], fps: 30, scale: 1.5, blend: "add",
    flash: "#ff3020",
    use: "흑섬 (임시 — 검붉은 번개 느낌으로 나중에 교체 추천)",
  },
  wind_blades: {
    file: "wind_blades", frames: [1, 27], fps: 24, scale: 1.6, blend: "add",
    use: "공간 베기(요루, 적 전체) — 0번 칸은 시트에 섞인 다른 그림이라 뺌",
  },
  tornado: {
    file: "tornado", frames: [0, 4], fps: 12, loop: 3, scale: 1.6, blend: "normal",
    stack: { offset: 5, dy: 70 },    // 윗줄(깔때기) 밑에 아랫줄(바닥 흙먼지)을 70px 내려 겹쳐 그림
    use: "태풍(사키, 적 전체)",
  },
  magic_circle: {
    file: "magic_circle", frames: [0, 13], fps: 16, scale: 1.3, blend: "add",
    use: "반환원(히로) · 영역전개 시전 연출 — 14·15번 칸은 부속 그림이라 뺌",
  },
  sparkle_swirl: {
    file: "sparkle_swirl", frames: [0, 17], fps: 20, scale: 1.2, blend: "add",
    use: "시간 인식 · 가속(요루), 버프 계열 공통",
  },
  vortex_dark: {
    file: "vortex_dark", frames: [0, 8], fps: 16, scale: 1.3, blend: "add",
    use: "주령의 상태이상 술식(공포·속박) — 검은 소용돌이",
  },
  domain_dome: {
    file: "domain_dome", frames: [0, 26], fps: 20, scale: 1.8, blend: "add", always: true,   // always: 영역전개 연출에 늘 쓰므로 전투마다 미리 불러옴
    flash: "#ffffff",
    use: "영역전개 공통 — 돔이 닫히는 연출",
  },
};

/* 스킬에 이펙트가 없을 때 기본값 */
DATA.animationDefaults = {
  allyAttack:  "slash_cyan",
  enemyAttack: "claw_red",
  skill:       "sparkle_swirl",
};
