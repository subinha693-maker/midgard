// 타이틀: 오르골 한 소절이 울리다 끊김 → 「청춘주술록 2」
//  새 게임(바로 오프닝) / 이어하기 / 스테이지 선택(최고 랭크) / 단서 수첩 / 설정
class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }
  init(d) { this.args = d || {}; }
  create() {
    UI.setBlack(false);
    UI.hudStage(null); UI.showYuanki(false); UI.alarm(false);
    this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x000000, 1).setOrigin(0);
    // 눈
    this.flakes = Array.from({ length: 70 }, () => ({ x: Math.random() * SCREEN_W, y: Math.random() * SCREEN_H, s: 0.5 + Math.random() * 1.6, w: Math.random() * 6 }));
    this.g = this.add.graphics();
    this.box = this.add.container(0, 0).setAlpha(0);
    const glow = this.add.image(SCREEN_W / 2, 150, 'light_b8293a').setScale(7, 3).setAlpha(0.35).setBlendMode(Phaser.BlendModes.ADD);
    const t = this.add.text(SCREEN_W / 2, 140, '청춘주술록 2', { fontFamily: SERIF, fontSize: '50px', color: '#f8eeee', stroke: '#3a0008', strokeThickness: 6, resolution: 2 }).setOrigin(0.5);
    const sub = txt(this, SCREEN_W / 2, 196, '— 流暗鬼 —', 14, '#c86a76').setOrigin(0.5);
    const ver = txt(this, SCREEN_W - 8, SCREEN_H - 8, `ver ${GAME_VERSION}  팬게임`, 10, '#555').setOrigin(1, 1);
    this.box.add([glow, t, sub, ver]);
    this.run();
  }
  update(time, delta) {
    const g = this.g, dt = delta / 1000;
    g.clear(); g.fillStyle(0xffffff, 0.7);
    for (const f of this.flakes) {
      f.y += dt * (14 + f.s * 12); f.w += dt; f.x += Math.sin(f.w) * dt * 8;
      if (f.y > SCREEN_H) { f.y = -4; f.x = Math.random() * SCREEN_W; }
      g.fillRect(f.x, f.y, f.s + 0.5, f.s + 0.5);
    }
  }
  async run() {
    if (!this.args.skipSplash) {
      // 아무 것도 누르지 않으면 소리가 안 날 수 있어 (브라우저 규칙) 첫 화면에서 한 번 누르게 함
      const tap = txt(this, SCREEN_W / 2, SCREEN_H / 2, TouchPad.on ? '화면을 눌러 주세요' : 'Enter 를 눌러 주세요', 15, '#777').setOrigin(0.5);
      this.tweens.add({ targets: tap, alpha: 0.3, duration: 800, yoyo: true, repeat: -1 });
      await UI.waitUntil(() => UI.okPressed());
      tap.destroy();
      Audio.unlock();
      await UI.wait(30);
      Audio.sfx('orgel');   // 오르골 한 소절 — 마지막 음에서 뚝 끊김
      await UI.wait(170);
    }
    this.tweens.add({ targets: this.box, alpha: 1, duration: 1400 });
    await UI.wait(40);
    this.menu();
  }
  async menu() {
    for (;;) {
      const has = !!Save.latest();
      const items = [{ text: '새 게임' }, { text: '이어하기', off: !has }, { text: '스테이지 선택' }, { text: '단서 수첩' }, { text: '설정' }];
      const i = await UI.menu(items, { y: 262, w: 220, start: has ? 1 : 0 });
      if (i === 0) {
        if (has) { const ok = await UI.menu(['처음부터 시작', '그만두기'], { title: '저장 기록은 남아 있습니다', w: 280, cancel: true }); if (ok !== 0) continue; }
        Game.newGame();
        UI.fade('out', 30);
        await UI.wait(32);
        StoryScene.toStage(DATA.config.firstStage, { fresh: true });
        return;
      }
      if (i === 1) {
        const d = await Menus.loadSlots();
        if (!d) continue;
        Save.apply(d);
        UI.fade('out', 24);
        await UI.wait(26);
        if (d.checkpoint) { StoryScene.toStage(d.checkpoint.stageId, { snapshot: d.checkpoint }); return; }
        const next = Game.state.stageId || DATA.config.firstStage;
        UI.setBlack(false);
        await StoryScene.toStage(next, { fresh: true });
        return;
      }
      if (i === 2) { if (await this.stageSelect()) return; continue; }
      if (i === 3) { await Menus.clueBook(Flags.get('단서수첩') || []); continue; }
      if (i === 4) await UI.settings();
    }
  }
  // 클리어한 스테이지 다시 하기 (최고 랭크 표시)
  async stageSelect() {
    const rec = Flags.get('스테이지기록') || {};
    const ids = DATA.stageOrder;
    const items = ids.map((id, k) => {
      const st = DATA.stages[id];
      const open = k === 0 || rec[ids[k - 1]] || rec[id];
      return { text: st.name, right: !st.map ? '준비 중' : rec[id] ? `최고 ${rec[id]}` : (open ? '미클리어' : '잠김'), off: !st.map || !open };
    });
    const i = await UI.menu(items, { title: '스테이지 선택', cancel: true, w: 420 });
    if (i < 0) return false;
    Game.newGame();
    Game.state.bestRank = Object.assign({}, rec);
    UI.fade('out', 24); await UI.wait(26);
    StoryScene.toStage(ids[i], { fresh: true });
    return true;
  }
}
