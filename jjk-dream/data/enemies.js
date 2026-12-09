/* ─────────────────────────────────────────
   주령(적) 목록 — 임시 이름·임시 수치
   · 이름, 수치, 보상은 마음대로 고치고 F5
   · battler : 전투(프론트뷰) 일러스트  assets/enemies/battlers/<이름>.png
     scale   : 일러스트 크기 배율 (1 = 원본 크기). 화면은 816×624
     y       : 일러스트 세로 위치 보정(+는 아래로). 떠 있는 적은 -값
   · field   : 맵에서 돌아다니는 도트       assets/enemies/field/<이름>.png
   · stats   : hp=체력 mp=주력 atk=체술 mat=주력 출력 def=육체 강도
               mdf=주력 방어 spd=속도 luk=운
   · grade   : 등급 (표시용, 디버그 테스트 전투에서 "4급" 무리를 고를 때 씀)
   · skills  : 행동 패턴. [{ id: 스킬ID, rate: 가중치, if: "조건" }]
               조건에 맞는 것들 중에서 rate 비율로 무작위로 고름
               조건: "hp<50%" (자기 체력)  "turn>=3" (자기 행동 횟수)  "once" (전투당 한 번)
                     "ally<2" (살아 있는 같은 편 수)  — 여러 개는 && 로
   · exp, yen: 쓰러뜨리면 주는 경험치·엔 / drops: [{ item, chance }] 떨어뜨리는 아이템과 확률
   ───────────────────────────────────────── */
