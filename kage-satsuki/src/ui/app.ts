// 화면 전체: 타이틀 / 대화 / 선택지 / 전투(임시) / 결산 / 저장·불러오기 / 로그 / 디버그 / 엔딩 도감(임시)

import { getBackground } from '../data/backgrounds';
import { findBattle } from '../data/battles';
import { findCharacter } from '../data/characters';
import { SCENES, START_SCENE } from '../data/index';
import { Runner, type Display } from '../engine/runner';
import { listSlots, loadSlot, saveSlot, SLOT_COUNT } from '../engine/save';
import { cloneState, createInitialState } from '../engine/state';
import { BATTLE_RESULTS, type BattleResult, type GameState } from '../engine/types';
import { openDebugPanel } from './debugPanel';
import { clear, h } from './dom';
import { mountBattle } from './battleView';
import { mountTraining, notebookView } from './trainingView';
import { iconEl, petals } from './decor';
import { statusView } from './statusView';

const TYPE_MS = 28; // 글자당 표시 간격
const AUTO_DELAY_MS = 1400; // 자동 진행: 다 표시된 뒤 기다리는 시간
const SKIP_DELAY_MS = 70; // 스킵: 대사 사이 간격

export class App {
  private root: HTMLElement;
  private runner: Runner | null = null;

  // 대화 화면 요소
  private stage!: HTMLElement;
  private bgImg!: HTMLElement;
  private portrait!: HTMLElement;
  private dialog!: HTMLElement;
  private nameplate!: HTMLElement;
  private textEl!: HTMLElement;
  private layer!: HTMLElement; // 선택지·전투·결산
  private chapterEl!: HTMLElement;
  private autoBtn!: HTMLButtonElement;
  private skipBtn!: HTMLButtonElement;
  private badgeEl!: HTMLElement;
  private skip = false;

  // 타이핑
  private fullText = '';
  private shown = 0;
  private typeTimer: number | undefined;
  private autoTimer: number | undefined;
  private auto = false;
  private modalOpen = false;

