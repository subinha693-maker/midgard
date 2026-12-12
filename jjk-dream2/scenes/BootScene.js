// 그림 불러오기 (data/assets.js) → 만들어 쓰는 그림(불빛·어두운 진흙 주령·자동차) → 타이틀
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() {
    const A = DATA.assets;
    this.load.on('loaderror', f => Loader.warn(`그림 파일을 찾을 수 없습니다: ${f.src} (data/assets.js 확인 — 없으면 도형으로 대신 그림)`));
    for (const [k, f] of Object.entries(A.tilesets || {})) this.load.image('ts_' + k, f);
    for (const [k, d] of Object.entries(A.characters || {})) this.load.spritesheet('chr_' + k, d.file, { frameWidth: d.frame || 32, frameHeight: d.frameH || d.frame || 32 });
    for (const [k, d] of Object.entries(A.faces || {})) this.load.spritesheet('face_' + k, d.file, { frameWidth: d.frame || 96, frameHeight: d.frame || 96 });
    for (const [k, f] of Object.entries(A.battlers || {})) this.load.image('bt_' + k, f);
    // 스테이지 2·3 주령 그림 (필드: 이름 그대로 / 전투: bt_이름) · 꿈 조각 그림 (frag_이름)
    for (const [k, f] of Object.entries(A.creatures || {})) this.load.image(k, f);
    for (const [k, f] of Object.entries(A.fragments || {})) this.load.image('frag_' + k, f);
  }
  create() {
    // 더하기 섞기로 쓸 둥근 불빛 (색마다)
    const colors = ['ffffff', 'b8293a'].concat((DATA.config.lightColors || []).map(c => c.replace('#', '')));
    for (const c of new Set(colors)) {
      const key = c === 'ffffff' ? 'light' : 'light_' + c;
      const ct = this.textures.createCanvas(key, 64, 64), x = ct.getContext();
      const r = parseInt(c.slice(0, 2), 16), g = parseInt(c.slice(2, 4), 16), b = parseInt(c.slice(4, 6), 16);
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, `rgba(${r},${g},${b},0.9)`); gr.addColorStop(0.45, `rgba(${r},${g},${b},0.35)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); ct.refresh();
    }
    // 어두운 그림 (색 덮기가 안 되는 캔버스 방식이라 미리 칠해 둠): { 새키: [원본키, 색, 진하기, 배율] }
    for (const [k, d] of Object.entries(DATA.assets.derived || {})) {
      const src = this.textures.exists(d.from) ? this.textures.get(d.from).getSourceImage() : null;
      if (!src) continue;
      const s = d.scale || 1, w = Math.round(src.width * s), h = Math.round(src.height * s);
      const ct = this.textures.createCanvas(k, w, h), x = ct.getContext();
      x.drawImage(src, 0, 0, w, h);
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = d.color || 'rgba(0,0,0,0.7)'; x.fillRect(0, 0, w, h);
      ct.refresh();
    }
    // 주령 그림 (대체 그림, systems/Art.js)
    Art.makeTextures(this);
    // 자동차 (도형)
    const g = this.make.graphics({ add: false });
    g.fillStyle(0x050508, 1).fillRoundedRect(0, 8, 92, 40, 8);
    g.fillStyle(0x15161c, 1).fillRoundedRect(18, 0, 56, 26, 6);
    g.fillStyle(0x3a4a66, 0.8).fillRect(24, 4, 20, 14).fillRect(48, 4, 20, 14);
    g.fillStyle(0xffb030, 1).fillRect(2, 30, 6, 6).fillRect(84, 30, 6, 6);
    g.fillStyle(0x000000, 1).fillCircle(18, 48, 7).fillCircle(74, 48, 7);
    g.generateTexture('car', 92, 56);
    g.destroy();
    this.scene.launch('UI');
    this.scene.start('Title');
  }
}