DATA.enemies = {
  wasp: {
    name: "벌레 주령", grade: "4급",
    battler: "wasp", scale: 1.6, y: -40, field: "bee",
    stats: { hp: 90, mp: 10, atk: 14, mat: 5, def: 6, mdf: 4, spd: 32, luk: 10 },
    exp: 8, yen: 30, drops: [ { item: "painkiller", chance: 0.2 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "poison_sting", rate: 2, if: "turn>=2" } ],
  },
  bat_demon: {
    name: "박쥐 주령", grade: "4급",
    battler: "bat_demon", scale: 1.8, y: -50, field: "gargoyle",
    stats: { hp: 120, mp: 20, atk: 16, mat: 10, def: 8, mdf: 8, spd: 28, luk: 12 },
    exp: 12, yen: 40, drops: [ { item: "bandage", chance: 0.25 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "screech_fear", rate: 2, if: "once" } ],
  },
  jellyfish: {
    name: "부유 해파리 주령", grade: "4급",
    battler: "jellyfish", scale: 1.7, y: -40, field: "jellyfish",
    stats: { hp: 110, mp: 40, atk: 8, mat: 18, def: 6, mdf: 14, spd: 18, luk: 8 },
    exp: 12, yen: 40, drops: [ { item: "energy_drink", chance: 0.15 } ],
    skills: [ { id: "attack", rate: 2 }, { id: "bind_tentacle", rate: 1 } ],
  },
  serpent: {
    name: "똬리 주령", grade: "3급",
    battler: "serpent", scale: 1.7, y: 20, field: "dragon_green",
    stats: { hp: 260, mp: 30, atk: 24, mat: 12, def: 16, mdf: 10, spd: 20, luk: 10 },
    exp: 25, yen: 80, drops: [ { item: "talisman", chance: 0.1 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "curse_bite", rate: 1 } ],
  },
  cockatrice: {
    name: "닭뱀 주령", grade: "3급",
    battler: "cockatrice", scale: 1.8, y: 10, field: "dragon_green",
    stats: { hp: 240, mp: 40, atk: 22, mat: 20, def: 12, mdf: 14, spd: 26, luk: 14 },
    exp: 28, yen: 90, drops: [ { item: "smoke_bomb", chance: 0.15 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "petrify_gaze", rate: 1 } ],
  },
  fishman: {
    name: "어인 주령", grade: "3급",
    battler: "fishman", scale: 1.6, y: 0, field: "fishman",
    stats: { hp: 300, mp: 30, atk: 28, mat: 10, def: 18, mdf: 10, spd: 22, luk: 10 },
    exp: 32, yen: 100, drops: [ { item: "painkiller", chance: 0.3 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "spear_thrust", rate: 1 } ],
  },
  cerberus: {
    name: "세 머리 개 주령", grade: "2급",
    battler: "cerberus", scale: 1.8, y: 0, field: "red_demon",
    stats: { hp: 650, mp: 60, atk: 38, mat: 20, def: 24, mdf: 18, spd: 30, luk: 16 },
    exp: 70, yen: 250, drops: [ { item: "talisman", chance: 0.3 } ],
    skills: [ { id: "attack", rate: 2 }, { id: "triple_bite", rate: 1 }, { id: "screech_fear", rate: 1 } ],
  },
  chimera: {
    name: "합성 주령", grade: "2급", boss: true,
    battler: "chimera", scale: 1.4, y: 0, field: "dragon_red",
    stats: { hp: 1400, mp: 120, atk: 44, mat: 36, def: 28, mdf: 24, spd: 26, luk: 20 },
    exp: 180, yen: 600, drops: [ { item: "talisman", chance: 1.0 } ],
    skills: [ { id: "attack", rate: 2 }, { id: "curse_bite", rate: 1 }, { id: "wing_gust", rate: 3, if: "hp<50%" } ],
  },

  // ── 1장 (2018년 6~9월) ──
  //  tint  : 일러스트에 덧입히는 색 (같은 그림을 다른 적으로 쓸 때)
  //  sprite: 일러스트가 없을 때 data/sprites.js 의 맵 도트를 크게 그려서 씀 (scale = 32px 기준 배율)
  haikyo_boss: {
    name: "폐건물의 주령", grade: "2급", boss: true,
    battler: "chimera", tint: "#b8a0c8", scale: 1.4, y: 0,
    stats: { hp: 2600, mp: 120, atk: 62, mat: 48, def: 34, mdf: 28, spd: 30, luk: 20 },
    exp: 420, yen: 1500, drops: [ { item: "bandage", chance: 1.0 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "curse_bite", rate: 2 }, { id: "wing_gust", rate: 3, if: "hp<50%" } ],
  },
  tokkyu: {
    name: "특급 주령", grade: "특급", boss: true,
    battler: "cerberus", tint: "#ff6a8a", scale: 2.0, y: 10,
    stats: { hp: 99999, mp: 999, atk: 140, mat: 120, def: 200, mdf: 200, spd: 60, luk: 50 },
    exp: 0, yen: 0,
    skills: [ { id: "attack", rate: 2 }, { id: "triple_bite", rate: 2 }, { id: "screech_fear", rate: 1, if: "once" } ],
  },
  kaihen: {
    name: "개변 인간", grade: "3급",
    battler: "fishman", tint: "#c9b4e8", scale: 1.5, y: 0,
    stats: { hp: 420, mp: 30, atk: 40, mat: 20, def: 22, mdf: 14, spd: 28, luk: 8 },
    exp: 45, yen: 120, drops: [ { item: "painkiller", chance: 0.3 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "spear_thrust", rate: 1 } ],
  },
  kaihen_big: {
    name: "부풀어 오른 개변 인간", grade: "2급",
    battler: "serpent", tint: "#b49ad8", scale: 1.7, y: 20,
    stats: { hp: 900, mp: 30, atk: 52, mat: 20, def: 26, mdf: 18, spd: 22, luk: 8 },
    exp: 90, yen: 260, drops: [ { item: "bandage", chance: 0.4 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "curse_bite", rate: 1 } ],
  },
  mahito: {
    name: "마히토", grade: "특급", boss: true,
    sprite: "mahito", scale: 7, y: 0,
    stats: { hp: 6000, mp: 400, atk: 70, mat: 90, def: 40, mdf: 50, spd: 46, luk: 40 },
    exp: 900, yen: 0,
    skills: [ { id: "attack", rate: 2 }, { id: "idle_transfig", rate: 2 }, { id: "curse_bite", rate: 1 } ],
  },
  toilet_ghost: {
    name: "화장실의 주령", grade: "2급", boss: true,
    battler: "jellyfish", tint: "#9fe0ff", scale: 2.2, y: -30,
    stats: { hp: 1800, mp: 200, atk: 40, mat: 60, def: 26, mdf: 34, spd: 32, luk: 20 },
    exp: 300, yen: 1200,
    skills: [ { id: "attack", rate: 2 }, { id: "bind_tentacle", rate: 2 }, { id: "screech_fear", rate: 1 } ],
  },
  tunnel_curse: {
    name: "터널의 저주", grade: "3급",
    battler: "bat_demon", tint: "#8a7a6a", scale: 2.0, y: -40,
    stats: { hp: 700, mp: 60, atk: 36, mat: 30, def: 20, mdf: 20, spd: 30, luk: 14 },
    exp: 120, yen: 500, drops: [ { item: "talisman", chance: 0.5 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "screech_fear", rate: 1 } ],
  },

  // ── 2장 (2018년 9~10월) ──
  //  face : 전투 일러스트 대신 초상화(assets/faces/<이름>.png)를 씀 (사람 상대, 임시 그림)
  hospital_ghost: {
    name: "병동의 망령", grade: "2급",
    battler: "jellyfish", tint: "#c8d8e8", scale: 1.9, y: -30, field: "hood_ghost",
    stats: { hp: 900, mp: 80, atk: 46, mat: 58, def: 26, mdf: 30, spd: 30, luk: 14 },
    exp: 110, yen: 300, drops: [ { item: "painkiller", chance: 0.3 } ],
    skills: [ { id: "attack", rate: 2 }, { id: "screech_fear", rate: 1 }, { id: "bind_tentacle", rate: 1 } ],
  },
  hospital_eye: {
    name: "눈알 주령", grade: "2급",
    battler: "bat_demon", tint: "#e8a0a0", scale: 1.9, y: -40, field: "eyeball",
    stats: { hp: 760, mp: 60, atk: 50, mat: 44, def: 22, mdf: 22, spd: 38, luk: 18 },
    exp: 100, yen: 280, drops: [ { item: "bandage", chance: 0.3 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "petrify_gaze", rate: 1 } ],
  },
  exam_boss: {
    name: "폐병원의 주령", grade: "준1급", boss: true,
    battler: "chimera", tint: "#9ac0b0", scale: 1.5, y: 0, field: "dark_mage",
    stats: { hp: 5200, mp: 300, atk: 78, mat: 70, def: 42, mdf: 38, spd: 40, luk: 24 },
    exp: 1200, yen: 3000, drops: [ { item: "talisman", chance: 1.0 } ],
    skills: [ { id: "attack", rate: 2 }, { id: "curse_bite", rate: 2 }, { id: "screech_fear", rate: 1, if: "once" },
              { id: "wing_gust", rate: 3, if: "hp<50%" } ],
  },
  forest_curse: {
    name: "숲에 풀린 주령", grade: "2급",
    battler: "wasp", tint: "#a8d080", scale: 1.8, y: -40, field: "beetle",
    stats: { hp: 820, mp: 40, atk: 54, mat: 30, def: 28, mdf: 22, spd: 40, luk: 14 },
    exp: 110, yen: 260, drops: [ { item: "painkiller", chance: 0.3 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "poison_sting", rate: 2 } ],
  },
  forest_serpent: {
    name: "숲의 똬리 주령", grade: "2급",
    battler: "serpent", tint: "#80a070", scale: 1.7, y: 20, field: "dragon_green",
    stats: { hp: 1100, mp: 40, atk: 58, mat: 30, def: 34, mdf: 24, spd: 30, luk: 12 },
    exp: 130, yen: 300, drops: [ { item: "bandage", chance: 0.3 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "curse_bite", rate: 1 } ],
  },
  mai: {
    name: "젠인 마이", grade: "교토 2학년",
    face: "mai", scale: 1, field: "girl_pink",
    stats: { hp: 2600, mp: 160, atk: 70, mat: 60, def: 34, mdf: 36, spd: 52, luk: 30 },
    exp: 500, yen: 0,
    skills: [ { id: "attack", rate: 2 }, { id: "mai_revolver", rate: 3 }, { id: "mai_construct", rate: 1, if: "hp<40% && once" } ],
  },
  miwa: {
    name: "미와 카스미", grade: "교토 2학년",
    face: "miwa", scale: 1, field: "girl_green",
    stats: { hp: 2800, mp: 140, atk: 76, mat: 40, def: 38, mdf: 32, spd: 48, luk: 26 },
    exp: 500, yen: 0,
    skills: [ { id: "attack", rate: 2 }, { id: "miwa_batto", rate: 2 }, { id: "miwa_domain", rate: 1, if: "once" } ],
  },
  hanami: {
    name: "하나미", grade: "특급", boss: true,
    face: "hanami", scale: 1.2,
    stats: { hp: 30000, mp: 800, atk: 110, mat: 120, def: 90, mdf: 90, spd: 50, luk: 40 },
    exp: 1500, yen: 0,
    skills: [ { id: "attack", rate: 2 }, { id: "hanami_roots", rate: 2 }, { id: "hanami_field", rate: 1, if: "once" },
              { id: "hanami_bud", rate: 2, if: "turn>=3" } ],
  },
  rot_curse: {
    name: "부식된 주령", grade: "2급",
    battler: "fishman", tint: "#a0a070", scale: 1.6, y: 0, field: "slime_green",
    stats: { hp: 1000, mp: 40, atk: 60, mat: 40, def: 30, mdf: 24, spd: 34, luk: 12 },
    exp: 140, yen: 320, drops: [ { item: "painkiller", chance: 0.3 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "kechizu_spit", rate: 1 } ],
  },
  river_curse: {
    name: "강가의 주령", grade: "2급",
    battler: "cockatrice", tint: "#7090c0", scale: 1.8, y: 10, field: "ice_ghost",
    stats: { hp: 900, mp: 60, atk: 56, mat: 50, def: 26, mdf: 30, spd: 40, luk: 16 },
    exp: 130, yen: 300, drops: [ { item: "energy_drink", chance: 0.2 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "petrify_gaze", rate: 1 } ],
  },
  eso: {
    name: "에소", grade: "특급(?)", boss: true,
    battler: "serpent", tint: "#c07070", scale: 1.8, y: 20, field: "red_demon",
    stats: { hp: 6500, mp: 300, atk: 82, mat: 90, def: 46, mdf: 44, spd: 42, luk: 26 },
    exp: 1400, yen: 2000,
    skills: [ { id: "attack", rate: 2 }, { id: "eso_wings", rate: 2 }, { id: "rot_technique", rate: 2, if: "turn>=2" } ],
  },
  kechizu: {
    name: "케치즈", grade: "특급(?)", boss: true,
    battler: "fishman", tint: "#90c070", scale: 1.6, y: 0, field: "slime_green",
    stats: { hp: 5200, mp: 200, atk: 76, mat: 70, def: 40, mdf: 36, spd: 36, luk: 20 },
    exp: 1100, yen: 1500,
    skills: [ { id: "attack", rate: 2 }, { id: "kechizu_spit", rate: 3 }, { id: "rot_technique", rate: 1, if: "ally<2" } ],
  },
  // 2장 서브용
  alley_user: {
    name: "주저사", grade: "2급(사람)",
    battler: "fishman", tint: "#6a6a7a", scale: 1.5, y: 0, field: "monk",
    stats: { hp: 1800, mp: 160, atk: 60, mat: 66, def: 30, mdf: 34, spd: 44, luk: 30 },
    exp: 400, yen: 2000,
    skills: [ { id: "attack", rate: 2 }, { id: "curse_bite", rate: 1 }, { id: "screech_fear", rate: 1 } ],
  },
  fog_curse: {
    name: "안개 속의 주령", grade: "2급",
    battler: "jellyfish", tint: "#e0e0f0", scale: 2.1, y: -30, field: "ice_ghost",
    stats: { hp: 1900, mp: 140, atk: 50, mat: 70, def: 30, mdf: 40, spd: 36, luk: 20 },
    exp: 420, yen: 1800,
    skills: [ { id: "attack", rate: 2 }, { id: "bind_tentacle", rate: 1 }, { id: "screech_fear", rate: 1 } ],
  },
  house_curse: {
    name: "빈집의 주령", grade: "2급",
    battler: "bat_demon", tint: "#b0a090", scale: 2.0, y: -40, field: "skeleton",
    stats: { hp: 1700, mp: 120, atk: 58, mat: 56, def: 30, mdf: 30, spd: 40, luk: 18 },
    exp: 400, yen: 1600,
    skills: [ { id: "attack", rate: 3 }, { id: "screech_fear", rate: 1 } ],
  },
  station_curse: {
    name: "지하도의 주령", grade: "2급",
    battler: "cerberus", tint: "#a0a0c0", scale: 1.6, y: 0, field: "rat",
    stats: { hp: 1500, mp: 60, atk: 60, mat: 30, def: 32, mdf: 24, spd: 38, luk: 14 },
    exp: 300, yen: 1400,
    skills: [ { id: "attack", rate: 2 }, { id: "triple_bite", rate: 1 } ],
  },
  // ── 3장 (2018년 10월 31일, 시부야) ──
  shibuya_curse: {
    name: "번화가의 주령", grade: "2급",
    battler: "fishman", tint: "#d08ac0", scale: 1.6, y: 0, field: "hood_ghost",
    stats: { hp: 1500, mp: 60, atk: 92, mat: 70, def: 50, mdf: 40, spd: 62, luk: 20 },
    exp: 260, yen: 500, drops: [ { item: "painkiller", chance: 0.3 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "curse_bite", rate: 1 } ],
  },
  shibuya_swarm: {
    name: "몰려든 주령", grade: "2급",
    battler: "bat_demon", tint: "#e0a060", scale: 1.8, y: -40, field: "bat",
    stats: { hp: 1100, mp: 40, atk: 86, mat: 60, def: 40, mdf: 36, spd: 80, luk: 24 },
    exp: 200, yen: 380, drops: [ { item: "bandage", chance: 0.3 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "screech_fear", rate: 1, if: "once" } ],
  },
  shibuya_kaihen: {
    name: "개변 인간", grade: "2급",
    battler: "fishman", tint: "#c9b4e8", scale: 1.5, y: 0, field: "skeleton",
    stats: { hp: 1300, mp: 30, atk: 96, mat: 30, def: 54, mdf: 30, spd: 54, luk: 10 },
    exp: 240, yen: 420, drops: [ { item: "painkiller", chance: 0.3 } ],
    skills: [ { id: "attack", rate: 3 }, { id: "spear_thrust", rate: 1 } ],
  },
  // 저주사 — 사람이라 일러스트 없음: battler 이름만 정해 두고, 그림이 없으면 맵 도트(sprite)를 크게 씀
  curse_user: {
    name: "저주사", grade: "저주사",
    battler: "curse_user", sprite: "ef_dark_mage", spriteScale: 7, field: "dark_mage",
    stats: { hp: 5200, mp: 300, atk: 96, mat: 120, def: 56, mdf: 70, spd: 70, luk: 40 },
    exp: 900, yen: 3000,
    skills: [ { id: "attack", rate: 2 }, { id: "cu_curse_shot", rate: 3 }, { id: "cu_bind_seal", rate: 1, if: "turn>=2" } ],
  },
  grade1_curse: {
    name: "1급 주령", grade: "1급", boss: true,
    battler: "chimera", tint: "#b0a0e0", scale: 1.5, y: 10, field: "eyeball",
    stats: { hp: 9000, mp: 300, atk: 118, mat: 100, def: 64, mdf: 60, spd: 58, luk: 30 },
    exp: 1600, yen: 4000, drops: [ { item: "talisman", chance: 1.0 } ],
    skills: [ { id: "attack", rate: 2 }, { id: "g1_crush", rate: 2 }, { id: "g1_roar", rate: 1, if: "once" }, { id: "wing_gust", rate: 1, if: "hp<50%" } ],
  },
  // 카게 가문 사람 (사츠키 결말) — 사람이라 일러스트 없음
  kage_retainer: {
    name: "카게 가문 수하", grade: "가문",
    battler: "kage_retainer", sprite: "ef_monk", spriteScale: 6, field: "monk",
    stats: { hp: 1400, mp: 80, atk: 100, mat: 40, def: 46, mdf: 40, spd: 90, luk: 40 },
    exp: 260, yen: 600,
    skills: [ { id: "attack", rate: 3 }, { id: "kage_needle", rate: 1 } ],
  },
  kage_envoy: {
    name: "카게 가문의 사자", grade: "가문", boss: true,
    battler: "kage_envoy", sprite: "ef_monk", spriteScale: 8, tint: "#9a90b0", field: "monk",
    stats: { hp: 7500, mp: 400, atk: 128, mat: 60, def: 60, mdf: 56, spd: 120, luk: 60 },
    exp: 2200, yen: 6000,
    skills: [ { id: "attack", rate: 2 }, { id: "kage_needle", rate: 2 }, { id: "kage_vanish", rate: 1, if: "turn>=2" },
              { id: "kage_execution", rate: 2, if: "hp<50%" } ],
  },
  // 요루 결말 — 역 지하의 주령
  subway_curse: {
    name: "지하 승강장의 주령", grade: "1급", boss: true,
    battler: "jellyfish", tint: "#80a0d0", scale: 2.2, y: -20, field: "ice_ghost",
    stats: { hp: 10000, mp: 400, atk: 110, mat: 120, def: 60, mdf: 66, spd: 66, luk: 30 },
    exp: 2200, yen: 5000,
    skills: [ { id: "attack", rate: 2 }, { id: "bind_tentacle", rate: 2 }, { id: "g1_roar", rate: 1, if: "once" }, { id: "rot_technique", rate: 1, if: "turn>=3" } ],
  },
  // 사키 결말 — 바닷물 냄새의 1급 주령
  sea_curse: {
    name: "바다 비린내의 주령", grade: "1급", boss: true,
    battler: "fishman", tint: "#60b0b0", scale: 1.9, y: 0, field: "fishman",
    stats: { hp: 11000, mp: 500, atk: 104, mat: 130, def: 58, mdf: 70, spd: 60, luk: 30 },
    exp: 2400, yen: 6000,
    skills: [ { id: "attack", rate: 2 }, { id: "sea_tide", rate: 2 }, { id: "triple_bite", rate: 1 } ],
  },
  // 히로 결말 — 무너진 건물의 주령 (버티기)
  ruin_curse: {
    name: "무너진 건물의 주령", grade: "특급(?)", boss: true,
    battler: "cerberus", tint: "#a08070", scale: 1.8, y: 10, field: "red_demon",
    stats: { hp: 30000, mp: 500, atk: 120, mat: 110, def: 80, mdf: 70, spd: 64, luk: 30 },
    exp: 2400, yen: 4000,
    skills: [ { id: "attack", rate: 2 }, { id: "g1_crush", rate: 2 }, { id: "ruin_collapse", rate: 1, if: "turn>=2" } ],
  },
  // 마허라가 (특급 식신) — adapt: 같은 속성(스킬의 elem, 없으면 체술/술식/흑섬)으로 맞을수록 피해가 줄어듦
  //   per : 한 번 더 맞을 때마다 줄어드는 비율 / min : 최소 배율
  mahoraga: {
    name: "팔악검 이계신장 마허라가", grade: "특급", boss: true,
    battler: "chimera", tint: "#f0eee0", scale: 1.7, y: 10, field: "gargoyle",
    stats: { hp: 99999, mp: 999, atk: 150, mat: 120, def: 110, mdf: 110, spd: 72, luk: 50 },
    adapt: { per: 0.25, min: 0.2 },
    exp: 3000, yen: 0,
    skills: [ { id: "attack", rate: 2 }, { id: "mahoraga_blade", rate: 3 }, { id: "mahoraga_wheel", rate: 1, if: "turn>=2" } ],
  },

};

/* 아직 짝이 없는 맵 도트 (assets/enemies/field/) — 나중에 적·NPC로 쓰기
   hood_ghost(붉은 눈 망령) eyeball(눈알 덩어리, 주령 느낌 강함) skeleton
   fire_spirit(불꽃 머리) ice_ghost monk dark_mage girl_pink girl_green
   flower_red flower_blue slime_blue slime_green bat rat scorpion beetle */
