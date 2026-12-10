// 전투 화면 (행동게이지). 프론트뷰/사이드뷰는 data/config/battle_config.js 의 view.
// 계산은 systems/BattleCore.js 의 Battle 이 하고, 이 장면은 그 기록(log)을 보여 주고 명령을 받는다.
// 화면 배치: 가운데 적 일러스트(사이드뷰면 왼쪽 적 · 오른쪽 아군 도트) · 아래 왼쪽 명령 창 · 아래 오른쪽 파티 상태
class BattleScene extends Phaser.Scene {
  constructor() { super('Battle'); }

  init(data) { this.data_ = data; }

  // 이 전투에 필요한 그림만 불러온다 (적 일러스트 + 양쪽 스킬 이펙트). 한 번 부른 것은 캐시에 남음
  preload() {
    const { troop } = this.data_;
    const tr = typeof troop === 'string' ? DATA.troops[troop] : { enemies: troop };
    const enemies = ((tr && tr.enemies) || []).filter(id => DATA.enemies[id]);
    const skills = new Set(['attack']);
    for (const id of enemies) for (const p of DATA.enemies[id].skills || []) skills.add(p.id);
    for (const m of Game.state.party) for (const sid of Party.skills(m) || []) skills.add(sid);
    for (const g of (tr && tr.grantSkills) || []) skills.add(g.id);   // 이 전투에서만 생기는 스킬
    // 그림 파일이 아직 없는 적(battler 이름만 정해 둔 경우)은 조용히 다음 그림으로
    this.load.on('loaderror', () => {});
    const fx = new Set();
    for (const sid of skills) { const s = DATA.skills[sid]; const a = s && s.anim && DATA.animations[s.anim]; if (a) fx.add(a.file); }
    for (const a of Object.values(DATA.animations)) if (a.always) fx.add(a.file);
    const f = DATA.effectFrame || 192;
    fx.forEach(file => { if (!this.textures.exists('fx_' + file)) this.load.spritesheet('fx_' + file, `assets/effects/${file}.png`, { frameWidth: f, frameHeight: f }); });
    for (const id of enemies) {
      const e = DATA.enemies[id];
      if (e.face && !this.textures.exists('face_' + e.face)) this.load.image('face_' + e.face, `assets/faces/${e.face}.png`);
      if (e.battler && !this.textures.exists('battler_' + id)) this.load.image('battler_' + id, `assets/enemies/battlers/${e.battler}.png`);
    }
  }

