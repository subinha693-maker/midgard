// 잠입 계산: 시야(부채꼴·벽 가림), 발각 게이지, 적의 움직임 패턴, 길 찾기.
// 그림은 StageScene 이 그리고, 여기는 계산만 한다.
const DIR_ANGLE = { right: 0, down: 90, left: 180, up: 270 };
const DIR_VEC = { right: [1, 0], down: [0, 1], left: [-1, 0], up: [0, -1] };

const Stealth = {
  // ── 각도 도우미 ──
  norm(a) { a %= 360; if (a > 180) a -= 360; if (a < -180) a += 360; return a; },
  angleTo(x1, y1, x2, y2) { return Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; },
  dirFromAngle(a) { a = ((a % 360) + 360) % 360; return a < 45 || a >= 315 ? 'right' : a < 135 ? 'down' : a < 225 ? 'left' : 'up'; },
  dirToward(x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'right' : 'left';
    return dy >= 0 ? 'down' : 'up';
  },

  // 눈이 지나갈 수 있나 (벽·높은 물건은 막음)
  // st = StageScene (blocksSight(x, y) 를 가짐)
  los(st, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy);
    const n = Math.ceil(d / 0.2);
    for (let i = 1; i < n; i++) {
      const fx = x1 + dx * i / n, fy = y1 + dy * i / n;
      const tx = Math.round(fx), ty = Math.round(fy);
      if ((tx === x1 && ty === y1) || (tx === x2 && ty === y2)) continue;
      if (st.blocksSight(tx, ty)) return false;
    }
    return true;
  },

  // 적 e 가 칸 (tx, ty) 를 보고 있나
  sees(st, e, tx, ty) {
    if (!e.alive() || e.blindNow()) return false;
    const v = e.vision();
    const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
    if (d > v.range + 0.01) return false;
    if (d < 0.5) return true;
    if (!e.wide) {
      const diff = Math.abs(this.norm(this.angleTo(e.x, e.y, tx, ty) - e.angle));
      if (diff > v.angle / 2 + 0.5) return false;
    }
    return this.los(st, e.x, e.y, tx, ty);
  },

  // 시야 부채꼴의 꼭짓점들 (픽셀). 벽에 닿으면 거기서 끊김
  conePoints(st, e) {
    const v = e.vision(), T = TILE;
    const cx = e.x, cy = e.y;
    const pts = [[cx * T + T / 2, cy * T + T / 2]];
    const half = e.wide ? 180 : v.angle / 2;
    const step = e.wide ? 12 : 5;
    for (let a = -half; a <= half + 0.01; a += step) {
      const rad = (e.angle + a) * Math.PI / 180;
      const ux = Math.cos(rad), uy = Math.sin(rad);
      let r = 0;
      while (r < v.range) {
        const nr = Math.min(v.range, r + 0.25);
        const tx = Math.round(cx + ux * nr), ty = Math.round(cy + uy * nr);
        if (!(tx === cx && ty === cy) && st.blocksSight(tx, ty)) break;
        r = nr;
      }
      r = Math.max(r, 0.5);
      pts.push([(cx + ux * r) * T + T / 2, (cy + uy * r) * T + T / 2]);
    }
    return pts;
  },

  // 발각 게이지가 오르는 속도 (초당)
  riseRate(st, e, d, shadow, sneak) {
    const C = DATA.config, v = e.vision();
    const k = Math.min(1, d / Math.max(1, v.range));
    const dist = C.gaugeNearRate + (C.gaugeFarRate - C.gaugeNearRate) * k;
    const alert = Game.run && Game.run.alertAll ? C.alertGaugeRate : 1;   // 맵 전체 경계
    return C.gaugeRiseBase * dist * (shadow ? C.shadowGaugeRate : 1) * (sneak ? C.sneakGaugeRate : 1) * (e.def.gaugeRate || 1) * alert;
  },

  // 길 찾기 (네 방향, 너비 우선). 가장 가까운 길 [ [x,y], ... ] (출발 칸 제외). 못 가면 null
  path(st, sx, sy, gx, gy, passable, maxN = 2000) {
    if (sx === gx && sy === gy) return [];
    const key = (x, y) => y * st.W + x;
    const prev = new Map([[key(sx, sy), -1]]);
    const q = [[sx, sy]];
    let n = 0;
    while (q.length && n++ < maxN) {
      const [x, y] = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (prev.has(k)) continue;
        const goal = nx === gx && ny === gy;
        if (!goal && !passable(nx, ny)) continue;
        if (goal && !passable(nx, ny)) continue;
        prev.set(k, key(x, y));
        if (goal) {
          const out = []; let c = k;
          while (c !== key(sx, sy)) { out.unshift([c % st.W, Math.floor(c / st.W)]); c = prev.get(c); }
          return out;
        }
        q.push([nx, ny]);
      }
    }
    return null;
  },

  // 조건식의 "적:id" — 0 살아 있음, 1 기절, 2 쓰러짐(처단)
  enemyStateNum(id) {
    if (!window.Stage || !Stage.enemies) return 0;
    const e = Stage.enemies.find(x => x.id === id);
    if (!e) {
      // 다른 층(맵)에 있는 적: 저장해 둔 모습으로
      const maps = (Game.run && Game.run.maps) || {};
      for (const m of Object.values(maps)) { const d = (m.enemies || []).find(x => x.id === id); if (d) return d.state === 'down' ? 1 : d.state === 'dead' ? 2 : 0; }
      return 0;
    }
    return e.state === 'down' ? 1 : (e.state === 'dead' || e.state === 'fled') ? 2 : 0;
  },
};

