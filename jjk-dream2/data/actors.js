// 레케 능력치와, 대사창에 쓰는 이름표.
DATA.actors = {
  reke: {
    name: '레케', fullName: '미도카와 레케',
    sprite: 'reke',                // data/assets.js characters (임시 그림)
    hp: 300, atk: 34, def: 18, agi: 32,
    evade: 0.05,                   // 기본 회피율
    eyeRect: [8, 28, 80, 26],      // 컷인에 쓸 얼굴 그림 속 눈 부분 [x, y, w, h] (96×96 얼굴 기준)
  },
  // 동료 칸 (1장은 비어 있음 — 나중을 위한 자리)
  party: ['reke'],

  // 말하는 사람: say 의 이름 → { name(화면에 보일 이름), face(얼굴 그림 키), color }
  speakers: {
    '레케': { name: '레케', face: 'face_reke', color: '#ff9aa6' },
    '회사원': { name: '회사원', color: '#d8d8d8' },
    '하수인': { name: '하수인', color: '#c8d8ff' },
    '하가': { name: '하가', color: '#d8ffc8' },
    '이지치': { name: '이지치', color: '#cfe0ff' },
    '???': { name: '???', color: '#ffb0c8' },
  },
};
