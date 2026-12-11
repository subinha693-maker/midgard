// 모든 화면 위에 놓이는 창들: 대사창, 선택지, 튜토리얼 안내창, 알림, 화면 구석 표시(HUD),
// 경보(붉은 가장자리), 유암귀 아이콘, 암전, 컷인, 실패 화면.
// 다른 곳에서는 전역 UI 로 부른다: await UI.say("하가", "아직이야.")
// 창이 열려 있는 동안(UI.busy())에는 레케를 조작할 수 없고 적·시계도 멈춘다.
var UI = null;

class UIScene extends Phaser.Scene {
  constructor() { super({ key: 'UI', active: false }); }

  create() {
    UI = this;
    this.ready = true;
    this.scene_ = this;
    this.modals = [];       // 입력을 받는 창 (맨 위 것만)
    this.waiters = [];      // 프레임 기다리기
    this.frame = 0;

    // 화면 구석 표시
    this.hud = this.add.container(0, 0).setDepth(10);
    this.hudG = this.add.graphics();
    this.hudText = txt(this, 14, 10, '', 14, '#f3dede', { lineSpacing: 3, stroke: '#000', strokeThickness: 3 });
    this.hud.add([this.hudG, this.hudText]).setVisible(false);
    // 유암귀 아이콘 (오른쪽 위)
    this.yIcon = this.add.container(SCREEN_W - 40, 36).setDepth(11).setVisible(false);
    this.yG = this.add.graphics();
    this.yChar = this.add.text(0, -1, '流', { fontFamily: SERIF, fontSize: '26px', color: '#ffe4e4', resolution: 2 }).setOrigin(0.5);
    this.yText = txt(this, -36, 30, '', 13, '#ddd', { stroke: '#000', strokeThickness: 3 }).setOrigin(1, 0.5);
    this.yIcon.add([this.yG, this.yChar, this.yText]);
    // 경보: 화면 가장자리 붉게
    this.alarmG = this.add.graphics().setDepth(20).setVisible(false);
    this.alarmOn = false;
    // 알림 (위 가운데)
    this.noticeBox = this.add.container(SCREEN_W / 2, 64).setDepth(60).setAlpha(0);
    this.noticeG = this.add.graphics();
    this.noticeT = txt(this, 0, 0, '', 17, '#fff0d8', { align: 'center' }).setOrigin(0.5);
    this.noticeBox.add([this.noticeG, this.noticeT]);
    // 작은 알림 (왼쪽 아래)
    this.toastT = txt(this, 10, SCREEN_H - 28, '', 12, '#ffd', { backgroundColor: '#000a', padding: { x: 6, y: 3 } }).setDepth(95).setAlpha(0);
    // 암전
    this.fadeRect = this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x000000, 1).setOrigin(0).setDepth(90).setAlpha(0);

