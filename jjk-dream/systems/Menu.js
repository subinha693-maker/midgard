// ESC 메뉴: 상태 / 스킬 / 아이템 / 장비 / 저장 / 닫기
// 그리고 저장·불러오기 슬롯 화면, 기록 화면
const Menu = {
  open: false,

  async openMain() {
    if (this.open) return;
    this.open = true;
    const T = DATA.texts;
    // 메뉴 줄: 상태 스킬 아이템 장비 저장 닫기 (+ 사츠키면 '은신 걷기'를 닫기 앞에)
    const keys = ['status', 'skill', 'item', 'equip', 'save', 'close'];
    const cmds = T.menu.map(label => ({ label }));
    if (FieldSymbols.canStealth()) {
      keys.splice(5, 0, 'stealth');
      cmds.splice(5, 0, { label: T.stealthMenu, right: Game.state.stealth ? '켬' : '끔' });
    }
    const cmd = UI.openList({ x: 16, y: 16, w: 200, items: cmds });
    const summary = UI.panel(228, 16, SCREEN_W - 244, 470, '');
    const info = UI.panel(16, 16 + cmd.h + 12, 200, 92, '');
    const refresh = () => {
      summary.setText(this.partySummary());
      info.setText(`${Game.state.yen.toLocaleString()} ${T.currency}\n${Game.formatTime(Game.state.playtime)}`);
    };
    refresh();
    try {
      while (true) {
        const i = await cmd.choose();
        const k = keys[i];
        if (i < 0 || k === 'close') break;
        if (k === 'status') await this.statusScreen();
        if (k === 'skill') await this.skillScreen();
        if (k === 'item') await this.itemScreen();
        if (k === 'equip') await this.equipScreen();
        if (k === 'save') await UI.showText(228, 200, SCREEN_W - 244, 90, T.saveOnlyBed);
        if (k === 'stealth') { FieldSymbols.toggleStealth(Field); break; }
        refresh();
      }
    } finally {
      cmd.close(); summary.destroy(); info.destroy();
      this.open = false;
    }
  },

  partySummary() {
    const S = DATA.texts.stats;
    const many = Game.state.party.length > 3;   // 4명 이상이면 한 사람을 두 줄로
    return Game.state.party.map(m => {
      const st = Party.stats(m);
      const d = Party.def(m.id);
      const tag = Party.isOC(m.id) ? `${d.grade} · ${d.role}` : `게스트 · ${d.grade || ''}`;
      if (many) return `${d.name}   ${S.level} ${m.level}   ${tag}\n  ${S.hp} ${m.hp}/${st.hp}   ${S.mp} ${m.mp}/${st.mp}   ${S.focus} ${m.focus}`;
      return `${d.name}   ${S.level} ${m.level}\n  ${tag}\n  ${S.hp} ${m.hp}/${st.hp}   ${S.mp} ${m.mp}/${st.mp}   ${S.focus} ${m.focus}`;
    }).join(many ? '\n' : '\n\n');
  },

  // 파티원 고르기 → 번호(취소 -1)
  async pickMember(title) {
    const items = Game.state.party.map(m => ({ label: Party.name(m.id), right: `Lv ${m.level}` }));
    if (items.length === 1) return 0;
    return UI.list({ x: 228, y: 16, w: 300, items, title: title || DATA.texts.chooseMember });
  },

  async statusScreen() {
    const i = await this.pickMember();
    if (i < 0) return;
    const m = Game.state.party[i];
    const d = Party.def(m.id);
    const st = Party.stats(m);
    const S = DATA.texts.stats, SL = DATA.texts.slots;
    const lines = [];
    lines.push(`${d.name}    ${S.level} ${m.level}    ${d.grade || ''}`);
    if (d.affiliation) lines.push(`${d.affiliation} · ${d.weaponType || ''}`);
    else if (d.weaponType) lines.push(d.weaponType);
    lines.push('');
    lines.push(`${S.hp} ${m.hp} / ${st.hp}      ${S.mp} ${m.mp} / ${st.mp}      ${S.focus} ${m.focus} / 100`);
    lines.push('');
    const col = (k) => `${S[k].padEnd(6, '　')} ${String(st[k]).padStart(4)}`;
    lines.push(`${col('atk')}        ${col('mat')}`);
    lines.push(`${col('def')}        ${col('mdf')}`);
    lines.push(`${col('spd')}        ${col('luk')}`);
    lines.push('');
    if (Party.isOC(m.id)) {
      const next = m.level >= DATA.config.maxLevel ? '—' : Party.expFor(m.level + 1) - m.exp;
      lines.push(`${S.exp} ${m.exp}    ${S.next} ${next}`);
    }
    for (const slot of ['weapon', 'armor', 'accessory']) {
      const e = m.equip[slot];
      lines.push(`${SL[slot]}: ${e ? Inv.name(e) : DATA.texts.noEquip}`);
    }
    if (d.desc) { lines.push(''); lines.push(d.desc); }
    await UI.showText(228, 16, SCREEN_W - 244, SCREEN_H - 32, lines.join('\n'), { size: 20, lineSpacing: 5 });
  },

  async skillScreen() {
    const i = await this.pickMember();
    if (i < 0) return;
    const m = Game.state.party[i];
    const ids = Party.skills(m);
    if (!ids.length) { await UI.showText(228, 200, 400, 80, DATA.texts.noSkill); return; }
    const items = ids.map(id => {
      const s = DATA.skills[id] || { name: id, desc: '(data/skills.js 에 없음)' };
      let cost = '';
      if (s.type === '패시브') cost = '패시브';
      else {
        const parts = [];
        if (s.mp === 'all') parts.push('주력 전부'); else if (s.mp) parts.push(`주력 ${s.mp}`);
        if (s.focus) parts.push(`집중 ${s.focus}`);
        cost = parts.join(' ');
      }
      const extra = s.cooldown ? `  (재사용 대기 ${s.cooldown}턴)` : '';
      return { label: s.name, right: cost, desc: `[${s.type}] ${s.desc || ''}${extra}` };
    });
    await UI.list({ x: 228, y: 120, w: SCREEN_W - 244, rows: 10, items, title: `${Party.name(m.id)}의 스킬`,
      helpBox: { x: 228, y: 16, w: SCREEN_W - 244, h: 96 } });
  },

  itemLabel(id) {
    const it = Inv.info(id);
    return { label: it.name, right: it.kind === 'key' ? '' : `×${Inv.count(id)}`, desc: it.desc || '',
             enabled: true };
  },

  async itemScreen() {
    const T = DATA.texts;
    const build = () => Inv.list((id, it) => !Inv.isEquip(id))
      .sort((a, b) => (Inv.info(a).kind === 'key') - (Inv.info(b).kind === 'key'));
    let ids = build();
    if (!ids.length) { await UI.showText(228, 200, 400, 80, T.noItem); return; }
    const w = UI.openList({ x: 228, y: 120, w: SCREEN_W - 244, rows: 10, items: ids.map(id => this.itemLabel(id)),
      title: '아이템', helpBox: { x: 228, y: 16, w: SCREEN_W - 244, h: 96 } });
    try {
      while (true) {
        const i = await w.choose();
        if (i < 0) break;
        const id = ids[i];
        const it = Inv.info(id);
        if (it.kind === 'key' || !(it.use === 'field' || it.use === 'both')) { UI.toast(T.cantUseHere); continue; }
        const who = await this.pickMember();
        if (who < 0) continue;
        const m = Game.state.party[who];
        this.applyItem(it, m);
        Inv.add(id, -1);
        UI.toast(`${Party.name(m.id)}: ${it.name} 사용`);
        ids = build();
        if (!ids.length) break;
        w.setItems(ids.map(x => this.itemLabel(x)));
      }
    } finally { w.close(); }
  },

  applyItem(it, m) {
    const st = Party.stats(m);
    const amount = (v, max) => typeof v === 'string' && v.endsWith('%') ? Math.round(max * parseFloat(v) / 100) : Number(v);
    if (it.hp) m.hp = Math.min(st.hp, m.hp + amount(it.hp, st.hp));
    if (it.mp) m.mp = Math.min(st.mp, m.mp + amount(it.mp, st.mp));
    if (it.focus) m.focus = Math.min(100, m.focus + amount(it.focus, 100));
  },

  async equipScreen() {
    const SL = DATA.texts.slots, T = DATA.texts;
    const who = await this.pickMember();
    if (who < 0) return;
    const m = Game.state.party[who];
    const d = Party.def(m.id);
    const slots = ['weapon', 'armor', 'accessory'];
    const statText = () => {
      const st = Party.stats(m), S = T.stats;
      return ['atk', 'mat', 'def', 'mdf', 'spd', 'luk'].map(k => `${S[k]} ${st[k]}`).join('   ');
    };
    const slotItems = () => slots.map(s => ({ label: SL[s], right: m.equip[s] ? Inv.name(m.equip[s]) : T.noEquip,
      desc: statText() }));
    const sw = UI.openList({ x: 228, y: 120, w: SCREEN_W - 244, items: slotItems(), title: `${d.name}의 장비`,
      helpBox: { x: 228, y: 16, w: SCREEN_W - 244, h: 96 } });
    try {
      while (true) {
        const si = await sw.choose();
        if (si < 0) break;
        const slot = slots[si];
        const cands = Inv.list((id, it) => Inv.isEquip(id) && it.slot === slot &&
          (!it.for || it.for.includes(d.weaponType)));
        const items = [{ label: T.unequip, desc: '장비를 벗는다' }]
          .concat(cands.map(id => {
            const e = DATA.equipment[id];
            const bonus = Object.entries(e.stats || {}).map(([k, v]) => `${T.stats[k] || k} +${v}`).join(' ');
            return { label: e.name, right: `×${Inv.count(id)}`, desc: `${bonus}  ${e.desc || ''}` };
          }));
        const pick = await UI.list({ x: 228, y: 300, w: SCREEN_W - 244, rows: 6, items, helpBox: { x: 228, y: 16, w: SCREEN_W - 244, h: 96 } });
        if (pick < 0) continue;
        const old = m.equip[slot];
        if (pick === 0) { if (old) Inv.add(old, 1); m.equip[slot] = null; }
        else {
          const id = cands[pick - 1];
          Inv.add(id, -1);
          if (old) Inv.add(old, 1);
          m.equip[slot] = id;
        }
        const st = Party.stats(m);
        m.hp = Math.min(m.hp, st.hp); m.mp = Math.min(m.mp, st.mp);
        sw.setItems(slotItems());
      }
    } finally { sw.close(); }
  },

  // ── 저장 슬롯 (침대에서만 불림) ──
  async saveScreen() {
    const T = DATA.texts;
    UI.msg.hide();
    const items = () => Array.from({ length: DATA.config.saveSlots }, (_, k) => ({ label: Save.label(k + 1) }));
    const w = UI.openList({ x: 40, y: 140, w: SCREEN_W - 80, items: items(), title: T.savePrompt, size: 20,
      index: Math.max(0, Save.lastSlot() - 1) });
    try {
      while (true) {
        const i = await w.choose();
        if (i < 0) return false;
        const slot = i + 1;
        if (Save.exists(slot) && !(await UI.confirm(T.saveOverwrite))) continue;
        if (Save.save(slot)) {
          w.setItems(items());
          w.close();
          await UI.say({ text: T.saveDone });
          return true;
        }
      }
    } finally { if (w.scene) w.close(); }
  },

  // ── 불러오기 (타이틀) → 슬롯 번호, 취소 0
  async loadScreen() {
    const T = DATA.texts;
    const items = Array.from({ length: DATA.config.saveSlots }, (_, k) => ({ label: Save.label(k + 1), enabled: Save.exists(k + 1) }));
    const i = await UI.list({ x: 40, y: 160, w: SCREEN_W - 80, items, title: T.loadPrompt, size: 20,
      index: Math.max(0, Save.lastSlot() - 1) });
    return i < 0 ? 0 : i + 1;
  },

  // ── 기록 (영구 데이터): OC별 클리어 횟수만 ──
  async recordsScreen() {
    const T = DATA.texts;
    const lines = [`[${T.recordClear}]`];
    for (const key in DATA.oc) {
      const oc = DATA.oc[key];
      if (oc.secret && !(Number(Flags.get(oc.clearFlag)) > 0)) continue;   // 숨은 배역은 끝까지 본 뒤에만
      lines.push(`  ${oc.name} (${oc.difficulty})  —  ${Flags.get(oc.clearFlag)}회`);
    }
    await UI.showText(40, 40, SCREEN_W - 80, SCREEN_H - 80, `${T.recordsTitle}\n\n` + lines.join('\n'), { size: 19, lineSpacing: 4 });
  },
};

