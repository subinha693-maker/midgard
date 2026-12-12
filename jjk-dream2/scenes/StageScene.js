// 잠입 필드: 맵 그리기, 레케 이동(은신 걸음·발소리), 적 시야·발각, 체술, 유암귀, 이벤트, 체크포인트.
// 대사 실행기(Script)가 부르는 함수들(moveActor, emote, camTo …)도 여기 있다. 전역 Stage 로 부른다.
var Stage = null;
const DROW = { down: 0, left: 1, right: 2, up: 3 };
const STEP_COL = [1, 0, 1, 2];   // 걷는 그림 순서 (가운데 → 왼발 → 가운데 → 오른발)

// "reke" / "npc_a:2" / "img:mud_small" → 그림 정보
function spriteInfo(s) {
  if (!s) return null;
  if (s.startsWith('img:')) return { img: s.slice(4) };
  const [sheet, idx] = s.split(':');
  const d = (DATA.assets.characters || {})[sheet];
  if (!d) { Loader.warn(`캐릭터 그림 "${sheet}" 가 data/assets.js 의 characters 에 없습니다`); return null; }
  return { tex: 'chr_' + sheet, cols: d.cols || 12, i: +(idx || 0) };
}

// ───────────── 맵 위의 인물 하나 (레케·NPC·사람 적) ─────────────
class Actor {
  constructor(scene, id, sprite, x, y, dir = 'down') {
    this.scene = scene; this.id = id; this.x = x; this.y = y; this.dir = dir;
    this.info = spriteInfo(sprite);
    this.stepN = 0; this.walkDist = 0;
    this.yOff = 0; this.zOff = 0;   // 그림을 위로 띄우기(천장의 몽식귀) / 겹침 순서 덤
    this.px = x * TILE + TILE / 2; this.py = y * TILE + TILE / 2;
    if (this.info && this.info.img) this.spr = scene.add.image(this.px, this.py + 8, this.info.img).setOrigin(0.5, 1);
    else if (this.info && scene.textures.exists(this.info.tex)) this.spr = scene.add.sprite(this.px, this.py + 16, this.info.tex, 0).setOrigin(0.5, 1);
    else this.spr = scene.add.rectangle(this.px, this.py + 16, 22, 30, 0x999999).setOrigin(0.5, 1);
    this.pose = 'stand';
    this.refresh();
  }
  frame() {
    const I = this.info;
    if (!I || I.img || !this.spr.setFrame) return;
    const row0 = Math.floor(I.i / 4) * 4, col0 = (I.i % 4) * 3;
    const f = (row0 + DROW[this.dir || 'down']) * I.cols + col0 + STEP_COL[this.stepN % 4];
    this.spr.setFrame(f);
  }
  refresh() {
    this.frame();
    const lying = this.pose === 'lie' || this.pose === 'fall';
    this.spr.setPosition(Math.round(this.px), Math.round(this.py + (this.info && this.info.img ? 8 : 16) - (lying ? 6 : 0) + this.yOff));
    this.spr.setDepth((lying ? this.py - 12 : this.py + 16) + this.zOff);
  }
  setPose(p) {
    this.pose = p;
    const s = this.spr, sc = this.scene;
    sc.tweens.killTweensOf(s);
    s.setAngle(0).setScale(1);
    if (p === 'lie') s.setAngle(this.dir === 'left' ? -90 : 90).setOrigin(0.5, 0.75);
    else if (p === 'fall') { s.setOrigin(0.5, 0.75); sc.tweens.add({ targets: s, angle: 90, duration: 380, ease: 'Quad.in' }); }
    else if (p === 'kneel' || p === 'crouch') s.setOrigin(0.5, 1).setScale(1, 0.78);
    else if (p === 'swell') { s.setOrigin(0.5, 1); sc.tweens.add({ targets: s, scaleX: 1.7, scaleY: 1.9, duration: 700, ease: 'Back.out' }); }
    else if (p === 'melt') { sc.tweens.add({ targets: s, scaleY: 0.1, alpha: 0, duration: 900 }); }
    else s.setOrigin(0.5, 1);
    this.refresh();
  }
}

class StageScene extends Phaser.Scene {
  constructor() { super('Stage'); }

  init(data) { this.args = data || {}; }

  create() {
    Stage = this;
    this.ready = false;
    this.busy = false;
    const C = DATA.config;
    this.stageId = this.args.stageId;
    this.stageDef = DATA.stages[this.stageId];
    if (!this.stageDef) { Loader.report(`스테이지 "${this.stageId}" 가 data/stages.js 에 없습니다`); return; }
    // 한 스테이지에 맵이 여럿일 수 있음 (stageDef.maps). 지금 맵 = mapId
    const snap = this.args.snapshot;
    this.mapId = this.args.mapId || (snap && snap.mapId) || this.stageDef.map;
    this.map = DATA.maps[this.mapId];
    if (!this.map) { Loader.report(`맵 "${this.mapId}" 가 없습니다 (data/maps, manifest 확인)`); return; }
    const M = this.map;
    this.legend = Object.assign({}, DATA.tiles.legend, M.legend || {});   // 맵마다 글자를 더 정할 수 있음
    this.W = M.w; this.H = M.h;
    this.ctime = 0;                 // 조작할 수 있을 때만 흐르는 시계 (초)
    this.flickerOff = false; this.flickerT = 0;
    this.lightMode = {};
    this.marks = [];                // 발자국
    this.puffs = []; this.puffT = 0;
    this.breathOn = true;
    this.decor = {};

    // 새로 시작이면 스테이지 기록 시작, 체크포인트면 그 상태로, 층 이동(cont)이면 기록을 그대로 이어서
    if (snap) this.applySnapshotState(snap);
    else if (this.args.cont && Game.run) { /* 층 이동: 기록·쿨타임 그대로 */ }
    else if (!Game.run || Game.run.stageId !== this.stageId || this.args.fresh || Game.run.finished) { Game.startRun(this.stageId); Game.stageStart = null; Game.lastCheckpoint = null; }

    this.buildGrid();
    this.drawMap();
    this.buildDecor();
    this.buildLights();

    // 밤의 어둠 + 그림자 칸 + 불빛 (캔버스 방식에서도 되는 겹치기)
    this.dark = this.add.rectangle(0, 0, this.W * TILE, this.H * TILE, hexColor(M.darkColor || '#05060c'), M.dark ?? C.nightDark).setOrigin(0).setDepth(5000);
    this.shadowG = this.add.graphics().setDepth(5001);
    this.drawShadows();
    this.coneG = this.add.graphics().setDepth(5003);
    this.eyeG = this.add.graphics().setDepth(5004);
    this.fxG = this.add.graphics().setDepth(5005);
    this.markG = this.add.graphics().setDepth(4);
    this.uiG = this.add.graphics().setDepth(6000);
    this.prompt = txt(this, 0, 0, '', 12, '#fff', { backgroundColor: '#000b', padding: { x: 5, y: 2 } }).setDepth(6002).setOrigin(0.5, 1).setVisible(false);
    this.prompt2 = txt(this, 0, 0, '', 12, '#ffd2d2', { backgroundColor: '#3a0008cc', padding: { x: 5, y: 2 } }).setDepth(6002).setOrigin(0.5, 1).setVisible(false);
    this.icons = [];

    // 인물
    this.actors = {};
    const start = this.args.at ? { at: this.args.at, dir: this.args.dir || 'down' } : (M.start || { at: [1, 1], dir: 'down' });
    this.reke = this.addActor('reke', DATA.actors.reke.sprite || 'reke', start.at[0], start.at[1], start.dir);
    this.reke.moving = null;
    for (const a of M.actors || []) {
      const ac = this.addActor(a.id, a.sprite, a.at[0], a.at[1], a.dir);
      ac.def = a;
      if (a.pose) ac.setPose(a.pose);
      if (a.hidden || (a.if && !Cond.test(a.if))) ac.spr.setVisible(false);
    }
    this.enemies = (M.enemies || []).map(d => {
      const e = new FieldEnemy(this, d);
      if (e.def.sprite) { e.actor = this.addActor(e.id, e.def.sprite, e.x, e.y, d.dir || 'down'); e.actor.enemy = e; }
      // 천장에 매달린 적(몽식귀): 그림을 위로 띄우고 앞에 그림 / 등에 매달린 적: 살짝 위
      if (e.actor && e.def.ceiling) { e.actor.yOff = -e.def.ceiling; e.actor.zOff = 400; }
      if (e.actor && e.def.ride) { e.actor.yOff = -16; e.actor.zOff = 4; }
      if (d.hidden) e.state = 'gone';
      if (e.waitSpawn) { e.state = 'gone'; if (e.actor) e.actor.spr.setVisible(false); }
      return e;
    });

    // 카메라
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.W * TILE, this.H * TILE);
    cam.startFollow(this.reke.spr, true, 0.2, 0.2, 0, 8);
    cam.setRoundPixels(true);

    // 눈
    this.snowN = this.map.snow ?? 2;
    this.snowRev = 0;
    this.flakes = [];
    this.snowG = this.add.graphics().setScrollFactor(0).setDepth(7000);
    this.makeFlakes();

    this.initExt();   // 스테이지 2·3 기능 (scenes/StageExt.js)
    if (snap) this.applySnapshotWorld(snap);
    else if (this.args.cont) this.loadMapState();

    UI.showYuanki(true);
    UI.alarm(false);
    Audio.bgm(this.stageDef.bgm || 'night');
    this.events.once('shutdown', () => { this.ready = false; this.shutdownExt(); if (Stage === this) Stage = null; UI.showYuanki(false); UI.alarm(false); TouchPad.releaseSneak(); FX.mono(false); });
    this.ready = true;
    Debug.applyTimeScale && Debug.applyTimeScale();

