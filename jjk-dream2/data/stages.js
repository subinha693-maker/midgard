// 스테이지 정의, 평가 기준, 단서.
//  rank: 위에서부터 조건이 맞는 첫 랭크. 쓸 수 있는 이름 —
//    발각(강제 전투 제외) · 강제발각 · 체술 · 사람적(표적 제외 사람 적 수) · 단서 · 단서전체 · 일반인무사 · 시간(초)
DATA.stageOrder = ['stage1', 'stage2', 'stage3'];

DATA.stages = {
  stage1: {
    name: 'STAGE 1 — 밤의 골목', chapter: 1,
    map: 'stage1_alley', bgm: 'night',
    intro: 'ch1_s1_opening',
    next: 'stage2',
    targetName: '하가 류지',
    hud: { name: 'STAGE 1 — 밤의 골목', target: '주저사 하가 류지', cond: '처단' },
    clues: ['henchman_phone', 'haga_note'],
    yuankiOnly: ['haga'],                 // 스테이지 1 은 하가에게만 유암귀 (튜토리얼이 꼬이지 않게)
    targetMarkFlag: '표적표시',
    onTargetFlee: 'ch1_s1_target_fled',   // 표적이 눈치채면
    hooks: {
      // 튜토리얼 4: 골목 눈알 주령 게이지가 처음 반을 넘으면
      gaugeHalf: { enemies: ['eye1', 'eye2', 'eye3'], script: 'ch1_s1_eyes_hold' },
    },
    rank: [
      { rank: 'S', if: '발각 == 0 && 단서 >= 단서전체 && 체술 >= 사람적 && 일반인무사' },
      { rank: 'A', if: '발각 == 0' },
      { rank: 'B', if: '발각 <= 2' },
      { rank: 'C', if: 'true' },
    ],
    failTexts: {
      fled: '표적이 눈치채고 달아났다.\n하가 류지는 어둠 속으로 사라졌다.',
      battle: '레케가 쓰러졌다.',
    },
    // 디버그 메뉴의 "장면 바로 가기"
    debugJumps: [
      { label: '0 오프닝 (처음부터)', scene: 'ch1_s1_opening', restart: true },
      { label: '1-1 옥상 (조작 시작)', at: [4, 3], dir: 'down', hud: { name: 'STAGE 1 — 밤의 골목', target: '주저사 하가 류지', cond: '처단' }, flags: { 튜토_move: true }, checkpoint: 'start' },
      { label: '1-2 골목 A 입구', at: [11, 9], dir: 'down', flags: { 튜토_move: true, 튜토_shadow: true }, checkpoint: 'start' },
      { label: '1-3 뒷문 통화', at: [25, 12], dir: 'right', flags: { 튜토_move: true, 튜토_shadow: true, 튜토_vision: true }, scene: 'ch1_s1_backdoor', checkpoint: 'start' },
      { label: '1-3 하수인 등 뒤 (체술)', at: [30, 14], dir: 'down', flags: { 하수인_순찰: true, '_이벤트': { backdoor: true, corner: true } }, actors: { henchman: { at: [30, 16], dir: 'down' } }, checkpoint: 'start' },
      { label: '1-3 실패 버전 (전투 → 하가 도주)', at: [30, 15], dir: 'down', scene: 'ch1_s1_backdoor_fail', checkpoint: 'start' },
      { label: '1-4 창고 진입', at: [29, 22], dir: 'down', enemies: { henchman: 'down' }, flags: { 하수인_순찰: true, 하수인_기절: true, '_이벤트': { backdoor: true, corner: true } }, checkpoint: 'warehouse_front' },
      { label: '1-4 하가 등 뒤 (유암귀 바로)', at: [34, 23], dir: 'down', enemies: { henchman: 'down' }, cooldown: 0, flags: { 하수인_기절: true, 창고진입: true, 표적표시: true, '_이벤트': { backdoor: true, corner: true, warehouse: true } }, checkpoint: 'warehouse_front' },
      { label: '1-5 폭주 (튜토리얼 전투)', at: [34, 27], dir: 'up', enemies: { henchman: 'down', haga: 'dead' }, flags: { 하가처단: true, 창고진입: true }, scene: 'ch1_s1_rampage' },
      { label: '1-6 눈 내리는 골목 (끝)', at: [33, 26], dir: 'right', enemies: { henchman: 'down', haga: 'dead', eye_w1: 'gone', eye_w2: 'gone' }, flags: { 하가처단: true, 폭주끝: true }, actors: { mud: { hide: true } }, scene: 'ch1_s1_end' },
      { label: '1-7 의뢰 (이지치)', at: [3, 24], dir: 'down', enemies: { henchman: 'gone', haga: 'dead' }, scene: 'ch1_s1_after' },
    ],
  },
  stage2: { name: 'STAGE 2 — 잠든 병동', chapter: 1, title: 'STAGE 2 — 잠든 병동', map: null },
  stage3: { name: 'STAGE 3 — 악몽이 새는 집', chapter: 1, title: 'STAGE 3 — 악몽이 새는 집', map: null },
};

// 단서 (조사로 얻는 것). 결과 화면·평가·단서 수첩에 쓰임
DATA.clues = {
  henchman_phone: {
    name: '하수인의 휴대폰', stage: 'stage1',
    text: '하수인 주머니에서 꺼낸 휴대폰.\n최근 메시지:\n「형님: 오늘 거 끝나면 다음 주소 줄게. 이번엔 잠든 놈 있는 집. 거기 주령 상태 좋다」',
  },
  haga_note: {
    name: '하가의 공책', stage: 'stage1',
    text: '주소 여러 개가 적혀 있고, 몇 개에는 동그라미가 쳐져 있다.\n동그라미 옆 메모.\n「잠든 사람 있음. 악몽 주령 多」 「3일째 안 깸」 「병원 이송됨 → 아깝다」',
  },
};
