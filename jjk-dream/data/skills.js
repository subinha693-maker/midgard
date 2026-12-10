/* ─────────────────────────────────────────
   스킬 — 전부 데이터. 숫자·설명은 임시이니 마음대로 고치고 F5
   · type   : "체술" | "술식" | "흑섬" | "영역" | "패시브"   (전투 명령 메뉴가 이걸로 나뉨)
   · target : "enemy"(적 하나) "enemies"(적 전체) "self"(자신) "ally"(아군 하나) "allies"(아군 전체)
   · cost   : { mp: 숫자 또는 "all", focus: 숫자, hpPct: 최대 체력의 % }
   · formula: 피해 공식 (a = 쓰는 쪽, b = 맞는 쪽). 없으면 battle_config 의 기본 공식
              방어 무시 = b.def 를 빼지 않으면 됨
   · heal   : 회복량. "30%" = 최대 체력의 30%, 공식도 됨 ("a.mat * 2")
   · hits   : 몇 번 때리는지 (기본 1)
   · sureHit: true 면 빗나가지 않음 / crit: true 면 언제나 치명타
   · bonus  : [{ when: "조건", x: 배율 }]  조건에 맞으면 피해 × 배율
   · require: 이 조건일 때만 쓸 수 있음
       조건 쓰는 법:  "self:hidden" (내가 그 상태)  "target:curse" (상대가 그 상태)
                      "weather:rain" (그 날씨)  "hp<50%" (내 체력이 50% 미만)
   · states : [{ id: 상태, to: "target"|"self"|"allies"|"enemies", chance: 확률(기본 1), turns: 지속 }]
              (data/states.js 의 상태 이름)
   · cleanse: true 면 대상의 해로운 상태를 모두 푼다
   · gauge  : 맞은 대상의 행동게이지 즉시 증감 (예: -30)  / selfGauge : 내 게이지 증감
   · weather: { id: "rain", turns: 3 }  전장의 날씨를 바꿈 (하나만 유지, data/config/battle_config.js 의 DATA.weathers)
   · domain : 영역전개. { state, turns, stackDamage, lastTurnCrit, store, explodeRate, after }
   · perBattle : 전투당 쓸 수 있는 횟수 / cooldown : 쓴 뒤 자기 행동 몇 번 동안 못 씀
   · onKill : 이 스킬로 쓰러뜨리면 { focus: 30 }
   · learn  : 배우는 레벨 { satsuki: 5 }  (OC id → 레벨). 시작 레벨 이하면 처음부터 앎
   · anim   : data/animations.js 의 이펙트
   · sealed : 목록에는 보이지만 쓸 수 없음. 고르면 이 한 줄이 나옴 (4장 마허라가)
   · rescue : 동료 자동 행동이 '잠듦·가라앉음'(상태의 rescue) 걸린 아군에게 가장 먼저 쓰는 기술
   · targetLeader : 적이 쓸 때 파티 1번만 노림 / dispel : 대상의 좋은 상태를 지움
   ───────────────────────────────────────── */
const ALL_OC = (lv) => ({ satsuki: lv, yoru: lv, saki: lv, hiro: lv, megumi_true: lv });   // megumi_true = 4장 메구미

