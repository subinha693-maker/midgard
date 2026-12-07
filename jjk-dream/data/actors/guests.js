/* ─────────────────────────────────────────
   원작 게스트 (장마다 합류, 레벨 고정, 스킬 3~4개). 수치는 임시.
   · 대사 파일에서 { join: "itadori" } / { leave: "itadori" }
   ───────────────────────────────────────── */
DATA.guests = {
  itadori: {
    name: "이타도리 유지", sprite: "itadori", grade: "1학년", weaponType: "맨손",
    level: 12,
    stats: { hp: 1400, mp: 120, atk: 140, mat: 40, def: 90, mdf: 60, spd: 120, luk: 60 },
    skills: ["attack", "divergent_fist", "kokusen", "guest_endure"],
    desc: "괴력의 1학년. 꿈속의 그는 가끔 날짜를 헷갈린다.",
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
    desc: "이 꿈의 주인이 연기하는 배역. 식신을 부르는 서포터.",
  },
  nanami: {
    name: "나나미 켄토", sprite: "nanami", grade: "1급", weaponType: "둔기",
    level: 30,
    stats: { hp: 2600, mp: 260, atk: 190, mat: 110, def: 130, mdf: 110, spd: 120, luk: 50 },
    skills: ["attack", "ratio_73", "overtime"],
    desc: "탈샐러리맨 1급 주술사. 정시 퇴근을 사랑한다.",
  },
};
