// 스테이지 결과와 평가 (랭크).
//  기준은 data/stages.js 의 스테이지별 rank 표: [{ rank: "S", if: "발각 == 0 && ..." }, ...] 위에서부터 맞는 첫 것.
//  조건식에 쓸 수 있는 이름: 발각, 강제발각, 체술, 사람적, 단서, 단서전체, 일반인무사(참/거짓), 시간(초)
//    + 스테이지 2·3: 구조(512호, 참/거짓), 분신(흩뜨린 횟수), 처단방식("유암귀" / "전투" / ""), 잠든사람무사(참/거짓)
//  결과 화면 줄은 스테이지 데이터의 resultRows 로 정함 (없으면 스테이지 1 과 같은 줄)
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
      구조: !!Flags.get('s2_512_구조'), 분신: r.scatters || 0, 잠든사람무사: !r.civilianHurt,
      처단방식: Object.values(r.killed)[0] || '',
    };
    const rank = ((st.rank || []).find(x => Cond.testWith(x.if, ctx)) || { rank: 'C' }).rank;
    const kills = Object.entries(r.killed).map(([id, how]) => `${(DATA.enemies[id] || DATA.enemies[(st.targets || {})[id]] || {}).name || st.targetName || id} (${how})`);
    return { st, ctx, rank, kills, got };
  },

  // 결과 화면 줄 [[이름, 값], …]. resultRows: [{ label, show }] — show 는 아래 이름 중 하나이거나 { ox: "조건식" } / { text: "글 {발각}" }
  //  이름: kills(처단) detect(발각) takedown(체술 처리 / 사람적) takedownFew(체술, 적을수록 좋음) clues civilian time
  rows(res, ms) {
    const c = res.ctx, st = res.st, run = Game.run || {};
    const forced = run.forced ? ` (강제 ${run.forced}회는 평가에서 뺌)` : '';
    const preset = {
      kills: () => res.kills.length ? res.kills.join(', ') : '—',
      detect: () => `${c.발각}${forced}`,
      takedown: () => `${c.체술} / ${c.사람적}`,
      takedownFew: () => `${c.체술}  (일반인 — 적을수록 좋음)`,
      clues: () => `${res.got.map(id => (DATA.clues[id] || {}).name || id).join(', ') || '없음'} (${c.단서} / ${c.단서전체})`,
      civilian: () => c.일반인무사 ? '무사' : '피해 있음',
      time: () => Result.fmtTime(ms),
    };
    const def = st.resultRows || [
      { label: '처단', show: 'kills' }, { label: '발각 횟수', show: 'detect' }, { label: '체술 처리', show: 'takedown' },
      { label: '단서', show: 'clues' }, { label: '일반인', show: 'civilian' }, { label: '소요 시간', show: 'time' },
    ];
    return def.map(d => {
      const v = d.show;
      if (typeof v === 'string') return [d.label, preset[v] ? preset[v]() : v];
      if (v && v.ox) return [d.label, (Cond.testWith(v.ox, c) ? 'O' : 'X') + (v.note ? `   ${v.note}` : '')];
      if (v && v.text) return [d.label, String(v.text).replace(/\{([^}]+)\}/g, (_, n) => n in c ? c[n] : Flags.get(n))];
      return [d.label, ''];
    });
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
