/* ─────────────────────────────────────────
   원작 게스트 (장마다 합류, 레벨 고정, 스킬 3~4개). 수치는 임시.
   · 대사 파일에서 { join: "itadori" } / { leave: "itadori" }
   · ai : 동료 자동 행동 성향 (battle_config 의 allyAuto 가 켜져 있을 때, 파티 2번부터)
          { style: "attack"(공격만) | "support"(회복·강화 먼저) | "balanced"(기본), prefer: ["먼저 쓸 스킬ID", …] }
   ───────────────────────────────────────── */
DATA.guests = {
  itadori: {
    name: "이타도리 유지", sprite: "itadori", grade: "1학년", weaponType: "맨손",
    level: 12,
    stats: { hp: 1400, mp: 120, atk: 140, mat: 40, def: 90, mdf: 60, spd: 120, luk: 60 },
    skills: ["attack", "divergent_fist", "kokusen", "guest_endure"],
    ai: { style: "attack", prefer: ["divergent_fist"] },
    desc: "괴력의 1학년. 가끔 날짜를 헷갈린다.",
  },
  kugisaki: {
    name: "쿠기사키 노바라", sprite: "kugisaki", grade: "1학년", weaponType: "망치·못",
    level: 11,
    stats: { hp: 1100, mp: 160, atk: 100, mat: 120, def: 70, mdf: 80, spd: 100, luk: 70 },
    skills: ["attack", "hairpin", "resonance"],
    desc: "못과 짚인형을 쓰는 1학년.",
  },
  megumi: {
    name: "후시구로 메구미", sprite: "megumi", grade: "1학년", weaponType: "식신",
    level: 12,
    stats: { hp: 1200, mp: 220, atk: 90, mat: 130, def: 75, mdf: 90, spd: 110, luk: 60 },
    skills: ["attack", "gyokuken", "nue", "toad_shield"],
    ai: { style: "support" },
    desc: "말수 적은 1학년. 식신을 부르는 서포터.",
  },
  nanami: {
    name: "나나미 켄토", sprite: "nanami", grade: "1급", weaponType: "둔기",
    level: 30,
    stats: { hp: 2600, mp: 260, atk: 190, mat: 110, def: 130, mdf: 110, spd: 120, luk: 50 },
    skills: ["attack", "ratio_73", "overtime"],
    desc: "탈샐러리맨 1급 주술사. 정시 퇴근을 사랑한다.",
    ai: { style: "attack", prefer: ["ratio_73"] },
  },
  todo: {
    name: "토도 아오이", sprite: "todo", grade: "1급", weaponType: "맨손",
    level: 32,
    stats: { hp: 3000, mp: 200, atk: 210, mat: 90, def: 140, mdf: 100, spd: 130, luk: 60 },
    skills: ["attack", "todo_punch", "boogie_woogie", "kokusen"],
    desc: "교토 고전 3학년. 이상형을 묻는 남자. 손뼉 한 번으로 자리를 바꾼다.",
    ai: { style: "balanced", prefer: ["boogie_woogie"] },
  },
  // ── 3장 (시부야) — 원작 게스트의 시부야 시점 (이름·모습은 같고 레벨만 높음) ──
  itadori_s: {
    name: "이타도리 유지", sprite: "itadori", grade: "1학년", weaponType: "맨손",
    level: 26,
    stats: { hp: 2600, mp: 200, atk: 220, mat: 60, def: 130, mdf: 90, spd: 170, luk: 70 },
    skills: ["attack", "divergent_fist", "kokusen", "guest_endure"],
    ai: { style: "attack", prefer: ["divergent_fist"] },
    desc: "괴력의 1학년. 오늘 밤은 웃지 않는다.",
  },
  megumi_s: {
    name: "후시구로 메구미", sprite: "megumi", grade: "1학년", weaponType: "식신",
    level: 26,
    stats: { hp: 2200, mp: 360, atk: 150, mat: 200, def: 110, mdf: 130, spd: 160, luk: 70 },
    skills: ["attack", "gyokuken", "nue", "toad_shield"],
    ai: { style: "support" },
    desc: "말수 적은 1학년. 식신을 부르는 서포터.",
  },
  maki: {
    name: "젠인 마키", sprite: "maki", grade: "2학년", weaponType: "주구",
    level: 28,
    stats: { hp: 2800, mp: 0, atk: 240, mat: 0, def: 130, mdf: 70, spd: 180, luk: 60 },
    skills: ["attack", "maki_polearm", "maki_sweep", "guest_endure"],
    ai: { style: "attack", prefer: ["maki_polearm"] },
    desc: "주력이 없는 대신 주구를 다루는 2학년. 젠인 가문을 싫어한다.",
  },
  nanami_s: {
    name: "나나미 켄토", sprite: "nanami", grade: "1급", weaponType: "둔기",
    level: 34,
    stats: { hp: 3000, mp: 300, atk: 220, mat: 120, def: 150, mdf: 120, spd: 130, luk: 50 },
    skills: ["attack", "ratio_73", "overtime"],
    ai: { style: "attack", prefer: ["ratio_73"] },
    desc: "탈샐러리맨 1급 주술사. 오늘은 퇴근이 늦어진다.",
  },

  // ── 4장 (진 루트) — 메구미의 조각이 된 OC 넷. 고정 레벨 동료 (임무가 끝나도 빠지지 않음)
  //    스킬은 1~4장 OC 것을 그대로 + 구하기 기술(흔들어 깨우기·감싸기)
  satsuki_k: {
    name: "카게 사츠키", sprite: "satsuki", grade: "3급", weaponType: "카타나",
    level: 30,
    stats: { hp: 2300, mp: 330, atk: 250, mat: 90, def: 115, mdf: 80, spd: 215, luk: 180 },
    skills: ["attack", "ingi_hide", "batto", "anatomy_strike", "masterpiece", "kokusen", "aesthetic", "wake_up", "cover_megumi"],
    ai: { style: "attack", prefer: ["masterpiece", "batto"] },
    desc: "칼집 밖의 아이. 아름다운 쪽을 고른다.",
  },
  hiro_k: {
    name: "나카무라 히로", sprite: "hiro", grade: "2급", weaponType: "검",
    level: 30,
    stats: { hp: 3200, mp: 300, atk: 180, mat: 70, def: 200, mdf: 145, spd: 150, luk: 110 },
    skills: ["attack", "rewind_guard", "taunt", "retrace", "counter_rewind", "kokusen", "auto_rewind", "wake_up", "cover_megumi"],
    ai: { style: "support", prefer: ["taunt"] },
    desc: "되감을 처음이 없는 사람. 오늘 생긴 상처는 되감지 않는다.",
  },
  yoru_k: {
    name: "시라이 요루", sprite: "yoru", grade: "준1급", weaponType: "검",
    level: 30,
    stats: { hp: 2450, mp: 380, atk: 225, mat: 140, def: 130, mdf: 115, spd: 240, luk: 130 },
    skills: ["attack", "time_sense", "accel", "result_first", "space_cut", "kokusen", "cover_megumi"],
    ai: { style: "attack", prefer: ["result_first"] },
    desc: "마흔일곱 번의 아침을 기억하는 사람.",
  },
  saki_k: {
    name: "니시우에 사키", sprite: "saki", grade: "1급", weaponType: "우산 주구",
    level: 30,
    stats: { hp: 2200, mp: 580, atk: 110, mat: 265, def: 105, mdf: 165, spd: 155, luk: 140 },
    skills: ["attack", "rain", "fog", "lightning", "flood", "typhoon", "kokusen", "cover_megumi"],
    ai: { style: "balanced", prefer: ["lightning", "flood"] },
    desc: "안개 끝에서 돌아온 사람. 보수는 나중에 받는다.",
  },
};
