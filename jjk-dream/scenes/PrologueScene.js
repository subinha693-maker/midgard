// 새 게임 → 오프닝 장면 (data/config 의 openingScene, 기본 ch1_opening)
// 장면 안의 { ocSelect: true } 에서 OC 선택 화면이 열리고, { warp: ... } 에서 맵 화면이 시작된다.
// 장면이 맵을 열지 않고 끝나면: OC를 안 골랐으면 OC 선택 화면 → 시작 맵, 골랐으면 바로 시작 맵.
class PrologueScene extends Phaser.Scene {
  constructor() { super('Prologue'); }

  create() {
    this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x000000).setOrigin(0);
    Game.state = null;
    this.run();
  }

  async run() {
    const id = DATA.config.openingScene || 'prologue';
    if (ScriptPlayer.has(id)) await ScriptPlayer.play(id);
    if (window.Field && Field.scene && Field.scene.isActive()) return;   // 장면이 맵을 열었음
    if (!this.scene.isActive()) return;
    if (!Game.state) this.scene.start('OCSelect');
    else this.scene.start('Field');
  }
}
