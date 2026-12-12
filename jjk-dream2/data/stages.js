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

  // ───────────── 스테이지 2 · 잠든 병동 (맵 3개 + 2-7 편의점 앞) ─────────────
  //  maps: 이 스테이지의 맵 (첫 것이 시작) / clockStart: 게임 안 시각 (교대 시간표에 씀)
  //  failOnCivilianHarm: 일반인이 다치면 즉시 실패 / onScream: 몽유 환자가 비명을 지를 때 장면
  stage2: {
    name: 'STAGE 2 — 잠든 병동', chapter: 1, title: 'STAGE 2 — 잠든 병동',
    map: 'stage2_hospital_1f', maps: ['stage2_hospital_1f', 'stage2_stairs', 'stage2_hospital_5f', 'stage2_store'],
    bgm: 'ward', intro: 'ch1_s2_opening', next: 'stage3',
    clockStart: '01:58:40',
    schedule: [{ id: 'shift', at: '02:00', script: 'ch1_s2_shift' }],   // 2시 정각 경비 교대 무전 (어느 층에 있어도)
    failOnCivilianHarm: true,
    humanCount: 0,
    hud: { name: 'STAGE 2 — 잠든 병동', goal: '507호 조사 → 탈출', cond: '일반인을 해치지 말 것' },
    clues: ['s2_visitors', 's2_nurse_log', 's2_ribbon'],
    onScream: 'ch1_s2_scream',
    rank: [
      { rank: 'S', if: '발각 == 0 && 체술 == 0 && 단서 >= 단서전체' },
      { rank: 'A', if: '발각 == 0' },
      { rank: 'B', if: '발각 <= 2' },
      { rank: 'C', if: 'true' },
    ],
    resultRows: [
      { label: '목표', show: { text: '507호 조사 / 탈출' } },
      { label: '발각 횟수', show: 'detect' },
      { label: '체술 처리', show: 'takedownFew' },
      { label: '구조: 512호 환자', show: { ox: '구조', note: '(평가에는 안 들어감)' } },
      { label: '단서', show: 'clues' },
      { label: '소요 시간', show: 'time' },
    ],
    failTexts: {
      caught: '경비원에게 들켰다.\n병원에 경보가 울리고, 507호로 가는 길이 막혔다.',
      civilian: '일반인을 해쳤다.',
      battle: '레케가 쓰러졌다.',
    },
    debugJumps: [
      { label: '2-0 오프닝 (처음부터)', scene: 'ch1_s2_opening', restart: true },
      { label: '2-1 주차장 (조작 시작)', map: 'stage2_hospital_1f', at: [3, 17], dir: 'up', flags: { 튜토_civilian: true }, checkpoint: 'start' },
      { label: '2-1 1층 창문 안쪽', map: 'stage2_hospital_1f', at: [28, 13], dir: 'up', flags: { 튜토_civilian: true }, checkpoint: 'start' },
      { label: '2-1 교대 직전 (01:59:50)', map: 'stage2_hospital_1f', at: [16, 7], dir: 'left', run: { clock: 7190 }, flags: { 튜토_civilian: true, '_이벤트': { lobby_talk: true, window_in: true } } },
      { label: '2-1 교대 끝난 뒤 (새 경비원)', map: 'stage2_hospital_1f', at: [16, 7], dir: 'left', run: { clock: 7400, fired: { shift: true } }, flags: { s2_교대끝: true, 튜토_civilian: true, '_이벤트': { lobby_talk: true, window_in: true } } },
      { label: '2-2 비상계단', map: 'stage2_stairs', at: [4, 14], dir: 'up', run: { clock: 7400, fired: { shift: true } }, flags: { s2_교대끝: true }, scene: 'ch1_s2_stairs' },
      { label: '2-3 5층 복도 입구', map: 'stage2_hospital_5f', at: [37, 8], dir: 'left', run: { clock: 7500, fired: { shift: true } }, flags: { s2_교대끝: true, '_이벤트': { stairs_mid: true } } },
      { label: '2-3 512호 앞 (유암귀 준비됨)', map: 'stage2_hospital_5f', at: [27, 8], dir: 'left', cooldown: 0, run: { clock: 7500, fired: { shift: true } }, flags: { s2_교대끝: true, 튜토_walker: true, '_이벤트': { stairs_mid: true, ward_enter: true } } },
      { label: '2-4 507호 앞', map: 'stage2_hospital_5f', at: [11, 9], dir: 'down', run: { clock: 7600, fired: { shift: true } }, flags: { s2_교대끝: true, 튜토_walker: true, s2_512_지나침: true, '_이벤트': { stairs_mid: true, ward_enter: true, p512: true, p512_pass: true } } },
      { label: '2-6 탈출 시작', map: 'stage2_hospital_5f', at: [11, 13], dir: 'up', run: { clock: 7700, fired: { shift: true } }, flags: { s2_교대끝: true, s2_리본: true, 튜토_walker: true, '_이벤트': { stairs_mid: true, ward_enter: true, p512: true, room507: true } }, scene: 'ch1_s2_escape_start' },
      { label: '2-6 1층으로 내려옴 (퇴장)', map: 'stage2_hospital_1f', at: [2, 2], dir: 'down', run: { clock: 7900, fired: { shift: true } }, flags: { s2_교대끝: true, s2_탈출: true, s2_계단문: true, '_이벤트': { lobby_talk: true, window_in: true } } },
      { label: '2-7 새벽의 보고 (이지치)', map: 'stage2_store', at: [6, 6], dir: 'right', scene: 'ch1_s2_after' },
    ],
  },

  // ───────────── 스테이지 3 · 악몽이 새는 집 ─────────────
  //  onTargetFlee: 몽식귀(또는 근처 분신)에게 들키면 → 보스 전투 장면
  stage3: {
    name: 'STAGE 3 — 악몽이 새는 집', chapter: 1, title: 'STAGE 3 — 악몽이 새는 집',
    map: 'stage3_yard', maps: ['stage3_yard', 'stage3_house_rooms', 'stage3_bedroom'],
    bgm: 'ward', intro: 'ch1_s3_opening', next: 'ending1',
    targetName: '몽식귀',
    failOnCivilianHarm: true,
    humanCount: 0,
    hud: { name: 'STAGE 3 — 악몽이 새는 집', target: '몽식귀', cond: '처단 / 잠든 사람을 해치지 말 것' },
    clues: ['s3_photo', 's3_note'],
    targetMarkFlag: 's3_장지문',
    onTargetFlee: 'ch1_s3_boss_battle',
    rank: [
      { rank: 'S', if: '발각 == 0 && 단서 >= 단서전체 && 처단방식 == "유암귀"' },
      { rank: 'A', if: '발각 == 0' },
      { rank: 'B', if: '발각 <= 2 || 처단방식 == "전투"' },
      { rank: 'C', if: 'true' },
    ],
    resultRows: [
      { label: '처단', show: 'kills' },
      { label: '발각 횟수', show: 'detect' },
      { label: '분신 처리', show: { text: '체술로 흩뜨린 횟수 {분신}' } },
      { label: '잠든 사람 무사', show: { ox: '잠든사람무사' } },
      { label: '단서', show: 'clues' },
      { label: '소요 시간', show: 'time' },
    ],
    failTexts: {
      civilian: '잠든 사람을 지키지 못했다.\n오다기리 겐사이의 숨이 꺼져 간다.',
      battle: '레케가 쓰러졌다.',
      fled: '몽식귀가 눈치챘다.',
    },
    debugJumps: [
      { label: '3-0 장막 앞 (처음부터)', scene: 'ch1_s3_opening', restart: true },
      { label: '3-1 마당 (조작 시작)', map: 'stage3_yard', at: [14, 16], dir: 'up', flags: { 튜토_link: true, '_이벤트': { yard_in: true } }, checkpoint: 'start' },
      { label: '3-2 학교 복도 (집 안 처음)', map: 'stage3_house_rooms', room: 'school', scene: 'ch1_s3_house' },
      { label: '3-2 장례식장', map: 'stage3_house_rooms', room: 'funeral', flags: { 튜토_door: true } },
      { label: '3-2 폐허 신주쿠', map: 'stage3_house_rooms', room: 'shinjuku', flags: { 튜토_door: true } },
      { label: '3-2 회전목마 앞', map: 'stage3_house_rooms', room: 'carousel', flags: { 튜토_door: true } },
      { label: '3-3 다다미방', map: 'stage3_house_rooms', room: 'tatami', flags: { 튜토_door: true } },
      { label: '3-4 안방 장지문 앞', map: 'stage3_bedroom', at: [6, 10], dir: 'up', flags: { 튜토_door: true } },
      { label: '3-4 머리맡 (숨소리 켬, 유암귀 준비)', map: 'stage3_bedroom', at: [5, 4], dir: 'down', cooldown: 0, breath: true, flags: { s3_장지문: true, 튜토_breath: true, '_이벤트': { peek: true } }, checkpoint: 'shoji' },
      { label: '3-4 보스 전투', map: 'stage3_bedroom', at: [6, 8], dir: 'up', breath: true, flags: { s3_장지문: true, 튜토_breath: true, '_이벤트': { peek: true } }, scene: 'ch1_s3_boss_battle' },
      { label: '3-5 꿈 조각', map: 'stage3_bedroom', at: [6, 3], dir: 'down', enemies: { mushokki: 'dead', clone1: 'gone', clone2: 'gone', clone3: 'gone' }, flags: { s3_장지문: true, s3_처단: true, '_이벤트': { peek: true } }, scene: 'ch1_s3_fragments' },
      { label: '3-6 동이 틀 무렵', map: 'stage3_yard', at: [14, 17], dir: 'down', flags: { s3_처단: true }, scene: 'ch1_s3_after' },
    ],
  },

  // ───────────── 1장 엔딩 · 증인 (조작 없는 장면. 스테이지 선택에는 안 나옴) ─────────────
  ending1: {
    name: '1장 엔딩 — 증인', chapter: 1, title: '1장 엔딩 — 증인',
    map: 'ending_infirmary', bgm: 'night', intro: 'ch1_end', noResult: true,
    hud: null,
    debugJumps: [{ label: '엔딩 (처음부터)', scene: 'ch1_end', restart: true }],
  },
};

