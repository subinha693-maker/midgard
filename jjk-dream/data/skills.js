/* ─────────────────────────────────────────
   스킬 목록 — 이름·설명·소모·쿨다운 (임시)
   · type : "체술" | "술식" | "흑섬" | "영역" | "패시브"
   · mp = 주력 소모, focus = 집중 소모, cooldown = 다시 쓰기까지 자기 행동 횟수
   · effects(실제 효과)는 2단계 전투에서 채운다. 지금은 메뉴 표시용.
   · anim : data/animations.js 의 이펙트 이름
   ───────────────────────────────────────── */
DATA.skills = {
  // ── 공통 ──
  attack:   { name: "공격", type: "체술", mp: 0, desc: "기본 공격.", anim: "slash_cyan" },
  kokusen:  { name: "흑섬", type: "흑섬", focus: 50, desc: "타격과 주력이 0.000001초 안에 겹치는 순간. 큰 피해.", anim: "burst_fire" },

  // ── 카게 사츠키 : 은기척골 ──
  ingi_hide:      { name: "은기척골", type: "술식", mp: 12, cooldown: 4, desc: "2턴 은신. 다음 공격 치명타 확정.", anim: "sparkle_swirl" },
  batto:          { name: "발도", type: "체술", mp: 6, desc: "칼집에서 단숨에 벤다. 은신 중이면 피해 2배.", anim: "slash_green" },
  anatomy_strike: { name: "해부학 일격", type: "체술", mp: 14, desc: "급소를 노려 방어를 무시한다.", anim: "slash_ice" },
  masterpiece:    { name: "작품 완성", type: "술식", mp: 40, desc: "은신 중에만. 초고피해, 처치하면 집중 +30.", anim: "claw_red" },
  domain_muon:    { name: "영역전개 · 무음묵화", type: "영역", mp: "all", focus: 100, desc: "3턴 내내 은신. 벨 때마다 피해 +30% 누적, 마지막 턴 치명타 확정.", anim: "domain_dome" },
  aesthetic:      { name: "미학", type: "패시브", desc: "치명타를 내면 집중 +10." },

  // ── 시라이 요루 : 시생연련 ──
  time_sense:   { name: "시간 인식", type: "술식", mp: 10, desc: "3턴 동안 회피·명중 대폭 상승.", anim: "sparkle_swirl" },
  accel:        { name: "가속", type: "술식", mp: 18, desc: "3턴 동안 행동 게이지 2배. 끝나면 뇌 부담.", anim: "sparkle_swirl" },
  result_first: { name: "결과선행 베기", type: "체술", mp: 16, desc: "회피할 수 없고 항상 먼저 닿는 베기.", anim: "slash_ice" },
  space_cut:    { name: "공간 베기", type: "술식", mp: 45, desc: "적 전체, 방어 무시. 체력 10% 소모 + 뇌 부담.", anim: "wind_blades" },
  domain_shiku: { name: "영역전개 · 시공단절", type: "영역", mp: "all", focus: 100, desc: "3턴 동안 준 피해를 쌓았다가 끝날 때 적 전체에 ×1.5로 폭발. 끝나면 큰 뇌 부담.", anim: "domain_dome" },

  // ── 니시우에 사키 : 천심우 ──
  rain:      { name: "천심우 · 비", type: "술식", mp: 16, desc: "3턴 동안 비. 아군 매 턴 소량 회복.", anim: "sparkle_swirl" },
  fog:       { name: "천심우 · 안개", type: "술식", mp: 16, desc: "3턴 동안 안개. 아군 회피 상승.", anim: "sparkle_swirl" },
  lightning: { name: "천심우 · 낙뢰", type: "술식", mp: 24, desc: "단일 고피해. 비가 오면 1.5배.", anim: "burst_fire" },
  flood:     { name: "천심우 · 홍수", type: "술식", mp: 38, desc: "적 전체 피해 + 속도 저하.", anim: "wind_blades" },
  typhoon:   { name: "천심우 · 태풍", type: "술식", mp: 60, desc: "적 전체 큰 피해. 전투당 1회.", anim: "tornado" },

  // ── 나카무라 히로 : 반환원 ──
  rewind_guard:   { name: "반환원", type: "술식", mp: 14, cooldown: 5, desc: "이번 턴에 받는 피해와 상태이상을 없던 일로.", anim: "magic_circle" },
  taunt:          { name: "도발", type: "체술", mp: 6, desc: "2턴 동안 적의 공격을 끌어온다.", anim: "magic_circle" },
  retrace:        { name: "되짚기", type: "술식", mp: 22, desc: "체력 30% 회복 + 해로운 상태 해제.", anim: "magic_circle" },
  counter_rewind: { name: "반격 회귀", type: "술식", mp: 30, desc: "되감는 동안 맞으면 그 피해만큼 돌려준다.", anim: "magic_circle" },
  auto_rewind:    { name: "생존 본능", type: "패시브", desc: "체력 25% 이하가 되면 전투당 1회 자동으로 반환원." },

  // ── 게스트 ──
  divergent_fist: { name: "경발", type: "체술", mp: 0, desc: "주먹보다 늦게 닿는 주력의 두 번째 충격.", anim: "slash_cyan" },
  guest_endure:   { name: "버티기", type: "체술", mp: 0, desc: "1턴 동안 받는 피해 감소.", anim: "magic_circle" },
  hairpin:        { name: "추침", type: "술식", mp: 20, desc: "박아 둔 못을 터뜨린다. 적 전체.", anim: "burst_fire" },
  resonance:      { name: "공명", type: "술식", mp: 30, desc: "짚인형에 못을 박아 멀리서 타격.", anim: "claw_red" },

  // ── 적 ──
  poison_sting:  { name: "독침", type: "체술", desc: "저주를 건다.", anim: "claw_red" },
  screech_fear:  { name: "괴성", type: "술식", desc: "공포를 건다.", anim: "vortex_dark" },
  bind_tentacle: { name: "촉수 휘감기", type: "체술", desc: "속박을 건다.", anim: "claw_red" },
  curse_bite:    { name: "저주 물기", type: "체술", desc: "저주를 건다.", anim: "claw_red" },
  petrify_gaze:  { name: "굳히는 눈", type: "술식", desc: "속박을 건다.", anim: "vortex_dark" },
  spear_thrust:  { name: "작살 찌르기", type: "체술", desc: "강한 찌르기.", anim: "slash_ice" },
  triple_bite:   { name: "세 번 물기", type: "체술", desc: "세 번 연속 공격.", anim: "claw_red" },
  wing_gust:     { name: "날개 돌풍", type: "술식", desc: "아군 전체 피해.", anim: "wind_blades" },
};
