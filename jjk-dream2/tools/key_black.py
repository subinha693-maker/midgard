# 받은 JPG 그림의 검은 바탕을 투명하게 바꿔 PNG 로 저장 (개발용 도구)
#  사용: python3 tools/key_black.py 원본.jpg 결과.png [문턱값=20] [최소덩어리=30]
#  검은(어두운) 칸이 이어진 큰 덩어리만 지운다 → 그림 안의 작은 검은 점·테두리는 남음
import sys
from collections import deque
from PIL import Image

def key(src, dst, th=20, minsize=30):
    im = Image.open(src).convert('RGB'); w, h = im.size
    px = im.load()
    dark = [[max(px[x, y]) <= th for x in range(w)] for y in range(h)]
    seen = [[False] * w for _ in range(h)]
    out = Image.new('RGBA', (w, h)); op = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]; op[x, y] = (r, g, b, 255)
    for y in range(h):
        for x in range(w):
            if not dark[y][x] or seen[y][x]: continue
            comp = []; q = deque([(x, y)]); seen[y][x] = True
            while q:
                cx, cy = q.popleft(); comp.append((cx, cy))
                for nx, ny in ((cx+1,cy),(cx-1,cy),(cx,cy+1),(cx,cy-1)):
                    if 0 <= nx < w and 0 <= ny < h and dark[ny][nx] and not seen[ny][nx]:
                        seen[ny][nx] = True; q.append((nx, ny))
            if len(comp) >= minsize:
                for cx, cy in comp: op[cx, cy] = (0, 0, 0, 0)
    out.save(dst)

if __name__ == '__main__':
    a = sys.argv
    key(a[1], a[2], int(a[3]) if len(a) > 3 else 20, int(a[4]) if len(a) > 4 else 30)
