// Constantes, paleta y datos fijos del juego (se carga antes que todo lo demás)
const CELL = 20;
const COLS = 40; // 800 / 20
const ROWS = 30; // 600 / 20
const MARGIN = CELL;  // el anillo exterior (marco de piedras o brillo) mide una celda a cada lado
// Pantallas táctiles: el juego se ve en HORIZONTAL (LAND). El lienzo mide 640 de alto (el tablero de 800 x 600 con su marco)
// y es tan ancho como la pantalla: a los lados del tablero quedan dos columnas, una con la cruceta y otra con el HUD.
// En escritorio todo queda como antes: lienzo de 840 de ancho, franja del HUD arriba.
// Se decide una sola vez al cargar la página. Para probarlo en el escritorio: ?debug=1&touch=1 con una ventana de 780 x 360.
const _q = new URLSearchParams(window.location.search);
const TOUCH = (_q.get('debug') === '1' && _q.get('touch') === '1') || 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;
const LAND = TOUCH;
const DS_FORCE = _q.get('debug') === '1' ? parseFloat(_q.get('ds')) || 0 : 0;   // solo debug: simula la escala de pantalla (0,5625 = celular de 360 px de alto)
const NARROW = Math.min(window.innerWidth, window.innerHeight) < 600;
// Ancho del lienzo en horizontal: 1390 (proporción 20:9, la de casi todos los celulares). Deja unos 150 px reales a cada lado
// del tablero para la cruceta y el HUD. En pantallas más anchas sobran franjas oscuras a los lados; en pantallas más
// cuadradas (16:9, tabletas) todo se escala un poco más chico, pero cabe.
const GAME_W = LAND ? 1390 : COLS * CELL + MARGIN * 2;   // 840 en escritorio
// Franja del HUD (puntos, nivel, récord, materiales) encima del tablero, solo en escritorio.
const HUD_H = LAND ? 0 : NARROW ? 84 : 60;
const HUD_CY = -MARGIN - HUD_H / 2;          // y (en coordenadas del tablero) del centro de la franja de arriba
const BOTTOM_H = 0;
const BAR_CY = ROWS * CELL + MARGIN + BOTTOM_H / 2;
const GAME_H = ROWS * CELL + MARGIN * 2 + HUD_H + BOTTOM_H;
const PLAY_CY = LAND ? GAME_H / 2 - MARGIN : GAME_H / 2 - MARGIN - HUD_H;          // centro vertical del lienzo visible en las escenas de juego

// Paleta de Amaru: la misma que usa la landing page (styles.css)
const PAL = {
  bg: 0x0b1410, surface: 0x15231c, line: 0x2b4034,
  text: '#efe6d2', muted: '#bdb6a2',
  gold: 0xf2b33d, goldDark: 0xb97f12, goldLight: 0xffe9a8,
  scale: 0x3fae6a, red: 0xd8433a
};
const CSS = { gold: '#f2b33d', goldLight: '#ffe9a8', scale: '#74d695', dark: '#0b1410' };
const FONT_TITLE = '"Cinzel Decorative", Georgia, serif';
const FONT_BODY = 'Outfit, system-ui, sans-serif';

const HEAD_COLOR = 0x74d695;  // verde claro de la cabeza
const TAIL_COLOR = 0x1f6e43;  // verde profundo de la cola
const MATERIAL_EVERY = 5;   // cada cuántas manzanas aparece el siguiente material de la tierra
const FRUIT_TIME = 8000;    // ms que dura la Fruta del Origen (igual que en la landing: 8 segundos)
const POWER_TIME = 7000;    // ms que un poder se queda en el tablero
const SLOW_FACTOR = 1.6;    // cuánto más lento va la serpiente con el poder Lento

// Capas de dibujo (mayor = encima)
const DEPTH = { bg: 0, ambient: 1, items: 2, snake: 3, fx: 4, hud: 10, banner: 15, overlay: 20 };

const DIRS = {
  ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 }
};

const POWERS = {
  slow: { label: 'Lento', color: 0x3d5bd9, time: 6000 },
  double: { label: 'Puntos x2', color: 0xf2b33d, time: 10000 },
  shield: { label: 'Escudo', color: 0x3fae6a },
  cut: { label: 'Tijeras', color: 0xe2512f }
};

const GRACE_MS = 600;            // tras cruzar un borde, la cabeza ignora a los enemigos este tiempo
const ENEMY_START_DELAY = 4000;  // ms desde que empieza el nivel hasta que sale el primer enemigo
const ENEMY_AT = [5, 10];        // con cuántas manzanas sube el máximo de enemigos a 2 y a 3
const ENEMY_MIN_DIST = 8;        // un enemigo nunca aparece a menos de tantas celdas de la cabeza ni de frente
const ENEMY_ENTRY_ROW_DIST = 6; // las hormigas entran caminando por una fila al menos a tantas celdas de la cabeza
const FRIEND_AFTER = 3;           // la amiga aparece tras esta manzana del nivel
