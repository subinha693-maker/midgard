// 화면 창 부품: 기본 창, 목록 창, 대화창, 알림
// 모두 UIScene 위에 그려진다. 색·글꼴은 data/config/game_config.js 의 window / font.

const SCREEN_W = 816, SCREEN_H = 624;

function hexColor(c) { return Phaser.Display.Color.HexStringToColor(c).color; }
function winStyle() { return DATA.config.window; }

function makeText(scene, x, y, str, opt = {}) {
  const t = scene.add.text(x, y, str, {
    fontFamily: DATA.config.font,
    fontSize: (opt.size || DATA.config.fontSize) + 'px',
    color: opt.color || '#ffffff',
    align: opt.align || 'left',
    lineSpacing: opt.lineSpacing ?? 6,
    wordWrap: opt.wrap ? { width: opt.wrap, useAdvancedWrap: true } : undefined,
    stroke: '#000000', strokeThickness: opt.stroke ?? 3,
  });
  if (opt.origin) t.setOrigin(...opt.origin);
  return t;
}

// ── 기본 창 ──
class Win extends Phaser.GameObjects.Container {
  constructor(scene, x, y, w, h, opt = {}) {
    super(scene, x, y);
    this.w = w; this.h = h;
    this.g = scene.add.graphics();
    this.add(this.g);
    this.opt = opt;
    this.redraw();
    scene.add.existing(this);
    this.setDepth(opt.depth || 100);
  }
  redraw() {
    const s = winStyle();
    this.g.clear();
    this.g.fillStyle(hexColor(s.color), this.opt.alpha ?? s.alpha);
    this.g.fillRoundedRect(0, 0, this.w, this.h, 6);
    this.g.lineStyle(2, hexColor(s.border), 1);
    this.g.strokeRoundedRect(1, 1, this.w - 2, this.h - 2, 6);
  }
  close() { this.destroy(); }
}

// ── 글만 보여 주는 창 ──
class TextWin extends Win {
  constructor(scene, x, y, w, h, text, opt = {}) {
    super(scene, x, y, w, h, opt);
    this.text = makeText(scene, 18, 14, text || '', { wrap: w - 36, size: opt.size, lineSpacing: opt.lineSpacing });
    this.add(this.text);
  }
  setText(t) { this.text.setText(t); }
}

// ── 목록 창 ──
// items: [{ label, right, enabled, desc, color }]
// const w = UI.openList(opts); const i = await w.choose(); ... w.close();
class ListWin extends Win {
  constructor(scene, opts) {
    const rowH = opts.rowH || 36;
    const visible = opts.rows || Math.min(opts.items.length || 1, 10);
    const titleH = opts.title ? 40 : 0;
    const h = opts.h || (titleH + visible * rowH + 20);
    super(scene, opts.x, opts.y, opts.w, h, opts);
    this.opts = opts;
    this.rowH = rowH;
    this.visibleRows = Math.max(1, Math.floor((h - titleH - 20) / rowH));
    this.titleH = titleH;
    this.index = Math.min(opts.index || 0, Math.max(0, opts.items.length - 1));
    this.top = 0;
    this.active = false;
    this.cursor = scene.add.graphics();
    this.add(this.cursor);
    if (opts.title) this.add(makeText(scene, 18, 10, opts.title, { color: winStyle().nameColor }));
    this.rowObjs = [];
    this.arrowUp = makeText(scene, this.w / 2, titleH + 2, '▲', { size: 12, origin: [0.5, 0] });
    this.arrowDown = makeText(scene, this.w / 2, h - 16, '▼', { size: 12, origin: [0.5, 0] });
    this.add([this.arrowUp, this.arrowDown]);
    if (opts.helpBox) {
      const hb = opts.helpBox;
      this.help = new TextWin(scene, hb.x, hb.y, hb.w, hb.h, '', { depth: (opts.depth || 100), alpha: 1 });
    }
    this.setItems(opts.items);
  }

