// Sonidos con WebAudio y estilos de texto compartidos
// Sonidos generados con WebAudio, sin archivos de audio
// Interruptor de sonido: se recuerda entre partidas (localStorage)
const SOUND = { muted: (() => { try { return localStorage.getItem('amaru-muted') === '1'; } catch (e) { return false; } })() };
function setMuted(m) {
  SOUND.muted = m;
  try { localStorage.setItem('amaru-muted', m ? '1' : '0'); } catch (e) { /* sin storage */ }
}

function beep(scene, freq, duration, type = 'square', slideTo = null) {
  if (SOUND.muted) return;
  const ctx = scene.sound.context;
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch (e) { /* sin audio */ }
}

const TEXT = { fontFamily: FONT_BODY, color: PAL.text };
const TITLE = { fontFamily: FONT_TITLE, color: CSS.gold, fontStyle: '900' };
const HUD_STYLE = { ...TEXT, fontSize: '18px', backgroundColor: 'rgba(11,20,16,0.78)', padding: { x: 10, y: 4 } };


// ---------- Botones redondos para tocar (pausa y sonido) ----------

// Radio de diseño para que el botón mida al menos 44 px reales con la escala actual de la pantalla
// (en un celular vertical de 360 px el lienzo se escala ~0,43: sale de ~104 px de diseño). `min` es el radio en escritorio.
function touchRadius(scene, min = 20) {
  const ds = DS_FORCE || scene.scale.displaySize.width / scene.scale.gameSize.width || 1;
  return Phaser.Math.Clamp(Math.ceil(46 / ds / 2), min, 52);
}

// ¿Hay pantalla táctil? (en debug, ?touch=1 lo simula para poder verlo en el escritorio)
function isTouch() {
  return TOUCH;
}

// Dibuja el ícono de un botón en (0,0) con tamaño de radio 20 (se escala con `k`)
function drawButtonIcon(g, kind) {
  g.fillStyle(PAL.goldLight);
  g.lineStyle(3, PAL.goldLight);
  if (kind === 'pause') {
    g.fillRoundedRect(-8, -9, 5, 18, 1.5); g.fillRoundedRect(3, -9, 5, 18, 1.5);
  } else if (kind === 'play') {
    g.fillTriangle(-6, -10, -6, 10, 10, 0);
  } else {                                   // altavoz; con 'mute' lleva una cruz en lugar de ondas
    g.fillRect(-10, -4, 5, 8);
    g.fillTriangle(-5, -4, -5, 4, 1, 9); g.fillTriangle(-5, -4, 1, -9, 1, 9); g.fillTriangle(-5, 4, 1, 9, 1, -9);
    if (kind === 'sound') {
      g.beginPath(); g.arc(2, 0, 6, -0.9, 0.9); g.strokePath();
      g.beginPath(); g.arc(2, 0, 11, -0.9, 0.9); g.strokePath();
    } else {
      g.lineStyle(3, 0xff8a7a);
      g.lineBetween(5, -6, 13, 6); g.lineBetween(13, -6, 5, 6);
    }
  }
}

// Botón redondo con ícono. `icon()` devuelve 'pause' | 'play' | 'sound' | 'mute'; `onTap` se llama al tocarlo.
// Devuelve { g, zone, setPos(x, y, r), redraw(), destroy() }.
function makeRoundButton(scene, x, y, r, depth, icon, onTap) {
  const g = scene.add.graphics().setDepth(depth);
  const zone = scene.add.zone(x, y, 2 * r, 2 * r).setInteractive({ useHandCursor: true }).setDepth(depth);
  const b = { g, zone, x, y, r, redraw() {
    g.clear();
    g.setPosition(b.x, b.y);
    g.fillStyle(PAL.bg, 0.62); g.fillCircle(0, 0, b.r + 2);
    g.fillStyle(PAL.surface, 0.78); g.fillCircle(0, 0, b.r);
    g.lineStyle(3, PAL.gold, 0.95); g.strokeCircle(0, 0, b.r);
    g.save(); g.scaleCanvas(b.r / 20, b.r / 20); drawButtonIcon(g, icon()); g.restore();
  }, setPos(nx, ny, nr) { b.x = nx; b.y = ny; b.r = nr; zone.setPosition(nx, ny).setSize(2 * nr, 2 * nr); b.redraw(); },
  destroy() { g.destroy(); zone.destroy(); } };
  zone.on('pointerdown', (p, lx, ly, ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); onTap(); b.redraw(); });
  b.redraw();
  return b;
}

