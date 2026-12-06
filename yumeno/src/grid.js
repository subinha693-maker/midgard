// 격자 규칙과 길찾기.
// 아군 배치 칸: x 0~4, y 0~3 (5×4)
// 적이 걸을 수 있는 칸: x 0~5 (5열은 적이 나오는 '꿈의 틈')
// 아군이 하나도 없으면 적은 x = -1 (결계)로 빠져나가려 한다.
YM.grid = {
  COLS: 5,
  ROWS: 4,
  SPAWN_COL: 5,

  inGrid(x, y) { return x >= 0 && x < this.COLS && y >= 0 && y < this.ROWS; },

  /**
   * 너비 우선 탐색으로 다음 한 걸음을 찾는다.
   * blocked(x,y) → true 면 못 지나감
   * isGoal(x,y)  → 도착 칸
   * fallbackScore(x,y) → 도착할 수 없을 때 가장 점수가 낮은(가까운) 칸으로 간다
   * minX : 걸을 수 있는 가장 왼쪽 열
   */
  nextStep(sx, sy, { blocked, isGoal, fallbackScore, minX = 0 }) {
    const key = (x, y) => x + ',' + y;
    const prev = new Map([[key(sx, sy), null]]);
    const queue = [[sx, sy]];
    let found = null;
    let best = null, bestScore = fallbackScore ? fallbackScore(sx, sy) : Infinity;
    while (queue.length) {
      const [x, y] = queue.shift();
      if ((x !== sx || y !== sy) && isGoal(x, y)) { found = [x, y]; break; }
      if (fallbackScore && (x !== sx || y !== sy)) {
        const s = fallbackScore(x, y);
        if (s < bestScore) { bestScore = s; best = [x, y]; }
      }
      for (const [dx, dy] of YM.util.DIRS) {
        const nx = x + dx, ny = y + dy;
        if (nx < minX || nx > this.SPAWN_COL || ny < 0 || ny >= this.ROWS) continue;
        const k = key(nx, ny);
        if (prev.has(k)) continue;
        if (blocked(nx, ny)) continue;
        prev.set(k, [x, y]);
        queue.push([nx, ny]);
      }
    }
    const dest = found || best;
    if (!dest) return null;
    // 거꾸로 따라가서 첫 걸음을 찾는다
    let cur = dest;
    for (;;) {
      const p = prev.get(key(cur[0], cur[1]));
      if (!p) return null;
      if (p[0] === sx && p[1] === sy) return { x: cur[0], y: cur[1], reached: !!found };
      cur = p;
    }
  },
};
