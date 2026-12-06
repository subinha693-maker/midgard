// 공용 도구 모음. 모든 엔진 코드는 전역 YM 이름공간에 붙는다.
window.YM = window.YM || {};

YM.util = {
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, t) => a + (b - a) * t,
  rand: (a, b) => a + Math.random() * (b - a),
  randInt: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
  choice: (arr) => arr[Math.floor(Math.random() * arr.length)],
  easeOut: (t) => 1 - Math.pow(1 - t, 3),

  // 방향: 0 오른쪽, 1 아래, 2 왼쪽, 3 위 (화면 y는 아래가 +)
  DIRS: [[1, 0], [0, 1], [-1, 0], [0, -1]],
  rotate(dx, dy, dir) {
    switch (dir) {
      case 1: return [-dy, dx];
      case 2: return [-dx, -dy];
      case 3: return [dy, -dx];
      default: return [dx, dy];
    }
  },
  dirFromVector(dx, dy) {
    if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 0 : 2;
    return dy >= 0 ? 1 : 3;
  },
  // 사각형 안에 점이 있는가 (r = {x,y,w,h})
  hit(r, x, y) { return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; },
};
