// 화면에 쓰는 인물 정보. image 는 public/ 기준 경로.
// public/portraits/ 는 개인용 그림이라 git 에 올리지 않는다 (.gitignore). 파일이 없으면 색 박스로 대체된다.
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
  { name: '사츠키', color: '#8a4f8f', image: 'portraits/satsuki.jpg' },
  { name: '이타도리', color: '#e0705a', image: 'portraits/itadori.jpg', id: 'itadori' },
  { name: '후시구로', color: '#4f7fc9', image: 'portraits/fushiguro.jpg', id: 'fushiguro' },
  { name: '쿠기사키', color: '#d9a03f', image: 'portraits/kugisaki.jpg', id: 'kugisaki' },
  { name: '마키', color: '#5fa86b', image: 'portraits/maki.jpg', id: 'maki' },
  { name: '고죠', color: '#7cc6e0', image: 'portraits/gojo.jpg', id: 'gojo' },
  { name: '나나미', color: '#c9b46a', image: 'portraits/nanami.jpg', id: 'nanami' },
  { name: '이누마키', color: '#9a9fc4', image: 'portraits/inumaki.jpg' },
  { name: '판다', color: '#8a8a8a', image: 'portraits/panda.jpg' },
  { name: '메이메이', color: '#4a6a7a', image: 'portraits/meimei.jpg' },
  { name: '토도', color: '#6b5a8a', image: 'portraits/todo.jpg' },
  { name: '미와', color: '#8cc8e6', image: 'portraits/miwa.jpg' },
  { name: '카모', color: '#5a4a6a', image: 'portraits/kamo.jpg' },
  { name: '오코츠', color: '#c9c2b0', image: 'portraits/okkotsu.jpg' },
  { name: '게토', color: '#3f4a5a', image: 'portraits/geto.jpg' },
  { name: '쵸소', color: '#3f8f7a', image: 'portraits/choso.jpg' },
  { name: '켄자쿠', color: '#2e4a5a', image: 'portraits/kenjaku.jpg' },
  { name: '토우지', color: '#4a5a8a', image: 'portraits/toji.jpg' },
  { name: '스쿠나', color: '#b0383f', image: 'portraits/sukuna.jpg' },
  { name: '마히토', color: '#8fa3b0', image: 'portraits/mahito.jpg' },
  { name: '죠고', color: '#c96a2a', image: 'portraits/jogo.jpg' },
  { name: '하나미', color: '#7aa36a', image: 'portraits/hanami.jpg' },
  { name: '다곤', color: '#c97a6a', image: 'portraits/dagon.jpg' },
  { name: '이에이리', color: '#8a6a5a', image: 'portraits/ieiri.jpg' },
  { name: '타카바', color: '#d9b43a', image: 'portraits/takaba.jpg' },
  { name: '니시미야', color: '#e0c060', image: 'portraits/nishimiya.jpg' },
  { name: '메카마루', color: '#7a8a9a', image: 'portraits/mechamaru.jpg' },
  { name: '츠쿠모', color: '#d9c88a', image: 'portraits/tsukumo.jpg' },
  { name: '하카리', color: '#c9a0d0', image: 'portraits/hakari.jpg' },
  { name: '카시모', color: '#5ac8e0', image: 'portraits/kashimo.jpg' },
  { name: '레지', color: '#d9c08a', image: 'portraits/reggie.jpg' },
  { name: '키라라', color: '#7a5ae0', image: 'portraits/kirara.jpg' },
  { name: '히구루마', color: '#8a7a5a', image: 'portraits/higuruma.jpg' },
  { name: '마이', color: '#4a5a7a', image: '' },
  { name: '정보원', color: '#5a5048', image: '' },
  { name: '가주', color: '#6b6b78', image: '' },
  { name: '언니', color: '#9a5a7a', image: '' },
  { name: '야가', color: '#7a6a58', image: '' },
  { name: '이지치', color: '#6a7a8a', image: '' },
  { name: '준페이', color: '#8a9a6a', image: '' },
  { name: '사자', color: '#5a4a4a', image: '' },
  { name: '사범', color: '#6a5a4a', image: '' },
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
