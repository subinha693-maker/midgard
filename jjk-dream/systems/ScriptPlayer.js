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
      const keepMsg = ['say', 'text', 'choice', 'set', 'add', 'item', 'yen', 'join', 'leave', 'exp', 'oc']
        .some(k => k in L);
      if (!keepMsg) UI.msg.hide();
      // 검은 화면 내레이션 뒤에 그림이 바뀌는 동작이 오면 막을 걷는다 (대사·선택지·값 바꾸기·대기는 검은 화면 위에서 그대로)
      if (!['narrate', 'say', 'text', 'choice', 'set', 'add', 'wait', 'oc'].some(k => k in L) && UI.curtain) await UI.endNarration();
      await this.command(L, run);
    }
  },

  // 전투 승리 보상: 무리(troops)에 exp·yen 이 있으면 그 값, 없으면 적들(enemies)의 합
  async battleReward(battle) {
    const T = DATA.texts;
    const troop = typeof battle === 'string' ? DATA.troops[battle] : null;
    const ids = troop ? troop.enemies : (Array.isArray(battle) ? battle : []);
    const foes = ids.map(id => DATA.enemies[id]).filter(Boolean);
    const exp = troop && troop.exp !== undefined ? troop.exp : foes.reduce((a, e) => a + (e.exp || 0), 0);
    const yen = troop && troop.yen !== undefined ? troop.yen : foes.reduce((a, e) => a + (e.yen || 0), 0);
    const drops = [];
    for (const e of foes) for (const d of (e.drops || [])) if (Math.random() < (d.chance ?? 1)) drops.push(d.item);
    const lines = [fillText(T.victory, { exp, yen, unit: T.currency })];
    if (yen) Inv.addYen(yen);
    for (const id of drops) { Inv.add(id, 1); lines.push(fillText(T.gotItem, { name: Inv.name(id), n: 1 })); }
    await UI.say({ text: lines.join('\n') });
    await Party.announce(Party.giveExp(exp));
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
      let i = await UI.choose(L.choice, { cancel: L.cancel !== undefined });
      if (i < 0) i = (L.cancel || L.choice.length) - 1;
      if (L.set) Flags.set(L.set, i + 1);
      UI.msg.hide();
      return;
    }

    // ── 플래그·변수 ──
    if ('set' in L) {
      if (typeof L.set === 'string') { Flags.set(L.set, true); return; }
      for (const [k, v] of Object.entries(L.set)) {
        if (typeof v === 'string' && /^[+-]\d+$/.test(v)) Flags.add(k, Number(v));
        else Flags.set(k, v);
      }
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
      Field.refreshEvents();
      return;
    }
    if ('leave' in L) {
      if (Party.leave(L.leave) && !L.quiet) UI.toast(fillText(T.left, { name: Party.name(L.leave) }));
      Field.refreshEvents();
      return;
    }

    // ── 전투 { battle: "무리ID" 또는 ["적ID", ...], lose: "continue" }
    if ('battle' in L) {
      const result = await Field.runBattle(L.battle, L);
      Flags.set(DATA.config.battleResultVar, result);
      if (result === 1 && L.reward !== false) await this.battleReward(L.battle);
      if (result === 2 && L.lose !== 'continue') {
        run.stop = true;
        await Field.defeat();
      }
      return;
    }

    // ── 맵 이동 { warp: "맵ID", to: [x, y], dir: "down", fade: false }
    if ('warp' in L) {
      const to = L.to || (DATA.maps[L.warp] && DATA.maps[L.warp].start) || [1, 1];
      await Field.warp(L.warp, to[0], to[1], L.dir, { fade: L.fade !== false });
      return;
    }

    // ── 캐릭터 이동 { move: "이름", to: [x, y] } 또는 { move: "이름", route: ["up", "left"] }
    if ('move' in L) {
      const a = Field.findActor(L.move, run);
      if (!a) { Loader.warn(`이동할 캐릭터 "${L.move}" 를 맵에서 찾을 수 없습니다`); return; }
      const frames = L.speed || DATA.config.moveFrames;
      const go = Field.moveActor(a, L, frames);
      if (L.wait !== false) await go;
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
    if ('fade' in L) { if (this.onField()) await Field.fade(L.fade, L.time ?? 30, L.color); return; }

    // ── 화면 흔들림 { shake: 세기, time: 프레임 }
    if ('shake' in L && !this.onField()) { UI.scene.cameras.main.shake((L.time ?? 20) * 16, (L.shake || 5) * 0.002); return; }
    if ('shake' in L) { await Field.shake(L.shake, L.time ?? 20, L.wait !== false); return; }

    // ── 다른 장면으로 넘어가기 { jump: "장면ID" }
    if ('jump' in L) {
      if (!this.has(L.jump)) { Loader.warn(`jump: 장면 "${L.jump}" 가 없습니다`); run.stop = true; return; }
      await this.exec(DATA.script[L.jump], run);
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

    Loader.warn(`장면 "${run.scene}": 모르는 동작 ${JSON.stringify(L)}`);
  },
};
