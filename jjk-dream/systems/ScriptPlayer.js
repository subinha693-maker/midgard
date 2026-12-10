// 대사·컷신 실행기: data/script/*.js 의 목록을 한 줄씩 실행한다.
// 동작 목록과 쓰는 법은 docs/script_guide.md 참고.

const ScriptPlayer = {
  running: false,
  current: null,

  has(id) { return Array.isArray(DATA.script[id]); },

  // 맵 화면에서 재생 중인지 (프롤로그·OC 선택처럼 맵 밖에서도 대사·내레이션은 쓸 수 있음)
  onField() { return !!(window.Field && Field.scene && Field.scene.isActive()); },

  async play(id, ctx = {}) {
    if (!this.has(id)) { Loader.warn(`장면 "${id}" 가 없습니다 (data/script, data/manifest.js 확인)`); return; }
    if (this.running) { Loader.warn(`장면 "${id}": 다른 장면이 재생 중이라 건너뜀`); return; }
    this.running = true;
    this.current = id;
    const run = { stop: false, event: ctx.event || null, scene: id };
    try {
      await this.exec(DATA.script[id], run);
    } catch (e) {
      console.error(e);
      Loader.warn(`장면 "${id}" 실행 중 오류: ${e.message}`);
    } finally {
      UI.msg.hide();
      UI.endNarration();
      this.running = false;
      this.current = null;
      if (window.Field && Field.scene && Field.scene.isActive()) Field.refreshEvents();
    }
  },

  // 프롤로그처럼 맵 밖에서 재생 중일 때 맵 화면을 연다
  async startField(mapId, to, dir) {
    // 아직 OC를 고르기 전(오프닝)이면 임시 상태로: 주인공은 검은 실루엣, 파티 없음
    if (!Game.state) Game.state = { version: 2, oc: null, pre: true, sprite: 'silhouette', mapId, x: to[0], y: to[1], dir: dir || 'down',
                                    party: [], inventory: {}, yen: 0, playtime: 0 };
    Object.assign(Game.state, { mapId, x: to[0], y: to[1], dir: dir || 'down' });
    UI.msg.hide();
    await UI.endNarration(300);
    const mgr = UI.scene.scene.manager;
    mgr.getScenes(true).forEach(sc => { if (!['UI', 'Field'].includes(sc.scene.key)) sc.scene.stop(); });
    if (mgr.isActive('Field')) Field.scene.restart(); else UI.scene.scene.launch('Field');
    UI.scene.scene.bringToTop('UI');
    await new Promise(r => { const t = setInterval(() => { if (window.Field && Field.scene.isActive() && Field.player) { clearInterval(t); r(); } }, 50); });
    await UI.wait(20);
  },

  async exec(lines, run) {
    for (let i = 0; i < lines.length; i++) {
      if (run.stop) return;
      const L = lines[i];
      if (!L || typeof L !== 'object') continue;
      // 조건 블록 { if, then: [...], else: [...] }
      if (L.then || L.else) {
        await this.exec(Cond.test(L.if) ? (L.then || []) : (L.else || []), run);
        continue;
      }
      // 한 줄 조건 { ..., if: "조건" }
      if (L.if !== undefined && !Cond.test(L.if)) continue;
      // 그림이 바뀌는 동작이면 대화창을 닫는다 (대사·선택지·값 바꾸기는 그대로)
      const keepMsg = ['say', 'text', 'choice', 'set', 'add', 'item', 'yen', 'join', 'leave', 'exp', 'oc', 'sound', 'clock', 'freeze', 'learn', 'fakeSave']
        .some(k => k in L);
      if (!keepMsg) UI.msg.hide();
      // 검은 화면 내레이션 뒤에 그림이 바뀌는 동작이 오면 막을 걷는다 (대사·선택지·값 바꾸기·대기는 검은 화면 위에서 그대로)
      if (!['narrate', 'say', 'text', 'choice', 'set', 'add', 'wait', 'oc', 'sound', 'fade', 'jump', 'goto', 'ocSelect', 'warp', 'join', 'leave', 'credits', 'learn', 'heal'].some(k => k in L) && UI.curtain) await UI.endNarration();
      await this.command(L, run);
    }
  },

  async command(L, run) {
    const T = DATA.texts;

    // ── 대사 ──
    if ('say' in L || 'text' in L) {
      let name = L.say || '';
      let sp = DATA.speakers[name] || {};
      if (name === '주인공') { name = Game.ocName(); sp = DATA.speakers[name] || { sprite: Game.oc().sprite }; }
      const portraitKey = L.portrait !== undefined ? L.portrait : sp.portrait;
      const msg = { name: fillText(name), text: fillText(L.text || '') };
      if (portraitKey && UI.scene.textures.exists('face_' + portraitKey)) msg.portrait = 'face_' + portraitKey;
      else if (sp.sprite) {
        const info = spriteInfo(sp.sprite);
        if (info && UI.scene.textures.exists(info.tex)) { msg.sprite = info.tex; msg.frame = spriteFrame(info, 'down', 1); }
      }
      await UI.say(msg);
      return;
    }

    // ── 선택지 { choice: [...], set: "변수", cancel: 번호 } → 변수에 1부터 번호
    if ('choice' in L) {
      // 보기 하나를 { text: "글", if: "조건" } 로 쓰면 조건이 안 맞을 때 빈 칸(고를 수 없음)이 된다
      const opts = L.choice.map(o => typeof o === 'string' ? o : (Cond.test(o.if) ? fillText(o.text) : { label: '', enabled: false }));
      let i = await UI.choose(opts, { cancel: L.cancel !== undefined });
      if (i < 0) i = (L.cancel || L.choice.length) - 1;
      if (L.set) Flags.set(L.set, i + 1);
      UI.msg.hide();
      return;
    }

    // ── 플래그·변수 ──
    if ('set' in L) {
      if (typeof L.set === 'string') Flags.set(L.set, true);
      else for (const [k, v] of Object.entries(L.set)) {
        if (typeof v === 'string' && /^[+-]\d+$/.test(v)) Flags.add(k, Number(v));
        else Flags.set(k, v);
      }
      if (this.onField()) Field.refreshEvents();   // 플래그로 나타나는 NPC를 바로 보이게
      return;
    }
    if ('add' in L) {
      for (const [k, v] of Object.entries(L.add)) Flags.add(k, v);
      return;
    }

    // ── 아이템·돈 ──
    if ('item' in L) {
      const n = L.count === undefined ? 1 : L.count;
      Inv.add(L.item, n);
      if (L.quiet) return;
      const tpl = n >= 0 ? T.gotItem : T.lostItem;
      UI.toast(fillText(tpl, { name: Inv.name(L.item), n: Math.abs(n) }));
      return;
    }
    if ('yen' in L) {
      Inv.addYen(L.yen);
      if (!L.quiet) UI.toast(fillText(L.yen >= 0 ? T.gotYen : T.lostYen, { n: Math.abs(L.yen), unit: T.currency }));
      return;
    }

    // ── 파티 ──
    if ('join' in L) {
      if (Party.join(L.join) && !L.quiet) UI.toast(fillText(T.joined, { name: Party.name(L.join) }));
      if (this.onField()) Field.refreshEvents();
      return;
    }
    if ('leave' in L) {
      if (Party.leave(L.leave) && !L.quiet) UI.toast(fillText(T.left, { name: Party.name(L.leave) }));
      if (this.onField()) Field.refreshEvents();
      return;
    }

    // ── 전투 { battle: "무리ID" 또는 ["적ID", ...], lose: "continue" }
    if ('battle' in L) {
      const result = await Field.runBattle(L.battle, L);
      Flags.set(DATA.config.battleResultVar, result);
      const tr = typeof L.battle === 'string' ? DATA.troops[L.battle] : null;
      // 지는 전투(mode "lose")나 lose: "continue" 면 전멸해도 게임오버 없이 다음 줄로
      if (result === 2 && L.lose !== 'continue' && !(tr && tr.mode === 'lose')) {
        run.stop = true;
        await Field.defeat();
      }
      return;
    }

    // ── 맵 이동 { warp: "맵ID", to: [x, y], dir: "down", fade: false }
    //    맵 밖(프롤로그 검은 화면)에서 쓰면 그 맵에서 게임 화면이 시작된다
    if ('warp' in L) {
      const to = L.to || (DATA.maps[L.warp] && DATA.maps[L.warp].start) || [1, 1];
      if (!this.onField()) { await this.startField(L.warp, to, L.dir); return; }
      await Field.warp(L.warp, to[0], to[1], L.dir, { fade: L.fade !== false });
      if (UI.curtain) await UI.endNarration(300);   // 내레이션 검은 막이 남아 있으면 새 맵을 보여 줌
      return;
    }

    // ── OC 선택 화면 { ocSelect: true } → 고른 OC로 새 게임 상태를 만들고 '선택OC' 에 1~4
    if ('ocSelect' in L) {
      const here = this.onField() && Field.player ? { mapId: Field.mapId, x: Field.player.x, y: Field.player.y, dir: Field.player.dir } : null;
      await OCSelectScene.pickFromScript();
      // 맵 위에서 골랐으면: 그 자리에 그대로 서서 고른 OC 도트로 바뀜 (반짝)
      if (here && Game.state && this.onField()) {
        Object.assign(Game.state, here);
        await Field.transform(Game.oc().sprite);
      }
      // 시작 장면이 따로 있는 배역(oc.js 의 startScene — 4장 메구미)이면 지금 장면 대신 그쪽으로
      const start = Game.oc() && Game.oc().startScene;
      if (start && this.has(start)) {
        run.scene = start;
        await this.exec(DATA.script[start], run);
        run.stop = true;
      }
      return;
    }

    // ── 스킬 익히기 { learn: "스킬ID", who: "주인공" | 캐릭터id } — 레벨과 상관없이 바로 (4장 영역전개)
    if ('learn' in L) {
      const who = !L.who || L.who === '주인공' ? Game.leader() : Party.find(L.who);
      if (!who || !DATA.skills[L.learn]) { Loader.warn(`learn: "${L.who || '주인공'}" 또는 스킬 "${L.learn}" 을 찾을 수 없습니다`); return; }
      who.extra = who.extra || [];
      if (!who.extra.includes(L.learn)) who.extra.push(L.learn);
      if (!L.quiet) UI.toast(fillText(DATA.texts.learnedSkill, { name: Party.name(who.id), skill: DATA.skills[L.learn].name }));
      return;
    }

    // ── 가짜 기록 화면 (4장 '불러오는 중'). 진짜 저장 칸은 절대 건드리지 않는다 (systems/Menu.js 의 FakeSave)
    //  { fakeSave: "open" } 하얀 화면 + 빈 저장 칸 / { fakeSave: "write", slot: 1, stamp: "글" } 저절로 기록
    //  { fakeSave: "load", text: "불러오는 중…" } 막대가 차오름 / { fakeSave: "split" } 창이 반으로 갈라짐 / { fakeSave: "close" }
    if ('fakeSave' in L) { await FakeSave.run(L); return; }

    // ── 크레딧 { credits: ["줄", …] } 검은 화면에 한 줄씩 떠올랐다 사라짐
    if ('credits' in L) { await UI.credits(L.credits.map(t => fillText(t)), L); return; }

    // ── 효과음 { sound: "이름" } → assets/sounds/이름.ogg (없으면 조용히 넘어감)
    if ('sound' in L) { playSound(L.sound, L.volume); return; }

    // ── 캐릭터 이동 { move: "이름", to: [x, y] } 또는 { move: "이름", route: ["up", "left"] }
    if ('move' in L) {
      const a = Field.findActor(L.move, run);
      if (!a) { Loader.warn(`이동할 캐릭터 "${L.move}" 를 맵에서 찾을 수 없습니다`); return; }
      const frames = L.speed || DATA.config.moveFrames;
      const go = Field.moveActor(a, L, frames);
      if (L.wait !== false) await go;
      return;
    }

    // ── 한 칸 물러서기 { stepBack: true } 주인공이 보고 있는 반대쪽으로 한 걸음 (출구에서 '계속한다' 등)
    if ('stepBack' in L) {
      const p = Field.player;
      const back = { up: 'down', down: 'up', left: 'right', right: 'left' }[p.dir] || 'down';
      await Field.moveActor(p, { route: [back] }, DATA.config.moveFrames);
      return;
    }

    // ── 방향 바꾸기 { turn: "이름", dir: "left" | "player" }
    if ('turn' in L) {
      const a = Field.findActor(L.turn, run);
      if (!a) { Loader.warn(`방향을 바꿀 캐릭터 "${L.turn}" 를 찾을 수 없습니다`); return; }
      if (L.dir === 'player' || L.dir === '주인공') a.faceToward(Field.player.x, Field.player.y);
      else a.face(L.dir);
      return;
    }

    // ── 검은 화면 내레이션 { narrate: "글" }  취소 키를 누르면 이어진 내레이션을 건너뜀
    if ('narrate' in L) {
      if (run.skipNarration) return;
      const r = await UI.narrate(fillText(L.narrate), { skippable: L.skip !== false, hint: DATA.texts.narrateSkip, size: L.size });
      if (r === 'skip') run.skipNarration = true;
      return;
    }

    // ── 경험치 { exp: 100, who: "all" | "주인공" | 캐릭터id }  레벨이 오르면 알림
    if ('exp' in L) {
      const res = Party.giveExp(L.exp, L.who || 'all');
      if (L.quiet) return;
      if (res.length) UI.toast(fillText(DATA.texts.gotExp, { n: L.exp }));
      await Party.announce(res);
      return;
    }

    // ── OC별로 나누기 { oc: { 사츠키: [...], 요루: [...], 기본: [...] } }
    //    열쇠는 번호(1~4), 영문 id(satsuki), 이름(카게 사츠키), 이름 끝 두 글자(사츠키) 모두 됨
    if ('oc' in L) {
      const key = Game.state && Game.state.oc;
      const oc = key && DATA.oc[key];
      let branch = null;
      if (oc) {
        const names = [String(oc.id), key, oc.name, oc.name.split(' ').pop()];
        for (const k in L.oc) if (names.includes(k)) { branch = L.oc[k]; break; }
      }
      if (!branch) branch = L.oc['기본'] || L.oc.default || null;
      if (branch) await this.exec(branch, run);
      return;
    }

    // ── 대기 { wait: 프레임 } (60 = 1초)
    if ('wait' in L) { await (this.onField() ? Field.wait(L.wait) : UI.wait(L.wait)); return; }

    // ── 화면 페이드 { fade: "out" | "in", time: 프레임, color: "black" | "white" }
    if ('fade' in L) {
      // wait: false = 어두워지는 동안 다음 줄(대사 등)로 바로 넘어감
      if (this.onField()) { const p = Field.fade(L.fade, L.time ?? 30, L.color); if (L.wait !== false) await p; }
      else await UI.offFieldFade(L.fade, L.time ?? 30);
      return;
    }

    // ── 화면 흔들림 { shake: 세기, time: 프레임 }
    if ('shake' in L && !this.onField()) { UI.scene.cameras.main.shake((L.time ?? 20) * 16, (L.shake || 5) * 0.002); return; }
    if ('shake' in L) { await Field.shake(L.shake, L.time ?? 20, L.wait !== false); return; }

    // ── 다른 장면으로 넘어가기 { jump: "장면ID" }
    // { goto: "장면ID" } 도 같음
    if ('jump' in L || 'goto' in L) {
      const id = L.jump || L.goto;
      if (!this.has(id)) { Loader.warn(`jump: 장면 "${id}" 가 없습니다`); run.stop = true; return; }
      run.scene = id;
      await this.exec(DATA.script[id], run);
      run.stop = true;
      return;
    }

    // ── 끝 { end: true }
    if ('end' in L) { run.stop = true; return; }

    // ── 저장 화면 { save: true }  (기숙사 침대 장면에서만 씀)
    if ('save' in L) { await Menu.saveScreen(); return; }

    // ── 파티 회복 { heal: true }
    if ('heal' in L) { Party.healAll(); return; }

    // ── 알림 { notice: "글" }
    if ('notice' in L) { UI.toast(fillText(L.notice)); return; }

    // ── 시각 { clock: "19:00" } → 변수 '시각' 에 적고 화면 구석에 잠깐 띄움
    if ('clock' in L) { Flags.set('시각', L.clock); UI.toast(fillText(DATA.texts.clockShow, { time: L.clock })); return; }

    // ── 정지 { freeze: true } 모든 것이 멈춘 듯 화면이 굳음 (소리도 끔) / { freeze: false } 풀기
    if ('freeze' in L) { if (this.onField()) Field.freeze(!!L.freeze); return; }

    // ── 타이틀로 { title: true } (엔딩 뒤) — 진행 중인 장면은 여기서 끝
    if ('title' in L) {
      run.stop = true;
      if (this.onField()) await Field.fade('out', L.time ?? 60);
      UI.msg.hide();
      const mgr = UI.scene.scene.manager;
      mgr.getScenes(true).forEach(sc => { if (sc.scene.key !== 'UI') sc.scene.stop(); });
      UI.scene.scene.launch('Title');
      UI.scene.scene.bringToTop('UI');
      return;
    }

    // ── 거점 생활 (systems/Town.js) ──
    // 임무 게시판 { board: true } → 고르면 그 임무를 시작
    //   { board: "main" } → 메인 임무만 (시부야 천막)
    if ('board' in L) { const id = await Mission.board(L.board === 'main'); if (id) await Mission.start(id, run); return; }
    // 임무 { mission: "clear" } 완료·보상·귀환 / { mission: "retreat" } 포기 / { mission: "start", id: "m01" } 바로 시작
    if ('mission' in L) {
      if (L.mission === 'clear') await Mission.clear(run);
      else if (L.mission === 'retreat') await Mission.retreat(run);
      else if (L.mission === 'start') await Mission.start(L.id, run);
      else Loader.warn(`mission: "${L.mission}" 을 모르겠습니다 (clear / retreat / start)`);
      return;
    }
    // 상점 { shop: "kogen" }
    if ('shop' in L) { await Shop.open(L.shop); return; }
    // 수련 { train: true } (하루 한 번)
    if ('train' in L) { await Training.open(run); return; }
    // 하루 넘기기 { day: "next" }
    if ('day' in L) { Day.next({ quiet: L.quiet }); return; }

    Loader.warn(`장면 "${run.scene}": 모르는 동작 ${JSON.stringify(L)}`);
  },
};

// 효과음: assets/sounds/<이름>.ogg (또는 .mp3). 파일이 없으면 아무 일도 없음
function playSound(name, volume = 0.8) {
  try {
    const a = new Audio(`assets/sounds/${name}.ogg`);
    a.volume = volume;
    a.play().catch(() => { const b = new Audio(`assets/sounds/${name}.mp3`); b.volume = volume; b.play().catch(() => {}); });
  } catch (e) { /* 소리 없이 진행 */ }
}
