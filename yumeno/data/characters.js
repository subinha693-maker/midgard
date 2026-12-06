/*
 * 아군 캐릭터 데이터
 * ------------------------------------------------------------
 * 새 캐릭터를 넣으려면 아래 객체에 항목 하나를 복사해 붙이고 값을 바꾸면 된다.
 *
 * range      : 공격 범위. [앞(+), 아래(+)] 칸 오프셋. 캐릭터가 "오른쪽"을 볼 때 기준.
 *              배치 방향을 바꾸면 자동으로 돌아간다. [1,0] = 바로 앞 1칸.
 * stats.atkInterval : 공속 100일 때 공격 간격(초). 실제 간격 = atkInterval × 100 / 공속
 * stats.atkSpeed    : 공속 스탯(기본 100). 소장품·버프가 이 값을 올린다.
 * attack.type : 'melee'(즉시 타격) | 'projectile'(투사체)
 * skill.type  : src/skills.js 에 있는 술식 종류 이름
 * skill.range : 술식 범위 (없으면 공격 범위 사용)
 * sprite.image: 그림 파일 경로. null 이면 도형 + 이름으로 그린다.
 *               예) 'assets/itadori.png' 를 넣으면 그 그림으로 바뀐다.
 */
window.YM_DATA = window.YM_DATA || {};

YM_DATA.characters = {
  itadori: {
    name: '이타도리 유지',
    short: '이타도리',
    role: '근접 · 저지',
    cost: 10,
    redeploy: 16,            // 회수 후 재배치 대기(초). 쓰러지면 1.5배
    stats: { hp: 760, atk: 30, def: 14, atkInterval: 0.75, atkSpeed: 100 },
    attack: { type: 'melee', color: '#ff6b7f' },
    range: [[1, 0]],
    sprite: { shape: 'circle', color: '#d9405a', accent: '#ffd0d8', label: '이타도리', image: null },
    skill: {
      name: '흑섬',
      desc: '범위 안의 적 하나에게 공격력 600% 일격. 0.000001초의 오차.',
      type: 'blackFlash',
      sp: 12, initSp: 5,
      params: { mult: 6 },
    },
  },

  fushiguro: {
    name: '후시구로 메구미',
    short: '후시구로',
    role: '중거리 · 제어',
    cost: 14,
    redeploy: 20,
    stats: { hp: 560, atk: 24, def: 8, atkInterval: 1.1, atkSpeed: 100 },
    attack: { type: 'melee', color: '#7fb4ff' },
    range: [[1, 0], [2, 0], [1, -1], [1, 1]],
    sprite: { shape: 'hex', color: '#2c4a8c', accent: '#b9d3ff', label: '후시구로', image: null },
    skill: {
      name: '옥견',
      desc: '식신 옥견을 풀어 범위 안 모든 적에게 공격력 240% 피해, 2.5초 기절.',
      type: 'shadowHounds',
      sp: 18, initSp: 6,
      range: [[1, 0], [2, 0], [3, 0], [1, -1], [1, 1], [2, -1], [2, 1]],
      params: { mult: 2.4, stun: 2.5 },
    },
  },

  kugisaki: {
    name: '쿠기사키 노바라',
    short: '쿠기사키',
    role: '원거리 · 직선',
    cost: 12,
    redeploy: 18,
    stats: { hp: 480, atk: 34, def: 6, atkInterval: 1.3, atkSpeed: 100 },
    attack: { type: 'projectile', color: '#ffb36b', speed: 10 },
    range: [[1, 0], [2, 0], [3, 0]],
    sprite: { shape: 'circle', color: '#c46a2c', accent: '#ffe0b8', label: '쿠기사키', image: null },
    skill: {
      name: '공명',
      desc: '앞줄 전체의 적에게 못을 박고, 잠시 뒤 공명시켜 공격력 320% 피해.',
      type: 'resonance',
      sp: 15, initSp: 4,
      range: [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0]],
      params: { mult: 3.2, delay: 0.35 },
    },
  },
};
