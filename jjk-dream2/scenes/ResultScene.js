// 스테이지 결과 화면: 처단 / 발각 / 체술 / 단서 / 일반인 / 시간 / 평가
class ResultScene extends Phaser.Scene {
  constructor() { super('Result'); }
  init(d) { this.args = d; }
  async create() {
    const { res, ms } = this.args, c = res.ctx, st = res.st;
    UI.hideHud(true); UI.showYuanki(false);
    this.events.on('shutdown', () => UI.hideHud(false));
    this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x050205, 0.94).setOrigin(0);
    const g = this.add.graphics();
    g.fillStyle(0xb8293a, 1).fillRect(40, 92, SCREEN_W - 80, 2);
    this.add.text(SCREEN_W / 2, 56, `${st.name}  CLEAR`, { fontFamily: SERIF, fontSize: '30px', color: '#ffffff', resolution: 2 }).setOrigin(0.5);
    const forced = Game.run.forced ? ` (강제 ${Game.run.forced}회는 평가에서 뺌)` : '';
    const rows = [
      ['처단', res.kills.length ? res.kills.join(', ') : '—'],
      ['발각 횟수', `${c.발각}${forced}`],
      ['체술 처리', `${c.체술} / ${c.사람적}`],
      ['단서', `${res.got.map(id => (DATA.clues[id] || {}).name || id).join(', ') || '없음'} (${c.단서} / ${c.단서전체})`],
      ['일반인', c.일반인무사 ? '무사' : '피해 있음'],
      ['소요 시간', Result.fmtTime(ms)],
    ];
    let y = 116;
    const items = [];
    for (const [k, v] of rows) {
      const a = txt(this, 70, y, k, 16, '#d9a0a8').setAlpha(0);
      const b = txt(this, 210, y, v, 16, '#f4eeee', { wordWrap: { width: 380, useAdvancedWrap: true } }).setAlpha(0);
      items.push([a, b]);
      y += Math.max(34, b.height + 14);
    }
    for (const [a, b] of items) { this.tweens.add({ targets: [a, b], alpha: 1, duration: 250 }); Audio.sfx('cursor'); await UI.wait(14); }
    await UI.wait(20);
    txt(this, 70, y + 10, '평가', 18, '#d9a0a8');
    const rk = this.add.text(240, y + 24, res.rank, { fontFamily: SERIF, fontSize: '64px', color: { S: '#ffd24a', A: '#ff6a7a', B: '#9fd8ff', C: '#cccccc' }[res.rank], stroke: '#000', strokeThickness: 6, resolution: 2 }).setOrigin(0.5).setScale(2.4).setAlpha(0);
    this.tweens.add({ targets: rk, scale: 1, alpha: 1, duration: 350, ease: 'Back.out' });
    Audio.sfx('found');
    const best = Game.state.bestRank[Game.run.stageId];
    txt(this, 300, y + 18, `최고 기록  ${best || res.rank}`, 13, '#aaa');
    const hint = txt(this, SCREEN_W / 2, SCREEN_H - 30, TouchPad.on ? '확인 ▶' : 'Enter ▶', 13, '#888').setOrigin(0.5);
    await UI.wait(40);
    await UI.waitUntil(() => UI.okPressed());
    Audio.sfx('select');
    this.args.done();
  }
}
