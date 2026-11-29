// Arranque: carga las ilustraciones pintadas (opcionales) y pasa al menú.
// Prueba un archivo por cada nombre de artImageKeys(): assets/historia/<nombre>.webp. Los que no existen no dan problema:
// esa ilustración usa el dibujo hecho con código (ver artTexture en memories.js).
class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    frameCamera(this);
    this.add.text(400, 300, 'Cargando…', { ...TEXT, fontSize: '22px', color: PAL.muted }).setOrigin(0.5);
    this.load.maxRetries = 0;                 // un archivo que falta no se reintenta
    this.load.on('loaderror', () => { /* sin esa ilustración: se usa el dibujo hecho con código */ });
    artImageKeys().forEach((k) => this.load.image('img-' + k, 'assets/historia/' + k + '.webp'));
  }

  create() {
    this.scene.start('MenuScene');
  }
}