  constructor(root: HTMLElement) {
    this.root = root;
    document.addEventListener('keydown', (e) => {
      if (!this.runner || this.modalOpen) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        this.onTap();
      }
    });
  }

  // ───────── 타이틀 ─────────

  showTitle() {
    this.stopTimers();
    this.runner = null;
    clear(this.root);
    const screen = h(
      'div.title-screen',
      {},
      h('img.title-hero', { src: 'portraits/satsuki_full.jpg', alt: '', onerror: (e: Event) => (e.target as HTMLElement).remove() }),
      petals(),
      h('div.title-sub', {}, '주술회전 개인 팬게임 · 비상업'),
      h('h1.title-main', {}, '카게 사츠키'),
      h('div.title-tag', {}, '— 그 선이 남아 있는 일격 —'),
      h(
        'div.menu',
        {},
        h('button.primary', { onclick: () => this.newGame() }, '새 게임'),
        h('button', { onclick: () => this.openSlots('load') }, '불러오기'),
        h('button', { onclick: () => this.showGallery() }, '엔딩 도감'),
        h('button', {
          onclick: () =>
            this.openDebug(createInitialState(), START_SCENE, (r) => {
              if (r) this.startGame(r.state, r.jumpTo ?? START_SCENE);
            }),
        }, '디버그 메뉴'),
      ),
    );
    this.root.append(screen);
  }

  private showGallery() {
    clear(this.root);
    this.root.append(
      h(
        'div.title-screen',
        {},
        h('h2', {}, '엔딩 도감'),
        h('p.muted', {}, '준비 중입니다. 4단계(엔딩 판정기)에서 23개 엔딩과 달성 기록이 들어갑니다.'),
        h('div.menu', {}, h('button', { onclick: () => this.showTitle() }, '돌아가기')),
      ),
    );
  }

  // ───────── 게임 시작 ─────────

  private newGame() {
    this.startGame(createInitialState(), START_SCENE);
  }

  private startGame(state: GameState, sceneId: string, index = 0, log: Runner['log'] = []) {
    this.runner = new Runner(SCENES, state, { scene: sceneId, index });
    this.runner.log = log;
    this.buildGameScreen();
    this.render(this.runner.current());
  }

  private buildGameScreen() {
    clear(this.root);
    this.bgImg = h('div.bg-img');
    this.portrait = h('div.portrait');
    this.nameplate = h('div.nameplate');
    this.textEl = h('div.text');
    this.dialog = h('div.dialog', {}, this.portrait, this.nameplate, this.textEl, h('div.next-mark', {}, '▼'));
    this.layer = h('div.layer');
    this.chapterEl = h('div.banner-title');
    this.badgeEl = h('div.badge');
    const railBtn = (icon: string, label: string, fn: () => void) => {
      const b = h('button.rail-btn', { onclick: (e: Event) => { e.stopPropagation(); fn(); }, 'aria-label': label });
      b.append(icon ? iconEl(icon) : '', h('span', {}, label));
      return b;
    };
    this.autoBtn = railBtn('auto', '자동', () => this.toggleAuto());
    this.skipBtn = railBtn('skip', '스킵', () => this.toggleSkip());
    const rail = h(
      'div.rail',
      {},
      railBtn('log', '기록', () => this.openLog()),
      railBtn('save', '저장', () => this.openSlots('save')),
      railBtn('load', '불러오기', () => this.openSlots('load')),
      this.autoBtn,
      this.skipBtn,
      railBtn('menu', '메뉴', () => this.openMenu()),
    );
    const top = h('div.topbar', {}, this.badgeEl, h('div.banner', {}, h('span.crest'), this.chapterEl, h('span.crest')));
    this.stage = h(
      'div.stage',
      { onclick: () => this.onTap() },
      this.bgImg,
      petals(),
      this.dialog,
      this.layer,
      top,
      rail,
    );
    this.root.append(this.stage);
  }

  private openMenu() {
    this.modal((close) =>
      h(
        'div.panel.menu-panel',
        {},
        h('h2', {}, '메뉴'),
        h(
          'div.menu',
          {},
          h('button', { onclick: () => { close(); this.openStatus(); } }, '지금 상태'),
          h('button', { onclick: () => { close(); this.openNotebook(); } }, '인물 수첩'),
          h('button', { onclick: () => { close(); this.openDebugInGame(); } }, '디버그 메뉴'),
          h('button', {
            onclick: () => {
              close();
              this.ask('타이틀로 돌아갈까요? 저장하지 않은 진행은 사라집니다.', () => this.showTitle());
            },
          }, '타이틀로'),
          h('button', { onclick: close }, '닫기'),
        ),
      ),
    );
  }

  // ───────── 진행 ─────────

  private render(d: Display) {
    this.stopTimers();
    const bg = getBackground(d.scene.bg);
    this.stage.style.background = bg.gradient;
    this.bgImg.style.backgroundImage = bg.image ? `url("${bg.image}")` : '';
    this.chapterEl.textContent = d.scene.title;
    this.badgeEl.replaceChildren(h('b', {}, d.scene.chapter ? `제${d.scene.chapter}장` : '序'), h('small', {}, d.scene.chapter ? '' : '시험'));
    if (d.kind !== 'line' && this.skip) this.toggleSkip(); // 선택지·전투·결산에서 스킵 멈춤
    clear(this.layer);
    this.layer.classList.remove('active');

    switch (d.kind) {
      case 'line':
        this.showLine(d.speaker, d.text, d.inner);
        break;
      case 'choice':
        this.dialog.classList.add('dim');
        this.layer.classList.add('active');
        this.layer.append(
          h(
            'div.choices',
            {},
            d.prompt ? h('div.choice-prompt', {}, d.prompt) : null,
            d.options.map(({ option, index }) =>
              h('button.choice' + (option.if ? '.hidden-opt' : ''), {
                onclick: (e: Event) => {
                  e.stopPropagation();
                  this.render(this.runner!.choose(index));
                },
              }, option.label),
            ),
          ),
        );
        break;
      case 'battle': {
        this.dialog.classList.add('dim');
        this.layer.classList.add('active');
        const def = findBattle(d.battleId);
        if (def) {
          mountBattle(this.layer, def, this.runner!.state, (result, effects) =>
            this.render(this.runner!.finishBattle(result, effects)),
          );
          break;
        }
        // 전투 데이터가 없으면 결과를 골라 진행
        const node = d.scene.nodes[this.runner!.pos.index];
        const keys =
          node?.type === 'battle' && Object.keys(node.goto).length
            ? (Object.keys(node.goto) as BattleResult[])
            : BATTLE_RESULTS;
        this.layer.append(
          h(
            'div.panel',
            {},
            h('h2', {}, `전투: ${d.battleId}`),
            h('p.muted', {}, '이 전투의 데이터가 아직 없습니다. 결과를 골라 진행합니다.'),
            h('div.btn-row', {}, keys.map((k) =>
              h('button', { onclick: (e: Event) => { e.stopPropagation(); this.render(this.runner!.finishBattle(k)); } }, k),
            )),
          ),
        );
        break;
      }
      case 'training':
        this.dialog.classList.add('dim');
        this.layer.classList.add('active');
        mountTraining(this.layer, d.period, this.runner!.state, () => this.render(this.runner!.finishTraining()));
        break;
      case 'summary':
        this.dialog.classList.add('dim');
        this.layer.classList.add('active');
        this.layer.append(
          h(
            'div.panel',
            {},
            h('h2', {}, d.title),
            statusView(this.runner!.state),
            h('div.btn-row', {}, h('button', { onclick: (e: Event) => { e.stopPropagation(); this.openSlots('save'); } }, '저장'),
              h('button.primary', { onclick: (e: Event) => { e.stopPropagation(); this.render(this.runner!.advance()); } }, '계속')),
          ),
        );
        break;
      case 'end':
        this.showLine('', '— 끝 — (화면을 누르면 타이틀로)', false);
        break;
    }
  }

  private showLine(speaker: string, text: string, inner: boolean) {
    this.dialog.classList.remove('dim');
    const ch = speaker ? findCharacter(speaker) : undefined;
    this.nameplate.textContent = speaker;
    this.nameplate.style.display = speaker ? '' : 'none';
    this.nameplate.style.setProperty('--who', ch?.color ?? 'var(--gold)');
    this.dialog.classList.toggle('inner', inner);
    this.dialog.classList.toggle('narration', !speaker);

    // 초상화: 그림이 있으면 그림, 없으면 이름표 색 박스
    this.dialog.classList.toggle('with-portrait', !!ch && !inner);
    if (ch && !inner) {
      this.portrait.style.display = '';
      this.portrait.style.background = `linear-gradient(180deg, ${ch.color}99, rgba(28, 18, 14, 0.92))`;
      this.portrait.classList.remove('has-img');
      this.portrait.replaceChildren(ch.name);
      if (ch.image) {
        // 그림 파일이 없으면(저장소 클론 등) 색 박스 그대로 둔다
        const img = h('img', { src: ch.image, alt: ch.name });
        img.onload = () => {
          if (this.nameplate.textContent !== ch.name) return; // 이미 다음 대사로 넘어감
          this.portrait.classList.add('has-img');
          this.portrait.replaceChildren(img);
        };
      }
    } else {
      this.portrait.style.display = 'none';
    }

    this.fullText = inner ? `(${text})` : text;
    this.shown = 0;
    this.textEl.textContent = '';
    this.dialog.classList.remove('done');
    if (this.skip) {
      this.typeTimer = window.setInterval(() => {}, 1000); // finishTyping 이 지울 자리
      this.finishTyping();
      return;
    }
    this.typeTimer = window.setInterval(() => {
      this.shown++;
      this.textEl.textContent = this.fullText.slice(0, this.shown);
      if (this.shown >= this.fullText.length) this.finishTyping();
    }, TYPE_MS);
  }

  private get typing() {
    return this.typeTimer !== undefined;
  }

  private finishTyping() {
    window.clearInterval(this.typeTimer);
    this.typeTimer = undefined;
    this.textEl.textContent = this.fullText;
    this.dialog.classList.add('done');
    if (this.skip) this.autoTimer = window.setTimeout(() => this.onTap(), SKIP_DELAY_MS);
    else if (this.auto) this.autoTimer = window.setTimeout(() => this.onTap(), AUTO_DELAY_MS);
  }

  private onTap() {
    if (!this.runner || this.modalOpen) return;
    const d = this.runner.current();
    if (d.kind === 'end') {
      if (!this.typing) this.showTitle();
      else this.finishTyping();
      return;
    }
    if (d.kind !== 'line') return; // 선택지·전투·결산은 버튼으로만
    if (this.typing) {
      this.finishTyping();
      return;
    }
    this.render(this.runner.advance());
  }

  private toggleSkip() {
    this.skip = !this.skip;
    this.skipBtn.classList.toggle('on', this.skip);
    window.clearTimeout(this.autoTimer);
    if (this.skip && this.runner?.current().kind === 'line') {
      if (this.typing) this.finishTyping();
      else this.autoTimer = window.setTimeout(() => this.onTap(), SKIP_DELAY_MS);
    }
  }

  private toggleAuto() {
    this.auto = !this.auto;
    this.autoBtn.classList.toggle('on', this.auto);
    if (this.auto && !this.typing && this.runner?.current().kind === 'line') {
      this.autoTimer = window.setTimeout(() => this.onTap(), AUTO_DELAY_MS);
    } else if (!this.auto) {
      window.clearTimeout(this.autoTimer);
    }
  }

  private stopTimers() {
    window.clearInterval(this.typeTimer);
    window.clearTimeout(this.autoTimer);
    this.typeTimer = undefined;
    this.autoTimer = undefined;
  }

  // ───────── 모달 ─────────

  private modal(build: (close: () => void) => HTMLElement, onClose?: () => void) {
    if (this.skip) this.toggleSkip();
    this.modalOpen = true;
    window.clearTimeout(this.autoTimer);
    const overlay = h('div.overlay', { onclick: (e: Event) => e.stopPropagation() });
    const close = () => {
      overlay.remove();
      this.modalOpen = false;
      onClose?.();
      if (this.auto && this.runner && !this.typing && this.runner.current().kind === 'line') {
        this.autoTimer = window.setTimeout(() => this.onTap(), AUTO_DELAY_MS);
      }
    };
    overlay.append(build(close));
    this.root.append(overlay);
  }

  /** 브라우저 confirm 대신 쓰는 확인 창 (임베드 화면에서는 confirm 이 막힘) */
  private ask(message: string, onYes: () => void) {
    const overlay = h('div.overlay.top', { onclick: (e: Event) => e.stopPropagation() });
    const wasOpen = this.modalOpen;
    this.modalOpen = true;
    const done = (yes: boolean) => {
      overlay.remove();
      this.modalOpen = wasOpen;
      if (yes) onYes();
    };
    overlay.append(
      h(
        'div.panel.confirm',
        {},
        h('p', {}, message),
        h('div.btn-row', {}, h('button', { onclick: () => done(false) }, '취소'), h('button.primary', { onclick: () => done(true) }, '확인')),
      ),
    );
    this.root.append(overlay);
  }

  private openLog() {
    const log = this.runner?.log ?? [];
    this.modal((close) => {
      const list = h(
        'div.log-list',
        {},
        log.length ? null : h('p.muted', {}, '아직 기록이 없습니다.'),
        log.map((l) =>
          h(
            'div.log-item' + (l.choice ? '.log-choice' : '') + (l.inner ? '.log-inner' : ''),
            {},
            l.speaker ? h('b', { style: `color:${findCharacter(l.speaker)?.color ?? '#ccc'}` }, l.speaker) : null,
            h('span', {}, l.choice ? `▶ ${l.text}` : l.inner ? `(${l.text})` : l.text),
          ),
        ),
      );
      const panel = h('div.panel', {}, h('h2', {}, '로그'), list, h('div.btn-row', {}, h('button', { onclick: close }, '닫기')));
      requestAnimationFrame(() => (list.scrollTop = list.scrollHeight));
      return panel;
    });
  }

  private openStatus() {
    if (!this.runner) return;
    const st = this.runner.state;
    this.modal((close) =>
      h('div.panel', {}, h('h2', {}, '지금 상태'), statusView(st), h('div.btn-row', {}, h('button', { onclick: close }, '닫기'))),
    );
  }

  private openNotebook() {
    if (!this.runner) return;
    const st = this.runner.state;
    this.modal((close) =>
      h('div.panel', {}, h('h2', {}, '인물 수첩'), notebookView(st), h('div.btn-row', {}, h('button', { onclick: close }, '닫기'))),
    );
  }

  private openSlots(mode: 'save' | 'load') {
    this.modal((close) => {
      const panel = h('div.panel');
      const note = h('p.muted');
      const draw = () => {
        let slots: ReturnType<typeof listSlots>;
        try {
          slots = listSlots();
        } catch {
          slots = Array(SLOT_COUNT).fill(null);
          note.textContent = '이 브라우저에서는 저장소를 쓸 수 없습니다.';
        }
        panel.replaceChildren(
          h('h2', {}, mode === 'save' ? '저장' : '불러오기'),
          note,
          ...Array.from({ length: SLOT_COUNT }, (_, i) => {
            const s = slots[i];
            const info = s
              ? `${s.chapter ? `제${s.chapter}장 · ` : ''}${s.sceneTitle}  ·  ${new Date(s.savedAt).toLocaleString('ko-KR')}`
              : '비어 있음';
            const disabled = mode === 'load' && !s;
            return h('button.slot', {
              disabled,
              onclick: () => {
                if (mode === 'save') {
                  const doSave = () => {
                    const r = this.runner!;
                    const d = r.current(); // 위치를 화면에 보이는 노드로 맞춘 뒤 저장
                    try {
                      saveSlot(i, {
                        sceneTitle: d.scene.title,
                        chapter: d.scene.chapter,
                        state: cloneState(r.state),
                        pos: { ...r.pos },
                        log: r.log,
                      });
                    } catch {
                      note.textContent = '이 브라우저에서는 저장할 수 없습니다 (저장소가 막혀 있음).';
                    }
                    draw();
                  };
                  if (s) this.ask(`슬롯 ${i + 1}에 덮어쓸까요?`, doSave);
                  else doSave();
                } else {
                  let data: ReturnType<typeof loadSlot> = null;
                  try {
                    data = loadSlot(i);
                  } catch {
                    /* 저장소 막힘 */
                  }
                  if (!data) return;
                  close();
                  this.startGame(data.state, data.pos.scene, data.pos.index, data.log);
                }
              },
            }, h('b', {}, `슬롯 ${i + 1}`), h('span', {}, info));
          }),
          h('div.btn-row', {}, h('button', { onclick: close }, '닫기')),
        );
      };
      draw();
      return panel;
    });
  }

  private openDebug(state: GameState, sceneId: string | undefined, done: Parameters<typeof openDebugPanel>[4]) {
    this.modalOpen = true;
    window.clearTimeout(this.autoTimer);
    openDebugPanel(this.root, SCENES, state, sceneId, (r) => {
      this.modalOpen = false;
      done(r);
    });
  }

  private openDebugInGame() {
    const r = this.runner;
    if (!r) return;
    this.openDebug(r.state, r.pos.scene, (res) => {
      if (!res) return;
      r.state = res.state;
      if (res.jumpTo) r.jump(res.jumpTo);
      this.render(r.current());
    });
  }
}
