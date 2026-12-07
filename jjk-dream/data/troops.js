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

  // ── 임무용 (data/missions.js · 임무 맵의 encounter) ──
  m01_boss:  { name: "종을 치는 주령", enemies: ["jellyfish", "serpent", "jellyfish"], mode: "normal", canEscape: false,
               bg: ["#1c1030", "#3a2440"] },
  m02_boss:  { name: "종점의 주령", enemies: ["fishman", "cockatrice"], mode: "normal", canEscape: false },
  park_g4:   { name: "공원의 잔챙이", enemies: ["wasp", "bat_demon"], mode: "normal" },
  park_bench:{ name: "벤치에 들러붙은 주령", enemies: ["jellyfish", "jellyfish"], mode: "normal" },
  park_g3:   { name: "공원 깊은 곳의 주령", enemies: ["serpent", "bat_demon", "serpent"], mode: "normal", canEscape: false },
};
