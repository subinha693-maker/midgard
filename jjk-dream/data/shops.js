/* ─────────────────────────────────────────
   상점
   · goods : 파는 물건 목록. "아이템ID" 또는 { item, if, price, new }
       if    : 이 조건일 때만 진열 (진행도에 따라 물건이 늘어남)
       price : 정가 대신 이 값 (없으면 data/items.js · equipment.js 의 price)
       new   : 이 조건일 때 이름을 초록색으로 (새로 들어온 물건 표시)
   · 대사 파일에서 { shop: "kogen" } 로 연다. 팔 때 값 = 정가 × data/config 의 sellRate
   ───────────────────────────────────────── */
DATA.shops = {
  kogen: {
    name: "보조감독관 비품 창고",
    goods: [
      "painkiller",
      "bandage",
      "energy_drink",
      "wooden_sword",
      { item: "talisman",     if: "메인진행 >= 1", new: "메인진행 == 1" },
      { item: "smoke_bomb",   if: "메인진행 >= 1", new: "메인진행 == 1" },
      { item: "tracksuit",    if: "메인진행 >= 1", new: "메인진행 == 1" },
      { item: "uniform_tokyo", if: "메인진행 >= 2", new: "메인진행 == 2" },
      { item: "wristband",    if: "메인진행 >= 2", new: "메인진행 == 2" },
      { item: "charm_luck",   if: "메인진행 >= 3 || 회차 >= 2", new: "메인진행 == 3" },
    ],
  },
};
