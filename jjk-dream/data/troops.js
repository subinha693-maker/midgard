/* ─────────────────────────────────────────
   적 무리 (전투 하나 = 무리 하나). 대사 파일에서 { battle: "무리ID" }
   · enemies : data/enemies.js 의 적 ID 목록 (화면 왼쪽부터)
   · mode    : "normal" | "lose"(지는 전투) | "survive"(버티기)  — 2단계에서 동작
   ───────────────────────────────────────── */
DATA.troops = {
  test_wasps: {
    name: "벌집 주령 무리", enemies: ["wasp", "wasp"], mode: "normal", canEscape: true,
  },
  test_gojo_trial: {
    name: "고죠의 시험 (꿈속 주령)", enemies: ["bat_demon", "jellyfish", "serpent"], mode: "normal", canEscape: false,
  },
};
