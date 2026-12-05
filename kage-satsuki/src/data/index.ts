// 모든 씬 데이터를 모으는 곳. 아크 데이터 파일이 생기면 여기에 더한다.

import type { Scene } from '../engine/types';
import { TEST_SCENES } from './scenes_test';

export const SCENES: Scene[] = [...TEST_SCENES];

/** 새 게임 시작 씬 */
export const START_SCENE = 'test_01_lines';
