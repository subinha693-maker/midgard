// 맵 밖 컷신용 검은 화면 + 화면 전환 도우미.
//  StoryScene.toStage("stage1", { snapshot, fresh, debugJump }) — 스테이지로
//  StoryScene.toTitle() — 타이틀로
//  { story: "장면ID" } 처럼 맵 없이 대사만 할 때 이 화면이 열림
class StoryScene extends Phaser.Scene {
  constructor() { super('Story'); }
  init(d) { this.args = d || {}; }
  create() {
    this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0, 1).setOrigin(0);
    if (this.args.script) Script.run(this.args.script);
  }

  static stopAll() {
    const sm = game.scene;
    for (const k of ['Stage', 'Battle', 'Result', 'Pause', 'Story', 'Title']) if (sm.isActive(k) || sm.isPaused(k) || sm.isSleeping(k)) sm.stop(k);
    UI.modals.slice().forEach(m => UI.popModal(m));
    UI.waiters = [];
    UI.blocking = 0;
    UI.alarm(false); UI.showYuanki(false);
    FX.mono(false); FX.clear(); Audio.mute(false);
    Battle.active = false;
    Script.depth = 0; Script.stopFlag = false; Script.next = null;
  }
  static toStage(stageId, opts = {}) {
    if (!DATA.stages[stageId] || !DATA.stages[stageId].map) {
      const st = DATA.stages[stageId] || {};
      return UI.comingSoon(st.title || `${st.name || stageId}`).then(() => StoryScene.toTitle());
    }
    StoryScene.stopAll();
    UI.hudStage(null);
    game.scene.start('Stage', Object.assign({ stageId }, opts));
    game.scene.bringToTop('UI');
    return new Promise(() => {});   // 지금 장면은 여기서 끝남
  }
  static toTitle() {
    StoryScene.stopAll();
    UI.hudStage(null);
    UI.setBlack(false);
    Audio.bgm(null);
    Game.run = null;
    game.scene.start('Title', { skipSplash: true });
    game.scene.bringToTop('UI');
  }
}
