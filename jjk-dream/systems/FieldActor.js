// 맵 위의 캐릭터 한 명 (주인공·NPC). 칸 단위로 움직이고 걷기 그림을 바꾼다.
const TILE = 48;
const DIRS = {
  down: [0, 1], left: [-1, 0], right: [1, 0], up: [0, -1],
};
const DIR_ROW = { down: 0, left: 1, right: 2, up: 3 };

// data/sprites.js 의 항목 → 텍스처 키, 칸 크기, 시작 칸 계산
function spriteInfo(key) {
  const sp = DATA.sprites && DATA.sprites[key];
  if (!sp) return null;
  const frame = sp.frame || 32;
  const info = { tex: 'chr_' + key, frame, rows: sp.rows || [0, 1, 2, 3], baseCol: 0, baseRow: 0, cols: 3 };
  if (sp.index !== undefined) {
    info.baseCol = (sp.index % 4) * 3;
    info.baseRow = Math.floor(sp.index / 4) * 4;
    info.cols = 12;
  }
  return info;
}

// 걷기 시트에서 (방향, 걸음 칸) → 프레임 번호
function spriteFrame(info, dir, step) {
  const row = info.baseRow + info.rows[DIR_ROW[dir] ?? 0];
  return row * info.cols + info.baseCol + step;
}

class FieldActor {
  constructor(scene, spriteKey, x, y, dir = 'down') {
    this.scene = scene;
    this.x = x; this.y = y;
    this.dir = dir;
    this.moving = false;
    this.step = 1;
    this.stepCount = 0;
    this.setSprite(spriteKey);
  }

  setSprite(key) {
    if (this.sprite) this.sprite.destroy();
    this.spriteKey = key;
    this.info = key ? spriteInfo(key) : null;
    if (key && !this.info) Loader.warn(`도트 "${key}" 가 data/sprites.js 에 없습니다`);
    if (this.info && this.scene.textures.exists(this.info.tex)) {
      this.sprite = this.scene.add.sprite(0, 0, this.info.tex, 0).setOrigin(0.5, 1);
      this.sprite.setScale(TILE / this.info.frame);
    } else {
      this.sprite = null;
    }
    this.place();
    this.refreshFrame();
  }

  place() {
    if (!this.sprite) return;
    this.sprite.setPosition(this.x * TILE + TILE / 2, this.y * TILE + TILE);
    this.sprite.setDepth(this.sprite.y);
  }

  refreshFrame() {
    if (!this.sprite || !this.info) return;
    this.sprite.setFrame(spriteFrame(this.info, this.dir, this.step));
  }

  face(dir) {
    if (!DIRS[dir]) return;
    this.dir = dir;
    this.refreshFrame();
  }

  faceToward(x, y) {
    const dx = x - this.x, dy = y - this.y;
    if (Math.abs(dx) > Math.abs(dy)) this.face(dx > 0 ? 'right' : 'left');
    else if (dy !== 0) this.face(dy > 0 ? 'down' : 'up');
  }

  // 한 칸 이동 (frames = 걸리는 프레임 수). 끝나면 Promise 해결
  moveStep(dir, frames) {
    this.face(dir);
    const [dx, dy] = DIRS[dir];
    this.x += dx; this.y += dy;
    this.moving = true;
    const ms = frames * 1000 / 60;
    return new Promise(resolve => {
      if (!this.sprite) { this.moving = false; resolve(); return; }
      const tx = this.x * TILE + TILE / 2, ty = this.y * TILE + TILE;
      this.stepCount++;
      // 걷기 그림: 0 → 1 → 2 → 1 …
      this.step = this.stepCount % 2 ? 0 : 2;
      this.refreshFrame();
      this.scene.tweens.add({
        targets: this.sprite, x: tx, y: ty, duration: ms,
        onUpdate: () => this.sprite.setDepth(this.sprite.y),
        onComplete: () => {
          this.moving = false;
          this.step = 1;
          this.refreshFrame();
          resolve();
        },
      });
    });
  }

  setVisible(v) { if (this.sprite) this.sprite.setVisible(v); }
  destroy() { if (this.sprite) this.sprite.destroy(); this.sprite = null; }
}
