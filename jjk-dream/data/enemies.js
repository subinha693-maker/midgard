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
};

/* 아직 짝이 없는 맵 도트 (assets/enemies/field/) — 나중에 적·NPC로 쓰기
   hood_ghost(붉은 눈 망령) eyeball(눈알 덩어리, 주령 느낌 강함) skeleton
   fire_spirit(불꽃 머리) ice_ghost monk dark_mage girl_pink girl_green
   flower_red flower_blue slime_blue slime_green bat rat scorpion beetle */
