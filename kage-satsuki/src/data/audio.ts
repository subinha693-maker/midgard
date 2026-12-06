// 사운드 파일 목록. public/sfx, public/bgm 에 파일을 넣고 여기에 이름을 적는다.
// 목록에 없는 이름은 요청하지 않고 조용히 넘어간다 (없는 파일을 불러서 생기는 오류 방지).

export const AUDIO_EXT = 'mp3';

export const AUDIO_FILES: { sfx: string[]; bgm: string[] } = {
  // 예: sfx: ['slash', 'blackflash', 'art', 'hit', 'domain', 'ui_select', 'week_end'],
  sfx: [],
  // 예: bgm: ['home', 'daily', 'battle', 'boss', 'sad', 'ending'],
  bgm: [],
};
