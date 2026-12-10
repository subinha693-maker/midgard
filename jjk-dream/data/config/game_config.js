/* ─────────────────────────────────────────
   게임 전체 설정
   · 숫자와 문구만 바꾸고 저장 → 브라우저 F5
   ───────────────────────────────────────── */
DATA.config = {
  title: "청춘주술록",
  subtitle: "2018, 도쿄",

  // 새 게임 → 이 장면부터 (data/script). 장면 안에서 OC 선택·맵 시작까지 진행
  openingScene: "ch1_opening",

  // 오프닝 장면이 맵을 열지 않았을 때의 시작 위치 (기숙사 내 방)
  startMap: "kogen_dorm",
  startPos: [4, 4],
  startDir: "down",

  // 임무가 끝나면(완료·포기) 돌아오는 곳 (임무마다 returnTo 로 바꿀 수 있음)
  missionReturn: { map: "kogen_grounds", pos: [12, 8], dir: "down" },
  // 4장 진입: OC 선택 화면에서 '고르지 않기' (취소). 다섯 번째 칸은 없다.
  //  · if 가 맞을 때만 취소가 단계 연출이 됨 (아니면 예전처럼: 타이틀로 / 대사 장면 안에서는 '삑')
  //  · 대사: data/script/oc_select_cancel1 · oc_select_cancel2 · oc_select_cancel2_after · oc_select_cancel3 · oc_select_return
  ch4Entry: {
    if: "클리어_사츠키 >= 1 && 클리어_요루 >= 1 && 클리어_사키 >= 1 && 클리어_히로 >= 1",
    afterClearIf: "클리어_메구미 >= 1",   // 4장을 끝낸 뒤: 취소 한 번에 칸야 목소리 없이 바로 실루엣
    oc: "megumi_true",                    // 고르게 되는 배역 (data/actors/oc.js)
    name: "후시구로 메구미",              // 한 자씩 새겨지는 이름
    dim: [0.16, 0.34],        // 취소 1회 · 2회 뒤 화면이 어두워지는 정도 (0~1)
    offInterval: 520,         // 초상화가 하나씩 꺼지는 간격 (1000 = 1초)
    shadowAlpha: 0.28,        // 꺼진 자리에 남는 그림자의 진하기
    gatherTime: 1100,         // 그림자가 가운데로 모이는 시간
    riseTime: 900,            // 실루엣이 일어서는 시간
    engraveInterval: 280,     // 이름 글자가 한 자씩 새겨지는 간격
    help: "확인: 이 배역으로 무대에 오른다",
    helpReturn: "확인: 무대에 오른다   취소: 다른 배역 고르기",
  },
  // 4장(메구미)은 파티가 5명까지 (메구미 + OC 넷). 위에서부터 조건이 맞는 첫 것, 없으면 partyMax
  partyMaxIf: [ { if: "선택OC == 5", max: 5 } ],
  // 4장을 끝낸 뒤 타이틀 오른쪽 아래에 떨어진 빨간 리본
  titleRibbon: { if: "클리어_메구미 >= 1", x: 760, y: 590 },
  // 패배했는데 저장 기록이 없을 때 돌아갈 곳 (위에서부터 조건이 맞는 첫 곳, 없으면 startMap)
  defeatHome: [
    { if: "장 >= 4", map: "ch4_dorm", pos: [4, 4], dir: "down" },
    { if: "장 >= 3 && 메인진행 >= 7 && !3장_클리어", map: "shibuya_camp", pos: [6, 7], dir: "down" },
  ],
  missionTakesDay: true,   // 임무에서 돌아오면 하루가 지남 (임무마다 takesDay: false 로 끌 수 있음)

  // 성별에 따라 바뀌는 호칭: 대사에 {형누나} 처럼 쓰면 고른 OC 의 gender 를 보고 [남, 여] 중 하나로 바뀜
  honorifics: { 형누나: ["형", "누나"], 오빠언니: ["오빠", "언니"], 그녀석: ["그 녀석", "그 애"], 그사람: ["그", "그녀"] },
  // 장막 (임무 맵을 덮는 색)
  veil: { color: "#14081f", alpha: 0.38 },
  sellRate: 0.5,           // 상점에 팔 때 = 정가 × 이 값
  startYen: 500,
  startItems: { painkiller: 3, bandage: 2, energy_drink: 1 },

  // 이동 (60 = 1초)
  moveFrames: 13,   // 걸어서 한 칸에 걸리는 프레임. 작을수록 빠름
  dashFrames: 7,    // Shift 를 누르고 달릴 때

  // 심볼 인카운터 (맵에 보이는 적. 맵의 symbols 에서 개별 값이 우선)
  symbol: {
    sight: 4,            // 이만큼(칸) 앞쪽 부채꼴 안에 들어오면 알아챔
    cone: 0.45,          // 부채꼴 넓이 (1 = 정면 한 줄, 0 = 앞쪽 반원, -1 = 사방)
    wander: 3,           // 처음 자리에서 이만큼(칸) 안을 어슬렁
    wanderFrames: 22,    // 어슬렁거릴 때 한 칸 프레임
    wanderRest: [40, 110], // 어슬렁 사이 쉬는 프레임 (최소, 최대)
    chaseFrames: 10,     // 쫓아올 때 한 칸 프레임 (걷기 13보다 빠르고 달리기 7보다 느리게)
    lose: 1.8,           // 거리가 sight × 이 값보다 멀어지면 놓침 → "?" 하고 돌아감
    frozenMs: 2000,      // 도주하면 그 적은 이만큼 멈춤
    checkEvery: 6,       // 시야 검사 간격 (프레임)
  },
  // 사츠키 '은신 걷기' (필드 메뉴 또는 C 키로 켜고 끔)
  stealth: {
    oc: "satsuki",       // 쓸 수 있는 OC
    key: "KeyC",
    sightRate: 0.5,      // 적이 알아채는 거리 배율
    alpha: 0.5,          // 은신 중 주인공 도트 투명도
    frames: 16,          // 은신 중 한 칸 프레임 (조금 느림)
  },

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
    // 창 무늬 그림 (붉은 장식 테두리). 지우면(skin: null) 위의 색으로 그린 단순한 창으로 돌아감
    //  · 숫자는 모두 그림(618×192) 위의 픽셀 위치 [x, y, 너비, 높이]
    //  · scale: 창에 붙일 때의 크기 배율 (작은 창은 알아서 더 작게)
    //  · corner: 네 모서리 조각 크기 / border: 왼·위·오른·아래 테두리 두께
    skin: {
      file: "assets/ui/window_skin.png",
      scale: 0.5, minAlpha: 1,   // minAlpha: 창이 이보다 더 비치지 않게
      shade: 0.45,                // 큰 창의 안쪽 무늬를 어둡게 (0 ~ 1)
      corner: [60, 66],
      border: [26, 31, 26, 34],
      top:    [140, 0, 88, 31],
      bottom: [140, 158, 88, 34],
      left:   [0, 66, 26, 60],
      right:  [592, 66, 26, 60],
      center: [26, 32, 566, 125],   // 안쪽 무늬 (창을 덮도록 늘려 붙임)
      topDeco:    [287, 0, 46, 35],
      bottomDeco: [283, 152, 54, 40],
    },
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
  records: "기록",
  debug: "디버그",

  ocSelectTitle: "당신의 모습을 고른다",
  ocConfirm: "이 모습으로 시작할까?",
  ocCardTech: "술식",
  ocCardStart: "시작",
  ocSelectHelp: "←→ 모습 고르기   확인: 결정   취소: 타이틀로",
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
  boardTitleCamp: "보조감독 이지치의 지령",
  clockShow: "— {time} —",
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

  noSave: "남겨둔 기록이 없다.",
  emptySlot: "— 비어 있음 —",
  fakeLoading: "불러오는 중이에요~",     // 4장 ② 가짜 기록 화면의 로딩 글
  ocCardCleared: "✦ 클리어",           // OC 카드에 붙는 클리어 표시
  savePrompt: "오늘을 기록해 두시겠어요? 자리를 골라 주세요.",
  saveOverwrite: "이미 남겨둔 기록이 있다. 덮어쓸까?",
  saveDone: "오늘을 기록해 두었다.",
  saveOnlyBed: "기록은 기숙사 침대에서만 남길 수 있다.",
  loadPrompt: "어느 기록에서 다시 시작할까?",

  yes: "예",
  no: "아니오",

  menu: ["상태", "스킬", "아이템", "장비", "저장", "닫기"],
  stealthOn: "은신 걷기: 켬",
  stealthOff: "은신 걷기: 끔",
  stealthMenu: "은신 걷기",
  preemptive: "선제공격!",
  ambushed: "기습당했다!",
  chooseMember: "누구에게?",
  noSkill: "익힌 스킬이 없다.",
  noItem: "가진 물건이 없다.",
  cantUseHere: "지금은 쓸 수 없다.",
  unequip: "(벗기)",
  noEquip: "—",
  playtime: "플레이 시간",

  gotItem: "{name} ×{n} 을(를) 얻었다.",
  lostItem: "{name} ×{n} 을(를) 잃었다.",
  gotYen: "{n}{unit} 을(를) 얻었다.",
  lostYen: "{n}{unit} 을(를) 잃었다.",
  joined: "{name} 이(가) 파티에 합류했다.",
  left: "{name} 이(가) 파티에서 빠졌다.",
  partyFull: "파티가 가득 찼다.",

  defeat: "의식이 멀어진다…",

  recordsTitle: "기록",
  recordClear: "클리어",

  stats: {
    hp: "체력", mp: "주력", focus: "집중",
    atk: "체술", mat: "주력 출력", def: "육체 강도",
    mdf: "주력 방어", spd: "속도", luk: "운",
    level: "Lv", exp: "경험치", next: "다음 레벨까지",
  },
  slots: { weapon: "주구", armor: "교복", accessory: "장신구" },
  currency: "엔",
};
