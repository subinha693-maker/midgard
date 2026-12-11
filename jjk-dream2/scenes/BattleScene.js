// 턴제 전투 화면 (정면). 속도 게이지(ATB)가 먼저 찬 쪽이 행동 — 순서 표시 없음.
//  레케 혼자 (동료 칸은 party 배열로 구조만 있음)
//  적 행동은 data/enemies.js 의 battle.actions. prepare 가 있으면 한 턴 준비 → 다음 차례에 실행
//  troops 의 tutorial: [{ when, text }] / events: [{ when, text }] — when: start, turn:N, prepare, hpHalf, win
class BattleScene extends Phaser.Scene {
  constructor() { super('Battle'); }

  init(data) { this.args = data; }

  create() {
    const C = DATA.config, B = C.battle, troop = this.args.troop;
    this.troop = troop;
    this.opts = this.args.opts || {};
    this.over = false; this.acting = false;
    this.shown = new Set();   // 이미 보인 튜토리얼·이벤트
    this.rekeTurns = 0;
    this.drawBg(troop.bg || 'alley');

    // 레케
    const R = DATA.actors.reke;
    this.reke = { id: 'reke', name: R.name, hp: Math.max(1, Game.state.hp), max: R.hp, atk: R.atk, def: R.def, agi: R.agi, evade: R.evade || 0.05, buff: 0, gauge: B.startGauge * Math.random() + B.rekeHeadStart };
    this.party = [this.reke];

    // 적
    const list = (troop.enemies || []).map(x => typeof x === 'string' ? { enemy: x } : x);
    const n = list.length;
    this.foes = list.map((x, i) => {
      const def = DATA.enemies[x.enemy];
      if (!def || !def.battle) { Loader.warn(`전투 적 "${x.enemy}" 의 battle 값이 data/enemies.js 에 없습니다`); return null; }
      const b = def.battle;
      const f = { id: x.fieldId || x.enemy, kind: x.enemy, def, b, name: def.name, hp: b.hp, max: b.hp, atk: b.atk, def_: b.def, agi: b.agi,
        gauge: Math.random() * B.startGauge, prepared: null, reveal: 0, cycle: 0, alive: true, acts: 0 };
      f.next = this.chooseAction(f);
      const x0 = SCREEN_W / 2 + (i - (n - 1) / 2) * Math.min(200, 520 / Math.max(1, n));
      f.x = x0; f.y = b.y || 214;
      f.spr = this.makeFoeSprite(def, b, f.x, f.y);
      f.nameT = txt(this, f.x, f.y + 18, def.name, 13, '#f3dada', { stroke: '#000', strokeThickness: 3 }).setOrigin(0.5, 0);
      f.hpG = this.add.graphics();
      f.tell = txt(this, f.x, f.y - (f.spr.displayHeight || 100) - 10, '', 13, '#ffe27a', { stroke: '#000', strokeThickness: 3, backgroundColor: '#0008', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1).setVisible(false);
      return f;
    }).filter(Boolean);

    // 레케 상태창
    const g = this.add.graphics();
    drawWindow(g, 8, SCREEN_H - 96, 300, 88, 0.92);
    if (this.textures.exists('face_reke')) this.add.image(18, SCREEN_H - 88, 'face_reke', 0).setOrigin(0).setDisplaySize(72, 72);
    txt(this, 100, SCREEN_H - 88, this.reke.name, 15, '#ffd7d7');
    this.hpT = txt(this, 100, SCREEN_H - 66, '', 13, '#fff');
    this.barG = this.add.graphics();
    this.msgG = this.add.graphics();
    this.msgT = txt(this, 24, 18, '', 16, '#f4eeee', { wordWrap: { width: SCREEN_W - 48, useAdvancedWrap: true } });
    this.drawStatus();

    UI.showYuanki(true);
    UI.hideHud(true);
    this.events.on('shutdown', () => { UI.hideHud(false); if (Stage && Stage.ready) UI.showYuanki(true); });
    this.cameras.main.flash(300, 255, 40, 60);
    this.start();
  }

  // ───────── 그림 ─────────
  drawBg(kind) {
    const g = this.add.graphics();
    const top = kind === 'warehouse' ? [0x15120f, 0x2a231c] : [0x070914, 0x1a1626];
    for (let i = 0; i < 24; i++) { g.fillStyle(Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(top[0]), Phaser.Display.Color.ValueToColor(top[1]), 24, i).color, 1); g.fillRect(0, i * 14, SCREEN_W, 14); }
    if (kind === 'warehouse') {
      g.fillStyle(0x3a3128, 1).fillRect(0, 280, SCREEN_W, 200);
      for (let x = 0; x < SCREEN_W; x += 64) g.fillStyle(0x2a231c, 1).fillRect(x, 280, 2, 200);
      g.fillStyle(0x6b5a44, 1).fillRect(40, 220, 120, 60).fillRect(480, 230, 120, 50);
      g.lineStyle(2, 0xe8e4d8, 0.5).strokeEllipse(SCREEN_W / 2, 300, 300, 50);
      g.fillStyle(0xdde6f0, 0.5).fillRect(SCREEN_W / 2 - 60, 30, 120, 6);
    } else {
      for (let i = 0; i < 9; i++) { const w = 50 + (i * 37) % 60, h = 120 + (i * 53) % 110; g.fillStyle(0x0d0c16, 1).fillRect(i * 74 - 10, 280 - h, w, h); for (let k = 0; k < 6; k++) if ((i + k) % 3 === 0) g.fillStyle(0xd8b060, 0.4).fillRect(i * 74 + 4 + (k % 2) * 16, 290 - h + k * 18, 6, 8); }
      g.fillStyle(0x1b1b22, 1).fillRect(0, 280, SCREEN_W, 200);
      g.fillStyle(0xc8d0e0, 0.08);
      for (let i = 0; i < 40; i++) g.fillRect((i * 97) % SCREEN_W, 300 + (i * 31) % 160, 10, 2);
    }
    g.fillStyle(0x000000, 0.35).fillRect(0, 0, SCREEN_W, SCREEN_H);
  }
  makeFoeSprite(def, b, x, y) {
    if (b.img && this.textures.exists(b.img)) {
      const im = this.add.image(x, y, b.img).setOrigin(0.5, 1);
      const sc = b.scale || Math.min(1.2, 190 / im.height, 220 / im.width);
      return im.setScale(sc);
    }
    if (def.sprite) {
      const I = spriteInfo(def.sprite);
      if (I && I.tex && this.textures.exists(I.tex)) {
        const row0 = Math.floor(I.i / 4) * 4, col0 = (I.i % 4) * 3;
        return this.add.sprite(x, y, I.tex, row0 * I.cols + col0 + 1).setOrigin(0.5, 1).setScale(b.scale || 4);
      }
    }
    return this.add.rectangle(x, y, 90, 120, 0x553344).setOrigin(0.5, 1);
  }
  drawStatus() {
    const r = this.reke, g = this.barG, B = DATA.config.battle;
    g.clear();
    g.fillStyle(0x000000, 1).fillRect(100, SCREEN_H - 46, 196, 10);
    g.fillStyle(r.hp / r.max > 0.3 ? 0x3ad07a : 0xe04040, 1).fillRect(101, SCREEN_H - 45, 194 * r.hp / r.max, 8);
    g.fillStyle(0x000000, 1).fillRect(100, SCREEN_H - 30, 196, 6);
    g.fillStyle(r.gauge >= 100 ? 0xffd24a : 0x6ab0ff, 1).fillRect(101, SCREEN_H - 29, 194 * Math.min(1, r.gauge / 100), 4);
    this.hpT.setText(`HP ${r.hp} / ${r.max}${r.buff ? '   [흘려치기 자세]' : ''}`);
    for (const f of this.foes) {
      f.hpG.clear();
      if (!f.alive) continue;
      f.hpG.fillStyle(0x000000, 0.8).fillRect(f.x - 40, f.y + 38, 80, 6);
      f.hpG.fillStyle(0xe0384a, 1).fillRect(f.x - 39, f.y + 39, 78 * f.hp / f.max, 4);
      if (f.reveal > 0) {
        const a = f.prepared || f.next;
        f.tell.setText(`다음: ${a ? a.name : '?'}`).setVisible(true);
      } else f.tell.setVisible(false);
    }
  }
  say(s) {
    this.msgG.clear();
    if (!s) { this.msgT.setText(''); return; }
    this.msgT.setText(s);
    drawWindow(this.msgG, 8, 8, SCREEN_W - 16, this.msgT.height + 22, 0.86);
  }
  async line(s, frames = 55) { this.say(s); await UI.waitOkOr(frames); }
  popNum(x, y, v, color = '#ffffff') {
    const t = this.add.text(x, y, String(v), { fontFamily: FONT, fontSize: '24px', color, stroke: '#000', strokeThickness: 5, resolution: 2, fontStyle: 'bold' }).setOrigin(0.5).setDepth(50);
    this.tweens.add({ targets: t, y: y - 34, alpha: 0, duration: 800, delay: 250, onComplete: () => t.destroy() });
  }

