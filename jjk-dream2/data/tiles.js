// 타일: 시트(그림 파일) / 맵 글자 → 타일 / 소품.
//  타일 지정 "시트:열,행" (32px 칸 기준). type "A3" 는 2×2 덩어리 자동 이음(건물 지붕·벽)
DATA.tiles = {
  sheets: {
    mod: { size: 32 },               // A5_modern: 바닥
    a3: { size: 32, type: 'A3' },    // A3_buildings: 열·행은 덩어리 번호 (가로 8 × 세로 4)
    st: { size: 32 },                // B_street
    of: { size: 32 },                // B_office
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
  },
};
