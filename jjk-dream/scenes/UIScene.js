// 모든 창(대화·선택지·메뉴·알림)을 그리는 맨 위 장면. 게임 내내 켜져 있다.
// 다른 코드는 UI.say(), UI.list() 같은 함수로 창을 연다.

const KEYMAP = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
  KeyZ: 'ok', Enter: 'ok', Space: 'ok', NumpadEnter: 'ok',
  KeyX: 'cancel', Escape: 'cancel', Backspace: 'cancel',
  PageUp: 'pageup', PageDown: 'pagedown', KeyQ: 'pageup', KeyE: 'pagedown',
};

class UIScene extends Phaser.Scene {
  constructor() { super({ key: 'UI', active: false }); }

  create() {
    UI.scene = this;
    UI.stack = [];
    UI.msg = new MessageWin(this);
    UI.ready = true;
    this.input.keyboard.on('keydown', e => {
      const k = KEYMAP[e.code];
      if (!k) return;
      const top = UI.stack[UI.stack.length - 1];
      if (!top) return;
      if (e.repeat && (k === 'ok' || k === 'cancel')) { UI.lastKeyTime = e.timeStamp; return; }
      UI.lastKeyTime = e.timeStamp;
      top.handleKey(k);
    });
  }

  update() { if (UI.msg) UI.msg.update(); }
}