// ───────────── 필드의 적 하나 ─────────────
class FieldEnemy {
  constructor(scene, def) {
    this.scene = scene;
    this.id = def.id;
    this.mapDef = def;
    this.def = Object.assign({}, DATA.enemies[def.enemy] || {}, def);   // 맵에 적은 값이 우선
    if (!DATA.enemies[def.enemy]) Loader.warn(`맵의 적 "${def.id}": 적 종류 "${def.enemy}" 가 data/enemies.js 에 없습니다`);
    this.x = def.at[0]; this.y = def.at[1];
    this.home = [this.x, this.y];
    this.angle = DIR_ANGLE[def.dir || 'down'];
    this.targetAngle = this.angle;
    this.gauge = 0;
    this.state = 'calm';        // calm / suspect / alert / down / dead / fled
    this.wide = false;          // look 패턴: 잠깐 360도
    this.lastSeen = null;
    this.alertUntil = 0;
    this.noticed = new Set();   // 이미 본 쓰러진 몸
    this.t = 0;                 // 패턴 시계
    this.step = 0;              // turn 패턴 순서 / patrol 목적지 번호
    this.dirSign = 1;
    this.moving = null;         // { from:[x,y], to:[x,y], p }
    this.pauseT = 0;
    this.path = null;
    this.px = this.x * TILE + TILE / 2; this.py = this.y * TILE + TILE / 2;
    this.lookT = 0;             // 시야 공유: 잠깐 그 칸을 봄
    this.freezeUntil = 0;       // 몽유 환자: 전투 뒤 잠깐 멈춤
    this.waitSpawn = !!(def.if && !Cond.test(def.if));   // 조건이 맞아야 나타나는 적 (교대 경비원·탈출 때 늘어나는 주령)
  }
  // 지금 눈이 감겨 있나: blind / visionIf(조건) / 숨소리(breathLink) / 몽유 환자
  blindNow() {
    const d = this.def;
    if (d.blind || d.sleepwalker || d.zone) return true;
    if (d.visionIf && !Cond.test(d.visionIf)) return true;
    if (d.breathLink && this.scene.breath) {
      const ph = this.scene.breath.phase;
      if (ph === 'calm') return true;
      if (ph === 'toss' && d.breathLink === 'body') return true;
    }
    return false;
  }
  hearR() { return this.def.hear || DATA.config.walkerHearRadius; }
  frozen() { return this.freezeUntil > this.scene.ctime; }
  // 움직이는 감지 구역 (하늘의 손 그림자): 사각형 안이면 참
  inZone(x, y) {
    const z = this.def.zone, cx = this.px / TILE - 0.5, cy = this.py / TILE - 0.5;
    return Math.abs(x - cx) <= z.w / 2 && Math.abs(y - cy) <= z.h / 2;
  }
  alive() { return this.state !== 'down' && this.state !== 'dead' && this.state !== 'fled' && this.state !== 'gone'; }
  vision() {
    const v = Object.assign({}, DATA.config.vision, this.def.vision || {});
    if (Game.run && Game.run.alertAll && !this.def.civilian) v.range += DATA.config.alertVisionPlus;
    return v;
  }
  pattern() {
    const p = this.def.pattern || { type: 'stand' };
    // 조건이 있는 패턴: [{ if, type... }, ...] 중 맞는 첫 것
    if (Array.isArray(p)) return p.find(x => Cond.test(x.if)) || { type: 'stand' };
    return p;
  }
  occupies(x, y) {
    if (!this.alive() || this.def.wall || this.def.zone) return false;
    if (this.x === x && this.y === y) return true;
    return !!(this.moving && this.moving.to[0] === x && this.moving.to[1] === y);
  }

