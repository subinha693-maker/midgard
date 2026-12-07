/* ─────────────────────────────────────────
   캐릭터 걷기 도트 연결표 (임시 그림)
   · 그림 파일: assets/characters/<파일>.png
     쯔꾸르 VX/MZ 1인 형식: 가로 3칸(걷기) × 세로 4줄(아래·왼·오른·위), 한 칸 32×32
     (화면에서는 48px 타일에 맞게 1.5배로 그림)
   · 다른 그림으로 바꾸려면 file 값만 고치고 F5
   · note 는 메모일 뿐 게임에 쓰이지 않음
   ───────────────────────────────────────── */
DATA.sprites = {
  // ── 고를 수 있는 OC (배역) ──
  satsuki:   { file: "satsuki",   note: "검은 단발 + 높은 깃 검은 교복. 암살형" },
  yoru:      { file: "yoru",      note: "푸른 머리 + 목도리 검사. 속도형" },
  saki:      { file: "saki",      note: "푸른 긴 머리 + 망토, 성인 느낌. 비·날씨" },
  hiro:      { file: "hiro",      note: "갈색 뻗친 머리 + 털 깃. 거친 생존형" },

  // ── 꿈의 주인 / 꿈꾸는 사람 ──
  kanya:     { file: "kanya",     note: "귀 달린 갈색 머리, 눈이 섬뜩함. 외형 미정 → 임시" },
  megumi:    { file: "megumi",    note: "짙은 뻗친 머리 + 남색 교복 (눈이 빨간 건 아쉬움)" },

  // ── 원작 캐릭터 ──
  itadori:   { file: "itadori",   note: "붉은 뻗친 머리" },
  kugisaki:  { file: "kugisaki",  note: "주황 머리" },
  gojo:      { file: "gojo",      note: "은백 뻗친 머리 + 남색 옷 (안대 없음)" },
  nanami:    { file: "nanami",    note: "금발, 차분히 감은 눈" },
  ijichi:    { file: "ijichi",    note: "안경 + 검은 정장" },
  todo:      { file: "todo",      note: "근육질 + 머리띠" },
  gakuganji: { file: "gakuganji", note: "대머리 + 수염 노인" },
  shoko:     { file: "shoko",     note: "갈색 긴 머리 (가운 대신 초록 옷)" },
  mahito:    { file: "mahito",    note: "회청색 긴 머리 (꿰맨 자국 없음)" },
  sukuna:    { file: "itadori",   note: "이타도리 그림 재사용 → 나중에 문신 색 덧칠" },
};
