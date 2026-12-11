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
};
