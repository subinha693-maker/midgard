/* ─────────────────────────────────────────
   게임 전체 설정
   · 숫자와 문구만 바꾸고 저장 → 브라우저 F5
   ───────────────────────────────────────── */
DATA.config = {
  title: "꿈의 상영",
  subtitle: "유메노 칸야의 극장",

  // 새 게임 → 이 장면부터 (data/script). 장면 안에서 OC 선택·맵 시작까지 진행
  openingScene: "ch1_opening",

  // 오프닝 장면이 맵을 열지 않았을 때의 시작 위치 (기숙사 내 방)
  startMap: "kogen_dorm",
  startPos: [4, 4],
  startDir: "down",

  // 임무가 끝나면(완료·포기) 돌아오는 곳 (임무마다 returnTo 로 바꿀 수 있음)
  missionReturn: { map: "kogen_grounds", pos: [12, 8], dir: "down" },
  missionTakesDay: true,   // 임무에서 돌아오면 하루가 지남
  // 장막 (임무 맵을 덮는 색)
  veil: { color: "#14081f", alpha: 0.38 },
  sellRate: 0.5,           // 상점에 팔 때 = 정가 × 이 값
  startYen: 500,
  startItems: { painkiller: 3, bandage: 2, energy_drink: 1 },

  // 이동 (60 = 1초)
  moveFrames: 13,   // 걸어서 한 칸에 걸리는 프레임. 작을수록 빠름
  dashFrames: 7,    // Shift 를 누르고 달릴 때

  // 대화
  textSpeed: 2,     // 1프레임에 나오는 글자 수 (0 = 한 번에 다 나옴)
  font: "'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', 'WenQuanYi Zen Hei', sans-serif",
  fontSize: 22,

  // 창 색 (16진수 색)
  window: {
    color: "#1b1020", alpha: 0.93,   // 창 바탕
    border: "#d65a8c",               // 테두리 (참고 이미지의 분홍)
    select: "#6b2c52",               // 고른 줄
    nameColor: "#ffd2e6",            // 이름표 글자
    disabled: "#7d6f80",             // 고를 수 없는 줄 글자
  },

  saveSlots: 3,
  maxLevel: 50,
  partyMax: 3,
  battleResultVar: "전투결과",  // 전투가 끝나면 이 변수에 1 승리 / 2 패배 / 3 도주

  // 레벨업에 필요한 누적 경험치 = base × (레벨-1) ^ power
  exp: { base: 30, power: 2.2 },

  // 디버그 (개인 소장용이라 켜 둠)
  debug: true,          // F9 또는 ` 키로 디버그 메뉴
  debugResume: true,    // 디버그 중 F5(새로고침)를 누르면 그 자리에서 이어서 시작
};

/* 화면에 나오는 문구 */
DATA.texts = {
  newGame: "새 게임",
  continue: "이어하기",
  records: "회차 기록 보기",
  debug: "디버그",

  ocSelectTitle: "이번 꿈의 배역을 고른다",
  ocConfirm: "이 배역으로 꿈을 시작할까?",
  ocCardTech: "술식",
  ocCardStart: "시작",
  ocSelectHelp: "←→ 배역 고르기   확인: 결정   취소: 타이틀로",
  ocSelectHelpScript: "←→ 모습 고르기   확인: 결정",
  narrateSkip: "취소 키: 건너뛰기",

  victory: "승리! 경험치 {exp}, {yen}{unit} 을(를) 얻었다.",
  gotExp: "경험치 {n} 을(를) 얻었다.",
  levelUp: "{name} — 레벨 {lv}!",
  learnedSkill: "{name}: 새 스킬 「{skill}」 습득!",

  // 날짜 · 임무 게시판
  dayStart: "{day}일째 아침이 밝았다.",
  dayLabel: "{day}일째",
  boardTitle: "임무 게시판",
  boardMain: "【메인】",
  boardSub: "【서브】",
  boardLocked: "— 아직 지령이 내려오지 않았다",
  boardLockedHint: "다음 지령은 아직이다. 조금 쉬거나 서브 임무를 해 두자.",
  boardGap: "공백기 {n}일째",
  boardEmpty: "게시판에는 지금 받을 수 있는 임무가 없다.",
  missionConfirm: "「{name}」 임무를 받을까?",
  missionCleared: "임무 완료 — {name}",
  veilChant: "어둠보다 나와 어둠보다 검게\n그 더러움을 씻어 정화하라",

  // 상점
  shopBuy: "사기",
  shopSell: "팔기",
  shopLeave: "나가기",
  shopOwned: "가진 수:",
  shopTotal: "합계",
  shopEmpty: "지금은 파는 물건이 없다.",
  shopNothingToSell: "팔 수 있는 물건이 없다.",
  shopBought: "{name} ×{n} 을(를) 샀다.",
  shopSold: "{name} ×{n} 을(를) 팔았다.",

  // 수련
  trainGain: "{name}: {gain}",

  noSave: "기억해 둔 꿈이 없다.",
  emptySlot: "— 비어 있음 —",
  savePrompt: "어느 자리에 꿈의 한 장면을 기억해 둘까?",
  saveOverwrite: "이미 기억해 둔 장면이 있다. 덮어쓸까?",
  saveDone: "꿈의 한 장면을 기억해 두었다.",
  saveOnlyBed: "꿈의 한 장면은 기숙사 침대에서만 기억해 둘 수 있다.",
  loadPrompt: "어느 꿈을 다시 꿀까?",

  yes: "예",
  no: "아니오",

  menu: ["상태", "스킬", "아이템", "장비", "저장", "닫기"],
  chooseMember: "누구에게?",
  noSkill: "익힌 스킬이 없다.",
  noItem: "가진 물건이 없다.",
  cantUseHere: "지금은 쓸 수 없다.",
  unequip: "(벗기)",
  noEquip: "—",
  playtime: "꿈꾼 시간",

  gotItem: "{name} ×{n} 을(를) 얻었다.",
  lostItem: "{name} ×{n} 을(를) 잃었다.",
  gotYen: "{n}{unit} 을(를) 얻었다.",
  lostYen: "{n}{unit} 을(를) 잃었다.",
  joined: "{name} 이(가) 파티에 합류했다.",
  left: "{name} 이(가) 파티에서 빠졌다.",
  partyFull: "파티가 가득 찼다.",

  defeat: "꿈이 잠시 흐려진다…",

  recordsTitle: "회차 기록",
  recordLoop: "현재 회차",
  recordClear: "클리어",
  recordMemories: "기억의 조각",
  unknownMemory: "？？？",

  stats: {
    hp: "체력", mp: "주력", focus: "집중",
    atk: "체술", mat: "주력 출력", def: "육체 강도",
    mdf: "주력 방어", spd: "속도", luk: "운",
    level: "Lv", exp: "경험치", next: "다음 레벨까지",
  },
  slots: { weapon: "주구", armor: "교복", accessory: "장신구" },
  currency: "엔",
};
