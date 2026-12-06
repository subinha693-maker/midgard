/*
 * 적 데이터
 * ------------------------------------------------------------
 * ai    : 'weakest'  → 남은 체력이 가장 적은 아군을 노린다
 *         'backline' → 가장 뒷줄(왼쪽) 아군을 노린다
 * range : 공격 가능한 칸(적은 방향이 없으므로 그대로 쓴다)
 * stats.moveTime : 한 칸 이동에 걸리는 시간(초)
 */
window.YM_DATA = window.YM_DATA || {};

YM_DATA.enemies = {
  lowCurse: {
    name: '저급 저주령',
    ai: 'weakest',
    stats: { hp: 200, atk: 22, def: 4, atkInterval: 1.3, moveTime: 0.8 },
    range: [[1, 0], [-1, 0], [0, 1], [0, -1]],
    sprite: { shape: 'diamond', color: '#5b2f8f', accent: '#d7b8ff', label: '저주령', image: null },
  },
};
