// 배경 그라데이션. 그림이 생기면 image 에 경로를 넣으면 그 위에 덮인다.

export interface Background {
  gradient: string;
  image: string;
}

export const BACKGROUNDS: Record<string, Background> = {
  default: { gradient: 'linear-gradient(180deg, #16161f 0%, #0b0b10 100%)', image: '' },
  kage_dawn: { gradient: 'linear-gradient(180deg, #2b2440 0%, #5a4a6a 55%, #c9a48a 100%)', image: '' },
  school_gate: { gradient: 'linear-gradient(180deg, #4a6d8c 0%, #9ab6c9 60%, #d8d2c2 100%)', image: '' },
  night_room: { gradient: 'linear-gradient(180deg, #0d1022 0%, #1d2240 70%, #2c2a3a 100%)', image: '' },
  ruin: { gradient: 'linear-gradient(180deg, #2a2a2a 0%, #3c3530 60%, #1a1614 100%)', image: '' },
};

export const getBackground = (key?: string) => BACKGROUNDS[key ?? 'default'] ?? BACKGROUNDS.default;
