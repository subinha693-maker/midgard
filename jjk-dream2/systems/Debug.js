// 디버그 메뉴 (F9, 핸드폰은 오른쪽 위 DBG). data/config.js 의 debug: true 일 때만.
//  장면 바로 가기 / 플래그 켜고 끄기 / 유암귀 쿨타임 초기화 / 적 시야 표시 / 발각 무시 / 시간 배율
const Debug = {
  showVision: true,
  ignore: false,
  open_: false,
  timeScale: null,

  applyTimeScale() { if (this.timeScale) DATA.config.gameTimeScale = this.timeScale; },

  async open() {
    this.open_ = true;
    try {
      for (;;) {
        const C = DATA.config;
        const i = await UI.menu([
          { text: '장면 바로 가기' },
          { text: '플래그 켜고 끄기' },
          { text: '유암귀 쿨타임 초기화', right: Cooldown.ready() ? '준비됨' : Cooldown.text() },
          { text: '적 시야 표시', right: this.showVision ? '켬' : '끔' },
          { text: '발각 무시 모드', right: this.ignore ? '켬' : '끔' },
          { text: '게임 시간 배율', right: `×${C.gameTimeScale}` },
          { text: '닫기' },
        ], { title: '디버그 (F9)', cancel: true, w: 320, depth: 88 });
        if (i < 0 || i === 6) break;
        if (i === 0) { if (await this.jumpMenu()) break; }
        if (i === 1) await this.flagMenu();
        if (i === 2) { Cooldown.fullReset(); UI.toast('유암귀 쿨타임을 비웠다'); }
        if (i === 3) this.showVision = !this.showVision;
        if (i === 4) { this.ignore = !this.ignore; UI.toast(this.ignore ? '발각 무시: 적이 레케를 보지 못함' : '발각 무시 끔'); }
        if (i === 5) {
          const list = [1, 7, 30, 60, 420];
          const k = (list.indexOf(C.gameTimeScale) + 1) % list.length;
          C.gameTimeScale = this.timeScale = list[k];
        }
      }
    } finally { this.open_ = false; }
  },

  // 장면 바로 가기: data/stages.js 의 debugJumps
  async jumpMenu() {
    const jumps = [];
    for (const [sid, st] of Object.entries(DATA.stages)) for (const j of st.debugJumps || []) jumps.push(Object.assign({ stageId: sid }, j));
    const i = await UI.menu(jumps.map(j => ({ text: j.label, right: j.scene || '' })), { title: '장면 바로 가기', cancel: true, w: 520, depth: 89 });
    if (i < 0) return false;
    return this.go(jumps[i]);
  },
  // 바로 가기 하나 실행 (같은 스테이지·같은 맵이면 그 자리에서, 아니면 스테이지를 새로 엶)
  go(j) {
    if (!Game.state) Game.newGame();
    const sameMap = !j.map || (window.Stage && Stage.mapId === j.map);
    if (window.Stage && Stage.ready && Stage.stageId === j.stageId && !j.restart && sameMap) this.runJump(j);
    else StoryScene.toStage(j.stageId, { fresh: true, debugJump: j, mapId: j.map });
    return true;
  },
  // 스테이지 안에서: 플래그 → 적 상태 → 레케 자리 → 장면
  runJump(j) {
    const s = Stage;
    Script.depth = 0; Script.stopFlag = false;
    UI.modals.slice().forEach(m => UI.popModal(m));
    UI.blocking = 0; UI.setBlack(false); UI.alarm(false);
    if (j.flags) Object.entries(j.flags).forEach(([k, v]) => Flags.set(k, v));
    if (j.enemies) Object.entries(j.enemies).forEach(([id, st]) => s.setEnemyState(id, st));
    if (j.actors) Object.entries(j.actors).forEach(([id, d]) => { s.warpActor(id, d.at, d.dir); if (d.pose) s.poseActor(id, d.pose); if (d.hide) s.showActor(id, false); if (d.show) s.showActor(id, true); });
    if (j.hud) UI.hudStage(j.hud);
    else if (j.hud === undefined && !j.scene && s.stageDef.hud) UI.hudStage(s.stageDef.hud);
    if (j.cooldown !== undefined) Cooldown.remain = j.cooldown;
    if (j.run && Game.run) Object.assign(Game.run, JSON.parse(JSON.stringify(j.run)));
    if (j.room) s.gotoRoom(j.room);
    if (j.at) s.warpActor('reke', j.at, j.dir);
    if (j.room || j.at) s.afterMapEnter();
    if (j.dream) s.setDream(j.dream);
    if (j.breath) s.setBreath(true);
    s.camTo('reke');
    s.cameras.main.centerOn(s.reke.px, s.reke.py);
    if (j.checkpoint) s.saveCheckpoint(j.checkpoint, { quiet: true });
    if (j.scene) Script.run(j.scene);
  },

  async flagMenu() {
    let start = 0;
    for (;;) {
      const names = Object.keys(DATA.flags).filter(n => !DATA.flags[n].hidden);
      const fmt = v => typeof v === 'object' ? JSON.stringify(v).slice(0, 18) : String(v);
      const items = names.map(n => ({ text: n, right: fmt(Flags.get(n)), note: DATA.flags[n].desc }));
      const i = await UI.menu(items, { title: '플래그 (확인 = 켜고 끄기 / 숫자는 +1)', cancel: true, w: 460, start, rowH: 26, depth: 89, y: 8 });
      if (i < 0) return;
      start = i;
      const n = names[i], v = Flags.get(n);
      if (typeof v === 'number') Flags.set(n, v + 1 > (DATA.flags[n].max ?? 9) ? 0 : v + 1);
      else if (typeof v === 'boolean') Flags.set(n, !v);
      else Flags.set(n, DATA.flags[n].default === undefined ? true : DATA.flags[n].default);
    }
  },
};