const UI = {
  scene: null,
  stack: [],
  ready: false,
  lastKeyTime: -1,

  push(w) { this.stack.push(w); },
  pop(w) { const i = this.stack.lastIndexOf(w); if (i >= 0) this.stack.splice(i, 1); },
  busy() { return this.stack.length > 0; },

  // 같은 키 입력을 필드가 또 받지 않게
  consumed(e) { return e && e.timeStamp === this.lastKeyTime; },

  buzz() { if (this.scene) this.scene.cameras.main.shake(80, 0.003); },

  // ── 대사 ──
  // say({ name, text, portrait, sprite })
  say(msg) { return this.msg.show(msg); },
  closeMessage() { if (this.msg && !this.msg.waiting) this.msg.hide(); },

  // ── 선택지 (대화창 바로 위 오른쪽) → 고른 번호(0부터), 취소 -1
  async choose(options, opt = {}) {
    const items = options.map(o => typeof o === 'string' ? { label: fillText(o) } : o);
    const s = this.scene;
    const tmp = makeText(s, 0, 0, '');
    let w = 160;
    items.forEach(it => { tmp.setText(it.label); w = Math.max(w, tmp.width + 60); });
    tmp.destroy();
    const h = items.length * 36 + 20;
    const y = this.msg.visible ? (SCREEN_H - 184 - h - 8) : (SCREEN_H - h) / 2;
    const list = new ListWin(s, { x: SCREEN_W - w - 16, y, w, items, cancel: opt.cancel !== false, depth: 300 });
    const i = await list.choose();
    list.close();
    return i;
  },

  openList(opts) { return new ListWin(this.scene, Object.assign({ depth: 300 }, opts)); },

  async list(opts) {
    const w = this.openList(opts);
    const i = await w.choose();
    w.close();
    return i;
  },

  panel(x, y, w, h, text, opt = {}) { return new TextWin(this.scene, x, y, w, h, text, Object.assign({ depth: 300 }, opt)); },

  // 글 창을 띄우고 키를 누를 때까지 기다림
  async showText(x, y, w, h, text, opt) {
    const p = this.panel(x, y, w, h, text, opt);
    await new WaitWin(p).wait();
    p.destroy();
  },

  async confirm(text) {
    await this.msgNoWait({ text });
    const i = await this.choose([DATA.texts.yes, DATA.texts.no]);
    this.msg.hide();
    return i === 0;
  },

  // 대화창에 글을 띄우되 키를 기다리지 않음 (선택지와 함께 쓸 때)
  msgNoWait(msg) {
    const p = this.msg.show(msg);
    this.msg.finishTyping();
    this.msg.waiting = false;
    this.pop(this.msg);
    return Promise.resolve(p && null);
  },

  // ── 프레임 수만큼 기다리기 (60 = 1초) ──
  wait(frames) { return new Promise(r => this.scene.time.delayedCall(frames * 1000 / 60, r)); },

  // ── 검은 화면 내레이션: 가운데 글이 천천히 떠오르고, 확인 키로 넘김 ──
  // 결과: 'ok' | 'skip'(취소 키)
  narrate(text, opt = {}) {
    const s = this.scene;
    // 검은 막은 내레이션이 이어지는 동안 그대로 두고, endNarration() 에서 걷는다
    if (!this.curtain || !this.curtain.active)
      this.curtain = s.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x000000, 1).setOrigin(0).setDepth(190);
    const t = makeText(s, SCREEN_W / 2, SCREEN_H / 2, text, { align: 'center', wrap: SCREEN_W - 120,
      size: opt.size || 24, lineSpacing: 14, stroke: 0, color: opt.color || '#e8dcef', origin: [0.5, 0.5] }).setDepth(251).setAlpha(0);
    const hint = makeText(s, SCREEN_W - 20, SCREEN_H - 34, opt.hint || '', { size: 14, color: '#6d5d78', origin: [1, 0], stroke: 0 }).setDepth(251);
    const fadeIn = opt.fade ?? 700;
    let ready = false;
    s.tweens.add({ targets: t, alpha: 1, duration: fadeIn, onComplete: () => { ready = true; } });
    return new Promise(resolve => {
      const node = {
        handleKey: (k) => {
          if (k === 'cancel' && opt.skippable) return finish('skip');
          if (k !== 'ok') return;
          if (!ready) { s.tweens.killTweensOf(t); t.setAlpha(1); ready = true; return; }
          finish('ok');
        },
      };
      const finish = (res) => {
        this.pop(node);
        s.tweens.add({ targets: t, alpha: 0, duration: 300, onComplete: () => { t.destroy(); hint.destroy(); resolve(res); } });
      };
      this.push(node);
    });
  },

  // 맵 밖(프롤로그)에서의 페이드: 검은 막을 덮거나 걷는다
  offFieldFade(mode, frames) {
    const ms = frames * 1000 / 60;
    if (mode === 'out') {
      if (!this.curtain || !this.curtain.active)
        this.curtain = this.scene.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x000000, 1).setOrigin(0).setDepth(190).setAlpha(0);
      return new Promise(r => this.scene.tweens.add({ targets: this.curtain, alpha: 1, duration: ms, onComplete: r }));
    }
    return this.endNarration(ms);
  },

  endNarration(ms = 400) {
    const c = this.curtain; this.curtain = null;
    if (!c || !c.active) return Promise.resolve();
    if (!ms) { c.destroy(); return Promise.resolve(); }
    return new Promise(r => this.scene.tweens.add({ targets: c, alpha: 0, duration: ms, onComplete: () => { c.destroy(); r(); } }));
  },

  // ── 크레딧: 검은 화면에 한 줄씩 떠올랐다 사라짐 (확인 키로 빨리 넘김) ──
  //  줄이 "" 이면 잠깐 쉼. hold = 한 줄이 머무는 프레임
  async credits(lines, opt = {}) {
    const s = this.scene;
    if (!this.curtain || !this.curtain.active)
      this.curtain = s.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x000000, 1).setOrigin(0).setDepth(190);
    let skip = false;
    const node = { handleKey: k => { if (k === 'ok' || k === 'cancel') skip = true; } };
    this.push(node);
    for (const line of lines) {
      if (!line) { await this.wait(skip ? 4 : 30); continue; }
      const t = makeText(s, SCREEN_W / 2, SCREEN_H / 2, line, { align: 'center', wrap: SCREEN_W - 120, size: opt.size || 22,
        lineSpacing: 12, stroke: 0, color: '#e8dcef', origin: [0.5, 0.5] }).setDepth(251).setAlpha(0);
      skip = false;
      await new Promise(r => s.tweens.add({ targets: t, alpha: 1, duration: 600, onComplete: r }));
      for (let f = 0; f < (opt.hold ?? 110) && !skip; f += 5) await this.wait(5);
      await new Promise(r => s.tweens.add({ targets: t, alpha: 0, duration: 500, onComplete: r }));
      t.destroy();
    }
    this.pop(node);
  },

  // ── 잠깐 떴다 사라지는 알림 ──
  toast(text, ms = 2200) {
    const s = this.scene;
    if (!s) { console.log(text); return; }
    const t = makeText(s, 0, 0, text, { size: 18 });
    const w = Math.min(SCREEN_W - 40, t.width + 40);
    t.destroy();
    this.toasts = (this.toasts || []).filter(x => x.active);
    const y = 12 + this.toasts.length * 50;
    const win = new TextWin(s, (SCREEN_W - w) / 2, y, w, 44, text, { depth: 400, size: 18 });
    win.text.setPosition(20, 9);
    this.toasts.push(win);
    s.tweens.add({ targets: win, alpha: 0, delay: ms, duration: 400, onComplete: () => win.destroy() });
  },
};
