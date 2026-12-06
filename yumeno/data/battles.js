/*
 * 전투 데이터
 * ------------------------------------------------------------
 * spawns : { t: 등장 시각(초), enemy: 적 id, row: 0~3 (없으면 무작위) }
 * party  : 이 전투에서 쓸 캐릭터 (2단계부터는 런 시작 시 고른 캐릭터로 바뀐다)
 */
window.YM_DATA = window.YM_DATA || {};

YM_DATA.battles = {
  shibuya_test: {
    name: '시부야역 지하 5층 — 시험 전투',
    startCost: 14,
    costRate: 1,      // 초당 주술력
    maxCost: 99,
    life: 3,          // 결계 내구도. 적이 왼쪽 끝을 넘으면 1 감소
    party: ['itadori', 'fushiguro', 'kugisaki'],
    spawns: [
      { t: 4, enemy: 'lowCurse', row: 1 },
      { t: 7, enemy: 'lowCurse', row: 2 },
      { t: 12, enemy: 'lowCurse' },
      { t: 14, enemy: 'lowCurse' },
      { t: 19, enemy: 'lowCurse', row: 0 },
      { t: 20, enemy: 'lowCurse', row: 3 },
      { t: 26, enemy: 'lowCurse' },
      { t: 27, enemy: 'lowCurse' },
      { t: 28, enemy: 'lowCurse' },
      { t: 36, enemy: 'lowCurse', row: 1 },
      { t: 37, enemy: 'lowCurse', row: 2 },
      { t: 38, enemy: 'lowCurse', row: 0 },
      { t: 39, enemy: 'lowCurse', row: 3 },
      { t: 48, enemy: 'lowCurse' },
      { t: 49, enemy: 'lowCurse' },
      { t: 50, enemy: 'lowCurse' },
      { t: 51, enemy: 'lowCurse' },
      { t: 52, enemy: 'lowCurse' },
    ],
  },
};
