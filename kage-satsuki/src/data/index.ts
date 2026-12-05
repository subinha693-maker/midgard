// 모든 씬 데이터를 모으는 곳. 아크 데이터 파일이 생기면 여기에 더한다.

import type { Scene } from '../engine/types';
import { ARC1_SCENES } from './arc1';
import { TEST_SCENES } from './scenes_test';

export const SCENES: Scene[] = [...ARC1_SCENES, ...TEST_SCENES];

/** 새 게임 시작 씬 */
export const START_SCENE = 'ch01_p1';

/** 엔진 동작 확인용 테스트 씬 시작점 (디버그 메뉴에서 이동) */
export const TEST_START_SCENE = 'test_01_lines';
