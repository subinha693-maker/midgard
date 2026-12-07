// 새 게임 → 칸야의 오프닝 내레이션 (data/script/prologue.js) → OC 선택
class PrologueScene extends Phaser.Scene {
  constructor() { super('Prologue'); }

  create() {
    this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x000000).setOrigin(0);
    this.run();
  }

  async run() {
    if (ScriptPlayer.has('prologue')) await ScriptPlayer.play('prologue');
    this.scene.start('OCSelect');
  }
}