  // ───────── 진행 ─────────
  async start() {
    this.acting = true;
    if (!this.foes.length) { this.over = true; this.finish(1); return; }
    const names = this.foes.map(f => f.name).join(', ');
    await this.line(this.troop.intro || `${names} 이(가) 나타났다!`, 70);
    await this.trigger('start');
    this.say('');
    this.acting = false;
  }

  // 튜토리얼·이벤트 문구 (한 번씩)
  async trigger(when) {
    const T = this.troop;
    for (const [i, t] of (T.tutorial || []).entries()) {
      if (t.when !== when || this.shown.has('t' + i)) continue;
      this.shown.add('t' + i);
      for (const l of [].concat(t.text)) await UI.tutorial(l);
    }
    for (const [i, ev] of (T.events || []).entries()) {
      if (ev.when !== when || this.shown.has('e' + i)) continue;
      this.shown.add('e' + i);
      for (const l of [].concat(ev.text)) {
        if (typeof l === 'object' && l.say) await UI.say(l.say, l.text, l);
        else if (typeof l === 'object' && l.think) await UI.say(null, l.think, { think: true });
        else await UI.say(null, l);
      }
      if (ev.sfx) Audio.sfx(ev.sfx);
    }
  }

  update(time, delta) {
    if (this.over || this.acting || UI.busy()) return;
    const dt = Math.min(delta, 50) / 1000, B = DATA.config.battle;
    const all = [this.reke].concat(this.foes.filter(f => f.alive));
    for (const u of all) u.gauge += u.agi * B.atbRate * dt;
    this.drawStatus();
    const ready = all.filter(u => u.gauge >= 100).sort((a, b) => b.gauge - a.gauge)[0];
    if (!ready) return;
    ready.gauge = 0;
    this.acting = true;
    (ready === this.reke ? this.rekeTurn() : this.foeTurn(ready)).then(() => { this.drawStatus(); this.checkEnd(); this.acting = false; })
      .catch(e => { console.error(e); Loader.report('전투 오류: ' + e.message); this.acting = false; });
  }

