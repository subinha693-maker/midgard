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
};