  // 매 프레임 (dt 초). 대사·일시정지 중엔 부르지 않음
  update(dt) {
    if (!this.alive()) return;
    const st = this.scene, C = DATA.config, pat = this.pattern();
    // 걷는 중
    // 숨소리: 비명이면 360도
    if (this.def.breathLink && st.breath) this.wide = st.breath.phase === 'scream';
    if (this.moving) {
      let spd = (this.state === 'calm' ? (pat.speed || (this.def.sleepwalker ? C.walkerSpeed : C.enemyWalkSpeed)) : C.enemyAlertSpeed);
      if (Game.run && Game.run.alertAll && !this.def.civilian) spd *= C.alertSpeedRate;
      this.moving.p += dt * spd;
      const [fx, fy] = this.moving.from, [tx, ty] = this.moving.to;
      const p = Math.min(1, this.moving.p);
      this.px = (fx + (tx - fx) * p) * TILE + TILE / 2; this.py = (fy + (ty - fy) * p) * TILE + TILE / 2;
      if (p >= 1) { this.x = tx; this.y = ty; this.moving = null; }
      else { this.turnToward(dt); return; }
    }
    if (pat.turnSpeed) this.turnRate = pat.turnSpeed;
    if (this.def.sleepwalker && this.frozen()) return;
    // 시야 공유로 다른 주령이 의심한 칸을 잠깐 봄
    if (this.lookT > 0 && this.lookAt) { this.lookT -= dt; this.wide = false; this.targetAngle = Stealth.angleTo(this.x, this.y, this.lookAt[0], this.lookAt[1]); this.turnToward(dt); return; }
    const suspicious = this.gauge >= C.suspectAt && this.lastSeen && !this.def.sleepwalker;
    if (suspicious && !pat.noChase) this.investigate(dt, pat);
    else this.runPattern(dt, pat);
    this.turnToward(dt);
  }

  turnToward(dt) {
    const d = Stealth.norm(this.targetAngle - this.angle);
    const max = (this.turnRate || DATA.config.turnSpeed) * dt;
    this.angle += Math.abs(d) <= max ? d : Math.sign(d) * max;
  }

