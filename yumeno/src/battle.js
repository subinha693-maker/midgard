/*
 * 전투 규칙 (그리기와 입력은 battle_view.js)
 * 좌표: 칸 단위. 칸 (x,y) 의 중심은 (x+0.5, y+0.5).
 */
YM.Battle = class Battle {
  constructor(battleId, opts = {}) {
    const bd = YM_DATA.battles[battleId];
    this.id = battleId;
    this.data = bd;
    this.cost = bd.startCost;
    this.maxCost = bd.maxCost || 99;
    this.costRate = bd.costRate || 1;
    this.life = bd.life;
    this.maxLife = bd.life;
    this.time = 0;
    this.allies = [];
    this.enemies = [];
    this.projectiles = [];
    this.timers = [];
    this.spawns = bd.spawns.slice().sort((p, q) => p.t - q.t);
    this.spawnIdx = 0;
    this.totalEnemies = this.spawns.length;
    this.kills = 0;
    this.skillsCast = 0;
    this.cards = (opts.party || bd.party).map((id) => ({ id, def: YM_DATA.characters[id], cooldown: 0, cooldownMax: 1, deployed: false }));
    // 전역 보정치. 3단계에서 소장품이 이 값을 바꾼다.
    this.mods = Object.assign({ atkSpeed: 0, atk: 0, skillCharge: 1, costRate: 0 }, opts.mods || {});
    // 칸 상태. 'normal' | 'collapsed'(무너짐, 배치 불가) — '꿈의 격자'용 자리
    this.cells = [];
    for (let y = 0; y < YM.grid.ROWS; y++) {
      this.cells.push([]);
      for (let x = 0; x < YM.grid.COLS; x++) this.cells[y].push({ state: 'normal' });
    }
    this.fx = new YM.FX();
    this.hitstop = 0;
    this.result = null; // 'win' | 'lose'
    this.events = [];   // 화면에 알릴 일 (술식 컷인 등)
    this.nextId = 1;
    this.L = { gx: 0, gy: 0, cell: 84 };
  }

  // ---------- 좌표 ----------
  px(x, y) { return { x: this.L.gx + x * this.L.cell, y: this.L.gy + y * this.L.cell }; }
  distTo(a, b) { return Math.abs(a.rx - b.rx) + Math.abs(a.ry - b.ry); }
  allyAt(x, y) { return this.allies.find((a) => !a.dead && a.cx === x && a.cy === y); }
  enemyAt(x, y) { return this.enemies.find((e) => !e.dead && e.cx === x && e.cy === y); }

  // ---------- 아군 ----------
  cardOf(id) { return this.cards.find((c) => c.id === id); }

  canDeployCard(card) { return card && !card.deployed && card.cooldown <= 0 && this.cost >= card.def.cost; }

  canDeployAt(x, y) {
    return YM.grid.inGrid(x, y) && this.cells[y][x].state === 'normal' && !this.allyAt(x, y) && !this.enemyAt(x, y);
  }

  deploy(id, x, y, dir) {
    const card = this.cardOf(id);
    if (!this.canDeployCard(card) || !this.canDeployAt(x, y)) return null;
    const d = card.def;
    this.cost -= d.cost;
    card.deployed = true;
    const a = {
      kind: 'ally', uid: this.nextId++, id, def: d,
      cx: x, cy: y, rx: x + 0.5, ry: y + 0.5, dir,
      maxHp: d.stats.hp, hp: d.stats.hp,
      atk: d.stats.atk, armor: d.stats.def,
      sp: d.skill.initSp || 0, spMax: d.skill.sp,
      attackTimer: 0.15, anim: { lunge: 0, lungeDur: 0.2, lx: 1, ly: 0, spawn: 0 },
      hitFlash: 0, buffs: [],
    };
    this.allies.push(a);
    const p = this.px(a.rx, a.ry);
    this.fx.ring(p.x, p.y, { r1: 60, color: d.sprite.accent, width: 5, life: 0.45 });
    this.fx.burst(p.x, p.y, { count: 24, color: [d.sprite.color, d.sprite.accent, '#b89cff'], speed: 200, life: 0.5 });
    this.fx.shake(3);
    return a;
  }

  retreat(a) {
    if (a.dead) return;
    a.dead = true;
    const card = this.cardOf(a.id);
    const refund = Math.floor(a.def.cost * 0.5);
    this.cost = Math.min(this.maxCost, this.cost + refund);
    card.deployed = false;
    card.cooldown = card.cooldownMax = a.def.redeploy;
    const p = this.px(a.rx, a.ry);
    this.fx.burst(p.x, p.y, { count: 18, color: ['#b89cff', '#ffffff'], speed: 160, life: 0.5 });
    this.fx.text(p.x, p.y - 20, `회수 +${refund}`, { color: '#cbb6ff', size: 15 });
  }

  // 실제 공속 = 기본 공속 + 전역 보정 + 버프
  atkSpeedOf(a) {
    let s = (a.def.stats.atkSpeed || 100) + this.mods.atkSpeed;
    for (const b of a.buffs) s += b.atkSpeed || 0;
    return Math.max(10, s);
  }
  atkIntervalOf(a) { return a.def.stats.atkInterval * 100 / this.atkSpeedOf(a); }
  atkOf(a) { return a.atk * (1 + this.mods.atk); }

  rangeCells(a, offsets) {
    return offsets.map(([dx, dy]) => { const [rx, ry] = YM.util.rotate(dx, dy, a.dir); return [a.cx + rx, a.cy + ry]; });
  }

  // 적이 지금 서 있는 칸 (이동 중이면 절반 넘게 간 쪽)
  enemyCell(e) { return [Math.floor(e.rx), Math.floor(e.ry)]; }

  enemiesInRange(a, offsets) {
    const cells = this.rangeCells(a, offsets);
    return this.enemies.filter((e) => {
      if (e.dead || e.spawnT < 0.5) return false;
      const [ex, ey] = this.enemyCell(e);
      return cells.some(([x, y]) => x === ex && y === ey);
    });
  }

  castSkill(a) {
    if (a.dead || a.sp < a.spMax) return false;
    const fn = YM.skills[a.def.skill.type];
    if (!fn) { console.warn('없는 술식:', a.def.skill.type); return false; }
    // 술식 피해는 소장품 공격력 보정을 받도록 잠시 atk 를 바꿔 넘긴다
    const proxy = Object.create(a);
    proxy.atk = this.atkOf(a);
    const ok = fn(this, proxy, a.def.skill);
    if (ok) {
      a.sp = 0;
      this.skillsCast++;
      this.events.push({ type: 'skill', ally: a });
    } else {
      const p = this.px(a.rx, a.ry);
      this.fx.text(p.x, p.y - 30, '범위 안에 적 없음', { size: 13, color: '#bfb3d9' });
    }
    return ok;
  }

  // ---------- 피해 ----------
  damage(t, amount, opt = {}) {
    if (t.dead) return 0;
    const raw = opt.ignoreDef ? amount : amount - t.armor;
    const dmg = Math.max(1, Math.round(Math.max(amount * 0.1, raw)));
    t.hp -= dmg;
    t.hitFlash = 0.15;
    const p = this.px(t.rx, t.ry);
    const ally = t.kind === 'ally';
    this.fx.text(p.x + YM.util.rand(-10, 10), p.y - 22, String(dmg), {
      size: opt.crit ? 26 : 15, color: ally ? '#ff8a8a' : (opt.crit ? '#ffe066' : '#ffffff'), pop: !!opt.crit, life: opt.crit ? 1 : 0.7,
    });
    if (t.hp <= 0) this.kill(t);
    return dmg;
  }

  kill(t) {
    t.dead = true;
    const p = this.px(t.rx, t.ry);
    if (t.kind === 'enemy') {
      this.kills++;
      this.fx.burst(p.x, p.y, { count: 30, color: [t.def.sprite.color, t.def.sprite.accent, '#1a0628'], speed: 240, life: 0.6, size: 4 });
      this.fx.ring(p.x, p.y, { r1: 44, color: t.def.sprite.accent, width: 3, life: 0.3 });
    } else {
      const card = this.cardOf(t.id);
      card.deployed = false;
      card.cooldown = card.cooldownMax = t.def.redeploy * 1.5;
      this.fx.burst(p.x, p.y, { count: 40, color: ['#ffffff', t.def.sprite.color, '#5a3a9a'], speed: 260, life: 0.8, size: 4 });
      this.fx.flash('#400020', 0.3, 0.35);
      this.fx.shake(8);
      this.fx.text(p.x, p.y - 30, '쓰러짐', { size: 18, color: '#ff8080' });
      this.events.push({ type: 'allyDown', ally: t }); // 4단계: 꿈의 안정도 감소에 쓴다
    }
  }

  addTimer(delay, fn, realtime = false) { this.timers.push({ t: delay, fn, realtime }); }

  // ---------- 진행 ----------
  update(realDt, timeScale) {
    this.fx.update(realDt);
    this.runTimers(realDt, true);
    if (this.result) return;
    if (this.hitstop > 0) { this.hitstop -= realDt; return; }
    const dt = realDt * timeScale;
    if (dt <= 0) return;
    this.time += dt;
    this.cost = Math.min(this.maxCost, this.cost + (this.costRate + this.mods.costRate) * dt);
    for (const c of this.cards) if (c.cooldown > 0) c.cooldown = Math.max(0, c.cooldown - dt);
    this.runTimers(dt, false);
    this.updateSpawns();
    for (const a of this.allies) if (!a.dead) this.updateAlly(a, dt);
    for (const e of this.enemies) if (!e.dead) this.updateEnemy(e, dt);
    this.updateProjectiles(dt);
    this.allies = this.allies.filter((a) => !a.dead);
    this.enemies = this.enemies.filter((e) => !e.dead);

    if (this.life <= 0) this.result = 'lose';
    else if (this.spawnIdx >= this.spawns.length && this.enemies.length === 0) this.result = 'win';
  }

  runTimers(dt, realtime) {
    for (const tm of this.timers) if (tm.realtime === realtime) tm.t -= dt;
    const due = this.timers.filter((tm) => tm.t <= 0);
    this.timers = this.timers.filter((tm) => tm.t > 0);
    for (const tm of due) tm.fn();
  }

  updateSpawns() {
    while (this.spawnIdx < this.spawns.length && this.spawns[this.spawnIdx].t <= this.time) {
      const s = this.spawns[this.spawnIdx];
      const col = YM.grid.SPAWN_COL;
      const rows = [0, 1, 2, 3].filter((r) => !this.enemyAt(col, r));
      if (!rows.length) return; // 틈이 꽉 찼으면 다음 프레임에 다시
      const row = s.row != null && rows.includes(s.row) ? s.row : YM.util.choice(rows);
      this.spawnEnemy(s.enemy, col, row);
      this.spawnIdx++;
    }
  }

  spawnEnemy(id, x, y) {
    const d = YM_DATA.enemies[id];
    const e = {
      kind: 'enemy', uid: this.nextId++, id, def: d,
      cx: x, cy: y, rx: x + 0.5, ry: y + 0.5, move: null,
      maxHp: d.stats.hp, hp: d.stats.hp, atk: d.stats.atk, armor: d.stats.def,
      attackTimer: 0.5, stun: 0, spawnT: 0, hitFlash: 0,
      anim: { lunge: 0, lungeDur: 0.25, lx: -1, ly: 0 }, targetUid: null,
    };
    this.enemies.push(e);
    const p = this.px(e.rx, e.ry);
    this.fx.burst(p.x, p.y, { count: 20, color: ['#3a1260', '#a070ff', '#000000'], speed: 120, life: 0.6, size: 5, additive: false });
    return e;
  }

  updateAlly(a, dt) {
    a.hitFlash = Math.max(0, a.hitFlash - dt);
    a.anim.spawn = Math.min(1, a.anim.spawn + dt * 4);
    if (a.anim.lunge > 0) a.anim.lunge = Math.max(0, a.anim.lunge - dt / a.anim.lungeDur);
    a.buffs = a.buffs.filter((b) => (b.t -= dt) > 0);
    if (a.sp < a.spMax) a.sp = Math.min(a.spMax, a.sp + dt * this.mods.skillCharge);

    a.attackTimer -= dt;
    if (a.attackTimer > 0) return;
    const targets = this.enemiesInRange(a, a.def.range);
    if (!targets.length) { a.attackTimer = 0; return; }
    // 가장 가까운 적, 같으면 체력 낮은 적
    targets.sort((p, q) => this.distTo(a, p) - this.distTo(a, q) || p.hp - q.hp);
    const t = targets[0];
    const interval = this.atkIntervalOf(a);
    a.attackTimer = interval;
    a.anim.lunge = 1;
    a.anim.lungeDur = Math.min(0.22, interval * 0.45);
    a.anim.lx = Math.sign(t.rx - a.rx); a.anim.ly = Math.sign(t.ry - a.ry);
    if (a.sp < a.spMax) a.sp = Math.min(a.spMax, a.sp + 1 * this.mods.skillCharge);

    const atk = this.atkOf(a);
    const at = a.def.attack;
    if (at.type === 'projectile') {
      this.projectiles.push({ x: a.rx, y: a.ry, target: t, speed: at.speed || 9, dmg: atk, color: at.color, size: 3, source: a });
    } else {
      this.damage(t, atk, { source: a });
      const p = this.px(t.rx, t.ry);
      const ang = Math.atan2(t.ry - a.ry, t.rx - a.rx);
      this.fx.burst(p.x, p.y, { count: 8, color: [at.color, '#ffffff'], speed: 220, life: 0.25, size: 2.5, angle: ang, spread: 1.4, streak: true });
    }
  }

  updateProjectiles(dt) {
    for (const pr of this.projectiles) {
      const t = pr.target;
      if (t.dead) { pr.done = true; continue; }
      const dx = t.rx - pr.x, dy = t.ry - pr.y, d = Math.hypot(dx, dy);
      const step = pr.speed * dt;
      pr.ang = Math.atan2(dy, dx);
      if (d <= step || d < 0.08) {
        pr.done = true;
        if (pr.dmg > 0) this.damage(t, pr.dmg, { source: pr.source });
        if (pr.onHit) pr.onHit();
        const p = this.px(t.rx, t.ry);
        this.fx.burst(p.x, p.y, { count: 8, color: [pr.color, '#ffffff'], speed: 160, life: 0.25, size: 2 });
      } else {
        pr.x += dx / d * step; pr.y += dy / d * step;
      }
    }
    this.projectiles = this.projectiles.filter((p) => !p.done);
  }

  // ---------- 적 행동 ----------
  pickTarget(e) {
    const alive = this.allies.filter((a) => !a.dead);
    if (!alive.length) return null;
    if (e.def.ai === 'backline') {
      return alive.sort((p, q) => p.cx - q.cx || p.hp - q.hp)[0];
    }
    // weakest: 남은 체력이 가장 적은 아군, 같으면 뒷줄
    return alive.sort((p, q) => p.hp - q.hp || p.cx - q.cx)[0];
  }

  alliesInReach(e) {
    return this.allies.filter((a) => !a.dead && e.def.range.some(([dx, dy]) => e.cx + dx === a.cx && e.cy + dy === a.cy));
  }

  updateEnemy(e, dt) {
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    if (e.spawnT < 1) { e.spawnT = Math.min(1, e.spawnT + dt * 1.6); if (e.spawnT < 0.6) return; }
    if (e.anim.lunge > 0) e.anim.lunge = Math.max(0, e.anim.lunge - dt / e.anim.lungeDur);
    if (e.stun > 0) { e.stun -= dt; return; }
    e.attackTimer -= dt;

    if (e.move) {
      e.move.t += dt;
      const k = Math.min(1, e.move.t / e.move.dur);
      e.rx = YM.util.lerp(e.move.fx, e.cx, k) + 0.5;
      e.ry = YM.util.lerp(e.move.fy, e.cy, k) + 0.5;
      if (k < 1) return;
      e.move = null;
      if (e.cx < 0) { this.leak(e); return; }
    }

    const target = this.pickTarget(e);
    e.targetUid = target ? target.uid : null;
    const reach = this.alliesInReach(e);

    if (target && reach.includes(target)) { this.enemyAttack(e, target); return; }

    const blocked = (x, y) => (x >= 0 && !!this.allyAt(x, y)) || this.enemies.some((o) => o !== e && !o.dead && o.cx === x && o.cy === y);
    let step;
    if (target) {
      const isGoal = (x, y) => e.def.range.some(([dx, dy]) => x + dx === target.cx && y + dy === target.cy);
      step = YM.grid.nextStep(e.cx, e.cy, {
        blocked, isGoal,
        fallbackScore: (x, y) => Math.abs(x - target.cx) + Math.abs(y - target.cy),
      });
      // 목표에 닿을 수 없는데 옆에 다른 아군이 있으면 그 아군을 친다
      if ((!step || !step.reached) && reach.length) {
        this.enemyAttack(e, reach.sort((p, q) => p.hp - q.hp)[0]);
        return;
      }
    } else {
      // 아군이 없으면 결계(왼쪽 끝)로 빠져나간다
      step = YM.grid.nextStep(e.cx, e.cy, { blocked, isGoal: (x) => x === -1, minX: -1, fallbackScore: (x) => x + 1 });
    }
    if (step) {
      e.move = { fx: e.cx, fy: e.cy, t: 0, dur: e.def.stats.moveTime };
      e.cx = step.x; e.cy = step.y;
    }
  }

  enemyAttack(e, a) {
    if (e.attackTimer > 0) return;
    e.attackTimer = e.def.stats.atkInterval;
    e.anim.lunge = 1;
    e.anim.lx = Math.sign(a.cx - e.cx); e.anim.ly = Math.sign(a.cy - e.cy);
    this.damage(a, e.atk, { source: e });
    const p = this.px(a.rx, a.ry);
    this.fx.burst(p.x, p.y, { count: 8, color: ['#b070ff', '#2a0040'], speed: 160, life: 0.3, size: 3 });
  }

  leak(e) {
    e.dead = true;
    this.life--;
    const p = this.px(0, e.ry);
    this.fx.flash('#ff2050', 0.4, 0.35);
    this.fx.shake(12);
    this.fx.burst(p.x, p.y, { count: 40, color: ['#ff4070', '#ffffff', '#7a2aff'], speed: 300, life: 0.6 });
    this.fx.text(p.x + 30, p.y, '결계 손상!', { size: 20, color: '#ff6080' });
  }
};
