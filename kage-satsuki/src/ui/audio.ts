// 효과음·배경음. 파일이 없으면 아무 일도 하지 않는다 (src/data/audio.ts 목록 기준).

import { AUDIO_EXT, AUDIO_FILES } from '../data/audio';

export type SfxName = 'slash' | 'blackflash' | 'art' | 'hit' | 'domain' | 'ui_select' | 'week_end';
export type BgmName = 'home' | 'daily' | 'battle' | 'boss' | 'sad' | 'ending';

let current: { name: BgmName; el: HTMLAudioElement } | null = null;

export function sfx(name: SfxName) {
  if (!AUDIO_FILES.sfx.includes(name)) return;
  try {
    const a = new Audio(`sfx/${name}.${AUDIO_EXT}`);
    a.volume = 0.7;
    void a.play().catch(() => {});
  } catch {
    /* 재생 불가 환경 */
  }
}

export function bgm(name: BgmName | null) {
  if (current?.name === name) return;
  current?.el.pause();
  current = null;
  if (!name || !AUDIO_FILES.bgm.includes(name)) return;
  try {
    const el = new Audio(`bgm/${name}.${AUDIO_EXT}`);
    el.loop = true;
    el.volume = 0.45;
    void el.play().catch(() => {});
    current = { name, el };
  } catch {
    /* 재생 불가 환경 */
  }
}
