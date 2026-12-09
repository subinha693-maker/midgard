// OC(배역) 선택 = 난이도 선택.
// 칸야가 배역 카드 4장을 내밀고, 하나를 고르면 그 OC로 새 게임을 시작한다.
// 보이는 글: data/actors/oc.js (name, grade, difficulty, technique, techLine, kanyaLine)
//            data/script/oc_select.js (칸야의 앞뒤 대사)
const DIFF_COLOR = { '쉬움': '#8fe3a0', '보통': '#ffd27a', '어려움': '#ff7a8a' };
const BLACK_CARD = '__black';

class OCSelectScene extends Phaser.Scene {
  constructor() { super('OCSelect'); }

  // 대사 장면 안의 { ocSelect: true } — 이 화면을 위에 띄우고 고를 때까지 기다린다
  static async pickFromScript() {
    // 오프닝의 { fade: "out" } 이 깔아 둔 검은 막이 남아 있으면 OC 선택 화면을 가리므로 먼저 걷는다
    await UI.endNarration(0);
    return new Promise(resolve => {
      UI.msg.hide();
      UI.scene.scene.launch('OCSelect', { embedded: true, done: resolve });
      // 장면 목록 순서상 필드가 OC 선택 화면보다 위에 그려지므로, 맵 위에서 고를 때를 위해 맨 위로
      UI.scene.scene.bringToTop('OCSelect');
      UI.scene.scene.bringToTop('UI');
    });
  }

  init(data) { this.embedded = !!(data && data.embedded); this.onDone = data && data.done; }

  create() {
    const W = SCREEN_W, H = SCREEN_H;
    this.keys = Object.keys(DATA.oc);
    // 진 루트 자리: 4명 모두 클리어하면 검은 다섯 번째 칸 (data/config 의 trueRoute) — 지금은 고를 수 없음
    const tr = DATA.config.trueRoute;
    if (tr && Cond.test(tr.if)) this.keys.push(BLACK_CARD);
    this.cardW = this.keys.length > 4 ? 148 : 182;
    this.cur = 0;
    this.cards = [];
    this.ui = [];
    this.drawStage(W, H);

    // 칸야 (왼쪽 위, 관객석 맨 앞줄에서 카드를 내미는 자리)
    const kInfo = spriteInfo('kanya');
    this.kanya = this.add.sprite(78, 132, kInfo ? kInfo.tex : '__WHITE', kInfo ? spriteFrame(kInfo, 'down', 1) : 0)
      .setOrigin(0.5, 1).setScale(kInfo ? 96 / kInfo.frame : 1).setDepth(20);
    this.tweens.add({ targets: this.kanya, y: 128, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    this.walkStep = 0;
    this.time.addEvent({ delay: 220, loop: true, callback: () => { this.walkStep = (this.walkStep + 1) % 4; this.animateSelected(); } });
    this.cameras.main.fadeIn(500);
    this.run();
  }

  // 무대: 어두운 객석 + 양옆 붉은 막 + 조명
  drawStage(W, H) {
    const g = this.add.graphics();
    for (let i = 0; i < H; i += 4) {
      const k = i / H;
      g.fillStyle(Phaser.Display.Color.GetColor(20 + 14 * k, 8 + 4 * k, 26 + 8 * k), 1);
      g.fillRect(0, i, W, 4);
    }
    const curtain = (x0, dir) => {
      for (let f = 0; f < 6; f++) {
        const x = x0 + dir * f * 9;
        g.fillStyle(f % 2 ? 0x5a0f22 : 0x761832, 1);
        g.fillRect(dir > 0 ? x : x - 9, 0, 9, H);
      }
    };
    curtain(0, 1); curtain(W, -1);
    g.fillStyle(0x4a0c1c, 1); g.fillRect(0, 0, W, 14);
    for (let x = 0; x < W; x += 24) g.fillTriangle(x, 14, x + 24, 14, x + 12, 26);
    this.spot = this.add.ellipse(0, 400, 230, 70, 0xfff0c8, 0.10).setDepth(1);
  }

  cardX(i) { const n = this.keys.length, w = this.cardW, gap = 12; return (SCREEN_W - (n * w + (n - 1) * gap)) / 2 + i * (w + gap); }

  // 검은 빈칸 (진 루트 자리)
  makeBlackCard(i) {
    const w = this.cardW, h = 290;
    const c = this.add.container(this.cardX(i) + w / 2, 300).setDepth(10);
    c.setSize(w, h);
    const bg = this.add.graphics();
    c.draw = (sel) => {
      bg.clear();
      bg.fillStyle(0x000000, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      bg.lineStyle(sel ? 3 : 1, sel ? 0x6a6a6a : 0x2a2a2a, 1);
      bg.strokeRoundedRect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 8);
    };
    c.add(bg);
    c.add(makeText(this, 0, -14, '?', { size: 34, color: '#3a3a3a', origin: [0.5, 0.5] }));
    c.setInteractive();
    c.on('pointerdown', () => { if (!this.picking) return; if (this.cur === i) this.pick(); else this.select(i); });
    return c;
  }

  makeCard(i) {
    if (this.keys[i] === BLACK_CARD) return this.makeBlackCard(i);
    const oc = DATA.oc[this.keys[i]];
    const w = this.cardW, h = 290;
    const c = this.add.container(this.cardX(i) + w / 2, 300).setDepth(10);
    c.setSize(w, h);
    const bg = this.add.graphics();
    const s = winStyle();
    c.draw = (sel) => {
      bg.clear();
      bg.fillStyle(sel ? 0x2c1630 : 0x1b1020, 0.96);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      bg.lineStyle(sel ? 3 : 2, hexColor(sel ? '#ffd27a' : s.border), 1);
      bg.strokeRoundedRect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 8);
      bg.lineStyle(1, hexColor(s.border), 0.35);
      bg.strokeRoundedRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 5);
    };
    c.add(bg);
    const y0 = -h / 2;
    c.add(makeText(this, -w / 2 + 14, y0 + 12, oc.grade, { size: 14, color: s.nameColor }));
    c.add(makeText(this, w / 2 - 14, y0 + 12, oc.difficulty, { size: 14, color: DIFF_COLOR[oc.difficulty] || '#fff', origin: [1, 0] }));
    const info = spriteInfo(oc.sprite);
    c.sprite = this.add.sprite(0, y0 + 128, info ? info.tex : '__WHITE', info ? spriteFrame(info, 'down', 1) : 0)
      .setOrigin(0.5, 1).setScale(info ? 96 / info.frame : 1);
    c.info = info;
    c.add(c.sprite);
    c.add(makeText(this, 0, y0 + 130, oc.name, { size: 20, origin: [0.5, 0] }));
    c.add(makeText(this, 0, y0 + 160, `${DATA.texts.ocCardTech} · ${oc.technique || '?'}`, { size: 16, color: s.nameColor, origin: [0.5, 0] }));
    const narrow = w < 170;   // 다섯 칸일 때는 설명 글씨를 줄여 칸 안에 들어가게
    c.add(makeText(this, 0, y0 + 186, oc.techLine || '', { size: narrow ? 12 : 14, wrap: w - (narrow ? 18 : 26), align: 'center', lineSpacing: narrow ? 1 : 3, origin: [0.5, 0], color: '#e6dcea' }));
    c.add(makeText(this, 0, y0 + h - 26, `${DATA.texts.ocCardStart} Lv ${oc.startLevel} · ${oc.weaponType}`, { size: 13, color: s.disabled, origin: [0.5, 0] }));
    c.setInteractive();
    c.on('pointerdown', () => { if (!this.picking) return; if (this.cur === i) this.pick(); else this.select(i); });
    return c;
  }