  // 레케의 차례
  async rekeTurn() {
    this.rekeTurns++;
    this.reke.buff = 0;
    Cooldown.battleTurn();
    for (const f of this.foes) if (f.reveal > 0) f.reveal--;
    this.drawStatus();
    await this.trigger('turn:' + this.rekeTurns);
    for (;;) {
      this.say('레케의 차례');
      const S = DATA.skills;
      const yReady = Cooldown.ready() && !this.troop.noYuanki;
      const ylabel = this.troop.noYuanki ? '쓸 수 없음' : (Cooldown.ready() ? '준비됨' : `남은 ${Cooldown.turnsLeft()}턴`);
      const cmds = [
        { id: 'renge', text: S.renge.name, note: S.renge.desc },
        { id: 'nagashi', text: S.nagashi.name, note: S.nagashi.desc },
        { id: 'kanpa', text: S.kanpa.name, note: S.kanpa.desc },
        { id: 'yuanki', text: S.yuanki.name, right: ylabel, off: !yReady, note: S.yuanki.desc },
        { id: 'item', text: '도구', right: `회복약 ×${Game.itemCount('potion')}`, off: Game.itemCount('potion') <= 0, note: DATA.items.potion.desc },
      ];
      const i = await UI.menu(cmds, { x: SCREEN_W - 300, y: 196, w: 290, rowH: 34, noteY: 8 });
      const c = cmds[i].id;
      if (c === 'item') { await this.usePotion(); return; }
      let target = null;
      if (c !== 'kanpa' || this.foes.filter(f => f.alive).length > 1) {
        target = await this.pickTarget(c === 'kanpa');
        if (target === undefined) continue;
      }
      if (!target) target = this.foes.find(f => f.alive);
      await this.useSkill(c, target);
      return;
    }
  }
  async pickTarget() {
    const alive = this.foes.filter(f => f.alive);
    if (alive.length === 1) return alive[0];
    const i = await UI.menu(alive.map(f => `${f.name}  (HP ${f.hp})`), { cancel: true, title: '누구에게?', x: SCREEN_W - 290, y: 120, w: 280 });
    return i < 0 ? undefined : alive[i];
  }

