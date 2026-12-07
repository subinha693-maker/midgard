/* ─────────────────────────────────────────
   플래그(스위치)와 변수 사전
   · 대사 파일의 if / set 에서 쓰는 이름을 여기 적어 두면
     디버그 메뉴에 설명과 함께 나옵니다. (안 적어도 쓸 수는 있음)
   · default : 새 게임 시작 값. true/false 면 스위치, 숫자면 변수
   · persist : true 면 '영구 데이터' — 새 게임을 해도 지워지지 않음
   ───────────────────────────────────────── */
DATA.flags = {
  // ── 영구 데이터 (회차를 넘어 남음) ──
  회차:          { default: 1, persist: true, desc: "지금 몇 번째 꿈인가" },
  클리어_사츠키: { default: 0, persist: true, desc: "카게 사츠키로 클리어한 횟수" },
  클리어_요루:   { default: 0, persist: true, desc: "시라이 요루로 클리어한 횟수" },
  클리어_사키:   { default: 0, persist: true, desc: "니시우에 사키로 클리어한 횟수" },
  클리어_히로:   { default: 0, persist: true, desc: "나카무라 히로로 클리어한 횟수" },

  // ── 진행 ──
  선택OC:      { default: 0, desc: "1 사츠키, 2 요루, 3 사키, 4 히로" },
  메인진행:    { default: 0, desc: "끝낸 메인 장 수" },
  균열_발견수: { default: 0, desc: "꿈의 균열(틀린 원작 묘사)을 알아챈 수" },
  전투결과:    { default: 0, desc: "마지막 전투: 1 승리 / 2 패배 / 3 도주" },

  // ── 테스트 맵용 ──
  테스트_오프닝_봄:       { default: false, desc: "방 오프닝 컷신을 봤다" },
  테스트_칸야_퇴장:       { default: false, desc: "칸야가 방에서 나갔다" },
  테스트_달력_봄:         { default: false, desc: "달력의 균열을 봤다" },
  테스트_책상_서랍:       { default: false, desc: "책상 서랍에서 붕대를 얻었다" },
  테스트_이타도리_합류:   { default: false, desc: "이타도리가 파티에 합류했다" },
  테스트_이타도리_거절:   { default: 0, desc: "이타도리 제안을 거절한 횟수" },
  테스트_고죠_전투:       { default: false, desc: "고죠의 시험 전투를 했다" },
  테스트_발판_밟음:       { default: false, desc: "복도 끝 발판을 밟았다" },
  게시판_조사횟수:        { default: 0, desc: "복도 게시판을 본 횟수" },
  침대선택:               { default: 0, desc: "침대 선택지 결과(임시)" },
  이타도리_대답:          { default: 0, desc: "이타도리 선택지 결과(임시)" },
};

/* 이 글자로 시작하는 이름은 모두 영구 데이터 (기억의 조각) */
DATA.persistentPrefixes = ["조각_"];