  animateSelected() {
    const c = this.cards[this.cur];
    if (!c || !c.info) return;
    c.sprite.setFrame(spriteFrame(c.info, 'down', [0, 1, 2, 1][this.walkStep]));
  }

  select(i) {
    this.cur = i;
    this.cards.forEach((c, k) => {
      const sel = k === i;
      c.draw(sel);
      if (!sel && c.info) c.sprite.setFrame(spriteFrame(c.info, 'down', 1));
      this.tweens.add({ targets: c, y: sel ? 286 : 300, scale: sel ? 1.04 : 1, alpha: sel ? 1 : 0.62, duration: 160, ease: 'Quad.out' });
    });
    const x = this.cardX(i) + this.cardW / 2;
    this.spot.setPosition(x, 440);
    this.lightCone(x);
    const oc = DATA.oc[this.keys[i]];
    const tr = DATA.config.trueRoute || {};
    if (this.bubble) this.bubble.setText(oc ? (oc.kanyaLine || '') : (tr.bubble || ''));
    if (this.detail) this.detail.setText(oc ? this.describe(oc) : (tr.detail || ''));
  }

  lightCone(x) {
    if (this.cone) this.cone.destroy();
    this.cone = this.add.graphics().setDepth(1);
    this.cone.fillStyle(0xfff0c8, 0.06);
    this.cone.fillPoints([{ x: x - 18, y: 14 }, { x: x + 18, y: 14 }, { x: x + 120, y: 440 }, { x: x - 120, y: 440 }], true);
  }

  describe(oc) {
    return `${oc.name}  ·  ${oc.gender} ${oc.age}  ·  ${oc.affiliation}\n` +
      `${oc.role}  ·  ${oc.grade}  ·  시작 Lv ${oc.startLevel}  ·  ${oc.weaponType}\n` +
      `${(oc.desc || '').replace(/\n/g, ' ')}`;
  }

