// 전투 화면 (임시). 적 일러스트와 파티 상태를 보여 주고 결과만 고른다.
// 행동게이지 전투는 다음 단계에서 이 파일을 채운다. 승리 보상(경험치·엔·드롭)은 ScriptPlayer.battleReward.
class BattleScene extends Phaser.Scene {
  constructor() { super('Battle'); }

  init(data) { this.data_ = data; }

  create() {
    const W = 816, H = 624;
    const { troop, opt, done } = this.data_;
    const t = typeof troop === 'string' ? DATA.troops[troop] : { name: '적', enemies: troop };
    if (!t) Loader.warn(`적 무리 "${troop}" 가 data/troops.js 에 없습니다`);
    const enemies = (t && t.enemies) || [];

    // 배경
    const g = this.add.graphics();
    for (let i = 0; i < H; i += 4) {
      const k = i / H;
      g.fillStyle(Phaser.Display.Color.GetColor(30 - 20 * k, 14, 34 - 10 * k), 1);
      g.fillRect(0, i, W, 4);
    }
    this.cameras.main.flash(300, 255, 255, 255);

    // 적 일러스트 (프론트뷰: 가운데에 나란히)
    const n = enemies.length;
    enemies.forEach((id, i) => {
      const e = DATA.enemies[id];
      if (!e) { Loader.warn(`적 "${id}" 가 data/enemies.js 에 없습니다`); return; }
      const cx = W / 2 + 120 + (i - (n - 1) / 2) * Math.min(230, 520 / Math.max(1, n));
      if (this.textures.exists('battler_' + id)) {
        const img = this.add.image(cx, 420 + (e.y || 0), 'battler_' + id).setOrigin(0.5, 1);
        img.setScale((e.scale || 1) * (n > 2 ? 0.75 : 1));
      }
      this.add.text(cx, 430, `${e.name} (${e.grade})`, { fontFamily: DATA.config.font, fontSize: '16px', color: '#ffd2e6', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5, 0);
    });

    // 파티 상태 (아래)
    const S = DATA.texts.stats;
    const lines = Game.state.party.map(m => {
      const st = Party.stats(m);
      return `${Party.name(m.id).padEnd(8, '　')}  ${S.hp} ${m.hp}/${st.hp}   ${S.mp} ${m.mp}/${st.mp}   ${S.focus} ${m.focus}%`;
    }).join('\n');
    this.status = UI.panel(8, H - 150, W - 16, 142, lines, { size: 20 });

    this.run(t, opt || {}, done);
  }

  async run(t, opt, done) {
    await new Promise(r => this.time.delayedCall(350, r));
    UI.toast(`${t ? t.name : ''} — 행동게이지 전투는 다음 단계에서 만듭니다`, 2600);
    const items = [{ label: '승리로 끝내기' }, { label: '패배로 끝내기' },
      { label: '도주', enabled: !t || t.canEscape !== false }];
    const i = await UI.list({ x: 16, y: 120, w: 240, items, title: '임시 전투', cancel: false });
    this.status.destroy();
    done([1, 2, 3][i]);
  }
}
