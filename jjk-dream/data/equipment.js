/* ─────────────────────────────────────────
   장비 (임시)
   · slot  : "weapon"(주구) | "armor"(교복) | "accessory"(장신구)
   · stats : 더해지는 능력치 (atk 체술, mat 주력 출력, def 육체 강도, mdf 주력 방어, spd 속도, luk 운, hp, mp)
   · for   : 장착할 수 있는 무기 종류 (생략하면 누구나)
   ───────────────────────────────────────── */
DATA.equipment = {
  // ── 주구 ──
  katana_basic:  { name: "연습용 카타나", slot: "weapon", for: ["카타나"], stats: { atk: 14 }, price: 0, desc: "고전 비품 카타나." },
  sword_shirai:  { name: "시라이 가문 검", slot: "weapon", for: ["검"], stats: { atk: 22, spd: 4 }, price: 0, desc: "가문의 문장이 새겨진 검." },
  umbrella_tool: { name: "주구 · 우중객", slot: "weapon", for: ["우산 주구"], stats: { atk: 6, mat: 24 }, price: 0, desc: "주력을 머금은 검은 우산." },
  sword_old:     { name: "녹슨 가보", slot: "weapon", for: ["검"], stats: { atk: 16, def: 6 }, price: 0, desc: "멸문한 가문에 남은 유일한 검." },
  tool_mizuchi:  { name: "주구 · 물빛 비수", slot: "weapon", stats: { atk: 30, mat: 12, spd: 4 }, price: 2400, desc: "공원 화장실 괴담의 주령이 품고 있던 비수. 누구나 쓸 수 있다." },
  wooden_sword:  { name: "목검", slot: "weapon", for: ["검", "카타나"], stats: { atk: 8 }, price: 100, desc: "체육관에 굴러다니던 목검." },

  // ── 교복 ──
  uniform_tokyo: { name: "고전 교복", slot: "armor", stats: { def: 10, mdf: 8 }, price: 300, desc: "도쿄 고전 교복. 주력에 조금 강하다." },
  coat_free:     { name: "프리랜서 코트", slot: "armor", stats: { def: 8, mdf: 14 }, price: 400, desc: "비 냄새가 밴 긴 코트." },
  tracksuit:     { name: "체육복", slot: "armor", stats: { def: 6, spd: 6 }, price: 200, desc: "움직이기 편하다." },

  // ── 장신구 ──
  charm_luck:    { name: "행운 부적", slot: "accessory", stats: { luk: 12 }, price: 500, desc: "신사에서 산 부적. 효과는 꿈만큼 확실하다." },
  wristband:     { name: "손목 보호대", slot: "accessory", stats: { atk: 5, def: 5 }, price: 350, desc: "흔한 운동용품." },
};