  // 카드를 칸야 손에서 한 장씩 내민다
  dealCards() {
    return new Promise(resolve => {
      this.keys.forEach((k, i) => {
        const c = this.makeCard(i);
        this.cards.push(c);
        const tx = c.x;
        c.setPosition(this.kanya.x + 40, 110).setScale(0.2).setAlpha(0).setAngle(-25);
        this.tweens.add({ targets: c, x: tx, y: 300, scale: 1, alpha: 1, angle: 0, delay: i * 140, duration: 420, ease: 'Back.out',
          onComplete: () => { if (i === this.keys.length - 1) resolve(); } });
      });
    });
  }

  async run() {
    if (!this.embedded && ScriptPlayer.has('oc_select_intro')) await ScriptPlayer.play('oc_select_intro');
    await this.dealCards();
    const s = winStyle();
    this.bubble = UI.panel(150, 26, SCREEN_W - 166, 86, '', { size: 19 });
    const tail = this.add.triangle(0, 0, 150, 56, 128, 68, 150, 80, hexColor(s.border)).setOrigin(0).setDepth(30);
    this.tail = tail;
    this.detail = UI.panel(16, 462, SCREEN_W - 32, 124, '', { size: 17, lineSpacing: 5 });
    this.help = makeText(UI.scene, SCREEN_W / 2, 594, this.embedded ? DATA.texts.ocSelectHelpScript : DATA.texts.ocSelectHelp, { size: 14, color: s.disabled, origin: [0.5, 0] }).setDepth(300);
    this.ui.push(this.bubble, this.detail, this.help);
    this.select(0);
    this.waitPick();
  }

  // 키 입력: UI 스택에 이 화면을 올려 둔다
  waitPick() {
    this.picking = true;
    this.node = {
      handleKey: (k) => {
        const n = this.keys.length;
        if (k === 'left' || k === 'up') this.select((this.cur - 1 + n) % n);
        else if (k === 'right' || k === 'down') this.select((this.cur + 1) % n);
        else if (k === 'ok') this.pick();
        else if (k === 'cancel') this.back();
      },
    };
    UI.push(this.node);
  }

  stopPick() { this.picking = false; UI.pop(this.node); }

  async back() {
    if (this.embedded) { UI.buzz(); return; }   // 대사 장면 안에서는 꼭 골라야 함
    this.stopPick();
    this.cleanup();
    this.cameras.main.fadeOut(300);
    this.time.delayedCall(320, () => this.scene.start('Title'));
  }

  async pick() {
    if (!this.picking) return;
    this.stopPick();
    // 검은 칸: 아직 고를 수 없음
    if (this.keys[this.cur] === BLACK_CARD) {
      this.detail.setVisible(false); this.help.setVisible(false); this.bubble.setVisible(false); this.tail.setVisible(false);
      await UI.say({ name: '???', text: fillText((DATA.config.trueRoute || {}).lockedLine || '……') });
      UI.msg.hide();
      this.detail.setVisible(true); this.help.setVisible(true); this.bubble.setVisible(true); this.tail.setVisible(true);
      this.waitPick();
      return;
    }
    this.detail.setVisible(false); this.help.setVisible(false);
    const ok = await UI.confirm(DATA.texts.ocConfirm);
    UI.msg.hide();
    if (!ok) { this.detail.setVisible(true); this.help.setVisible(true); this.waitPick(); return; }

    const key = this.keys[this.cur];
    // 고르지 않은 카드는 칸야 쪽으로 걷히고, 고른 카드는 가운데로
    this.cards.forEach((c, k) => {
      if (k === this.cur) this.tweens.add({ targets: c, x: SCREEN_W / 2, y: 280, scale: 1.12, duration: 500, ease: 'Quad.inOut' });
      else if (this.keys[k] === BLACK_CARD) this.tweens.add({ targets: c, alpha: 0, duration: 300 });
      else this.tweens.add({ targets: c, x: this.kanya.x + 40, y: 110, scale: 0.2, alpha: 0, angle: -25, duration: 400, delay: k * 60 });
    });
    if (this.cone) this.cone.destroy();
    this.spot.setPosition(SCREEN_W / 2, 440);
    this.bubble.setVisible(false); this.tail.setVisible(false);
    await UI.wait(36);

    Game.newGame(key);   // 파티 1번 = 고른 OC (시작 레벨·시작 스킬 적용), 변수 '선택OC' = 번호
    if (this.embedded) {
      this.cleanup();
      this.cameras.main.fadeOut(500);
      await UI.wait(32);
      this.scene.stop();
      if (this.onDone) this.onDone(key);
      return;
    }
    if (ScriptPlayer.has('oc_select_done')) await ScriptPlayer.play('oc_select_done');
    this.cleanup();
    this.cameras.main.fadeOut(600);
    this.time.delayedCall(620, () => this.scene.start('Field'));
  }

  cleanup() {
    this.ui.forEach(o => o && o.destroy());
    this.ui = [];
    // UI 장면에 남은 창 정리 (대화창 제외)
    UI.scene.children.list.filter(o => o instanceof Win && o !== UI.msg.box && o !== UI.msg.nameBox).forEach(o => o.destroy());
  }
}
