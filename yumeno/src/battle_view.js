/*
 * 전투 화면: 그리기와 터치 입력.
 * 규칙은 battle.js 가 맡고, 여기는 보여 주고 손가락을 읽는 일만 한다.
 */
YM.BattleView = class BattleView {
  constructor(app, battleId, opts = {}) {
    this.app = app;
    this.battleId = battleId;
    this.b = new YM.Battle(battleId, opts);
    this.mode = 'idle';       // idle | drag | facing | selected
    this.drag = null;         // { id, x, y }
    this.facing = null;       // { id, cx, cy, dir, px, py, active }
    this.selUid = null;
    this.press = null;
    this.paused = false;
    this.speed = YM.storage.data.settings.speed || 1;
    this.banner = null;
    this.realT = 0;
    this.resultT = 0;
    this.recorded = false;
    this.deployedOnce = false;
    this.R = {};
    this.motes = Array.from({ length: 70 }, () => ({
      x: Math.random(), y: Math.random(), r: YM.util.rand(0.6, 2.4), s: YM.util.rand(0.004, 0.02),
      hue: YM.util.choice(['#8f6bff', '#5f7bff', '#c48bff', '#4fb6ff']), ph: Math.random() * 6,
    }));
  }

  // ---------- 배치 계산 ----------
  layout(view) {
    const W = view.W, H = view.H, cell = 84;
    const L = this.b.L;
    L.cell = cell;
    L.gx = Math.round((W - 6 * cell) / 2 + 14);
    L.gy = 60;
    L.W = W; L.H = H;
    const n = this.b.cards.length, cw = 100, ch = 108, gap = 10;
    const total = n * cw + (n - 1) * gap;
    const x0 = Math.round(L.gx + (5 * cell - total) / 2);
    this.R.cards = this.b.cards.map((c, i) => ({ x: x0 + i * (cw + gap), y: H - ch - 8, w: cw, h: ch }));
    this.R.pause = { x: W - 56, y: 8, w: 46, h: 40 };
    this.R.speed = { x: W - 112, y: 8, w: 50, h: 40 };
    this.R.test = { x: W - 250, y: 8, w: 132, h: 40 };
    this.R.cost = { x: Math.max(x0 + total + 20, W - 170), y: H - 92, w: 156, h: 80 };
    this.R.panel = { x: 12, y: 60, w: Math.max(150, L.gx - 52), h: 300 };
  }

  cellAt(x, y) {
    const L = this.b.L;
    return [Math.floor((x - L.gx) / L.cell), Math.floor((y - L.gy) / L.cell)];
  }

  selected() { return this.selUid ? this.b.allies.find((a) => a.uid === this.selUid && !a.dead) : null; }

  timeScale() {
    if (this.paused) return 0;
    if (this.mode === 'drag' || this.mode === 'facing') return 0.2;
    if (this.mode === 'selected') return 0.35;
    return this.speed;
  }

  // ---------- 진행 ----------
  update(dt) {
    this.realT += dt;
    const b = this.b;
    b.update(dt, this.timeScale());

    for (const ev of b.events) {
      if (ev.type === 'skill') this.banner = { ally: ev.ally, t: 0 };
      if (ev.type === 'allyDown' && this.selUid === ev.ally.uid) this.deselect();
    }
    b.events.length = 0;
    if (this.banner && (this.banner.t += dt) > 1.0) this.banner = null;
    if (this.mode === 'selected' && !this.selected()) this.deselect();

    // 길게 누르기 → 선택
    if (this.press && !this.press.done) {
      this.press.t += dt;
      if (this.press.t > 0.42) {
        this.press.done = true;
        this.select(this.press.uid);
      }
    }

    if (b.result) {
      this.resultT += dt;
      if (!this.recorded) {
        this.recorded = true;
        this.mode = 'idle'; this.drag = null; this.facing = null; this.selUid = null;
        const st = YM.storage.data.stats;
        st.battles++;
        st.skillsCast += b.skillsCast;
        if (b.result === 'win') {
          st.wins++;
          if (st.bestTime == null || b.time < st.bestTime) st.bestTime = Math.round(b.time * 10) / 10;
        } else st.losses++;
        YM.storage.save();
      }
    }
  }

  select(uid) { this.selUid = uid; this.mode = 'selected'; }
  deselect() { this.selUid = null; if (this.mode === 'selected') this.mode = 'idle'; }

  // ---------- 입력 ----------
  pointerDown(x, y) {
    const b = this.b, U = YM.util;
    if (b.result) {
      if (this.resultT < 0.8) return;
      if (U.hit(this.R.retry, x, y)) this.app.startBattle(this.battleId);
      else if (U.hit(this.R.toTitle, x, y)) this.app.goTitle();
      return;
    }
    if (this.paused) {
      if (U.hit(this.R.resume, x, y)) this.paused = false;
      else if (U.hit(this.R.restart, x, y)) this.app.startBattle(this.battleId);
      else if (U.hit(this.R.quit, x, y)) this.app.goTitle();
      return;
    }
    if (U.hit(this.R.pause, x, y)) { this.paused = true; return; }
    if (U.hit(this.R.speed, x, y)) {
      this.speed = this.speed === 1 ? 2 : 1;
      YM.storage.data.settings.speed = this.speed; YM.storage.save();
      return;
    }
    if (U.hit(this.R.test, x, y)) {
      const steps = [0, 25, 50, 100];
      b.mods.atkSpeed = steps[(steps.indexOf(b.mods.atkSpeed) + 1) % steps.length];
      return;
    }

    if (this.mode === 'facing') {
      if (U.hit(this.R.cancel, x, y)) { this.facing = null; this.mode = 'idle'; return; }
      this.facing.active = true;
      this.updateFacing(x, y);
      return;
    }

    if (this.mode === 'selected') {
      const a = this.selected();
      if (a && U.hit(this.R.skillBtn, x, y)) { if (b.castSkill(a)) this.deselect(); return; }
      if (a && U.hit(this.R.retreatBtn, x, y)) { b.retreat(a); this.deselect(); return; }
    }

    // 카드 → 끌기 시작
    for (let i = 0; i < b.cards.length; i++) {
      if (U.hit(this.R.cards[i], x, y)) {
        const card = b.cards[i];
        this.deselect();
        if (b.canDeployCard(card)) { this.mode = 'drag'; this.drag = { id: card.id, x, y }; }
        else {
          const why = card.deployed ? '이미 배치됨' : card.cooldown > 0 ? '재배치 대기 중' : '주술력 부족';
          const r = this.R.cards[i];
          b.fx.text(r.x + r.w / 2, r.y - 8, why, { size: 13, color: '#ffb0c0' });
        }
        return;
      }
    }

    // 아군 누르기
    const [cx, cy] = this.cellAt(x, y);
    const a = b.allyAt(cx, cy);
    if (a) { this.press = { uid: a.uid, x, y, t: 0, done: false }; return; }
    this.deselect();
  }

  pointerMove(x, y) {
    if (this.mode === 'drag' && this.drag) { this.drag.x = x; this.drag.y = y; }
    else if (this.mode === 'facing' && this.facing && this.facing.active) this.updateFacing(x, y);
    if (this.press && Math.hypot(x - this.press.x, y - this.press.y) > 14) this.press = null;
  }

  pointerUp(x, y) {
    const b = this.b;
    if (this.mode === 'drag' && this.drag) {
      const [cx, cy] = this.cellAt(x, y);
      if (b.canDeployAt(cx, cy)) {
        this.mode = 'facing';
        this.facing = { id: this.drag.id, cx, cy, dir: 0, active: false };
      } else this.mode = 'idle';
      this.drag = null;
      return;
    }
    if (this.mode === 'facing' && this.facing && this.facing.active) {
      this.facing.active = false;
      const c = b.px(this.facing.cx + 0.5, this.facing.cy + 0.5);
      if (Math.hypot(x - c.x, y - c.y) > b.L.cell * 0.4) {
        const f = this.facing;
        if (b.deploy(f.id, f.cx, f.cy, f.dir)) this.deployedOnce = true;
        this.facing = null;
        this.mode = 'idle';
      }
      return;
    }
    if (this.press && !this.press.done) {
      const a = b.allies.find((q) => q.uid === this.press.uid && !q.dead);
      this.press = null;
      if (!a) return;
      if (a.sp >= a.spMax) { b.castSkill(a); this.deselect(); }
      else if (this.selUid === a.uid) this.deselect();
      else this.select(a.uid);
    }
    this.press = null;
  }

  updateFacing(x, y) {
    const c = this.b.px(this.facing.cx + 0.5, this.facing.cy + 0.5);
    if (Math.hypot(x - c.x, y - c.y) > 18) this.facing.dir = YM.util.dirFromVector(x - c.x, y - c.y);
  }

  // ---------- 그리기 ----------
  draw(ctx, view) {
    this.layout(view);
    const b = this.b, L = b.L, W = view.W, H = view.H;
    this.drawBackground(ctx, W, H);

    ctx.save();
    ctx.translate(b.fx.shakeX, b.fx.shakeY);
    this.drawGrid(ctx);
    this.drawRanges(ctx);
    this.drawEntities(ctx);
    this.drawProjectiles(ctx);
    b.fx.draw(ctx);
    this.drawFacing(ctx);
    ctx.restore();

    b.fx.drawFlashes(ctx, W, H);
    this.drawVignette(ctx, W, H);
    this.drawHud(ctx, W, H);
    this.drawCards(ctx);
    this.drawCost(ctx);
    this.drawPanel(ctx);
    this.drawSelectionButtons(ctx);
    this.drawDragGhost(ctx);
    this.drawBanner(ctx, W, H);
    if (!this.deployedOnce && this.mode === 'idle' && !b.result) {
      const a = 0.6 + Math.sin(this.realT * 3) * 0.3;
      ctx.globalAlpha = a;
      YM.render.text(ctx, '▼ 카드를 끌어서 격자에 놓고, 손가락을 밀어 방향을 정하세요', L.gx + 2.5 * L.cell, L.gy + 4 * L.cell + 16, { size: 14, color: '#d8c8ff', stroke: '#0b0820' });
      ctx.globalAlpha = 1;
    }
    if (this.paused) this.drawPause(ctx, W, H);
    if (b.result) this.drawResult(ctx, W, H);
  }

  drawBackground(ctx, W, H) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0d0a2a');
    g.addColorStop(0.55, '#170e3a');
    g.addColorStop(1, '#07051a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // 꿈의 물결
    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.strokeStyle = '#a58bff';
    ctx.lineWidth = 1;
    const cx = W / 2, cy = H * 0.45;
    for (let i = 0; i < 6; i++) {
      const r = ((this.realT * 18 + i * 90) % 540);
      ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.6, r * 0.7, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    // 떠다니는 빛
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const m of this.motes) {
      m.y -= m.s * 0.016;
      if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
      const x = m.x * W + Math.sin(this.realT * 0.6 + m.ph) * 12, y = m.y * H;
      ctx.globalAlpha = 0.25 + Math.sin(this.realT * 2 + m.ph) * 0.15;
      ctx.fillStyle = m.hue;
      ctx.beginPath(); ctx.arc(x, y, m.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  drawVignette(ctx, W, H) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(3,0,12,0.7)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  drawGrid(ctx) {
    const b = this.b, L = b.L, c = L.cell, R = YM.render;
    // 결계 (왼쪽 끝)
    const lifeRatio = b.life / b.maxLife;
    const bx = L.gx - 16;
    const bg = ctx.createLinearGradient(bx - 10, 0, bx + 10, 0);
    const col = lifeRatio > 0.5 ? '120,170,255' : lifeRatio > 0 ? '255,110,150' : '80,80,80';
    bg.addColorStop(0, `rgba(${col},0)`);
    bg.addColorStop(0.5, `rgba(${col},${0.5 + Math.sin(this.realT * 3) * 0.15})`);
    bg.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = bg;
    ctx.fillRect(bx - 10, L.gy - 6, 20, c * 4 + 12);

    // 꿈의 틈 (적이 나오는 열)
    const sx = L.gx + 5 * c;
    const sg = ctx.createLinearGradient(sx, 0, sx + c, 0);
    sg.addColorStop(0, 'rgba(90,30,150,0.35)');
    sg.addColorStop(1, 'rgba(20,5,40,0.05)');
    ctx.fillStyle = sg;
    ctx.fillRect(sx, L.gy, c, c * 4);
    ctx.save();
    ctx.strokeStyle = 'rgba(190,120,255,0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      for (let y = 0; y <= c * 4; y += 8) {
        const xx = sx + 10 + i * 22 + Math.sin(y * 0.05 + this.realT * 2 + i) * 6;
        y ? ctx.lineTo(xx, L.gy + y) : ctx.moveTo(xx, L.gy + y);
      }
      ctx.stroke();
    }
    ctx.restore();
    R.text(ctx, '꿈의 틈', sx + c / 2, L.gy - 12, { size: 12, color: '#b98cff' });
    R.text(ctx, '결계', bx, L.gy - 12, { size: 12, color: '#9fc0ff' });

    // 칸
    const dragging = this.mode === 'drag';
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 5; x++) {
        const px = L.gx + x * c, py = L.gy + y * c;
        const cell = b.cells[y][x];
        if (cell.state === 'collapsed') {
          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          ctx.fillRect(px + 2, py + 2, c - 4, c - 4);
          continue;
        }
        ctx.fillStyle = (x + y) % 2 ? 'rgba(70,50,140,0.28)' : 'rgba(50,36,110,0.28)';
        ctx.fillRect(px + 2, py + 2, c - 4, c - 4);
        if (dragging && b.canDeployAt(x, y)) {
          ctx.fillStyle = `rgba(120,200,255,${0.1 + Math.sin(this.realT * 5) * 0.05})`;
          ctx.fillRect(px + 2, py + 2, c - 4, c - 4);
        }
        ctx.strokeStyle = 'rgba(160,130,255,0.22)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 2.5, py + 2.5, c - 5, c - 5);
      }
    }
    ctx.save();
    ctx.shadowColor = '#8f6bff';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = 'rgba(170,140,255,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(L.gx, L.gy, 5 * c, 4 * c);
    ctx.restore();
  }

  fillCells(ctx, cells, fill, stroke, dashed) {
    const L = this.b.L, c = L.cell;
    ctx.save();
    if (dashed) ctx.setLineDash([5, 4]);
    for (const [x, y] of cells) {
      if (x < 0 || y < 0 || y > 3 || x > 5) continue;
      const px = L.gx + x * c, py = L.gy + y * c;
      ctx.fillStyle = fill;
      ctx.fillRect(px + 4, py + 4, c - 8, c - 8);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 5, py + 5, c - 10, c - 10);
    }
    ctx.restore();
  }

  rangeFor(def, cx, cy, dir, offsets) {
    return (offsets || def.range).map(([dx, dy]) => { const [rx, ry] = YM.util.rotate(dx, dy, dir); return [cx + rx, cy + ry]; });
  }

  drawRanges(ctx) {
    const b = this.b;
    const pulse = 0.2 + Math.sin(this.realT * 6) * 0.06;
    if (this.mode === 'drag' && this.drag) {
      const [cx, cy] = this.cellAt(this.drag.x, this.drag.y);
      if (b.canDeployAt(cx, cy)) {
        const def = YM_DATA.characters[this.drag.id];
        this.fillCells(ctx, [[cx, cy]], 'rgba(140,220,255,0.25)', 'rgba(160,230,255,0.9)');
        this.fillCells(ctx, this.rangeFor(def, cx, cy, 0), `rgba(255,170,80,${pulse})`, 'rgba(255,190,110,0.85)');
      }
    }
    const a = this.selected();
    if (a) {
      const sk = a.def.skill.range;
      if (sk) this.fillCells(ctx, this.rangeFor(a.def, a.cx, a.cy, a.dir, sk), 'rgba(255,110,190,0.08)', 'rgba(255,130,200,0.55)', true);
      this.fillCells(ctx, this.rangeFor(a.def, a.cx, a.cy, a.dir), `rgba(255,170,80,${pulse})`, 'rgba(255,190,110,0.85)');
    }
  }

  drawEntities(ctx) {
    const b = this.b, L = b.L, R = YM.render;
    const list = [...b.allies, ...b.enemies].sort((p, q) => p.ry - q.ry);
    for (const e of list) {
      const p = b.px(e.rx, e.ry);
      const lunge = Math.sin(e.anim.lunge * Math.PI) * (e.kind === 'ally' ? 14 : 10);
      const x = p.x + e.anim.lx * lunge, y = p.y + e.anim.ly * lunge;
      // 그림자
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 22, 24, 7, 0, 0, Math.PI * 2); ctx.fill();

      if (e.kind === 'ally') {
        const s = YM.util.easeOut(e.anim.spawn);
        const r = 26 * (0.6 + 0.4 * s);
        const ready = e.sp >= e.spMax;
        if (ready) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = '#ffd34d';
          ctx.lineWidth = 3;
          ctx.globalAlpha = 0.5 + Math.sin(this.realT * 8) * 0.35;
          ctx.beginPath(); ctx.arc(x, y, r + 7 + Math.sin(this.realT * 8) * 2, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        if (this.selUid === e.uid) {
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke();
        }
        R.drawSprite(ctx, e.def.sprite, x, y, r, { flash: e.hitFlash });
        // 방향 표시
        const [dx, dy] = YM.util.DIRS[e.dir];
        ctx.fillStyle = e.def.sprite.accent;
        ctx.beginPath();
        const tx = x + dx * (r + 8), ty = y + dy * (r + 8);
        ctx.moveTo(tx + dx * 7, ty + dy * 7);
        ctx.lineTo(tx - dy * 6, ty + dx * 6);
        ctx.lineTo(tx + dy * 6, ty - dx * 6);
        ctx.closePath(); ctx.fill();
        // 체력 / 술식 게이지
        const bw = 54, bx = p.x - bw / 2, by = p.y - 40;
        R.bar(ctx, bx, by, bw, 5, e.hp / e.maxHp, e.hp / e.maxHp > 0.35 ? '#5dff9a' : '#ff6060');
        R.bar(ctx, bx, by + 7, bw, 4, e.sp / e.spMax, ready ? '#ffd34d' : '#6aa8ff');
        if (ready) {
          const bob = Math.sin(this.realT * 6) * 2;
          R.roundRect(ctx, p.x - 22, by - 22 + bob, 44, 17, 8);
          ctx.fillStyle = '#ffd34d'; ctx.fill();
          R.text(ctx, '술식!', p.x, by - 13 + bob, { size: 11, color: '#2a1600', weight: 800 });
        }
      } else {
        const r = 22;
        ctx.save();
        ctx.globalAlpha = Math.min(1, e.spawnT * 1.4);
        const wob = Math.sin(this.realT * 4 + e.uid) * 2;
        R.drawSprite(ctx, e.def.sprite, x, y + wob, r * (0.5 + 0.5 * Math.min(1, e.spawnT * 1.5)), { flash: e.hitFlash, look: -1 });
        ctx.restore();
        R.bar(ctx, p.x - 24, p.y - 34, 48, 4, e.hp / e.maxHp, '#ff5577');
        if (e.stun > 0) {
          for (let i = 0; i < 3; i++) {
            const ang = this.realT * 5 + i * 2.1;
            ctx.fillStyle = '#ffe680';
            ctx.beginPath(); ctx.arc(p.x + Math.cos(ang) * 16, p.y - 28 + Math.sin(ang) * 5, 3, 0, Math.PI * 2); ctx.fill();
          }
        }
        if (e.marked) R.text(ctx, '📍', p.x + 16, p.y - 16, { size: 14 });
      }
    }
  }

  drawProjectiles(ctx) {
    const b = this.b;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const pr of b.projectiles) {
      const p = b.px(pr.x, pr.y), ang = pr.ang || 0;
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = pr.size;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.cos(ang) * 18, p.y - Math.sin(ang) * 18);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(p.x, p.y, pr.size * 0.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  drawFacing(ctx) {
    if (this.mode !== 'facing' || !this.facing) return;
    const b = this.b, f = this.facing, L = b.L, c = L.cell, R = YM.render;
    const def = YM_DATA.characters[f.id];
    const pulse = 0.22 + Math.sin(this.realT * 6) * 0.06;
    this.fillCells(ctx, this.rangeFor(def, f.cx, f.cy, f.dir), `rgba(255,170,80,${pulse})`, 'rgba(255,190,110,0.9)');
    const p = b.px(f.cx + 0.5, f.cy + 0.5);
    ctx.fillStyle = 'rgba(10,5,30,0.55)';
    ctx.beginPath(); ctx.arc(p.x, p.y, c * 0.95, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(200,180,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    R.drawSprite(ctx, def.sprite, p.x, p.y, 24, { alpha: 0.9, label: false });
    YM.util.DIRS.forEach(([dx, dy], i) => {
      const on = i === f.dir;
      const ax = p.x + dx * c * 0.68, ay = p.y + dy * c * 0.68;
      ctx.fillStyle = on ? '#ffd34d' : 'rgba(200,180,255,0.5)';
      ctx.beginPath();
      ctx.moveTo(ax + dx * 14, ay + dy * 14);
      ctx.lineTo(ax - dy * 12, ay + dx * 12);
      ctx.lineTo(ax + dy * 12, ay - dx * 12);
      ctx.closePath(); ctx.fill();
    });
    this.R.cancel = { x: p.x + c * 0.7, y: p.y - c * 1.05, w: 34, h: 34 };
    ctx.fillStyle = 'rgba(60,20,40,0.9)';
    ctx.beginPath(); ctx.arc(this.R.cancel.x + 17, this.R.cancel.y + 17, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ff9fb4'; ctx.lineWidth = 2; ctx.stroke();
    R.text(ctx, '✕', this.R.cancel.x + 17, this.R.cancel.y + 18, { size: 16, color: '#ffd0dc' });
    R.text(ctx, '바깥쪽으로 밀어서 방향 결정', p.x, p.y + c * 1.1, { size: 13, color: '#ffe9a8', stroke: '#0b0820' });
  }

  drawHud(ctx, W, H) {
    const b = this.b, R = YM.render;
    const g = ctx.createLinearGradient(0, 0, 0, 52);
    g.addColorStop(0, 'rgba(10,6,30,0.9)'); g.addColorStop(1, 'rgba(10,6,30,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 52);

    R.text(ctx, '결계', 16, 28, { size: 14, color: '#9fc0ff', align: 'left' });
    for (let i = 0; i < b.maxLife; i++) {
      const on = i < b.life;
      ctx.fillStyle = on ? '#8fb6ff' : 'rgba(120,120,160,0.3)';
      const x = 58 + i * 20, y = 28;
      ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 7, y); ctx.closePath(); ctx.fill();
    }
    const kx = 58 + b.maxLife * 20 + 16;
    R.text(ctx, `처치 ${b.kills} / ${b.totalEnemies}`, kx, 28, { size: 14, color: '#e8dcff', align: 'left' });
    R.text(ctx, `${Math.floor(b.time)}초`, kx + 110, 28, { size: 13, color: '#a99bd0', align: 'left' });
    R.text(ctx, b.data.name, W / 2 + 40, 16, { size: 11, color: 'rgba(200,180,255,0.6)' });

    R.button(ctx, this.R.pause, 'Ⅱ', { size: 18 });
    R.button(ctx, this.R.speed, `${this.speed}×`, { size: 16, color1: this.speed === 2 ? '#7a4dd8' : '#3b2a73' });
    R.button(ctx, this.R.test, `테스트 공속 +${b.mods.atkSpeed}`, { size: 12, color1: b.mods.atkSpeed ? '#a0458a' : '#3b2a73' });
  }

  drawCards(ctx) {
    const b = this.b, R = YM.render;
    b.cards.forEach((card, i) => {
      const r = this.R.cards[i], d = card.def;
      const lifted = this.drag && this.drag.id === card.id ? -10 : 0;
      const x = r.x, y = r.y + lifted;
      const can = b.canDeployCard(card);
      ctx.save();
      const g = ctx.createLinearGradient(x, y, x, y + r.h);
      g.addColorStop(0, YM.render.shade(d.sprite.color, -0.25));
      g.addColorStop(1, '#120a2a');
      R.roundRect(ctx, x, y, r.w, r.h, 10);
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = can ? d.sprite.accent : 'rgba(150,140,180,0.4)';
      ctx.lineWidth = can ? 2 : 1;
      ctx.stroke();
      R.drawSprite(ctx, d.sprite, x + r.w / 2, y + 40, 18, { label: false });
      R.text(ctx, d.short, x + r.w / 2, y + 72, { size: 14, color: '#fff', weight: 800 });
      R.text(ctx, d.role, x + r.w / 2, y + 90, { size: 10, color: '#cbbfe8' });
      // 범위 미니 지도
      this.drawMiniRange(ctx, d.range, x + r.w - 20, y + 18);
      // 코스트
      ctx.fillStyle = b.cost >= d.cost ? '#1b1240' : '#401020';
      ctx.beginPath(); ctx.arc(x + 16, y + 16, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = b.cost >= d.cost ? '#c9b3ff' : '#ff7090'; ctx.lineWidth = 1.5; ctx.stroke();
      R.text(ctx, String(d.cost), x + 16, y + 17, { size: 13, color: b.cost >= d.cost ? '#fff' : '#ff9fb0', weight: 800 });

      if (card.deployed || card.cooldown > 0 || !can) {
        R.roundRect(ctx, x, y, r.w, r.h, 10);
        ctx.fillStyle = 'rgba(5,2,15,0.55)'; ctx.fill();
      }
      if (card.deployed) R.text(ctx, '배치 중', x + r.w / 2, y + 40, { size: 15, color: '#d8ccff', stroke: '#000' });
      else if (card.cooldown > 0) {
        const k = card.cooldown / card.cooldownMax;
        ctx.fillStyle = 'rgba(120,80,200,0.35)';
        ctx.fillRect(x, y + r.h * (1 - k), r.w, r.h * k);
        R.text(ctx, card.cooldown.toFixed(1), x + r.w / 2, y + r.h / 2, { size: 22, color: '#fff', stroke: '#000', weight: 800 });
      }
      ctx.restore();
    });
  }

  drawMiniRange(ctx, range, cx, cy) {
    const s = 6;
    const xs = range.map((p) => p[0]).concat(0), ys = range.map((p) => p[1]).concat(0);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const ox = cx - ((maxX + minX) / 2) * (s + 1), oy = cy - ((maxY + minY) / 2) * (s + 1);
    ctx.fillStyle = '#7fd6ff';
    ctx.fillRect(ox - s / 2, oy - s / 2, s, s);
    ctx.fillStyle = '#ffb35c';
    for (const [dx, dy] of range) ctx.fillRect(ox + dx * (s + 1) - s / 2, oy + dy * (s + 1) - s / 2, s, s);
  }

  drawCost(ctx) {
    const b = this.b, R = YM.render, r = this.R.cost;
    R.roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fillStyle = 'rgba(15,8,40,0.8)'; ctx.fill();
    ctx.strokeStyle = 'rgba(170,140,255,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    R.text(ctx, '주술력', r.x + 14, r.y + 18, { size: 12, color: '#b9a6ef', align: 'left' });
    R.text(ctx, String(Math.floor(b.cost)), r.x + r.w - 16, r.y + 44, { size: 38, color: '#f1e9ff', align: 'right', weight: 800 });
    const frac = b.cost >= b.maxCost ? 1 : b.cost - Math.floor(b.cost);
    R.bar(ctx, r.x + 14, r.y + r.h - 14, r.w - 28, 5, frac, '#9b7bff');
  }

  drawPanel(ctx) {
    let def = null, a = this.selected();
    if (a) def = a.def;
    else if (this.drag) def = YM_DATA.characters[this.drag.id];
    else if (this.facing) def = YM_DATA.characters[this.facing.id];
    if (!def) return;
    const b = this.b, R = YM.render, r = this.R.panel;
    R.roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fillStyle = 'rgba(14,8,38,0.88)'; ctx.fill();
    ctx.strokeStyle = def.sprite.accent; ctx.lineWidth = 1.5; ctx.stroke();
    let y = r.y + 22;
    const lx = r.x + 12;
    R.text(ctx, def.name, lx, y, { size: 16, align: 'left', weight: 800 }); y += 20;
    R.text(ctx, def.role, lx, y, { size: 11, align: 'left', color: '#bfb0e6' }); y += 22;
    const hp = a ? `${Math.max(0, Math.ceil(a.hp))} / ${a.maxHp}` : String(def.stats.hp);
    const spd = a ? b.atkSpeedOf(a) : def.stats.atkSpeed + b.mods.atkSpeed;
    const interval = def.stats.atkInterval * 100 / spd;
    const rows = [
      ['체력', hp],
      ['공격력', String(Math.round(def.stats.atk * (1 + b.mods.atk)))],
      ['방어력', String(def.stats.def)],
      ['공속', `${spd}  (${interval.toFixed(2)}초/회)`],
      ['배치 코스트', String(def.cost)],
    ];
    for (const [k, v] of rows) {
      R.text(ctx, k, lx, y, { size: 12, align: 'left', color: '#a898d8' });
      R.text(ctx, v, r.x + r.w - 12, y, { size: 12, align: 'right', color: k === '공속' && spd !== 100 ? '#ffd34d' : '#f0e8ff' });
      y += 18;
    }
    y += 6;
    R.text(ctx, `술식 「${def.skill.name}」 SP ${a ? Math.floor(a.sp) : def.skill.initSp || 0}/${def.skill.sp}`, lx, y, { size: 12, align: 'left', color: '#ffd34d', weight: 700 }); y += 18;
    this.wrapText(ctx, def.skill.desc, lx, y, r.w - 24, 16, { size: 11, color: '#d8ccf5' });
  }

  wrapText(ctx, str, x, y, maxW, lh, opt) {
    ctx.font = `${opt.weight || 500} ${opt.size}px ${YM.render.FONT}`;
    let line = '';
    for (const ch of str) {
      if (ctx.measureText(line + ch).width > maxW && line) {
        YM.render.text(ctx, line, x, y, Object.assign({ align: 'left' }, opt));
        line = ch; y += lh;
      } else line += ch;
    }
    if (line) YM.render.text(ctx, line, x, y, Object.assign({ align: 'left' }, opt));
  }

  drawSelectionButtons(ctx) {
    const a = this.selected();
    this.R.skillBtn = this.R.retreatBtn = null;
    if (!a || this.b.result) return;
    const b = this.b, p = b.px(a.rx, a.ry), L = b.L;
    const ready = a.sp >= a.spMax;
    const y = Math.max(54, p.y - L.cell * 0.5 - 50);
    this.R.retreatBtn = { x: p.x - 92, y, w: 84, h: 38 };
    this.R.skillBtn = { x: p.x + 8, y, w: 84, h: 38 };
    YM.render.button(ctx, this.R.retreatBtn, `회수 +${Math.floor(a.def.cost * 0.5)}`, { size: 13, color1: '#4a2a5a', color2: '#24122e' });
    YM.render.button(ctx, this.R.skillBtn, ready ? `「${a.def.skill.name}」` : `${Math.floor(a.sp)}/${a.spMax}`, {
      size: 14, disabled: !ready, color1: ready ? '#c8902a' : '#3b2a73', color2: ready ? '#6a3c08' : '#1d1442', border: ready ? '#ffe08a' : undefined,
    });
  }

  drawDragGhost(ctx) {
    if (this.mode !== 'drag' || !this.drag) return;
    const def = YM_DATA.characters[this.drag.id];
    YM.render.drawSprite(ctx, def.sprite, this.drag.x, this.drag.y, 26, { alpha: 0.75 });
  }

  drawBanner(ctx, W, H) {
    if (!this.banner) return;
    const t = this.banner.t, a = this.banner.ally, d = a.def, R = YM.render;
    const inK = YM.util.easeOut(Math.min(1, t / 0.18));
    const out = t > 0.75 ? (t - 0.75) / 0.25 : 0;
    const cy = H - 62, h = 56; // 카드 위에 띄워 전장을 가리지 않게
    ctx.save();
    ctx.globalAlpha = 1 - out;
    const off = (1 - inK) * -W + out * W * 0.4;
    ctx.translate(off, 0);
    ctx.beginPath();
    ctx.moveTo(0, cy - h / 2 + 10); ctx.lineTo(W, cy - h / 2 - 10); ctx.lineTo(W, cy + h / 2 - 10); ctx.lineTo(0, cy + h / 2 + 10); ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.25, YM.render.shade(d.sprite.color, -0.3));
    g.addColorStop(0.75, YM.render.shade(d.sprite.color, -0.5));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = d.sprite.accent; ctx.lineWidth = 2; ctx.stroke();
    R.text(ctx, d.name, W / 2 - 120, cy + 2, { size: 16, color: d.sprite.accent, weight: 700 });
    R.text(ctx, `술식 「${d.skill.name}」`, W / 2 + 70, cy + 2, { size: 30, color: '#ffffff', weight: 900, stroke: 'rgba(0,0,0,0.6)', strokeWidth: 5 });
    ctx.restore();
  }

  drawPause(ctx, W, H) {
    const R = YM.render;
    ctx.fillStyle = 'rgba(5,2,18,0.75)'; ctx.fillRect(0, 0, W, H);
    R.text(ctx, '일시정지', W / 2, H / 2 - 80, { size: 30, weight: 800, color: '#e6dcff' });
    this.R.resume = { x: W / 2 - 90, y: H / 2 - 40, w: 180, h: 46 };
    this.R.restart = { x: W / 2 - 90, y: H / 2 + 16, w: 180, h: 46 };
    this.R.quit = { x: W / 2 - 90, y: H / 2 + 72, w: 180, h: 46 };
    R.button(ctx, this.R.resume, '계속');
    R.button(ctx, this.R.restart, '처음부터');
    R.button(ctx, this.R.quit, '타이틀로');
  }

  drawResult(ctx, W, H) {
    const b = this.b, R = YM.render, k = Math.min(1, this.resultT / 0.6);
    ctx.fillStyle = `rgba(5,2,18,${0.78 * k})`; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = k;
    const win = b.result === 'win';
    R.text(ctx, win ? '꿈을 건넜다' : '꿈에서 깨어났다', W / 2, H / 2 - 110, { size: 34, weight: 900, color: win ? '#ffe08a' : '#ff8aa0', stroke: '#0b0820', strokeWidth: 6 });
    R.text(ctx, win ? '승리' : '패배', W / 2, H / 2 - 72, { size: 16, color: '#cbbcf0' });
    const lines = [
      `걸린 시간  ${b.time.toFixed(1)}초`,
      `처치  ${b.kills} / ${b.totalEnemies}`,
      `술식 사용  ${b.skillsCast}회`,
      `남은 결계  ${Math.max(0, b.life)} / ${b.maxLife}`,
    ];
    lines.forEach((s, i) => R.text(ctx, s, W / 2, H / 2 - 30 + i * 24, { size: 15, color: '#e8e0ff' }));
    this.R.retry = { x: W / 2 - 190, y: H / 2 + 76, w: 180, h: 48 };
    this.R.toTitle = { x: W / 2 + 10, y: H / 2 + 76, w: 180, h: 48 };
    R.button(ctx, this.R.retry, '다시 하기', { disabled: this.resultT < 0.8 });
    R.button(ctx, this.R.toTitle, '타이틀로', { disabled: this.resultT < 0.8 });
    ctx.globalAlpha = 1;
  }
};
