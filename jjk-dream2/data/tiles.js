// 타일: 시트(그림 파일) / 맵 글자 → 타일 / 소품.
//  타일 지정 "시트:열,행" (32px 칸 기준). type "A3" 는 2×2 덩어리 자동 이음(건물 지붕·벽)
DATA.tiles = {
  sheets: {
    mod: { size: 32 },               // A5_modern: 바닥
    a3: { size: 32, type: 'A3' },    // A3_buildings: 열·행은 덩어리 번호 (가로 8 × 세로 4)
    st: { size: 32 },                // B_street
    of: { size: 32 },                // B_office
    hos: { size: 32 },               // B_hospital: 병원 소품 (침대·대기 의자·접수대·링거대)
    a4w: { size: 32, type: 'A4' },   // A4_white: 흰 벽 (행 짝수 = 벽 윗면, 홀수 = 벽 앞면 / 열 = 덩어리 번호)
    a5f: { size: 32 },               // A5_fantasy: 풀·흙·디딤돌·나무 바닥·다다미·붉은 카펫
    a5w: { size: 32 },               // A5_white: 흰 돌바닥
  },

  // 맵 글자 → { t: 타일(여러 개면 겹쳐 그림), solid: 못 지나감, sight: 시야를 막음, shadow: 늘 그림자, draw: 덧그림 }
  legend: {
    ' ': { name: '허공', color: '#000', solid: true, sight: true },
    'R': { name: '옥상 바닥', t: 'mod:2,2' },
    'H': { name: '옥상 난간', t: 'mod:2,2', draw: 'rail', solid: true },
    'q': { name: '물탱크 자리', t: 'mod:2,2', solid: true, sight: true },
    'T': { name: '건물 지붕', t: 'a3:0,0', solid: true, sight: true },
    'U': { name: '이자카야 지붕', t: 'a3:2,0', solid: true, sight: true },
    'W': { name: '건물 벽 (짙은 갈색)', t: 'a3:1,1', solid: true, sight: true },
    'K': { name: '건물 벽 (벽돌)', t: 'a3:3,1', solid: true, sight: true },
    'G': { name: '창고 벽', t: 'a3:4,1', solid: true, sight: true },
    '=': { name: '비상계단', t: 'mod:0,2', draw: 'stairs' },
    'a': { name: '골목 아스팔트', t: 'mod:0,10' },
    'b': { name: '갈라진 아스팔트', t: 'mod:0,10', draw: 'crack' },
    'p': { name: '보도', t: 'mod:1,13' },
    'c': { name: '연석', t: 'mod:1,15' },
    'r': { name: '차도', t: 'mod:0,2' },
    'z': { name: '횡단보도', t: 'mod:4,10' },
    'w': { name: '창고 바닥', t: 'mod:6,0' },
    'S': { name: '반쯤 열린 셔터', t: 'mod:6,0', draw: 'shutter' },

    // ── 스테이지 2 · 병원 ──
    'O': { name: '병원 벽 윗면', t: 'a4w:0,0', solid: true, sight: true },
    'F': { name: '병원 벽 앞면', t: 'a4w:1,1', solid: true, sight: true },
    'Q': { name: '창문 (벽)', t: 'a4w:1,1', draw: 'window', solid: true, sight: true },
    'D': { name: '병실 문 (닫힘)', t: 'a4w:1,1', draw: 'hdoor', solid: true, sight: true },
    'E': { name: '비상구 문', t: 'a4w:1,1', draw: 'exitdoor', solid: true, sight: true },
    'Z': { name: '정문 유리문', t: 'mod:4,8', draw: 'glassdoor', solid: true },
    'j': { name: '병원 복도 (흰 대리석)', t: 'mod:4,8' },
    'J': { name: '로비 바닥 (베이지)', t: 'mod:0,8' },
    'k': { name: '병실 바닥', t: 'mod:0,6' },
    'P': { name: '주차장', t: 'mod:0,10' },
    'l': { name: '주차선', t: 'mod:0,10', draw: 'pline' },
    'A': { name: '열린 문 (병실 입구)', t: 'mod:0,6', draw: 'doorway' },

    // ── 스테이지 3 · 집 ──
    'y': { name: '마당 풀', t: 'a5f:0,2' },
    'Y': { name: '디딤돌', t: 'a5f:0,2', draw: 'stone' },
    'u': { name: '흙', t: 'a5f:2,2' },
    'i': { name: '얼어붙은 연못', color: '#9fc4d4', draw: 'ice', solid: true },
    'h': { name: '집 지붕', t: 'a3:4,0', solid: true, sight: true },
    'V': { name: '집 벽', t: 'a3:1,1', solid: true, sight: true },
    'v': { name: '툇마루', t: 'a5f:1,4' },
    'm': { name: '다다미', t: 'a5f:6,12' },
    'M': { name: '나무 마루', t: 'a5f:2,4' },
    'N': { name: '방 벽', t: 'a3:4,2', solid: true, sight: true },
    'e': { name: '장지문', t: 'a5f:2,4', draw: 'shoji', solid: true, sight: true },
    'f': { name: '후스마', t: 'a5f:2,4', draw: 'fusuma', solid: true, sight: true },
    'I': { name: '철문', t: 'a5f:2,4', draw: 'iron', solid: true, sight: true },
    'L': { name: '교실 미닫이문', t: 'a5f:2,4', draw: 'slide', solid: true, sight: true },
    'n': { name: '열린 장지문', t: 'a5f:2,4', draw: 'shojiopen' },
    'C': { name: '학교 복도 바닥', t: 'mod:2,4' },
    'x': { name: '붉은 카펫', t: 'a5f:5,4' },
    's': { name: '장례식장 바닥', t: 'a5f:0,9' },
    'd': { name: '잔해', t: 'mod:0,10', draw: 'rubble', solid: true, sight: true },
    't': { name: '놀이공원 바닥', t: 'a5f:7,2' },
    '@': { name: '회전목마 자리', t: 'a5f:7,2', solid: true },
    '&': { name: '빨래 건조대 (이불)', t: 'a5f:0,2', draw: 'laundry', solid: true, sight: true },
    '%': { name: '장막', color: '#050308', draw: 'veil', solid: true, sight: true },
    '~': { name: '장막 (지나갈 수 있음)', color: '#050308', draw: 'veil', sight: true },
    'g': { name: '대문 기둥', t: 'a5f:0,2', draw: 'post', solid: true, sight: true },
  },

  // 소품: rect = [열, 행, 너비, 높이] (시트 칸) / foot = 아래 몇 줄이 바닥 칸을 차지하나 (기본 전부)
  //  solid: false 면 지나갈 수 있음 / sight: 시야를 막음 / tall: 인물과 앞뒤로 겹침 / shadow: 그 칸을 그림자로
  props: {
    vending:   { src: 'st', rect: [6, 2, 1, 2], foot: 1, tall: true },      // 자판기
    postbox:   { src: 'st', rect: [4, 2, 1, 1], tall: true },
    neon:      { src: 'st', rect: [8, 6, 2, 3], solid: false },             // GAME 네온
    flyer:     { src: 'st', rect: [7, 8, 1, 1], solid: false },             // 전단지
    shutter_shop: { src: 'st', rect: [11, 6, 3, 3], solid: false },         // 내려간 셔터
    door_back: { src: 'st', rect: [8, 14, 1, 2], solid: false },            // 이자카야 뒷문
    ac_unit:   { src: 'st', rect: [9, 12, 1, 1], tall: true },             // 실외기
    gas:       { src: 'st', rect: [10, 13, 1, 1], tall: true },            // 가스통
    crate:     { src: 'st', rect: [7, 15, 1, 1], tall: true },             // 맥주 상자
    trash:     { src: 'of', rect: [10, 10, 1, 1], tall: true },            // 쓰레기통
    pallet:    { src: 'of', rect: [0, 3, 2, 2], foot: 1, tall: true, sight: true },   // 쌓인 나무 깔판
    chair:     { src: 'of', rect: [15, 11, 1, 1], solid: false },          // 접이식 의자
    sign_blue: { src: 'st', rect: [4, 0, 3, 1], solid: false },            // 파란 간판
    // 병원 (B_hospital)
    bed_h:     { src: 'hos', rect: [0, 10, 2, 1] },                         // 가로 침대
    bed_v:     { src: 'hos', rect: [2, 10, 1, 2] },                         // 세로 침대
    chairs:    { src: 'hos', rect: [12, 10, 3, 1], tall: true },            // 대기 의자 (3칸)
    counter_l: { src: 'hos', rect: [0, 15, 3, 1], tall: true },             // 접수대 (3칸)
    counter_r: { src: 'hos', rect: [3, 15, 3, 1], tall: true },
    desk:      { src: 'hos', rect: [6, 15, 3, 1], tall: true },             // 사무 책상
    iv:        { src: 'hos', rect: [14, 2, 1, 2], foot: 1, tall: true },    // 링거대
    wheelchair:{ src: 'hos', rect: [3, 8, 1, 1], tall: true },
    curtain:   { src: 'hos', rect: [3, 11, 2, 2], foot: 1, tall: true, sight: true },
    shelf:     { src: 'hos', rect: [1, 1, 2, 2], foot: 1, tall: true },     // 약품 선반
    laptop:    { src: 'hos', rect: [6, 13, 1, 1], solid: false },
    stool:     { src: 'hos', rect: [2, 5, 1, 1], tall: true },
  },
};
