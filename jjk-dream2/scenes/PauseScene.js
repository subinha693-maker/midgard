// 일시정지 메뉴 (잠입 중 취소 키): 계속 / 단서 / 저장 / 설정 / 체크포인트에서 다시 / 타이틀로
//  이 동안 스테이지는 멈추고 유암귀 시계도 멈춤
class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }
  async create() {
    this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x000000, 0.55).setOrigin(0);
    // 왼쪽 위 스테이지 표시(HUD)와 겹치지 않게 잠시 숨김
    UI.hideHud(true);
    this.events.once('shutdown', () => UI.hideHud(false));
    const r = Game.run || {};
    const info = txt(this, 24, 22, `${r.stageName || ''}\n발각 ${r.detections || 0}   체술 ${r.takedowns || 0}   단서 ${(r.clues || []).length}\nHP ${Game.state.hp} / ${DATA.actors.reke.hp}   회복약 ×${Game.itemCount('potion')}\n${Cooldown.ready() ? '유암귀: 준비됨' : '유암귀: ' + Cooldown.text()}`, 14, '#eee', { lineSpacing: 5 });
    for (;;) {
      const i = await UI.menu(['계속하기', '단서 수첩', '저장 (체크포인트)', '설정', '체크포인트에서 다시', '타이틀로'], { cancel: true, w: 260, title: '일시정지' });
      if (i === -1 || i === 0) break;
      if (i === 1) await Menus.clueBook(Game.state.clues);
      if (i === 2) await Menus.saveSlots();
      if (i === 3) await UI.settings();
      if (i === 4) {
        const ok = await UI.menu(['다시 하기', '그만두기'], { title: '마지막 체크포인트로 돌아갈까?', w: 300, cancel: true });
        if (ok === 0) { this.scene.stop(); Stage.retry(Game.lastCheckpoint || Game.stageStart); return; }
      }
      if (i === 5) {
        const ok = await UI.menu(['타이틀로', '그만두기'], { title: '저장하지 않은 진행은 사라집니다', w: 320, cancel: true });
        if (ok === 0) { this.scene.stop(); StoryScene.toTitle(); return; }
      }
    }
    Audio.sfx('cancel');
    this.scene.stop();
    this.scene.resume('Stage');
  }
}

// 여러 화면에서 같이 쓰는 메뉴: 단서 수첩, 저장 슬롯, 불러오기
const Menus = {
  async clueBook(ids) {
    ids = [].concat(ids || []);
    const all = Object.keys(DATA.clues);
    for (;;) {
      const items = all.map(id => ids.includes(id) ? { text: DATA.clues[id].name, right: (DATA.stages[DATA.clues[id].stage] || {}).name || '' } : { text: '？？？', off: true });
      if (!items.length) { await UI.panel('단서 수첩', '아직 단서가 없다.'); return; }
      const i = await UI.menu(items, { title: `단서 수첩  (${ids.length} / ${all.length})`, cancel: true, w: 420 });
      if (i < 0) return;
      const c = DATA.clues[all[i]];
      await UI.panel(`【단서】 ${c.name}`, c.text);
    }
  },
  async saveSlots() {
    const cp = Game.lastCheckpoint || Game.stageStart;
    if (!cp) { await UI.panel('저장', '아직 체크포인트가 없다.\n체크포인트를 지나면 저장할 수 있다.'); return; }
    const list = [1, 2, 3].map(s => ({ text: `슬롯 ${s}`, right: Save.label(Save.read(s)) }));
    const i = await UI.menu(list, { title: `저장 — 「${cp.label}」 시점이 저장됩니다`, cancel: true, w: 560 });
    if (i < 0) return;
    Save.write(i + 1, Object.assign({}, cp, { start: Game.stageStart }));
    Audio.sfx('ready');
    UI.toast(`슬롯 ${i + 1} 에 저장했다`);
  },
  // 불러오기 → 세이브 데이터 (없으면 null)
  async loadSlots() {
    const list = Save.list().map(x => ({ text: x.slot === 'auto' ? '자동 저장' : `슬롯 ${x.slot}`, right: Save.label(x.data), off: !x.data, slot: x.slot, data: x.data }));
    const i = await UI.menu(list, { title: '이어하기', cancel: true, w: 580 });
    return i < 0 ? null : list[i].data;
  },
};
