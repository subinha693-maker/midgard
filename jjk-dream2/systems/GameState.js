// 게임 상태: 세이브에 들어가는 모든 것.
//  version: 세이브 구조가 바뀌면 올리고 Save.migrate 에 변환 코드를 넣는다.
const GAME_VERSION = 1;

const Game = {
  state: null,   // 세이브에 들어가는 값
  run: null,     // 지금 하는 스테이지 기록 (발각 수, 체술 수, 시작 시각…) — 체크포인트에 함께 저장

  newState() {
    const R = DATA.actors.reke;
    return {
      version: GAME_VERSION,
      chapter: 1,
      stageId: null,           // 지금(마지막으로) 하던 스테이지
      hp: R.hp,
      items: Object.assign({}, DATA.config.startItems),
      clues: [],               // 얻은 단서 id 목록
      bestRank: {},            // 스테이지별 최고 랭크 { stage1: "A" }
      cleared: {},             // 클리어한 스테이지 { stage1: true }
      flags: {},
      playMs: 0,               // 누적 플레이 시간
    };
  },

  newGame() {
    Flags.resetSession();
    this.state = this.newState();
    this.run = null;
    Cooldown.reset();
  },

  // ── 단서 ──
  hasClue(id) { return !!(this.state && this.state.clues.includes(id)); },
  addClue(id) {
    if (!this.state || this.hasClue(id)) return false;
    this.state.clues.push(id);
    if (this.run) this.run.clues = (this.run.clues || []).concat([id]);
    // 단서 수첩(타이틀에서도 보임)에 영구로 남김
    const book = Flags.get('단서수첩') || [];
    if (Array.isArray(book) && !book.includes(id)) Flags.set('단서수첩', book.concat([id]));
    return true;
  },

  // ── 도구 ──
  itemCount(id) { return (this.state && this.state.items[id]) || 0; },
  useItem(id) { if (this.itemCount(id) > 0) { this.state.items[id]--; return true; } return false; },

  // ── 스테이지 기록 ──
  startRun(stageId) {
    const st = DATA.stages[stageId];
    this.state.stageId = stageId;
    this.run = {
      stageId,
      startMs: Date.now(), elapsedMs: 0,     // 실제 시간 (체크포인트 다시 하기 때도 이어서 셈)
      detections: 0, forced: 0,
      takedowns: 0, clues: [],
      killed: {},                            // 처단한 표적 { haga: "유암귀" }
      civilianHurt: false,
      cooldown: 0,
      stageName: st ? st.name : stageId,
    };
  },
  runElapsed() { return this.run ? this.run.elapsedMs + (Date.now() - this.run.startMs) : 0; },
  // 체크포인트에 넣기 전에 시간을 확정
  runSnapshot() {
    if (!this.run) return null;
    const r = JSON.parse(JSON.stringify(this.run));
    r.elapsedMs = this.runElapsed(); r.startMs = 0;
    r.cooldown = Cooldown.remain;
    return r;
  },
  restoreRun(r) {
    this.run = JSON.parse(JSON.stringify(r));
    this.run.startMs = Date.now();
    Cooldown.remain = r.cooldown || 0;
  },
};
