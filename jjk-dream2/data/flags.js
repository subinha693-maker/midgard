// 플래그·변수 목록. 대사(data/script)·맵 이벤트·조건식에서 쓰는 이름은 전부 여기 적는다.
//  default: 처음 값 / persist: true 면 새 게임에도 남음 (타이틀 화면 기록) / hidden: 디버그 목록에 안 보임
DATA.flags = {
  // ── 기록 (새 게임에도 남음) ──
  '단서수첩':     { desc: '지금까지 얻은 단서 id 목록 (타이틀의 단서 수첩)', default: [], persist: true, hidden: true },
  '스테이지기록': { desc: '스테이지별 최고 랭크 (타이틀의 스테이지 선택)', default: {}, persist: true, hidden: true },

  // ── 진행 ──
  '전투결과':     { desc: '마지막 전투 결과 (1 승리 / 2 패배)', default: 0, max: 2 },
  '_이벤트':      { desc: '이번 스테이지에서 이미 일어난 칸 이벤트 목록 (자동)', default: {}, hidden: true },
  '표적표시':     { desc: '표적 머리 위 붉은 표식 (창고 진입 뒤 켬)', default: false },
  '하수인_순찰':  { desc: '하수인 통화가 끝나 통로를 오가기 시작함', default: false },
  '하수인_기절':  { desc: '하수인을 체술로 기절시킴', default: false },
  '창고진입':     { desc: '창고 안 장면을 봄', default: false },
  '하가처단':     { desc: '하가 류지를 유암귀로 처단함', default: false },
  '폭주끝':       { desc: '진흙 주령 튜토리얼 전투가 끝남', default: false },
  '전단지봄':     { desc: '벽의 전단지를 읽음', default: false },

  // ── 훅 (처음 한 번) ──
  '훅_gaugeHalf': { desc: '눈알 주령 게이지가 처음 반을 넘김 (숨 멈춤 연출)', default: false },

  // ── 튜토리얼 (한 번 본 안내) ──
  '튜토_move':     { desc: '튜토리얼 1: 이동·은신 걸음', default: false },
  '튜토_shadow':   { desc: '튜토리얼 2: 그림자', default: false },
  '튜토_vision':   { desc: '튜토리얼 3: 시야·발각 게이지', default: false },
  '튜토_gauge':    { desc: '튜토리얼 4: 게이지 감소', default: false },
  '튜토_takedown': { desc: '튜토리얼 5: 체술', default: false },
  '튜토_yuanki':   { desc: '튜토리얼 6: 표적·유암귀', default: false },
  '튜토_rampage':  { desc: '튜토리얼 7: 폭주·전투', default: false },
  '튜토_battle_end': { desc: '튜토리얼 7 뒤: 들키지 않았다면…', default: false },

  // ── 기록 (1장 끝) ──
  '1장_클리어':   { desc: '1장 엔딩까지 봄 (타이틀 스테이지 선택에 1장 1~3)', default: false, persist: true },

  // ── 스테이지 2 · 잠든 병동 ──
  's2_교대중':     { desc: '2시 정각 무전 뒤, 1층 경비원 둘이 정문에 모여 있음 (교대 03:00)', default: false },
  's2_교대끝':     { desc: '교대가 끝나 새 경비원 둘이 순찰 (옛 경비원은 나감)', default: false },
  's2_첫체술':     { desc: '경비원을 처음 체술로 기절시킨 연출을 봄 (모자 덮어 주기)', default: false },
  's2_간호사_깸':  { desc: '5층 간호사가 깨어 있음 (환자 비명 → 깸, 시야 켜짐)', default: false },
  's2_경비증원':   { desc: '간호사 신고로 1층 경비원이 5층에 올라옴 (난이도 상승)', default: false },
  's2_512_구조':   { desc: '512호 환자 등의 주령을 유암귀로 처단함 (결과 「구조」, 2-7 대사 한 줄)', default: false },
  's2_512_지나침': { desc: '512호 환자를 지나쳐 감 (레케가 한 번 뒤돌아봄)', default: false },
  's2_리본':       { desc: '507호 리본을 건드림 (2-5 겹쳐진 꿈)', default: false },
  's2_탈출':       { desc: '목표 「탈출」: 악몽 주령 두 배, 환자들이 507호로 모여듦, 꿈 칸이 늘어남', default: false },
  's2_1층내려옴': { desc: '탈출 중 1층으로 내려온 장면을 봄', default: false },
  's2_계단문':     { desc: '탈출 중 비상계단 문을 닫음 (웃음소리가 끊김)', default: false },
  '튜토_drag':     { desc: '튜토리얼: 기절시킨 사람 끌기', default: false },
  '튜토_drag_done':{ desc: '실제로 한 번 끌어 봄 (자동)', default: false, hidden: true },
  '튜토_civilian': { desc: '튜토리얼: 표적 없음·일반인 (2-0)', default: false },
  '튜토_shift':    { desc: '튜토리얼: 교대 시간', default: false },
  '튜토_walker':   { desc: '튜토리얼: 몽유 환자 3줄 (2-3)', default: false },
  '튜토_nightmare':{ desc: '튜토리얼: 악몽 주령은 유암귀로 처단 가능 (2-3)', default: false },
  '튜토_escape':   { desc: '튜토리얼: 탈출 (2-6)', default: false },
  '튜토_drowsy':   { desc: '튜토리얼: [졸음]', default: false },

  // ── 스테이지 3 · 악몽이 새는 집 ──
  's3_길잃음':     { desc: '틀린 방(회전목마·신주쿠)에 들어가 봄 → 정답 문 힌트를 켬', default: false },
  's3_장지문':     { desc: '안방 장지문 틈으로 들여다봄 (3-4 시작, 숨소리 켬)', default: false },
  's3_리본날아감': { desc: '회전목마의 빨간 리본이 풀려 날아감', default: false },
  's3_처단':       { desc: '몽식귀를 처단함 (유암귀 또는 전투)', default: false },
  '튜토_link':     { desc: '튜토리얼: 시야 공유 (3-1)', default: false },
  '튜토_door':     { desc: '튜토리얼: 방이 바뀌는 문 (3-2)', default: false },
  '튜토_breath':   { desc: '튜토리얼: 노인의 숨소리 3줄 (3-4)', default: false },
};
