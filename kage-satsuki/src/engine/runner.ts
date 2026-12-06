// 씬 진행기. 화면과 분리된 순수 로직이라 테스트에서 그대로 돌릴 수 있다.

import { compileCondition, evalCondition } from './condition';
import { applyEffect } from './state';
import type { BattleResult, ChoiceOption, Effect, EndingGrade, GameState, LogEntry, Node, Position, Scene } from './types';

/** 화면이 보여 줘야 하는 것 */
export type Display =
  | { kind: 'line'; scene: Scene; speaker: string; text: string; inner: boolean }
  | { kind: 'choice'; scene: Scene; prompt?: string; options: { option: ChoiceOption; index: number }[] }
  | { kind: 'battle'; scene: Scene; battleId: string }
  | { kind: 'summary'; scene: Scene; title: string }
  | { kind: 'training'; scene: Scene; period: string }
  | { kind: 'ending'; scene: Scene; id: string; title: string; grade: EndingGrade }
  | { kind: 'end'; scene: Scene };

export const PLACEHOLDER_PREFIX = '__placeholder__:';

/** 데이터가 없는 씬으로 가면 끊기지 않도록 "준비 중" 씬을 만들어 준다 */
export function placeholderScene(id: string): Scene {
  return {
    id: PLACEHOLDER_PREFIX + id,
    chapter: 0,
    title: '준비 중',
    nodes: [
      { type: 'line', speaker: '', text: `이 장면(${id})은 아직 준비 중입니다.` },
      { type: 'line', speaker: '', text: '다음 업데이트를 기다려 주세요. 메뉴의 디버그에서 다른 씬으로 이동할 수 있습니다.' },
    ],
  };
}

const MAX_AUTO_STEPS = 1000;

export class Runner {
  readonly scenes: Map<string, Scene>;
  state: GameState;
  pos: Position;
  log: LogEntry[] = [];
  /** 효과가 적용될 때마다 불린다 (화면의 알림 토스트용) */
  onEffect?: (e: Effect) => void;
  /** 효과 노드의 연출 (화면이 꺼내 가서 재생) */
  fxQueue: string[] = [];

  constructor(scenes: Scene[], state: GameState, pos: Position) {
    this.scenes = new Map(scenes.map((s) => [s.id, s]));
    this.state = state;
    this.pos = { ...pos };
  }

  private apply(e: Effect | undefined) {
    if (!e) return;
    applyEffect(this.state, e);
    this.onEffect?.(e);
  }