  runPattern(dt, pat) {
    this.t += dt;
    const type = pat.type;
    if (type === 'turn') {
      // dirs: ["down", "left"] 방향 이름 / angles: [60, 120] 각도(오른쪽 0, 아래 90)
      const list = pat.angles || (pat.dirs || ['down']).map(d => DIR_ANGLE[d]);
      if (this.t >= (pat.every || 2)) { this.t = 0; this.step = (this.step + 1) % list.length; }
      this.targetAngle = list[this.step % list.length];
    } else if (type === 'look') {
      const every = pat.every || 4, dur = pat.dur || 1;
      const ph = this.t % (every + dur);
      this.wide = ph >= every;
      this.targetAngle = DIR_ANGLE[pat.dir || this.mapDef.dir || 'down'];
    } else if (type === 'patrol') {
      if (this.pauseT > 0) { this.pauseT -= dt; return; }
      const route = pat.route || [this.home];
      const goal = route[this.step % route.length];
      if (this.x === goal[0] && this.y === goal[1]) {
        this.pauseT = pat.pause || 1;
        if (route.length > 1) {
          let n = this.step + this.dirSign;
          if (n >= route.length || n < 0) { this.dirSign *= -1; n = this.step + this.dirSign; }
          this.step = n;
        }
        if (pat.lookAt) this.targetAngle = DIR_ANGLE[pat.lookAt[this.step % pat.lookAt.length]] ?? this.targetAngle;
        return;
      }
      this.walkToward(goal[0], goal[1]);
    } else if (type === 'wander') {
      // 몽유 환자: 집 근처를 아주 느리게 아무렇게나 (radius 칸 안)
      if (this.pauseT > 0) { this.pauseT -= dt; return; }
      this.pauseT = (pat.pause || 2) * (0.6 + Math.random() * 0.9);
      const R = pat.radius || 2, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const [dx, dy] = dirs[Math.floor(Math.random() * 4)];
      const nx = this.x + dx, ny = this.y + dy;
      if (Math.abs(nx - this.home[0]) <= R && Math.abs(ny - this.home[1]) <= R && this.scene.passableFor(nx, ny, this)) {
        this.moving = { from: [this.x, this.y], to: [nx, ny], p: 0 };
        this.targetAngle = Stealth.angleTo(this.x, this.y, nx, ny);
      }
    } else if (type === 'spin') {
      // 제자리에서 빙글빙글
      this.targetAngle = this.angle + (pat.turn || 90);
      this.turnRate = pat.turnSpeed || 70;
    } else if (type === 'gather') {
      // 한 곳(to)으로 천천히 모여듦. stop 칸 안에 들면 멈춤
      const [gx, gy] = pat.to;
      const stop = pat.stop === undefined ? 2 : pat.stop;
      if (Math.hypot(gx - this.x, gy - this.y) <= stop + (this.id.length % 3) * 0.7) { this.targetAngle = Stealth.angleTo(this.x, this.y, gx, gy); return; }
      if (this.pauseT > 0) { this.pauseT -= dt; return; }
      this.walkToward(gx, gy, true);
      if (!this.moving) this.pauseT = 0.8;
    } else if (type === 'sweep') {
      // 감지 구역이 벽을 무시하고 경로(route)를 오감 (하늘의 손)
      const route = pat.route, spd = pat.speed || 1.5;
      const a = route[this.step % route.length], b = route[(this.step + 1) % route.length];
      const len = Math.max(0.01, Math.hypot(b[0] - a[0], b[1] - a[1]));
      this.sweepP = (this.sweepP || 0) + dt * spd / len;
      if (this.sweepP >= 1) { this.sweepP = 0; this.step = (this.step + 1) % route.length; }
      const p = this.sweepP;
      this.px = (a[0] + (b[0] - a[0]) * p) * TILE + TILE / 2; this.py = (a[1] + (b[1] - a[1]) * p) * TILE + TILE / 2;
      this.x = Math.round(this.px / TILE - 0.5); this.y = Math.round(this.py / TILE - 0.5);
    } else {
      // stand: 처음 방향
      if (!this.def.breathLink) this.wide = false;
      if (pat.dir) this.targetAngle = DIR_ANGLE[pat.dir];
    }
  }

  // 의심: 마지막으로 본 칸 쪽으로 (움직이는 적은 걸어가고, 붙박이는 바라봄)
  investigate(dt, pat) {
    const [lx, ly] = this.lastSeen;
    this.wide = false;
    const mobile = !this.def.wall && (pat.type === 'patrol' || this.def.chase);
    if (mobile && Math.hypot(lx - this.x, ly - this.y) > 1.1) this.walkToward(lx, ly, true);
    else this.targetAngle = Stealth.angleTo(this.x, this.y, lx, ly);
  }

  walkToward(gx, gy, adjacentOk = false) {
    const st = this.scene;
    const pass = (x, y) => st.passableFor(x, y, this);
    const path = Stealth.path(st, this.x, this.y, gx, gy, (x, y) => pass(x, y) || (x === gx && y === gy && adjacentOk));
    if (!path || !path.length) { this.targetAngle = Stealth.angleTo(this.x, this.y, gx, gy); return; }
    const [nx, ny] = path[0];
    if (!pass(nx, ny)) { this.targetAngle = Stealth.angleTo(this.x, this.y, nx, ny); return; }
    this.moving = { from: [this.x, this.y], to: [nx, ny], p: 0 };
    this.targetAngle = Stealth.angleTo(this.x, this.y, nx, ny);
  }

  facingDir() { return Stealth.dirFromAngle(this.angle); }
}
