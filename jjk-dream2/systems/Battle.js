// 턴제 전투 (발각됐을 때만). 1편처럼 속도 게이지가 가장 먼저 찬 쪽이 행동, 순서 표시는 없음.
//  Battle.start("무리ID" 또는 ["적ID", ...], 옵션) → 1 승리 / 2 패배
//  화면과 차례 진행은 scenes/BattleScene.js, 수치는 data/config.js 의 battle
const Battle = {
  active: false,

  // 무리 정보 만들기
  troopOf(spec) {
    if (typeof spec === 'string') {
      const t = DATA.troops[spec];
      if (!t) { Loader.warn(`무리 "${spec}" 가 data/troops.js 에 없습니다`); return { id: spec, enemies: [] }; }
      return Object.assign({ id: spec }, t);
    }
    return { id: 'field', enemies: spec };
  },

  start(spec, opts = {}) {
    const troop = this.troopOf(spec);
    if (opts.forced && Game.run) Game.run.forced++;   // 강제 전투 (평가의 발각 수에서 뺌)
    return new Promise(resolve => {
      this.active = true;
      const stage = window.Stage && Stage.ready ? Stage : null;
      if (stage) stage.scene.pause();
      Audio.bgm(troop.bgm || 'battle');
      UI.scene.launch('Battle', {
        troop, opts,
        done: r => {
          this.active = false;
          UI.scene.stop('Battle');
          if (stage) { stage.scene.resume(); Audio.bgm(stage.stageDef.bgm || 'night'); }
          resolve(r);
        },
      });
      UI.scene.bringToTop('UI');
    });
  },

  // 피해 계산
  damage(atk, power, def) {
    const B = DATA.config.battle;
    const v = atk * power * (100 / (100 + def)) * (1 - B.spread + Math.random() * B.spread * 2);
    return Math.max(1, Math.round(v));
  },
};
