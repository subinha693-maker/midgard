/* ─────────────────────────────────────────
   적 무리 (전투 하나 = 무리 하나). 대사 파일에서 { battle: "무리ID" }
   · enemies : data/enemies.js 의 적 ID 목록 (화면 왼쪽부터)
   · exp, yen: 승리 보상. 안 적으면 적들(data/enemies.js)의 exp·yen 을 더한 값. 드롭은 적마다 따로 굴림
   · mode    : "normal"(보통) | "lose"(지는 전투) | "survive"(버티기 보스)
       lose    : turns 번 버티면 끝(승리 처리). 전멸해도 게임오버 없이 전투결과 2 로 이어감
       survive : turns 번 버티거나, 적 하나의 체력이 hpPct% 이하가 되면 끝(승리 처리)
       turns 는 파티 1번(고른 OC)의 행동 횟수로 센다
   · canEscape : false 면 도주 불가
   · bg      : 전투 배경 색 두 개 [위, 아래] (없으면 기본)
   ───────────────────────────────────────── */
DATA.troops = {
  // ── 4급 시험용 (디버그 메뉴 "4급 주령 테스트 전투") ──
  g4_wasps:  { name: "벌집 주령 셋", enemies: ["wasp", "wasp", "wasp"], mode: "normal" },
  g4_mixed:  { name: "4급 주령 무리", enemies: ["bat_demon", "wasp", "jellyfish"], mode: "normal" },
  g4_bats:   { name: "박쥐 주령 둘", enemies: ["bat_demon", "bat_demon"], mode: "normal" },

  test_wasps: {
    name: "벌집 주령 무리", enemies: ["wasp", "wasp"], mode: "normal", canEscape: true,
  },
  test_gojo_trial: {
    name: "고죠의 시험 (꿈속 주령)", enemies: ["bat_demon", "jellyfish", "serpent"], mode: "normal", canEscape: false,
  },
  // 이벤트 전투 옵션 예시
  test_lose:    { name: "지는 전투 시험", enemies: ["cerberus"], mode: "lose", turns: 3, canEscape: false },
  test_survive: { name: "버티기 보스 시험", enemies: ["chimera"], mode: "survive", turns: 5, hpPct: 50, canEscape: false },

  // ── 1장 ──
  //  tips : 튜토리얼 안내. 아군 차례마다 하나씩 대화창으로 나옴 ("글" 또는 { say: "이름", text: "글" })
  tutorial: { name: "숲의 벌레 주령", enemies: ["wasp", "wasp"], mode: "normal", canEscape: false,
    tips: [
      { say: "고죠", text: "【체술】 기본 공격이야. 주력 소모 없음. 일단 한 대 때려 봐." },
      { say: "고죠", text: "【술식】 주력을 써서 너만의 기술을. 강하지만 주력이 줄어드니까 아껴 쓰고." },
      { say: "고죠", text: "【방어】 다음 차례까지 받는 피해가 절반, 주력도 조금 돌아와. 위쪽 순서 막대로 적 차례를 보고 판단해." },
      { say: "고죠", text: "때리고 맞으면 '집중'이 쌓여. 가득 차면 흑섬이나 영역전개… 그건 나중에~" },
    ] },
  g3_haikyo:   { name: "폐건물의 주령들", enemies: ["serpent", "bat_demon"], mode: "normal" },
  g3_haikyo2:  { name: "폐건물의 주령들", enemies: ["cockatrice", "wasp", "wasp"], mode: "normal" },
  roppongi_boss: { name: "폐건물의 주령", enemies: ["haikyo_boss"], mode: "normal", canEscape: false, bg: ["#1a1424", "#3a2a3a"] },
  detention_g3:  { name: "소년원의 주령", enemies: ["fishman", "jellyfish"], mode: "normal" },
  detention_tokkyu: { name: "특급 주령", enemies: ["tokkyu"], mode: "lose", turns: 3, canEscape: false, bg: ["#2a0a14", "#4a1a24"] },
  sewer_kaihen:  { name: "개변 인간", enemies: ["kaihen", "kaihen"], mode: "normal" },
  sewer_kaihen2: { name: "개변 인간 무리", enemies: ["kaihen", "kaihen_big", "kaihen"], mode: "normal" },
  mahito_boss:   { name: "마히토", enemies: ["mahito"], mode: "survive", turns: 5, hpPct: 50, canEscape: false, bg: ["#101820", "#2a3a48"] },
  sub_school_g3: { name: "폐교의 3급 주령", enemies: ["serpent", "cockatrice"], mode: "normal", canEscape: false },
  sub_tunnel:    { name: "터널의 저주", enemies: ["tunnel_curse", "bat_demon"], mode: "normal", canEscape: false },
  sub_toilet:    { name: "화장실 괴담", enemies: ["toilet_ghost"], mode: "normal", canEscape: false },

  // ── 임무용 (data/missions.js · 임무 맵의 encounter) ──
  park_g4:   { name: "공원의 잔챙이", enemies: ["wasp", "bat_demon"], mode: "normal" },
};
