/* ─────────────────────────────────────────
   임무 (교실의 임무 게시판에 붙는다) — 1장: 2018년 6~9월 / 2장: 2018년 9~10월 / 3장: 10월 31일
   · 메인진행은 장을 넘어 이어진다: 1장 ①②③ = order 1~3, 2장 ①②③ = order 4~6, 3장 ①②③ = order 7~9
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
   · retreatTo: 포기(교문·후퇴)했을 때 돌아올 곳. 없으면 returnTo
   · takesDay : false 면 끝나도(포기해도) 날짜가 넘어가지 않음 (data/config 의 missionTakesDay 보다 우선)
   · chapter  : 몇 장 임무인지. 3장(시부야의 하룻밤)부터는 chapter 가 3 이상인 서브만 게시판에 붙음
   · silentClear : true 면 완료할 때 보상 결과 창을 띄우지 않음 (보상은 들어옴)
   · 같은 order 의 메인이 여럿이면 if 가 맞는 첫 것이 열림 (3장 OC 결말처럼)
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

  // ── 2장 메인 (2018년 9~10월) ──
  ch2_m1: {
    kind: "main", order: 4, name: "준1급 승급 심사", grade: "준1급",
    place: "사이타마 · 폐병원", client: "고죠 사토루 · 나나미 켄토(추천)",
    if: "장 >= 2",
    lockedHint: "1장이 끝났다. 하룻밤 자고 나면 9월이다.",
    desc: "승급 심사 실전. 폐병원에 자리 잡은 준1급 주령을 혼자 힘으로 처리할 것.\n감독관으로 나나미가 동행.",
    map: "mission_exam", pos: [7, 14], dir: "up", guests: ["nanami"],
    briefing: "ch2_m1_briefing", intro: "ch2_m1_intro", after: "ch2_m1_after",
    reward: { exp: 3000, yen: 15000, items: { talisman: 1 } },
    clearSet: { 승급_합격: true },
  },
  ch2_m2: {
    kind: "main", order: 5, name: "교토 자매교 교류회", grade: "특급(?)",
    place: "도쿄 고전 · 교류회 숲", client: "고죠 사토루 · 야가 학장",
    if: "공백기_일수 >= 1",
    lockedHint: "교류회는 다음 주. 하루 쉬면 당일이다.",
    desc: "교토 고전과의 단체전. 숲에 풀린 2급 주령을 먼저 처치한 쪽이 이긴다.\n…교토 쪽 분위기가 심상치 않다.",
    map: "mission_kyoto_forest", pos: [2, 14], dir: "right", guests: ["megumi", "kugisaki"], chant: "",
    briefing: "ch2_m2_briefing", intro: "ch2_m2_intro", after: "ch2_m2_after",
    reward: { exp: 4000, yen: 10000, items: { bandage: 3 } },
  },
  ch2_m3: {
    kind: "main", order: 6, name: "주태구상도 · 야소하치 다리", grade: "특급(?)",
    place: "사이타마 · 야소하치 다리 아래 강가", client: "고전 사무국",
    if: "공백기_일수 >= 3",
    lockedHint: "교류회 뒤, 10월. 공백기 3일째부터 다음 지령. 서브 임무와 수련으로 시간을 보내자.",
    desc: "다리 아래에서 실종이 잇따른다. 근처에서 특급 주물 '주태구상도'의 흔적.\n이타도리·노바라와 함께 간다.",
    map: "mission_yasohachi", pos: [1, 3], dir: "right", guests: ["itadori", "kugisaki"],
    briefing: "ch2_m3_briefing", intro: "ch2_m3_intro", after: "ch2_end",
    reward: { exp: 5000, yen: 20000 },
  },

  // ── 2장 OC 개인 서브 (공백기 1일째부터, 고른 OC 것만) — 끝내면 균열 하나 ──
  ch2_sub_satsuki: {
    kind: "sub", name: "가문의 첫 일", grade: "2급", gapDay: 1,
    place: "도쿄 · 뒷골목", client: "카게 가문",
    if: "메인진행 >= 5 && 선택OC == 1",
    desc: "가문에서 온 첫 의뢰. 상대는 주령이 아니라 사람이라고 한다.",
    map: "mission_town", pos: [1, 6], dir: "right", intro: "ch2_sub_satsuki",
    reward: { exp: 1500, yen: 8000 },
  },
  ch2_sub_yoru: {
    kind: "sub", name: "같은 하루", grade: "2급", gapDay: 1,
    place: "고전 근처 · 시민 공원", client: "고전 사무국",
    if: "메인진행 >= 5 && 선택OC == 2",
    desc: "공원의 주령 퇴치. 별일 아닌 임무다. …머리가 조금 아프다.",
    map: "mission_park", pos: [2, 9], dir: "right", intro: "ch2_sub_yoru",
    reward: { exp: 1500, yen: 6000 },
  },
  ch2_sub_saki: {
    kind: "sub", name: "도쿄 밖 온천 의뢰", grade: "2급", gapDay: 1,
    place: "군마 · 온천 마을 (기차로)", client: "온천 여관 주인",
    if: "메인진행 >= 5 && 선택OC == 3",
    desc: "도쿄 밖 온천 마을에서 온 의뢰. 기차로 두 시간.",
    map: "mission_train", pos: [1, 4], dir: "right", intro: "ch2_sub_saki",
    reward: { exp: 1500, yen: 9000, items: { energy_drink: 2 } },
  },
  ch2_sub_hiro: {
    kind: "sub", name: "나카무라 본가", grade: "2급", gapDay: 1,
    place: "치바 · 나카무라 본가", client: "나카무라 가문",
    if: "메인진행 >= 5 && 선택OC == 4",
    desc: "본가 창고에 주령이 산다는 연락. 오랜만에 집에 간다.",
    map: "mission_nakamura", pos: [6, 9], dir: "up", intro: "ch2_sub_hiro",
    reward: { exp: 1500, yen: 7000 },
  },

  // ── 2장 일반 서브 ──
  ch2_sub_station: {
    kind: "sub", name: "역 지하도의 주령", grade: "2급", gapDay: 0,
    place: "도쿄 · 역 지하도", client: "철도 회사",
    if: "메인진행 >= 4",
    desc: "막차 뒤 지하도에서 쥐 떼 같은 소리가 난다고 한다.",
    map: "mission_tunnel", pos: [1, 3], dir: "right",
    reward: { exp: 900, yen: 5000, items: { painkiller: 2 } },
  },
  ch2_sub_rooftop: {
    kind: "sub", name: "폐교 옥상의 주령", grade: "2급", gapDay: 2,
    place: "고전 근처 · 폐교", client: "고전 사무국",
    if: "메인진행 >= 5",
    desc: "예전 그 폐교. 이번엔 옥상에 더 큰 것이 자리 잡았다. (공백기 2일째부터)",
    map: "mission_school", pos: [7, 12], dir: "up",
    reward: { exp: 1100, yen: 6000, items: { talisman: 1 } },
  },


  // ── 3장 메인 (2018년 10월 31일, 시부야의 하룻밤) ──
  //  거점으로 돌아가지 않고 시부야 외곽의 임시 천막(shibuya_camp)으로 돌아온다. 날짜도 넘어가지 않는다.
  ch3_m1: {
    kind: "main", order: 7, chapter: 3, name: "시부야 · 장막", grade: "특급(?)",
    place: "도쿄 · 시부야역 일대", client: "고전 상층부 · 보조감독관 이지치",
    if: "장 >= 3",
    lockedHint: "2장이 끝났다. 하룻밤 자고 나면 10월 31일이다.",
    desc: "시부야역 일대에 일반인만 가두는 장막. 고죠 사토루 단독 투입.\n1학년과 함께 장막 바깥의 구조를 맡는다.",
    map: "mission_shibuya_street", pos: [1, 7], dir: "right", guests: ["itadori_s", "megumi_s"], chant: "",
    briefing: "ch3_m1_briefing", intro: "ch3_m1_intro", after: "ch3_m1_after",
    returnTo: { map: "shibuya_camp", pos: [6, 7], dir: "down" }, takesDay: false,
    reward: { exp: 6000, yen: 15000, items: { bandage: 2 } },
    clearSet: { 고죠_봉인: true },
  },
  // 메인 ② — 고른 OC 의 결말 (같은 order, 선택OC 로 하나만 열림)
  ch3_m2_satsuki: {
    kind: "main", order: 8, chapter: 3, name: "칼집 밖", grade: "?",
    place: "시부야 · 뒷골목", client: "—",
    if: "장 >= 3 && 선택OC == 1",
    lockedHint: "천막에서 숨을 고르자.",
    desc: "혼란을 틈타 카게 가문에서 사람이 왔다고 한다.\n마키 선배가 같이 가 준다.",
    map: "mission_shibuya_alley", pos: [1, 6], dir: "right", guests: ["maki"], chant: "",
    briefing: "ch3_m2_satsuki_briefing", intro: "ch3_m2_satsuki_intro", after: "ch3_m2_after",
    returnTo: { map: "shibuya_camp", pos: [6, 7], dir: "down" }, takesDay: false,
    reward: { exp: 7000, yen: 10000 },
    clearSet: { OC결말_봄: true },
  },
  ch3_m2_yoru: {
    kind: "main", order: 8, chapter: 3, name: "훔친 시간", grade: "?",
    place: "시부야역 · 지하 승강장", client: "—",
    if: "장 >= 3 && 선택OC == 2",
    lockedHint: "천막에서 숨을 고르자.",
    desc: "봉인된 고죠 선생님은 지하 5층에 있다고 한다.\n시간을 훔쳐서라도 꺼낸다.",
    map: "mission_shibuya_station", pos: [1, 6], dir: "right", guests: ["megumi_s"], chant: "",
    briefing: "ch3_m2_yoru_briefing", intro: "ch3_m2_yoru_intro", after: "ch3_m2_after",
    returnTo: { map: "shibuya_camp", pos: [6, 7], dir: "down" }, takesDay: false,
    reward: { exp: 7000, yen: 10000 },
    clearSet: { OC결말_봄: true },
  },
  ch3_m2_saki: {
    kind: "main", order: 8, chapter: 3, name: "안개 끝에서", grade: "?",
    place: "시부야 외곽 · 도쿄의 끝", client: "—",
    if: "장 >= 3 && 선택OC == 3",
    lockedHint: "천막에서 숨을 고르자.",
    desc: "1급 주술사로서 가장 위험한 구역을 맡는다.\n나나미 씨가 같이 간다.",
    map: "mission_shibuya_fog", pos: [1, 6], dir: "right", guests: ["nanami_s"], chant: "",
    briefing: "ch3_m2_saki_briefing", intro: "ch3_m2_saki_intro", after: "ch3_m2_after",
    returnTo: { map: "shibuya_camp", pos: [6, 7], dir: "down" }, takesDay: false,
    reward: { exp: 7000, yen: 18000 },
    clearSet: { OC결말_봄: true },
  },
  ch3_m2_hiro: {
    kind: "main", order: 8, chapter: 3, name: "되감을 수 없는 것", grade: "?",
    place: "시부야 · 무너진 빌딩", client: "—",
    if: "장 >= 3 && 선택OC == 4",
    lockedHint: "천막에서 숨을 고르자.",
    desc: "무너진 빌딩 안에 사람이 남아 있다.\n이타도리와 함께 간다.",
    map: "mission_shibuya_ruin", pos: [1, 7], dir: "right", guests: ["itadori_s"], chant: "",
    briefing: "ch3_m2_hiro_briefing", intro: "ch3_m2_hiro_intro", after: "ch3_m2_after",
    returnTo: { map: "shibuya_camp", pos: [6, 7], dir: "down" }, takesDay: false,
    reward: { exp: 7000, yen: 10000 },
    clearSet: { OC결말_봄: true },
  },
  // 메인 ③ — 마지막 막
  ch3_m3: {
    kind: "main", order: 9, chapter: 3, name: "마지막 막", grade: "특급",
    place: "시부야역 · 지하 5층", client: "—",
    if: "장 >= 3 && OC결말_봄",
    lockedHint: "천막에서 숨을 고르자.",
    desc: "메구미가 지하로 내려갔다는 연락이 끊겼다.\n23시. 다시 역으로.",
    map: "mission_shibuya_b5f", pos: [1, 6], dir: "right", guests: ["megumi_s"], chant: "",
    briefing: "ch3_m3_briefing", intro: "ch3_m3_intro", after: "ch3_end",
    returnTo: { map: "shibuya_camp", pos: [6, 7], dir: "down" }, takesDay: false, silentClear: true,
    reward: { exp: 0, yen: 0 },
  },

  // ═══════════ 4장 (진 루트: 후시구로 메구미) ═══════════
  // 메인은 장면에서 { mission: "start" } 로 바로 이어진다. 게시판은 후퇴·패배 뒤 다시 받을 때만 쓴다.
  ch4_m1: {
    kind: "main", order: 10, chapter: 4, name: "평온한 일상", grade: "—",
    place: "도쿄 고전", client: "—",
    if: "장 >= 4 && 평온_일수 >= 5",
    lockedHint: "…오늘은 그냥, 쉬어도 되지 않을까.",
    desc: "운동장 구석에서 칼날이 번쩍였다.\n누군가 이쪽을 보고 있다.",
    map: "ch4_grounds", pos: [13, 12], dir: "right", veil: false,
    intro: "ch4_m1_intro", after: "ch4_m1_after",
    returnTo: { map: "ch4_rooftop", pos: [6, 2], dir: "up" }, takesDay: false, silentClear: true,
    retreatTo: { map: "ch4_dorm", pos: [4, 4], dir: "down" },   // 교문에서 그만두면 기숙사로 (returnTo 는 다음 장면 자리)
    clearSet: { 칸야_정체공개: true },
    reward: { exp: 0, yen: 0 },
  },
  ch4_m2: {
    kind: "main", order: 11, chapter: 4, name: "같은 날의 반복", grade: "—",
    place: "도쿄 고전 · 6월 18일", client: "—",
    if: "장 >= 4",
    desc: "불러오는 중이에요~",
    map: "ch4_dorm", pos: [2, 3], dir: "down", veil: false,
    intro: "ch4_m2_intro", after: "ch4_m2_after",
    returnTo: { map: "ch4_dorm", pos: [2, 3], dir: "down" }, takesDay: false, silentClear: true,
    retreatTo: { map: "ch4_dorm", pos: [4, 4], dir: "down" },   // 교문에서 그만두면 기숙사로 (returnTo 는 다음 장면 자리)
    reward: { exp: 0, yen: 0 },
  },
  ch4_m3: {
    kind: "main", order: 12, chapter: 4, name: "그림자 속 시부야", grade: "—",
    place: "시부야", client: "—",
    if: "장 >= 4",
    desc: "시부야에서 기다릴게요.\n거긴 당신이 제일 싫어하는 무대잖아요.",
    map: "ch4_shadow_street", pos: [1, 7], dir: "right", veil: false,
    intro: "ch4_m3_intro", after: "ch4_ending",
    returnTo: { map: "stage_theater", pos: [7, 3], dir: "down" }, takesDay: false, silentClear: true,
    retreatTo: { map: "ch4_dorm", pos: [4, 4], dir: "down" },   // 교문에서 그만두면 기숙사로 (returnTo 는 다음 장면 자리)
    clearSet: { "4장_클리어": true },
    reward: { exp: 0, yen: 0 },
  },
  // 평온한 날들의 서브 (주령도 졸린 듯 약하다). 장막 없이 운동장 구석에서 바로 싸움
  ch4_s1: {
    kind: "sub", chapter: 4, name: "졸린 주령", grade: "4급",
    place: "고전 · 운동장 뒤", client: "고죠 사토루",
    if: "평온_일수 >= 1 && !임무중",
    desc: "운동장 뒤에서 하품하는 주령이 나왔대~ 심심하면 가 봐. (고죠)",
    map: "ch4_grounds", pos: [23, 12], dir: "left", veil: false, intro: "ch4_s1_intro",
    returnTo: { map: "ch4_grounds", pos: [23, 12], dir: "left" }, takesDay: false,
    reward: { exp: 400, yen: 1500 },
  },
  ch4_s2: {
    kind: "sub", chapter: 4, name: "한낮의 박쥐", grade: "4급",
    place: "고전 · 교문 앞", client: "츠미키",
    if: "평온_일수 >= 3 && !임무중",
    desc: "교문 앞 벚나무에 박쥐 같은 게 매달려 있어. 메구미, 시간 나면 봐 줄래? (츠미키)",
    map: "ch4_grounds", pos: [12, 15], dir: "down", veil: false, intro: "ch4_s2_intro",
    returnTo: { map: "ch4_grounds", pos: [12, 15], dir: "down" }, takesDay: false,
    reward: { exp: 600, yen: 2000, items: { tsumiki_bento: 1 } },
  },
};
