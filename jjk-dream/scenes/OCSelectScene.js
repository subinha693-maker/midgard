// 새 게임: OC(배역) 4명 중 하나 고르기 = 난이도 고르기
class OCSelectScene extends Phaser.Scene {
  constructor() { super('OCSelect'); }

  create() {
    const W = 816, H = 624;
    this.add.rectangle(0, 0, W, H, 0x140a18).setOrigin(0);
    this.cameras.main.fadeIn(300);
    this.keys = Object.keys(DATA.oc);
    // 오른쪽: 도트 미리보기 (걷는 모습)
    this.preview = this.add.sprite(330 + 120, 230, '__WHITE').setOrigin(0.5, 1).setDepth(150);
    this.walkStep = 0;
    this.time.addEvent({ delay: 220, loop: true, callback: () => { this.walkStep = (this.walkStep + 1) % 4; this.updatePreview(); } });
    this.run();
  }

  updatePreview() {
    const oc = DATA.oc[this.keys[this.cur || 0]];
    const info = spriteInfo(oc.sprite);
    if (!info || !this.textures.exists(info.tex)) { this.preview.setVisible(false); return; }
    const step = [0, 1, 2, 1][this.walkStep];
    this.preview.setVisible(true).setTexture(info.tex, spriteFrame(info, 'down', step));
    this.preview.setScale(144 / info.frame);
  }

  describe(i) {
    const oc = DATA.oc[this.keys[i]];
    return `${oc.name}  (${oc.gender} ${oc.age})\n${oc.affiliation}\n` +
      `${oc.grade} · 시작 Lv ${oc.startLevel} · ${oc.weaponType}\n${oc.role}\n\n${oc.desc}`;
  }

  async run() {
    const T = DATA.texts;
    const items = this.keys.map(k => ({ label: DATA.oc[k].name, right: DATA.oc[k].difficulty }));
    const desc = UI.panel(330, 260, 470, 340, '', { size: 20 });
    UI.panel(16, 16, 784, 56, T.ocSelectTitle).text.setPosition(18, 12);
    const w = UI.openList({ x: 16, y: 90, w: 300, items, onChange: i => { this.cur = i; desc.setText(this.describe(i)); this.updatePreview(); } });
    while (true) {
      const i = await w.choose();
      if (i < 0) { this.cleanup(); this.scene.start('Title'); return; }
      if (await UI.confirm(T.ocConfirm)) {
        this.cleanup();
        Game.newGame(this.keys[i]);
        this.cameras.main.fadeOut(400);
        this.time.delayedCall(420, () => this.scene.start('Field'));
        return;
      }
    }
  }

  cleanup() {
    // UI 장면에 남은 창 정리
    UI.scene.children.list.filter(o => o instanceof Win && o !== UI.msg.box && o !== UI.msg.nameBox).forEach(o => o.destroy());
  }
}
