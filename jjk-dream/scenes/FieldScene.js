// 탑다운 맵: 타일 그리기, 충돌, 포털, NPC·조사 지점, 카메라

// 달리기 키(Shift)를 브라우저에서 직접 지켜봄.
// Phaser 의 키 상태는 전투·장면 전환 때 지워져서, 컷신 뒤 Shift 를 계속 누르고 있어도 걷기로 돌아가던 문제를 막는다.
// 실제 키 입력은 shiftKey 값으로 바로잡고, 손가락 패드의 달리기 버튼(가짜 Shift 입력)은 켜고 끄는 대로 따른다.
const RunKey = {
  held: false,
  init() {
    if (this.ready) return;
    this.ready = true;
    const on = e => { if (e.key === 'Shift') this.held = e.type === 'keydown'; else if (e.isTrusted) this.held = e.shiftKey; };
    window.addEventListener('keydown', on, true);
    window.addEventListener('keyup', on, true);
    window.addEventListener('blur', () => { this.held = false; });
  },
};
RunKey.init();

class FieldScene extends Phaser.Scene {
  constructor() { super('Field'); }

  init(data) { this.startData = data || {}; }

  create() {
    window.Field = this;
    this.mapObjs = [];
    this.faded = false;
    this.frozen = false;
    this.freezeVeil = null;
    this.transferring = false;
    this.cursors = this.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SHIFT');
    this.input.keyboard.on('keydown', e => this.onKey(e));
    this.stamp = this.make.image({ key: '__WHITE', add: false }).setOrigin(0);

    const st = Game.state;
    this.player = new FieldActor(this, Game.oc() ? Game.oc().sprite : (st.sprite || 'silhouette'), st.x, st.y, st.dir);
    this.loadMap(st.mapId);
    this.cameras.main.fadeIn(300);

    if (!FieldScene.unloadHooked) {
      FieldScene.unloadHooked = true;
      window.addEventListener('beforeunload', () => {
        if (DATA.config.debug && DATA.config.debugResume && window.Field && Field.scene.isActive()) Save.stashForReload();
      });
    }
    if (this.startData.openDebug) this.time.delayedCall(350, () => Debug.openMain());
    this.events.on('shutdown', () => { this.input.keyboard.removeAllListeners('keydown'); });
  }

  // ───────────── 맵 만들기 ─────────────
  loadMap(id) {
    if (this.frozen) this.freeze(false);   // 정지 화면에서 다른 맵으로 가면 풀림
    let map = DATA.maps[id];
    if (!map) { Loader.warn(`맵 "${id}" 가 없습니다 (data/maps, manifest 확인)`); id = DATA.config.startMap; map = DATA.maps[id]; }
    this.mapObjs.forEach(o => o.destroy());
    this.mapObjs = [];
    FieldSymbols.clear(this);
    (this.evList || []).forEach(ev => { if (ev.actor) ev.actor.destroy(); if (ev.mark) ev.mark.destroy(); });
    this.map = map;
    this.mapId = id;
    Game.state.mapId = id;

    const rows = map.ground || [];
    const H = rows.length;
    const W = Math.max(...rows.map(r => (typeof r === 'string' ? [...r] : r).length));
    rows.forEach((r, i) => {
      const len = (typeof r === 'string' ? [...r] : r).length;
      if (len !== W) Loader.warn(`맵 ${id}: ${i}번째 줄 글자 수가 ${len}개 (다른 줄은 ${W}개)`);
    });
    this.mapW = W; this.mapH = H;
    const legend = Object.assign({}, DATA.tilesets[map.tileset] || {}, map.legend || {});
    if (!DATA.tilesets[map.tileset]) Loader.warn(`맵 ${id}: tileset "${map.tileset}" 가 data/tilesets.js 에 없습니다`);

    // 바닥·벽 → 한 장의 그림으로 굽기
    // 칸마다 그릴 층(tile 이 배열이면 여러 층)을 먼저 모은 뒤 그린다.
    // 자동 이음 타일(VX A2·A4)은 이웃 칸에 같은 타일이 있는지 보고 모양을 고르기 때문.
    const rt = this.add.renderTexture(0, 0, W * TILE, H * TILE).setOrigin(0).setDepth(-100);
    const overRt = this.add.renderTexture(0, 0, W * TILE, H * TILE).setOrigin(0).setDepth(900000);
    this.mapObjs.push(rt, overRt);
    this.solid = [];
    const unknown = new Set();
    const expand = (v, depth = 0) => {
      const list = v === undefined ? [] : Array.isArray(v) ? v : [v];
      const out = [];
      for (const t of list) {
        // 한 글자면 이름표의 다른 글자를 가리킴 (예: [".", "vxB:12,9"] = 바닥 위에 기둥)
        if ([...t].length === 1 && legend[t] && depth < 4) out.push(...expand(legend[t].tile, depth + 1));
        else out.push(t);
      }
      return out;
    };
    const grid = [];
    for (let y = 0; y < H; y++) {
      const row = typeof rows[y] === 'string' ? [...rows[y]] : rows[y];
      grid.push([]);
      this.solid.push([]);
      for (let x = 0; x < W; x++) {
        const c = row[x];
        const def = legend[c];
        if (!def && c !== undefined) unknown.add(c);
        grid[y].push(def ? { def, layers: expand(def.tile), over: expand(def.over) } : null);
        this.solid[y].push(def ? !!def.solid : true);
      }
    }
    const sameAt = (x, y, ref, key) => {
      if (x < 0 || y < 0 || x >= W || y >= H) return true;   // 맵 밖은 이어진 것으로
      const g = grid[y][x];
      return !!g && g[key].includes(ref);
    };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const g = grid[y][x];
      const px = x * TILE, py = y * TILE;
      if (!g) { rt.fill(0xff00ff, 1, px, py, TILE, TILE); continue; }
      if (g.def.color) rt.fill(hexColor(g.def.color), 1, px, py, TILE, TILE);
      for (const ref of g.layers) this.drawTile(rt, ref, px, py, (dx, dy) => sameAt(x + dx, y + dy, ref, 'layers'));
      for (const ref of g.over) this.drawTile(overRt, ref, px, py, (dx, dy) => sameAt(x + dx, y + dy, ref, 'over'));
    }
    if (unknown.size) Loader.warn(`맵 ${id}: tileset 에 없는 글자 ${[...unknown].map(c => `"${c}"`).join(' ')} (분홍 칸)`);