// Interruptor de sonido (altavoz): cambia SOUND.muted y lo guarda
function makeSoundButton(scene, x, y, r, depth) {
  return makeRoundButton(scene, x, y, r, depth, () => (SOUND.muted ? 'mute' : 'sound'), () => {
    setMuted(!SOUND.muted);
    if (!SOUND.muted) beep(scene, 660, 0.08, 'triangle', 880);
  });
}

// Con ?debug=1&fps=1 en la URL el contador sale solo desde que carga (para verlo en el celular, sin teclado)
const FORCE_FPS = DEBUG && new URLSearchParams(window.location.search).get('fps') === '1';
function autoFps(scene) {
  if (FORCE_FPS && !scene._fps) toggleFps(scene);
}

// Contador de cuadros por segundo (tecla T en modo debug): sirve para mirar el rendimiento en un celular
function toggleFps(scene) {
  if (scene._fps) {
    scene._fps.timer.remove(); scene._fps.text.destroy(); scene._fps = null;
    return;
  }
  const text = scene.add.text(400, 600, '', { fontFamily: FONT_BODY, fontSize: '16px', color: '#1a1204', backgroundColor: '#7dff9a', padding: { x: 6, y: 2 } })
    .setOrigin(0.5, 1).setDepth(DEPTH.overlay + 5);
  const update = () => {
    const fps = Math.round(scene.game.loop.actualFps);
    scene._fpsMin = scene._fpsMin === undefined ? fps : Math.min(scene._fpsMin, fps);
    text.setText('FPS ' + fps + ' · mínimo ' + scene._fpsMin + ' · ' + (scene.game.renderer.type === Phaser.WEBGL ? 'WebGL' : 'Canvas'));
  };
  scene._fpsMin = undefined;
  scene._fps = { text, timer: scene.time.addEvent({ delay: 500, loop: true, callback: update }) };
  update();
}

// Las escenas se diseñaron en 800 x 600. El lienzo mide 840 x 640 (con el anillo del marco),
// así que se corre la cámara una celda: las coordenadas de siempre siguen valiendo.
// En las escenas de juego (`play`) el tablero queda debajo de la franja del HUD. En las demás, el diseño de 800 x 600
// se centra en el lienzo (sobra un poco de aire arriba y abajo).
function frameCamera(scene, play = false) {
  scene.cameras.main.setScroll(-MARGIN, play ? -(MARGIN + HUD_H) : -(GAME_H - 600) / 2);
}

// Posición de un punto de pantalla (p.x, p.y) en las coordenadas de diseño de la escena
function toWorld(scene, x, y) {
  const c = scene.cameras.main;
  return { x: x + c.scrollX, y: y + c.scrollY };
}

// Franja del HUD: fondo oscuro encima del tablero (de y = -80 a -20), sin tapar ninguna celda ni el marco
const HUD_TEXT = { ...TEXT, fontSize: '18px' };

// Tamaños del texto del HUD según la escala de la pantalla: al menos unos 12 px reales (en un celular vertical de
// 360 px el lienzo se escala ~0,43, así que salen ~28 px de diseño). En escritorio quedan en 18 y 14.
function hudFonts(scene) {
  const ds = DS_FORCE || scene.scale.displaySize.width / scene.scale.gameSize.width || 1;
  const main = Phaser.Math.Clamp(Math.ceil(12 / ds), 18, 28);
  const small = Phaser.Math.Clamp(Math.ceil(12 / ds), 14, 28);
  return { main, small, f: main / 18 };
}

// Franja de abajo (solo en pantallas táctiles): botón de pausa y poderes de la batalla, fuera del tablero
function createBottomBar(scene) {
  if (!BOTTOM_H) return null;
  const y0 = ROWS * CELL + MARGIN;
  const g = scene.add.graphics().setDepth(DEPTH.hud - 1);
  g.fillStyle(PAL.bg, 1);
  g.fillRect(-MARGIN, y0, GAME_W, BOTTOM_H);
  g.lineStyle(2, PAL.line, 1);
  g.lineBetween(-MARGIN, y0 + 1, GAME_W - MARGIN, y0 + 1);
  return g;
}
function createHudStrip(scene) {
  const g = scene.add.graphics().setDepth(DEPTH.hud - 1);
  g.fillStyle(PAL.bg, 1);
  g.fillRect(-MARGIN, -MARGIN - HUD_H, GAME_W, HUD_H);
  g.lineStyle(2, PAL.line, 1);
  g.lineBetween(-MARGIN, -MARGIN - 1, GAME_W - MARGIN, -MARGIN - 1);
  return g;
}
