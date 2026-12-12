// 잠입 필드에 스테이지 2·3 기능을 더한다 (StageScene 에 함수를 붙임).
//  · 층 이동(한 스테이지 여러 맵)          · 게임 안 시계, 시간표(schedule), 타이머(교대 03:00)
//  · 쓰러진 사람 끌기                     · 몽유 환자(듣는 범위·비명·혼잣말)
//  · 꿈 칸(카펫 무늬, 발소리 커짐)         · 시야 공유(linkGroup) 붉은 실
//  · 방이 바뀌는 문(doorGraph)            · 노인의 숨소리(breath) · 분신 흩뜨리기
//  · 현실 위에 꿈 풍경 겹치기(overlay)     · 실밥 풀리듯 터지는 연출(unravel)
// 수치는 data/config.js, 맵마다 정하는 것은 data/maps/*.js (docs/script_guide.md 의 "맵 데이터" 참고)

// "02:00" → 7200 (게임 안 초)
function clockSec(s) {
  if (typeof s === 'number') return s;
  const p = String(s).split(':').map(Number);
  return (p[0] || 0) * 3600 + (p[1] || 0) * 60 + (p[2] || 0);
}
function fmtGameSec(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

Object.assign(StageScene.prototype, {
  // ───────── 시작·끝 ─────────
  initExt() {
    const run = Game.run, M = this.map, S = this.stageDef;
    run.maps = run.maps || {};
    run.timers = run.timers || [];
    run.fired = run.fired || {};
    run.doors = run.doors || {};
    run.roomSeen = run.roomSeen || {};
    run.scatters = run.scatters || 0;
    if (run.clock === undefined && S.clockStart !== undefined) run.clock = clockSec(S.clockStart);
    this.drag = null;
    this.bumpT = 0;
    this.spawnVer = -1;
    this.ripples = [];
    this.bubbles = [];
    this.screaming = false;
    // 꿈 칸
    this.dreamCand = [];
    for (const a of M.dream || []) {
      if (a.length === 4) { for (let y = a[1]; y <= a[3]; y++) for (let x = a[0]; x <= a[2]; x++) this.dreamCand.push([x, y]); }
      else this.dreamCand.push(a);
    }
    this.dreamCand = this.dreamCand.filter(([x, y]) => this.inside(x, y) && !this.solid[y][x]);
    this.dreamOn = new Set();
    this.dreamState = { mode: M.dreamMode || 'off', n: 0, from: M.dreamFrom || null };
    this.dreamT = 0; this.dreamGrowT = 0;
    this.dreamG = this.add.graphics().setDepth(1);
    this.rippleG = this.add.graphics().setDepth(5004);
    this.extG = this.add.graphics().setDepth(5004);
    this.edgeG = this.add.graphics().setScrollFactor(0).setDepth(6990);   // 화면 가장자리 일렁임 (꿈이 새는 곳)
    this.applyDreamMode(true);
    // 숨소리
    this.breath = null;
    if (run.breathOn && M.breath) this.setBreath(true);
    // 겹친 꿈 풍경
    this.ov = null;
    // 방
    this.room = null;
    // 향 연기 (funeral_smoke): 그 둘레를 그림자 칸으로
    for (const e of this.enemies) {
      const s = e.def.smoke; if (!s) continue;
      for (let y = e.y - s.r; y <= e.y + s.r; y++) for (let x = e.x - s.r; x <= e.x + s.r; x++) if (this.inside(x, y) && Math.hypot(x - e.x, y - e.y) <= s.r + 0.3) this.shadow[y][x] = true;
      this.drawShadows();
    }
  },
  // 등에 매달린 적 (512호 환자의 악몽 주령): 주인을 따라다님
  followHost(e) {
    const h = this.enemies.find(o => o.id === e.def.ride);
    if (!h || !h.alive()) return;
    e.x = h.x; e.y = h.y; e.px = h.px; e.py = h.py; e.angle = e.targetAngle = h.angle;
  },

  // ───────── 장식 (도형) ─────────
  //  futon 이불 / board 칠판(text) / portraits 영정 / photo 벽 사진 / cranes 종이학 / drawing 크레파스 그림 / bonsai 분재
  //  plate 문패(text) / sign 글자 판(text, bg, color) / lamp_post 가로등 / store 편의점 불빛
  buildDecorExt(d, X, Y) {
    const T = TILE, g = this.add.graphics();
    const depth = { futon: 1, board: 2, portraits: 2, photo: 2, sign: 2, plate: 2, store: 2 }[d.type];
    g.setDepth(depth !== undefined ? depth : Y + T);
    let t = null;
    if (d.type === 'futon') {
      const w = (d.w || 2) * T, h = (d.h || 1) * T;
      g.fillStyle(0xe8e0d0, 1).fillRoundedRect(X + 2, Y + 4, w - 4, h - 8, 6);
      g.fillStyle(0x6a4a6a, 1).fillRoundedRect(X + w * 0.3, Y + 2, w * 0.7 - 2, h - 4, 6);
      g.fillStyle(0x8a6a8a, 1).fillRect(X + w * 0.3, Y + h / 2 - 2, w * 0.7 - 4, 3);
      g.fillStyle(0xffffff, 1).fillRoundedRect(X + 4, Y + h / 2 - 9, 16, 18, 5);
    } else if (d.type === 'board') {
      const w = (d.w || 3) * T;
      g.fillStyle(0x4a3220, 1).fillRect(X - 3, Y + 2, w + 6, T - 2);
      g.fillStyle(0x1e3a2a, 1).fillRect(X, Y + 5, w, T - 8);
      t = txt(this, X + 8, Y + T / 2 + 1, d.text || '', 13, '#e8f0e0').setOrigin(0, 0.5).setDepth(3);
    } else if (d.type === 'portraits') {
      const n = d.n || 3;
      g.fillStyle(0x0c0c0c, 1).fillRect(X, Y + 2, n * T, T - 4);
      for (let i = 0; i < n; i++) {
        g.fillStyle(0x1a1a1a, 1).fillRect(X + i * T + 8, Y + 5, T - 16, T - 10);
        g.lineStyle(2, 0x111111, 1).strokeRect(X + i * T + 8, Y + 5, T - 16, T - 10);
        g.fillStyle(0xcfcfcf, 0.25).fillEllipse(X + i * T + T / 2, Y + T / 2, 12, 16);   // 얼굴 없는 자리
        g.fillStyle(0x000000, 1).fillTriangle(X + i * T + 8, Y + 5, X + i * T + 16, Y + 5, X + i * T + 8, Y + 13).fillTriangle(X + i * T + T - 8, Y + 5, X + i * T + T - 16, Y + 5, X + i * T + T - 8, Y + 13);
      }
    } else if (d.type === 'photo') {
      g.fillStyle(0x3a2a18, 1).fillRect(X + 4, Y + 6, T + 8, T - 14);
      g.fillStyle(0xc8b890, 1).fillRect(X + 7, Y + 9, T + 2, T - 20);
      for (let i = 0; i < 4; i++) g.fillStyle(i === 3 ? 0x6a5a40 : 0x141010, 1).fillCircle(X + 13 + i * 11, Y + 18, 4);
    } else if (d.type === 'cranes') {
      for (let i = 0; i < (d.n || 4); i++) { const c = [0xff8aa0, 0x9ad0ff, 0xfff08a, 0xa8f0a8][i % 4]; g.fillStyle(c, 1).fillTriangle(X + 6 + i * 9, Y + 22, X + 12 + i * 9, Y + 12, X + 16 + i * 9, Y + 22); }
    } else if (d.type === 'drawing') {
      g.fillStyle(0xf4f0e4, 1).fillRect(X + 6, Y + 8, 22, 16);
      g.lineStyle(1, 0xff6a6a, 1).strokeCircle(X + 12, Y + 14, 3); g.lineStyle(1, 0x6a8aff, 1).strokeCircle(X + 21, Y + 15, 3);
      g.fillStyle(0xffd23a, 1).fillCircle(X + 26, Y + 10, 2);
    } else if (d.type === 'bonsai') {
      g.fillStyle(0x6a4a30, 1).fillRect(X + 10, Y + 22, 14, 8);
      g.fillStyle(0x2a4a2a, 1).fillEllipse(X + 17, Y + 14, 24, 14);
      g.fillStyle(0xdde8f0, 0.7).fillEllipse(X + 17, Y + 10, 20, 5);
    } else if (d.type === 'plate' || d.type === 'sign') {
      const w = (d.w || 2) * T;
      g.fillStyle(hexColor(d.bg || '#d8c8a0'), 1).fillRect(X + 2, Y + 8, w - 4, T - 16);
      g.lineStyle(1, 0x2a2018, 1).strokeRect(X + 2, Y + 8, w - 4, T - 16);
      t = txt(this, X + w / 2, Y + T / 2, d.text || '', 11, d.color || '#2a2018').setOrigin(0.5).setDepth(3);
    } else if (d.type === 'ribbon') {
      // 빨간 리본 (507호 손목 / 회전목마)
      g.fillStyle(0xd0102a, 1).fillTriangle(X + 16, Y + 16, X + 8, Y + 10, X + 8, Y + 22).fillTriangle(X + 16, Y + 16, X + 24, Y + 10, X + 24, Y + 22);
      g.fillStyle(0xff3a50, 1).fillCircle(X + 16, Y + 16, 3);
      g.fillStyle(0xd0102a, 1).fillRect(X + 13, Y + 18, 2, 9).fillRect(X + 17, Y + 18, 2, 8);
      g.setDepth(5007);   // 겹친 꿈 풍경(overlay)보다 위
    } else if (d.type === 'lamp_post') {
      g.fillStyle(0x30343c, 1).fillRect(X + 15, Y - 30, 4, 58);
      g.fillStyle(0xfff0c0, 1).fillRect(X + 10, Y - 34, 14, 5);
    } else if (d.type === 'store') {
      const w = (d.w || 4) * T;
      g.fillStyle(0xe8f4ff, 0.9).fillRect(X, Y, w, T);
      g.fillStyle(0x2a8a4a, 1).fillRect(X, Y, w, 8);
      t = txt(this, X + w / 2, Y + T / 2 + 3, d.text || '24H', 12, '#205a30').setOrigin(0.5).setDepth(3);
    }
    if (d.hidden) { g.setVisible(false); if (t) t.setVisible(false); }
    this.decor[d.id] = { d, g, t };
  },
  shutdownExt() {
    if (this.ov && this.ov.img) { this.ov.img.destroy(); }
    this.ov = null;
    this.bubbles.forEach(b => b.t.destroy());
    this.bubbles = [];
    UI.breathShown = false;
  },
  // 맵에 들어온 직후 (처음·층 이동·체크포인트 모두)
  afterMapEnter() {
    const r = this.reke;
    const rooms = this.map.rooms || {};
    const id = Object.keys(rooms).find(k => this.inArea(rooms[k], r.x, r.y));
    if (id) this.enterRoom(id, true);
    UI.breathShown = !!this.breath;
  },

  // 층 이동 상태 저장/불러오기
  saveMapState() { Game.run.maps = Game.run.maps || {}; Game.run.maps[this.mapId] = this.worldState(); },
  loadMapState() { const w = (Game.run.maps || {})[this.mapId]; if (w) this.applyWorld(w); },
  extState() { return { dream: Object.assign({}, this.dreamState) }; },
  applyExtState(x) {
    if (x.dream) { this.dreamState = Object.assign({}, x.dream); this.applyDreamMode(true); }
  },

  // 다른 맵으로 (대사 { mapGo: "stage2_stairs", at: [x, y], dir }). 기록·쿨타임은 이어짐
  changeMap(mapId, at, dir) {
    if (!DATA.maps[mapId]) { Loader.warn(`맵 "${mapId}" 가 없습니다`); return Promise.resolve(); }
    this.saveMapState();
    if (this.drag) this.dropDrag();
    return new Promise(res => {
      StageScene.onMapReady = res;
      this.scene.restart({ stageId: this.stageId, mapId, at, dir, cont: true });
    });
  },
  // 칸 이벤트의 go: { map, at, dir } — 암전 → 이동 → 밝게
  goMap(go) {
    Script.run([{ fade: 'out', time: 14 }, { mapGo: go.map, at: go.at, dir: go.dir }, { fade: 'in', time: 14 }]);
  },

  // ───────── 매 프레임 ─────────
  // 조작할 수 있을 때만 (대사·일시정지 중엔 멈춤)
  updateExt(dt) {
    const C = DATA.config, run = Game.run;
    // 게임 안 시계 + 시간표
    if (run.clock !== undefined) {
      run.clock += dt * C.gameTimeScale;
      const list = (this.stageDef.schedule || []).concat(this.map.schedule || []);
      for (const s of list) {
        const key = s.id || s.at;
        if (run.fired[key] || run.clock < clockSec(s.at) || !Cond.test(s.if)) continue;
        run.fired[key] = true;
        Script.run(s.script);
        return;
      }
    }
    // 타이머
    for (const t of run.timers.slice()) {
      t.remain -= dt * C.gameTimeScale;
      if (t.remain <= 0) {
        run.timers = run.timers.filter(x => x !== t);
        if (t.script) { Script.run(t.script); return; }
      }
    }
    // 꿈 칸 늘리기
    const ds = this.dreamState;
    if (ds.mode === 'grow') {
      this.dreamGrowT += dt;
      if (this.dreamGrowT >= C.dreamGrowSec) { this.dreamGrowT = 0; ds.n++; this.applyDreamMode(); }
    }
    // 숨소리
    if (this.breath) this.updateBreath(dt);
    // 몽유 환자 혼잣말
    for (const e of this.enemies) {
      if (!e.alive() || !e.def.talk) continue;
      e.talkT = (e.talkT === undefined ? 2 + Math.random() * 4 : e.talkT) - dt;
      if (e.talkT <= 0) {
        e.talkT = 7 + Math.random() * 5;
        if (Math.hypot(e.x - this.reke.x, e.y - this.reke.y) < 9) this.bubble(e, e.def.talk[(e.talkN = (e.talkN || 0) + 1) % e.def.talk.length]);
      }
    }
    if (this.bumpT > 0) this.bumpT -= dt;
  },
  // 언제나 (대사 중에도: 꿈 깜빡임·겹친 풍경·말풍선)
  updateExtAlways(dt, control) {
    const ds = this.dreamState;
    if (ds.mode === 'blink' || ds.mode === 'grow') {
      this.dreamT += dt;
      if (this.dreamT > 1.7) { this.dreamT = 0; this.applyDreamMode(); }
    }
    if (this.drag && (!Keys.isHeld('ok') || !control) && !this.reke.moving) this.dropDrag();
    if (this.ov) this.updateOverlay(dt);
    this.bubbles = this.bubbles.filter(b => {
      b.life -= dt;
      if (b.life <= 0) { b.t.destroy(); return false; }
      b.t.setPosition(b.e.px, b.e.py - 42).setAlpha(Math.min(1, b.life * 2));
      return true;
    });
    // 화면 가장자리 일렁임 (대사 { edgeWave: true })
    const eg = this.edgeG; eg.clear();
    if (Game.run && Game.run.edgeWave) {
      const t = this.time.now / 1000;
      for (let i = 0; i < 6; i++) {
        const a = 0.035 + 0.025 * Math.sin(t * 1.7 + i * 1.3), w = 6 + i * 5 + 4 * Math.sin(t * 2.3 + i);
        eg.fillStyle(0xff9ad8, a).fillRect(0, 0, w, SCREEN_H).fillRect(SCREEN_W - w, 0, w, SCREEN_H);
        eg.fillStyle(0x9ad8ff, a * 0.8).fillRect(0, 0, SCREEN_W, w * 0.6).fillRect(0, SCREEN_H - w * 0.6, SCREEN_W, w * 0.6);
      }
    }
    // 발소리 물결
    const g = this.rippleG; g.clear();
    this.ripples = this.ripples.filter(r => (r.t += dt) < 0.8);
    for (const r of this.ripples) g.lineStyle(2, 0xffb0e0, 0.5 * (1 - r.t / 0.8)).strokeCircle(r.x, r.y, r.R * (r.t / 0.8));
  },
  arriveExt() {},

  // ───────── 조건이 맞으면 나타나는 적 (교대 경비원, 탈출 때 늘어나는 주령) ─────────
  checkSpawns() {
    if (this.spawnVer === Flags.ver) return;
    this.spawnVer = Flags.ver;
    for (const e of this.enemies) {
      // goneIf: 조건이 맞으면 조용히 사라짐 (교대해서 나간 경비원). 기절·쓰러진 사람은 그대로
      if (e.def.goneIf && e.alive() && Cond.test(e.def.goneIf)) { e.state = 'gone'; e.gauge = 0; if (e.actor) this.tweens.add({ targets: e.actor.spr, alpha: 0, duration: 600, onComplete: () => e.actor.spr.setVisible(false).setAlpha(1) }); continue; }
      if (!e.waitSpawn || !Cond.test(e.def.if)) continue;
      e.waitSpawn = false;
      e.state = 'calm'; e.gauge = 0;
      e.x = e.home[0]; e.y = e.home[1]; e.px = e.x * TILE + TILE / 2; e.py = e.y * TILE + TILE / 2;
      if (e.actor) { e.actor.setPose('stand'); e.actor.spr.setVisible(true).setAlpha(0); this.tweens.add({ targets: e.actor.spr, alpha: 1, duration: 700 }); }
    }
  },

  // ───────── 쓰러진 사람 끌기 ─────────
  bodyNear() {
    const r = this.reke;
    return this.enemies.find(e => e.state === 'down' && e.def.human && !e.def.noDrag && Math.abs(e.x - r.x) + Math.abs(e.y - r.y) === 1) || null;
  },
  startDrag(b) {
    this.drag = b;
    Audio.sfx('select');
    this.reke.dir = Stealth.dirToward(this.reke.x, this.reke.y, b.x, b.y); this.reke.refresh();
    if (!Flags.get('튜토_drag_done')) Flags.set('튜토_drag_done', true);
  },
  // 레케가 한 칸 움직이기 시작: 몸은 레케가 있던 칸으로
  dragStep(x, y) {
    const b = this.drag;
    if (!b || (b.x === x && b.y === y)) { if (b) b.dragTo = null; return; }
    b.dragFrom = [b.x, b.y]; b.dragTo = [x, y];
  },
  dragFollow(p) {
    const b = this.drag;
    if (!b || !b.dragTo) return;
    const [fx, fy] = b.dragFrom, [tx, ty] = b.dragTo;
    b.px = (fx + (tx - fx) * p) * TILE + TILE / 2; b.py = (fy + (ty - fy) * p) * TILE + TILE / 2;
    if (p >= 1) { b.x = tx; b.y = ty; b.dragTo = null; }
  },
  dropDrag() {
    const b = this.drag;
    this.drag = null;
    if (!b) return;
    if (b.dragTo) { b.x = b.dragTo[0]; b.y = b.dragTo[1]; b.dragTo = null; }
    b.px = b.x * TILE + TILE / 2; b.py = b.y * TILE + TILE / 2;
    b.noticed = new Set();
    for (const o of this.enemies) o.noticed.delete(b.id);   // 옮긴 자리에서 다시 들킬 수 있음
    Audio.sfx('thud');
  },
  // 대사 { hideBody: true } — 방금 쓰러뜨린 사람을 가까운 그림자 칸으로 (연출용)
  hideBody() {
    const b = this.lastDown || this.hookEnemy;
    if (!b || b.state !== 'down') return;
    const seen = new Set([b.y * this.W + b.x]), q = [[b.x, b.y, 0]];
    let goal = null;
    while (q.length) {
      const [x, y, d] = q.shift();
      if (this.isShadow(x, y) && !(x === this.reke.x && y === this.reke.y) && d > 0) { goal = [x, y]; break; }
      if (d >= 8) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = ny * this.W + nx;
        if (seen.has(k) || !this.inside(nx, ny) || this.solid[ny][nx] || this.enemyAt(nx, ny) || this.actorAt(nx, ny)) continue;
        seen.add(k); q.push([nx, ny, d + 1]);
      }
    }
    if (!goal) return;
    b.x = goal[0]; b.y = goal[1]; b.px = b.x * TILE + TILE / 2; b.py = b.y * TILE + TILE / 2;
    for (const o of this.enemies) o.noticed.delete(b.id);
    // 레케는 그 옆으로
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const nx = b.x + dx, ny = b.y + dy;
      if (this.passableForReke(nx, ny) && !(nx === b.x && ny === b.y)) { this.warpActor('reke', [nx, ny], Stealth.dirToward(nx, ny, b.x, b.y)); break; }
    }
    this.syncEnemyActor(b);
  },

  // ───────── 부딪힘 (몽유 환자·노인) ─────────
  bumpInto(x, y) {
    if (this.bumpT > 0 || !this.inside(x, y)) return;
    const e = this.enemies.find(o => o.alive() && o.def.sleepwalker && o.x === x && o.y === y);
    if (e) { this.bumpT = 1; this.walkerScream(e, true); return; }
    const a = this.actorAt(x, y);
    if (a && a.def && a.def.onBump) { this.bumpT = 1.5; Script.run(a.def.onBump); }
  },

  // ───────── 몽유 환자의 비명 → 경보 → 근처 악몽 주령이 몰려와 전투 ─────────
  async walkerScream(w, touched) {
    if (this.screaming || this.busy) return;
    const C = DATA.config;
    this.screaming = true; this.busy = true;
    if (this.drag) this.dropDrag();
    this.reke.moving = null; this.reke.stepN = 0; this.reke.refresh();
    Game.run.detections++;
    w.state = 'alert'; w.gauge = 100;
    this.hookEnemy = w;
    this.emote(w.id, '!', { wait: false });
    Audio.sfx('scream'); UI.alarm(true); Audio.sfx('alarm');
    this.cameras.main.shake(260, 0.006);
    // 모든 환자가 같은 쪽으로 고개를 돌림
    for (const o of this.enemies) if (o.alive() && o.def.sleepwalker) o.targetAngle = Stealth.angleTo(o.x, o.y, this.reke.x, this.reke.y);
    await UI.hudFlash('발각', { hold: 450 });
    if (this.stageDef.onScream) { this.busy = false; await Script.run(this.stageDef.onScream); this.busy = true; }
    this.screaming = false;
    w.state = 'calm'; w.gauge = 0;
    const rush = this.enemies.filter(o => o.alive() && !o.def.civilian && !o.def.sleepwalker && !o.def.noBattle && !o.def.zone && !o.def.target && Math.hypot(o.x - w.x, o.y - w.y) <= C.screamRushRadius)
      .sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y)).slice(0, 3);
    if (!rush.length) { UI.alarm(false); this.freezeWalkers(w, 4); this.busy = false; return; }
    // 몰려옴 (짧은 연출)
    for (const o of rush) { this.emote(o.id, '!', { wait: false }); const [tx, ty] = this.rekeTile(); o.targetAngle = Stealth.angleTo(o.x, o.y, tx, ty); }
    await UI.wait(30);
    await this.fightGroup(rush, w);
  },
  // 전투가 끝난 뒤: 그 주변 환자가 잠깐 멈추고, 모여들던 환자는 제자리로 (길이 열림)
  afterFieldBattle(center) { this.freezeWalkers(center, 7, true); },
  freezeWalkers(center, R, home) {
    const C = DATA.config, [rx, ry] = this.rekeTile();
    for (const o of this.enemies) {
      if (!o.alive() || !o.def.sleepwalker) continue;
      const near = Math.hypot(o.x - center.x, o.y - center.y) <= R || Math.hypot(o.x - rx, o.y - ry) <= R;
      if (!near) continue;
      o.freezeUntil = this.ctime + C.walkerFreezeSec;
      if (home && o.pattern().type === 'gather') this.sendHome(o);
    }
  },
  sendHome(o) {
    const [hx, hy] = o.home;
    if (this.enemyAt(hx, hy, o) || (this.reke.x === hx && this.reke.y === hy)) return;
    o.x = hx; o.y = hy; o.px = hx * TILE + TILE / 2; o.py = hy * TILE + TILE / 2; o.moving = null;
    if (o.actor) { o.actor.spr.setAlpha(0); this.tweens.add({ targets: o.actor.spr, alpha: 1, duration: 600 }); }
  },
  // 대사 { walkers: "freeze" | "home", near: 칸 }
  walkersCmd(cmd, near) {
    const C = DATA.config, [rx, ry] = this.rekeTile();
    for (const o of this.enemies) {
      if (!o.alive() || !o.def.sleepwalker) continue;
      if (near && Math.hypot(o.x - rx, o.y - ry) > near) continue;
      o.freezeUntil = this.ctime + C.walkerFreezeSec;
      if (cmd === 'home') this.sendHome(o);
    }
  },
  bubble(e, text) {
    if (!text) return;
    const t = txt(this, e.px, e.py - 42, text, 11, '#dfe8ff', { backgroundColor: '#101828cc', padding: { x: 5, y: 2 }, fontStyle: 'italic' }).setOrigin(0.5, 1).setDepth(6002);
    this.bubbles.push({ e, t, life: 3 });
  },

  // ───────── 시야 공유 (linkGroup) ─────────
  shareSuspicion(e) {
    const g = e.def.linkGroup;
    if (!g) return;
    const spot = e.lastSeen || this.rekeTile();
    for (const o of this.enemies) {
      if (o === e || !o.alive() || o.def.linkGroup !== g || o.blindNow()) continue;
      o.lookAt = spot.slice(); o.lookT = 3;
      this.emote(o.id, '?', { wait: false, time: 40 });
    }
  },

  // ───────── 분신: 체술로 흩어졌다가 다시 모임 ─────────
  scatterClone(e) {
    const C = DATA.config;
    e.state = 'scattered'; e.gauge = 0; e.scatterT = C.cloneScatterSec; e.moving = null;
    Game.run.scatters = (Game.run.scatters || 0) + 1;
    if (e.actor) this.tweens.add({ targets: e.actor.spr, alpha: 0, scaleX: 1.6, duration: 400 });
    for (let i = 0; i < 10; i++) this.ripples.push({ x: e.px + (Math.random() - 0.5) * 30, y: e.py - 20 + (Math.random() - 0.5) * 30, R: 14, t: Math.random() * 0.3 });
  },
  updateScatter(e, dt) {
    e.scatterT -= dt;
    if (e.scatterT > 0) return;
    const C = DATA.config;
    e.state = 'calm'; e.gauge = 0;
    e.x = e.home[0]; e.y = e.home[1]; e.px = e.x * TILE + TILE / 2; e.py = e.y * TILE + TILE / 2;
    e.angle = e.targetAngle = DIR_ANGLE[e.mapDef.dir || 'down'];
    if (e.actor) { this.tweens.killTweensOf(e.actor.spr); e.actor.spr.setScale(1).setAlpha(0).setVisible(true); this.tweens.add({ targets: e.actor.spr, alpha: 1, duration: 600 }); }
    // 다시 모이는 걸 다른 분신이 보면 의심
    for (const o of this.enemies) {
      if (o === e || !o.alive() || !o.def.scatter || o.blindNow()) continue;
      if (Stealth.sees(this, o, e.x, e.y)) { o.gauge = Math.max(o.gauge, C.suspectAt + 5); o.lastSeen = [e.x, e.y]; this.emote(o.id, '?', { wait: false }); }
    }
  },

  // ───────── 꿈 칸 ─────────
  isDream(x, y) { return this.dreamOn.has(y * 1000 + x); },
  ripple(x, y, R) { this.ripples.push({ x, y, R: R * TILE, t: 0 }); },
  // 대사 { dreamTiles: "blink" | "grow" | "all" | "off", from: [x, y] }
  setDream(mode, a = {}) {
    this.dreamState.mode = mode;
    if (a.from) this.dreamState.from = a.from;
    if (mode === 'grow' && a.n !== undefined) this.dreamState.n = a.n;
    this.applyDreamMode(true);
  },
  applyDreamMode(force) {
    const ds = this.dreamState, C = this.dreamCand, M = this.map;
    const on = new Set();
    const key = ([x, y]) => y * 1000 + x;
    if (ds.mode === 'all') C.forEach(p => on.add(key(p)));
    else if (ds.mode === 'blink' || ds.mode === 'grow') {
      const k = M.dreamBlink || 4;
      for (let i = 0; i < k && C.length; i++) on.add(key(C[Math.floor(Math.random() * C.length)]));
      if (ds.mode === 'grow') {
        const from = ds.from || C[0] || [0, 0];
        if (!this.dreamSorted || this.dreamSortedFrom !== String(from)) {
          this.dreamSorted = C.slice().sort((a, b) => Math.hypot(a[0] - from[0], a[1] - from[1]) - Math.hypot(b[0] - from[0], b[1] - from[1]));
          this.dreamSortedFrom = String(from);
        }
        const n = Math.min(this.dreamSorted.length, 3 + ds.n * 2);
        for (let i = 0; i < n; i++) on.add(key(this.dreamSorted[i]));
      }
    }
    this.dreamOn = on;
    this.drawDream();
  },
  drawDream() {
    const g = this.dreamG; if (!g) return;
    g.clear();
    const cols = [0xf4b4c8, 0xfff0a8, 0xb8e4ff, 0xc8f0c0];
    for (const k of this.dreamOn) {
      const x = k % 1000, y = Math.floor(k / 1000), X = x * TILE, Y = y * TILE;
      g.fillStyle(cols[(x + y) % 4], 0.9).fillRect(X, Y, TILE, TILE);
      g.fillStyle(cols[(x + y + 2) % 4], 0.9).fillRect(X, Y, TILE / 2, TILE / 2).fillRect(X + TILE / 2, Y + TILE / 2, TILE / 2, TILE / 2);
      g.fillStyle(0xffffff, 0.85).fillCircle(X + 8, Y + 8, 2).fillCircle(X + 24, Y + 24, 2);
      g.fillStyle(0xff6a8a, 0.8).fillTriangle(X + 22, Y + 5, X + 27, Y + 12, X + 17, Y + 12);
    }
  },

  // ───────── 방이 바뀌는 문 ─────────
  doorAhead(fx, fy) {
    for (const d of this.map.doors || []) if (d.at[0] === fx && d.at[1] === fy && Cond.test(d.if)) return { door: d, id: 'door_' + d.id };
    return null;
  },
  async openDoor(d) {
    if (this.busy) return;
    const run = Game.run, M = this.map;
    const n = run.doors[d.id] || 0;
    run.doors[d.id] = n + 1;
    let dest = (M.doorGraph || {})[d.id];
    if (Array.isArray(dest)) dest = dest[Math.min(n, dest.length - 1)];
    if (!dest) { Loader.warn(`문 "${d.id}" 가 doorGraph 에 없습니다`); return; }
    this.busy = true;
    Audio.sfx('door');
    await UI.fade('out', 14);
    this.busy = false;
    if (typeof dest === 'object') { Script.run([{ mapGo: dest.map, at: dest.at, dir: dest.dir }, { fade: 'in', time: 16 }].concat(dest.script ? [{ call: dest.script }] : [])); return; }
    const room = (M.rooms || {})[dest];
    if (!room) { Loader.warn(`방 "${dest}" 가 맵 rooms 에 없습니다`); UI.fade('in', 10); return; }
    this.warpActor('reke', room.entry, room.dir || 'up');
    this.enterRoom(dest);
    const first = !run.roomSeen[dest];
    run.roomSeen[dest] = true;
    if (first && room.onFirst) Script.run([{ fade: 'in', time: 14 }, { call: room.onFirst }]);
    else UI.fade('in', 14);
  },
  // 대사 { room: "tatami" } — 그 방 입구로
  gotoRoom(id) {
    const room = (this.map.rooms || {})[id];
    if (!room) { Loader.warn(`방 "${id}" 가 없습니다`); return; }
    this.warpActor('reke', room.entry, room.dir || 'up');
    this.enterRoom(id);
    Game.run.roomSeen[id] = true;
  },
  enterRoom(id) {
    const room = this.map.rooms[id];
    this.room = id;
    const [x1, y1, x2, y2] = room.area, T = TILE;
    const w = (x2 - x1 + 1) * T, h = (y2 - y1 + 1) * T;
    const bw = Math.max(w, SCREEN_W), bh = Math.max(h, SCREEN_H);
    const cx = x1 * T + w / 2, cy = y1 * T + h / 2;
    this.cameras.main.setBounds(cx - bw / 2, cy - bh / 2, bw, bh);
    this.cameras.main.centerOn(this.reke.px, this.reke.py);
    if (room.name) UI.toast(room.name, 1600);
    if (room.bgm) Audio.bgm(room.bgm);
  },

  // ───────── 노인의 숨소리 ─────────
  // 대사 { breathWave: true } 켜기 / false 끄기 / "calm" 잠잠함부터 다시
  setBreath(v) {
    if (v === false) { this.breath = null; Game.run.breathOn = false; UI.breathShown = false; return; }
    Game.run.breathOn = true;
    if (!this.breath || v === 'calm') {
      this.breath = { phase: 'calm', t: 0, dur: 1, hist: (this.breath && this.breath.hist) || [], amp: 0.1 };
      this.breathPhaseStart('calm');
    }
    UI.breathShown = true;
  },
  breathPhaseStart(ph) {
    const C = DATA.config, b = this.breath;
    const j = C.breathJitter || 0;
    const len = C.breathCycleSec * (1 + (Math.random() * 2 - 1) * j);
    b.phase = ph; b.t = 0;
    b.dur = Math.max(0.8, len * (C.breathPhases[ph] || 0.3) * (1 + (Math.random() * 2 - 1) * j * 0.5));
    if (ph === 'scream') { Audio.sfx('moan'); this.cameras.main.shake(180, 0.002); }
    if (ph === 'toss') Audio.sfx('rustle');
  },
  updateBreath(dt) {
    const b = this.breath;
    b.t += dt;
    if (b.t >= b.dur) this.breathPhaseStart(b.phase === 'calm' ? 'toss' : b.phase === 'toss' ? 'scream' : 'calm');
  },
  // 파형 높이 (UI 가 그림): 0~1
  breathAmp(time) {
    const b = this.breath; if (!b) return 0;
    const base = { calm: 0.12, toss: 0.45, scream: 0.95 }[b.phase];
    return base * (0.55 + 0.45 * Math.sin(time * (b.phase === 'scream' ? 18 : b.phase === 'toss' ? 9 : 3)));
  },

  // ───────── 현실 위에 꿈 풍경 겹치기 ─────────
  // { overlay: "carousel", area: [x, y, w, h], time: 90 } / { overlay: "carousel", state: "spin" } / { overlay: false }
  overlay(kind, a = {}) {
    if (kind === false || kind === null) {
      if (!this.ov) return Promise.resolve();
      const o = this.ov;
      o.closing = a.tear === false ? 0 : 1;
      return new Promise(res => this.tweens.add({ targets: o.img, alpha: 0, duration: (a.time || 20) * 16.7, onComplete: () => { o.img.destroy(); if (this.ov === o) this.ov = null; res(); } }));
    }
    if (this.ov && this.ov.kind === kind && !a.area) { if (a.state) this.ov.state = a.state; this.ov.st = 0; return Promise.resolve(); }
    if (this.ov) { this.ov.img.destroy(); this.ov = null; }
    const [x, y, w, h] = a.area || [this.reke.x - 5, this.reke.y - 6, 10, 5];
    const W = w * TILE, H = h * TILE, key = 'ov_' + kind;
    if (this.textures.exists(key)) this.textures.remove(key);
    const tex = this.textures.createCanvas(key, W, H);
    const img = this.add.image(x * TILE, y * TILE, key).setOrigin(0).setDepth(5006);
    this.ov = { kind, tex, img, W, H, t: 0, st: 0, state: a.state || 'idle', reveal: (a.time || 60) / 60 };
    this.updateOverlay(0);
    return a.wait === false ? Promise.resolve() : UI.wait(a.time || 60);
  },
  updateOverlay(dt) {
    const o = this.ov;
    o.t += dt; o.st += dt;
    const ctx = o.tex.getContext();
    ctx.clearRect(0, 0, o.W, o.H);
    ctx.save();
    // 젖은 종이처럼 안쪽부터 번지며 나타남
    const p = Math.min(1, o.t / o.reveal);
    if (p < 1) {
      ctx.beginPath();
      for (let i = 0; i < 7; i++) ctx.arc(o.W * (0.2 + 0.1 * i), o.H * (0.5 + 0.25 * Math.sin(i * 2.1)), Math.max(1, (o.W * 0.5) * p * (0.7 + 0.3 * Math.sin(i * 1.7 + o.t * 2))), 0, Math.PI * 2);
      ctx.clip();
    }
    Art.paint(o.kind, ctx, o.W, o.H, { t: o.t, st: o.st, state: o.state });
    ctx.restore();
    // 가장자리를 흐리게
    const gr = ctx.createLinearGradient(0, 0, 0, o.H);
    gr.addColorStop(0, 'rgba(0,0,0,0.35)'); gr.addColorStop(0.15, 'rgba(0,0,0,0)'); gr.addColorStop(0.85, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, o.W, o.H);
    o.tex.refresh();
  },

  // ───────── 실밥 풀리듯 터짐 (몽식귀 처단) ─────────
  unravel(id) {
    const e = this.resolveEnemy(id);
    if (!e) return Promise.resolve();
    const cam = this.cameras.main;
    const x0 = e.px - cam.scrollX, y0 = e.py - cam.scrollY + (e.actor ? e.actor.yOff : 0) - 20;
    if (e.actor) this.tweens.add({ targets: e.actor.spr, alpha: 0, scaleY: 0.2, duration: 1100, ease: 'Quad.in' });
    Audio.sfx('unravel');
    const threads = Array.from({ length: 46 }, (_, i) => ({ a: i / 46 * Math.PI * 2 + Math.random() * 0.2, len: 40 + Math.random() * 160, w: Math.random() < 0.4 ? 2 : 1, red: Math.random() < 0.5 }));
    const faces = Array.from({ length: 9 }, () => ({ a: Math.random() * 6.28, d: 10 + Math.random() * 20, v: 60 + Math.random() * 90 }));
    return FX.add((ctx, t) => {
      const p = Math.min(1, t / 1.4);
      ctx.save();
      for (const th of threads) {
        const r1 = th.len * p, r0 = Math.max(0, r1 - 50);
        const wob = Math.sin(t * 9 + th.a * 5) * 8 * p;
        ctx.strokeStyle = th.red ? `rgba(255,40,60,${1 - p})` : `rgba(240,230,220,${0.9 - p * 0.9})`;
        ctx.lineWidth = th.w;
        ctx.beginPath();
        ctx.moveTo(x0 + Math.cos(th.a) * r0, y0 + Math.sin(th.a) * r0);
        ctx.quadraticCurveTo(x0 + Math.cos(th.a + 0.3) * (r0 + r1) / 2 + wob, y0 + Math.sin(th.a + 0.3) * (r0 + r1) / 2, x0 + Math.cos(th.a) * r1, y0 + Math.sin(th.a) * r1);
        ctx.stroke();
      }
      // 흩어지는 얼굴들 (비명 없이)
      for (const f of faces) {
        const r = f.d + f.v * t, a = Math.max(0, 0.7 - p * 0.8);
        const fx = x0 + Math.cos(f.a) * r, fy = y0 + Math.sin(f.a) * r * 0.6;
        ctx.fillStyle = `rgba(220,210,200,${a})`; ctx.beginPath(); ctx.ellipse(fx, fy, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(20,10,10,${a})`; ctx.fillRect(fx - 4, fy - 2, 2, 2); ctx.fillRect(fx + 2, fy - 2, 2, 2); ctx.fillRect(fx - 2, fy + 3, 4, 2);
      }
      ctx.restore();
    }, 1.6);
  },

  // ───────── 화면 위 표시 ─────────
  // 시야 부채꼴 아래쪽: 듣는 범위, 하늘의 손 그림자
  drawExtUnder(g, ug) {
    const show = Debug.showVision !== false;
    for (const e of this.enemies) {
      if (!e.alive()) continue;
      if (e.def.sleepwalker && show) {
        const R = (e.hearR() + 0.5) * TILE, fr = e.frozen();
        g.fillStyle(fr ? 0x8888aa : 0xbfd8ff, 0.07).fillCircle(e.px, e.py, R);
        g.lineStyle(1, fr ? 0x8888aa : 0xcfe4ff, 0.35).strokeCircle(e.px, e.py, R);
      }
      if (e.def.smoke) {
        const R = (e.def.smoke.r + 0.5) * TILE;
        for (let i = 0; i < 7; i++) {
          const a = this.ctime * 0.4 + i * 0.9, rr = R * (0.3 + 0.12 * i);
          g.fillStyle(0xd8d0e0, 0.07).fillCircle(e.px + Math.cos(a) * rr * 0.5, e.py - 10 + Math.sin(a * 1.3) * rr * 0.35, rr * 0.55);
        }
      }
      if (e.def.zone) {
        const z = e.def.zone, w = z.w * TILE, h = z.h * TILE, x = e.px, y = e.py;
        g.fillStyle(0x000000, 0.5).fillEllipse(x, y, w * 0.8, h * 0.9);
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i - 2) * 0.32;
          g.fillEllipse(x + Math.cos(a) * h * 0.55, y + Math.sin(a) * h * 0.55, w * 0.16, h * 0.42);
        }
        g.lineStyle(2, 0x400010, 0.6).strokeEllipse(x, y, w * 0.8, h * 0.9);
      }
    }
  },
  // 맨 위: 시야 공유 실, 문 힌트
  drawExtOver(ug, control) {
    const C = DATA.config, g = this.extG;
    g.clear();
    // 같은 linkGroup 의 시야 끝을 붉은 실로 잇기
    if (C.linkThread && Debug.showVision !== false) {
      const groups = {};
      for (const e of this.enemies) if (e.alive() && e.def.linkGroup && !e.blindNow()) (groups[e.def.linkGroup] = groups[e.def.linkGroup] || []).push(e);
      for (const list of Object.values(groups)) {
        if (list.length < 2) continue;
        const tips = list.map(e => { const p = Stealth.conePoints(this, e); return p[Math.floor(p.length / 2)]; });
        g.lineStyle(1, 0xff2a3a, 0.55);
        g.beginPath(); g.moveTo(tips[0][0], tips[0][1]);
        for (let i = 1; i < tips.length; i++) g.lineTo(tips[i][0], tips[i][1]);
        g.strokePath();
        for (const t of tips) g.fillStyle(0xff2a3a, 0.8).fillCircle(t[0], t[1], 2);
      }
    }
    // 문 힌트 (단서를 다 보면 정답 문이 옅게 빛남)
    const M = this.map;
    if (C.doorHint && M.doors && Cond.test(M.doorHintIf || 'false')) {
      const a = 0.18 + 0.12 * Math.sin(this.ctime * 3);
      for (const d of M.doors) if (d.hint) g.fillStyle(0xffe0a0, a).fillRect(d.at[0] * TILE + 2, d.at[1] * TILE + 2, TILE - 4, TILE - 4);
    }
    // 끌고 있는 몸
    if (this.drag) { const b = this.drag; g.lineStyle(1, 0xffffff, 0.5).strokeCircle(b.px, b.py, 13); }
  },

  // HUD 아래 줄 (UI 가 매 프레임 물어봄): 타이머·경계·시각
  liveLines() {
    const run = Game.run; if (!run) return [];
    const out = [];
    for (const t of run.timers || []) if (t.label) out.push(`${t.label} ${fmtGameSec(t.remain)}`);
    if (run.alertAll) out.push(run.alertAll);
    if (this.stageDef.showClock && run.clock !== undefined) { const c = Math.floor(run.clock); out.push(`시각 ${String(Math.floor(c / 3600) % 24).padStart(2, '0')}:${String(Math.floor(c / 60) % 60).padStart(2, '0')}`); }
    return out;
  },
});
