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
