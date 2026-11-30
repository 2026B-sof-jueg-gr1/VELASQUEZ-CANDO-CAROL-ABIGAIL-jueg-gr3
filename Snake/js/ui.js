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
  } else if (kind === 'fs' || kind === 'fsExit') {        // pantalla completa: cuatro esquinas (hacia afuera o hacia adentro)
    const o = kind === 'fs' ? 1 : -1;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const px = sx * 8, py = sy * 8;
      g.lineBetween(px, py - sy * 6 * o, px, py); g.lineBetween(px, py, px - sx * 6 * o, py);
    }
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
  // Horizontal (táctil): el tablero queda centrado y a los lados sobra espacio para las columnas
  if (LAND) return scene.cameras.main.setScroll(-(GAME_W - 800) / 2, -(GAME_H - 600) / 2);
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
  if (!BOTTOM_H || LAND) return null;
  const y0 = ROWS * CELL + MARGIN;
  const g = scene.add.graphics().setDepth(DEPTH.hud - 1);
  g.fillStyle(PAL.bg, 1);
  g.fillRect(-MARGIN, y0, GAME_W, BOTTOM_H);
  g.lineStyle(2, PAL.line, 1);
  g.lineBetween(-MARGIN, y0 + 1, GAME_W - MARGIN, y0 + 1);
  return g;
}
function createHudStrip(scene) {
  if (LAND) return null;      // en horizontal el HUD va en una columna al lado del tablero
  const g = scene.add.graphics().setDepth(DEPTH.hud - 1);
  g.fillStyle(PAL.bg, 1);
  g.fillRect(-MARGIN, -MARGIN - HUD_H, GAME_W, HUD_H);
  g.lineStyle(2, PAL.line, 1);
  g.lineBetween(-MARGIN, -MARGIN - 1, GAME_W - MARGIN, -MARGIN - 1);
  return g;
}


// ---------- Modo horizontal (pantallas táctiles): zonas seguras, pantalla completa y cruceta ----------

// Escala actual de la pantalla (px reales por px de diseño)
function dispScale(scene) {
  return DS_FORCE || scene.scale.displaySize.width / scene.scale.gameSize.width || 1;
}