// 단서 (조사로 얻는 것). 결과 화면·평가·단서 수첩에 쓰임
DATA.clues = {
  henchman_phone: {
    name: '하수인의 휴대폰', stage: 'stage1',
    text: '하수인 주머니에서 꺼낸 휴대폰.\n최근 메시지:\n「형님: 오늘 거 끝나면 다음 주소 줄게. 이번엔 잠든 놈 있는 집. 거기 주령 상태 좋다」',
  },
  // 스테이지 2
  s2_visitors: {
    name: '방문자 명부', stage: 'stage2',
    text: '1층 접수대의 방문자 명부. 오늘 날짜 칸이 비어 있다.\n맨 마지막 기록은 사흘 전. 「507호 보호자 — 사쿠라이 하루(10)」\n이름 옆에 아이 글씨로 그린 작은 꽃. 골목 전단지의 글씨다.',
  },
  s2_nurse_log: {
    name: '야간 간호 일지', stage: 'stage2',
    text: '「501 — 잠꼬대. "놀이가 아직 안 끝났어"」\n「503 — 잠꼬대. "놀이가 아직 안 끝났어"」\n「507 — 잠꼬대 없음. 계속 웃는 얼굴. 손목의 리본, 보호자 것 아님. 제거 시도 → 다음 날 다시 묶여 있음(?)」\n마지막 줄 옆에 꾹꾹 눌러 쓴 물음표 세 개.',
  },
  s2_ribbon: {
    name: '빨간 리본', stage: 'stage2',
    text: '507호 사쿠라이 마이코의 손목에 묶여 있던 리본.\n벨벳처럼 윤이 나는, 너무 고운 리본. 병원 물건이 아니다.\n잔예는 없다. 그냥 리본이다.',
  },
  // 스테이지 3
  s3_photo: {
    name: '번진 사진', stage: 'stage3',
    text: '다다미방 벽의 오래된 사진. 고전 제복을 입은 젊은 남자 넷.\n셋의 얼굴이 검게 번져 있다. 남은 하나만 웃고 있다. 젊은 시절의 겐사이.',
  },
  s3_note: {
    name: '겐사이의 노트', stage: 'stage3',
    text: '「요즘 같은 꿈을 꾼다. 그 녀석들이 나를 부른다. 빨간 리본을 단 아가씨가 문을 열어 준다고 한다. 들어가면 다시 만날 수 있다고.」\n「들어가지 않을 것이다. 안 들어갈 것이다.」\n「후미. 혹시 내가 못 깨면 병원에 보내지 마라. 거기엔 사람이 많다.」',
  },
  haga_note: {
    name: '하가의 공책', stage: 'stage1',
    text: '주소 여러 개가 적혀 있고, 몇 개에는 동그라미가 쳐져 있다.\n동그라미 옆 메모.\n「잠든 사람 있음. 악몽 주령 多」 「3일째 안 깸」 「병원 이송됨 → 아깝다」',
  },
};
