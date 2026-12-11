// 스테이지 결과와 평가 (랭크).
//  기준은 data/stages.js 의 스테이지별 rank 표: [{ rank: "S", if: "발각 == 0 && ..." }, ...] 위에서부터 맞는 첫 것.
//  조건식에 쓸 수 있는 이름: 발각, 강제발각, 체술, 사람적, 단서, 단서전체, 일반인무사(참/거짓), 시간(초)
const Result = {
  // 지금 기록으로 결과표 만들기
  compute() {
    const r = Game.run, st = DATA.stages[r.stageId];
    const humans = (st.humanCount !== undefined) ? st.humanCount
      : ((DATA.maps[st.map] || {}).enemies || []).filter(e => { const d = DATA.enemies[e.enemy] || {}; return d.human && !d.target; }).length;
    const clueTotal = (st.clues || []).length;
    const got = (st.clues || []).filter(id => Game.hasClue(id));
    const ctx = {
      발각: r.detections, 강제발각: r.forced, 체술: r.takedowns, 사람적: humans,
      단서: got.length, 단서전체: clueTotal, 일반인무사: !r.civilianHurt, 시간: Math.floor(Game.runElapsed() / 1000),
    };
    const rank = ((st.rank || []).find(x => Cond.testWith(x.if, ctx)) || { rank: 'C' }).rank;
    const kills = Object.entries(r.killed).map(([id, how]) => `${(DATA.enemies[id] || DATA.enemies[(st.targets || {})[id]] || {}).name || st.targetName || id} (${how})`);
    return { st, ctx, rank, kills, got };
  },

  // 스테이지를 끝냄: 최고 랭크·클리어 기록, 자동 저장 (대사 { stageEnd: true })
  finishStage() {
    if (!Game.run) return;
    const res = this.compute();
    this.last = res;
    const id = Game.run.stageId;
    const order = ['C', 'B', 'A', 'S'];
    const best = Game.state.bestRank[id];
    if (!best || order.indexOf(res.rank) > order.indexOf(best)) Game.state.bestRank[id] = res.rank;
    Game.state.cleared[id] = true;
    Game.state.playMs += Game.runElapsed();
    if (res.st.next) Game.state.stageId = res.st.next;
    // 타이틀의 스테이지 선택에 보이도록 영구 기록에도
    const rec = Object.assign({}, Flags.get('스테이지기록') || {});
    const pb = rec[id];
    if (!pb || order.indexOf(res.rank) > order.indexOf(pb)) rec[id] = res.rank;
    Flags.set('스테이지기록', rec);
    this.lastTime = Game.runElapsed();
    Game.run.finished = true;
    Save.write('auto', null);
  },

  // 결과 화면 (대사 { result: true })
  show() {
    if (!this.last) { if (!Game.run) return Promise.resolve(); this.finishStage(); }
    return new Promise(resolve => {
      // 결과 화면은 UI 아래에 그려지므로, 직전의 암전(fade out)을 잠시 걷어 둠. 닫을 때 다시 암전
      const wasBlack = UI.fadeRect && UI.fadeRect.alpha > 0.5;
      UI.setBlack(false);
      UI.scene.launch('Result', { res: this.last, ms: this.lastTime || 0, done: () => { UI.scene.stop('Result'); if (wasBlack) UI.setBlack(true); resolve(); } });
      UI.scene.bringToTop('UI');
    });
  },

  fmtTime(ms) {
    const s = Math.floor(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  },
};