// Zonas seguras del celular (notch, barra de gestos) en px reales. Necesita viewport-fit=cover en el meta.
// Para probar: ?debug=1&touch=1&safe=44 simula un notch de 44 px a la izquierda y 20 px de barra de gestos abajo.
let _safeProbe = null;
function safeInsets() {
  if (_q.get('debug') === '1' && _q.get('safe')) return { t: 0, r: 0, b: 20, l: parseFloat(_q.get('safe')) || 0 };
  try {
    if (!_safeProbe) {
      _safeProbe = document.createElement('div');
      _safeProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
        'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
      document.body.appendChild(_safeProbe);
    }
    const cs = getComputedStyle(_safeProbe);
    return { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
  } catch (e) { return { t: 0, r: 0, b: 0, l: 0 }; }
}

function getDpadSide() {
  try { return localStorage.getItem('amaru-dpad') === 'right' ? 'right' : 'left'; } catch (e) { return 'left'; }
}
function setDpadSide(side) {
  try { localStorage.setItem('amaru-dpad', side); } catch (e) { /* sin almacenamiento: queda para esta sesión */ }
}

// Las dos columnas de los lados del tablero, en coordenadas del tablero (el tablero va de 0 a 800).
// `pad` es la de la cruceta y `hud` la otra (puntos, poderes). Descuenta el notch y la barra de gestos.
function sideLayout(scene) {
  const ds = dispScale(scene);
  const s = safeInsets();
  // Si el lienzo no llena la ventana (franjas), el notch solo cubre lo que pase de la franja
  const lbx = Math.max(0, (window.innerWidth - scene.scale.displaySize.width) / 2);
  const lby = Math.max(0, (window.innerHeight - scene.scale.displaySize.height) / 2);
  const ins = { l: Math.max(0, s.l - lbx) / ds, r: Math.max(0, s.r - lbx) / ds, t: Math.max(0, s.t - lby) / ds, b: Math.max(0, s.b - lby) / ds };
  const L = -(GAME_W - 800) / 2, R = L + GAME_W, pad = 10;
  const left = { x0: L + ins.l + pad, x1: -MARGIN - 8 };
  const right = { x0: 800 + MARGIN + 8, x1: R - ins.r - pad };
  const top = -(GAME_H - 600) / 2 + ins.t + pad, bottom = 600 + (GAME_H - 600) / 2 - ins.b - pad;
  const side = getDpadSide();
  return { ds, left, right, top, bottom, side, pad: side === 'left' ? left : right, hud: side === 'left' ? right : left };
}

// ---- Pantalla completa y bloqueo en horizontal ----
// Los navegadores solo la permiten dentro de un toque terminado (pointerup), no al empezar el toque: por eso las
// acciones se anotan al tocar y se cumplen en el pointerup que viene justo después.
let _fsAction = null, _fsAt = 0;
function requestFs(action) {
  if (!TOUCH) return;
  _fsAction = action; _fsAt = Date.now();
}
function fsActive() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
function lockLandscape() {
  try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* iPhone: no se puede */ }
}
function enterFullscreen() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req) return;
  try {
    const p = req.call(el, { navigationUI: 'hide' });
    if (p && p.then) p.then(lockLandscape).catch(() => {}); else lockLandscape();
  } catch (e) { /* el navegador no lo permite: el juego sigue igual */ }
}
function exitFullscreen() {
  try {
    const ex = document.exitFullscreen || document.webkitExitFullscreen;
    if (ex) ex.call(document);
    if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
  } catch (e) { /* nada */ }
}
['pointerup', 'touchend', 'click'].forEach((ev) => document.addEventListener(ev, () => {
  if (!_fsAction) return;
  const a = _fsAction; _fsAction = null;
  if (Date.now() - _fsAt > 1500) return;
  if (a === 'enter') { if (!fsActive()) enterFullscreen(); } else if (fsActive()) exitFullscreen(); else enterFullscreen();
}, true));

// Botón de pantalla completa (entra y sale). Mide al menos 44 px reales como los demás.
function makeFullscreenButton(scene, x, y, r, depth) {
  return makeRoundButton(scene, x, y, r, depth, () => (fsActive() ? 'fsExit' : 'fs'), () => requestFs('toggle'));
}

