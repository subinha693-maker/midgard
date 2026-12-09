// 심볼 인카운터: 맵에 보이는 적이 돌아다니다 주인공을 보면 쫓아오고, 닿으면 전투.
// 맵 데이터:
//   symbols: {
//     if: "조건",                                   ← 이 조건일 때만 나옴
//     list: [ { troop, at: [x, y], wander, sight, speed } ],   ← 정해진 자리의 적
//     random: { count: 3, troops: ["무리ID", …] },              ← 빈칸에 무작위로 놓는 적
//   }
//   · 도트 = 무리의 첫 적의 field 그림 (assets/enemies/field/)
//   · speed : 쫓는 속도 배율 (1 = 기본, 1.2 = 더 빠름)
// 이긴 적은 사라지고, 맵에 다시 들어오면(다음 날 포함) 되살아난다. 도주하면 그 적은 잠깐 멈춤.
const FieldSymbols = {
  cfg() { return DATA.config.symbol || {}; },

  // 무리 → 맵 도트 키 (data/sprites.js 에 없으면 BootScene 이 만든 ef_<그림이름>)
  spriteOf(troopId) {
    const tr = DATA.troops[troopId];
    const e = tr && DATA.enemies[(tr.enemies || [])[0]];
    if (!e || !e.field) return null;
    return 'ef_' + e.field;
  },

  build(scene) {
    this.clear(scene);
    const S = scene.map.symbols;
    scene.symbols = [];
    scene.symTick = 0;
    if (!S || !Cond.test(S.if)) return;
    const C = this.cfg();
    const add = (o, x, y) => {
      if (!DATA.troops[o.troop]) { Loader.warn(`맵 ${scene.mapId}: 심볼 무리 "${o.troop}" 가 data/troops.js 에 없습니다`); return; }
      const key = this.spriteOf(o.troop);
      const a = new FieldActor(scene, key, x, y, ['down', 'left', 'right', 'up'][Math.floor(Math.random() * 4)]);
      scene.symbols.push({
        troop: o.troop, actor: a, home: [x, y], state: 'wander',
        wander: o.wander ?? C.wander ?? 3, sight: o.sight ?? C.sight ?? 4, speed: o.speed || 1,
        rest: Phaser.Math.Between(...(C.wanderRest || [40, 110])), frozenUntil: 0, mark: null,
      });
    };
    for (const o of S.list || []) {
      if (!o.at || !scene.passable(o.at[0], o.at[1], null)) { Loader.warn(`맵 ${scene.mapId}: 심볼 ${o.troop} 자리 [${o.at}] 에 설 수 없습니다`); continue; }
      add(o, o.at[0], o.at[1]);
    }
    const R = S.random;
    if (R && R.troops && R.troops.length) {
      const open = [];
      const p = scene.player;
      for (let y = 0; y < scene.mapH; y++) for (let x = 0; x < scene.mapW; x++) {
        if (Math.abs(x - p.x) + Math.abs(y - p.y) < (R.minDist || 6)) continue;
        if (!scene.passable(x, y, null) || scene.portalAt(x, y) || scene.eventsAt(x, y).length) continue;
        if (scene.symbols.some(s => s.actor.x === x && s.actor.y === y)) continue;
        open.push([x, y]);
      }
      Phaser.Utils.Array.Shuffle(open);
      for (let i = 0; i < Math.min(R.count || 3, open.length); i++) {
        add({ troop: R.troops[i % R.troops.length], wander: R.wander, sight: R.sight, speed: R.speed }, open[i][0], open[i][1]);
      }
    }
  },

  clear(scene) {
    for (const s of scene.symbols || []) { s.actor.destroy(); if (s.mark) s.mark.destroy(); }
    scene.symbols = [];
  },

  at(scene, x, y) { return (scene.symbols || []).find(s => s.actor.x === x && s.actor.y === y); },

  stealthOn() { return !!(Game.state && Game.state.stealth); },

  // 적이 주인공을 볼 수 있는지 (앞쪽 부채꼴 + 거리)
  sees(scene, s) {
    const p = scene.player, a = s.actor, C = this.cfg();
    const dx = p.x - a.x, dy = p.y - a.y;
    const d = Math.hypot(dx, dy);
    const sight = s.sight * (this.stealthOn() ? (DATA.config.stealth.sightRate ?? 0.5) : 1);
    if (d > sight) return false;
    if (d === 0) return true;
    const [fx, fy] = DIRS[a.dir];
    return (dx * fx + dy * fy) / d >= (C.cone ?? 0.45);
  },

  // b 가 a 의 등 뒤에 있는지 (a 가 보는 방향의 반대쪽)
  behind(a, b) {
    const [fx, fy] = DIRS[a.dir];
    return (b.x - a.x) * fx + (b.y - a.y) * fy < 0;
  },

  popMark(scene, s, text, color) {
    if (s.mark) s.mark.destroy();
    const spr = s.actor.sprite;
    if (!spr) return;
    s.mark = makeText(scene, spr.x, spr.y - TILE - 4, text, { size: 24, color, origin: [0.5, 1] }).setDepth(999990);
    scene.tweens.add({ targets: s.mark, y: s.mark.y - 10, duration: 160, yoyo: true });
    scene.time.delayedCall(700, () => { if (s.mark) { s.mark.destroy(); s.mark = null; } });
  },

  // 매 프레임 (바쁘지 않을 때만 FieldScene.update 가 부름)
  update(scene, time) {
    const list = scene.symbols;
    if (!list || !list.length || scene.symBusy) return;
    const C = this.cfg();
    const check = (scene.symTick = (scene.symTick + 1) % ((C.checkEvery || 6) * (DATA.config.mobile ? 2 : 1))) === 0;
    for (const s of list) {
      const a = s.actor;
      if (a.moving || time < s.frozenUntil) continue;
      if (check) {
        const p = scene.player;
        const dist = Math.hypot(p.x - a.x, p.y - a.y);
        if (s.state !== 'chase' && this.sees(scene, s)) { s.state = 'chase'; this.popMark(scene, s, '!', '#ff5a7a'); }
        else if (s.state === 'chase' && dist > s.sight * (C.lose || 1.8)) { s.state = 'return'; this.popMark(scene, s, '?', '#bfe0ff'); }
      }
      if (s.state === 'chase') this.chaseStep(scene, s);
      else if (s.state === 'return') this.returnStep(scene, s);
      else if (--s.rest <= 0) { s.rest = Phaser.Math.Between(...(C.wanderRest || [40, 110])); this.wanderStep(scene, s); }
    }
  },

  canStep(scene, s, x, y) {
    if (!scene.passable(x, y, s.actor) || scene.portalAt(x, y)) return false;
    return !scene.symbols.some(o => o !== s && o.actor.x === x && o.actor.y === y);
  },

  wanderStep(scene, s) {
    const a = s.actor, C = this.cfg();
    const dirs = Phaser.Utils.Array.Shuffle(['up', 'down', 'left', 'right']);
    for (const d of dirs) {
      const [dx, dy] = DIRS[d];
      const nx = a.x + dx, ny = a.y + dy;
      if (Math.abs(nx - s.home[0]) + Math.abs(ny - s.home[1]) > s.wander) continue;
      if (!this.canStep(scene, s, nx, ny)) continue;
      a.moveStep(d, C.wanderFrames || 22);
      return;
    }
    a.face(dirs[0]);
  },

  chaseStep(scene, s) {
    const a = s.actor, p = scene.player, C = this.cfg();
    const dx = p.x - a.x, dy = p.y - a.y;
    const prim = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    const sec = Math.abs(dx) >= Math.abs(dy) ? (dy > 0 ? 'down' : dy < 0 ? 'up' : null) : (dx > 0 ? 'right' : dx < 0 ? 'left' : null);
    for (const d of [prim, sec]) {
      if (!d) continue;
      const [mx, my] = DIRS[d];
      const nx = a.x + mx, ny = a.y + my;
      if (nx === p.x && ny === p.y) { a.face(d); this.contact(scene, s, 'enemy'); return; }
      if (this.canStep(scene, s, nx, ny)) { a.moveStep(d, Math.max(4, Math.round((C.chaseFrames || 10) / s.speed))); return; }
    }
    a.face(prim);
  },

  returnStep(scene, s) {
    const a = s.actor, C = this.cfg();
    if (a.x === s.home[0] && a.y === s.home[1]) { s.state = 'wander'; return; }
    const path = scene.findPath(a, s.home[0], s.home[1], false);
    if (!path || !path.length) { s.state = 'wander'; s.home = [a.x, a.y]; return; }
    const [mx, my] = DIRS[path[0]];
    if (!this.canStep(scene, s, a.x + mx, a.y + my)) { a.face(path[0]); return; }
    a.moveStep(path[0], C.wanderFrames || 22);
  },

  // 닿았다 → 전투. by = 'player'(주인공이 부딪힘) | 'enemy'(적이 덮침)
  async contact(scene, s, by) {
    if (scene.symBusy) return;
    const p = scene.player, a = s.actor;
    let adv = null;
    if (by === 'player' && this.behind(a, p) && (s.state !== 'chase' || this.stealthOn())) adv = 'ally';
    if (by === 'enemy' && this.behind(p, a)) adv = 'enemy';
    scene.symBusy = true;
    scene.transferring = true;
    if (UI.msg) UI.msg.hide();
    scene.cameras.main.flash(250, 120, 60, 200);
    if (adv) UI.toast(adv === 'ally' ? DATA.texts.preemptive : DATA.texts.ambushed);
    await scene.wait(18);
    const result = await scene.runBattle(s.troop, { encounter: true, advantage: adv });
    Flags.set(DATA.config.battleResultVar, result);
    scene.transferring = false;
    scene.symBusy = false;
    if (result === 1) {                       // 이김 → 사라짐
      a.destroy(); if (s.mark) s.mark.destroy();
      scene.symbols = scene.symbols.filter(x => x !== s);
    } else if (result === 3) {                // 도주 → 잠깐 멈춤
      s.frozenUntil = scene.time.now + (this.cfg().frozenMs || 2000);
      s.state = 'return';
    } else if (result === 2 && !(DATA.troops[s.troop] && DATA.troops[s.troop].mode === 'lose')) {
      await scene.defeat();
    }
  },

  // 은신 걷기 켜고 끄기 (사츠키만)
  canStealth() { const c = DATA.config.stealth; return !!(c && Game.state && Game.state.oc === c.oc); },
  toggleStealth(scene) {
    if (!this.canStealth()) return;
    Game.state.stealth = !Game.state.stealth;
    this.applyStealth(scene);
    UI.toast(Game.state.stealth ? DATA.texts.stealthOn : DATA.texts.stealthOff);
  },
  applyStealth(scene) {
    const on = this.canStealth() && this.stealthOn();
    if (scene.player && scene.player.sprite) scene.player.sprite.setAlpha(on ? (DATA.config.stealth.alpha ?? 0.5) : 1);
  },
};