  async useSkill(id, t) {
    const S = DATA.skills[id], r = this.reke;
    if (id === 'renge' || id === 'nagashi') {
      await this.line(`레케의 ${S.name}!`, 24);
      for (let h = 0; h < (S.hits || 1); h++) {
        if (!t.alive) break;
        await this.hitFoe(t, Battle.damage(r.atk, S.power, t.def_));
        await UI.wait(10);
      }
      if (id === 'nagashi') { r.buff = S.evade; await this.line('레케가 몸을 낮춰 다음 공격을 흘릴 자세를 취한다.', 50); }
    } else if (id === 'kanpa') {
      const list = t ? [t] : this.foes.filter(f => f.alive);
      for (const f of list) f.reveal = S.reveal;
      Audio.sfx('suspect');
      this.drawStatus();
      await this.line(`레케가 ${list.map(f => f.name).join(', ')} 의 움직임을 읽는다. 다음 행동: 「${(list[0].prepared || list[0].next || {}).name || '?'}」`, 80);
      await this.trigger('kanpa');
    } else if (id === 'yuanki') {
      await this.battleYuanki(t);
    }
  }

  async battleYuanki(t) {
    const C = DATA.config;
    Audio.sfx('hiss');
    FX.mono(true);
    await UI.wait(Math.round(C.yuankiMonoSec * 60));
    await UI.cutin('yuanki', { time: C.yuankiCutinSec });
    FX.mono(false);
    Audio.sfx('slash');
    this.cameras.main.flash(150, 255, 30, 50);
    Cooldown.start();
    const dmg = t.def.boss ? Math.round(t.max * C.yuankiBossRate) : t.hp;
    await this.hitFoe(t, dmg, true);
    if (!t.alive && t.def.target && Game.run) Game.run.killed[t.id] = '유암귀';
  }

  async hitFoe(f, dmg, sure) {
    Audio.sfx('hit');
    f.hp = Math.max(0, f.hp - dmg);
    this.popNum(f.x, f.y - 60, dmg);
    this.tweens.add({ targets: f.spr, x: f.x + 8, duration: 40, yoyo: true, repeat: 2 });
    this.drawStatus();
    if (f.hp <= f.max / 2 && !f.halfDone) { f.halfDone = true; this.halfPending = true; }
    if (f.hp <= 0) {
      if (this.troop.noKill && this.troop.noKill.includes(f.kind)) { f.hp = 1; return; }
      f.alive = false;
      Audio.sfx('thud');
      this.tweens.add({ targets: [f.spr, f.nameT, f.tell], alpha: 0, duration: 500 });
      f.tell.setVisible(false);
      await this.line(`${f.name} 을(를) 쓰러뜨렸다.`, 40);
    }
    if (this.halfPending) { this.halfPending = false; await this.trigger('hpHalf'); }
  }

