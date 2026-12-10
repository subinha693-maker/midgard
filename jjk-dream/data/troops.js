/* ─────────────────────────────────────────
   적 무리 (전투 하나 = 무리 하나). 대사 파일에서 { battle: "무리ID" }
   · enemies : data/enemies.js 의 적 ID 목록 (화면 왼쪽부터)
   · exp, yen: 승리 보상. 안 적으면 적들(data/enemies.js)의 exp·yen 을 더한 값. 드롭은 적마다 따로 굴림
   · mode    : "normal"(보통) | "lose"(지는 전투) | "survive"(버티기 보스)
       lose    : turns 번 버티면 끝(승리 처리). 전멸해도 게임오버 없이 전투결과 2 로 이어감
       survive : turns 번 버티거나, 적 하나의 체력이 hpPct% 이하가 되면 끝(승리 처리)
   · countBy : 버티기/지는 전투의 turns 를 무엇으로 셀지
       "round"(기본) = 살아 있는 모두가 한 번씩 행동하면 1  /  "leader" = 파티 1번 행동 수  /  "enemy" = 적 대장(첫 적) 행동 수
       (요루의 가속처럼 주인공만 빨리 움직여도 전투가 일찍 끝나지 않게 기본은 round)
   · canEscape : false 면 도주 불가
   · grantSkills : 이 전투에서만 생기는 스킬 [{ who: OCid, id: 스킬ID, fromRound: 몇 라운드부터, text: 열릴 때 글 }]
   · trackUse  : { 스킬ID: "변수" } 아군이 그 스킬을 쓴 횟수를 전투 뒤 변수에 적음 (같은 변수면 합계)
   · bg      : 전투 배경 색 두 개 [위, 아래] (없으면 기본)
   · grantSkills 의 who: "leader" = 파티 1번 / enemyHpBelow: 적 체력이 그 % 아래일 때부터
   · finisher : 마지막 일격 고정 { who: 캐릭터id | "leader", skill: 스킬ID, hint: 체력 1에서 멈출 때 글 }
                (정해진 사람·기술이 아니면 적이 체력 1에서 버팀. 그 사람이 쓰러지면 고정이 풀림)
   · clock    : 시계 기믹 (4장 태엽 주령) — 라운드마다 바늘이 돌고 end 에 닿으면 '불러오기'
                { end, perRound, speedPerLoop, maxPerRound, defPerLoop, minDef, loopVar, weakState, weakIf, text, after }
   · hpEvents : 적 체력이 below% 아래로 내려가면 한 번 [{ below, name, text(대사), banner, echo(배경 글), state: { to: "leader"|"allies"|"enemy", id, turns } }]
   · benchShift : 교대 방식이 "phase"(battle_config 의 bench)일 때, 출전 멤버를 이만큼 돌림
   · noSwap   : true 면 이 전투에서는 교대 명령이 없음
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
    name: "고죠의 시험", enemies: ["bat_demon", "jellyfish", "serpent"], mode: "normal", canEscape: false,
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
      { say: "고죠", text: "【방어】 다음 차례까지 받는 피해가 절반, 주력도 조금 돌아와. 적 머리 위 게이지가 꽉 차면 그 녀석 차례야. 보고 판단해." },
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

  // ── 2장 ──
  exam_g2:      { name: "병동의 주령들", enemies: ["hospital_ghost", "hospital_eye"], mode: "normal" },
  exam_g2b:     { name: "눈알 주령 둘", enemies: ["hospital_eye", "hospital_eye"], mode: "normal" },
  exam_boss:    { name: "폐병원의 주령", enemies: ["exam_boss"], mode: "normal", canEscape: false, bg: ["#0e1a18", "#2a3a34"] },
  kyoto_curse:  { name: "숲에 풀린 주령", enemies: ["forest_curse", "forest_curse"], mode: "normal" },
  kyoto_curse2: { name: "숲의 주령들", enemies: ["forest_serpent", "forest_curse"], mode: "normal" },
  kyoto_maimiwa: { name: "교토 고전 2학년", enemies: ["mai", "miwa"], mode: "normal", canEscape: false, bg: ["#14201a", "#2a4030"] },
  // 하나미: 5라운드 버티거나 체력을 50%까지 깎으면 고죠가 온다
  hanami_boss:  { name: "특급 주령 하나미", enemies: ["hanami"], mode: "survive", turns: 5, hpPct: 50, countBy: "round",
                  canEscape: false, bg: ["#0e1a0e", "#2a4a2a"] },
  yaso_rot:     { name: "부식된 주령", enemies: ["rot_curse", "river_curse"], mode: "normal" },
  yaso_rot2:    { name: "강가의 주령들", enemies: ["river_curse", "river_curse"], mode: "normal" },
  eso_kechizu:  { name: "에소 · 케치즈", enemies: ["eso", "kechizu"], mode: "normal", canEscape: false, bg: ["#0a0a18", "#24203a"] },
  sub_alley:    { name: "골목의 주저사", enemies: ["alley_user"], mode: "normal", canEscape: false, bg: ["#101018", "#2a2a3a"] },
  sub_fog:      { name: "안개 속의 주령", enemies: ["fog_curse"], mode: "normal", canEscape: false, bg: ["#c0c0d0", "#6a6a80"] },
  sub_house:    { name: "빈집의 주령", enemies: ["house_curse"], mode: "normal", canEscape: false },
  sub_park_day: { name: "공원의 주령", enemies: ["cerberus"], mode: "normal", canEscape: false },
  sub_station:  { name: "지하도의 주령", enemies: ["station_curse", "bat_demon"], mode: "normal", canEscape: false },
  sub_rooftop:  { name: "옥상의 주령", enemies: ["cockatrice", "hospital_eye"], mode: "normal", canEscape: false },


  // ── 3장 (시부야의 하룻밤) ──
  shibuya_g2:   { name: "번화가의 주령들", enemies: ["shibuya_curse", "shibuya_swarm"], mode: "normal" },
  shibuya_g2b:  { name: "몰려든 주령", enemies: ["shibuya_swarm", "shibuya_swarm", "shibuya_curse"], mode: "normal" },
  shibuya_kaihen: { name: "개변 인간 무리", enemies: ["shibuya_kaihen", "shibuya_kaihen"], mode: "normal" },
  shibuya_boss: { name: "저주사와 1급 주령", enemies: ["curse_user", "grade1_curse"], mode: "normal", canEscape: false, bg: ["#120a1e", "#3a1a3a"] },
  kage_retainers: { name: "카게 가문 수하", enemies: ["kage_retainer", "kage_retainer"], mode: "normal", canEscape: false },
  kage_boss:    { name: "카게 가문의 사자", enemies: ["kage_envoy", "kage_retainer"], mode: "normal", canEscape: false, bg: ["#0a0a12", "#24202e"] },
  yoru_boss:    { name: "지하 승강장의 주령", enemies: ["subway_curse", "shibuya_kaihen"], mode: "normal", canEscape: false, bg: ["#0a1018", "#1e2a3a"] },
  saki_boss:    { name: "바다 비린내의 주령", enemies: ["sea_curse", "shibuya_swarm"], mode: "normal", canEscape: false, bg: ["#0a1a1e", "#2a4a50"] },
  // 히로: 5라운드 버티거나 체력을 30%까지 깎으면 끝. 반환원·반격 회귀를 쓴 횟수를 '히로_되감기_사용' 에 적음 (trackUse)
  hiro_boss:    { name: "무너진 건물의 주령", enemies: ["ruin_curse"], mode: "survive", turns: 5, hpPct: 30, countBy: "round",
                  canEscape: false, trackUse: { rewind_guard: "히로_되감기_사용", counter_rewind: "히로_되감기_사용" }, bg: ["#1a1410", "#3a2a20"] },
  // 마허라가: 6라운드 버티면 스쿠나가 온다. 요루만 3라운드부터 '공간 베기 · 끝' (grantSkills, 쓰면 바로 끝)
  mahoraga_survive: { name: "마허라가", enemies: ["mahoraga"], mode: "survive", turns: 6, countBy: "round", canEscape: false,
                      grantSkills: [ { who: "yoru", id: "yoru_final_cut", fromRound: 3, text: "…아직, 한 번은 남았다. 「공간 베기 · 끝」" } ],
                      bg: ["#0a0a0a", "#2a2626"] },
  // ── 4장 (진 루트) ──
  calm_g1:     { name: "졸린 주령들", enemies: ["calm_wisp", "calm_bat"], mode: "normal" },
  calm_g2:     { name: "한낮의 주령", enemies: ["calm_bat", "calm_bat", "calm_wisp"], mode: "normal" },
  // 1-4: 마지막 일격은 사츠키 (그림자째 벤다)
  ch4_shade_g1: { name: "그림자 행인", enemies: ["shade_walker", "shade_crow"], mode: "normal" },
  ch4_shade_g2: { name: "교차로의 그림자들", enemies: ["shade_walker", "shade_walker", "shade_crow"], mode: "normal" },
  ch4_kage:    { name: "카게 가문의 그림자", enemies: ["kage_shadow"], mode: "normal", canEscape: false, bg: ["#0e0c16", "#2a2436"],
                 finisher: { who: "satsuki_k", hint: "그림자가 버틴다. …마지막 일격은 사츠키의 것." } },
  // 1-5: 히로가 메구미를 감싸며 받은 상처는 되감지 않는다
  ch4_frame:   { name: "빈 액자의 주령", enemies: ["frame_curse"], mode: "normal", canEscape: false, bg: ["#1a1418", "#3a3038"],
                 hpEvents: [ { below: 50, name: "히로", text: "…이건 남겨 둘게요." } ] },
  // 1-6: 빈 배역 — 당신 대신 · 넌 쉬어 (사츠키·히로가 깨워 줌)
  ch4_empty:   { name: "빈 배역 '후시구로 메구미'", enemies: ["empty_role"], mode: "normal", canEscape: false, bg: ["#2a1810", "#5a3018"],
                 hpEvents: [ { below: 50, name: "빈 배역", text: "넌 쉬어. 지쳤잖아." } ] },
  // 2-4: 시계. 바늘이 6시에 닿으면 불러오기(아군만 처음으로). 단서 셋이면 약점이 처음부터. 마지막은 요루의 결과선행 베기
  ch4_clock:   { name: "연출부의 태엽 주령", enemies: ["clock_curse"], mode: "normal", canEscape: false, bg: ["#1a140a", "#4a3a1a"],
                 clock: { end: 6, perRound: 1, speedPerLoop: 0.2, maxPerRound: 2, defPerLoop: 0.06, minDef: 0.5, loopVar: "반복_횟수",
                          weakState: "clock_weak", weakIf: "반복_단서_시계탑 && 반복_단서_태엽 && 반복_단서_선행",
                          text: "불러오는 중이에요~", after: "처음으로 돌아왔다. …태엽의 상처는 그대로다." },
                 finisher: { who: "yoru_k", skill: "result_first", hint: "종이 울리려고 몸을 떤다. …요루, 한 박자 먼저!" } },
  // 3-5: 내면 주령 1단계 — 메구미 + OC 셋 (넷째는 교대)
  ch4_inner1:  { name: "내면 주령", enemies: ["shadow_echo_a", "inner_curse", "shadow_echo_b"], mode: "normal", canEscape: false, bg: ["#06060c", "#1a1a2a"],
                 hpEvents: [ { below: 75, echo: "롯폰기 폐건물" }, { below: 50, echo: "교류회의 숲" }, { below: 25, echo: "할로윈의 플랫폼" } ] },
  // 3-5: 2단계 — 가라앉아 · 30% 아래에서 흰빛 너머의 목소리 · 마지막은 다섯 그림자
  ch4_inner2:  { name: "사라지고 싶은 마음", enemies: ["inner_curse2"], mode: "normal", canEscape: false, bg: ["#000000", "#14142a"], benchShift: 1,
                 hpEvents: [ { below: 30, name: "？？？", text: "후시구로! 거기 있지! 안 놓을 거야!", banner: "흰빛 너머의 목소리 — 영역의 그림자가 짙어진다", state: { to: "leader", id: "itadori_voice" } } ],
                 grantSkills: [ { who: "leader", id: "five_shadows", enemyHpBelow: 15, text: "다섯 개의 그림자가 겹친다 — 「다섯 그림자」" } ],
                 finisher: { who: "leader", skill: "five_shadows", hint: "그림자가 버틴다. …다섯이 함께." } },
  // ── 임무용 (data/missions.js · 임무 맵의 encounter) ──
  park_g4:   { name: "공원의 잔챙이", enemies: ["wasp", "bat_demon"], mode: "normal" },
};
