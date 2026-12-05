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
  city_day: { gradient: 'linear-gradient(180deg, #5b7894 0%, #a8b4bd 55%, #6d6a66 100%)', image: '' },
  detention: { gradient: 'linear-gradient(180deg, #1a0d0f 0%, #3d1518 50%, #120809 100%)', image: '' },
  training: { gradient: 'linear-gradient(180deg, #6f8a6a 0%, #b9b08f 60%, #7a6a52 100%)', image: '' },
  alley: { gradient: 'linear-gradient(180deg, #2b2f3d 0%, #4a4a52 60%, #1c1a1d 100%)', image: '' },
  forest: { gradient: 'linear-gradient(180deg, #1f3a2b 0%, #2f5a3c 55%, #14241b 100%)', image: '' },
  veil: { gradient: 'linear-gradient(180deg, #050507 0%, #1b1224 55%, #050507 100%)', image: '' },
  field_day: { gradient: 'linear-gradient(180deg, #7fa6c9 0%, #d8d2b8 60%, #b89a6a 100%)', image: '' },
  kage_room: { gradient: 'linear-gradient(180deg, #2a1810 0%, #4a2a1a 55%, #1a0f0a 100%)', image: '' },
  ruin: { gradient: 'linear-gradient(180deg, #2a2a2a 0%, #3c3530 60%, #1a1614 100%)', image: '' },
};

export const getBackground = (key?: string) => BACKGROUNDS[key ?? 'default'] ?? BACKGROUNDS.default;