  async usePotion() {
    const it = DATA.items.potion, r = this.reke;
    Game.useItem('potion');
    const v = Math.min(it.heal, r.max - r.hp);
    r.hp += v;
    Audio.sfx('heal');
    this.popNum(150, SCREEN_H - 110, '+' + v, '#7aff9a');
    this.drawStatus();
    await this.line(`${it.name}을(를) 썼다. HP ${v} 회복.`, 45);
  }

  // 적 행동 고르기: battle.pattern 이 있으면 순서대로, 없으면 w(가중치)로
  chooseAction(f) {
    const acts = f.b.actions || [];
    if (!acts.length) return null;
    if (f.b.pattern) {
      const id = f.b.pattern[f.cycle++ % f.b.pattern.length];
      return acts.find(a => a.id === id) || acts[0];
    }
    const sum = acts.reduce((s, a) => s + (a.w || 1), 0);
    let k = Math.random() * sum;
    for (const a of acts) { k -= a.w || 1; if (k <= 0) return a; }
    return acts[0];
  }

  async foeTurn(f) {
    const fill = s => String(s).replace(/\{name\}/g, f.name);
    f.acts++;
    let a = f.prepared;
    if (!a) {
      a = f.next;
      f.next = null;
      if (a && a.prepare) {
        // 준비 동작: 이번 차례엔 준비만
        f.prepared = a;
        f.next = this.chooseAction(f);
        this.tweens.add({ targets: f.spr, scaleX: f.spr.scaleX * 1.12, scaleY: f.spr.scaleY * 1.12, duration: 300, yoyo: true });
        Audio.sfx('squelch');
        await this.line(fill(a.prepare), 70);
        await this.trigger('prepare');
        return;
      }
    } else f.prepared = null;
    if (!f.next) f.next = this.chooseAction(f);
    if (!a) { await this.line(`${f.name}은(는) 가만히 있다.`, 30); return; }
    if (a.escape) {
      f.alive = false;
      Audio.sfx('whistle');
      this.tweens.add({ targets: [f.spr, f.nameT], x: SCREEN_W + 200, alpha: 0, duration: 500 });
      f.tell.setVisible(false);
      if (f.def.target && Game.run) Game.run.targetFled = true;
      await this.line(fill(a.text || '{name}이(가) 달아났다!'), 70);
      return;
    }
    await this.line(fill(a.text || `${f.name}의 ${a.name}!`), 34);
    const r = this.reke;
    this.tweens.add({ targets: f.spr, y: f.y + 14, duration: 90, yoyo: true });
    const ev = r.evade + r.buff;
    if (!a.sure && Math.random() < ev) {
      Audio.sfx('cancel');
      this.popNum(160, SCREEN_H - 120, '회피', '#9fd8ff');
      await this.line(r.buff ? '레케가 공격을 흘려 넘겼다!' : '레케가 몸을 비틀어 피했다.', 45);
      r.buff = 0;
      return;
    }
    const dmg = Battle.damage(f.atk, a.power || 1, r.def);
    r.hp = Math.max(this.troop.noLose ? 1 : 0, r.hp - dmg);
    Audio.sfx('hit');
    this.cameras.main.shake(160, 0.008);
    this.cameras.main.flash(90, 160, 0, 20);
    this.popNum(160, SCREEN_H - 120, dmg, '#ff9a9a');
    this.drawStatus();
    await UI.wait(30);
  }

  async checkEnd() {
    if (this.over) return;
    const r = this.reke;
    if (r.hp <= 0) { this.over = true; await this.line('레케가 쓰러졌다…', 80); this.finish(2); return; }
    if (this.foes.every(f => !f.alive)) {
      this.over = true;
      await this.trigger('win');
      const fled = this.foes.some(f => f.def.target && Game.run && Game.run.targetFled);
      await this.line(fled ? '전투가 끝났다. …표적은 이미 없다.' : '전투에서 이겼다.', 60);
      this.finish(1);
    }
  }
  finish(res) {
    Game.state.hp = Math.max(1, this.reke.hp);
    this.say('');
    this.args.done(res);
  }
}