  /** 육성 노드 뒤에 이어지는 이야기 장면 (「원작 사건으로」 안내용) */
  nextSceneAfter(): Scene | undefined {
    const nodes = this.scene.nodes;
    for (let i = this.pos.index + 1; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.type === 'goto') return this.scenes.get(n.scene);
    }
    return undefined;
  }

  getScene(id: string): Scene {
    return this.scenes.get(id) ?? placeholderScene(id.replace(PLACEHOLDER_PREFIX, ''));
  }

  get scene(): Scene {
    return this.getScene(this.pos.scene);
  }

  jump(sceneId: string) {
    this.pos = { scene: sceneId, index: 0 };
  }

  /**
   * 지금 위치부터 화면에 보일 노드까지 진행한다.
   * effect / goto / branch 노드는 여기서 처리하고 지나간다.
   */
  current(): Display {
    for (let guard = 0; guard < MAX_AUTO_STEPS; guard++) {
      const scene = this.scene;
      const node: Node | undefined = scene.nodes[this.pos.index];
      if (!node) return { kind: 'end', scene };
      switch (node.type) {
        case 'line':
          return { kind: 'line', scene, speaker: node.speaker, text: node.text, inner: !!node.inner };
        case 'choice': {
          const options = node.options
            .map((option, index) => ({ option, index }))
            .filter(({ option }) => evalCondition(option.if, this.state));
          if (options.length === 0) {
            // 보일 선택지가 하나도 없으면 건너뛴다 (데이터 실수 방지)
            this.pos.index++;
            continue;
          }
          return { kind: 'choice', scene, prompt: node.prompt, options };
        }
        case 'battle':
          return { kind: 'battle', scene, battleId: node.battleId };
        case 'summary':
          return { kind: 'summary', scene, title: node.title };
        case 'training':
          return { kind: 'training', scene, period: node.period };
        case 'ending':
          return { kind: 'ending', scene, id: node.id, title: node.title, grade: node.grade };
        case 'effect':
          this.apply(node.effect);
          if (node.fx) this.fxQueue.push(node.fx);
          this.pos.index++;
          continue;
        case 'goto':
          this.jump(node.scene);
          continue;
        case 'branch': {
          const hit = node.cases.find((c) => evalCondition(c.if, this.state));
          this.jump(hit ? hit.goto : node.else);
          continue;
        }
      }
    }
    throw new Error(`씬 진행이 ${MAX_AUTO_STEPS}번 넘게 이어짐 (goto 순환?): ${this.pos.scene}`);
  }

  /** 대사·결산 화면을 넘긴다 */
  advance(): Display {
    const d = this.current();
    if (d.kind === 'line') {
      this.log.push({ speaker: d.speaker, text: d.text, inner: d.inner });
      this.pos.index++;
    } else if (d.kind === 'summary') {
      this.pos.index++;
    }
    return this.current();
  }

  /** 선택지 고르기. optionIndex 는 원래 options 배열의 번호 */
  choose(optionIndex: number): Display {
    const scene = this.scene;
    const node = scene.nodes[this.pos.index];
    if (node?.type !== 'choice') throw new Error('지금은 선택지가 아님');
    const option = node.options[optionIndex];
    if (!option || !evalCondition(option.if, this.state)) throw new Error('고를 수 없는 선택지');
    this.log.push({ speaker: '', text: option.label, choice: true });
    this.apply(option.effect);
    if (option.goto) this.jump(option.goto);
    else this.pos.index++;
    return this.current();
  }

  /** 육성 기간이 끝나면 다음 노드로 */
  finishTraining(): Display {
    const node = this.scene.nodes[this.pos.index];
    if (node?.type !== 'training') throw new Error('지금은 육성 기간이 아님');
    delete this.state.training;
    this.pos.index++;
    return this.current();
  }

  /** 전투 결과 기록 후 진행 */
  finishBattle(result: BattleResult, effects: Effect[] = []): Display {
    const node = this.scene.nodes[this.pos.index];
    if (node?.type !== 'battle') throw new Error('지금은 전투가 아님');
    for (const e of effects) this.apply(e);
    this.state.battles[node.record ?? node.battleId] = result;
    const target = node.goto[result];
    if (target) this.jump(target);
    else this.pos.index++;
    return this.current();
  }
}

export interface ValidationIssue {
  scene: string;
  level: 'error' | 'warn';
  message: string;
}

/** 씬 데이터 점검: 중복 id, 조건식 문법, 없는 씬으로 가는 goto(경고: 준비 중으로 연결됨) */
export function validateScenes(scenes: Scene[], battleIds?: string[], periodIds?: string[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const ids = new Set<string>();
  for (const s of scenes) {
    if (ids.has(s.id)) issues.push({ scene: s.id, level: 'error', message: '씬 id 중복' });
    ids.add(s.id);
  }
  const checkCond = (scene: string, c: string | undefined) => {
    if (c == null) return;
    try {
      compileCondition(c);
    } catch (e) {
      issues.push({ scene, level: 'error', message: `조건식 오류: ${(e as Error).message}` });
    }
  };
  const checkGoto = (scene: string, target: string | undefined) => {
    if (target && !ids.has(target)) {
      issues.push({ scene, level: 'warn', message: `없는 씬 '${target}' → 준비 중으로 연결` });
    }
  };
  for (const s of scenes) {
    for (const n of s.nodes) {
      if (n.type === 'choice') {
        for (const o of n.options) {
          checkCond(s.id, o.if);
          checkGoto(s.id, o.goto);
        }
      } else if (n.type === 'branch') {
        for (const c of n.cases) {
          checkCond(s.id, c.if);
          checkGoto(s.id, c.goto);
        }
        checkGoto(s.id, n.else);
      } else if (n.type === 'goto') {
        checkGoto(s.id, n.scene);
      } else if (n.type === 'battle') {
        for (const t of Object.values(n.goto)) checkGoto(s.id, t);
        if (battleIds && !battleIds.includes(n.battleId)) {
          issues.push({ scene: s.id, level: 'warn', message: `전투 데이터 없음 '${n.battleId}' → 결과를 골라 진행` });
        }
      } else if (n.type === 'training') {
        if (periodIds && !periodIds.includes(n.period)) {
          issues.push({ scene: s.id, level: 'error', message: `육성 기간 데이터 없음 '${n.period}'` });
        }
      }
    }
  }
  return issues;
}