    // 소품
    for (const p of map.props || []) this.placeProp(p);

    // 별빛 공간 (map.space)
    this.buildSpace(map.space, W, H);

    // 화면 색 (map.shade = { color, alpha }) — 밤거리 등
    if (map.shade) this.mapObjs.push(this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, hexColor(map.shade.color || '#000000'), map.shade.alpha ?? 0.3)
      .setOrigin(0).setScrollFactor(0).setDepth(940000));
    // 색조 (map.tint) — 같은 맵을 다른 분위기로 다시 쓸 때 (4장 밝은 고전·그림자 시부야)
    this.tintObj = null; this.tintKey = null;
    this.refreshTint();

    // 포털
    this.portals = map.portals || [];

    // 이벤트
    this.evList = (map.events || []).map(def => ({
      def, actor: null, visible: false,
      x: def.at ? def.at[0] : -99, y: def.at ? def.at[1] : -99,
    }));
    this.autoGuard = new Set();
    this.refreshEvents();

    // 카메라: 맵이 화면보다 작으면 가운데, 크면 주인공을 따라감
    const cam = this.cameras.main;
    const bw = W * TILE, bh = H * TILE;
    const bx = bw < SCREEN_W ? (bw - SCREEN_W) / 2 : 0;
    const by = bh < SCREEN_H ? (bh - SCREEN_H) / 2 : 0;
    cam.setBounds(bx, by, Math.max(bw, SCREEN_W), Math.max(bh, SCREEN_H));
    this.placePlayer(Game.state.x, Game.state.y, Game.state.dir);
    if (this.player.sprite) cam.startFollow(this.player.sprite, true, 1, 1, 0, TILE / 2);

    // 임무 중 장막이 내려와 있으면 거점 밖 맵을 어둡게
    const ms = Game.state.mission;
    this.setVeil(!!(ms && ms.veil && !map.base));
    // 무작위 전투 걸음 수 (옛 방식 encounter) / 심볼 인카운터 (symbols)
    this.resetEncounter();
    this.autoVer = -1;
    FieldSymbols.build(this);
    FieldSymbols.applyStealth(this);
  }

  // ───────────── 별빛 공간 (dream_void 같은 맵) ─────────────
  // map.space = { stars: 별 개수, floor: { at: [x, y] (칸, 소수 가능), r: 반지름(칸), color, edge } }
  buildSpace(sp, W, H) {
    this.stars = null;
    if (!sp) return;
    const g = this.add.graphics().setDepth(-90);
    this.mapObjs.push(g);
    this.stars = { g, list: [], w: W * TILE, h: H * TILE };
    const nStars = Math.round((sp.stars || 60) * (DATA.config.mobile ? 0.5 : 1));
    for (let i = 0; i < nStars; i++) {
      this.stars.list.push({ x: Math.random() * W * TILE, y: Math.random() * H * TILE,
        r: Math.random() < 0.15 ? 2 : 1, vx: -4 - Math.random() * 6, vy: -2 - Math.random() * 5,
        a: Math.random(), da: 0.2 + Math.random() * 0.6 });
    }
    const f = sp.floor;
    if (f) {
      const cx = (f.at[0] + 0.5) * TILE, cy = (f.at[1] + 0.5) * TILE, r = f.r * TILE, h = r * 2 * (f.flat ?? 0.9);
      const fl = this.add.graphics().setDepth(-80);
      this.mapObjs.push(fl);
      // 아래로 비치는 옅은 빛
      for (let k = 6; k >= 1; k--) { fl.fillStyle(hexColor(f.glow || '#5a3a8a'), 0.05); fl.fillEllipse(cx, cy + 8, r * 2 + k * 18, h + k * 14); }
      fl.fillStyle(hexColor(f.color || '#241a33'), 1); fl.fillEllipse(cx, cy, r * 2, h);
      fl.fillStyle(0xffffff, 0.04); fl.fillEllipse(cx, cy - h * 0.06, r * 1.6, h * 0.75);
      fl.lineStyle(2, hexColor(f.edge || '#b98ad8'), 0.7); fl.strokeEllipse(cx, cy, r * 2, h);
    }
  }

  updateSpace(delta) {
    const S = this.stars;
    if (!S) return;
    const dt = delta / 1000;
    S.g.clear();
    for (const s of S.list) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < -4) s.x += S.w + 8; if (s.y < -4) s.y += S.h + 8;
      s.a += s.da * dt; const al = 0.25 + 0.75 * Math.abs(Math.sin(s.a * 2));
      S.g.fillStyle(0xe8dcff, al);
      S.g.fillRect(Math.round(s.x), Math.round(s.y), s.r, s.r);
    }
  }

  // 이벤트 float: "talk" = 그 캐릭터가 말하는 동안(이름표가 name 또는 speakers 중 하나) 살짝 떠서 오르내림
  //                true   = 늘 떠 있음
  updateFloat(time) {
    const m = UI.msg;
    const talking = m && m.box && m.box.visible && m.nameBox && m.nameBox.visible ? m.nameText.text : null;
    for (const ev of this.evList || []) {
      const d = ev.def, a = ev.actor;
      if (!d.float || !a || !a.sprite || a.moving) continue;
      const on = d.float === true || (talking && (talking === d.name || (d.speakers || []).includes(talking)));
      a.floatT = (a.floatT || 0) + ((on ? 1 : 0) - (a.floatT || 0)) * 0.08;   // 부드럽게 떠오르고 내려앉음
      const off = a.floatT * (5 + 3 * Math.sin(time / 380));
      a.sprite.y = a.y * TILE + TILE - off;
    }
  }

  // 주인공 도트를 다른 그림으로 바꾸며 반짝 (OC를 고를 때)
  transform(spriteKey) {
    const p = this.player;
    return new Promise(resolve => {
      const cx = p.x * TILE + TILE / 2, cy = p.y * TILE + TILE / 2;
      const flash = this.add.circle(cx, cy, TILE * 0.6, 0xffffff, 0.9).setDepth(999998);
      this.tweens.add({ targets: flash, scale: 2.6, alpha: 0, duration: 520, ease: 'Cubic.easeOut', onComplete: () => flash.destroy() });
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2, dist = TILE * (0.9 + Math.random() * 0.7);
        const sp = this.add.star(cx, cy, 4, 2, 6, i % 2 ? 0xffe6f4 : 0xc9a8ff).setDepth(999999);
        this.tweens.add({ targets: sp, x: cx + Math.cos(ang) * dist, y: cy + Math.sin(ang) * dist * 0.8, angle: 180,
          alpha: 0, scale: 0.4, duration: 700 + Math.random() * 300, ease: 'Quad.easeOut', onComplete: () => sp.destroy() });
      }
      this.time.delayedCall(120, () => {
        p.setSprite(spriteKey);
        p.face(p.dir);
        if (p.sprite) this.cameras.main.startFollow(p.sprite, true, 1, 1, 0, TILE / 2);
      });
      this.time.delayedCall(800, resolve);
    });
  }

  // ───────────── 장막 ─────────────
  veilColor() { return hexColor((DATA.config.veil && DATA.config.veil.color) || '#14081f'); }
  veilAlpha() { return (DATA.config.veil && DATA.config.veil.alpha) ?? 0.38; }

  setVeil(on) {
    if (this.veil) { this.veil.destroy(); this.veil = null; }
    if (!on) return;
    this.veil = this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, this.veilColor(), this.veilAlpha())
      .setOrigin(0).setScrollFactor(0).setDepth(950000);
  }

  // 장막이 내려온다: 위에서부터 검은 막이 차오르고 영창 글귀
  async veilDown(chant) {
    this.transferring = true;
    if (this.veil) this.veil.destroy();
    const v = this.veil = this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, this.veilColor(), 0.85)
      .setOrigin(0).setScrollFactor(0).setDepth(950000).setScale(1, 0);
    const t = chant ? makeText(this, SCREEN_W / 2, SCREEN_H / 2, chant, { align: 'center', size: 22, wrap: SCREEN_W - 100,
      color: '#e9d8ff', origin: [0.5, 0.5] }).setScrollFactor(0).setDepth(950001).setAlpha(0) : null;
    await new Promise(r => this.tweens.add({ targets: v, scaleY: 1, duration: 1100, ease: 'Sine.easeIn', onComplete: r }));
    if (t) {
      await new Promise(r => this.tweens.add({ targets: t, alpha: 1, duration: 500, onComplete: r }));
      await this.wait(110);
      await new Promise(r => this.tweens.add({ targets: t, alpha: 0, duration: 500, onComplete: r }));
      t.destroy();
    }
    await new Promise(r => this.tweens.add({ targets: v, fillAlpha: this.veilAlpha(), duration: 700, onComplete: r }));
    this.transferring = false;
  }

  // 장막이 걷힌다
  async veilUp() {
    const v = this.veil;
    if (!v) return;
    this.veil = null;
    this.transferring = true;
    this.cameras.main.flash(300, 255, 255, 255);
    await new Promise(r => this.tweens.add({ targets: v, scaleY: 0, duration: 900, ease: 'Sine.easeOut', onComplete: r }));
    v.destroy();
    this.transferring = false;
  }

  // ───────────── 무작위 전투 (맵의 encounter) ─────────────
  // encounter: { troops: ["g4_wasps", ...], steps: [최소, 최대], if: "조건" }
  resetEncounter() {
    const e = this.map && this.map.encounter;
    this.encSteps = e ? Phaser.Math.Between(...(e.steps || [15, 30])) : Infinity;
  }

  async checkEncounter() {
    const e = this.map.encounter;
    if (!e || !Cond.test(e.if) || !e.troops || !e.troops.length) return false;
    if (--this.encSteps > 0) return false;
    this.resetEncounter();
    const troop = Phaser.Utils.Array.GetRandom(e.troops);
    this.transferring = true;
    this.cameras.main.flash(250, 120, 60, 200);
    await this.wait(18);
    const result = await this.runBattle(troop, { encounter: true });
    this.transferring = false;
    Flags.set(DATA.config.battleResultVar, result);
    if (result === 2 && !(DATA.troops[troop] && DATA.troops[troop].mode === 'lose')) await this.defeat();
    return true;
  }

  // "시트:열,행" 타일 하나를 그림에 찍기. 원본 크기가 48이 아니면 48로 키움 (32 → 1.5배)
  // same(dx, dy): 이웃 칸에 같은 타일이 있는지 (자동 이음 타일만 씀)
  drawTile(rt, ref, px, py, same) {
    const m = /^(\w+):(\d+),(\d+)$/.exec(ref);
    if (!m) { Loader.warn(`타일 지정 "${ref}" 형식이 틀렸습니다 (예: "rb:12,13")`); return; }
    const [, sheet, col, row] = m;
    const s = DATA.sheets[sheet];
    if (!s || !this.textures.exists('sheet_' + sheet)) { Loader.warn(`타일 시트 "${sheet}" 가 없습니다`); return; }
    if (s.type === 'A2' || s.type === 'A4') { this.drawAutoTile(rt, sheet, s, +col, +row, px, py, same || (() => true)); return; }
    const tex = this.textures.get('sheet_' + sheet);
    const name = `t${col},${row}`;
    if (!tex.has(name)) tex.add(name, 0, col * s.size, row * s.size, s.size, s.size);
    this.stamp.setTexture('sheet_' + sheet, name).setScale(TILE / s.size);
    rt.draw(this.stamp, px, py);
  }

  // 쯔꾸르 VX Ace 자동 이음 타일. 한 칸을 네 조각(왼위·오위·왼아래·오아래)으로 나눠
  // 조각마다 이웃(가로·세로·대각선)을 보고 모서리/가장자리/가운데/안쪽 모서리 조각을 골라 붙인다.
  //  · A2 (바닥·땅): 타일 하나 = 2×3칸 덩어리. 윗줄 오른쪽 = 안쪽 모서리, 아래 2×2 = 테두리 묶음
  //  · A4 (벽): 짝수 행 = 벽 윗면(A2와 같은 모양), 홀수 행 = 벽 옆면(2×2, 안쪽 모서리 없음)
  drawAutoTile(rt, sheet, s, col, row, px, py, same) {
    const S = s.size, q = S / 2, sc = TILE / S;
    const bx = col * 2 * S;
    let by, wall = false;
    if (s.type === 'A2') by = row * 3 * S;
    else { by = Math.floor(row / 2) * 5 * S + (row % 2 ? 3 * S : 0); wall = row % 2 === 1; }
    const tex = this.textures.get('sheet_' + sheet);
    const parts = [
      [0, 0, same(-1, 0), same(0, -1), same(-1, -1), true, true],
      [1, 0, same(1, 0), same(0, -1), same(1, -1), false, true],
      [0, 1, same(-1, 0), same(0, 1), same(-1, 1), true, false],
      [1, 1, same(1, 0), same(0, 1), same(1, 1), false, false],
    ];
    for (const [qx, qy, h, v, diag, left, top] of parts) {
      let sx, sy;
      if (!wall && h && v && !diag) {          // 안쪽 모서리
        sx = bx + S + (left ? 0 : q); sy = by + (top ? 0 : q);
      } else {
        const c = left ? (h ? 2 : 0) : (h ? 1 : 3);
        const r = top ? (v ? 2 : 0) : (v ? 1 : 3);
        sx = bx + c * q; sy = by + (wall ? 0 : S) + r * q;
      }
      const name = `q${sx},${sy}`;
      if (!tex.has(name)) tex.add(name, 0, sx, sy, q, q);
      this.stamp.setTexture('sheet_' + sheet, name).setScale(sc);
      rt.draw(this.stamp, px + qx * q * sc, py + qy * q * sc);
    }
  }

  placeProp(p) {
    const d = DATA.props[p.prop];
    if (!d) { Loader.warn(`소품 "${p.prop}" 가 data/props.js 에 없습니다`); return; }
    const s = DATA.sheets[d.src];
    if (!s || !this.textures.exists('sheet_' + d.src)) { Loader.warn(`소품 "${p.prop}": 시트 "${d.src}" 가 없습니다`); return; }
    const tex = this.textures.get('sheet_' + d.src);
    const name = 'r' + d.rect.join(',');
    if (!tex.has(name)) tex.add(name, 0, ...d.rect);
    const sc = TILE / s.size;
    const [fw, fh] = d.foot || [1, 1];
    const [x, y] = p.at;
    const w = d.rect[2] * sc;
    const bottom = (y + fh) * TILE;
    const img = this.add.image(x * TILE + (fw * TILE - w) / 2, bottom, 'sheet_' + d.src, name).setOrigin(0, 1).setScale(sc);
    img.setDepth(d.flat ? -50 : d.wall ? -40 : bottom - 1);
    this.mapObjs.push(img);
    if (!d.flat && !d.wall) {
      for (let yy = y; yy < y + fh; yy++) for (let xx = x; xx < x + fw; xx++) if (this.solid[yy]) this.solid[yy][xx] = true;
    }
  }

  placePlayer(x, y, dir) {
    const p = this.player;
    p.x = x; p.y = y;
    if (dir) p.dir = dir;
    p.place(); p.refreshFrame();
    Object.assign(Game.state, { x, y, dir: p.dir });
  }

  // 조건이 바뀌면 NPC가 나타나거나 사라진다
  //  tint: { color, alpha, mode: "add" | "multiply" | "normal" }  또는 [{ if: "조건", color, alpha, mode }, …] (조건이 맞는 첫 것)
  refreshTint() {
    const list = [].concat(this.map && this.map.tint || []);
    const i = list.findIndex(t => Cond.test(t.if));
    if (i === this.tintKey) return;
    this.tintKey = i;
    if (this.tintObj) { this.tintObj.destroy(); this.tintObj = null; }
    const t = list[i];
    if (!t) return;
    const mode = { add: Phaser.BlendModes.ADD, multiply: Phaser.BlendModes.MULTIPLY, screen: Phaser.BlendModes.SCREEN }[t.mode] || Phaser.BlendModes.NORMAL;
    this.tintObj = this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, hexColor(t.color || '#000000'), t.alpha ?? 0.25)
      .setOrigin(0).setScrollFactor(0).setDepth(939000).setBlendMode(mode);
    this.mapObjs.push(this.tintObj);
  }

  refreshEvents() {
    this.refreshTint();
    for (const ev of this.evList || []) {
      const vis = Cond.test(ev.def.show);
      ev.visible = vis;
      if (vis && ev.def.sprite && !ev.actor) {
        ev.actor = new FieldActor(this, ev.def.sprite, ev.x, ev.y, ev.def.dir || 'down');
      } else if (!vis && ev.actor) {
        ev.x = ev.actor.x; ev.y = ev.actor.y;
        ev.actor.destroy(); ev.actor = null;
      }
      // mark: 바닥에 일렁이는 표시 ("curse" 주령의 기척, "goal" 목표, "sign" 조사할 것)
      if (vis && ev.def.mark && !ev.mark) ev.mark = this.makeMark(ev);
      else if (!vis && ev.mark) { ev.mark.destroy(); ev.mark = null; }
    }
  }

  makeMark(ev) {
    const colors = { curse: 0x9b4dff, goal: 0xff4d6a, sign: 0xffe27a };
    const c = colors[ev.def.mark] || hexColor(String(ev.def.mark).startsWith('#') ? ev.def.mark : '#9b4dff');
    const w = (ev.def.w || 1) * TILE, h = (ev.def.h || 1) * TILE;
    const cx = ev.x * TILE + w / 2, cy = ev.y * TILE + h / 2;
    const g = this.add.container(cx, cy).setDepth(cy + TILE / 2 - 2);
    const glow = this.add.ellipse(0, 10, w * 1.1, h * 0.55, c, 0.4);
    const core = this.add.ellipse(0, 10, w * 0.55, h * 0.28, c, 0.8);
    const wisp = this.add.ellipse(0, -6, w * 0.26, h * 0.6, c, 0.5);
    g.add([glow, core, wisp]);
    this.tweens.add({ targets: glow, scaleX: 1.25, scaleY: 1.25, alpha: 0.12, yoyo: true, repeat: -1, duration: 900 });
    this.tweens.add({ targets: wisp, y: -22, alpha: 0, repeat: -1, duration: 1300 });
    return g;
  }

  // ───────────── 충돌 ─────────────
  evPos(ev) { return ev.actor ? [ev.actor.x, ev.actor.y] : [ev.x, ev.y]; }

  eventsAt(x, y) {
    return (this.evList || []).filter(ev => {
      if (!ev.visible || !ev.def.at) return false;
      const [ex, ey] = this.evPos(ev);
      const w = ev.actor ? 1 : (ev.def.w || 1), h = ev.actor ? 1 : (ev.def.h || 1);
      return x >= ex && x < ex + w && y >= ey && y < ey + h;
    });
  }

  portalAt(x, y) {
    return this.portals.find(p => p.at[0] === x && p.at[1] === y && Cond.test(p.if));
  }

  inMap(x, y) { return x >= 0 && y >= 0 && x < this.mapW && y < this.mapH; }

  passable(x, y, mover) {
    if (!this.inMap(x, y)) return false;
    if (mover === this.player && this.portalAt(x, y)) return true;
    if (this.solid[y][x]) return false;
    if (mover === this.player && this.symbols && this.symbols.length && FieldSymbols.at(this, x, y)) return false;
    if (mover !== this.player && this.player.x === x && this.player.y === y) return false;
    for (const ev of this.eventsAt(x, y)) {
      if (ev.actor === mover) continue;
      if (ev.def.block || (ev.actor && !ev.def.through)) return false;
    }
    return true;
  }

  findOpenTile(map) {
    const rows = map.ground;
    for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[y].length; x++) {
      const d = Object.assign({}, DATA.tilesets[map.tileset] || {}, map.legend || {})[rows[y][x]];
      if (d && !d.solid) return [x, y];
    }
    return [1, 1];
  }

  // ───────────── 입력 ─────────────
  busy() {
    return this.transferring || ScriptPlayer.running || UI.busy() || Menu.open || Debug.open || !this.scene.isActive();
  }

  onKey(e) {
    if (UI.consumed(e) || this.busy() || e.repeat) return;
    const k = KEYMAP[e.code];
    // 방향키를 톡 눌러도 한 칸 (누르고 있으면 update 에서 계속 걸음)
    if (DIRS[k] && !this.player.moving) { this.tryMove(k); return; }
    if (k === 'ok') this.checkAction();
    else if (k === 'cancel') Menu.openMain();
    else if (DATA.config.stealth && e.code === DATA.config.stealth.key) FieldSymbols.toggleStealth(this);
    else if (e.code === 'F9' || e.code === 'Backquote') { e.preventDefault && e.preventDefault(); Debug.openMain(); }
  }

  inputDir() {
    const c = this.cursors;
    if (c.UP.isDown || c.W.isDown) return 'up';
    if (c.DOWN.isDown || c.S.isDown) return 'down';
    if (c.LEFT.isDown || c.A.isDown) return 'left';
    if (c.RIGHT.isDown || c.D.isDown) return 'right';
    return null;
  }

  update(time, delta) {
    if (!Game.state) return;
    if (this.frozen) { Game.state.playtime += delta / 1000; return; }
    this.updateSpace(delta);
    this.updateFloat(time);
    Game.state.playtime += delta / 1000;
    if (this.busy()) return;
    FieldSymbols.update(this, time);
    if (this.player.moving || this.symBusy) return;
    if (this.checkAuto()) return;
    const dir = this.inputDir();
    if (dir) this.tryMove(dir);
  }

  async tryMove(dir) {
    const p = this.player;
    const [dx, dy] = DIRS[dir];
    const nx = p.x + dx, ny = p.y + dy;
    if (!this.passable(nx, ny, p)) {
      p.face(dir);
      Game.state.dir = dir;
      // 맵의 적(심볼)에 부딪힘 → 전투
      const sym = FieldSymbols.at(this, nx, ny);
      if (sym) { FieldSymbols.contact(this, sym, 'player'); return; }
      // 부딪혀도 실행되는 이벤트 (touch)
      const ev = this.eventsAt(nx, ny).find(e => e.def.trigger === 'touch');
      if (ev) this.runEvent(ev);
      return;
    }
    const stealth = FieldSymbols.stealthOn() && FieldSymbols.canStealth();
    const frames = stealth ? (DATA.config.stealth.frames || 16) : (this.cursors.SHIFT.isDown || RunKey.held) ? DATA.config.dashFrames : DATA.config.moveFrames;
    await p.moveStep(dir, frames);
    Object.assign(Game.state, { x: p.x, y: p.y, dir: p.dir });
    this.afterStep();
  }

  afterStep() {
    const p = this.player;
    const portal = this.portalAt(p.x, p.y);
    if (portal) {
      this.warp(portal.to, portal.pos[0], portal.pos[1], portal.dir, { fade: true });
      return;
    }
    const ev = this.eventsAt(p.x, p.y).find(e => e.def.trigger === 'touch');
    if (ev) { this.runEvent(ev); return; }
    if (this.map.encounter) this.checkEncounter();
  }

  checkAction() {
    const p = this.player;
    if (p.moving) return;
    const [dx, dy] = DIRS[p.dir];
    const fx = p.x + dx, fy = p.y + dy;
    let ev = this.eventsAt(fx, fy).find(e => (e.def.trigger || 'action') === 'action');
    if (!ev) ev = this.eventsAt(p.x, p.y).find(e => (e.def.trigger || 'action') === 'action' && !e.actor);
    if (ev) this.runEvent(ev);
  }

  pageOf(ev) {
    const pages = ev.def.pages || (ev.def.run ? [{ run: ev.def.run }] : []);
    const i = pages.findIndex(pg => Cond.test(pg.if));
    return i < 0 ? null : { page: pages[i], index: i };
  }

  runEvent(ev) {
    const hit = this.pageOf(ev);
    if (!hit) return;
    if (ev.actor && ev.def.turn !== false && (ev.def.trigger || 'action') === 'action') ev.actor.faceToward(this.player.x, this.player.y);
    const pg = hit.page;
    if (pg.run) ScriptPlayer.play(pg.run, { event: ev });
    else if (pg.warp) this.warp(pg.warp[0], pg.warp[1], pg.warp[2], pg.warp[3], { fade: true });
  }

  // 자동 실행 이벤트: 맵에 들어올 때마다 페이지 하나당 한 번
  // (플래그가 바뀌었거나 30프레임마다만 조건을 다시 본다)
  checkAuto() {
    this.autoFrames = (this.autoFrames || 0) + 1;
    if (this.autoVer === Flags.ver && this.autoFrames < 30) return false;
    this.autoVer = Flags.ver; this.autoFrames = 0;
    for (const ev of this.evList || []) {
      if (!ev.visible || ev.def.trigger !== 'auto') continue;
      const hit = this.pageOf(ev);
      if (!hit) continue;
      const key = `${ev.def.id || ''}:${hit.index}`;
      if (this.autoGuard.has(key)) continue;
      this.autoGuard.add(key);
      this.runEvent(ev);
      return true;
    }
    return false;
  }

  // ───────────── 스크립트용 기능 ─────────────
  findActor(name, run) {
    if (name === 'player' || name === '주인공') return this.player;
    if ((name === 'this' || name === '이벤트') && run && run.event) return run.event.actor;
    const ev = (this.evList || []).find(e => e.actor && (e.def.id === name || e.def.name === name));
    return ev ? ev.actor : null;
  }

  async moveActor(a, L, frames) {
    const through = !!L.through;
    const stepTo = async dir => {
      const [dx, dy] = DIRS[dir];
      if (!through && !this.passable(a.x + dx, a.y + dy, a)) { a.face(dir); return; }
      await a.moveStep(dir, frames);
    };
    if (L.route) {
      for (const r of L.route) {
        const m = /^(up|down|left|right)(?:\*(\d+))?$/.exec(r);
        if (!m) { Loader.warn(`route 안의 "${r}" 를 모르겠습니다 (up/down/left/right, up*3)`); continue; }
        for (let i = 0; i < Number(m[2] || 1); i++) await stepTo(m[1]);
      }
    } else if (L.to) {
      const path = this.findPath(a, L.to[0], L.to[1], through);
      if (!path) {
        Loader.warn(`${L.move}: [${L.to}] 까지 길이 없어 순간이동합니다`);
        a.x = L.to[0]; a.y = L.to[1]; a.place();
      } else {
        for (const dir of path) await a.moveStep(dir, frames);
      }
    }
    if (a === this.player) Object.assign(Game.state, { x: a.x, y: a.y, dir: a.dir });
  }

  findPath(a, tx, ty, through) {
    if (a.x === tx && a.y === ty) return [];
    const key = (x, y) => x + ',' + y;
    const prev = new Map([[key(a.x, a.y), null]]);
    const q = [[a.x, a.y]];
    while (q.length) {
      const [x, y] = q.shift();
      for (const dir of ['up', 'down', 'left', 'right']) {
        const [dx, dy] = DIRS[dir];
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (prev.has(k)) continue;
        const goal = nx === tx && ny === ty;
        if (!this.inMap(nx, ny)) continue;
        if (!through && !goal && !this.passable(nx, ny, a)) continue;
        if (!through && goal && this.solid[ny][nx]) continue;
        prev.set(k, [key(x, y), dir]);
        if (goal) {
          const path = [];
          let cur = k;
          while (prev.get(cur)) { const [pk, d] = prev.get(cur); path.unshift(d); cur = pk; }
          return path;
        }
        q.push([nx, ny]);
      }
    }
    return null;
  }

  async warp(mapId, x, y, dir, opt = {}) {
    if (!DATA.maps[mapId]) { Loader.warn(`이동할 맵 "${mapId}" 가 없습니다`); return; }
    this.transferring = true;
    const wasFaded = this.faded;
    if (opt.fade && !wasFaded) await this.fade('out', 15);
    Object.assign(Game.state, { x, y, dir: dir || this.player.dir });
    this.loadMap(mapId);
    if (opt.fade && !wasFaded) await this.fade('in', 15);
    this.transferring = false;
  }

  fade(mode, frames, color) {
    const cam = this.cameras.main;
    const ms = Math.max(1, frames * 1000 / 60);
    // color: "white" / "#5a0010" 같은 색 글자 (없으면 검정)
    const hc = typeof color === 'string' && color[0] === '#' ? hexColor(color) : null;
    const [r, g, b] = color === 'white' ? [255, 255, 255] : hc !== null ? [(hc >> 16) & 255, (hc >> 8) & 255, hc & 255] : [0, 0, 0];
    // 앞의 페이드(예: wait: false 로 천천히 어두워지는 중)가 아직 진행 중이면 끊고 새로 시작
    // (그대로 두면 Phaser 가 새 페이드를 무시해 끝 신호가 오지 않음)
    if (cam.fadeEffect.isRunning) cam.fadeEffect.reset();
    return new Promise(resolve => {
      if (mode === 'out') {
        this.faded = true;
        cam.once('camerafadeoutcomplete', () => resolve());
        cam.fadeOut(ms, r, g, b);
      } else {
        if (!this.faded) { resolve(); return; }
        this.faded = false;
        cam.once('camerafadeincomplete', () => resolve());
        cam.fadeIn(ms, r, g, b);
      }
    });
  }

  // 정지: 모든 움직임·소리를 멈추고 화면을 바랜 정지 화면처럼 ({ freeze: true } / false)
  freeze(on) {
    this.frozen = on;
    if (on) {
      this.tweens.pauseAll();
      this.anims.pauseAll();
      this.sound.pauseAll();
      if (!this.freezeVeil) {
        const cam = this.cameras.main;
        this.freezeVeil = this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0x9a9488, 0.55).setOrigin(0).setScrollFactor(0).setDepth(9000);
        this.freezeVeil.setBlendMode(Phaser.BlendModes.MULTIPLY);
        this.freezeLine = this.add.rectangle(0, 0, SCREEN_W, SCREEN_H).setOrigin(0).setScrollFactor(0).setDepth(9001)
          .setStrokeStyle(6, 0xffffff, 0.25);
        cam.flash(200, 255, 255, 255);
      }
    } else {
      this.tweens.resumeAll();
      this.anims.resumeAll();
      this.sound.resumeAll();
      if (this.freezeVeil) { this.freezeVeil.destroy(); this.freezeLine.destroy(); this.freezeVeil = this.freezeLine = null; }
    }
  }

  shake(power, frames, wait = true) {
    const ms = frames * 1000 / 60;
    this.cameras.main.shake(ms, power / SCREEN_W);
    return wait ? this.wait(frames) : Promise.resolve();
  }

  wait(frames) {
    return new Promise(r => this.time.delayedCall(frames * 1000 / 60, r));
  }

  // 전투 (1단계에서는 임시 화면) → 1 승리 / 2 패배 / 3 도주
  runBattle(troop, opt = {}) {
    return new Promise(resolve => {
      this.scene.pause();
      this.scene.launch('Battle', { troop, opt, done: result => {
        this.scene.stop('Battle');
        this.scene.resume();
        resolve(result);
      } });
    });
  }

  // 패배: "의식이 멀어진다" (texts.defeat) → 마지막 저장 지점에서 다시
  async defeat() {
    await this.fade('out', 40, 'white');
    await UI.say({ text: DATA.texts.defeat });
    const slot = Save.lastSlot();
    if (slot && Save.load(slot)) {
      this.scene.restart();
    } else {
      // 저장한 적이 없으면 시작 지점(3장 밤에는 시부야 천막)으로 — data/config 의 defeatHome
      Party.healAll();
      Mission.abandon();   // 공백기 상태 복구, 게스트 빠짐
      const home = Mission.defeatHome();
      Object.assign(Game.state, { x: home.pos[0], y: home.pos[1], dir: home.dir });
      this.loadMap(home.map);
      await this.fade('in', 40, 'white');
    }
  }
}
