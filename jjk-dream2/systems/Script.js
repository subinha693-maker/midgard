// 대사 실행기: data/script 의 장면(동작 목록)을 한 줄씩 실행한다.
//  한 줄 = 한 동작 { 이름: 값, 옵션… }. 쓸 수 있는 동작 전체는 docs/script_guide.md
//  실행 중에는 레케를 조작할 수 없고, 유암귀 시계도 멈춘다.
const Script = {
  depth: 0,          // 실행 중인 장면 수 (0 이면 조작 가능)
  stopFlag: false,   // goto 로 넘어가면 지금 장면은 멈춤
  current: null,

  get running() { return this.depth > 0; },

  async run(id) {
    // 장면 ID 또는 동작 목록(배열)을 바로
    const list = Array.isArray(id) ? id : DATA.script[id];
    if (!list) { Loader.warn(`장면 "${id}" 이(가) 없습니다 (data/script 확인)`); return; }
    this.depth++;
    const prev = this.current; this.current = Array.isArray(id) ? (prev || '(동작 목록)') : id;
    try { await this.exec(list); }
    catch (e) { Loader.report(`장면 <b>${id}</b> 실행 중 오류: ${e.message}`); console.error(e); }
    finally {
      this.depth--; this.current = prev;
      if (this.depth === 0) {
        this.stopFlag = false;
        // goto·실패·타이틀: 지금 장면을 다 멈춘 뒤 바로 이어서 (조작이 잠깐 풀리지 않게)
        const next = this.next; this.next = null;
        if (next) { await next(); return; }
        if (window.Stage && Stage.ready) Stage.afterScript();
      }
    }
  },
  // 장면을 멈추고, 멈춘 뒤에 할 일
  stopThen(fn) { this.stopFlag = true; this.next = fn; },
  next: null,

  async exec(list) {
    for (const act of list) {
      if (this.stopFlag) return;
      if (!act || typeof act !== 'object') continue;
      await this.step(act);
    }
  },

  // 동작 이름 찾기: 객체의 첫 열쇠 중 아는 이름
  kind(act) {
    if ('say' in act) return 'say';
    for (const k of Object.keys(act)) if (this.actions[k]) return k;
    return null;
  },

  async step(act) {
    const k = this.kind(act);
    if (!k) { Loader.warn(`모르는 동작: ${JSON.stringify(act).slice(0, 80)}`); return; }
    if (act.if !== undefined && k !== 'if' && !Cond.test(act.if)) return;   // 줄마다 if 도 됨
    await this.actions[k].call(this, act);
  },

  // 장면 안의 "{이름}" → 플래그 값
  fill(s) { return String(s).replace(/\{([^}]+)\}/g, (_, n) => Flags.get(n)); },

  stage() {
    if (!window.Stage || !Stage.ready) { Loader.warn('스테이지 화면이 열려 있지 않아 이 동작을 건너뜁니다'); return null; }
    return Stage;
  },

  actions: {
    // ── 말 ──
    async say(a) { await UI.say(a.say, this.fill(a.text || ''), a); },
    async text(a) { await UI.say(null, this.fill(a.text), a); },
    async think(a) { await UI.say(null, this.fill(a.think), Object.assign({ think: true }, a)); },
    async tutorial(a) { await Tutorial.show(a.tutorial, a.id); },
    async nameplate(a) { await UI.nameplate(a.nameplate, a); },
    async phone(a) { await UI.phone(a.phone, a); },
    async card(a) { await UI.card([].concat(a.card), a); },
    async notice(a) { UI.notice(this.fill(a.notice)); if (a.wait !== false) await UI.wait(a.time || 90); },

    // ── 화면 구석 표시 ──
    async hud(a) {
      const h = a.hud;
      if (h === false) UI.hudStage(null);
      else if (typeof h === 'string') await UI.hudFlash(h, a);
      else UI.hudStage(h);
    },
    async clue(a) {
      const c = DATA.clues[a.clue];
      if (!c) { Loader.warn(`단서 "${a.clue}" 가 data/stages.js 의 clues 에 없습니다`); return; }
      if (Game.addClue(a.clue)) { Audio.sfx('clue'); await UI.clueGet(c.name); }
    },

    // ── 플래그 ──
    async flag(a) {
      if (typeof a.flag === 'object') Object.entries(a.flag).forEach(([k, v]) => Flags.set(k, v));
      else Flags.set(a.flag, a.value === undefined ? true : a.value);
    },
    async add(a) { Flags.add(a.add, a.n === undefined ? 1 : a.n); },
    async if(a) {
      const ok = Cond.test(a.if);
      if (ok && a.then) await this.exec(a.then);
      else if (!ok && a.else) await this.exec(a.else);
    },
    async choice(a) {
      const items = a.choice.map(c => typeof c === 'string' ? c : c.text);
      const i = await UI.menu(items, { cancel: a.cancel, x: a.x, y: a.y });
      if (a.set) Flags.set(a.set, i + 1);
      const c = a.choice[i];
      if (c && c.then) await this.exec(c.then);
    },

    // ── 시간·화면 ──
    async wait(a) { await UI.wait(a.wait); },
    async fade(a) { await UI.fade(a.fade, a.time || 30, a.color, a.wait !== false); },
    async shake(a) { const s = Stage && Stage.ready ? Stage : null; (s ? s.cameras.main : UI.cameras.main).shake((a.time || 20) * 16, (a.shake || 4) / 400); if (a.wait) await UI.wait(a.time || 20); },
    async sfx(a) { Audio.sfx(a.sfx); if (a.wait) await UI.wait(a.wait); },
    async bgm(a) { Audio.bgm(a.bgm || null); },
    async mono(a) { FX.mono(!!a.mono); if (a.mute !== undefined) Audio.mute(!!a.mute); },
    async snow(a) { const s = this.stage(); if (s) await s.snowMode(a.snow, a); },
    async cutin(a) { await UI.cutin(a.cutin, a); },
    async alarm(a) { UI.alarm(!!a.alarm); if (a.alarm) Audio.sfx('alarm'); },

    // ── 캐릭터 ──
    async move(a) {
      const s = this.stage(); if (!s) return;
      const p = s.moveActor(a.move, a);
      if (a.wait !== false) await p;
    },
    async face(a) { const s = this.stage(); if (s) s.faceActor(a.face, a.dir); },
    async emote(a) { const s = this.stage(); if (s) await s.emote(a.emote, a.icon || '!', a); },
    async show(a) { const s = this.stage(); if (s) s.showActor(a.show, true, a); },
    async hide(a) { const s = this.stage(); if (s) s.showActor(a.hide, false, a); },
    async warp(a) { const s = this.stage(); if (s) s.warpActor(a.warp, a.to, a.dir); },
    async cam(a) { const s = this.stage(); if (s) await s.camTo(a.cam, a); },
    async pose(a) { const s = this.stage(); if (s) s.poseActor(a.pose, a.as); },
    async breath(a) { const s = this.stage(); if (s) s.breathOn = !!a.breath; },
    async gauge(a) { const s = this.stage(); if (s) s.forceGauge(a.gauge, a.value === undefined ? 100 : a.value); },
    async enemy(a) { const s = this.stage(); if (s) s.setEnemyState(a.enemy, a.state); },
    async lamp(a) { const s = this.stage(); if (s) s.lamp(a.lamp, a.mode || 'flicker'); },
    async decor(a) { const s = this.stage(); if (s) s.setDecor(a.decor, a.state); },
    async checkpoint(a) { const s = this.stage(); if (s) s.saveCheckpoint(a.checkpoint, a); },

    // ── 장면·스테이지 ──
    async goto(a) { this.stopThen(() => Script.run(a.goto)); },
    async call(a) { await this.run(a.call); },
    async stage(a) { await StoryScene.toStage(a.stage, a); },
    async battle(a) {
      const r = await Battle.start(a.battle, a);
      Flags.set('전투결과', r);
      if (r === 3) { Game.harmCivilian(true); this.stopFlag = true; return; }   // 지켜야 할 사람이 쓰러짐
      if (r === 2 && !a.lose) this.stopThen(() => Stage.fail('battle'));
    },
    async result(a) { await Result.show(); },
    async stageEnd(a) { Result.finishStage(); },
    async fail(a) { this.stopThen(() => Stage.fail(a.fail)); },
    async comingSoon(a) { await UI.comingSoon(a.comingSoon, a); },
    async title(a) { this.stopThen(() => StoryScene.toTitle()); },
    async end(a) { this.stopFlag = true; },

    // ── 스테이지 2·3 ──
    async mapGo(a) { const s = this.stage(); if (s) await s.changeMap(a.mapGo, a.at, a.dir); },
    async objective(a) {
      const h = Object.assign({}, UI.hudInfo || {}, { goal: a.objective });
      UI.hudStage(h);
      if (a.notice !== false) UI.notice(`목표 변경: 「${a.objective}」`);
    },
    async alertAll(a) { if (Game.run) Game.run.alertAll = a.alertAll || null; },
    async dreamTiles(a) { const s = this.stage(); if (s) s.setDream(a.dreamTiles, a); },
    async overlay(a) { const s = this.stage(); if (s) await s.overlay(a.overlay, a); },
    async unravel(a) { const s = this.stage(); if (s) await s.unravel(a.unravel); },
    async fragment(a) { await UI.fragment(a.fragment, a); },
    async shards(a) { await UI.shards(a.shards === true ? 120 : a.shards, a); },
    async breathWave(a) { const s = this.stage(); if (s) s.setBreath(a.breathWave); },
    async giveItem(a) { Game.state.items[a.giveItem] = (Game.state.items[a.giveItem] || 0) + (a.n || 1); },
    async takeItem(a) { Game.state.items[a.takeItem] = Math.max(0, (Game.state.items[a.takeItem] || 0) - (a.n || 1)); },
    async chapterEnd(a) { await UI.chapterEnd(a); this.stopThen(() => StoryScene.toTitle()); },
    async timer(a) {
      if (!Game.run) return;
      Game.run.timers = (Game.run.timers || []).filter(t => t.id !== a.timer);
      if (a.stop) return;
      const sec = typeof a.sec === 'string' ? DATA.config[a.sec] : a.sec;
      Game.run.timers.push({ id: a.timer, label: a.label || '', remain: sec, script: a.script || null });
    },
    async clock(a) { if (Game.run) Game.run.clock = clockSec(a.clock); },
    async detect(a) { const s = this.stage(); if (!s) return; const e = s.resolveEnemy(a.detect); if (e) { this.stopFlag = true; s.detect(e); } },
    async walkers(a) { const s = this.stage(); if (s) s.walkersCmd(a.walkers, a.near); },
    async hideBody(a) { const s = this.stage(); if (s) s.hideBody(); },
    async room(a) { const s = this.stage(); if (s) s.gotoRoom(a.room); },
    async edgeWave(a) { if (Game.run) Game.run.edgeWave = !!a.edgeWave; },
  },
};
