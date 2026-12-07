// 시작: 그림 파일을 모두 불러온다.
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    Loader.bootDone();
    const W = 816, H = 624;
    const bar = this.add.graphics();
    const label = this.add.text(W / 2, H / 2 - 30, '이야기를 불러오는 중…', { fontFamily: DATA.config.font, fontSize: '20px', color: '#ffd2e6' }).setOrigin(0.5);
    this.load.on('progress', v => {
      bar.clear(); bar.fillStyle(0x6b2c52); bar.fillRect(W / 2 - 200, H / 2, 400 * v, 10);
      bar.lineStyle(1, 0xd65a8c); bar.strokeRect(W / 2 - 200, H / 2, 400, 10);
    });
    this.load.on('loaderror', file => Loader.report(`그림 파일 <b>${file.src}</b> 을(를) 불러오지 못했습니다. 파일 이름을 확인하세요.`));

    // 걷기 도트
    for (const [key, sp] of Object.entries(DATA.sprites || {})) {
      if (sp.from) continue;   // 다른 도트로 만드는 그림 (create 에서)
      const f = sp.frame || 32;
      this.load.spritesheet('chr_' + key, `assets/characters/${sp.file}.png`, { frameWidth: f, frameHeight: f });
    }
    // 초상화
    const faces = new Set(Object.values(DATA.speakers || {}).map(s => s.portrait).filter(Boolean));
    for (const sc of Object.values(DATA.script)) for (const l of sc || []) if (l && l.portrait) faces.add(l.portrait);
    faces.forEach(p => this.load.image('face_' + p, `assets/faces/${p}.png`));
    // 타일 시트
    for (const [k, s] of Object.entries(DATA.sheets || {})) this.load.image('sheet_' + k, s.file);
    // 전투 이펙트 (192×192 칸, data/animations.js)
    const fx = new Set(Object.values(DATA.animations || {}).map(a => a.file));
    fx.forEach(f => this.load.spritesheet('fx_' + f, `assets/effects/${f}.png`, { frameWidth: 192, frameHeight: 192 }));
    // 전투 일러스트
    for (const [id, e] of Object.entries(DATA.enemies || {})) {
      if (e.battler) this.load.image('battler_' + id, `assets/enemies/battlers/${e.battler}.png`);
    }
  }

  // sprites.js 에서 from 이 있는 도트: 원래 그림을 한 가지 색으로 칠한 실루엣
  makeSilhouettes() {
    for (const [key, sp] of Object.entries(DATA.sprites || {})) {
      if (!sp.from || !this.textures.exists('chr_' + sp.from)) continue;
      const src = this.textures.get('chr_' + sp.from).getSourceImage();
      const cv = document.createElement('canvas');
      cv.width = src.width; cv.height = src.height;
      const ctx = cv.getContext('2d');
      ctx.drawImage(src, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = sp.color || '#000000';
      ctx.fillRect(0, 0, cv.width, cv.height);
      const f = (DATA.sprites[sp.from].frame) || 32;
      sp.frame = f;
      this.textures.addSpriteSheet('chr_' + key, cv, { frameWidth: f, frameHeight: f });
      this.textures.get('chr_' + key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  }

  create() {
    // 도트 그림은 키워도 또렷하게
    const N = Phaser.Textures.FilterMode.NEAREST;
    this.textures.getTextureKeys().forEach(k => {
      if (k.startsWith('chr_') || k.startsWith('sheet_')) this.textures.get(k).setFilter(N);
    });
    this.makeSilhouettes();
    this.scene.launch('UI');
    const go = () => {
      if (!UI.ready) { this.time.delayedCall(16, go); return; }
      // 디버그: 새로고침 전 상태가 있으면 그 자리에서 이어서
      if (DATA.config.debug && DATA.config.debugResume && Save.takeReloadStash()) {
        this.scene.start('Field');
      } else {
        this.scene.start('Title');
      }
    };
    go();
  }
}