// ───────────── 가짜 기록 화면 (4장 메인 ② '불러오는 중이에요~') ─────────────
// 진짜 저장 화면과 똑같이 생겼지만 Save 를 한 번도 부르지 않는다 → 플레이어의 저장 칸은 그대로.
// 대사 파일: { fakeSave: "open" | "write" | "load" | "split" | "close", slot, stamp, text }
const FakeSave = {
  o: null,

  async run(L) {
    const op = L.fakeSave;
    if (op === 'open') return this.open(L);
    if (!this.o) this.open(L);
    if (op === 'write') return this.write(L.slot || 1, fillText(L.stamp || ''));
    if (op === 'load') return this.load(fillText(L.text || DATA.texts.fakeLoading));
    if (op === 'split') return this.split();
    if (op === 'close') return this.close(L.time);
    Loader.warn(`fakeSave: "${op}" 을 모르겠습니다 (open / write / load / split / close)`);
  },

  open() {
    if (this.o) return;
    const s = UI.scene, T = DATA.texts, n = DATA.config.saveSlots;
    const o = this.o = { list: [] };
    o.white = s.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0xffffff, 1).setOrigin(0).setDepth(150).setAlpha(0);
    s.tweens.add({ targets: o.white, alpha: 1, duration: 500 });
    const x = 40, y = 140, w = SCREEN_W - 80, rowH = 36, h = 56 + n * rowH;
    o.win = new Win(s, x, y, w, h, { depth: 160 });
    o.title = makeText(s, x + 20, y + 14, T.savePrompt, { size: 18, color: winStyle().nameColor }).setDepth(161);
    o.rows = [];
    for (let i = 0; i < n; i++) o.rows.push(makeText(s, x + 46, y + 48 + i * rowH, `${i + 1}. ${T.emptySlot}`, { size: 20 }).setDepth(161));
    o.cursor = makeText(s, x + 20, y + 48, '▶', { size: 20, color: '#ffd27a' }).setDepth(161);
    o.rowH = rowH; o.y = y; o.x = x; o.w = w; o.h = h;
    o.list.push(o.white, o.win, o.title, o.cursor, ...o.rows);
    return UI.wait(30);
  },

  // 커서가 저절로 움직여 그 칸에 글자가 한 자씩 채워진다
  async write(slot, stamp) {
    const o = this.o, s = UI.scene;
    for (let i = 0; i < slot; i++) { o.cursor.setY(o.y + 48 + i * o.rowH); await UI.wait(18); }
    for (let k = 0; k < 3; k++) { o.cursor.setVisible(false); await UI.wait(6); o.cursor.setVisible(true); await UI.wait(6); }
    const row = o.rows[slot - 1];
    row.setText(`${slot}. `);
    for (const ch of [...stamp]) { row.setText(row.text + ch); await UI.wait(3); }
    s.cameras.main.flash(120, 255, 255, 255);
    await UI.wait(20);
  },

  async load(text) {
    const o = this.o, s = UI.scene;
    const by = o.y + o.h + 24;
    const label = makeText(s, SCREEN_W / 2, by, text, { size: 18, color: '#3a1a2e', stroke: 0, origin: [0.5, 0] }).setDepth(161);
    const back = s.add.rectangle(SCREEN_W / 2 - 200, by + 34, 400, 10, 0xd8c8d8).setOrigin(0, 0.5).setDepth(161);
    const bar = s.add.rectangle(SCREEN_W / 2 - 200, by + 34, 0, 10, 0xd65a8c).setOrigin(0, 0.5).setDepth(162);
    o.list.push(label, back, bar);
    await new Promise(r => s.tweens.add({ targets: bar, width: 400, duration: 1400, ease: 'Sine.inOut', onComplete: r }));
    await UI.wait(12);
  },

  // 창이 반으로 쪼개진다 (요루의 결과선행 베기)
  async split() {
    const o = this.o, s = UI.scene;
    s.cameras.main.flash(200, 255, 255, 255);
    const line = s.add.rectangle(0, o.y + o.h / 2, SCREEN_W, 3, 0x3a1a2e).setOrigin(0, 0.5).setDepth(170);
    o.list.push(line);
    await UI.wait(20);
    const top = o.list.filter(x => x !== o.white && x !== line && x.y !== undefined && x.y < o.y + o.h / 2);
    const bottom = o.list.filter(x => x !== o.white && x !== line && x.y !== undefined && x.y >= o.y + o.h / 2);
    top.forEach(x => s.tweens.add({ targets: x, y: x.y - 60, alpha: 0, angle: -3, duration: 700 }));
    bottom.forEach(x => s.tweens.add({ targets: x, y: x.y + 60, alpha: 0, angle: 3, duration: 700 }));
    s.tweens.add({ targets: line, alpha: 0, duration: 700 });
    await UI.wait(46);
  },

  async close(time) {
    const o = this.o;
    if (!o) return;
    this.o = null;
    const s = UI.scene;
    o.list.filter(x => x !== o.white).forEach(x => x.destroy());
    await new Promise(r => s.tweens.add({ targets: o.white, alpha: 0, duration: (time ?? 30) * 1000 / 60, onComplete: r }));
    o.white.destroy();
  },
};
