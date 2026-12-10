/* ─────────────────────────────────────────
   소모품·중요 아이템 (임시)
   · use   : "field"(맵 메뉴에서만) | "battle"(전투에서만) | "both" | "none"
   · hp/mp/focus : 회복량 (숫자) — "30%" 처럼 쓰면 최대치의 비율
   · cure  : 풀어 주는 상태이상 이름 목록 (전투용, 전투 단계에서)
   · kind  : "key" 면 중요 아이템 (버릴 수 없음, 수량 표시 안 함)
   · icon  : assets/system/IconSet.png 의 칸 번호 (한 줄 16칸, 왼쪽 위 0)
   ───────────────────────────────────────── */
DATA.items = {
  painkiller:   { name: "진통제",       price: 50,  use: "both",   hp: 300,  icon: 176, desc: "체력을 300 회복한다." },
  bandage:      { name: "붕대",         price: 80,  use: "both",   hp: "30%", cure: ["curse"], icon: 177, desc: "체력을 30% 회복하고 저주를 푼다." },
  energy_drink: { name: "에너지 드링크", price: 120, use: "both",   focus: 20, mp: 30, icon: 178, desc: "집중 +20, 주력을 30 회복한다." },
  talisman:     { name: "부적",         price: 200, use: "battle", cure: ["fear", "ce_chaos"], icon: 186, desc: "공포와 주력 혼란을 푼다. (전투용)" },
  smoke_bomb:   { name: "연막탄",       price: 150, use: "battle", escape: true, icon: 190, desc: "확실히 도주한다. (전투용)" },
  tsumiki_bento: { name: "누나의 도시락", price: 0, use: "both", hp: "50%", mp: 60, icon: 176, desc: "계란말이가 달다. 체력 50%·주력 60 회복." },

  // ── 중요 아이템 ──
  student_id:   { name: "고전 학생증", kind: "key", icon: 229, desc: "도쿄 고전 학생증. 사진이 조금 흐릿하다." },
  strange_ticket: { name: "낡은 입장권", kind: "key", icon: 230, desc: "'상영 중'이라고 적힌 영화관 입장권. 날짜가 지워져 있다." },
};
