// 장식: 레일 아이콘(단순 선 그림)과 흩날리는 꽃잎

const SVG = 'http://www.w3.org/2000/svg';

const ICONS: Record<string, string> = {
  log: 'M6 4h12v16H6z M9 8h6 M9 12h6 M9 16h4',
  save: 'M5 4h11l3 3v13H5z M8 4v5h7V4 M8 20v-6h8v6',
  load: 'M12 4v10 M8 10l4 4 4-4 M5 16v4h14v-4',
  auto: 'M12 3a9 9 0 1 0 0.01 0z M10 8.5v7l6-3.5z',
  skip: 'M6 7v10l7-5z M13 7v10l7-5z',
  menu: 'M5 7h14 M5 12h14 M5 17h14',
};

export function iconEl(name: string): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', ICONS[name] ?? '');
  svg.append(path);
  return svg;
}

/** 화면 위로 천천히 떨어지는 꽃잎 (움직임 줄이기 설정이면 CSS 에서 멈춤) */
export function petals(count = 9): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'petals';
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    p.style.left = `${(i * 37 + 11) % 100}%`;
    p.style.animationDelay = `${-(i * 2.3) % 14}s`;
    p.style.animationDuration = `${11 + (i % 4) * 2.5}s`;
    p.style.setProperty('--drift', `${(i % 2 ? 1 : -1) * (30 + (i * 13) % 50)}px`);
    p.style.setProperty('--s', `${0.7 + (i % 3) * 0.25}`);
    wrap.append(p);
  }
  return wrap;
}