// ---- Cruceta ----
// Cuatro botones redondos en forma de cruz (de al menos 56 px reales). Responden al tocar, no al soltar, y llaman a
// `onDir({x, y})`, que mete el giro en la misma cola que el teclado. Se hunden un poco y vibran 10 ms si se puede.
function createDpad(scene, onDir) {
  scene.input.addPointer(2);            // permitir tocar la cruceta y un ícono de poder a la vez
  const dirs = { up: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, down: { x: 0, y: 1 } };
  const pad = { btns: {}, visible: true, size: 100 };
  const arrow = (g, k, s) => {
    const a = s * 0.2, pts = {
      up: [0, -a * 1.1, -a, a * 0.8, a, a * 0.8], down: [0, a * 1.1, -a, -a * 0.8, a, -a * 0.8],
      left: [-a * 1.1, 0, a * 0.8, -a, a * 0.8, a], right: [a * 1.1, 0, -a * 0.8, -a, -a * 0.8, a]
    }[k];
    g.fillStyle(PAL.goldLight); g.fillTriangle(pts[0], pts[1], pts[2], pts[3], pts[4], pts[5]);
  };
  pad.draw = (b) => {
    const g = b.g, s = pad.size;
    g.clear();
    g.setPosition(b.x, b.y + (b.down ? 4 : 0));
    if (!b.down) { g.fillStyle(0x000000, 0.35); g.fillCircle(2, 5, s / 2); }
    g.fillStyle(b.down ? PAL.line : PAL.surface, 0.95); g.fillCircle(0, 0, s / 2 - 1);
    g.lineStyle(Math.max(3, s * 0.035), b.down ? PAL.goldLight : PAL.gold, 1); g.strokeCircle(0, 0, s / 2 - 2);
    arrow(g, b.k, s);
  };
  const release = (b) => { if (b.down) { b.down = false; pad.draw(b); } };
  ['up', 'left', 'right', 'down'].forEach((k) => {
    const g = scene.add.graphics().setDepth(DEPTH.hud + 2);
    const zone = scene.add.zone(0, 0, 10, 10).setDepth(DEPTH.hud + 2).setInteractive({ useHandCursor: false });
    const b = { k, g, zone, x: 0, y: 0, down: false };
    zone.on('pointerdown', (p, lx, ly, ev) => {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      if (!pad.visible) return;
      b.down = true; pad.draw(b);
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) { /* sin vibración */ }
      onDir(dirs[k]);
    });
    zone.on('pointerup', () => release(b));
    zone.on('pointerout', () => release(b));
    pad.btns[k] = b;
  });
  const releaseAll = () => Object.values(pad.btns).forEach(release);
  scene.input.on('pointerup', releaseAll);
  scene.input.on('gameout', releaseAll);

  // Coloca la cruz en la columna de su lado (abajo). Los botones son redondos: en diagonal casi se tocan.
  pad.layout = () => {
    const L = sideLayout(scene), col = L.pad;
    const avail = col.x1 - col.x0;
    // 56 px reales; si la columna es muy angosta (pantalla casi cuadrada, o celular en vertical) se achican para no tapar el tablero
    const s = Math.min(Math.ceil(56 / L.ds), Math.floor(avail / 2.44));
    const d = Phaser.Math.Clamp((avail - s) / 2, s * 0.72, s * 0.9);        // distancia del centro a cada botón
    pad.size = s;
    const cx = (col.x0 + col.x1) / 2, cy = L.bottom - d - s / 2;
    const at = { up: [cx, cy - d], down: [cx, cy + d], left: [cx - d, cy], right: [cx + d, cy] };
    Object.values(pad.btns).forEach((b) => {
      [b.x, b.y] = at[b.k];
      b.zone.setPosition(b.x, b.y).setSize(s, s);
      b.zone.input.hitArea = new Phaser.Geom.Circle(s / 2, s / 2, s / 2);
      b.zone.input.hitAreaCallback = Phaser.Geom.Circle.Contains;
      pad.draw(b);
    });
  };
  pad.setVisible = (v) => {
    pad.visible = v;
    Object.values(pad.btns).forEach((b) => { b.g.setVisible(v); b.zone.input.enabled = v; if (!v) b.down = false; });
  };
  pad.layout();
  scene.scale.on('resize', pad.layout);
  scene.events.once('shutdown', () => scene.scale.off('resize', pad.layout));
  return pad;
}

// Interruptor "Cruceta: izquierda / derecha" (en el menú y en la pausa). `onChange` vuelve a colocar todo.
function makeSideToggle(scene, depth, onChange, wrap = 0) {
  const ds = dispScale(scene);
  const t = scene.add.text(0, 0, '', {
    ...TEXT, fontSize: Math.ceil(14 / ds) + 'px', fontStyle: '700', color: CSS.goldLight, backgroundColor: 'rgba(21,35,28,0.96)',
    padding: { x: Math.ceil(18 / ds), y: Math.ceil(13 / ds) }, align: 'center', wordWrap: wrap ? { width: wrap } : undefined
  }).setOrigin(0.5).setDepth(depth).setInteractive({ useHandCursor: true });
  const text = () => 'Cruceta:' + (wrap ? '\n' : ' ') + (getDpadSide() === 'left' ? '◀ izquierda' : 'derecha ▶');
  t.setText(text());
  t.on('pointerdown', (p, lx, ly, ev) => {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    setDpadSide(getDpadSide() === 'left' ? 'right' : 'left');
    t.setText(text());
    onChange();
  });
  return t;
}
