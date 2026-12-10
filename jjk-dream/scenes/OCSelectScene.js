// OC(배역) 선택 = 난이도 선택.
// 칸야가 배역 카드 4장을 내밀고, 하나를 고르면 그 OC로 새 게임을 시작한다.
// 보이는 글: data/actors/oc.js (name, grade, difficulty, technique, techLine, kanyaLine)
//            data/script/oc_select.js (칸야의 앞뒤 대사)
//            data/config 의 ch4Entry (4장 진입: 취소를 눌러 '고르지 않기' — 단계 연출 수치)
const DIFF_COLOR = { '쉬움': '#8fe3a0', '보통': '#ffd27a', '어려움': '#ff7a8a' };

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
    // 카드는 secret 이 아닌 배역만 (4장 메구미는 카드가 없다 — 취소를 눌러 '고르지 않을' 때 나타남)
    this.keys = Object.keys(DATA.oc).filter(k => !DATA.oc[k].secret);
    this.cardW = this.keys.length > 4 ? 148 : 182;
    this.cancels = 0;          // 이 화면에서 취소를 누른 횟수 (화면을 나가면 처음부터)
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

  makeCard(i) {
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
    // 이 배역으로 끝까지 본 적이 있으면 작은 표시
    if (oc.clearFlag && Number(Flags.get(oc.clearFlag)) > 0) c.add(makeText(this, 0, y0 + 12, DATA.texts.ocCardCleared || '✦ 클리어', { size: 12, color: '#ffd27a', origin: [0.5, 0] }));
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
    if (this.bubble) this.bubble.setText(oc ? (oc.kanyaLine || '') : '');
    if (this.detail) this.detail.setText(oc ? this.describe(oc) : '');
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
    const E = DATA.config.ch4Entry;
    if (E && Cond.test(E.if) && DATA.oc[E.oc]) return this.secretStage();
    if (this.embedded) { UI.buzz(); return; }   // 대사 장면 안에서는 꼭 골라야 함
    this.stopPick();
    this.cleanup();
    this.cameras.main.fadeOut(300);
    this.time.delayedCall(320, () => this.scene.start('Title'));
  }

  // ═════════ 고르지 않기 (4장 진입) ═════════
  // 대사 장면은 지금 재생 중인 오프닝 안에서 이어 붙여 재생한다 (ScriptPlayer.play 는 겹쳐 쓸 수 없음)
  async line(id) {
    if (!ScriptPlayer.has(id)) return;
    await ScriptPlayer.exec(DATA.script[id], { stop: false, scene: id });
    UI.msg.hide();
  }

  showUI(on) { [this.detail, this.help, this.bubble, this.tail].forEach(o => o && o.setVisible(on)); }

  async secretStage() {
    const E = DATA.config.ch4Entry;
    this.stopPick();
    this.cancels++;
    // 4장을 끝낸 뒤: 칸야 목소리 없이 바로 실루엣 → 메구미 한 줄 → 바로 고를 수 있음
    if (Cond.test(E.afterClearIf)) {
      this.showUI(false);
      await this.dim(E.dim[1]);
      await this.rise(false);
      await this.line('oc_select_return');
      return this.waitSecret(true);
    }
    if (this.cancels === 1) {
      this.showUI(false);
      await this.dim(E.dim[0]);
      await this.line('oc_select_cancel1');
      this.showUI(true);
      this.waitPick();
      return;
    }
    if (this.cancels === 2) {
      this.showUI(false);
      await this.line('oc_select_cancel2');
      await this.dim(E.dim[1]);
      await this.portraitsOff();
      await this.line('oc_select_cancel2_after');
      // 이제 무엇을 눌러도 다음 단계로
      this.node = { handleKey: () => { UI.pop(this.node); this.secretStage(); } };
      UI.push(this.node);
      this.picking = true;
      return;
    }
    // 3회 (또는 2회 뒤 아무 키): 그림자가 모이고 실루엣이 일어선다
    if (this.secretShown) return;
    this.secretShown = true;
    await this.rise(true);
    await this.line('oc_select_cancel3');
    this.waitSecret(false);
  }

  dim(alpha) {
    if (!this.dimRect) this.dimRect = this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x000000, 1).setOrigin(0).setDepth(15).setAlpha(0);
    return new Promise(r => this.tweens.add({ targets: this.dimRect, alpha, duration: 500, onComplete: r }));
  }

  // 초상화가 오른쪽부터 하나씩 꺼지고 그림자만 남는다
  async portraitsOff() {
    const E = DATA.config.ch4Entry;
    if (this.cone) this.cone.destroy();
    this.spot.setVisible(false);
    this.shadows = [];
    for (let i = this.cards.length - 1; i >= 0; i--) {
      const c = this.cards[i];
      if (c.sprite && c.info) {
        // 캔버스 렌더러는 틴트가 안 먹으므로 미리 까맣게 칠한 그림(이름_shadow)을 우선 쓴다
        const si = spriteInfo(c.info.tex.replace(/^chr_/, '') + '_shadow') || c.info;
        const sh = this.add.sprite(c.x, c.y - 145 + 128, si.tex, spriteFrame(si, 'down', 1)).setOrigin(0.5, 1)
          .setScale(c.sprite.scaleX).setTintFill(0x000000).setAlpha(0).setDepth(16);
        this.shadows.push(sh);
        this.tweens.add({ targets: sh, alpha: E.shadowAlpha, duration: 400 });
      }
      this.tweens.add({ targets: c, alpha: 0, duration: 380 });
      await UI.wait(Math.round(E.offInterval * 60 / 1000));
    }
    await UI.wait(20);
  }

  // 실루엣이 일어서고 이름이 한 자씩 새겨진다 (gather: 그림자가 모이는 연출부터)
  async rise(gather) {
    const E = DATA.config.ch4Entry, cx = SCREEN_W / 2, cy = 330;
    const ms = n => Math.round(n * 60 / 1000);
    if (this.cone) this.cone.destroy();
    this.spot.setVisible(false);
    if (gather) {
      (this.shadows || []).forEach(sh => this.tweens.add({ targets: sh, x: cx, y: cy, scale: 0.2, alpha: 0.8, duration: E.gatherTime, ease: 'Quad.in' }));
      await UI.wait(ms(E.gatherTime) + 6);
      (this.shadows || []).forEach(sh => sh.destroy());
      this.cameras.main.flash(200, 0, 0, 0);
    } else {
      this.cards.forEach(c => this.tweens.add({ targets: c, alpha: 0.18, duration: 400 }));
    }
    const oc = DATA.oc[E.oc], info = spriteInfo(oc.sprite + '_shadow') || spriteInfo(oc.sprite);
    this.silhouette = this.add.sprite(cx, cy, info ? info.tex : '__WHITE', info ? spriteFrame(info, 'down', 1) : 0)
      .setOrigin(0.5, 1).setScale(info ? 120 / info.frame : 1, 0.01).setTintFill(0x000000).setDepth(17);
    this.silhouette.info = info;
    const glow = this.add.ellipse(cx, cy, 160, 40, 0x6a5aa0, 0.25).setDepth(16);
    await new Promise(r => this.tweens.add({ targets: this.silhouette, scaleY: info ? 120 / info.frame : 1, duration: E.riseTime, ease: 'Back.out', onComplete: r }));
    this.silGlow = glow;
    // 이름 칸
    const s = winStyle();
    this.nameWin = new Win(UI.scene, cx - 150, 362, 300, 50, { depth: 300 });
    this.nameText = makeText(UI.scene, cx, 387, '', { size: 24, color: s.nameColor, origin: [0.5, 0.5] }).setDepth(301);
    this.ui.push(this.nameWin, this.nameText);
    for (const ch of [...E.name]) {
      this.nameText.setText(this.nameText.text + ch);
      if (ch !== ' ') this.cameras.main.shake(60, 0.002);
      await UI.wait(ms(E.engraveInterval));
    }
    // 이제 실루엣 위에 옅은 색이 돌아온다
    this.tweens.add({ targets: this.silhouette, alpha: 0.92, duration: 400 });
  }

  // 실루엣을 고를 수 있는 상태. returning: 4장을 끝낸 뒤라 취소하면 카드로 돌아감
  waitSecret(returning) {
    const E = DATA.config.ch4Entry;
    const s = winStyle();
    this.secretHelp = makeText(UI.scene, SCREEN_W / 2, 594, returning ? E.helpReturn : E.help, { size: 14, color: s.disabled, origin: [0.5, 0] }).setDepth(300);
    this.ui.push(this.secretHelp);
    this.picking = true;
    this.node = {
      handleKey: (k) => {
        if (k === 'ok') { UI.pop(this.node); this.picking = false; this.startSecret(); }
        else if (k === 'cancel') {
          if (!returning) { UI.buzz(); return; }
          UI.pop(this.node); this.picking = false;
          this.clearSecret();
          if (!this.embedded && this.cancels >= 2) { this.back2Title(); return; }
          this.showUI(true);
          this.waitPick();
        }
      },
    };
    UI.push(this.node);
  }

  clearSecret() {
    [this.silhouette, this.silGlow, this.nameWin, this.nameText, this.secretHelp].forEach(o => o && o.destroy());
    this.silhouette = null;
    this.cards.forEach(c => c.setAlpha(1));
    if (this.dimRect) this.dimRect.setAlpha(0);
    this.spot.setVisible(true);
    this.select(this.cur);
  }

  back2Title() {
    this.cleanup();
    this.cameras.main.fadeOut(300);
    this.time.delayedCall(320, () => this.scene.start('Title'));
  }

  async startSecret() {
    const E = DATA.config.ch4Entry;
    if (this.silhouette && this.silhouette.info) {
      // 그림자 그림에서 원래 그림으로 바꿔 색이 돌아오게 한다
      const real = spriteInfo(DATA.oc[E.oc].sprite);
      if (real) this.silhouette.setTexture(real.tex, spriteFrame(real, 'down', 1)).setScale(120 / real.frame);
      this.silhouette.clearTint();
    }
    this.cameras.main.flash(300, 255, 255, 255);
    await UI.wait(30);
    return this.begin(E.oc);
  }

  async pick() {
    if (!this.picking) return;
    this.stopPick();
    this.detail.setVisible(false); this.help.setVisible(false);
    const ok = await UI.confirm(DATA.texts.ocConfirm);
    UI.msg.hide();
    if (!ok) { this.detail.setVisible(true); this.help.setVisible(true); this.waitPick(); return; }

    const key = this.keys[this.cur];
    // 고르지 않은 카드는 칸야 쪽으로 걷히고, 고른 카드는 가운데로
    this.cards.forEach((c, k) => {
      if (k === this.cur) this.tweens.add({ targets: c, x: SCREEN_W / 2, y: 280, scale: 1.12, duration: 500, ease: 'Quad.inOut' });
      else this.tweens.add({ targets: c, x: this.kanya.x + 40, y: 110, scale: 0.2, alpha: 0, angle: -25, duration: 400, delay: k * 60 });
    });
    if (this.cone) this.cone.destroy();
    this.spot.setPosition(SCREEN_W / 2, 440);
    this.bubble.setVisible(false); this.tail.setVisible(false);
    await UI.wait(36);
    return this.begin(key);
  }

  // 고른 배역으로 새 게임
  async begin(key) {
    Game.newGame(key);   // 파티 1번 = 고른 OC (시작 레벨·시작 스킬 적용), 변수 '선택OC' = 번호
    if (this.embedded) {
      this.cleanup();
      this.cameras.main.fadeOut(500);
      await UI.wait(32);
      this.scene.stop();
      if (this.onDone) this.onDone(key);
      return;
    }
    // 시작 장면이 따로 있는 배역 (4장 메구미: ch4_opening) — 그 장면이 맵을 연다
    const start = DATA.oc[key].startScene;
    if (start && ScriptPlayer.has(start)) {
      this.cleanup();
      this.cameras.main.fadeOut(400);
      await UI.wait(26);
      this.scene.stop();
      ScriptPlayer.play(start);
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