DATA.skills = {
  // ── 공통 ──
  attack:  { name: "공격", type: "체술", target: "enemy", desc: "기본 공격.", anim: "slash_cyan", learn: ALL_OC(1) },
  kokusen: { name: "흑섬", type: "흑섬", target: "enemy", cost: { focus: 50 }, formula: "a.atk * 5 - b.def", crit: true,
             desc: "타격과 주력이 0.000001초 안에 겹치는 순간. 언제나 치명타.", anim: "burst_fire", learn: ALL_OC(12) },

  // ── 카게 사츠키 : 은기척골 ──
  ingi_hide: { name: "은기척골", type: "술식", target: "self", cost: { mp: 12 }, cooldown: 4,
               states: [ { id: "hidden", to: "self", turns: 2 }, { id: "crit_next", to: "self" } ],
               desc: "2턴 동안 은신(표적 불가). 다음 공격은 치명타 확정.", anim: "sparkle_swirl", learn: { satsuki: 1 } },
  batto: { name: "발도", type: "체술", target: "enemy", cost: { mp: 6 }, formula: "a.atk * 2.4 - b.def",
           bonus: [ { when: "self:hidden", x: 2 } ],
           desc: "칼집에서 단숨에 벤다. 은신 중이면 피해 2배.", anim: "slash_green", learn: { satsuki: 5 } },
  anatomy_strike: { name: "해부학 일격", type: "체술", target: "enemy", cost: { mp: 14 }, formula: "a.atk * 2.6",
                    desc: "급소를 노려 방어를 무시한다.", anim: "slash_ice", learn: { satsuki: 10 } },
  masterpiece: { name: "작품 완성", type: "술식", target: "enemy", cost: { mp: 40 }, require: "self:hidden",
                 formula: "a.atk * 6 - b.def", onKill: { focus: 30 },
                 desc: "은신 중에만. 초고피해. 쓰러뜨리면 집중 +30.", anim: "claw_red", learn: { satsuki: 20 } },
  domain_muon: { name: "영역전개 · 무음묵화", type: "영역", target: "self", cost: { mp: "all", focus: 100 }, perBattle: 1,
                 domain: { state: "domain_muon", turns: 3, stackDamage: 0.3, lastTurnCrit: true },
                 desc: "3턴 내내 은신. 벨 때마다 피해 +30% 누적, 마지막 턴 치명타 확정.", anim: "domain_dome", learn: { satsuki: 40 } },
  aesthetic: { name: "미학", type: "패시브", passive: { onCritFocus: 10 },
               desc: "치명타를 내면 집중 +10.", learn: { satsuki: 1 } },

  // ── 시라이 요루 : 시생연련 ──
  time_sense: { name: "시간 인식", type: "술식", target: "self", cost: { mp: 10 },
                states: [ { id: "time_sense", to: "self", turns: 3 } ],
                desc: "3턴 동안 회피·명중 대폭 상승.", anim: "sparkle_swirl", learn: { yoru: 1 } },
  accel: { name: "가속", type: "술식", target: "self", cost: { mp: 18 },
           states: [ { id: "accel", to: "self", turns: 3 } ],
           desc: "3턴 동안 행동게이지 충전 ×2. 끝나면 뇌 부담.", anim: "sparkle_swirl", learn: { yoru: 5 } },
  result_first: { name: "결과선행 베기", type: "체술", target: "enemy", cost: { mp: 16 }, formula: "a.atk * 2.6 - b.def",
                  sureHit: true, gauge: -30,
                  desc: "회피할 수 없는 베기. 맞은 적의 행동게이지 -30.", anim: "slash_ice", learn: { yoru: 10 } },
  space_cut: { name: "공간 베기", type: "술식", target: "enemies", cost: { mp: 45, hpPct: 10 }, formula: "a.atk * 2.2 + a.mat",
               states: [ { id: "brain", to: "self", turns: 2 } ],
               desc: "적 전체, 방어 무시. 체력 10% 소모 + 뇌 부담.", anim: "wind_blades", learn: { yoru: 25 } },
  domain_shiku: { name: "영역전개 · 시공단절", type: "영역", target: "self", cost: { mp: "all", focus: 100 }, perBattle: 1,
                  domain: { state: "domain_shiku", turns: 3, store: true, explodeRate: 1.5, after: { state: "brain", turns: 4 } },
                  desc: "3턴 동안 준 피해를 쌓았다가 끝날 때 적 전체에 ×1.5로 폭발. 끝나면 큰 뇌 부담.", anim: "domain_dome", learn: { yoru: 40 } },

  // ── 니시우에 사키 : 천심우 (날씨는 하나만 유지) ──
  rain: { name: "천심우 · 비", type: "술식", target: "self", cost: { mp: 16 }, weather: { id: "rain", turns: 3 },
          desc: "3턴 동안 비. 아군이 자기 턴마다 체력 5% 회복.", anim: "sparkle_swirl", learn: { saki: 1 } },
  fog: { name: "천심우 · 안개", type: "술식", target: "self", cost: { mp: 16 }, weather: { id: "fog", turns: 3 },
         desc: "3턴 동안 안개. 아군 회피 상승.", anim: "sparkle_swirl", learn: { saki: 3 } },
  lightning: { name: "천심우 · 낙뢰", type: "술식", target: "enemy", cost: { mp: 24 }, formula: "a.mat * 3.2 - b.mdf",
               bonus: [ { when: "weather:rain", x: 1.5 } ],
               desc: "단일 고피해. 비가 오면 1.5배.", anim: "burst_fire", learn: { saki: 8 } },
  flood: { name: "천심우 · 홍수", type: "술식", target: "enemies", cost: { mp: 38 }, formula: "a.mat * 2.2 - b.mdf",
           states: [ { id: "slow", to: "target", turns: 3 } ],
           desc: "적 전체 피해 + 행동게이지 충전 ×0.5 (3턴).", anim: "wind_blades", learn: { saki: 18 } },
  typhoon: { name: "천심우 · 태풍", type: "술식", target: "enemies", cost: { mp: 60 }, formula: "a.mat * 4 - b.mdf", perBattle: 1,
             desc: "적 전체 큰 피해. 전투당 1회.", anim: "tornado", learn: { saki: 25 } },

  // ── 나카무라 히로 : 반환원 ──
  rewind_guard: { name: "반환원", type: "술식", target: "self", cost: { mp: 14 }, cooldown: 5,
                  states: [ { id: "rewind", to: "self" } ],
                  desc: "다음 내 턴까지 받는 피해와 상태이상을 없던 일로.", anim: "magic_circle", learn: { hiro: 1 } },
  taunt: { name: "도발", type: "체술", target: "self", cost: { mp: 6 },
           states: [ { id: "taunt", to: "self", turns: 2 } ],
           desc: "2턴 동안 적이 히로만 노린다.", anim: "magic_circle", learn: { hiro: 5 } },
  retrace: { name: "되짚기", type: "술식", target: "self", cost: { mp: 22 }, heal: "30%", cleanse: true,
             desc: "체력 30% 회복 + 해로운 상태 해제.", anim: "magic_circle", learn: { hiro: 10 } },
  counter_rewind: { name: "반격 회귀", type: "술식", target: "self", cost: { mp: 30 }, cooldown: 4,
                    states: [ { id: "counter_rewind", to: "self" } ],
                    desc: "다음 내 턴까지 피해를 없던 일로 하고, 그만큼 공격자에게 돌려준다.", anim: "magic_circle", learn: { hiro: 20 } },
  auto_rewind: { name: "생존 본능", type: "패시브", passive: { lowHpPct: 25, lowHpState: "rewind" },
                 desc: "체력이 25% 이하로 떨어질 공격을 받으면 전투당 1회 자동으로 반환원.", learn: { hiro: 1 } },

  // ── 게스트 (레벨 고정이라 learn 없음, data/actors/guests.js 의 skills 로 정함) ──
  divergent_fist: { name: "다이버전트 주먹", type: "체술", target: "enemy", formula: "a.atk * 1.4 - b.def", hits: 2,
                    desc: "주먹보다 늦게 닿는 주력의 두 번째 충격.", anim: "slash_cyan" },
  guest_endure: { name: "버티기", type: "체술", target: "self", states: [ { id: "endure", to: "self" } ],
                  desc: "다음 턴까지 받는 피해 감소.", anim: "magic_circle" },
  hairpin: { name: "추침", type: "술식", target: "enemies", cost: { mp: 20 }, formula: "a.mat * 1.8 - b.mdf",
             desc: "박아 둔 못을 터뜨린다. 적 전체.", anim: "burst_fire" },
  resonance: { name: "공명", type: "술식", target: "enemy", cost: { mp: 30 }, formula: "a.mat * 3 - b.mdf * 0.5",
               desc: "짚인형에 못을 박아 멀리서 타격.", anim: "claw_red" },

  // 메구미(꿈속 배역) — 식신 소환 서포터
  //  (4장의 메구미 megumi_true 도 같은 식신을 learn 으로 배운다)
  gyokuken: { name: "옥견", type: "술식", target: "enemy", cost: { mp: 16 }, formula: "a.mat * 2 - b.def",
              states: [ { id: "bleed", to: "target", turns: 3 } ], desc: "옥견을 불러 물어뜯게 한다. 출혈.", anim: "claw_red",
              learn: { megumi_true: 1 } },
  nue: { name: "누에", type: "술식", target: "enemy", cost: { mp: 22 }, formula: "a.mat * 2.2 - b.mdf",
         states: [ { id: "bind", to: "target", chance: 0.4 } ], desc: "날개 달린 식신의 전격. 속박을 걸 때가 있다.", anim: "wind_blades",
         learn: { megumi_true: 1 } },
  toad_shield: { name: "두꺼비", type: "술식", target: "ally", cost: { mp: 14 }, states: [ { id: "guard", to: "target" } ],
                 desc: "두꺼비가 아군 하나를 감싼다. 다음 차례까지 받는 피해 절반.", anim: "magic_circle", learn: { megumi_true: 1 } },
  // 나나미 켄토 — 고화력
  ratio_73: { name: "7:3", type: "술식", target: "enemy", cost: { mp: 24 }, formula: "a.atk * 3.2 - b.def * 0.5", crit: true,
              bonus: [ { when: "target hp<=30%", x: 1.5 } ],
              desc: "대상을 7:3으로 나눈 지점에 약점을 만들어 일격. 언제나 치명타, 적 체력 30% 이하면 더 아프다.", anim: "slash_ice" },
  overtime: { name: "시간 외 노동", type: "술식", target: "self", cost: { mp: 10 }, perBattle: 1,
              states: [ { id: "overtime", to: "self", turns: 3 } ], desc: "정시가 지났다. 3턴 동안 체술 ×1.3.", anim: "sparkle_swirl" },

  // 토도 아오이 (2장 교류회 게스트)
  todo_punch: { name: "근육의 대화", type: "체술", target: "enemy", formula: "a.atk * 2.4 - b.def",
                desc: "온 힘을 실은 주먹.", anim: "burst_fire" },
  boogie_woogie: { name: "부기우기", type: "술식", target: "enemy", cost: { mp: 20 }, sureHit: true, gauge: -60,
                   states: [ { id: "slow", to: "target", turns: 1 } ],
                   desc: "손뼉 한 번에 자리를 바꾼다. 적은 흐트러져 행동게이지 -60, 잠깐 느려진다.", anim: "sparkle_swirl" },

  // ── 적 ──
  mai_revolver: { name: "리볼버", type: "체술", target: "enemy", formula: "a.atk * 2.0 - b.def * 0.5", sureHit: true,
                  desc: "멀리서 쏜다. 빗나가지 않는다.", anim: "slash_cyan" },
  mai_construct: { name: "구축술식: 한 발", type: "술식", target: "enemy", formula: "a.mat * 4 - b.mdf", crit: true,
                   desc: "주력으로 만든 단 한 발의 탄환.", anim: "burst_fire" },
  miwa_batto: { name: "발도", type: "체술", target: "enemy", formula: "a.atk * 2.6 - b.def",
                desc: "간이영역 안에 들어온 것을 벤다.", anim: "slash_green" },
  miwa_domain: { name: "간이영역", type: "술식", target: "self", states: [ { id: "guard", to: "self" } ],
                 desc: "자신을 지키는 간이영역. 다음 차례까지 피해 절반.", anim: "magic_circle" },
  hanami_roots: { name: "나무뿌리", type: "술식", target: "enemies", formula: "a.mat * 1.4 - b.mdf",
                  states: [ { id: "bind", to: "target", chance: 0.3 } ], desc: "땅에서 솟은 뿌리. 아군 전체, 속박.", anim: "tornado" },
  hanami_field: { name: "꽃밭", type: "술식", target: "enemies", formula: "a.mat * 0.6",
                  states: [ { id: "slow", to: "target", turns: 3 } ], desc: "싸울 마음을 흐리게 하는 꽃밭. 아군 전체 속도 저하.", anim: "sparkle_swirl" },
  hanami_bud: { name: "저주의 싹", type: "술식", target: "enemy", formula: "a.mat * 2.6 - b.mdf * 0.5",
                states: [ { id: "curse", to: "target", chance: 0.7 } ], desc: "주력을 빨아들이는 싹을 심는다.", anim: "vortex_dark" },
  eso_wings: { name: "익체", type: "술식", target: "enemies", formula: "a.mat * 1.6 - b.mdf",
               states: [ { id: "bleed", to: "target", chance: 0.4 } ], desc: "피로 된 날개를 흩뿌린다.", anim: "claw_red" },
  rot_technique: { name: "부식", type: "술식", target: "enemy", formula: "a.mat * 2.2 - b.mdf * 0.5",
                   states: [ { id: "curse", to: "target", chance: 0.8 } ], desc: "피에 닿은 곳이 썩어 든다.", anim: "vortex_dark" },
  kechizu_spit: { name: "독혈", type: "체술", target: "enemy", formula: "a.atk * 1.8 - b.def",
                  states: [ { id: "bleed", to: "target", chance: 0.6 } ], desc: "썩은 피를 뱉는다.", anim: "claw_red" },
  idle_transfig: { name: "무위전변", type: "술식", target: "enemy", formula: "a.mat * 2.6",
                   states: [ { id: "curse", to: "target", chance: 0.7 } ], desc: "영혼의 형태를 만진다. 방어 무시 + 저주.", anim: "vortex_dark" },
  poison_sting:  { name: "독침", type: "체술", target: "enemy", formula: "a.atk * 1.6 - b.def",
                   states: [ { id: "curse", to: "target", chance: 0.5 } ], desc: "저주를 건다.", anim: "claw_red" },
  screech_fear:  { name: "괴성", type: "술식", target: "enemies", formula: "a.mat * 1.0 - b.mdf",
                   states: [ { id: "fear", to: "target", chance: 0.4 } ], desc: "아군 전체에 공포.", anim: "vortex_dark" },
  bind_tentacle: { name: "촉수 휘감기", type: "체술", target: "enemy", formula: "a.atk * 1.5 - b.def",
                   states: [ { id: "bind", to: "target", chance: 0.5 } ], desc: "속박을 건다.", anim: "claw_red" },
  curse_bite:    { name: "저주 물기", type: "체술", target: "enemy", formula: "a.atk * 2.2 - b.def",
                   states: [ { id: "curse", to: "target", chance: 0.6 } ], desc: "저주를 건다.", anim: "claw_red" },
  petrify_gaze:  { name: "굳히는 눈", type: "술식", target: "enemy", formula: "a.mat * 1.4 - b.mdf",
                   states: [ { id: "bind", to: "target", chance: 0.4 }, { id: "ce_chaos", to: "target", chance: 0.3 } ],
                   desc: "속박이나 주력 혼란을 건다.", anim: "vortex_dark" },
  spear_thrust:  { name: "작살 찌르기", type: "체술", target: "enemy", formula: "a.atk * 3 - b.def", desc: "강한 찌르기.", anim: "slash_ice" },
  triple_bite:   { name: "세 번 물기", type: "체술", target: "enemy", formula: "a.atk * 1.3 - b.def", hits: 3, desc: "세 번 연속 공격.", anim: "claw_red" },
  wing_gust:     { name: "날개 돌풍", type: "술식", target: "enemies", formula: "a.mat * 2 - b.mdf", desc: "아군 전체 피해.", anim: "wind_blades" },

  // ── 3장 ──
  // 요루의 마지막 술식 — data/troops.js 의 mahoraga_survive 에서만 (grantSkills, 3라운드부터)
  //  noAdapt: 마허라가의 적응을 무시 / setFlag: 쓰면 켜지는 변수 / endBattle: 쓰면 전투가 끝남(승리)
  yoru_final_cut: { name: "공간 베기 · 끝", type: "술식", target: "enemy", cost: { hpPct: 20 }, formula: "a.atk * 12 + a.mat * 4",
                    sureHit: true, crit: true, noAdapt: true, setFlag: "요루_공간베기", endBattle: true,
                    states: [ { id: "brain", to: "self", turns: 3 } ],
                    desc: "훔칠 시간이 남지 않은 머리로, 공간째 벤다. 적응할 틈을 주지 않는 일격.", anim: "wind_blades" },
  // 마키 (게스트)
  maki_polearm: { name: "언월도", type: "체술", target: "enemy", formula: "a.atk * 2.6 - b.def", sureHit: true,
                  desc: "주구를 크게 휘둘러 벤다. 빗나가지 않는다.", anim: "slash_green" },
  maki_sweep: { name: "휩쓸기", type: "체술", target: "enemies", formula: "a.atk * 1.6 - b.def",
                desc: "적 전체를 쓸어 버린다.", anim: "wind_blades" },
  // 적
  cu_curse_shot: { name: "주력탄", type: "술식", target: "enemy", formula: "a.mat * 2.2 - b.mdf", desc: "주력을 뭉쳐 쏜다.", anim: "burst_fire" },
  cu_bind_seal: { name: "봉인 부적", type: "술식", target: "enemy", states: [ { id: "ce_chaos", to: "target", turns: 2, chance: 0.6 } ],
                  formula: "a.mat * 1.2 - b.mdf", desc: "술식을 묶는 부적.", anim: "magic_circle" },
  g1_crush: { name: "짓누르기", type: "체술", target: "enemy", formula: "a.atk * 2.6 - b.def", desc: "무게로 짓누른다.", anim: "claw_red" },
  g1_roar: { name: "포효", type: "술식", target: "enemies", formula: "a.mat * 1.2 - b.mdf", states: [ { id: "fear", to: "target", chance: 0.4, turns: 2 } ],
             desc: "공포를 흩뿌리는 울음.", anim: "vortex_dark" },
  kage_needle: { name: "그림자 바늘", type: "체술", target: "enemy", formula: "a.atk * 1.8 - b.def", states: [ { id: "bleed", to: "target", turns: 3, chance: 0.6 } ],
                 desc: "소리 없이 꽂히는 바늘.", anim: "slash_ice" },
  kage_vanish: { name: "기척 지우기", type: "술식", target: "self", states: [ { id: "hidden", to: "self", turns: 1 }, { id: "crit_next", to: "self" } ],
                 desc: "기척을 지운다. 다음 공격은 급소.", anim: "sparkle_swirl" },
  kage_execution: { name: "가문의 처단", type: "체술", target: "enemy", formula: "a.atk * 3.6 - b.def", desc: "가문이 '실패작'에게 내리는 일격.", anim: "slash_cyan" },
  sea_tide: { name: "밀물", type: "술식", target: "enemies", formula: "a.mat * 1.6 - b.mdf", states: [ { id: "slow", to: "target", chance: 0.5, turns: 2 } ],
              desc: "어디선가 바닷물이 밀려든다.", anim: "tornado" },
  ruin_collapse: { name: "붕괴", type: "체술", target: "enemies", formula: "a.atk * 1.8 - b.def", desc: "천장이 무너져 내린다.", anim: "burst_fire" },
  mahoraga_blade: { name: "퇴마의 검", type: "체술", target: "enemy", formula: "a.atk * 3 - b.def", desc: "오른팔의 검. 주령에게는 필살.", anim: "slash_cyan" },
  mahoraga_wheel: { name: "법진 회전", type: "술식", target: "enemies", formula: "a.atk * 1.6 - b.def * 0.5", desc: "등 뒤의 법진이 돌며 주변을 휩쓴다.", anim: "magic_circle" },

  // ── 4장 (진 루트) — 후시구로 메구미 (megumi_true) · 십종영법 ──
  //  옥견·누에·두꺼비는 위의 것을 그대로. 영역전개는 메인 ③ 대사의 { learn: "domain_kangou" } 로 익힌다
  tatto: { name: "탈토", type: "술식", target: "allies", cost: { mp: 24 }, states: [ { id: "tatto", to: "target", turns: 3 } ],
           desc: "토끼 떼가 전장을 뒤덮는다. 3턴 동안 아군 전체 회피 ↑.", anim: "sparkle_swirl", learn: { megumi_true: 1 } },
  manzo: { name: "만상", type: "술식", target: "enemies", cost: { mp: 34 }, formula: "a.mat * 1.9 - b.mdf",
           states: [ { id: "slow", to: "target", chance: 0.6, turns: 2 } ], desc: "코끼리 식신의 물줄기. 적 전체 피해 + 속도 저하.", anim: "tornado",
           learn: { megumi_true: 1 } },
  daija: { name: "대사", type: "술식", target: "enemy", cost: { mp: 28 }, formula: "a.mat * 2.4 - b.def",
           states: [ { id: "bind", to: "target", chance: 0.7 } ], desc: "땅 밑에서 솟은 큰 뱀이 휘감는다. 높은 확률로 속박.", anim: "vortex_dark",
           learn: { megumi_true: 1 } },
  // 대사의 '원아'는 원작 이름 원록(圓鹿)으로 — 회복과 술식 해제를 맡는 사슴
  enroku: { name: "원록", type: "술식", target: "allies", cost: { mp: 40 }, heal: "22%", cleanse: true,
            desc: "둥근 사슴이 빛을 뿌린다. 아군 전체 체력 22% 회복 + 해로운 상태 해제.", anim: "sparkle_swirl", learn: { megumi_true: 1 } },
  // 마허라가: 목록에는 보이지만 쓰지 않는다 (sealed = 고르면 나오는 한 줄)
  mahoraga_call: { name: "팔악검 이계신장 마허라가", type: "술식", target: "enemy", sealed: "…이건, 이제 안 써.",
                   desc: "후루베 유라유라. — 이제 부르지 않는다.", learn: { megumi_true: 1 } },
  // 메인 ③ 3-4 에서 익힘 (learn 동작)
  domain_kangou: { name: "영역전개 · 감합암예정체", type: "영역", target: "self", cost: { mp: "all", focus: 100 }, perBattle: 1,
                   domain: { state: "domain_kangou", turns: 3 },
                   desc: "그림자가 가장자리까지 꽉 닫힌다. 3턴 동안 술식·체술 위력 ↑, 반드시 맞힌다.", anim: "vortex_dark" },
  // 최종전 마무리 — 메구미 + OC 넷의 합동 공격 (data/troops.js 의 grantSkills 로만)
  five_shadows: { name: "다섯 그림자", type: "술식", target: "enemy", formula: "a.mat * 9 + a.atk * 4", sureHit: true, crit: true, noAdapt: true,
                  desc: "다섯 개의 그림자가 하나로 겹친다.", anim: "vortex_dark" },

  // 4장 동료(OC)만 쓰는 구하기 기술 — rescue: 동료 자동 행동이 잠듦·가라앉음에 걸린 아군에게 가장 먼저 씀
  wake_up: { name: "흔들어 깨우기", type: "체술", target: "ally", rescue: true, cleanse: true,
             desc: "잠든 아군을 흔들어 깨운다 (해로운 상태 해제).", anim: "sparkle_swirl" },
  cover_megumi: { name: "감싸기", type: "체술", target: "ally", rescue: true, cleanse: true, states: [ { id: "guard", to: "target" } ],
                  desc: "아군 하나를 몸으로 감싼다. 해로운 상태를 풀고 다음 차례까지 받는 피해 절반.", anim: "magic_circle" },

  // ── 4장 적 ──
  shadow_needle: { name: "그림자 바늘", type: "체술", target: "enemy", formula: "a.atk * 1.9 - b.def", states: [ { id: "bleed", to: "target", turns: 3, chance: 0.5 } ],
                   desc: "그림자 속에서 날아오는 바늘.", anim: "slash_cyan" },
  shadow_vanish: { name: "그림자 숨기", type: "술식", target: "self", states: [ { id: "hidden", to: "self", turns: 1 } ],
                   desc: "사츠키의 은신을 흉내 낸다.", anim: "sparkle_swirl" },
  shadow_order: { name: "가문의 명령", type: "체술", target: "enemy", formula: "a.atk * 3.2 - b.def", desc: "명령을 이행하라.", anim: "slash_cyan" },
  rewind_dispel: { name: "되감아", type: "술식", target: "enemies", formula: "a.mat * 1.2 - b.mdf", dispel: true,
                   desc: "처음으로. 아군에게 걸린 좋은 상태를 지운다.", anim: "vortex_dark" },
  rewind_self: { name: "태어나기 전으로", type: "술식", target: "self", heal: "6%", desc: "상처를 되감는다.", anim: "sparkle_swirl" },
  frame_crush: { name: "빈 액자", type: "체술", target: "enemy", formula: "a.atk * 2.4 - b.def", desc: "사진 없는 액자가 덮쳐 온다.", anim: "claw_red" },
  faded_dog: { name: "바랜 옥견", type: "술식", target: "enemy", formula: "a.mat * 2 - b.def", desc: "색이 바랜 옥견.", anim: "claw_red" },
  faded_nue: { name: "바랜 누에", type: "술식", target: "enemies", formula: "a.mat * 1.3 - b.mdf", desc: "색이 바랜 누에의 전격.", anim: "wind_blades" },
  instead_of_you: { name: "당신 대신", type: "술식", target: "enemy", targetLeader: true, states: [ { id: "usurped", to: "target" } ], selfGauge: 40,
                    desc: "네 차례는 내가 대신 할게.", anim: "vortex_dark" },
  rest_now: { name: "넌 쉬어", type: "술식", target: "enemy", targetLeader: true, states: [ { id: "sleep", to: "target", turns: 3 } ],
              desc: "넌 쉬어. 지쳤잖아.", anim: "vortex_dark" },
  gear_crush: { name: "톱니 물기", type: "체술", target: "enemy", formula: "a.atk * 2.4 - b.def", desc: "톱니가 맞물린다.", anim: "claw_red" },
  chime: { name: "종소리", type: "술식", target: "enemies", formula: "a.mat * 1.5 - b.mdf", states: [ { id: "slow", to: "target", chance: 0.3, turns: 2 } ],
           desc: "땡—. 머리가 울린다.", anim: "magic_circle" },
  inner_wave: { name: "가라앉는 물결", type: "술식", target: "enemies", formula: "a.mat * 1.6 - b.mdf", desc: "검은 물이 차오른다.", anim: "vortex_dark" },
  inner_grasp: { name: "그림자 손", type: "체술", target: "enemy", formula: "a.atk * 2.6 - b.def", desc: "바닥에서 손이 뻗어 나온다.", anim: "claw_red" },
  inner_wheel: { name: "팔각 바퀴", type: "술식", target: "enemies", formula: "a.mat * 2.0 - b.mdf * 0.6", desc: "그림자 속에서 법진이 한 칸 돈다.", anim: "magic_circle" },
  sink: { name: "가라앉아", type: "술식", target: "enemy", targetLeader: true, states: [ { id: "sinking", to: "target", turns: 4 } ],
          desc: "여기가 제일 조용해.", anim: "vortex_dark" },
};
