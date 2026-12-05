// 화면에 쓰는 인물 정보. 그림이 생기면 image 에 경로를 넣는다 (예: 'images/satsuki.png', public/ 기준).
// 대사 데이터의 speaker 는 아래 name 과 같은 글자로 쓴다.

import type { CharId } from '../engine/types';

export interface CharacterInfo {
  name: string;
  /** 이름표 색 */
  color: string;
  /** 초상화 경로 (비어 있으면 색 박스로 대체) */
  image: string;
  /** 호감도 변수와 연결되는 id */
  id?: CharId;
}

export const CHARACTERS: CharacterInfo[] = [
  { name: '사츠키', color: '#8f7bd6', image: '' },
  { name: '이타도리', color: '#e0705a', image: '', id: 'itadori' },
  { name: '후시구로', color: '#4f7fc9', image: '', id: 'fushiguro' },
  { name: '쿠기사키', color: '#d9a03f', image: '', id: 'kugisaki' },
  { name: '마키', color: '#5fa86b', image: '', id: 'maki' },
  { name: '고죠', color: '#7cc6e0', image: '', id: 'gojo' },
  { name: '나나미', color: '#c9b46a', image: '', id: 'nanami' },
  { name: '가주', color: '#6b6b78', image: '' },
  { name: '언니', color: '#9a5a7a', image: '' },
];

/** 호감도 표시용 이름 */
export const CHAR_LABELS: Record<CharId, string> = {
  itadori: '이타도리',
  fushiguro: '후시구로',
  kugisaki: '쿠기사키',
  maki: '마키',
  gojo: '고죠',
  nanami: '나나미',
};

export const findCharacter = (speaker: string) => CHARACTERS.find((c) => c.name === speaker);