    // 화면을 손가락(마우스)으로 누름 → "tap"
    this.input.on('pointerdown', p => { Keys.fresh.add('tap'); this.lastTap = { x: p.x, y: p.y, f: this.frame }; Audio.unlock(); });
    Cooldown.onReady(() => { this.yFlash = 1; });
    // Phaser 는 위 화면부터 갱신하므로(UI → … → Stage), 새로 눌린 키는 모든 화면이 본 뒤에 지움
    this.game.events.on('poststep', () => Keys.clear());
  }

  // ───────── 공통 ─────────
  busy() { return this.modals.length > 0 || this.blocking > 0; }
  get blocking() { return this._blocking || 0; }
  set blocking(v) { this._blocking = v; }

  // 프레임 기다리기 (60 = 1초)
  wait(frames) { return new Promise(r => this.waiters.push({ n: Math.max(0, frames | 0), r })); }
  waitUntil(fn) { return new Promise(r => this.waiters.push({ until: fn, r })); }

  // 맨 위 창에 입력을 줌. 창은 { update() → true 면 닫힘 } 꼴
  pushModal(m) { this.modals.push(m); return m; }
  popModal(m) { if (!this.modals.includes(m)) return; this.modals = this.modals.filter(x => x !== m); if (m.destroy) m.destroy(); }
  okPressed() { return Keys.take('ok', 'tap'); }

  update(time, delta) {
    this.frame++;
    // 기다리기
    if (this.waiters.length) {
      const keep = [];
      for (const w of this.waiters) {
        if (w.until ? w.until() : (w.n-- <= 0)) w.r(); else keep.push(w);
      }
      this.waiters = keep;
    }
    // 디버그 메뉴 (F9)
    if (Keys.take('debug') && DATA.config.debug && !Debug.open_) Debug.open();
    // 맨 위 창
    const top = this.modals[this.modals.length - 1];
    if (top && top.update) top.update();
    this.drawHud(delta / 1000);
  }

  // ───────── 대사 ─────────
  // name: 말하는 사람 (null 이면 지문). opts.think: 속마음 / opts.face: 얼굴 키 / opts.auto: 저절로 넘김(프레임)
  say(name, text, opts = {}) {
    return new Promise(resolve => {
      const sp = name ? ((DATA.actors.speakers || {})[name] || {}) : {};
      const faceKey = opts.face !== undefined ? opts.face : sp.face;
      const top = opts.pos === 'top';
      const H = 118, Y = top ? 8 : SCREEN_H - H - 8;
      const c = this.add.container(0, 0).setDepth(50);
      const g = this.add.graphics();
      drawWindow(g, 8, Y, SCREEN_W - 16, H);
      c.add(g);
      let tx = 26;
      if (faceKey && this.textures.exists(faceKey)) {
        const f = this.add.image(18, Y + 11, faceKey, opts.faceFrame || 0).setOrigin(0).setDisplaySize(96, 96);
        c.add(f); tx = 126;
      }
      if (name) {
        const shown = opts.as || sp.name || name;
        const nt = txt(this, 0, 0, shown, 15, sp.color || '#ffd7d7');
        const ng = this.add.graphics();
        drawWindow(ng, 16, Y - 26, nt.width + 24, 28, 0.95);
        nt.setPosition(28, Y - 21);
        c.add([ng, nt]);
      }
      const think = !!opts.think;
      const color = think ? '#a9b4c8' : (name ? '#f6eeee' : '#e3dccf');
      const body = txt(this, tx, Y + 16, '', 18, color, {
        wordWrap: { width: SCREEN_W - tx - 30, useAdvancedWrap: true }, lineSpacing: 6,
        fontStyle: think ? 'italic' : 'normal',
      });
      const arrow = txt(this, SCREEN_W - 34, Y + H - 28, '▼', 14, '#c84a5a').setAlpha(0);
      c.add([body, arrow]);
      const full = think ? `${text}` : text;
      const speed = [0, 0.6, 1.2, 2.5, 999][Settings.get().textSpeed] || 1.2;
      let shown = 0, done = false, hold = 0;
      const m = this.pushModal({
        update: () => {
          if (!done) {
            shown = Math.min(full.length, shown + speed);
            body.setText(full.slice(0, Math.floor(shown)));
            if (shown >= full.length) done = true;
            if (this.okPressed()) { shown = full.length; body.setText(full); done = true; Keys.clear(); }
            return;
          }
          arrow.setAlpha((this.frame >> 4) % 2 ? 1 : 0.3);
          hold++;
          if ((opts.auto && hold >= opts.auto) || (!opts.auto && hold > 2 && this.okPressed())) {
            Audio.sfx('cursor');
            this.popModal(m); resolve();
          }
        },
        destroy: () => c.destroy(),
      });
    });
  }

  // 튜토리얼 안내창: 화면 아래 반투명, 확인으로 닫음
  tutorial(text) {
    return new Promise(resolve => {
      const W = SCREEN_W - 60, x = 30;
      const c = this.add.container(0, 0).setDepth(55);
      const body = txt(this, x + 18, 0, text, 16, '#f2f2f2', { wordWrap: { width: W - 36, useAdvancedWrap: true }, lineSpacing: 5 });
      const H = body.height + 48, y = SCREEN_H - H - 16;
      body.setY(y + 30);
      const g = this.add.graphics();
      g.fillStyle(0x10151c, 0.82).fillRoundedRect(x, y, W, H, 8);
      g.lineStyle(2, 0x7fa2c8, 0.9).strokeRoundedRect(x, y, W, H, 8);
      const tag = txt(this, x + 14, y + 8, '안내', 12, '#9cc3ef');
      const hint = txt(this, x + W - 14, y + H - 20, TouchPad.on ? '확인 ▶' : 'Enter ▶', 11, '#9cc3ef').setOrigin(1, 0);
      c.add([g, tag, body, hint]);
      c.setAlpha(0);
      this.tweens.add({ targets: c, alpha: 1, duration: 160 });
      let t = 0;
      Audio.sfx('select');
      const m = this.pushModal({
        update: () => {
          t++;
          hint.setAlpha((this.frame >> 4) % 2 ? 1 : 0.4);
          if (t > 12 && this.okPressed()) { Audio.sfx('cursor'); this.popModal(m); resolve(); }
        },
        destroy: () => c.destroy(),
      });
    });
  }

  // ───────── 선택지 ─────────
  // items: ["글", { text, off: true(회색), note: "설명" }]
  // opts: { x, y, w, title, cancel(취소 가능 → -1), start, onMove(i), depth, keepOpen }
  menu(items, opts = {}) {
    return new Promise(resolve => {
      items = items.map(i => typeof i === 'string' ? { text: i } : i);
      if (!items.length) { resolve(-1); return; }
      const rowH = opts.rowH || 34, w = opts.w || Math.max(200, ...items.map(i => i.text.length * 16 + 50));
      const titleH = opts.title ? 30 : 0;
      const hasNote = items.some(i => i.note);
      const maxRows = Math.max(3, Math.floor((SCREEN_H - 30 - titleH - (hasNote && opts.noteY === undefined ? 74 : 0) - (opts.y || 0)) / rowH));
      const vis = Math.min(items.length, opts.maxRows || maxRows);
      const h = vis * rowH + 20 + titleH;
      const x = opts.x !== undefined ? opts.x : (SCREEN_W - w) / 2;
      const y = opts.y !== undefined ? opts.y : Math.max(8, (SCREEN_H - h - (hasNote && opts.noteY === undefined ? 70 : 0)) / 2);
      const c = this.add.container(0, 0).setDepth(opts.depth || 70);
      const g = this.add.graphics();
      drawWindow(g, x, y, w, h, 0.94);
      c.add(g);
      if (opts.title) c.add(txt(this, x + 16, y + 12, opts.title, 14, '#e0a0a8'));
      const hl = this.add.graphics();
      c.add(hl);
      const fs = rowH < 30 ? 14 : 17;
      // 보이는 줄만큼 글자를 만들고, 넘기면 내용을 바꿔 씀
      const rows = [];
      for (let k = 0; k < vis; k++) {
        const t = txt(this, x + 26, y + 10 + titleH + k * rowH + (rowH - fs - 2) / 2, '', fs, '#f1e8e8');
        t.rightT = txt(this, x + w - 16, t.y + 1, '', fs - 3, '#d9b2b8').setOrigin(1, 0);
        c.add([t, t.rightT]);
        rows.push(t);
      }
      const more = txt(this, x + w / 2, y + h - 12, '', 10, '#c88').setOrigin(0.5);
      c.add(more);
      let top = 0;
      const paint = () => {
        for (let k = 0; k < vis; k++) {
          const it = items[top + k], t = rows[k];
          t.setText(it.text).setColor(it.off ? '#6d6266' : '#f1e8e8');
          t.rightT.setText(it.right === undefined ? '' : String(it.right)).setColor(it.off ? '#6d6266' : '#d9b2b8');
        }
        more.setText(items.length > vis ? `${top > 0 ? '▲ ' : ''}${top + 1}–${top + vis} / ${items.length}${top + vis < items.length ? ' ▼' : ''}` : '');
      };
      let note = null;
      if (hasNote) {
        const ny = opts.noteY !== undefined ? opts.noteY : SCREEN_H - 70;
        const ng = this.add.graphics();
        drawWindow(ng, 8, ny, SCREEN_W - 16, 62, 0.94);
        note = txt(this, 24, ny + 12, '', 14, '#e5d7d7', { wordWrap: { width: SCREEN_W - 50, useAdvancedWrap: true } });
        c.add([ng, note]);
      }
      let cur = Math.min(items.length - 1, Math.max(0, opts.start || 0));
      const draw = () => {
        if (cur < top) top = cur;
        if (cur >= top + vis) top = cur - vis + 1;
        paint();
        const ry = y + 10 + titleH + (cur - top) * rowH;
        hl.clear();
        hl.fillStyle(0x7a1c2a, 0.75).fillRoundedRect(x + 10, ry, w - 20, rowH - 2, 4);
        hl.fillStyle(0xff5a6a, 1).fillTriangle(x + 13, ry + rowH / 2 - 6, x + 13, ry + rowH / 2 + 6, x + 20, ry + rowH / 2);
        if (note) note.setText(items[cur].note || '');
        if (opts.onMove) opts.onMove(cur, items[cur]);
      };
      draw();
      // 좌우로 값 바꾸기: onLR(i, ±1) 이 새 오른쪽 글을 돌려줌
      const lr = d => { const r = opts.onLR(cur, d); if (r !== undefined) { items[cur].right = r; paint(); } };
      const pick = i => {
        if (items[i].off) { Audio.sfx('buzz'); return; }
        Audio.sfx('select');
        if (!opts.keepOpen) this.popModal(m);
        resolve(i);
      };
      const m = this.pushModal({
        update: () => {
          if (Keys.take('up')) { cur = (cur + items.length - 1) % items.length; Audio.sfx('cursor'); draw(); }
          else if (Keys.take('down')) { cur = (cur + 1) % items.length; Audio.sfx('cursor'); draw(); }
          else if (opts.onLR && Keys.take('left')) lr(-1);
          else if (opts.onLR && Keys.take('right')) lr(1);
          else if (!opts.onLR && items.length > vis && Keys.take('left')) { cur = Math.max(0, cur - vis); draw(); }
          else if (!opts.onLR && items.length > vis && Keys.take('right')) { cur = Math.min(items.length - 1, cur + vis); draw(); }
          else if (Keys.take('ok')) pick(cur);
          else if (opts.cancel && Keys.take('cancel')) { Audio.sfx('cancel'); this.popModal(m); resolve(-1); }
          else if (Keys.peek('tap') && this.lastTap) {
            Keys.take('tap');
            const { x: px, y: py } = this.lastTap;
            const k = Math.floor((py - y - 10 - titleH) / rowH);
            if (px >= x && px <= x + w && py >= y && py <= y + h) {
              if (items.length > vis && py > y + h - 18) { cur = Math.min(items.length - 1, top + vis); draw(); return; }
              if (items.length > vis && k < 0) { cur = Math.max(0, top - 1); draw(); return; }
              if (k < 0 || k >= vis) return;
              const i = top + k;
              if (opts.onLR && i === cur && items[i].right !== undefined && px > x + w / 2) { lr(px > x + w * 0.78 ? 1 : -1); return; }
              if (i === cur || !opts.onLR) { cur = i; draw(); pick(i); }
              else { cur = i; Audio.sfx('cursor'); draw(); }
            } else if (opts.cancel) { Audio.sfx('cancel'); this.popModal(m); resolve(-1); }
          }
        },
        destroy: () => c.destroy(),
        rows, close: () => this.popModal(m),
      });
      this.lastMenu = m;
    });
  }

  // 글 상자 (단서 내용 등). 확인으로 닫음
  panel(title, body, opts = {}) {
    return new Promise(resolve => {
      const w = opts.w || 520, x = (SCREEN_W - w) / 2;
      const c = this.add.container(0, 0).setDepth(opts.depth || 75);
      const bt = txt(this, x + 22, 0, body, 16, '#efe6e6', { wordWrap: { width: w - 44, useAdvancedWrap: true }, lineSpacing: 6 });
      const h = bt.height + 70, y = (SCREEN_H - h) / 2;
      bt.setY(y + 48);
      const g = this.add.graphics();
      drawWindow(g, x, y, w, h, 0.96);
      c.add([g, txt(this, x + 20, y + 16, title, 17, '#ffcfd5'), bt]);
      let t = 0;
      const m = this.pushModal({
        update: () => { if (++t > 8 && (this.okPressed() || Keys.take('cancel'))) { Audio.sfx('cursor'); this.popModal(m); resolve(); } },
        destroy: () => c.destroy(),
      });
    });
  }

  // ───────── 알림·표시 ─────────
  notice(text, ms = 2200) {
    this.noticeT.setText(text);
    const w = this.noticeT.width + 44, h = this.noticeT.height + 18;
    this.noticeG.clear();
    this.noticeG.fillStyle(0x140608, 0.9).fillRoundedRect(-w / 2, -h / 2, w, h, 6);
    this.noticeG.lineStyle(2, 0xc9a24a, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 6);
    this.tweens.killTweensOf(this.noticeBox);
    this.noticeBox.setAlpha(0).setY(54);
    this.tweens.add({ targets: this.noticeBox, alpha: 1, y: 64, duration: 200 });
    this.tweens.add({ targets: this.noticeBox, alpha: 0, delay: ms, duration: 400 });
  }
  async clueGet(name) {
    this.notice(`【단서】 「${name}」 획득`);
    await this.wait(80);
  }
  toast(msg, ms = 2500) {
    this.toastT.setText(msg);
    this.tweens.killTweensOf(this.toastT);
    this.toastT.setAlpha(1);
    this.tweens.add({ targets: this.toastT, alpha: 0, delay: ms, duration: 300 });
  }

  // 화면 왼쪽 위 스테이지 표시 { name, target, cond }  / null 이면 숨김
  // 전투·결과 화면 동안 잠깐 숨김
  hideHud(on) { this.hud.setVisible(!on && !!this.hudInfo); }
  hudStage(h) {
    this.hudInfo = h;
    if (!h) { this.hud.setVisible(false); return; }
    const lines = [h.name, h.target ? `표적: ${h.target}` : null, h.cond ? `조건: ${h.cond}` : null].filter(Boolean);
    this.hudText.setText(lines.join('\n'));
    this.hudG.clear();
    this.hudG.fillStyle(0x000000, 0.45).fillRect(6, 6, this.hudText.width + 18, this.hudText.height + 10);
    this.hudG.fillStyle(0xb8293a, 1).fillRect(6, 6, 3, this.hudText.height + 10);
    this.hud.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this.hud, alpha: 1, duration: 500 });
  }
  // 화면 가운데 큰 글씨 잠깐 (「표적 처단」 「발각」)
  async hudFlash(text, opts = {}) {
    const color = opts.color || (/발각/.test(text) ? '#ff4a5a' : '#ffe6e6');
    const t = this.add.text(SCREEN_W / 2, SCREEN_H * 0.36, text, { fontFamily: SERIF, fontSize: (opts.size || 34) + 'px', color, stroke: '#000', strokeThickness: 6, resolution: 2 })
      .setOrigin(0.5).setDepth(65).setAlpha(0).setScale(1.3);
    this.tweens.add({ targets: t, alpha: 1, scale: 1, duration: 180 });
    this.tweens.add({ targets: t, alpha: 0, delay: opts.hold || 900, duration: 400, onComplete: () => t.destroy() });
    if (opts.wait !== false) await this.wait(Math.round(((opts.hold || 900) + 400) / 16.7));
  }

  // 유암귀 아이콘 보이기
  showYuanki(on) { this.yIcon.setVisible(!!on); }

  alarm(on) { this.alarmOn = on; this.alarmG.setVisible(on); }

  drawHud(dt) {
    if (this.alarmOn) {
      const a = 0.35 + 0.25 * Math.sin(this.frame / 6);
      const g = this.alarmG; g.clear();
      for (let i = 0; i < 6; i++) {
        g.lineStyle(10, 0xff1020, a * (1 - i / 6));
        g.strokeRect(5 + i * 9, 5 + i * 9, SCREEN_W - 10 - i * 18, SCREEN_H - 10 - i * 18);
      }
    }
    if (this.yIcon.visible) {
      const g = this.yG; g.clear();
      const ready = Cooldown.ready();
      if (this.yFlash) this.yFlash = Math.max(0, this.yFlash - dt * 0.8);
      if (ready) {
        const glow = 0.4 + 0.3 * Math.sin(this.frame / 10) + (this.yFlash || 0);
        g.fillStyle(0xff2030, Math.min(0.8, glow * 0.6)).fillCircle(0, 0, 25 + (this.yFlash || 0) * 10);
        g.fillStyle(0x6a0c16, 1).fillCircle(0, 0, 20);
        g.lineStyle(2, 0xff7a86, 1).strokeCircle(0, 0, 20);
        this.yChar.setColor('#ffe4e4');
        this.yText.setText('');
      } else {
        const p = Cooldown.remain / DATA.config.yuankiCooldownSec;
        g.fillStyle(0x2a2a2a, 1).fillCircle(0, 0, 20);
        g.lineStyle(3, 0x777777, 1).beginPath().arc(0, 0, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p)).strokePath();
        this.yChar.setColor('#8a8a8a');
        this.yText.setText((window.Battle && Battle.active ? `流暗鬼 ${Cooldown.turnsLeft()}턴` : `流暗鬼 ${Cooldown.text()}`));
      }
    }
  }

  // ───────── 화면 전체 ─────────
  // dir: "out"(어두워짐) / "in"(밝아짐)
  fade(dir, frames = 30, color, wait = true) {
    this.fadeRect.setFillStyle(color ? hexColor(color) : 0x000000, 1);
    this.tweens.killTweensOf(this.fadeRect);
    const to = dir === 'out' ? 1 : 0;
    return new Promise(r => {
      this.tweens.add({ targets: this.fadeRect, alpha: to, duration: frames * 16.7, onComplete: () => r() });
      if (!wait) r();
    });
  }
  setBlack(on) { this.tweens.killTweensOf(this.fadeRect); this.fadeRect.setFillStyle(0, 1).setAlpha(on ? 1 : 0); }

  // 검은 화면 위 흰 글씨 여러 줄 (한 줄씩 나타남)
  async card(lines, opts = {}) {
    this.blocking++;
    const bg = this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0, 1).setOrigin(0).setDepth(80);
    if (opts.fadeIn) { bg.setAlpha(0); this.tweens.add({ targets: bg, alpha: 1, duration: 500 }); await this.wait(32); }
    const gap = 40, y0 = SCREEN_H / 2 - (lines.length - 1) * gap / 2;
    const ts = [];
    for (let i = 0; i < lines.length; i++) {
      const t = this.add.text(SCREEN_W / 2, y0 + i * gap, lines[i], { fontFamily: SERIF, fontSize: (opts.size || 22) + 'px', color: '#f4f0f0', resolution: 2 }).setOrigin(0.5).setDepth(81).setAlpha(0);
      ts.push(t);
      this.tweens.add({ targets: t, alpha: 1, duration: 700 });
      await this.waitOkOr(opts.each || 110);
    }
    await this.waitOkOr(opts.hold || 60);
    this.tweens.add({ targets: ts, alpha: 0, duration: 500 });
    await this.wait(32);
    ts.forEach(t => t.destroy());
    if (opts.keep) { bg.destroy(); this.setBlack(true); }
    else {
      // 바로 뒤 화면이 보이도록 검은 막을 걷음
      this.setBlack(true); bg.destroy();
    }
    this.blocking--;
  }
  // 시간이 지나거나 확인을 누를 때까지
  waitOkOr(frames) { let n = 0; return this.waitUntil(() => (++n > 10 && this.okPressed()) || n >= frames); }

  // 인물 이름 표시 「미도카와 레케」
  async nameplate(name, opts = {}) {
    this.blocking++;
    const c = this.add.container(70, SCREEN_H * 0.62).setDepth(62).setAlpha(0);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.55).fillRect(-20, -34, 330, 70);
    g.fillStyle(0xb8293a, 1).fillRect(-20, 26, 300, 2);
    const t = this.add.text(0, -6, name, { fontFamily: SERIF, fontSize: '30px', color: '#ffffff', resolution: 2 }).setOrigin(0, 0.5);
    const sub = opts.sub ? txt(this, 2, 16, opts.sub, 12, '#e2a0a8') : null;
    c.add([g, t].concat(sub ? [sub] : []));
    this.tweens.add({ targets: c, alpha: 1, x: 90, duration: 500 });
    await this.waitOkOr(opts.time || 150);
    this.tweens.add({ targets: c, alpha: 0, duration: 400, onComplete: () => c.destroy() });
    await this.wait(20);
    this.blocking--;
  }

  // 휴대폰 화면: lines = ["보낸 사람: 내용", …] 또는 [{ from, text }]
  phone(lines, opts = {}) {
    return new Promise(resolve => {
      lines = [].concat(lines).map(l => typeof l === 'string' ? (l.includes(': ') ? { from: l.split(': ')[0], text: l.split(': ').slice(1).join(': ') } : { text: l }) : l);
      const w = 240, h = 330, x = (SCREEN_W - w) / 2, y = (SCREEN_H - h) / 2 - 20;
      const c = this.add.container(0, 0).setDepth(58);
      const g = this.add.graphics();
      g.fillStyle(0x111114, 1).fillRoundedRect(x, y, w, h, 22);
      g.lineStyle(3, 0x55555c, 1).strokeRoundedRect(x, y, w, h, 22);
      g.fillStyle(0x1d2230, 1).fillRect(x + 12, y + 34, w - 24, h - 70);
      g.fillStyle(0x333338, 1).fillRoundedRect(x + w / 2 - 22, y + 14, 44, 6, 3);
      c.add(g);
      c.add(txt(this, x + 20, y + 40, opts.title || (opts.send ? '새 메시지' : '메시지'), 12, '#9aa6c0'));
      let yy = y + 64;
      for (const l of lines) {
        if (l.from) { c.add(txt(this, x + 22, yy, l.from, 11, '#8fa8d8')); yy += 16; }
        const mine = !!opts.send;
        const t = txt(this, 0, yy + 6, l.text, 14, mine ? '#10161f' : '#f0f2f8', { wordWrap: { width: w - 70, useAdvancedWrap: true }, lineSpacing: 3 });
        const bw = t.width + 18, bh = t.height + 12;
        const bx = mine ? x + w - 22 - bw : x + 20;
        const b = this.add.graphics();
        b.fillStyle(mine ? 0xd8e7ff : 0x39435a, 1).fillRoundedRect(bx, yy, bw, bh, 8);
        t.setX(bx + 9);
        c.add([b, t]);
        yy += bh + 10;
      }
      if (opts.send) c.add(txt(this, x + w - 24, yy, '보냄 ✓', 11, '#9aa6c0').setOrigin(1, 0));
      c.setAlpha(0).setY(30);
      this.tweens.add({ targets: c, alpha: 1, y: 0, duration: 250 });
      Audio.sfx('phone');
      let t = 0;
      const m = this.pushModal({
        update: () => { if (++t > 20 && this.okPressed()) { Audio.sfx('cursor'); this.popModal(m); resolve(); } },
        destroy: () => c.destroy(),
      });
    });
  }

  // 컷인. kind "yuanki": 레케의 눈 + 「流暗鬼」 — 흑백 중에도 색이 남도록 #fx 캔버스에 그림
  async cutin(kind, opts = {}) {
    if (kind === 'fist') return this.fistCutin(opts);
    const dur = opts.time || 0.75;
    const face = this.textures.exists('face_reke') ? this.textures.get('face_reke').getSourceImage() : null;
    const fr = (DATA.actors.reke.eyeRect) || [6, 26, 84, 30];
    const label = opts.text || '流暗鬼';
    await FX.add((ctx, t) => {
      const p = Math.min(1, t / 0.12), out = Math.max(0, (t - (dur - 0.15)) / 0.15);
      const bandH = 190 * p * (1 - out), cy = SCREEN_H / 2 - 20;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
      ctx.beginPath(); ctx.rect(0, cy - bandH / 2, SCREEN_W, bandH); ctx.clip();
      ctx.fillStyle = '#050204'; ctx.fillRect(0, cy - bandH / 2, SCREEN_W, bandH);
      if (face) {
        ctx.imageSmoothingEnabled = false;
        const s = SCREEN_W / fr[2] * 0.92;
        const dx = (1 - p) * -60 + t * 30;
        ctx.drawImage(face, fr[0], fr[1], fr[2], fr[3], dx + (SCREEN_W - fr[2] * s) / 2, cy - fr[3] * s / 2, fr[2] * s, fr[3] * s);
      } else {
        // 그림이 없을 때: 눈 모양 도형
        for (const ex of [-90, 90]) {
          ctx.fillStyle = '#f2f2f2'; ctx.beginPath(); ctx.ellipse(SCREEN_W / 2 + ex, cy, 70, 26, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#2a6be0'; ctx.beginPath(); ctx.arc(SCREEN_W / 2 + ex, cy, 22, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(SCREEN_W / 2 + ex, cy, 9, 0, Math.PI * 2); ctx.fill();
        }
      }
      // 옷깃 (코와 입을 가림)
      ctx.fillStyle = '#5c0d18'; ctx.fillRect(0, cy + bandH / 2 - 40, SCREEN_W, 40);
      ctx.fillStyle = 'rgba(255,40,60,0.9)'; ctx.fillRect(0, cy - bandH / 2, SCREEN_W, 3); ctx.fillRect(0, cy + bandH / 2 - 3, SCREEN_W, 3);
      ctx.restore();
      // 붓글씨
      if (t > 0.15) {
        const q = Math.min(1, (t - 0.15) / 0.15);
        ctx.save();
        ctx.globalAlpha = q * (1 - out);
        ctx.font = `bold 64px ${SERIF}`;
        ctx.textAlign = 'right';
        ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.strokeText(label, SCREEN_W - 30, cy + 140);
        ctx.fillStyle = '#e0142a'; ctx.fillText(label, SCREEN_W - 30, cy + 140);
        ctx.restore();
      }
    }, dur);
  }

  // 레케의 손만: 장갑 낀 주먹이 꽉 쥐어졌다가 풀림 (그림 대신 도형)
  async fistCutin(opts = {}) {
    const dur = opts.time || 1.6, cy = SCREEN_H / 2 - 20;
    await FX.add((ctx, t) => {
      const p = Math.min(1, t / 0.15), out = Math.max(0, (t - (dur - 0.2)) / 0.2);
      const bandH = 170 * p * (1 - out);
      // 쥐는 정도: 0 → 1 (0.3~0.7초) → 0 (1.0~1.3초)
      const k = t < 0.3 ? 0 : t < 0.7 ? (t - 0.3) / 0.4 : t < 1.0 ? 1 : Math.max(0, 1 - (t - 1.0) / 0.3);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, cy - bandH / 2, SCREEN_W, bandH); ctx.clip();
      ctx.fillStyle = '#060406'; ctx.fillRect(0, cy - bandH / 2, SCREEN_W, bandH);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (let i = 0; i < 30; i++) ctx.fillRect((i * 97 + t * 30) % SCREEN_W, (cy - 80 + (i * 53 + t * 60) % 160), 2, 2);
      const x = SCREEN_W / 2, y = cy + 10;
      ctx.fillStyle = '#7a1020'; ctx.fillRect(x - 120, y - 26, 70, 52);            // 소매
      ctx.fillStyle = '#1c1416';
      ctx.beginPath(); ctx.ellipse(x - 20, y, 62, 46, 0, 0, Math.PI * 2); ctx.fill();   // 손등
      for (let i = 0; i < 4; i++) {                                                      // 손가락
        const fx = x + 18 + i * 3, fy = y - 36 + i * 24, len = 46 - k * 30;
        ctx.beginPath(); ctx.ellipse(fx + len / 2, fy, len / 2 + 10, 11, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.beginPath(); ctx.ellipse(x - 10 + k * 20, y - 44 + k * 18, 28, 12, -0.5 + k * 0.6, 0, Math.PI * 2); ctx.fill();   // 엄지
      ctx.strokeStyle = '#3a2a2e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x - 20, y, 62, 46, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }, dur);
  }

  // 「STAGE 2 — 잠든 병동」 준비 중
  async comingSoon(text, opts = {}) {
    this.blocking++;
    const c = this.add.container(0, 0).setDepth(85);
    c.add(this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0, 1).setOrigin(0));
    c.add(this.add.text(SCREEN_W / 2, SCREEN_H / 2 - 20, text, { fontFamily: SERIF, fontSize: '28px', color: '#ffffff', resolution: 2 }).setOrigin(0.5));
    c.add(txt(this, SCREEN_W / 2, SCREEN_H / 2 + 26, opts.sub || '준비 중', 16, '#c88a92').setOrigin(0.5));
    const hint = txt(this, SCREEN_W / 2, SCREEN_H - 50, '확인을 누르면 타이틀로', 12, '#777').setOrigin(0.5);
    c.add(hint);
    c.setAlpha(0);
    this.tweens.add({ targets: c, alpha: 1, duration: 800 });
    await this.wait(50);
    await this.waitUntil(() => this.okPressed());
    Audio.sfx('select');
    this.setBlack(true);
    c.destroy();
    this.blocking--;
  }

  // 실패 화면 → 0 다시 하기 / 1 처음부터 / 2 타이틀로
  async failScreen(reason) {
    this.blocking++;
    const c = this.add.container(0, 0).setDepth(66);
    c.add(this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x1a0004, 0.82).setOrigin(0));
    c.add(this.add.text(SCREEN_W / 2, 120, '임무 실패', { fontFamily: SERIF, fontSize: '40px', color: '#ff4a5a', stroke: '#000', strokeThickness: 6, resolution: 2 }).setOrigin(0.5));
    c.add(txt(this, SCREEN_W / 2, 176, reason || '', 16, '#f0d0d4', { align: 'center', wordWrap: { width: 520, useAdvancedWrap: true } }).setOrigin(0.5, 0));
    c.setAlpha(0);
    this.tweens.add({ targets: c, alpha: 1, duration: 500 });
    await this.wait(40);
    this.blocking--;
    const i = await this.menu(['다시 하기 (마지막 체크포인트)', '스테이지 처음부터', '타이틀로'], { y: 260, w: 330 });
    c.destroy();
    return i;
  }

  // 설정 (음량·글 속도). ←→ 또는 오른쪽 값을 눌러 조절
  async settings() {
    const S = Settings.get();
    const names = ['효과음', '배경음', '글 속도'], keys = ['sfx', 'bgm', 'textSpeed'], max = [10, 10, 4], min = [0, 0, 1];
    const speedName = ['', '느림', '보통', '빠름', '즉시'];
    const label = i => (i === 2 ? `◀ ${speedName[S.textSpeed]} ▶` : `${'■'.repeat(S[keys[i]])}${'□'.repeat(max[i] - S[keys[i]])}`);
    const items = names.map((n, i) => ({ text: n, right: label(i) })).concat([{ text: '돌아가기' }]);
    let start = 0;
    for (;;) {
      const i = await this.menu(items, {
        title: '설정 (←→ 로 조절)', w: 400, cancel: true, start, keepOpen: true,
        onLR: (cur, d) => {
          if (cur > 2) return;
          const k = keys[cur];
          Settings.set(k, Math.max(min[cur], Math.min(max[cur], S[k] + d)));
          Audio.sfx('cursor');
          return label(cur);
        },
      });
      const m = this.lastMenu;
      if (i <= 2 && i >= 0) {
        // 확인을 누르면 한 칸씩 올라가고 끝에서 처음으로
        const k = keys[i];
        Settings.set(k, S[k] >= max[i] ? min[i] : S[k] + 1);
        items[i].right = label(i);
        start = i;
        m.close();
        continue;
      }
      m.close();
      return;
    }
  }
}
