// 타이틀: 새 게임 / 이어하기 / 회차 기록 보기 (+ 디버그)
class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    const W = 816, H = 624;
    Game.state = null;
    // 배경: 어두운 보라 + 떠다니는 빛
    const g = this.add.graphics();
    for (let i = 0; i < H; i += 4) {
      const t = i / H;
      g.fillStyle(Phaser.Display.Color.GetColor(20 + 30 * t, 8 + 6 * t, 30 + 20 * t), 1);
      g.fillRect(0, i, W, 4);
    }
    for (let i = 0; i < 40; i++) {
      const p = this.add.circle(Math.random() * W, Math.random() * H, 1 + Math.random() * 2, 0xffc0e0, 0.2 + Math.random() * 0.5);
      this.tweens.add({ targets: p, y: p.y - 60 - Math.random() * 80, alpha: 0, duration: 3000 + Math.random() * 4000, repeat: -1, delay: Math.random() * 3000 });
    }
    this.add.text(W / 2, 170, DATA.config.title, { fontFamily: DATA.config.font, fontSize: '56px', color: '#ffe6f2', stroke: '#3a0f2a', strokeThickness: 6 }).setOrigin(0.5);
    this.add.text(W / 2, 232, DATA.config.subtitle, { fontFamily: DATA.config.font, fontSize: '20px', color: '#d9a7c4' }).setOrigin(0.5);
    const loop = Flags.get('회차');
    if (loop > 1) this.add.text(W / 2, 262, `— ${loop}회차 —`, { fontFamily: DATA.config.font, fontSize: '16px', color: '#b48aa6' }).setOrigin(0.5);
    this.cameras.main.fadeIn(400);
    this.menu();
  }

  async menu() {
    const T = DATA.texts;
    const items = [
      { label: T.newGame },
      { label: T.continue, enabled: Save.any() },
      { label: T.records },
    ];
    if (Debug.enabled()) items.push({ label: T.debug, color: '#9fd8ff' });
    const w = UI.openList({ x: 816 / 2 - 130, y: 330, w: 260, items, cancel: false });
    while (true) {
      const i = await w.choose();
      if (i === 0) { w.close(); this.scene.start('Prologue'); return; }
      if (i === 1) {
        const slot = await Menu.loadScreen();
        if (slot && Save.load(slot)) { w.close(); this.scene.start('Field'); return; }
      }
      if (i === 2) await Menu.recordsScreen();
      if (i === 3) {
        // 디버그: 첫 번째 OC로 바로 시작하고 디버그 메뉴 열기
        w.close();
        Game.newGame(Object.keys(DATA.oc)[0]);
        this.scene.start('Field', { openDebug: true });
        return;
      }
    }
  }
}
