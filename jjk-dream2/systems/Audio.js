// 소리: data/assets.js 의 sounds 에 적힌 파일이 있으면 그 파일을, 없으면 간단한 합성음을 낸다.
// (그림처럼 소리도 아직 파일이 없어서, 합성음이 대신 울림 — 파일을 넣으면 자동으로 바뀜)
const Audio = {
  ctx: null, master: null, sfxGain: null, bgmGain: null,
  files: {},        // 이름 → HTMLAudioElement (불러오기 실패하면 false)
  bgmNow: null, bgmNode: null, muted: false,

  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
        this.sfxGain = this.ctx.createGain(); this.sfxGain.connect(this.master);
        this.bgmGain = this.ctx.createGain(); this.bgmGain.connect(this.master);
        this.applyVolume();
      }
      if (this.ctx.state === 'suspended' && !this.muted) this.ctx.resume();
    } catch (e) { /* 소리 없이 진행 */ }
  },

  applyVolume() {
    const st = Settings.get();
    if (this.sfxGain) this.sfxGain.gain.value = st.sfx / 10;
    if (this.bgmGain) this.bgmGain.gain.value = st.bgm / 10 * 0.6;
    Object.values(this.files).forEach(a => { if (a && a.dataset) a.volume = (a.dataset.kind === 'bgm' ? st.bgm : st.sfx) / 10; });
  },

  // 모든 소리를 잠깐 멈춤 (유암귀 흑백 연출)
  mute(on) {
    this.muted = on;
    if (!this.ctx) return;
    if (on) this.ctx.suspend(); else this.ctx.resume();
    Object.values(this.files).forEach(a => { if (a && a.dataset && a.dataset.kind === 'bgm') { if (on) a.pause(); else a.play().catch(() => {}); } });
  },

  // 파일 쓰기를 먼저 시도
  fileFor(name, kind) {
    const def = ((DATA.assets || {}).sounds || {})[name];
    if (!def || !def.file) return null;
    if (this.files[name] === false) return null;
    if (!this.files[name]) {
      const a = new window.Audio(def.file);
      a.dataset.kind = kind;
      a.preload = 'auto';
      a.addEventListener('error', () => { this.files[name] = false; });
      this.files[name] = a;
      this.applyVolume();
    }
    return this.files[name] && this.files[name].readyState >= 2 ? this.files[name] : null;
  },

  sfx(name) {
    if (this.muted) return;
    const f = this.fileFor(name, 'sfx');
    if (f) { try { f.currentTime = 0; f.play().catch(() => {}); } catch (e) {} return; }
    this.unlock();
    if (!this.ctx) return;
    const S = this.synth[name];
    if (S) { try { S.call(this, this.ctx, this.sfxGain); } catch (e) {} }
  },

  bgm(name) {
    if (this.bgmNow === name) return;
    this.stopBgm();
    this.bgmNow = name;
    if (!name) return;
    const f = this.fileFor(name, 'bgm');
    if (f) { f.loop = true; f.currentTime = 0; f.play().catch(() => {}); this.bgmNode = { stop: () => f.pause() }; return; }
    this.unlock();
    if (!this.ctx) return;
    const B = this.loops[name];
    if (B) { try { this.bgmNode = B.call(this, this.ctx, this.bgmGain); } catch (e) {} }
  },
  stopBgm() { if (this.bgmNode) { try { this.bgmNode.stop(); } catch (e) {} } this.bgmNode = null; this.bgmNow = null; },

  // ── 합성 도구 ──
  tone(ctx, out, { f = 440, t = 0, d = 0.2, type = 'sine', v = 0.3, f2 = null, a = 0.005 }) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    const t0 = ctx.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + d + 0.05);
    return o;
  },
  noise(ctx, out, { t = 0, d = 0.2, v = 0.2, freq = 1200, q = 1, type = 'bandpass' }) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * d));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; fl.type = type; fl.frequency.value = freq; fl.Q.value = q; g.gain.value = v;
    s.connect(fl); fl.connect(g); g.connect(out); s.start(ctx.currentTime + t);
  },

  synth: {
    select(c, o) { this.tone(c, o, { f: 880, d: 0.06, type: 'square', v: 0.08 }); },
    cursor(c, o) { this.tone(c, o, { f: 660, d: 0.04, type: 'square', v: 0.05 }); },
    cancel(c, o) { this.tone(c, o, { f: 440, f2: 300, d: 0.1, type: 'square', v: 0.07 }); },
    buzz(c, o) { this.tone(c, o, { f: 120, d: 0.18, type: 'sawtooth', v: 0.12 }); },
    step(c, o) { this.noise(c, o, { d: 0.05, v: 0.12, freq: 700 }); },
    tap(c, o) { this.tone(c, o, { f: 1800, d: 0.05, type: 'triangle', v: 0.25 }); this.noise(c, o, { d: 0.03, v: 0.1, freq: 3000 }); },
    shutter(c, o) { for (let i = 0; i < 10; i++) this.noise(c, o, { t: i * 0.05, d: 0.06, v: 0.25, freq: 400 + i * 40, q: 3 }); this.noise(c, o, { t: 0.55, d: 0.25, v: 0.35, freq: 200 }); },
    alarm(c, o) { for (let i = 0; i < 4; i++) { this.tone(c, o, { f: 880, t: i * 0.3, d: 0.15, type: 'square', v: 0.12 }); this.tone(c, o, { f: 660, t: i * 0.3 + 0.15, d: 0.15, type: 'square', v: 0.12 }); } },
    suspect(c, o) { this.tone(c, o, { f: 520, f2: 760, d: 0.18, type: 'triangle', v: 0.15 }); },
    found(c, o) { this.tone(c, o, { f: 1046, d: 0.12, type: 'square', v: 0.16 }); this.tone(c, o, { f: 1568, t: 0.08, d: 0.18, type: 'square', v: 0.14 }); },
    ready(c, o) { [784, 1046, 1318].forEach((f, i) => this.tone(c, o, { f, t: i * 0.07, d: 0.4, type: 'sine', v: 0.18 })); },
    clue(c, o) { [660, 990].forEach((f, i) => this.tone(c, o, { f, t: i * 0.09, d: 0.3, type: 'triangle', v: 0.16 })); },
    hit(c, o) { this.noise(c, o, { d: 0.12, v: 0.4, freq: 900, q: 0.7 }); this.tone(c, o, { f: 180, f2: 60, d: 0.12, type: 'square', v: 0.15 }); },
    thud(c, o) { this.tone(c, o, { f: 120, f2: 40, d: 0.25, type: 'sine', v: 0.4 }); this.noise(c, o, { d: 0.1, v: 0.2, freq: 300 }); },
    chop(c, o) { this.noise(c, o, { d: 0.06, v: 0.35, freq: 1500, q: 0.8 }); this.tone(c, o, { f: 220, f2: 90, d: 0.1, type: 'square', v: 0.12 }); },
    hiss(c, o) { this.noise(c, o, { d: 0.5, v: 0.12, freq: 4000, type: 'highpass' }); },
    whistle(c, o) { this.tone(c, o, { f: 1400, f2: 2200, d: 0.25, type: 'sine', v: 0.2 }); this.tone(c, o, { f: 2200, f2: 1600, t: 0.28, d: 0.35, type: 'sine', v: 0.2 }); },
    phone(c, o) { this.tone(c, o, { f: 1320, d: 0.08, type: 'sine', v: 0.15 }); this.tone(c, o, { f: 1760, t: 0.1, d: 0.12, type: 'sine', v: 0.15 }); },
    slash(c, o) { this.noise(c, o, { d: 0.35, v: 0.35, freq: 2500, q: 0.5 }); this.tone(c, o, { f: 1200, f2: 200, d: 0.35, type: 'sawtooth', v: 0.08 }); },
    squelch(c, o) { this.noise(c, o, { d: 0.4, v: 0.3, freq: 250, q: 4 }); this.tone(c, o, { f: 90, f2: 140, d: 0.4, type: 'sine', v: 0.2 }); },
    heal(c, o) { [523, 659, 784].forEach((f, i) => this.tone(c, o, { f, t: i * 0.06, d: 0.3, type: 'sine', v: 0.15 })); },
    // ── 스테이지 2·3 ──
    dreamstep(c, o) { this.noise(c, o, { d: 0.08, v: 0.18, freq: 500 }); this.tone(c, o, { f: 1568, d: 0.25, type: 'sine', v: 0.06 }); },
    scream(c, o) { this.tone(c, o, { f: 900, f2: 1400, d: 0.7, type: 'sawtooth', v: 0.09 }); this.tone(c, o, { f: 1300, f2: 700, t: 0.3, d: 0.6, type: 'sawtooth', v: 0.07 }); },
    door(c, o) { this.noise(c, o, { d: 0.25, v: 0.2, freq: 600, q: 2 }); this.tone(c, o, { f: 140, f2: 90, d: 0.2, type: 'square', v: 0.06 }); },
    moan(c, o) { this.tone(c, o, { f: 180, f2: 320, d: 0.9, type: 'triangle', v: 0.14 }); this.noise(c, o, { d: 0.6, v: 0.08, freq: 800 }); },
    rustle(c, o) { for (let i = 0; i < 3; i++) this.noise(c, o, { t: i * 0.12, d: 0.15, v: 0.08, freq: 2000, q: 0.6 }); },
    unravel(c, o) { for (let i = 0; i < 12; i++) this.tone(c, o, { f: 2400 - i * 150, t: i * 0.05, d: 0.12, type: 'triangle', v: 0.05 }); this.noise(c, o, { d: 0.9, v: 0.15, freq: 3000, type: 'highpass' }); },
    shatter(c, o) { for (let i = 0; i < 8; i++) this.tone(c, o, { f: 2000 + Math.random() * 2500, t: i * 0.03, d: 0.25, type: 'triangle', v: 0.07 }); this.noise(c, o, { d: 0.4, v: 0.2, freq: 5000, type: 'highpass' }); },
    radio(c, o) { this.noise(c, o, { d: 0.35, v: 0.15, freq: 2500, q: 0.4 }); this.tone(c, o, { f: 1000, t: 0.35, d: 0.08, type: 'square', v: 0.05 }); },
    laugh(c, o) { [0, 0.18, 0.34].forEach((t, i) => this.tone(c, o, { f: 760 - i * 40, f2: 640 - i * 40, t, d: 0.14, type: 'sine', v: 0.06 })); },
    // 오르골 한 소절 — 이번엔 끊기지 않음 (대본 2-5)
    orgel_full(c, o) {
      const notes = [1046, 1318, 1568, 2093, 1568, 1318, 1175, 1568, 1318, 1046];
      notes.forEach((f, i) => { this.tone(c, o, { f, t: i * 0.32, d: 1.1, type: 'sine', v: 0.12 }); this.tone(c, o, { f: f * 2, t: i * 0.32, d: 0.3, type: 'sine', v: 0.03 }); });
    },
    // 오르골 한 소절 — 마지막 음이 울리다 뚝 끊긴다 (대본 0)
    orgel(c, o) {
      const notes = [1046, 1318, 1568, 2093, 1568, 1318, 1175, 1568];
      notes.forEach((f, i) => { this.tone(c, o, { f, t: i * 0.32, d: i === notes.length - 1 ? 0.12 : 0.9, type: 'sine', v: 0.12 }); this.tone(c, o, { f: f * 2, t: i * 0.32, d: 0.3, type: 'sine', v: 0.03 }); });
    },
  },

  // 반복 배경음 (합성). stop() 을 가진 것을 돌려줌
  loops: {
    // 밤바람 + 낮은 울림
    night(c, o) {
      const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), ch = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { last = last * 0.995 + (Math.random() * 2 - 1) * 0.02; ch[i] = last * 3; }
      const s = c.createBufferSource(); s.buffer = buf; s.loop = true;
      const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 500;
      const g = c.createGain(); g.gain.value = 0.5;
      s.connect(fl); fl.connect(g); g.connect(o); s.start();
      const dr = c.createOscillator(); dr.type = 'sine'; dr.frequency.value = 55;
      const dg = c.createGain(); dg.gain.value = 0.04; dr.connect(dg); dg.connect(o); dr.start();
      return { stop() { s.stop(); dr.stop(); } };
    },
    // 병동·꿈: 낮은 울림 위로 가끔 높은 오르골 음
    ward(c, o) {
      const dr = c.createOscillator(); dr.type = 'sine'; dr.frequency.value = 62;
      const dg = c.createGain(); dg.gain.value = 0.05; dr.connect(dg); dg.connect(o); dr.start();
      let alive = true, i = 0;
      const ping = () => { if (!alive) return; const f = [1568, 1318, 2093, 1175][i++ % 4]; Audio.tone(c, o, { f, d: 1.6, type: 'sine', v: 0.025 }); setTimeout(ping, 2600 + Math.random() * 2400); };
      setTimeout(ping, 1500);
      return { stop() { alive = false; dr.stop(); } };
    },
    // 전투: 낮은 맥박
    battle(c, o) {
      let alive = true, i = 0;
      const beat = () => {
        if (!alive) return;
        const f = [110, 110, 131, 98][i % 4];
        Audio.tone(c, o, { f, d: 0.22, type: 'sawtooth', v: 0.08 });
        if (i % 2 === 0) Audio.noise(c, o, { d: 0.05, v: 0.08, freq: 200 });
        i++; setTimeout(beat, 260);
      };
      beat();
      return { stop() { alive = false; } };
    },
  },
};

// 설정 (음량·글 속도) — 새 게임에도 남는 값
const Settings = {
  KEY: 'reke2_settings',
  cur: null,
  get() {
    if (!this.cur) {
      const d = Object.assign({}, (DATA.config && DATA.config.settingsDefault) || { sfx: 7, bgm: 5, textSpeed: 2 });
      try { Object.assign(d, JSON.parse(Store.get(this.KEY) || '{}')); } catch (e) {}
      this.cur = d;
    }
    return this.cur;
  },
  set(k, v) { this.get()[k] = v; Store.set(this.KEY, JSON.stringify(this.cur)); Audio.applyVolume(); },
};
