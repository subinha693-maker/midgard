// 2차~5차 스토리 데이터 공통 헬퍼 (사용자가 준 스토리 데이터 묶음의 helpers.ts 를 이 빌드의 타입에 맞춘 것)

import { ROUTE_CHARS, type Effect, type Node, type RouteCharId, type Scene } from '../../engine/types';

export { ROUTE_CHARS };
export type CharId = RouteCharId;

/** 지문 */
export const N = (text: string): Node => ({ type: 'line', speaker: '', text });
/** 대사 */
export const L = (speaker: string, text: string): Node => ({ type: 'line', speaker, text });
/** 사츠키 독백 */
export const I = (text: string): Node => ({ type: 'line', speaker: '사츠키', text, inner: true });
/** 이동 */
export const G = (scene: string): Node => ({ type: 'goto', scene });
/** 효과만 적용 */
export const E = (effect: Effect): Node => ({ type: 'effect', effect });
/** 결산 화면 */
export const S = (title: string): Node => ({ type: 'summary', title });

/** 호감도 1위 인물(topChar)에 따라 갈라지는 짧은 장면 묶음 */
export function byTop(
  id: string,
  chapter: number,
  title: string,
  bg: string,
  per: Record<CharId, Node[]>,
  next: string,
): Scene[] {
  return [
    {
      id,
      chapter,
      title,
      bg,
      nodes: [{ type: 'branch', cases: ROUTE_CHARS.map((c) => ({ if: `topChar == '${c}'`, goto: `${id}_${c}` })), else: `${id}_gojo` }],
    },
    ...ROUTE_CHARS.map((c): Scene => ({ id: `${id}_${c}`, chapter, title, bg, nodes: [...per[c], G(next)] })),
  ];
}

/** 육성 기간 장면 */
export const training = (id: string, chapter: number, period: string, label: string, bg: string, next: string): Scene => ({
  id,
  chapter,
  title: `육성 · ${label}`,
  bg,
  nodes: [N(`— ${label} —  다음 이야기까지 시간이 있다. 한 주씩 계획을 세우자.`), { type: 'training', period }, G(next)],
});