  create() {
    const { troop, opt } = this.data_;
    this.cfg = DATA.battleConfig;
    this.side = this.cfg.view !== 'front';
    this.battle = new Battle(troop, opt || {});
    this.objs = {};          // battler → { img, bars… }
    this.drawBackground();
    this.placeEnemies();
    this.placeAllies();
    this.makeStatus();
    this.weatherG = this.add.graphics().setDepth(500);
    if (this.battle.clock) this.drawClock(0, this.battle.troop.clock.end || 6);
    this.domainTint = this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x000000, 1).setOrigin(0).setDepth(5).setAlpha(0);
    this.cameras.main.flash(300, 255, 255, 255);
    this.refreshAll();
    this.loop().catch(e => { console.error(e); Loader.warn('전투 오류: ' + e.message); this.data_.done(2); });
  }

  // ═════════ 그리기 ═════════
  drawBackground() {
    const bg = this.battle.troop.bg || ['#1e0e22', '#3a1830'];
    const c0 = Phaser.Display.Color.HexStringToColor(bg[0]), c1 = Phaser.Display.Color.HexStringToColor(bg[1]);
    const g = this.add.graphics().setDepth(0);
    for (let y = 0; y < SCREEN_H; y += 4) {
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(c0, c1, SCREEN_H, y);
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1); g.fillRect(0, y, SCREEN_W, 4);
    }
    // 바닥
    g.fillStyle(0x000000, 0.25); g.fillRect(0, 300, SCREEN_W, 140);
    g.lineStyle(1, 0xffffff, 0.06);
    for (let i = 0; i < 9; i++) g.lineBetween(0, 300 + i * 17, SCREEN_W, 300 + i * 17);
    for (let i = -6; i < 16; i++) g.lineBetween(SCREEN_W / 2 + i * 40, 300, SCREEN_W / 2 + i * 90, 440);
  }

  enemySlots(n) {
    if (!this.side) {
      const gap = Math.min(250, 690 / Math.max(1, n));
      return Array.from({ length: n }, (_, i) => [SCREEN_W / 2 + (i - (n - 1) / 2) * gap, 395]);
    }
    const sets = {
      1: [[230, 405]], 2: [[150, 365], [320, 405]], 3: [[120, 325], [305, 350], [205, 405]],
      4: [[110, 320], [290, 320], [160, 405], [350, 405]],
    };
    return sets[n] || Array.from({ length: n }, (_, i) => [80 + (i % 3) * 130, 350 + Math.floor(i / 3) * 70]);
  }

  placeEnemies() {
    const list = this.battle.enemies, slots = this.enemySlots(list.length);
    list.forEach((b, i) => {
      const [x, y] = slots[i];
      const o = this.objs[b.index + 'e'] = {};
      // 그림 고르는 순서: 전투 일러스트(battler) → 맵 도트(sprite) → 초상화(face) → 빈 상자
      //  (battler 이름만 정해 두고 그림이 아직 없으면 다음 것으로 — 그림 파일을 넣으면 바로 바뀜)
      const spr = b.def.sprite && spriteInfo(b.def.sprite);
      if (this.textures.exists('battler_' + b.id)) {
        o.img = this.add.image(x, y, 'battler_' + b.id).setOrigin(0.5, 1);
        const maxH = this.side ? (list.length > 2 ? 190 : 250) : (list.length > 2 ? 260 : 320);
        const maxW = this.side ? (list.length > 2 ? 170 : 240) : Math.min(380, 640 / list.length);
        const fit = Math.min(maxW / o.img.width, maxH / o.img.height);
        o.img.setScale(Math.min(b.def.scale || 1, fit));
      } else if (spr && this.textures.exists(spr.tex)) {
        // 일러스트가 없는 적은 맵 도트를 크게 (마히토 등)
        o.img = this.add.image(x, y, spr.tex, spriteFrame(spr, 'down', 1)).setOrigin(0.5, 1);
        o.img.setScale((b.def.spriteScale || b.def.scale || 6) * 32 / spr.frame);
      } else if (b.def.face && this.textures.exists('face_' + b.def.face)) {
        // 사람 상대(임시): 초상화를 전투 그림으로
        o.img = this.add.image(x, y, 'face_' + b.def.face).setOrigin(0.5, 1);
        const maxH = list.length > 2 ? 240 : 300, maxW = Math.min(340, 640 / list.length);
        o.img.setScale(Math.min(maxW / o.img.width, maxH / o.img.height) * (b.def.scale || 1));
      } else {
        o.img = this.add.rectangle(x, y, 80, 100, 0x553355).setOrigin(0.5, 1);
      }
      if (b.def.tint && o.img.setTint) o.img.setTint(hexColor(b.def.tint));
      o.img.setDepth(10 + y / 10);
      o.home = [o.img.x, o.img.y];
      o.label = makeText(this, x, y + 2, b.name, { size: 14, color: '#ffd2e6', origin: [0.5, 0] }).setDepth(60);
      o.hpBar = this.add.graphics().setDepth(60);
      o.bx = x - 45; o.by = y + 22;
    });
  }

  placeAllies() {
    const slots = [[650, 300], [715, 355], [660, 410], [730, 250]];
    this.battle.allies.forEach((b, i) => {
      const o = this.objs[b.index + 'a'] = {};
      const info = spriteInfo(b.def.sprite);
      o.info = info;
      const [x, y] = slots[i] || [700, 300 + i * 50];
      if (info && this.textures.exists(info.tex)) {
        o.img = this.add.sprite(x, y, info.tex, spriteFrame(info, 'left', 1)).setOrigin(0.5, 1).setScale(Math.max(1.6, 80 / info.frame));
      } else o.img = this.add.rectangle(x, y, 40, 60, 0x335577).setOrigin(0.5, 1);
      o.img.setDepth(10 + y / 10);
      o.home = [x, y];
      if (!this.side) o.img.setVisible(false);
      o.step = 0;
    });
    // 제자리 걷기
    this.time.addEvent({ delay: 260, loop: true, callback: () => {
      for (const b of this.battle.allies) {
        const o = this.obj(b);
        if (!o.info || !b.alive || !o.img.setFrame) continue;
        o.step = (o.step + 1) % 4;
        o.img.setFrame(spriteFrame(o.info, 'left', [0, 1, 2, 1][o.step]));
      }
    } });
  }

  obj(b) { return this.objs[b.index + (b.isAlly ? 'a' : 'e')]; }

  // 화면에서 그 캐릭터의 가운데 (이펙트·숫자 띄울 곳)
  center(b) {
    const o = this.obj(b);
    if (b.isAlly && !this.side) return { x: 380, y: this.rowY(b.index) + 10 };
    const h = o.img.displayHeight || 60;
    return { x: o.img.x, y: o.img.y - h / 2 };
  }

  makeStatus() {
    this.statusWin = new Win(this, 232, 440, SCREEN_W - 240, 176, { depth: 200 });
    this.statusG = this.add.graphics().setDepth(201);
    this.statusRows = this.battle.allies.map((b, i) => {
      const y = this.rowY(i);
      const t = (x, str, opt = {}) => makeText(this, x, y, str, Object.assign({ size: 15 }, opt)).setDepth(202);
      return {
        cursor: t(240, '', { color: '#ffd27a' }),
        name: t(256, b.name.split(' ').pop(), { size: 16 }),
        hp: t(456, '', { origin: [1, 0] }),
        mp: t(566, '', { origin: [1, 0] }),
        focus: t(650, '', { origin: [1, 0] }),
        states: t(730, '', { size: 13 }),
      };
    });
    const heads = [[378, '체력'], [521, '주력'], [618, '집중'], [692, '게이지']];
    for (const [x, s] of heads) makeText(this, x, 446, s, { size: 12, color: '#bfa8c8', origin: [0.5, 0] }).setDepth(202);
    // 대기 멤버 (교대할 수 있는 사람)
    this.benchText = makeText(this, 244, 446, '', { size: 12, color: '#9fd8ff' }).setDepth(202);
    this.refreshBench();
  }

  refreshBench() {
    const B = this.battle;
    if (!this.benchText) return;
    this.benchText.setText(B.bench.length ? `대기 · ${B.bench.map(m => Party.name(m.id).split(' ').pop()).join(', ')}` : '');
  }

  // 출전 4명이면 줄 간격을 좁힌다
  rowY(i) { return this.battle.allies.length > 3 ? 466 + i * 37 : 470 + i * 48; }

  bar(g, x, y, w, h, v, color, back = 0x2a1a2e) {
    g.fillStyle(back, 1); g.fillRect(x, y, w, h);
    g.fillStyle(color, 1); g.fillRect(x, y, Math.max(0, Math.min(1, v)) * w, h);
  }

  refreshAll(hpView) {
    const g = this.statusG;
    g.clear();
    const hpOf = b => (hpView && hpView.has(b) ? hpView.get(b) : b.hp);
    this.battle.allies.forEach((b, i) => {
      const r = this.statusRows[i], y = this.rowY(i);
      const hp = hpOf(b);
      r.hp.setText(`${hp}/${b.mhp}`).setColor(hp <= 0 ? '#ff6a6a' : hp < b.mhp / 4 ? '#ffd27a' : '#ffffff');
      r.mp.setText(`${b.mp}`);
      r.focus.setText(`${b.focus}`);
      r.name.setColor(b.alive ? '#ffffff' : '#7d6f80');
      this.bar(g, 300, y + 22, 156, 5, hp / b.mhp, 0x6be38a);
      this.bar(g, 476, y + 22, 90, 5, b.mmp ? b.mp / b.mmp : 0, 0x6ab0ff);
      this.bar(g, 586, y + 22, 64, 5, b.focus / this.cfg.focus.max, 0xffd27a);
      this.bar(g, 662, y + 8, 60, 12, b.gauge / this.cfg.gauge.max, 0xd65a8c);
      r.states.setText(b.states.map(s => (DATA.states[s.id] || {}).icon || '?').join(''));
    });
    for (const b of this.battle.enemies) {
      const o = this.obj(b);
      o.hpBar.clear();
      if (!b.alive) continue;
      this.bar(o.hpBar, o.bx, o.by, 90, 5, hpOf(b) / b.mhp, 0xff6a6a, 0x220c12);
      this.bar(o.hpBar, o.bx, o.by + 7, 90, 3, b.gauge / this.cfg.gauge.max, 0xd65a8c, 0x220c12);
      const tags = b.states.map(s => (DATA.states[s.id] || {}).icon || '').join('');
      o.label.setText(b.name + (tags ? ` [${tags}]` : ''));
    }
  }

  // ═════════ 전투 진행 ═════════
  async loop() {
    const B = this.battle;
    await this.wait(20);
    while (true) {
      const actor = B.advance();
      if (!actor) break;
      this.refreshAll();
      this.markActive(actor);
      const st = B.beginTurn(actor);
      await this.play(B.takeLog());
      if (B.checkEnd()) break;
      if (!st.skip && actor.alive) {
        let action = null;
        if (st.confused) action = B.confusedAction(actor);
        else if (actor.isAlly && this.commanded(actor)) { await this.showTip(); action = await this.chooseCommand(actor); }
        else if (actor.isAlly) action = B.allyAction(actor);
        else action = B.enemyAction(actor);
        // 동료 자동 행동은 연출을 빠르게
        this.fast = actor.isAlly && !this.commanded(actor);
        B.execute(actor, action);
        await this.play(B.takeLog());
        this.fast = false;
      }
      B.endTurn(actor);
      await this.play(B.takeLog());
      this.markActive(null);
      this.refreshAll();
      if (B.checkEnd()) break;
      await this.wait(this.cfg.pace.afterAction);
    }
    this.markActive(null);
    await this.end(B.checkEnd() || 2);
  }

  // 튜토리얼 안내: 무리의 tips 를 아군 차례마다 하나씩 (data/troops.js)
  async showTip() {
    const tips = this.battle.troop.tips;
    if (!tips) return;
    this.tipIndex = (this.tipIndex || 0) + 1;
    const t = tips[this.tipIndex - 1];
    if (!t) return;
    const msg = typeof t === 'string' ? { text: t } : { name: t.say || '', text: t.text };
    const sp = DATA.speakers[msg.name];
    if (sp && sp.portrait && UI.scene.textures.exists('face_' + sp.portrait)) msg.portrait = 'face_' + sp.portrait;
    await UI.say({ name: msg.name, text: fillText(msg.text), portrait: msg.portrait });
    UI.msg.hide();
  }

  // 명령을 직접 고르는 아군인지 (battleConfig.allyAuto 가 켜져 있으면 파티 1번만)
  commanded(b) { return this.cfg.allyAuto === false || b.index === 0; }

  // 지금 행동하는 쪽만 표시 (아군: 상태창 ▶ / 적: 머리 위 ▼)
  markActive(b) {
    if (this.activeMark) { this.activeMark.destroy(); this.activeMark = null; }
    if (b && !b.isAlly) {
      const o = this.obj(b), c = this.center(b);
      const top = c.y - (o.img.displayHeight || 60) / 2 - 12;
      this.activeMark = makeText(this, c.x, top, '▼', { size: 20, color: '#ff8aa8', origin: [0.5, 1] }).setDepth(560);
      this.tweens.add({ targets: this.activeMark, y: top - 6, duration: 260, yoyo: true, repeat: -1 });
    }
    for (const a of this.battle.allies) {
      const o = this.obj(a), r = this.statusRows[a.index];
      const on = a === b;
      r.cursor.setText(on ? '▶' : '');
      if (this.side && a.alive) this.tweens.add({ targets: o.img, x: o.home[0] - (on ? 24 : 0), duration: 120 });
    }
  }

  // ═════════ 명령 고르기 (고르는 동안 시간은 멈춰 있음) ═════════
  async chooseCommand(b) {
    const B = this.battle;
    while (true) {
      const ids = b.skillIds().filter(id => DATA.skills[id] && DATA.skills[id].type !== '패시브');
      const byType = t => ids.filter(id => DATA.skills[id].type === t);
      const phys = byType('체술'), tech = byType('술식'), special = ids.filter(id => ['흑섬', '영역'].includes(DATA.skills[id].type));
      const specialOk = special.some(id => B.usable(b, id).ok);
      const usableItems = Inv.list((id, it) => !Inv.isEquip(id) && (it.use === 'battle' || it.use === 'both'));
      const cmds = [
        { key: 'phys', label: '체술', enabled: phys.length > 0 },
        { key: 'tech', label: '술식', enabled: tech.length > 0 },
      ];
      if (special.length) cmds.push({ key: 'special', label: '흑섬 · 영역', enabled: specialOk, color: specialOk ? '#ffd27a' : undefined });
      cmds.push({ key: 'guard', label: '방어' }, { key: 'item', label: '도구', enabled: usableItems.length > 0 });
      if (B.canSwap() && b === B.allies[0]) cmds.push({ key: 'swap', label: '교대', color: '#9fd8ff' });
      cmds.push({ key: 'escape', label: '도주', enabled: B.troop.canEscape !== false });
      const rowH = cmds.length > 6 ? 21 : 25;
      const w = UI.openList({ x: 8, y: 440, w: 216, h: 176, rowH, size: cmds.length > 6 ? 16 : 17, items: cmds, cancel: false, alpha: 1 });
      const i = await w.choose();
      w.close();
      const c = cmds[i];
      if (!c) continue;
      let act = null;
      if (c.key === 'phys') act = await this.pickSkill(b, phys, '체술');
      else if (c.key === 'tech') act = await this.pickSkill(b, tech, '술식');
      else if (c.key === 'special') act = await this.pickSkill(b, special, '흑섬 · 영역');
      else if (c.key === 'guard') act = { kind: 'guard' };
      else if (c.key === 'escape') act = { kind: 'escape' };
      else if (c.key === 'item') act = await this.pickItem(b, usableItems);
      else if (c.key === 'swap') {
        if (await this.pickSwap()) {
          await this.play(B.takeLog());
          if (!(this.cfg.bench || {}).swapFree) return { kind: 'swapped' };   // 교대에 차례를 쓰는 설정
        }
        continue;
      }
      if (act) return act;
    }
  }

  // 교대: 내보낼 사람 → 들어올 사람
  async pickSwap() {
    const B = this.battle;
    const outs = B.allies.slice(1);
    const i = await UI.list({ x: 232, y: 440, w: SCREEN_W - 240, h: 176, rowH: 28, size: 17, title: '교대 — 누구를 뺄까',
      items: outs.map(a => ({ label: a.name, right: a.alive ? `체력 ${a.hp}/${a.mhp}` : '쓰러짐' })), alpha: 1 });
    if (i < 0) return false;
    const j = await UI.list({ x: 232, y: 440, w: SCREEN_W - 240, h: 176, rowH: 28, size: 17, title: '교대 — 누구를 넣을까',
      items: B.bench.map(m => { const st = Party.stats(m); return { label: Party.name(m.id), right: `체력 ${m.hp}/${st.hp}` }; }), alpha: 1 });
    if (j < 0) return false;
    return !!B.swap(outs[i], B.bench[j]);
  }

  skillCost(s) {
    const c = s.cost || {}, p = [];
    if (c.mp === 'all') p.push('주력 전부'); else if (c.mp) p.push(`주력 ${c.mp}`);
    if (c.focus) p.push(`집중 ${c.focus}`);
    if (c.hpPct) p.push(`체력 ${c.hpPct}%`);
    return p.join(' ');
  }

  async pickSkill(b, ids, title) {
    const B = this.battle;
    const items = ids.map(id => {
      const s = DATA.skills[id], u = B.usable(b, id);
      const tname = { enemy: '적 하나', enemies: '적 전체', self: '자신', ally: '아군 하나', allies: '아군 전체' }[s.target || 'enemy'];
      return { label: s.name, right: u.ok ? this.skillCost(s) : u.why, enabled: u.ok || !!u.sealed, color: u.sealed ? '#7d6f80' : undefined,
               desc: `[${s.type} · ${tname}${s.cooldown ? ` · 재사용 대기 ${s.cooldown}턴` : ''}] ${s.desc || ''}` };
    });
    while (true) {
      const i = await UI.list({ x: 232, y: 440, w: SCREEN_W - 240, h: 176, rowH: 28, size: 17, items, title,
        helpBox: { x: 232, y: 372, w: SCREEN_W - 240, h: 64 }, alpha: 1 });
      if (i < 0) return null;
      const sid = ids[i];
      // 봉인된 스킬: 고르면 한 줄만 (data/skills.js 의 sealed)
      if (DATA.skills[sid].sealed) {
        const sp = DATA.speakers[Party.name(b.id).split(' ').pop()] || {};
        const msg = { name: Party.name(b.id).split(' ').pop(), text: fillText(DATA.skills[sid].sealed) };
        if (sp.portrait && UI.scene.textures.exists('face_' + sp.portrait)) msg.portrait = 'face_' + sp.portrait;
        await UI.say(msg); UI.msg.hide();
        continue;
      }
      const targets = await this.pickTarget(b, DATA.skills[sid]);
      if (targets) return { kind: 'skill', skill: sid, targets };
    }
  }

  async pickItem(b, ids) {
    const items = ids.map(id => ({ label: Inv.name(id), right: `×${Inv.count(id)}`, desc: Inv.info(id).desc || '' }));
    while (true) {
      const i = await UI.list({ x: 232, y: 440, w: SCREEN_W - 240, h: 176, rowH: 28, size: 17, items, title: '도구',
        helpBox: { x: 232, y: 372, w: SCREEN_W - 240, h: 64 }, alpha: 1 });
      if (i < 0) return null;
      const it = Inv.info(ids[i]);
      if (it.escape) return { kind: 'item', item: ids[i] };
      const t = await this.pickTarget(b, { target: 'ally' });
      if (t) return { kind: 'item', item: ids[i], target: t[0] };
    }
  }

  // 대상 고르기 → 배열 (취소 null)
  pickTarget(b, s) {
    const B = this.battle;
    const t = s.target || 'enemy';
    if (t === 'self') return Promise.resolve([b]);
    const list = B.targetable(b, s);
    if (!list.length) { UI.toast('노릴 수 있는 대상이 없다'); return Promise.resolve(null); }
    const all = t === 'enemies' || t === 'allies';
    let idx = 0;
    const marks = [];
    const label = makeText(UI.scene, SCREEN_W / 2, 74, '', { size: 18, color: '#ffd27a', origin: [0.5, 0] }).setDepth(600);
    const draw = () => {
      marks.forEach(m => m.destroy()); marks.length = 0;
      const sel = all ? list : [list[idx]];
      for (const x of sel) {
        const c = this.center(x);
        const top = x.isAlly && !this.side ? c.y - 14 : c.y - (this.obj(x).img.displayHeight || 60) / 2 - 10;
        const m = makeText(this, c.x, top, '▼', { size: 22, color: '#ffd27a', origin: [0.5, 1] }).setDepth(600);
        this.tweens.add({ targets: m, y: top - 8, duration: 300, yoyo: true, repeat: -1 });
        marks.push(m);
      }
      label.setText(all ? (t === 'enemies' ? '적 전체' : '아군 전체') : list[idx].name);
    };
    draw();
    return new Promise(resolve => {
      const node = {
        handleKey: (k) => {
          if (!all && ['left', 'right', 'up', 'down'].includes(k)) {
            const d = (k === 'left' || k === 'up') ? -1 : 1;
            idx = (idx + d + list.length) % list.length; draw(); return;
          }
          if (k === 'ok' || k === 'cancel') {
            UI.pop(node);
            marks.forEach(m => m.destroy()); label.destroy();
            resolve(k === 'ok' ? (all ? list : [list[idx]]) : null);
          }
        },
      };
      UI.push(node);
    });
  }

  // ═════════ 기록 재생 ═════════
  async play(steps) {
    const P = this.cfg.pace;
    // 기록이 시작될 때의 체력에서 출발해 한 단계씩 바꿔 보여 줌
    const hp = new Map();
    for (const b of this.battle.all()) hp.set(b, b.hp);
    for (let i = steps.length - 1; i >= 0; i--) {
      const s = steps[i];
      if (s.k === 'dmg' && !s.miss && !s.mp && s.value) hp.set(s.target, s.heal ? s.hp - s.value : s.hp + s.value);
      if (s.k === 'ko' && !hp.get(s.target)) hp.set(s.target, 0);
    }
    for (const s of steps) {
      if (s.k === 'banner') { this.banner(s.text); await this.wait(P.banner * 0.6); }
      else if (s.k === 'msg') { this.banner(s.text, '#e6dcea'); await this.wait(P.banner); }
      else if (s.k === 'act') await this.actMotion(s.who);
      else if (s.k === 'anim') await this.playAnim(s.anim, s.targets);
      else if (s.k === 'dmg') {
        this.popup(s);
        if (!s.miss && !s.mp && s.hp !== undefined) hp.set(s.target, s.hp);
        if (!s.miss && !s.heal && s.value > 0) this.hitShake(s.target);
        this.refreshAll(hp);
        await this.wait(P.hitGap);
      }
      else if (s.k === 'state') { this.popupText(s.target, s.text, s.color || '#ffffff', 14, -20); this.refreshAll(hp); await this.wait(P.hitGap); }
      else if (s.k === 'gauge') { this.popupText(s.target, `게이지 ${s.delta > 0 ? '+' : ''}${s.delta}`, '#ff9ad0', 15, -20); this.refreshAll(hp); await this.wait(P.hitGap); }
      else if (s.k === 'ko') { this.koMotion(s.target); await this.wait(16); }
      else if (s.k === 'weather') this.setWeather(s.id);
      else if (s.k === 'domain') await this.domainFx(s);
      else if (s.k === 'swap') this.onSwap(s.out, s.into);
      else if (s.k === 'clock') this.drawClock(s.hour, s.end);
      else if (s.k === 'reload') await this.reloadFx(s.text);
      else if (s.k === 'revive') { const o = this.obj(s.target); if (o && o.img) { o.img.setAngle && o.img.setAngle(0); o.img.clearTint && o.img.clearTint(); } hp.set(s.target, s.target.hp); this.refreshAll(hp); }
      else if (s.k === 'say') { await UI.say({ name: fillText(s.name), text: fillText(s.text) }); UI.msg.hide(); }
      else if (s.k === 'echo') this.echoFx(s.text);
    }
    this.refreshAll();
  }

  // 교대한 자리: 이름·도트 바꾸기
  onSwap(out, into) {
    const o = this.objs[out.index + 'a'];
    const r = this.statusRows[out.index];
    if (r) r.name.setText(into.name.split(' ').pop());
    if (o) {
      const info = spriteInfo(into.def.sprite);
      o.info = info;
      if (info && o.img.setTexture && this.textures.exists(info.tex)) { o.img.setTexture(info.tex, spriteFrame(info, 'left', 1)); o.img.setAngle(0); o.img.clearTint(); }
    }
    this.refreshBench();
    this.refreshAll();
  }

  // 시계 (무리의 clock) — 오른쪽 위 문자판, 바늘이 end 에 닿으면 불러오기
  drawClock(hour, end) {
    if (!this.clockG) {
      this.clockG = this.add.graphics().setDepth(540);
      this.clockT = makeText(this, SCREEN_W - 70, 124, '', { size: 13, color: '#ffd27a', origin: [0.5, 0] }).setDepth(541);
    }
    const g = this.clockG, cx = SCREEN_W - 70, cy = 70, r = 44;
    g.clear();
    g.fillStyle(0x140a18, 0.85); g.fillCircle(cx, cy, r + 4);
    g.lineStyle(3, 0xd9b36a, 1); g.strokeCircle(cx, cy, r);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 - Math.PI / 2;
      g.lineStyle(i % 3 ? 1 : 2, 0xd9b36a, 1);
      g.lineBetween(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6), cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1));
    }
    // 끝 시각 표시
    const ea = end / 12 * Math.PI * 2 - Math.PI / 2;
    g.fillStyle(0xff4060, 1); g.fillCircle(cx + Math.cos(ea) * (r - 12), cy + Math.sin(ea) * (r - 12), 4);
    const a = hour / 12 * Math.PI * 2 - Math.PI / 2;
    g.lineStyle(3, 0xffffff, 1); g.lineBetween(cx, cy, cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10));
    g.fillStyle(0xffffff, 1); g.fillCircle(cx, cy, 3);
    this.clockT.setText(`${Math.floor(hour)}시 / ${end}시`);
  }

  async reloadFx(text) {
    this.cameras.main.flash(500, 255, 255, 255);
    const box = this.add.rectangle(SCREEN_W / 2, 230, 420, 70, 0xffffff, 0.92).setDepth(720);
    const t = makeText(this, SCREEN_W / 2, 230, text, { size: 22, color: '#3a1a2e', origin: [0.5, 0.5] }).setDepth(721);
    const bar = this.add.rectangle(SCREEN_W / 2 - 180, 254, 0, 6, 0xd65a8c).setOrigin(0, 0.5).setDepth(721);
    await new Promise(r => this.tweens.add({ targets: bar, width: 360, duration: 900, onComplete: r }));
    await this.wait(20);
    box.destroy(); t.destroy(); bar.destroy();
  }

  // 배경에 흑백 메아리 글 (무리의 hpEvents.echo)
  echoFx(text) {
    const t = makeText(this, SCREEN_W / 2, 150 + Math.random() * 120, text, { size: 26, color: '#bbbbbb', origin: [0.5, 0.5] }).setDepth(3).setAlpha(0);
    this.tweens.add({ targets: t, alpha: 0.35, duration: 800, hold: 2400, yoyo: true, onComplete: () => t.destroy() });
  }

  banner(text, color = '#ffffff') {
    if (this.bannerObj) this.bannerObj.destroy();
    const t = makeText(this, 0, 0, text, { size: 20, color, origin: [0.5, 0.5] });
    const w = t.width + 50;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.6); g.fillRoundedRect(-w / 2, -18, w, 36, 8);
    const c = this.add.container(SCREEN_W / 2, 90, [g, t]).setDepth(550);
    this.bannerObj = c;
    this.tweens.add({ targets: c, alpha: 0, delay: 900, duration: 300, onComplete: () => { if (this.bannerObj === c) this.bannerObj = null; c.destroy(); } });
  }

  async actMotion(b) {
    if (!b || !b.alive) return;
    const o = this.obj(b);
    if (b.isAlly && !this.side) { await this.wait(8); return; }
    const dx = b.isAlly ? -36 : 30;
    if (!b.isAlly && o.img.setTintFill) { o.img.setTintFill(0xffffff); this.time.delayedCall(80, () => o.img.clearTint && o.img.clearTint()); }
    const x0 = o.img.x;
    await new Promise(r => this.tweens.add({ targets: o.img, x: x0 + dx, duration: 110, yoyo: true, onComplete: () => { o.img.x = x0; r(); } }));
  }

  hitShake(b) {
    const o = this.obj(b);
    if (b.isAlly && !this.side) { this.cameras.main.shake(120, 0.004); return; }
    if (o.shaking) return;
    o.shaking = true;
    const x0 = o.img.x;
    this.tweens.add({ targets: o.img, x: x0 + 6, duration: 40, yoyo: true, repeat: 2, onComplete: () => { o.img.x = x0; o.shaking = false; } });
    if (o.img.setTint && b.alive) { o.img.setTint(0xff8080); this.time.delayedCall(160, () => b.alive && o.img.clearTint && o.img.clearTint()); }
  }

  koMotion(b) {
    const o = this.obj(b);
    if (b.isAlly) {
      if (o.img.setTint) o.img.setTint(0x666677);
      this.tweens.add({ targets: o.img, angle: -90, duration: 250 });
    } else {
      if (o.img.setTint) o.img.setTint(0xff4060);
      this.tweens.add({ targets: o.img, alpha: 0, duration: 450 });
      o.label.setVisible(false);
      o.hpBar.clear();
    }
  }

  popup(s) {
    let text, color = '#ffffff', size = 24;
    if (s.miss) { text = '빗나감'; color = '#aaaaaa'; size = 18; }
    else if (s.heal) { text = `+${s.value}`; color = s.mp ? '#7ac8ff' : '#7dff9a'; }
    else if (s.value === 0) { text = s.text || '0'; color = '#ffe9a0'; size = 18; }
    else { text = String(s.value); if (s.crit) { color = '#ffd27a'; size = 30; } }
    if (s.kokusen && !s.miss) { this.cameras.main.flash(140, 60, 0, 0); this.popupText(s.target, '흑섬!', '#ff3040', 26, -44); }
    else if (s.crit && !s.miss) this.popupText(s.target, '치명타!', '#ffd27a', 16, -36);
    if (s.text && s.value > 0 && !s.crit) this.popupText(s.target, s.text, '#cccccc', 13, -30);
    this.popupText(s.target, text, color, size);
  }

  popupText(b, text, color, size, dy = 0) {
    const c = this.center(b);
    const t = makeText(this, c.x + (Math.random() * 16 - 8), c.y + dy, text, { size, color, origin: [0.5, 0.5], stroke: 4 }).setDepth(700);
    this.tweens.add({ targets: t, y: t.y - 36, alpha: 0, delay: 380, duration: 600, onComplete: () => t.destroy() });
  }

  // 이펙트 (data/animations.js)
  playAnim(id, targets) {
    const a = DATA.animations[id];
    if (!a || !this.textures.exists('fx_' + a.file)) return this.wait(10);
    const key = 'fxa_' + id;
    if (!this.anims.exists(key)) {
      this.anims.create({ key, frames: this.anims.generateFrameNumbers('fx_' + a.file, { start: a.frames[0], end: a.frames[1] }), frameRate: a.fps || 20, repeat: (a.loop || 1) - 1 });
    }
    if (a.flash) { const c = Phaser.Display.Color.HexStringToColor(a.flash); this.cameras.main.flash(150, c.r, c.g, c.b); }
    const blend = a.blend === 'add' ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL;
    const many = targets && targets.length > 2;
    const points = many ? [targets[0].isAlly ? (this.side ? { x: 690, y: 330 } : { x: 520, y: 520 }) : { x: this.side ? 230 : SCREEN_W / 2, y: 300 }] : (targets || []).map(t => this.center(t));
    return new Promise(resolve => {
      let left = points.length;
      if (!left) { resolve(); return; }
      for (const p of points) {
        const sp = this.add.sprite(p.x, p.y, 'fx_' + a.file).setScale((a.scale || 1) * 192 / (DATA.effectFrame || 192)).setBlendMode(blend).setDepth(650);
        let under = null;
        if (a.stack) {
          under = this.add.sprite(p.x, p.y + a.stack.dy, 'fx_' + a.file).setScale((a.scale || 1) * 192 / (DATA.effectFrame || 192)).setBlendMode(blend).setDepth(649);
          const k2 = key + '_u';
          if (!this.anims.exists(k2)) this.anims.create({ key: k2, frames: this.anims.generateFrameNumbers('fx_' + a.file, { start: a.frames[0] + a.stack.offset, end: a.frames[1] + a.stack.offset }), frameRate: a.fps || 20, repeat: (a.loop || 1) - 1 });
          under.play(k2);
        }
        sp.play(key);
        sp.on('animationcomplete', () => { sp.destroy(); if (under) under.destroy(); if (--left <= 0) resolve(); });
      }
    });
  }

  setWeather(id) {
    this.weatherId = id;
    if (this.fogRect) { this.fogRect.destroy(); this.fogRect = null; }
    if (this.weatherTint) { this.weatherTint.destroy(); this.weatherTint = null; }
    const w = id && DATA.weathers[id];
    if (!w) return;
    if (w.effect === 'fog') {
      this.fogRect = this.add.rectangle(0, 0, SCREEN_W, 440, hexColor(w.color), 1).setOrigin(0).setDepth(499).setAlpha(w.alpha);
      this.tweens.add({ targets: this.fogRect, alpha: w.alpha * 0.5, duration: 1500, yoyo: true, repeat: -1 });
    } else {
      this.weatherTint = this.add.rectangle(0, 0, SCREEN_W, 440, hexColor(w.color), 1).setOrigin(0).setDepth(498).setAlpha(w.alpha);
    }
  }

  update() {
    const g = this.weatherG;
    if (!g) return;
    // 비가 올 때만 다시 그림 (그 밖엔 한 번 지우고 끝)
    if (this.weatherId !== 'rain') { if (this.rainDrawn) { g.clear(); this.rainDrawn = false; } return; }
    this.rainDrawn = true;
    g.clear();
    {
      g.lineStyle(1, 0xaad0ff, 0.5);
      for (let i = 0, n = DATA.config.mobile ? 35 : 70; i < n; i++) {
        const x = Math.random() * SCREEN_W, y = 60 + Math.random() * 370;
        g.lineBetween(x, y, x - 4, y + 14);
      }
    }
  }

  async domainFx(s) {
    if (s.on) {
      this.cameras.main.flash(250, 255, 255, 255);
      this.tweens.add({ targets: this.domainTint, alpha: 0.45, duration: 400 });
      const t = makeText(this, SCREEN_W / 2, 230, s.name, { size: 34, color: '#ffffff', origin: [0.5, 0.5], stroke: 6 }).setDepth(720).setAlpha(0);
      this.tweens.add({ targets: t, alpha: 1, duration: 300, hold: 900, yoyo: true, onComplete: () => t.destroy() });
      await this.playAnim('domain_dome', [s.who]);
      await this.wait(30);
    } else {
      this.tweens.add({ targets: this.domainTint, alpha: 0, duration: 400 });
    }
  }

  wait(frames) {
    if (this.fast) frames *= (this.cfg.allyPace ?? 0.5);   // 동료 자동 행동 연출 배율
    return new Promise(r => this.time.delayedCall(frames * 1000 / 60, r));
  }

  // ═════════ 끝 · 결과 화면 ═════════
  async end(result) {
    const B = this.battle;
    const rewards = B.finish();
    if (result === 1) {
      const T = DATA.texts;
      const lines = [B.survived ? '버텨 냈다!' : '승리!', ''];
      if (rewards) {
        lines.push(`경험치   ${rewards.exp}`, `${T.currency}   ${rewards.yen}`);
        const counts = {};
        rewards.drops.forEach(d => counts[d] = (counts[d] || 0) + 1);
        const dl = Object.entries(counts).map(([id, n]) => `${Inv.name(id)} ×${n}`);
        lines.push(`얻은 물건   ${dl.length ? dl.join(', ') : '없음'}`);
        if (rewards.yen) Inv.addYen(rewards.yen);
        rewards.drops.forEach(d => Inv.add(d, 1));
      }
      if (this.data_.opt && this.data_.opt.test) lines.push('', '(테스트 전투 — 끝나면 원래 상태로 돌아갑니다)');
      await UI.showText(158, 140, 500, 220, lines.join('\n'), { size: 20, alpha: 1 });
      if (rewards && rewards.exp) await Party.announce(Party.giveExp(rewards.exp));
    } else if (result === 2) {
      this.banner('전멸했다…', '#ff8a8a');
      await this.wait(80);
    } else if (result === 3) {
      await this.wait(30);
    }
    this.cameras.main.fadeOut(300);
    await this.wait(20);
    this.data_.done(result);
  }
}