    // 시작
    if (this.args.cont) {
      // 층 이동: 대사(mapGo)가 기다리고 있으면 이어서, 아니면 밝게
      const done = StageScene.onMapReady; StageScene.onMapReady = null;
      if (done) done(); else UI.fade('in', 20);
      this.afterMapEnter();
    } else if (snap) {
      UI.hudStage(snap.hud || null);
      UI.setBlack(true); UI.fade('in', 30);
      UI.toast(`체크포인트에서 다시 — ${snap.label || ''}`);
    } else if (this.args.debugJump) {
      UI.setBlack(false);
      Debug.runJump(this.args.debugJump);
    } else if (this.stageDef.intro && !this.args.noIntro) {
      Script.run(this.stageDef.intro);
    } else UI.fade('in', 20);
    if (!this.args.cont) this.afterMapEnter();
  }

  addActor(id, sprite, x, y, dir) {
    const a = new Actor(this, id, sprite, x, y, dir);
    this.actors[id] = a;
    return a;
  }

  // ───────── 맵 ─────────
  buildGrid() {
    const M = this.map, L = this.legend;
    this.cell = [];
    this.solid = []; this.sight = []; this.shadow = []; this.flick = [];
    for (let y = 0; y < this.H; y++) {
      const row = M.tiles[y] || '';
      const srow = (M.shadow || [])[y] || '';
      this.cell.push([]); this.solid.push([]); this.sight.push([]); this.shadow.push([]); this.flick.push([]);
      for (let x = 0; x < this.W; x++) {
        const ch = row[x] || ' ';
        const d = L[ch] || L[' '];
        if (!L[ch]) Loader.warn(`맵 ${this.mapId} ${y}번째 줄 ${x}칸: "${ch}" 가 data/tiles.js legend 에 없습니다`);
        this.cell[y][x] = ch;
        this.solid[y][x] = !!d.solid;
        this.sight[y][x] = !!d.sight;
        const s = srow[x] || '.';
        this.shadow[y][x] = s === '#' || !!d.shadow;
        this.flick[y][x] = s === 'f';
      }
    }
  }

  drawMap() {
    const M = this.map, L = this.legend;
    const key = 'map_' + this.mapId;
    if (this.textures.exists(key)) this.textures.remove(key);
    const ct = this.textures.createCanvas(key, this.W * TILE, this.H * TILE);
    const ctx = ct.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, this.W * TILE, this.H * TILE);
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      const ch = this.cell[y][x], d = L[ch] || L[' '];
      const same = (dx, dy) => { const yy = y + dy, xx = x + dx; if (yy < 0 || yy >= this.H || xx < 0 || xx >= this.W) return true; const c2 = this.cell[yy][xx]; return c2 === ch || (d.joins || '').includes(c2); };
      for (const ref of [].concat(d.t || [])) this.drawTile(ctx, ref, x * TILE, y * TILE, same);
      if (d.color) { ctx.fillStyle = d.color; ctx.fillRect(x * TILE, y * TILE, TILE, TILE); }
      if (d.draw) this.drawExtra(ctx, d.draw, x * TILE, y * TILE, same);
    }
    // 바닥에 붙는 소품은 맵 그림에 바로
    this.propImgs = [];
    for (const p of M.props || []) this.placeProp(ctx, p);
    ct.refresh();
    this.add.image(0, 0, key).setOrigin(0).setDepth(0);
  }

  // "시트:열,행" 을 캔버스에 찍기. A3·A4 홀수줄은 벽 모양 자동 이음
  drawTile(ctx, ref, px, py, same) {
    const m = /^(\w+):(\d+),(\d+)$/.exec(ref);
    if (!m) { Loader.warn(`타일 지정 "${ref}" 형식이 틀렸습니다 (예: "mod:0,10")`); return; }
    const [, sheet, col, row] = m;
    const s = DATA.tiles.sheets[sheet];
    if (!s || !this.textures.exists('ts_' + sheet)) { Loader.warn(`타일 시트 "${sheet}" 가 없습니다`); return; }
    const img = this.textures.get('ts_' + sheet).getSourceImage();
    const S = s.size || 32;
    if (s.type === 'A3' || s.type === 'A4wall' || s.type === 'A4') {
      // 2×2 덩어리: 조각(16px)마다 이웃을 보고 모서리/가장자리/가운데를 고름 (안쪽 모서리 없음)
      //  A4(VX Ace 벽 시트): 행 짝수 = 벽 윗면(2×3 덩어리의 아래 2×2), 홀수 = 벽 앞면(2×2)
      const q = S / 2, bx = +col * 2 * S;
      const by = s.type === 'A4' ? (Math.floor(+row / 2) * 5 + (+row % 2 ? 3 : 1)) * S : +row * 2 * S;
      const parts = [[0, 0, same(-1, 0), same(0, -1), true, true], [1, 0, same(1, 0), same(0, -1), false, true],
        [0, 1, same(-1, 0), same(0, 1), true, false], [1, 1, same(1, 0), same(0, 1), false, false]];
      for (const [qx, qy, h, v, left, top] of parts) {
        const c = left ? (h ? 2 : 0) : (h ? 1 : 3);
        const r = top ? (v ? 2 : 0) : (v ? 1 : 3);
        ctx.drawImage(img, bx + c * q, by + r * q, q, q, px + qx * q * TILE / S, py + qy * q * TILE / S, q * TILE / S, q * TILE / S);
      }
      return;
    }
    ctx.drawImage(img, +col * S, +row * S, S, S, px, py, TILE, TILE);
  }

  // 그림 파일 없이 덧그리는 것: 난간·비상계단·갈라진 땅·반쯤 열린 셔터
  drawExtra(ctx, kind, px, py, same) {
    const T = TILE;
    if (kind === 'rail') {
      ctx.fillStyle = '#3c4048';
      const h = !same(-1, 0) && !same(1, 0) ? false : true;
      if (same(-1, 0) || same(1, 0)) { ctx.fillRect(px, py + 10, T, 3); ctx.fillRect(px, py + 20, T, 3); }
      if (same(0, -1) || same(0, 1)) { ctx.fillRect(px + 10, py, 3, T); ctx.fillRect(px + 19, py, 3, T); }
      ctx.fillStyle = '#5a606a'; ctx.fillRect(px + 13, py + 8, 6, 17);
    } else if (kind === 'stairs') {
      ctx.fillStyle = '#20242c'; ctx.fillRect(px + 2, py, T - 4, T);
      ctx.fillStyle = '#6a707c';
      for (let i = 2; i < T; i += 7) ctx.fillRect(px + 4, py + i, T - 8, 3);
      ctx.fillStyle = '#8a3a2a'; ctx.fillRect(px + 2, py, 2, T); ctx.fillRect(px + T - 4, py, 2, T);
    } else if (kind === 'crack') {
      ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px + 3, py + 8); ctx.lineTo(px + 12, py + 15); ctx.lineTo(px + 10, py + 22); ctx.lineTo(px + 22, py + 28); ctx.moveTo(px + 12, py + 15); ctx.lineTo(px + 26, py + 10); ctx.stroke();
    } else if (kind === 'shutter') {
      ctx.fillStyle = '#5c6068'; ctx.fillRect(px, py, T, 20);
      ctx.fillStyle = '#41444a'; for (let i = 2; i < 20; i += 4) ctx.fillRect(px, py + i, T, 1);
      ctx.fillStyle = '#0a0a0c'; ctx.fillRect(px, py + 20, T, 12);
    } else this.drawExtra2(ctx, kind, px, py, same);
  }

  // 스테이지 2·3 덧그림: 병원 창문·문, 장지문, 연못, 잔해, 빨래, 장막 …
  drawExtra2(ctx, kind, px, py, same) {
    const T = TILE, R = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(px + x, py + y, w, h); };
    switch (kind) {
      case 'window': R('#2a3440', 6, 6, T - 12, T - 14); R('#4a6a88', 8, 8, T - 16, T - 18); R('#c8d8e8', 6, T / 2 - 4, T - 12, 2); R('#c8d8e8', T / 2 - 1, 6, 2, T - 14); break;
      case 'hdoor': R('#b8b0a0', 6, 2, T - 12, T - 2); R('#8a8478', 8, 4, T - 16, T - 4); R('#ddd', T - 14, T / 2, 3, 6); R('#3a4a5a', 12, 8, T - 24, 8); break;
      case 'exitdoor': R('#7a8a80', 5, 2, T - 10, T - 2); R('#5a6a60', 7, 4, T - 14, T - 4); R('#2aff7a', 9, 6, T - 18, 7); R('#063', 12, 8, 6, 3); break;
      case 'glassdoor': ctx.fillStyle = 'rgba(140,190,220,0.45)'; ctx.fillRect(px + 2, py + 2, T - 4, T - 4); R('#c0c8d0', T / 2 - 1, 0, 2, T); R('#c0c8d0', 0, 0, T, 2); break;
      case 'pline': R('#d8d8c8', 2, 0, 3, T); break;
      case 'doorway': R('#8a8478', 0, 0, 4, T); R('#8a8478', T - 4, 0, 4, T); break;
      case 'stone': ctx.fillStyle = '#9a9890'; ctx.beginPath(); ctx.ellipse(px + T / 2, py + T / 2, T * 0.38, T * 0.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#b8b6ae'; ctx.beginPath(); ctx.ellipse(px + T / 2 - 3, py + T / 2 - 3, T * 0.25, T * 0.16, 0, 0, Math.PI * 2); ctx.fill(); break;
      case 'ice': ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + 4, py + 10); ctx.lineTo(px + 20, py + 18); ctx.lineTo(px + 28, py + 8); ctx.moveTo(px + 20, py + 18); ctx.lineTo(px + 16, py + 30); ctx.stroke(); if (!same(0, -1)) R('#6a8a96', 0, 0, T, 3); break;
      case 'shoji': R('#e8e0c8', 3, 2, T - 6, T - 2); ctx.fillStyle = '#6a4a2a'; for (let i = 0; i <= 3; i++) ctx.fillRect(px + 3 + i * (T - 8) / 3, py + 2, 2, T - 2); for (let j = 0; j <= 4; j++) ctx.fillRect(px + 3, py + 2 + j * (T - 4) / 4, T - 6, 2); break;
      case 'shojiopen': R('#e8e0c8', 0, 2, 6, T - 2); R('#6a4a2a', 0, 2, 2, T - 2); R('#6a4a2a', 5, 2, 2, T - 2); break;
      case 'fusuma': R('#d8ccb0', 2, 2, T - 4, T - 2); R('#5a3a22', 2, 2, T - 4, 3); R('#5a3a22', 2, T - 3, T - 4, 3); ctx.fillStyle = '#8aa0b8'; ctx.beginPath(); ctx.arc(px + T / 2, py + T / 2 + 2, 8, Math.PI, 0); ctx.fill(); R('#222', T - 9, T / 2, 3, 6); break;
      case 'iron': R('#4a4e56', 3, 2, T - 6, T - 2); R('#5c626c', 6, 5, T - 12, T - 8); R('#8a2a2a', T - 10, T / 2 - 2, 4, 4); ctx.fillStyle = '#3a3e46'; for (let i = 8; i < T - 4; i += 6) ctx.fillRect(px + 6, py + i, T - 12, 1); break;
      case 'slide': R('#9a7a50', 2, 2, T - 4, T - 2); R('#c8d8e0', 6, 6, T - 12, 10); R('#5a4028', T / 2 - 1, 2, 2, T - 2); break;
      case 'rubble': ctx.fillStyle = '#5a5650'; ctx.beginPath(); ctx.moveTo(px + 2, py + T - 2); ctx.lineTo(px + 8, py + 8); ctx.lineTo(px + 18, py + 14); ctx.lineTo(px + 24, py + 4); ctx.lineTo(px + T - 2, py + T - 2); ctx.fill(); R('#3a3834', 10, 18, 8, 6); R('#7a766e', 18, 22, 9, 5); break;
      case 'laundry': R('#5a4a3a', 2, 4, 3, T - 4); R('#5a4a3a', T - 5, 4, 3, T - 4); R('#3a3a3a', 0, 6, T, 2); R('#c8c0d8', 3, 8, T - 6, T - 12); R('#a8a0c0', 3, T - 8, T - 6, 4); ctx.fillStyle = 'rgba(220,240,255,0.6)'; ctx.fillRect(px + 6, py + 10, T - 12, 3); break;
      case 'veil': ctx.fillStyle = 'rgba(60,20,90,0.5)'; for (let i = 0; i < T; i += 6) ctx.fillRect(px + i, py, 2, T); break;
      case 'post': R('#3a2a1a', 8, 0, T - 16, T); R('#5a4028', 10, 2, T - 20, T - 2); R('#2a1a10', 6, 0, T - 12, 4); break;
      default: break;
    }
  }

  // 소품: rect = [열, 행, 너비, 높이] (칸). at = 그림 왼쪽 위 칸. foot = 아래쪽 몇 줄이 바닥에 닿는지
  placeProp(ctx, p) {
    const d = DATA.tiles.props[p.p];
    if (!d) { Loader.warn(`소품 "${p.p}" 가 data/tiles.js 의 props 에 없습니다`); return; }
    const s = DATA.tiles.sheets[d.src];
    if (!s || !this.textures.exists('ts_' + d.src)) { Loader.warn(`소품 "${p.p}": 시트 "${d.src}" 가 없습니다`); return; }
    const S = s.size || 32;
    const [c, r, w, h] = d.rect;
    const [x, y] = p.at;
    const img = this.textures.get('ts_' + d.src).getSourceImage();
    if (d.tall && !p.flat) {
      // 앞뒤가 있는 물건: 따로 그려서 인물과 겹침 순서를 맞춤
      const key = 'prop_' + p.p;
      if (!this.textures.exists(key)) {
        const ct = this.textures.createCanvas(key, w * TILE, h * TILE);
        const cx = ct.getContext(); cx.imageSmoothingEnabled = false;
        cx.drawImage(img, c * S, r * S, w * S, h * S, 0, 0, w * TILE, h * TILE);
        ct.refresh();
      }
      const im = this.add.image(x * TILE, (y + h) * TILE, key).setOrigin(0, 1).setDepth((y + h) * TILE - 2);
      this.propImgs.push(im);
    } else {
      ctx.drawImage(img, c * S, r * S, w * S, h * S, x * TILE, y * TILE, w * TILE, h * TILE);
    }
    const fh = d.foot === undefined ? h : d.foot;
    for (let yy = y + h - fh; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
      if (!this.solid[yy]) continue;
      if (d.solid !== false) this.solid[yy][xx] = true;
      if (d.sight) this.sight[yy][xx] = true;
      if (d.shadow) this.shadow[yy][xx] = true;
    }
  }

  // 맵 장식 (그림 파일이 없는 것을 도형으로): 전광판, 분필 원, 자동차…
  buildDecor() {
    for (const d of this.map.decor || []) {
      const X = d.at[0] * TILE, Y = d.at[1] * TILE;
      if (d.type === 'billboard') {
        const w = d.w * TILE, h = d.h * TILE;
        const g = this.add.graphics().setDepth(2);
        g.fillStyle(0x15181f, 1).fillRect(X - 4, Y - 4, w + 8, h + 8);
        g.fillStyle(0x3a4a66, 1).fillRect(X - 4, Y + h + 4, 6, 18).fillRect(X + w - 2, Y + h + 4, 6, 18);
        const scr = this.add.rectangle(X, Y, w, h, 0x0a2a55, 1).setOrigin(0).setDepth(2);
        const t = txt(this, X + 6, Y + h / 2, '', 12, '#d8ecff').setOrigin(0, 0.5).setDepth(3);
        const mask = this.make.graphics({ add: false }).fillRect(X, Y, w, h);
        t.setMask(mask.createGeometryMask());
        const glow = this.add.image(X + w / 2, Y + h / 2, 'light').setDepth(5002).setBlendMode(Phaser.BlendModes.ADD).setScale(w / 64, h / 48).setAlpha(0.35);
        this.decor[d.id] = { d, scr, t, glow, state: 'news', x: X, w };
        this.setDecor(d.id, 'news');
      } else if (d.type === 'chalk') {
        const g = this.add.graphics().setDepth(1);
        this.decor[d.id] = { d, g, state: 'show' };
        this.setDecor(d.id, 'show');
      } else if (d.type === 'tank') {
        // 녹슨 물탱크 (2×2칸) + 낙서
        const g = this.add.graphics().setDepth(Y + 2 * TILE - 2);
        g.fillStyle(0x4a3a32, 1).fillRoundedRect(X + 2, Y - 10, 60, 72, 10);
        g.fillStyle(0x6a4a3a, 1).fillRoundedRect(X + 6, Y - 6, 52, 18, 8);
        g.fillStyle(0x7a3a22, 0.6).fillRect(X + 10, Y + 20, 6, 30).fillRect(X + 40, Y + 26, 4, 22);
        g.lineStyle(1, 0xff8ab0, 0.8).strokeRect(X + 18, Y + 30, 28, 10);
        g.fillStyle(0xeeeeee, 0.9).fillRect(X + 4, Y - 12, 56, 4);
        this.decor[d.id] = { d, g };
      } else if (d.type === 'item') {
        const g = this.add.graphics().setDepth(2);
        g.fillStyle(0x2a1a10, 1).fillRect(X + 9, Y + 11, 16, 12);
        g.fillStyle(0xe8e0c8, 1).fillRect(X + 10, Y + 12, 14, 10);
        g.fillStyle(0x444444, 1).fillRect(X + 12, Y + 14, 9, 1).fillRect(X + 12, Y + 17, 7, 1);
        this.decor[d.id] = { d, g };
        if (d.hidden) g.setVisible(false);
      } else if (d.type === 'car') {
        const im = this.add.image(X, Y, 'car').setOrigin(0).setDepth(Y + 60);
        if (d.hidden) im.setVisible(false);
        this.decor[d.id] = { d, im };
      } else this.buildDecorExt(d, X, Y);   // 스테이지 2·3 장식 (scenes/StageExt.js)
    }
  }
  // 장식 상태 바꾸기 (대사 { decor: "billboard", state: "ad" })
  setDecor(id, state) {
    const o = this.decor[id];
    if (!o) { Loader.warn(`장식 "${id}" 가 맵에 없습니다`); return; }
    o.state = state;
    // 날아감 (빨간 리본): 위로 떠오르며 사라짐
    if (state === 'fly' && o.g) { this.tweens.add({ targets: [o.g].concat(o.t ? [o.t] : []), y: '-=140', x: '+=60', alpha: 0, angle: 40, duration: 1800, ease: 'Sine.in' }); return; }
    if (o.d.type === 'billboard') {
      const s = (o.d.states || {})[state] || {};
      o.scr.setFillStyle(hexColor(s.bg || '#0a2a55'));
      o.t.setText(s.text || '').setColor(s.color || '#d8ecff');
      o.t.x = o.x + o.w;
    } else if (o.im) o.im.setVisible(state !== 'hide');
    else if (o.d.type === 'chalk') {
      o.g.clear();
      if (state === 'hide') return;
      const X = o.d.at[0] * TILE + TILE / 2, Y = o.d.at[1] * TILE + TILE / 2, R = o.d.r || 22;
      const col = state === 'blood' ? 0x9a0a1a : 0xe8e4d8;
      o.g.lineStyle(2, col, 0.85).strokeCircle(X, Y, R);
      o.g.lineStyle(1, col, 0.6).strokeCircle(X, Y, R - 5);
      if (state === 'blood') o.g.fillStyle(0x6a0010, 0.55).fillEllipse(X - 30, Y - 6, 34, 16);
    }
    else if (o.g) { o.g.setVisible(state !== 'hide'); if (o.t) o.t.setVisible(state !== 'hide'); }
  }

  // 불빛: 더하기 섞기로 둥글게 밝힘
  buildLights() {
    this.lights = (this.map.lights || []).map(l => {
      const im = this.add.image(l.at[0] * TILE + TILE / 2, l.at[1] * TILE + TILE / 2, 'light')
        .setBlendMode(Phaser.BlendModes.ADD).setDepth(5002).setScale((l.r || 2) * TILE / 32).setAlpha(l.alpha ?? 0.5);
      if (l.color) im.setTint && im.setTint(hexColor(l.color));
      if (l.color && this.textures.exists('light_' + l.color.replace('#', ''))) im.setTexture('light_' + l.color.replace('#', ''));
      return Object.assign({ im, on: true }, l);
    });
  }

  drawShadows() {
    const g = this.shadowG, A = DATA.config.shadowAlpha;
    g.clear();
    g.fillStyle(0x000000, A);
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      if (this.isShadow(x, y) && !this.solid[y][x]) g.fillRect(x * TILE, y * TILE, TILE, TILE);
    }
  }

  // ───────── 칸 판정 ─────────
  inside(x, y) { return x >= 0 && y >= 0 && x < this.W && y < this.H; }
  blocksSight(x, y) { return !this.inside(x, y) || this.sight[y][x]; }
  isShadow(x, y) { return this.inside(x, y) && (this.shadow[y][x] || (this.flick[y][x] && this.flickerOff)); }
  actorAt(x, y, except) {
    for (const a of Object.values(this.actors)) {
      if (a === except || a === this.reke || a.enemy || !a.spr.visible || !(a.def && a.def.block)) continue;
      if (a.x === x && a.y === y) return a;
    }
    return null;
  }
  enemyAt(x, y, except) { return this.enemies.find(e => e !== except && e.occupies(x, y)); }
  passableForReke(x, y) {
    if (!this.inside(x, y) || this.solid[y][x]) return false;
    if (this.enemyAt(x, y)) return false;
    if (this.actorAt(x, y)) return false;
    return true;
  }
  passableFor(x, y, enemy) {
    if (!this.inside(x, y) || this.solid[y][x]) return false;
    if (this.enemyAt(x, y, enemy) || this.actorAt(x, y)) return false;
    const [rx, ry] = this.rekeTile();
    if (rx === x && ry === y) return false;
    return true;
  }
  rekeTile() {
    const r = this.reke, m = r.moving;
    if (m) return m.p < 0.5 ? m.from : m.to;
    return [r.x, r.y];
  }
  sneaking() { return Keys.isHeld('sneak'); }

  // ───────── 매 프레임 ─────────
  update(time, delta) {
    if (!this.ready) return;
    const dt = Math.min(delta, 50) / 1000;
    this.updateFlicker(dt);
    this.updateSnow(dt);
    const control = !Script.running && !UI.busy() && !this.busy && !Battle.active;
    if (control) {
      this.ctime += dt;
      Cooldown.tick(dt);
      this.handleInput(dt);
      this.updateEnemies(dt);
      this.updateExt(dt);
    }
    this.updateExtAlways(dt, control);
    this.updateReke(dt, control);
    for (const e of this.enemies) if (e.actor && !e.actor.scripted) this.syncEnemyActor(e);
    this.updatePuffs(dt, control);
    this.drawWorldUi(control);
  }

  syncEnemyActor(e) {
    const a = e.actor;
    if (!a) return;
    const moving = !!e.moving;
    if (e.state === 'gone') { a.spr.setVisible(false); return; }
    a.px = e.px; a.py = e.py; a.x = e.x; a.y = e.y;
    if (e.alive()) a.dir = e.facingDir();
    if (moving) { a.walkDist += 1; a.stepN = Math.floor(a.walkDist / 8) % 4; } else a.stepN = 0;
    a.refresh();
  }

  handleInput(dt) {
    if (Keys.take('cancel')) { this.openPause(); return; }
    if (Keys.take('takedown')) { this.tryTakedown(); return; }
    if (Keys.take('yuanki')) { this.tryYuanki(); return; }
    if (Keys.take('ok')) {
      // 쓰러진 사람 옆에서 확인 키 → 누르고 있는 동안 끌고 다님. 아니면 조사
      const body = !this.reke.moving && !this.checkEventAhead() && this.bodyNear();
      if (body) { this.startDrag(body); return; }
      this.tryCheck(); return;
    }
  }

  openPause() {
    Audio.sfx('select');
    this.scene.pause();
    this.scene.launch('Pause', { from: 'Stage' });
    this.scene.bringToTop('UI');
  }

  // 레케 걷기 (칸 단위)
  updateReke(dt, control) {
    const r = this.reke, C = DATA.config;
    if (r.scripted) return;
    if (r.moving) {
      const sneak = this.sneaking();
      const spd = C.walkSpeed * (sneak ? C.sneakSpeedRate : 1) * (this.drag ? C.dragSpeedRate : 1);
      r.moving.p += dt * spd;
      if (this.drag) this.dragFollow(Math.min(1, r.moving.p));
      const p = Math.min(1, r.moving.p);
      const [fx, fy] = r.moving.from, [tx, ty] = r.moving.to;
      r.px = (fx + (tx - fx) * p) * TILE + TILE / 2; r.py = (fy + (ty - fy) * p) * TILE + TILE / 2;
      r.walkDist += dt * spd * 4;
      r.stepN = Math.floor(r.walkDist) % 4;
      if (p >= 1) {
        r.x = tx; r.y = ty; r.moving = null;
        this.arrive(sneak);
        if (!control || Script.running || UI.busy() || this.busy) { r.stepN = 0; r.refresh(); return; }
      }
      r.refresh();
      if (r.moving) return;
    }
    if (!control) { if (r.stepN % 2) { r.stepN = 0; r.refresh(); } return; }
    const d = Keys.dirHeld();
    Keys.take('up', 'down', 'left', 'right');
    if (!d) { if (r.stepN !== 0) { r.stepN = 0; r.refresh(); } return; }
    r.dir = d;
    const [vx, vy] = DIR_VEC[d];
    const nx = r.x + vx, ny = r.y + vy;
    if (this.passableForReke(nx, ny)) {
      r.moving = { from: [r.x, r.y], to: [nx, ny], p: 0 };
      if (this.drag) this.dragStep(r.x, r.y);
    } else this.bumpInto(nx, ny);
    r.refresh();
  }

  // 한 칸 도착: 발소리 → 체크포인트 → 칸 이벤트
  arrive(sneak) {
    const r = this.reke, C = DATA.config;
    const dreamy = this.isDream(r.x, r.y);
    const rad = dreamy ? C.dreamFootstepRadius : C.footstepRadius;
    if (!sneak) {
      Audio.sfx(dreamy ? 'dreamstep' : 'step');
      if (dreamy) this.ripple(r.px, r.py, rad);
      // 몽유 환자: 듣는 범위(또는 꿈 칸 발소리) 안에서 그냥 걸으면 비명
      const w = this.enemies.find(e => e.alive() && e.def.sleepwalker && !e.frozen() && Math.hypot(e.x - r.x, e.y - r.y) <= Math.max(e.hearR(), dreamy ? rad : 0) + 0.01);
      if (w) { this.walkerScream(w); return; }
      for (const e of this.enemies) {
        if (!e.alive() || e.def.deaf || e.def.sleepwalker || e.blindNow()) continue;
        if (Math.hypot(e.x - r.x, e.y - r.y) <= rad + 0.01 && e.gauge < C.suspectAt) {
          e.gauge = Math.max(e.gauge, C.footstepGauge);
          e.lastSeen = [r.x, r.y];
          e.targetAngle = Stealth.angleTo(e.x, e.y, r.x, r.y);
          e.heard = true;
        }
      }
    }
    if (this.map.footprints !== false) this.marks.push({ x: r.px, y: r.py + 10, t: 0, sneak });
    // 체크포인트
    for (const cp of this.map.checkpoints || []) {
      if (this.inArea(cp, r.x, r.y) && (!Game.lastCheckpoint || Game.lastCheckpoint.id !== cp.id) && Cond.test(cp.if)) {
        this.saveCheckpoint(cp.id, { label: cp.label });
      }
    }
    // 칸 이벤트 (밟으면)
    for (const ev of this.map.events || []) {
      if ((ev.on || 'touch') !== 'touch') continue;
      if (!this.inArea(ev, r.x, r.y) || !Cond.test(ev.if)) continue;
      if (ev.once !== false && this.evDone(ev.id)) continue;
      if (ev.once !== false) this.setEvDone(ev.id);
      this.reke.stepN = 0; this.reke.refresh();
      if (ev.go) { this.goMap(ev.go); return; }
      Script.run(ev.script);
      return;
    }
    this.arriveExt();
  }

  inArea(o, x, y) {
    if (o.area) { const [x1, y1, x2, y2] = o.area; return x >= x1 && x <= x2 && y >= y1 && y <= y2; }
    if (o.at) { const list = Array.isArray(o.at[0]) ? o.at : [o.at]; return list.some(p => p[0] === x && p[1] === y); }
    return false;
  }
  evDone(id) { return !!(Flags.get('_이벤트') || {})[id]; }
  setEvDone(id) { Flags.set('_이벤트', Object.assign({}, Flags.get('_이벤트') || {}, { [id]: true })); }

  // 확인 키: 앞 칸(또는 선 칸)의 조사 이벤트
  checkEventAhead() {
    const r = this.reke, [vx, vy] = DIR_VEC[r.dir];
    const fx = r.x + vx, fy = r.y + vy;
    for (const ev of this.map.events || []) {
      if (ev.on !== 'check' || !Cond.test(ev.if)) continue;
      if (ev.once && this.evDone(ev.id)) continue;
      if (this.inArea(ev, fx, fy) || (ev.here && this.inArea(ev, r.x, r.y))) return ev;
    }
    return this.doorAhead(fx, fy);
  }
  tryCheck() {
    if (this.reke.moving) return;
    const ev = this.checkEventAhead();
    if (!ev) return;
    if (ev.door) { this.openDoor(ev.door); return; }
    if (ev.once) this.setEvDone(ev.id);
    if (ev.go) { this.goMap(ev.go); return; }
    Script.run(ev.script);
  }

  // ───────── 적 ─────────
  updateEnemies(dt) {
    const C = DATA.config, [rx, ry] = this.rekeTile();
    const shadow = this.isShadow(rx, ry), sneak = this.sneaking();
    this.checkSpawns();
    for (const e of this.enemies) {
      if (e.state === 'scattered') { this.updateScatter(e, dt); continue; }
      if (!e.alive()) continue;
      if (e.def.ride) this.followHost(e);
      e.update(dt);
      if (e.def.zone) { if (!Debug.ignore && e.inZone(rx, ry)) { this.detect(e); return; } continue; }
      if (e.blindNow()) { if (e.gauge > 0 && !e.def.sleepwalker) { e.gauge = Math.max(0, e.gauge - C.gaugeFall * dt); if (e.gauge < C.suspectAt && e.state === 'suspect') e.state = 'calm'; } continue; }
      const before = e.gauge;
      const seen = !Debug.ignore && Stealth.sees(this, e, rx, ry);
      if (seen) {
        const d = Math.hypot(rx - e.x, ry - e.y);
        e.gauge = Math.min(100, e.gauge + Stealth.riseRate(this, e, d, shadow, sneak) * dt);
        e.lastSeen = [rx, ry];
      } else {
        e.gauge = Math.max(0, e.gauge - C.gaugeFall * dt);
        if (e.alertUntil > this.ctime) e.gauge = Math.max(e.gauge, C.suspectAt);
        if (e.gauge < C.suspectAt) e.heard = false;
      }
      // 쓰러진 몸을 봄 → 의심
      if (C.bodyDetection) {
        for (const b of this.enemies) {
          if (b === e || (b.state !== 'down' && b.state !== 'dead') || b.def.noBody || e.noticed.has(b.id)) continue;
          if (this.isShadow(b.x, b.y)) continue;   // 그림자 칸에 눕힌 몸은 안 보임
          if (Stealth.sees(this, e, b.x, b.y)) {
            e.noticed.add(b.id);
            e.gauge = Math.max(e.gauge, C.suspectAt + 10);
            e.lastSeen = [b.x, b.y];
            this.emote(e.id, '?', { wait: false });
          }
        }
      }
      // 상태 변화
      const prev = e.state;
      e.state = e.gauge >= 100 ? 'alert' : e.gauge >= C.suspectAt ? 'suspect' : 'calm';
      if (prev === 'calm' && e.state === 'suspect') {
        Audio.sfx('suspect');
        this.shareSuspicion(e);
        if (this.runHook('gaugeHalf', e)) return;
      }
      if (e.state === 'alert' && prev !== 'alert') { this.detect(e); return; }
      if (prev === 'suspect' && e.state === 'calm' && before >= C.suspectAt) { if (this.runHook('gaugeDrop', e)) return; }
    }
  }

  // 스테이지 훅 (data/stages.js 의 hooks): 처음 한 번만 장면 실행
  runHook(name, e) {
    const h = (this.stageDef.hooks || {})[name];
    if (!h || (h.enemies && !h.enemies.includes(e.id)) || Flags.get('훅_' + name)) return false;
    if (h.if && !Cond.test(h.if)) return false;
    Flags.set('훅_' + name, true);
    this.hookEnemy = e;
    Script.run(h.script);
    return true;
  }
  resolveEnemy(id) { if (id === '@hook') return this.hookEnemy; return this.enemies.find(e => e.id === id); }

  // 발각! → 전투 / 표적 도주 / 장면
  async detect(e) {
    const C = DATA.config;
    this.busy = true;
    e.gauge = 100; e.state = 'alert';
    Game.run.detections++;
    this.reke.moving = null; this.reke.stepN = 0; this.reke.refresh();
    Audio.sfx('found');
    this.emote(e.id, '!', { wait: false });
    UI.alarm(true); Audio.sfx('alarm');
    this.cameras.main.shake(200, 0.004);
    await UI.hudFlash('발각', { hold: 500 });
    this.detectedBy = e;
    this.hookEnemy = e;
    if (this.drag) this.dropDrag();
    if (e.def.onDetect) { this.busy = false; await Script.run(e.def.onDetect); return; }
    // 일반인(경비원 등)에게 들킴: 싸울 수 없으니 실패 (onDetect 가 없을 때)
    if (e.def.civilian) { this.busy = false; this.fail('caught'); return; }
    const target = this.enemies.find(t => t.def.target && t.alive());
    const near = o => Math.hypot(o.x - e.x, o.y - e.y) <= C.alarmRadius;
    if (e.def.target || e.def.alertsTarget || (target && near(target))) { this.busy = false; await this.targetFlees(target); return; }
    const group = this.enemies.filter(o => o.alive() && (o === e || near(o)) && !o.def.noBattle && !o.def.civilian);
    await this.fightGroup(group, e);
  }

  // 필드의 적 무리와 전투 → 이기면 쓰러뜨리고 근처 적은 한동안 의심 상태. (일반인은 끼지 않음)
  async fightGroup(group, center, opts = {}) {
    const C = DATA.config;
    this.busy = true;
    if (!group.length) { UI.alarm(false); this.busy = false; return 1; }
    // 일반인이 가까이 있으면 휘말림 (config.civilianHarmRadius, 0 이면 끔)
    if (C.civilianHarmRadius > 0 && this.enemies.some(o => o.alive() && o.def.civilian && Math.hypot(o.x - center.x, o.y - center.y) <= C.civilianHarmRadius)) {
      this.busy = false; Game.harmCivilian(); return 2;
    }
    const spec = opts.troop || group.map(o => ({ enemy: o.def.battleEnemy || o.def.enemy, fieldId: o.id }));
    const r = await Battle.start(spec, { field: true, forced: !!opts.forced });
    if (r === 3) { this.busy = false; Game.harmCivilian(true); return r; }
    if (r === 2) { this.busy = false; this.fail('battle'); return r; }
    for (const o of group) { o.state = o.def.human ? 'down' : 'dead'; o.gauge = 0; if (o.actor) o.actor.setPose(o.def.human ? 'lie' : 'melt'); }
    UI.alarm(false);
    const [rx, ry] = this.rekeTile();
    for (const o of this.enemies) {
      if (!o.alive() || o.def.civilian || Math.hypot(o.x - center.x, o.y - center.y) > C.alarmRadius * 2) continue;
      o.alertUntil = this.ctime + C.alertDuration;
      o.gauge = Math.max(o.gauge, C.suspectAt); o.state = 'suspect';
      o.lastSeen = [rx, ry];
    }
    this.afterFieldBattle(center);
    this.busy = false;
    return r;
  }

  // 표적이 눈치채고 도망 → 실패
  async targetFlees(target) {
    if (this.stageDef.onTargetFlee) { await Script.run(this.stageDef.onTargetFlee); return; }
    if (target && target.actor) {
      this.emote(target.id, '!', { wait: false });
      await UI.wait(30);
      target.state = 'fled';
      target.actor.spr.setVisible(false);
    }
    this.fail('fled');
  }

  // ───────── 체술 ─────────
  // 옆 칸(상하좌우)의 사람 적 중 하나. ok: 등 뒤이고 그 적의 시야 밖
  takedownTarget() {
    const r = this.reke;
    if (r.moving) return null;
    let best = null;
    for (const e of this.enemies) {
      if (!e.alive() || e.moving) continue;
      if (Math.abs(e.x - r.x) + Math.abs(e.y - r.y) !== 1) continue;
      // 몽유 환자: 버튼 안내는 뜨지만 누르면 손을 거둠 (한 번 거두면 안내도 사라짐)
      if (e.def.sleepwalker) { if (!e.refused && !best) best = { e, ok: true, refuse: true }; continue; }
      if (!(e.def.human || e.def.takedownable) || e.def.noTakedown) continue;
      const [fx, fy] = DIR_VEC[e.facingDir()];
      const behind = r.x === e.x - fx && r.y === e.y - fy;
      const ok = (behind || e.blindNow()) && !Stealth.sees(this, e, r.x, r.y);
      if (!best || best.refuse || (ok && !best.ok)) best = { e, ok };
    }
    return best;
  }
  async tryTakedown() {
    const t = this.takedownTarget();
    if (!t) { return; }
    const e = t.e, r = this.reke;
    r.dir = Stealth.dirToward(r.x, r.y, e.x, e.y); r.refresh();
    if (t.refuse) { e.refused = true; this.hookEnemy = e; if (e.def.onTakedown) await Script.run(e.def.onTakedown); return; }
    if (!t.ok) {
      // 정면·시야 안: 실패 → 즉시 발각
      this.cameras.main.shake(120, 0.003);
      if (e.def.onTakedownFail) { this.busy = true; e.gauge = 100; e.state = 'alert'; Game.run.detections++; this.busy = false; await Script.run(e.def.onTakedownFail); return; }
      e.gauge = 100;
      e.lastSeen = [r.x, r.y];
      return;   // 다음 프레임에 발각 처리
    }
    this.busy = true;
    const ox = r.spr.x, oy = r.spr.y;
    this.tweens.add({ targets: r.spr, x: ox + (e.px - r.px) * 0.35, y: oy + (e.py - r.py) * 0.35, duration: 70, yoyo: true });
    await UI.wait(5);
    Audio.sfx('chop');
    if (e.def.scatter) {
      // 분신: 쓰러지지 않고 잠깐 흩어졌다가 다시 모임
      this.scatterClone(e);
      await UI.wait(22);
      this.busy = false;
      return;
    }
    e.state = 'down'; e.gauge = 0;
    if (e.actor) e.actor.setPose('lie');
    Game.run.takedowns++;
    this.lastDown = e;
    await UI.wait(22);
    this.busy = false;
    this.hookEnemy = e;
    if (e.def.onTakedown) Script.run(e.def.onTakedown);
  }

  // ───────── 유암귀 ─────────
  yuankiTarget() {
    if (!Cooldown.ready() || this.reke.moving) return null;
    const only = this.stageDef.yuankiOnly;
    const r = this.reke, R = DATA.config.yuankiRange;
    let best = null, bd = 99;
    for (const e of this.enemies) {
      // 일반인·몽유 환자에게는 표식이 절대 뜨지 않음
      if (!e.alive() || e.gauge >= 100 || e.def.noYuanki || e.def.civilian || e.def.sleepwalker || e.def.zone) continue;
      if (only && !only.includes(e.id)) continue;
      // 천장의 몽식귀: 정해진 칸(머리맡)에서만
      if (e.def.yuankiFrom) { if (e.def.yuankiFrom.some(p => p[0] === r.x && p[1] === r.y)) { best = e; bd = 0; } continue; }
      const d = Math.hypot(e.x - r.x, e.y - r.y);
      if (d <= R + 0.01 && d < bd) { best = e; bd = d; }
    }
    return best;
  }
  async tryYuanki() {
    const e = this.yuankiTarget();
    if (!e) { if (!Cooldown.ready()) { Audio.sfx('buzz'); UI.toast(`유암귀는 아직 쓸 수 없다 — ${Cooldown.text()}`, 1500); } return; }
    await this.yuankiSequence(e);
  }

  // 연출 (전부 합쳐 2초 안쪽): 흑백·무음 → 눈과 붉은 실 → 컷인 → 색 복귀, 반대편 칸, 쓰러짐
  async yuankiSequence(e) {
    const C = DATA.config, r = this.reke, cam = this.cameras.main;
    this.busy = true;
    r.dir = Stealth.dirToward(r.x, r.y, e.x, e.y); r.refresh();
    Audio.stopBgm();
    Audio.sfx('hiss');
    FX.mono(true);
    await UI.wait(2);
    Audio.mute(true);
    const sx = () => r.px - cam.scrollX, sy = () => r.py - cam.scrollY;
    const tx = e.px - cam.scrollX, ty = e.py - cam.scrollY + (e.actor ? e.actor.yOff * 0.6 : 0);
    const eyeOff = { down: [0, -14], up: [0, -16], left: [-3, -14], right: [3, -14] }[r.dir];
    // 1·2. 눈만 색 + 붉은 실
    const eyes = (ctx, t, a = 1) => {
      ctx.save(); ctx.globalAlpha = a;
      const x = sx() + eyeOff[0], y = sy() + eyeOff[1];
      ctx.shadowColor = '#4aa0ff'; ctx.shadowBlur = 8; ctx.fillStyle = '#4aa8ff';
      if (r.dir !== 'up') { ctx.fillRect(x - 5, y, 3, 3); ctx.fillRect(x + 2, y, 3, 3); }
      ctx.restore();
    };
    await FX.add((ctx, t) => eyes(ctx, t), C.yuankiMonoSec);
    await FX.add((ctx, t) => {
      eyes(ctx, t);
      const p = Math.min(1, t / (C.yuankiThreadSec * 0.7));
      const x0 = sx() + (DIR_VEC[r.dir][0] * 8), y0 = sy() + 2;
      ctx.save();
      ctx.strokeStyle = '#ff1a2e'; ctx.lineWidth = 2; ctx.shadowColor = '#ff0020'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (tx - x0) * p, y0 + (ty - 10 - y0) * p); ctx.stroke();
      ctx.restore();
    }, C.yuankiThreadSec);
    // 3. 컷인
    Audio.mute(false); Audio.sfx('slash'); Audio.mute(true);
    await UI.cutin('yuanki', { time: C.yuankiCutinSec });
    // 4. 색 복귀 + 반대편
    const [ox, oy] = e.def.yuankiFrom ? [r.x, r.y] : this.oppositeTile(e);
    r.x = ox; r.y = oy; r.px = ox * TILE + TILE / 2; r.py = oy * TILE + TILE / 2;
    r.dir = Stealth.dirToward(e.x, e.y, ox, oy);
    r.refresh();
    FX.mono(false);
    Audio.mute(false);
    cam.flash(120, 255, 40, 60);
    Cooldown.start();
    e.state = 'dead'; e.gauge = 0;
    if (e.def.target) Game.run.killed[e.id] = '유암귀';
    else Game.run.yuankiUsed = (Game.run.yuankiUsed || 0) + 1;
    this.busy = false;
    if (e.def.onKill) { this.hookEnemy = e; await Script.run(e.def.onKill); }
    else {
      if (e.actor) e.actor.setPose('fall');
      Audio.bgm(this.stageDef.bgm || 'night');
    }
  }
  // 표적 너머의 빈 칸 (레케 → 표적 방향으로 가장 멀리 있는 이웃 칸)
  oppositeTile(e) {
    const r = this.reke, vx = e.x - r.x, vy = e.y - r.y;
    let best = null, bs = -99;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const x = e.x + dx, y = e.y + dy;
      if (!this.inside(x, y) || this.solid[y][x] || this.enemyAt(x, y, e) || this.actorAt(x, y)) continue;
      const s = dx * vx + dy * vy - (dx && dy ? 0.3 : 0);
      if (s > bs) { bs = s; best = [x, y]; }
    }
    return best || [r.x, r.y];
  }

  // ───────── 화면 위 표시 (시야·게이지·안내) ─────────
  drawWorldUi(control) {
    const g = this.coneG, ug = this.uiG, eg = this.eyeG, C = DATA.config;
    g.clear(); ug.clear(); eg.clear();
    const show = Debug.showVision !== false;
    this.drawExtUnder(g, ug);
    for (const e of this.enemies) {
      if (!e.alive() || e.def.zone) continue;
      if (show && !e.blindNow()) {
        const pts = Stealth.conePoints(this, e);
        const col = e.state === 'alert' ? 0xff2030 : e.state === 'suspect' ? 0xff7a30 : 0xff2a3a;
        g.fillStyle(col, e.state === 'calm' ? 0.2 : 0.3);
        g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
        g.closePath(); g.fillPath();
      }
      if (e.def.eye) this.drawEye(eg, e);
      // 게이지
      const hx = e.px, hy = e.py - (e.def.eye ? 18 : 34) + (e.actor ? e.actor.yOff : 0);
      if (e.gauge > 0.5 || e.state !== 'calm') {
        const col = e.state === 'alert' ? 0xff2a3a : e.state === 'suspect' ? 0xffd23a : 0xffffff;
        ug.fillStyle(0x000000, 0.7).fillRect(hx - 13, hy - 1, 26, 6);
        ug.fillStyle(col, 1).fillRect(hx - 12, hy, 24 * Math.min(1, e.gauge / 100), 4);
        if (e.state !== 'calm') this.drawMark(ug, hx, hy - 14, e.state === 'alert' ? '!' : '?');
      }
    }
    // 표적 표식
    for (const e of this.enemies) {
      if (!e.alive() || !e.def.target || !Flags.get(this.stageDef.targetMarkFlag || '표적표시')) continue;
      const y = e.py - 46 + Math.sin(this.ctime * 4) * 2 + (e.actor ? e.actor.yOff : 0);
      ug.fillStyle(0xff1a2e, 0.95).fillTriangle(e.px - 6, y - 8, e.px + 6, y - 8, e.px, y);
    }
    // 안내 (체술·유암귀·조사)
    let take = null, yt = null, chk = null;
    if (control) {
      const t = this.takedownTarget();
      take = t && t.ok ? t.e : null;
      if (this.drag) take = null;
      yt = this.yuankiTarget();
      chk = this.checkEventAhead();
    }
    const tp = TouchPad.on;
    if (yt) {
      const oy = yt.actor ? yt.actor.yOff : 0;
      const y = yt.py - 52 + oy;
      ug.lineStyle(2, 0xff2a3a, 1).strokeCircle(yt.px, yt.py - 10 + oy, 18 + Math.sin(this.ctime * 8) * 2);
      this.prompt2.setText(tp ? '유암귀 ▶' : 'X  유암귀').setPosition(yt.px, y).setVisible(true);
    } else this.prompt2.setVisible(false);
    if (take) this.prompt.setText(tp ? '체술 ▶' : 'Z  체술').setPosition(take.px, take.py - 40).setVisible(true);
    else if (chk) this.prompt.setText(tp ? `확인: ${chk.door ? '문 열기' : '조사'}` : `Enter  ${chk.door ? '문 열기' : '조사'}`).setPosition(this.reke.px, this.reke.py - 36).setVisible(true);
    else if (control && this.drag) this.prompt.setText(tp ? '확인을 떼면 내려놓음' : 'Enter 를 떼면 내려놓음').setPosition(this.reke.px, this.reke.py - 36).setVisible(true);
    else if (control && !this.reke.moving && this.bodyNear()) this.prompt.setText(tp ? '확인 꾹: 끌기' : 'Enter 꾹  끌기').setPosition(this.reke.px, this.reke.py - 36).setVisible(true);
    else this.prompt.setVisible(false);
    TouchPad.hint({ field: control, take: !!take, yuan: yt ? 'lit' : (Cooldown.ready() ? 'ready' : 'cool'), yuanText: Cooldown.text() });
    // 발자국
    const mg = this.markG; mg.clear();
    this.marks = this.marks.filter(m => (m.t += 1 / 60) < 12);
    for (const m of this.marks) { mg.fillStyle(0x9aa4b4, 0.35 * (1 - m.t / 12)); mg.fillEllipse(m.x - 3, m.y, 4, 3); mg.fillEllipse(m.x + 3, m.y - 2, 4, 3); }
    // 감정 표시 위치
    for (const ic of this.icons) { const a = this.actors[ic.id] || this.reke; const e = this.resolveEnemy(ic.id); const x = e ? e.px : a.px, y = e ? e.py + (e.actor ? e.actor.yOff : 0) : a.py; ic.t.setPosition(x, y - (e && e.def.eye ? 18 : 40) - ic.k); }
    this.drawExtOver(ug, control);
  }
  drawMark(g, x, y, ch) {
    const col = ch === '!' ? 0xff2a3a : 0xffd23a;
    g.fillStyle(0x000000, 0.8).fillCircle(x, y, 8);
    g.fillStyle(col, 1).fillCircle(x, y, 7);
    g.fillStyle(0x000000, 1);
    if (ch === '!') { g.fillRect(x - 1, y - 5, 2, 6); g.fillRect(x - 1, y + 2, 2, 2); }
    else { g.fillRect(x - 3, y - 5, 6, 2); g.fillRect(x + 1, y - 4, 2, 4); g.fillRect(x - 1, y - 1, 2, 2); g.fillRect(x - 1, y + 2, 2, 2); }
  }
  // 벽에 붙은 눈알 주령 (그림 대신 도형)
  drawEye(g, e) {
    const x = e.px, y = e.py, a = e.angle * Math.PI / 180;
    const blink = (Math.floor(this.ctime * 10 + e.x * 7) % 47) === 0;
    const big = e.state === 'calm' ? 0 : e.state === 'suspect' ? 1.5 : 3;
    g.fillStyle(0x2a0a10, 0.9).fillEllipse(x, y, 26, 18);
    if (blink) { g.fillStyle(0xd8c8c8, 1).fillRect(x - 10, y, 20, 2); return; }
    g.fillStyle(0xf2ece0, 1).fillEllipse(x, y, 22, 14 + big);
    const ix = x + Math.cos(a) * 4, iy = y + Math.sin(a) * 2.5;
    g.fillStyle(0xc01428, 1).fillCircle(ix, iy, 5 + big * 0.4);
    g.fillStyle(0x000000, 1).fillCircle(ix, iy, 2 + big * 0.7);
    g.lineStyle(1, 0x7a1a20, 0.8).strokeEllipse(x, y, 22, 14 + big);
  }

  // ───────── 형광등·가로등 깜빡임 ─────────
  updateFlicker(dt) {
    const C = DATA.config;
    this.flickerT += dt;
    const period = C.flickerSec, offDur = C.flickerOffSec;
    const ph = this.flickerT % period;
    let off = ph > period - offDur || (ph > period - offDur - 0.35 && ph < period - offDur - 0.25);
    if (this.flickForce === 'on') off = false;
    if (this.flickForce === 'off') off = true;
    if (off !== this.flickerOff) { this.flickerOff = off; this.drawShadows(); }
    for (const l of this.lights) {
      const mode = this.lightMode[l.id] || (l.flicker ? 'flicker' : 'on');
      let on = mode === 'on' || (mode === 'flicker' && !(l.flicker === 'fluor' ? off : (Math.floor(this.flickerT * 9) % 13 === 0)));
      if (mode === 'off') on = false;
      l.im.setVisible(on);
    }
    // 전광판 글 흐름
    for (const o of Object.values(this.decor)) if (o.t) { o.t.x -= dt * 40; if (o.t.x < o.x - o.t.width) o.t.x = o.x + o.w; }
  }
  lamp(id, mode) {
    if (id === 'fluor' || id === '형광등') { this.flickForce = mode === 'flicker' ? null : mode; return; }
    this.lightMode[id] = mode;
  }

  // ───────── 눈 ─────────
  makeFlakes() {
    const n = DATA.config.mobile ? 50 : 90;
    for (let i = 0; i < n; i++) this.flakes.push({ x: Math.random() * SCREEN_W, y: Math.random() * SCREEN_H, s: 0.5 + Math.random() * 1.5, w: Math.random() * 6.28 });
  }
  updateSnow(dt) {
    const g = this.snowG; g.clear();
    if (this.snowN <= 0) return;
    const cam = this.cameras.main;
    const k = this.snowN / 2;
    const rev = this.snowRev > 0;
    if (rev) this.snowRev -= dt;
    const dx = cam.scrollX - (this.lastCX ?? cam.scrollX), dy = cam.scrollY - (this.lastCY ?? cam.scrollY);
    this.lastCX = cam.scrollX; this.lastCY = cam.scrollY;
    const count = Math.floor(this.flakes.length * Math.min(1, k));
    g.fillStyle(0xffffff, 0.8);
    for (let i = 0; i < count; i++) {
      const f = this.flakes[i];
      f.w += dt * 2;
      f.y += (rev ? -1.4 : 1) * dt * (18 + f.s * 16) * Math.max(0.7, k) - dy;
      f.x += Math.sin(f.w) * dt * 10 - dx;
      if (f.y > SCREEN_H + 4) f.y -= SCREEN_H + 8; if (f.y < -4) f.y += SCREEN_H + 8;
      if (f.x > SCREEN_W + 4) f.x -= SCREEN_W + 8; if (f.x < -4) f.x += SCREEN_W + 8;
      g.fillRect(f.x, f.y, f.s + 0.6, f.s + 0.6);
    }
  }
  // 대사 { snow: 3 } 세기 / { snow: 2, reverse: 40 } 잠깐 거꾸로(프레임)
  async snowMode(n, a = {}) {
    if (typeof n === 'number') this.snowN = n;
    if (a.reverse) { this.snowRev = a.reverse / 60; if (a.wait !== false) await UI.wait(a.reverse); }
  }

  // 레케의 하얀 입김 (숨을 멈추면 사라짐)
  updatePuffs(dt) {
    const g = this.fxG; g.clear();
    this.puffT += dt;
    if (this.breathOn && this.puffT > 2.4 && this.reke.spr.visible) {
      this.puffT = 0;
      const [vx] = DIR_VEC[this.reke.dir];
      this.puffs.push({ x: this.reke.px + vx * 6, y: this.reke.py - 10, t: 0 });
    }
    this.puffs = this.puffs.filter(p => (p.t += dt) < 1.2);
    for (const p of this.puffs) { g.fillStyle(0xffffff, 0.35 * (1 - p.t / 1.2)); g.fillCircle(p.x + p.t * 4, p.y - p.t * 8, 2 + p.t * 4); }
  }

  // ───────── 대사 실행기가 부르는 것 ─────────
  actorOf(id) {
    const e = this.resolveEnemy(id);
    if (e && e.actor) return e.actor;
    const a = this.actors[id === '레케' ? 'reke' : id];
    if (!a && !e) Loader.warn(`인물 "${id}" 가 이 맵에 없습니다`);
    return a || null;
  }
  // { move: "salaryman", to: [3, 14] } 또는 { move: "reke", path: ["up", 2, "left", 3] }, speed: 칸/초
  moveActor(id, a) {
    const ac = this.actorOf(id);
    if (!ac) return Promise.resolve();
    const e = ac.enemy || null;
    let steps = [];
    let cx = ac.x, cy = ac.y;
    if (a.to) {
      const p = Stealth.path(this, cx, cy, a.to[0], a.to[1], (x, y) => this.inside(x, y) && (!this.solid[y][x] || a.through), 6000);
      if (!p) { Loader.warn(`"${id}" 가 ${a.to} 로 갈 길이 없습니다`); return Promise.resolve(); }
      steps = p;
    } else if (a.path) {
      for (let i = 0; i < a.path.length; i += 2) {
        const [vx, vy] = DIR_VEC[a.path[i]];
        for (let n = 0; n < (a.path[i + 1] || 1); n++) { cx += vx; cy += vy; steps.push([cx, cy]); }
      }
    }
    const spd = a.speed || 3.5;
    if (ac.cancelMove) ac.cancelMove();
    ac.scripted = true;
    let cancelled = false;
    if (ac === this.reke) this.reke.moving = null;
    return new Promise(resolve => {
      // 걷는 도중에 warp·다른 move 가 오면 그만 걷고 끝냄
      ac.cancelMove = () => { cancelled = true; if (ac.moveTw) ac.moveTw.stop(); ac.moveTw = null; ac.cancelMove = null; ac.scripted = false; resolve(); };
      const next = () => {
        if (cancelled) return;
        const s = steps.shift();
        if (!s) {
          ac.cancelMove = null; ac.moveTw = null;
          ac.scripted = false; ac.stepN = 0;
          if (a.face) ac.dir = a.face;
          if (e) { e.x = ac.x; e.y = ac.y; e.px = ac.px; e.py = ac.py; e.moving = null; if (a.face) e.angle = e.targetAngle = DIR_ANGLE[a.face]; }
          ac.refresh(); resolve(); return;
        }
        const [nx, ny] = s;
        ac.dir = a.backward ? ac.dir : Stealth.dirToward(ac.x, ac.y, nx, ny);
        const fx = ac.px, fy = ac.py;
        ac.moveTw = this.tweens.addCounter({
          from: 0, to: 1, duration: 1000 / spd,
          onUpdate: tw => {
            const p = tw.getValue();
            ac.px = fx + (nx * TILE + TILE / 2 - fx) * p; ac.py = fy + (ny * TILE + TILE / 2 - fy) * p;
            ac.walkDist += 0.25; ac.stepN = Math.floor(ac.walkDist) % 4;
            ac.refresh();
          },
          onComplete: () => {
            if (cancelled) return;
            ac.x = nx; ac.y = ny;
            if (ac === this.reke && a.prints !== false) this.marks.push({ x: ac.px, y: ac.py + 10, t: 0 });
            next();
          },
        });
      };
      next();
    });
  }
  faceActor(id, dir) {
    const ac = this.actorOf(id);
    if (!ac) return;
    let d = dir;
    if (DIR_VEC[dir] === undefined) { const o = this.actorOf(dir); if (o) d = Stealth.dirToward(ac.x, ac.y, o.x, o.y); }
    if (!DIR_VEC[d]) return;
    ac.dir = d; ac.refresh();
    const e = ac.enemy || this.resolveEnemy(id);
    if (e) { e.angle = e.targetAngle = DIR_ANGLE[d]; }
  }
  // 머리 위 "!" "?" "…"
  emote(id, icon, a = {}) {
    const color = icon === '!' ? '#ff3a4a' : icon === '?' ? '#ffd23a' : '#ffffff';
    const t = this.add.text(0, 0, icon, { fontFamily: FONT, fontSize: '20px', color, stroke: '#000', strokeThickness: 4, resolution: 2, fontStyle: 'bold' }).setOrigin(0.5, 1).setDepth(6003);
    const ic = { id: id === '레케' ? 'reke' : id, t, k: 0 };
    this.icons.push(ic);
    this.tweens.addCounter({ from: 8, to: 0, duration: 200, ease: 'Back.out', onUpdate: tw => { ic.k = tw.getValue(); } });
    if (icon === '!') Audio.sfx('found');
    const life = a.time || 60;
    const p = UI.wait(life).then(() => { t.destroy(); this.icons = this.icons.filter(x => x !== ic); });
    return a.wait === false ? Promise.resolve() : p;
  }
  showActor(id, on, a = {}) {
    const e = this.resolveEnemy(id);
    if (e) {
      if (!on) e.state = 'gone';
      else if (e.state === 'gone') { e.state = 'calm'; e.gauge = 0; }
      if (e.actor) e.actor.spr.setVisible(on);
      return;
    }
    if (this.decor[id]) { this.setDecor(id, on ? 'show' : 'hide'); return; }
    const ac = this.actorOf(id);
    if (!ac) return;
    ac.spr.setVisible(on);
    if (a.fade) { ac.spr.setAlpha(on ? 0 : 1); this.tweens.add({ targets: ac.spr, alpha: on ? 1 : 0, duration: a.fade * 16.7, onComplete: () => ac.spr.setVisible(on).setAlpha(1) }); }
  }
  warpActor(id, to, dir) {
    const ac = this.actorOf(id);
    if (!ac || !to) return;
    if (ac.cancelMove) ac.cancelMove();
    ac.x = to[0]; ac.y = to[1]; ac.px = to[0] * TILE + TILE / 2; ac.py = to[1] * TILE + TILE / 2;
    if (dir) ac.dir = dir;
    if (ac === this.reke) this.reke.moving = null;
    const e = ac.enemy;
    if (e) { e.x = to[0]; e.y = to[1]; e.px = ac.px; e.py = ac.py; e.moving = null; if (dir) e.angle = e.targetAngle = DIR_ANGLE[dir]; }
    ac.refresh();
    if (ac === this.reke && this.cameras.main._follow) this.cameras.main.centerOn(ac.px, ac.py);
  }
  // { cam: "reke" } 따라가기 / { cam: [x, y], time: 60 } 그 칸으로 천천히
  camTo(target, a = {}) {
    const cam = this.cameras.main;
    if (target === 'reke' || target === '레케') {
      cam.startFollow(this.reke.spr, true, 0.2, 0.2, 0, 8);
      return Promise.resolve();
    }
    let x, y;
    if (Array.isArray(target)) { x = target[0] * TILE + TILE / 2; y = target[1] * TILE + TILE / 2; }
    else { const ac = this.actorOf(target); if (!ac) return Promise.resolve(); x = ac.px; y = ac.py; if (a.follow) { cam.startFollow(ac.spr, true, 0.2, 0.2); return Promise.resolve(); } }
    cam.stopFollow();
    const dur = (a.time === undefined ? 60 : a.time) * 16.7;
    return new Promise(r => {
      if (dur <= 0) { cam.centerOn(x, y); r(); return; }
      cam.pan(x, y, dur, 'Sine.easeInOut', true, (c, p) => { if (p >= 1) r(); });
      if (a.wait === false) r();
    });
  }
  poseActor(id, as) {
    const ac = this.actorOf(id);
    if (ac) ac.setPose(as);
  }
  // 게이지 강제로 (대사 { gauge: "eye_w1", value: 100 }) — 발각 처리는 하지 않음 (연출용)
  forceGauge(id, v) {
    const C = DATA.config;
    for (const one of [].concat(id)) {
      const list = one === '@all' ? this.enemies.filter(e => e.alive()) : [this.resolveEnemy(one)];
      for (const e of list) {
        if (!e) { Loader.warn(`적 "${one}" 이 맵에 없습니다`); continue; }
        e.gauge = v;
        e.state = v >= 100 ? 'alert' : v >= C.suspectAt ? 'suspect' : 'calm';
        if (v < C.suspectAt) { e.lastSeen = null; e.alertUntil = 0; }
        else e.lastSeen = [this.reke.x, this.reke.y];
        if (v >= 100) e.targetAngle = e.angle = Stealth.angleTo(e.x, e.y, this.reke.x, this.reke.y);
      }
    }
  }
  // 대사 { enemy: "henchman", state: "down" }  상태: calm / down / dead / gone / turnAway / look:<dir>
  setEnemyState(id, st) {
    for (const one of [].concat(id)) {
      const e = this.resolveEnemy(one);
      if (!e) { Loader.warn(`적 "${one}" 이 맵에 없습니다`); continue; }
      if (st === 'turnAway') { e.step = (e.step + 1) % 8; e.t = 0; e.gauge = Math.min(e.gauge, DATA.config.suspectAt - 5); e.state = 'calm'; e.lastSeen = null; continue; }
      if (st.startsWith('look:')) { e.angle = e.targetAngle = DIR_ANGLE[st.slice(5)]; continue; }
      e.state = st;
      if (st === 'calm') { e.gauge = 0; e.lastSeen = null; e.alertUntil = 0; }
      if (e.actor) {
        if (st === 'down') e.actor.setPose('lie');
        else if (st === 'dead') e.actor.setPose('fall');
        e.actor.spr.setVisible(st !== 'gone');
      }
    }
  }

  // ───────── 체크포인트 ─────────
  // 이 맵의 지금 모습 (적 자리·상태, 인물, 장식, 꿈 칸…) — 체크포인트와 층 이동에 씀
  worldState() {
    const actors = {};
    for (const [k, a] of Object.entries(this.actors)) if (!a.enemy && a !== this.reke) actors[k] = { x: a.x, y: a.y, dir: a.dir, vis: a.spr.visible, pose: a.pose };
    return {
      enemies: this.enemies.map(e => ({ id: e.id, x: e.x, y: e.y, angle: e.angle, state: e.state === 'alert' || e.state === 'suspect' ? 'calm' : e.state === 'scattered' ? 'calm' : e.state, step: e.step, dirSign: e.dirSign, noticed: [...e.noticed], wait: !!e.waitSpawn, refused: !!e.refused })),
      actors, decor: Object.fromEntries(Object.entries(this.decor).map(([k, o]) => [k, o.state])),
      snow: this.snowN,
      ext: this.extState(),
    };
  }
  snapshot(id, label) {
    const st = JSON.parse(JSON.stringify(Game.state));
    st.flags = Flags.snapshot();
    return Object.assign({
      stageId: this.stageId, mapId: this.mapId, id, label: label || id,
      state: st,
      run: Game.runSnapshot(),
      reke: { x: this.reke.x, y: this.reke.y, dir: this.reke.dir },
      hud: UI.hudInfo || null,
    }, this.worldState());
  }
  saveCheckpoint(id, opts = {}) {
    const label = opts.label || ((this.map.checkpoints || []).find(c => c.id === id) || {}).label || id;
    const snap = this.snapshot(id, label);
    if (id === 'start' || !Game.stageStart) Game.stageStart = Object.assign({}, snap, { id: 'start', label: '스테이지 처음' });
    Game.lastCheckpoint = snap;
    Save.write('auto', Object.assign({}, snap, { start: Game.stageStart }));
    if (id !== 'start' && opts.quiet !== true) UI.toast(`✦ 체크포인트 — ${label}`, 2000);
  }
  // 상태(세이브에 들어가는 쪽)를 먼저 되돌림
  applySnapshotState(s) {
    Game.state = JSON.parse(JSON.stringify(s.state));
    Flags.restore(s.state.flags || {});
    Game.restoreRun(s.run);
    Game.lastCheckpoint = s;
    if (s.start) Game.stageStart = s.start;
    if (!Game.stageStart) Game.stageStart = s;
  }
  // 맵을 만든 뒤 자리·상태를 되돌림
  applySnapshotWorld(s) {
    this.warpActor('reke', [s.reke.x, s.reke.y], s.reke.dir);
    this.applyWorld(s);
    this.cameras.main.centerOn(this.reke.px, this.reke.py);
  }
  applyWorld(s) {
    for (const d of s.enemies || []) {
      const e = this.enemies.find(x => x.id === d.id);
      if (!e) continue;
      e.x = d.x; e.y = d.y; e.px = d.x * TILE + TILE / 2; e.py = d.y * TILE + TILE / 2;
      e.angle = e.targetAngle = d.angle; e.state = d.state; e.gauge = 0; e.step = d.step || 0; e.dirSign = d.dirSign || 1;
      e.noticed = new Set(d.noticed || []);
      e.waitSpawn = !!d.wait; e.refused = !!d.refused;
      if (e.actor) {
        e.actor.x = d.x; e.actor.y = d.y; e.actor.px = e.px; e.actor.py = e.py;
        if (d.state === 'down') e.actor.setPose('lie');
        if (d.state === 'dead') e.actor.setPose(e.def.human ? 'lie' : 'melt');
        if (d.state === 'calm' && e.actor.pose !== 'stand') e.actor.setPose('stand');
        e.actor.spr.setVisible(d.state !== 'gone' && d.state !== 'fled');
        e.actor.refresh();
      }
    }
    for (const [k, d] of Object.entries(s.actors || {})) {
      const a = this.actors[k];
      if (!a) continue;
      this.warpActor(k, [d.x, d.y], d.dir);
      a.spr.setVisible(d.vis);
      if (d.pose && d.pose !== 'stand') a.setPose(d.pose === 'fall' ? 'lie' : d.pose);
    }
    for (const [k, st] of Object.entries(s.decor || {})) if (this.decor[k]) this.setDecor(k, st);
    if (s.snow !== undefined) this.snowN = s.snow;
    if (s.ext) this.applyExtState(s.ext);
  }

  // ───────── 실패 ─────────
  async fail(reason) {
    if (this.failing) return;
    this.failing = true;
    this.busy = true;
    UI.alarm(false);
    Audio.bgm(null);
    Audio.sfx('buzz');
    const text = (this.stageDef.failTexts || {})[reason] || '임무에 실패했다.';
    const i = await UI.failScreen(text);
    this.failing = false;
    if (i === 0) this.retry(Game.lastCheckpoint || Game.stageStart);
    else if (i === 1) this.retry(Game.stageStart, true);
    else StoryScene.toTitle();
  }
  retry(snap, fromStart) {
    if (!snap) { StoryScene.toStage(this.stageId, { fresh: true }); return; }
    if (fromStart) { snap = JSON.parse(JSON.stringify(snap)); snap.run.elapsedMs = 0; snap.run.detections = 0; snap.run.takedowns = 0; snap.run.forced = 0; Game.lastCheckpoint = null; }
    StoryScene.toStage(this.stageId, { snapshot: snap });
  }

  afterScript() {
    // 대사가 끝나 조작이 돌아올 때: 레케가 걷던 중이면 멈춤
    this.reke.stepN = 0; this.reke.refresh();
  }
}