  setItems(items, keepIndex = true) {
    this.items = items;
    if (!keepIndex) this.index = 0;
    this.index = Math.max(0, Math.min(this.index, items.length - 1));
    this.render();
  }

  render() {
    this.rowObjs.forEach(o => o.destroy());
    this.rowObjs = [];
    if (this.index < this.top) this.top = this.index;
    if (this.index >= this.top + this.visibleRows) this.top = this.index - this.visibleRows + 1;
    const s = winStyle();
    for (let r = 0; r < this.visibleRows; r++) {
      const i = this.top + r;
      const it = this.items[i];
      if (!it) break;
      const y = this.titleH + 10 + r * this.rowH;
      const col = it.enabled === false ? s.disabled : (it.color || '#ffffff');
      const l = makeText(this.scene, 22, y + 4, it.label, { color: col, size: this.opts.size });
      this.add(l); this.rowObjs.push(l);
      if (it.right !== undefined && it.right !== '') {
        const rt = makeText(this.scene, this.w - 22, y + 4, String(it.right), { color: col, size: this.opts.size, origin: [1, 0] });
        this.add(rt); this.rowObjs.push(rt);
      }
      // 마우스/터치로 고르기
      const zone = this.scene.add.zone(10, y, this.w - 20, this.rowH).setOrigin(0).setInteractive();
      zone.on('pointerdown', () => { if (!this.active) return; this.index = i; this.render(); this.handleKey('ok'); });
      this.add(zone); this.rowObjs.push(zone);
    }
    this.cursor.clear();
    if (this.items.length) {
      const y = this.titleH + 10 + (this.index - this.top) * this.rowH;
      this.cursor.fillStyle(hexColor(s.select), this.active ? 0.95 : 0.45);
      this.cursor.fillRoundedRect(10, y, this.w - 20, this.rowH, 4);
    }
    this.arrowUp.setVisible(this.top > 0);
    this.arrowDown.setVisible(this.top + this.visibleRows < this.items.length);
    if (this.help) {
      const it = this.items[this.index];
      this.help.setText(it ? (it.desc || '') : '');
    }
    if (this.opts.onChange) this.opts.onChange(this.index, this);
  }

  choose() {
    this.active = true;
    this.render();
    return new Promise(resolve => {
      this.resolve = resolve;
      UI.push(this);
    });
  }

  finish(result) {
    this.active = false;
    UI.pop(this);
    if (this.scene) this.render();
    const r = this.resolve; this.resolve = null;
    if (r) r(result);
  }

  handleKey(k) {
    const n = this.items.length;
    if (this.opts.onKey && this.opts.onKey(k, this.index, this) === true) return;
    if (k === 'up' && n) { this.index = (this.index - 1 + n) % n; this.render(); }
    else if (k === 'down' && n) { this.index = (this.index + 1) % n; this.render(); }
    else if (k === 'pageup' && n) { this.index = Math.max(0, this.index - this.visibleRows); this.render(); }
    else if (k === 'pagedown' && n) { this.index = Math.min(n - 1, this.index + this.visibleRows); this.render(); }
    else if (k === 'ok') {
      const it = this.items[this.index];
      if (!it || it.enabled === false) { UI.buzz(); return; }
      this.finish(this.index);
    } else if (k === 'cancel') {
      if (this.opts.cancel === false) return;
      this.finish(-1);
    }
  }

  close() {
    if (this.resolve) this.finish(-1);
    if (this.help) this.help.destroy();
    this.destroy();
  }
}

