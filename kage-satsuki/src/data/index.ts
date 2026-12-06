// 모든 씬 데이터를 모으는 곳. 아크 데이터 파일이 생기면 여기에 더한다.

import { Runner } from '../engine/runner';
import { cloneState } from '../engine/state';
import type { EndingGrade, GameState, Scene } from '../engine/types';
import { ARC1_SCENES } from './arc1';
import { TEST_SCENES } from './scenes_test';
import { arc2 } from './story/arc2';
import { arc3 } from './story/arc3';
import { arc4 } from './story/arc4';
import { arc5 } from './story/arc5';
import { endings, ENDING_LIST } from './story/endings';

export const SCENES: Scene[] = [...ARC1_SCENES, ...arc2, ...arc3, ...arc4, ...arc5, ...endings, ...TEST_SCENES];

/** 새 게임 시작 씬 */
export const START_SCENE = 'ch01_p1';

/** 엔진 동작 확인용 테스트 씬 시작점 (디버그 메뉴에서 이동) */
export const TEST_START_SCENE = 'test_01_lines';

/** 엔딩 판정이 시작되는 씬 */
export const ENDING_EVAL_SCENE = 'ending_eval';

export interface EndingInfo {
  id: string;
  title: string;
  grade: EndingGrade;
  /** 이 엔딩의 장면 id (디버그에서 바로 가기) */
  scene: string;
  char: string | null;
}

/** 갤러리 23칸: ENDING_LIST 순서대로, 제목은 씬 데이터의 ending 노드에서 */
export const ENDINGS: EndingInfo[] = ENDING_LIST.map((e) => {
  for (const s of SCENES) {
    for (const n of s.nodes) {
      if (n.type === 'ending' && n.id === e.id) return { id: e.id, title: n.title, grade: n.grade, scene: s.id, char: e.char };
    }
  }
  throw new Error(`엔딩 데이터 없음: ${e.id}`);
});

export const GRADE_LABEL: Record<EndingGrade, string> = {
  true: '진 엔딩',
  good: '굿 엔딩',
  bitter: '비터 엔딩',
  bad: '배드 엔딩',
  special: '특별 엔딩',
  hidden: '히든 엔딩',
};

/** 엔딩 판정: 지금 상태로 ending_eval 에 들어가면 어느 엔딩이 되는지 (상태는 건드리지 않음) */
export function evaluateEnding(state: GameState): EndingInfo {
  const r = new Runner(SCENES, cloneState(state), { scene: ENDING_EVAL_SCENE, index: 0 });
  let d = r.current();
  for (let i = 0; i < 200 && d.kind === 'line'; i++) d = r.advance();
  if (d.kind !== 'ending') throw new Error(`엔딩에 닿지 못함: ${d.scene.id}`);
  const id = d.id;
  return ENDINGS.find((e) => e.id === id)!;
}
