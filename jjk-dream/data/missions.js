/* ─────────────────────────────────────────
   임무 (교실의 임무 게시판에 붙는다) — 1장: 2018년 6~9월
   · kind   : "main"(메인) / "sub"(서브)
   · order  : 메인만. 메인진행 + 1 번째 임무가 게시판에 열린다 (한 번에 하나)
   · if     : 이 조건일 때만 게시판에 붙음 (메인은 조건이 안 맞으면 '아직 지령이 없다' 줄과 lockedHint 가 보임)
   · gapDay : 서브만. 공백기(메인을 끝내고 다음 메인을 받기 전) 며칠째부터 붙는지
              → 공백기가 길어질수록 서브 임무가 늘어난다. 없으면 언제든 붙음
   · repeat : 서브만. true 면 끝내도 계속 붙음
   · name, grade(등급), place(장소), client(의뢰인), desc(설명) : 게시판에 보이는 글
   · map, pos, dir : 임무를 받으면 이동하는 필드 맵과 위치
   · guests : 임무 동안 함께하는 게스트 (출발할 때 합류, 돌아오면 모든 게스트가 빠짐)
   · veil   : false 면 장막을 치지 않음 (기본은 침)
   · chant  : 장막 영창 글 (없으면 data/config 의 veilChant, "" 면 글 없이)
   · briefing : 이동하기 전 거점에서 재생할 장면 / intro : 장막이 내려온 뒤 필드에서 재생할 장면
   · after  : 거점으로 돌아온 뒤 재생할 장면
   · reward : { exp, yen, items: { 아이템ID: 개수 } }
   · clearSet : 완료하면 바꿀 플래그 { 이름: 값 }
   · returnTo : 돌아올 곳 { map, pos, dir } (없으면 data/config 의 missionReturn)
   임무를 끝내는 것은 필드 맵의 이벤트 장면 안에서 { mission: "clear" } 한 줄.
   끝낸 횟수는 조건식에서 완료:ch1_m1 로 읽는다.
   ───────────────────────────────────────── */
DATA.missions = {
  // ── 1장 메인 ──
  ch1_m1: {
    kind: "main", order: 1, name: "롯폰기 폐건물", grade: "3급",
    place: "도쿄 · 롯폰기 폐빌딩", client: "고죠 사토루",
    if: "거점개방",
    desc: "철거 예정인 빌딩에 3급 주령 다수. 근원은 2급으로 추정.\n이타도리·노바라와 함께 간다.",
    map: "mission_roppongi", pos: [8, 14], dir: "up", guests: ["itadori", "kugisaki"],
    briefing: "ch1_m1_briefing", intro: "ch1_m1_intro", after: "ch1_m1_after",
    reward: { exp: 800, yen: 4000, items: { bandage: 2 } },
  },
  ch1_m2: {
    kind: "main", order: 2, name: "소년원의 특급 주령", grade: "특급(?)",
    place: "에이쇼 소년원", client: "보조감독관 이지치",
    if: "공백기_일수 >= 1",
    lockedHint: "롯폰기 건의 보고서를 쓰는 중이다. (하루 쉬면 다음 지령)",
    desc: "7월. 소년원 안에 정체불명의 '태아'. 구조 우선, 교전은 피할 것.\n1학년 전원 출동.",
    map: "mission_detention", pos: [7, 14], dir: "up", guests: ["itadori", "megumi"],
    briefing: "ch1_m2_briefing", intro: "ch1_m2_intro", after: "ch1_m2_after",
    reward: { exp: 1200, yen: 0 },
    clearSet: { 이타도리_사망: true },
  },
  ch1_m3: {
    kind: "main", order: 3, name: "준페이 사건", grade: "1급(?)",
    place: "가와사키 · 지하수로 → 사토미 고교", client: "나나미 켄토",
    if: "공백기_일수 >= 3",
    lockedHint: "7~8월, 공백기. 서브 임무와 수련으로 시간을 보내자. (공백기 3일째부터 9월 지령)",
    desc: "9월. 영화관 변사 사건. 시체는 사람의 형태를 잃었다.\n1급 주술사 나나미 켄토와 동행.",
    map: "mission_sewer", pos: [1, 6], dir: "right", guests: ["nanami"],
    briefing: "ch1_m3_briefing", intro: "ch1_m3_intro", after: "ch1_end",
    reward: { exp: 2500, yen: 12000 },
    clearSet: { 이타도리_부활: true },
  },

  // ── 1장 서브 (공백기 7~8월) ──
  sub_school: {
    kind: "sub", name: "고전 근처 폐교의 3급 주령", grade: "3급",
    place: "고전 근처 · 폐교", client: "고전 사무국",
    if: "메인진행 >= 2",
    desc: "고전에서 멀지 않은 폐교에 3급 주령이 자리 잡았다.",
    map: "mission_school", pos: [7, 12], dir: "up", intro: "sub_school_intro",
    reward: { exp: 500, yen: 2500 },
  },
  sub_tunnel: {
    kind: "sub", name: "상점가 터널의 저주", grade: "3급", gapDay: 1,
    place: "시모키타자와 · 상점가 지하 터널", client: "상점가 조합",
    if: "메인진행 >= 2",
    desc: "지하 터널을 지나면 뒤에서 발소리가 따라온다. (공백기 1일째부터)",
    map: "mission_tunnel", pos: [1, 3], dir: "right",
    reward: { exp: 600, yen: 3000, items: { talisman: 1 } },
  },
  sub_toilet: {
    kind: "sub", name: "공원 화장실 괴담", grade: "2급", gapDay: 2,
    place: "고전 근처 · 시민 공원", client: "근처 초등학생들",
    if: "메인진행 >= 2",
    desc: "세 번째 칸을 두드리면 대답이 돌아온다고 한다. 2급. 보상은 주구. (공백기 2일째부터)",
    map: "mission_park", pos: [2, 9], dir: "right",
    reward: { exp: 900, yen: 2000, items: { tool_mizuchi: 1 } },
  },
  s02: {
    kind: "sub", name: "주령 퇴치 (반복)", grade: "4급", repeat: true,
    place: "고전 근처 · 시민 공원", client: "고전 사무국",
    if: "메인진행 >= 1",
    desc: "공원에 다시 꼬인 잔챙이 주령을 정리한다. 몇 번이든 받을 수 있다.",
    map: "mission_park", pos: [2, 9], dir: "right",
    reward: { exp: 150, yen: 600 },
  },
};