// ── 대화창 (화면 아래, 이름표·초상화 자리) ──
class MessageWin {
  constructor(scene) {
    this.scene = scene;
    const h = 176, y = SCREEN_H - h - 8;
    this.box = new Win(scene, 8, y, SCREEN_W - 16, h, { depth: 200 });
    this.nameBox = new Win(scene, 8, y - 44, 200, 40, { depth: 201 });
    this.nameText = makeText(scene, 16, 7, '', { color: winStyle().nameColor });
    this.nameBox.add(this.nameText);
    // 초상화 칸 (144×144)
    this.portraitFrame = scene.add.graphics();
    this.portrait = scene.add.image(0, 0, '__WHITE').setVisible(false);
    this.box.add([this.portraitFrame, this.portrait]);
    this.text = makeText(scene, 0, 18, '', { wrap: 600 });
    this.box.add(this.text);
    this.arrow = makeText(scene, SCREEN_W - 48, h - 34, '▼', { size: 16 });
    this.box.add(this.arrow);
    scene.tweens.add({ targets: this.arrow, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
    this.hide();
    // 화면을 눌러도 넘어가게
    this.box.setSize(this.box.w, this.box.h).setInteractive(new Phaser.Geom.Rectangle(0, 0, this.box.w, this.box.h), Phaser.Geom.Rectangle.Contains);
    this.box.on('pointerdown', () => { if (this.waiting) this.handleKey('ok'); });
  }

  get visible() { return this.box.visible; }

  hide() {
    this.box.setVisible(false); this.nameBox.setVisible(false);
    this.waiting = false;
  }

  // { name, text, portrait(텍스처 키), sprite(도트 텍스처 키), frame }
  show(msg) {
    this.box.setVisible(true);
    const hasName = !!msg.name;
    this.nameBox.setVisible(hasName);
    if (hasName) {
      this.nameText.setText(msg.name);
      const w = Math.max(120, this.nameText.width + 34);
      this.nameBox.w = w; this.nameBox.redraw();
    }
    // 초상화
    const pf = this.portraitFrame;
    pf.clear();
    let textX = 24;
    this.portrait.setVisible(false);
    if (msg.portrait || msg.sprite) {
      pf.fillStyle(0x000000, 0.35); pf.fillRoundedRect(16, 16, 144, 144, 4);
      pf.lineStyle(1, hexColor(winStyle().border), 0.6); pf.strokeRoundedRect(16, 16, 144, 144, 4);
      if (msg.portrait) {
        this.portrait.setTexture(msg.portrait).setOrigin(0.5).setPosition(88, 88);
        this.portrait.setDisplaySize(140, 140);
      } else {
        this.portrait.setTexture(msg.sprite, msg.frame || 0).setOrigin(0.5, 1).setPosition(88, 156);
        const fr = this.portrait.frame;
        const sc = 128 / Math.max(fr.width, fr.height);
        this.portrait.setScale(sc);
      }
      this.portrait.setVisible(true);
      textX = 180;
    }
    this.text.setPosition(textX, 18);
    this.text.setWordWrapWidth(this.box.w - textX - 30, true);
    this.full = msg.text;
    this.shown = 0;
    this.text.setText('');
    this.arrow.setVisible(false);
    this.typing = DATA.config.textSpeed > 0;
    if (!this.typing) this.finishTyping();
    return new Promise(resolve => {
      this.resolve = resolve;
      this.waiting = true;
      UI.push(this);
    });
  }

  finishTyping() {
    this.typing = false;
    this.text.setText(this.full);
    this.arrow.setVisible(true);
  }

  update() {
    if (!this.typing) return;
    this.shown += DATA.config.textSpeed;
    if (this.shown >= this.full.length) this.finishTyping();
    else this.text.setText(this.full.slice(0, Math.floor(this.shown)));
  }

  handleKey(k) {
    if (k !== 'ok' && k !== 'cancel') return;
    if (this.typing) { this.finishTyping(); return; }
    this.waiting = false;
    UI.pop(this);
    const r = this.resolve; this.resolve = null;
    if (r) r();
  }
}

// ── 아무 키나 누를 때까지 보여 주는 창 (상태 화면 등) ──
class WaitWin {
  constructor(win) { this.win = win; }
  wait() { return new Promise(r => { this.resolve = r; UI.push(this); }); }
  handleKey(k) {
    if (k !== 'ok' && k !== 'cancel') return;
    UI.pop(this);
    this.resolve();
  }
}
