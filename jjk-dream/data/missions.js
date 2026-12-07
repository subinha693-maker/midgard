/* ─────────────────────────────────────────
   임무 (교실의 임무 게시판에 붙는다)
   · kind   : "main"(메인) / "sub"(서브)
   · order  : 메인만. 메인진행 + 1 번째 임무가 게시판에 열린다 (한 번에 하나)
   · if     : 이 조건일 때만 게시판에 붙음 (메인은 조건이 안 맞으면 '아직 지령이 없다' 줄과 lockedHint 가 보임)
   · gapDay : 서브만. 공백기(메인을 끝내고 다음 메인을 받기 전) 며칠째부터 붙는지
              → 공백기가 길어질수록 서브 임무가 늘어난다. 없으면 언제든 붙음
   · repeat : 서브만. true 면 끝내도 계속 붙음
   · name, grade(등급), place(장소), client(의뢰인), desc(설명) : 게시판에 보이는 글
   · map, pos, dir : 임무를 받으면 이동하는 필드 맵과 위치
   · veil   : false 면 장막을 치지 않음 (기본은 침)
   · chant  : 장막 영창 글 (없으면 data/config 의 veilChant, "" 면 글 없이)
   · briefing : 이동하기 전 거점에서 재생할 장면 / intro : 장막이 내려온 뒤 필드에서 재생할 장면
   · after  : 거점으로 돌아온 뒤 재생할 장면
   · reward : { exp, yen, items: { 아이템ID: 개수 } }
   · clearSet : 완료하면 바꿀 플래그 { 이름: 값 }
   · returnTo : 돌아올 곳 { map, pos, dir } (없으면 data/config 의 missionReturn)
   임무를 끝내는 것은 필드 맵의 이벤트 장면 안에서 { mission: "clear" } 한 줄.
   끝낸 횟수는 조건식에서 완료:m01 로 읽는다.
   ───────────────────────────────────────── */
DATA.missions = {
  // ── 메인 ──
  m01: {
    kind: "main", order: 1, name: "폐교에 고인 저주", grade: "4급",
    place: "사이타마 · 폐교된 중학교", client: "보조감독관 이지치",
    desc: "몇 년 전 문을 닫은 학교에서 밤마다 종소리가 난다고 한다.\n4급 주령 다수. 첫 임무이니 무리하지 말 것.",
    map: "mission_school", pos: [7, 12], dir: "up",
    briefing: "m01_briefing", intro: "m01_intro", after: "m01_after",
    reward: { exp: 600, yen: 3000, items: { talisman: 1 } },
  },
  m02: {
    kind: "main", order: 2, name: "돌아오지 않는 버스", grade: "3급",
    place: "도쿄 · 종점 정류장", client: "고죠 사토루",
    if: "공백기_일수 >= 2",
    lockedHint: "고죠 선생님이 '다음 건은 좀 쉬고 나서~' 라고 했다. (공백기 2일째부터)",
    desc: "막차를 탄 승객이 종점에 내리지 않는다. 원인을 찾아라.\n(임시: 필드 맵은 폐교를 빌려 씀)",
    map: "mission_school", pos: [7, 12], dir: "up",
    intro: "m02_intro",
    reward: { exp: 1500, yen: 6000 },
  },

  // ── 서브 (언제든) ──
  s01: {
    kind: "sub", name: "밤 공원의 소문", grade: "4급",
    place: "고전 근처 · 시민 공원", client: "근처 주민",
    desc: "공원 벤치에 앉으면 어깨가 무거워진다는 소문. 4급 주령으로 보인다.",
    map: "mission_park", pos: [2, 9], dir: "right",
    intro: "s01_intro",
    reward: { exp: 250, yen: 1200 },
  },
  s02: {
    kind: "sub", name: "주령 퇴치 (반복)", grade: "4급", repeat: true,
    place: "고전 근처 · 시민 공원", client: "고전 사무국",
    desc: "공원에 다시 꼬인 잔챙이 주령을 정리한다. 몇 번이든 받을 수 있다.",
    map: "mission_park", pos: [2, 9], dir: "right",
    if: "완료:s01 >= 1",
    reward: { exp: 150, yen: 600 },
  },

  // ── 서브 (공백기에 늘어남) ──
  s03: {
    kind: "sub", name: "잃어버린 학생증", grade: "—", gapDay: 1, veil: false,
    place: "고전 근처 · 시민 공원", client: "쿠기사키 노바라",
    desc: "쿠기사키가 공원에서 학생증을 떨어뜨렸다고 한다. (공백기 1일째부터)",
    map: "mission_park", pos: [2, 9], dir: "right",
    reward: { exp: 80, yen: 500, items: { energy_drink: 2 } },
  },
  s04: {
    kind: "sub", name: "공원 깊은 곳의 기척", grade: "3급", gapDay: 3,
    place: "고전 근처 · 시민 공원", client: "고전 사무국",
    desc: "공원 안쪽에서 3급 수준의 주력이 감지됐다. (공백기 3일째부터)",
    map: "mission_park", pos: [2, 9], dir: "right",
    reward: { exp: 700, yen: 3500, items: { bandage: 2 } },
  },
};
