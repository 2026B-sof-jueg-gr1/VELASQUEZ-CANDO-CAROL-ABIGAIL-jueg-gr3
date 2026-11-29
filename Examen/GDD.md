# AMARU: la Fruta del Origen
**Game Design Document** · AMARU STUDIO · Desarrollo de Juegos Interactivos · 2026

> ⚠️ **Documento de producción: contiene el giro final de la historia.**

**Índice:** [1. High Concept](#1-portada-y-ficha-técnica-high-concept) · [2. Pilares](#2-pilares-de-diseño-y-experiencia-mda) · [3. Core Loop](#3-core-loop-y-mecánicas) · [4. Narrativa](#4-narrativa-mundo-y-personajes) · [5. Niveles](#5-diseño-de-niveles-y-progresión) · [6. Arte, audio y UI](#6-arte-audio-y-uiux) · [7. Alcance](#7-alcance-técnico-y-plan-de-producción-mvp)

---

## 1. Portada y Ficha Técnica (High Concept)

| Campo | Definición |
|---|---|
| **Título** | Amaru: la Fruta del Origen |
| **Estudio** | AMARU STUDIO |
| **Integrante y roles** | Carol Abigail Velásquez Cando: diseño de juego, narrativa, programación, arte y UI, pruebas |
| **Género** | Aventura narrativa sobre la base de *snake*, con puzzles y jefe final |
| **Plataforma** | Navegador web en PC (teclado) y celular (táctil). Publicado en GitHub Pages e itch.io |
| **Público objetivo** | 10 años en adelante (clasificación creativa propia **E10+**). Jugadores casuales que reconocen el *snake* y quieren una historia |
| **Estilo visual** | 2D dibujado con código, con relieve y ambiente andino nocturno; historia con ilustraciones pintadas |
| **Modo** | Un jugador, con guardado automático en el navegador |

### Elevator Pitch

> **Amaru** es un *snake* de aventura andina: Inti, convertido en serpiente por morder una fruta sagrada, cruza cinco tierras, muda de piel y ordena sus recuerdos para volver a ser humano antes de enfrentar a la serpiente que fue.

---

## 2. Pilares de Diseño y Experiencia (MDA)

### Los 3 pilares (reglas innegociables)

| # | Pilar | Regla que obliga a cumplir | Ejemplo en el juego | Lo que descarta |
|---|---|---|---|---|
| 1 | **El snake es el idioma de todo** | La exploración, los retos de amistad y el jefe se juegan moviendo una serpiente en la cuadrícula | La mega serpiente se vence haciéndola chocar, sin botón de ataque | Armas, barra de vida del héroe, combate de otro género |
| 2 | **Crecer para volver a empezar** | Cada avance importante cuesta la longitud ganada y devuelve identidad | Al comer la Fruta del Origen, Inti muda: vuelve a 3 segmentos más sus amigas y a la velocidad inicial | Crecimiento infinito, mejoras permanentes de velocidad |
| 3 | **La memoria es la llave** | La historia se gana jugando y luego se usa para avanzar | Los recuerdos recuperados son las piezas del puzzle que abre la puerta | Escenas que revelen el motivo de Inti antes de tiempo |

### Mecánicas → Dinámicas → Estética

| Mecánica (regla) | Dinámica (qué hace el jugador) | Estética (qué siente) |
|---|---|---|
| Cada manzana alarga y acelera | Planifica rutas para no encerrarse | **Reto y dominio** |
| La Fruta del Origen dura 8 s | Abandona la ruta segura y arriesga | **Tensión** |
| Muda al comer la fruta | Ve cómo su serpiente se vuelve más humana | **Alivio y progreso** |
| Recuerdos girados y desordenados | Reconstruye quién era Inti | **Narrativa y descubrimiento** |
| Amigas opcionales con reto propio | Decide si se desvía para ayudar | **Compañerismo** |

**Emoción objetivo, en orden de prioridad:** tensión, descubrimiento y compañerismo.

---

## 3. Core Loop y Mecánicas

### Diagrama del Core Loop

```mermaid
flowchart LR
    A["1. COMER<br/>5 manzanas: creces<br/>y aceleras"] --> B["2. REUNIR<br/>el material de la tierra<br/>(3 en total)"]
    B -->|"faltan materiales"| A
    B -->|"3 de 3"| C["3. ARRIESGAR<br/>Fruta del Origen<br/>8 segundos"]
    C -->|"se marchita: −1 material"| A
    C -->|"la comes"| D["4. MUDAR<br/>y recordar"]
    D -->|"siguiente tierra"| A
```

| Escala | Qué hace el jugador |
|---|---|
| **Segundo a segundo** | Gira la serpiente, esquiva piedras, enemigos y su propio cuerpo |
| **Cada 20 a 40 s** (estimado) | Completa una tanda de 5 manzanas y recoge un material. Decide si toma un poder |
| **Minuto a minuto** | Completa una tierra: 3 materiales, fruta, muda y recuerdo. Meta de diseño para el nivel 1: 2 a 3 minutos |
| **Partida completa** | 5 tierras → puzzle de la puerta → batalla final → elección entre 2 finales |

### Tabla de mecánicas principales

| Acción | Input (PC / táctil) | Regla | Resultado y feedback |
|---|---|---|---|
| **Moverse** | Flechas o WASD / deslizar 24 px sin levantar el dedo | Avanza sola por casillas; no puede dar media vuelta; guarda hasta 2 giros en cola | Respuesta en el siguiente paso; se pueden encadenar giros |
| **Comer manzana** | Pasar la cabeza | +10 puntos y +1 segmento. El paso baja 3 ms (de 120 ms a un mínimo de 60 ms) | Partículas rojas, tono corto agudo, texto «+10» |
| **Recoger material** | Pasar la cabeza | Aparece uno cada 5 manzanas; +20 puntos; se necesitan 3 | Se llena un espacio del HUD y suena un tono ascendente |
| **Fruta del Origen** | Pasar la cabeza antes de 8 s | Nace con 3 materiales, cerca de una piedra o borde. +50 puntos. Si se marchita, **−1 material** | Cuenta atrás, brillo dorado; se apaga suavemente en los últimos 2 s |
| **Mudar** | Automático | Vuelve a 3 segmentos (+ amigas) y 120 ms. Cambia el aspecto en cada tierra | La piel vieja cae y un espejo muestra un instante la silueta humana (0,1 s en la tierra 1; 0,6 s en la 5) |
| **Cruzar borde** | Salir por un borde abierto o hueco | Reaparece al lado opuesto, con **0,6 s de gracia** ante enemigos | Destello dorado y aro en la cabeza |
| **Ayudar a una amiga** | Movimiento | Aparece tras la 3.ª manzana. Si se cumple su reto, se une como segmento permanente | Aviso en el HUD, melodía de 3 notas y un recuerdo extra |
| **Cámara del recuerdo** | ↑↓ elige anillo, ←→ gira / tocar anillo y usar botones | Imagen en 2 a 4 anillos; cada giro es de 45°. No se puede perder | El anillo elegido brilla; al encajar: halo, acorde y frase |
| **Puzzle de la puerta** | Flechas y Espacio / arrastrar o tocar | Ordenar de 5 a 10 recuerdos. Ayuda tras 3 fallos | Error: las tarjetas tiemblan. Acierto: película de recuerdos y puerta abierta |
| **Poder de amiga** (batalla) | Teclas 1 a 5 / tocar ícono | Solo de las amigas unidas; recarga de 15 s cada uno | Aviso con nombre y efecto, tono propio, ícono en recarga |
| **Pausar y silenciar** | P o Esc / botón de pausa | Detiene reloj y animaciones. El sonido se activa o apaga en la pausa o en el menú (M) | Capa «Pausa» con botón de sonido |

### Poderes del tablero

El primero se intenta crear a los 5 s y los siguientes cada 6 a 10 s. Cada uno permanece 7 s.

| Poder | Efecto | Decisión que provoca |
|---|---|---|
| **Lento** | Cada paso tarda 1,6 veces más durante 6 s | Ganar control en tramos difíciles |
| **Puntos x2** | Duplica puntos durante 10 s | Desviarse por récord |
| **Escudo** | Absorbe un golpe; contra piedra o cuerpo da 1 s de invulnerabilidad | Atravesar una zona peligrosa |
| **Tijeras** | Deja el 60 % de la cola (mínimo 3); las amigas no se cortan | Aliviar una cola larga. Solo salen con 8 segmentos o más, sin contar amigas |

### Condiciones de victoria y derrota

| Fase | ✅ Se gana | ❌ Se pierde | 🔁 Qué pasa al fallar |
|---|---|---|---|
| **Tierra** | Comer la Fruta del Origen | La cabeza choca sin escudo con piedra, pared, cuerpo o enemigo | Pantalla «Fin del juego»: reintentar o volver al menú. Los puntos vuelven a 0; **se conservan materiales, amigas y récord**. Con 3 materiales, la fruta reaparece |
| **Fruta** | Comerla a tiempo | Pasan 8 s | No hay *game over*: se pierde 1 material y se juntan otras 5 manzanas |
| **Reto de amiga** | Cumplirlo | Solo Musgo tiene límite (10 s). Las demás esperan hasta que se coma la Fruta | La amiga no se une; el nivel sigue |
| **Cámara del recuerdo** | Alinear todos los anillos | No se puede perder | — |
| **Puzzle** | Orden correcto | No hay derrota | Reintentos ilimitados y ayuda tras 3 fallos |
| **Batalla final** | Dar 4 golpes a la mega serpiente | La cabeza choca con la mega serpiente o con el propio cuerpo, o ambas cabezas chocan, sin escudo | Animación de derrota; se reintenta la batalla sin repetir el puzzle ni la introducción |
| **Juego completo** | Vencer al jefe y elegir final | — | Tras los créditos se borra la partida; quedan el récord y los finales vistos |

### Cómo funciona la batalla final

| Elemento | Regla |
|---|---|
| Super serpiente (jugador) | Un paso cada 110 ms; 8 segmentos más uno por amiga |
| Mega serpiente (jefe) | Un paso cada 140 ms; 20 segmentos. Persigue la cabeza y con 20 % de probabilidad elige otra dirección válida |
| Cómo dañarla | Lograr que su cabeza choque contra el cuerpo del jugador o contra su propia cola |
| Cada golpe | Pierde 25 % de sus segmentos, se aleja 2 s y no puede recibir daño en ese tiempo |
| Arena | 40 × 30, sin piedras y con los cuatro bordes abiertos; siempre hay 2 manzanas que ambas pueden comer |

Se puede ganar sin amigas. Cada amiga añade una ayuda, pero no es obligatoria.

---

## 4. Narrativa, Mundo y Personajes

### Premisa y contexto

En un bosque andino prohibido, en un tiempo de leyenda, el explorador **Inti** muerde la fruta de un árbol sagrado. La guardiana lo convierte en serpiente y rompe su forma humana en cinco fragmentos, repartidos entre el bosque, el desierto, la nieve, el volcán y la noche. En cada tierra, una Fruta del Origen brota solo si se le ofrecen tres materiales del lugar; cada una devuelve una parte de su cuerpo y un recuerdo.

**Giro (se revela en el puzzle):** Inti entró a buscar la fruta para curar a su hermana enferma. Al cruzar la puerta, su forma de serpiente se separa de él, crece y lo persigue. Después de vencerla, la guardiana pregunta si vuelve a casa o se queda a cuidar el bosque.

### Personajes

| Personaje | Rol | Motivación | Comportamiento en el juego |
|---|---|---|---|
| **Inti** | Protagonista | Recuperar su forma y, como se descubre después, salvar a su hermana | Se mueve, crece, muda y, en la batalla, monta la super serpiente |
| **La guardiana** | Narradora y jueza | Proteger el árbol sagrado | Presenta cada tierra y plantea la elección final |
| **La hermana** | Motivo oculto | Sanar | Aparece en los recuerdos y en el desenlace |
| **Mega serpiente** | Jefe final | Reclamar a Inti | Persigue, come manzanas y se aleja cuando la golpean |

### Amigas (opcionales)

| Amiga | Tierra | Reto | Poder en la batalla | Recuerdo que entrega |
|---|---|---|---|---|
| **Musgo** | Bosque | Llegar a ella en 10 s | **Escudo:** aguanta un golpe | Inti enseña a su hermana a trepar árboles |
| **Duna** | Desierto | Con el agua de oasis (2.º material), tocarla | **Golpe doble:** el siguiente vale por 2 | Inti prepara su mochila y se despide |
| **Escarcha** | Nieve | Pasar 3 veces a su lado para romper el hielo | **Congela:** jefe 1,6 veces más lento por 5 s | El curandero dice que no hay cura |
| **Brasa** | Volcán | Esquivarla 3 veces mientras ataca como culebra de lava | **Corte:** quita 30 % de la cola | Inti frente al árbol sagrado |
| **Luna** | Noche | Encontrarla en la oscuridad: un rastro de 5 luciérnagas guía hasta ella | **Visión:** marca 3 s la ruta prevista del jefe | Inti cruza la entrada del bosque prohibido |

### Enemigos y patrones

Solo son letales al tocar la **cabeza**. Todos llevan un anillo rojizo para distinguirlos de los objetos, sin depender solo de su color.

| Enemigo | Patrón | Contrajuego |
|---|---|---|
| **Hormigas** (Bosque) | Fila de 4 que entra por un borde y cruza en horizontal, un paso cada 230 ms. Si choca, se devuelve | Cruzar por delante o detrás; el propio cuerpo las bloquea |
| **Escorpión** (Desierto) | Línea recta, un paso cada 160 ms; rebota en obstáculos | Leer su fila o columna y bloquearlo con el cuerpo |
| **Bloque de hielo** (Nieve) | Desliza rápido (90 ms por casilla, hasta 25), descansa 1 s y cambia de dirección | Moverse durante su descanso |
| **Culebra de lava** (Volcán) | No camina: avisa 1 s, sale 2 s (letal) y se oculta | Alejarse al ver el anillo de aviso |
| **Murciélago** (Noche) | Zigzag diagonal cada 130 ms; vuela sobre piedras y cuerpo | No puede bloquearse: anticipar la diagonal |

**Reglas de justicia:** el primero llega a los 4 s; ninguno aparece a menos de 8 casillas de la cabeza ni justo delante (las hormigas entran por una fila alejada al menos 6); con la Fruta del Origen en pantalla no se crean enemigos nuevos.

---

## 5. Diseño de Niveles y Progresión

### Flujo del prototipo

```mermaid
flowchart LR
    I[Introducción] --> N1[1 Bosque] --> N2[2 Desierto] --> N3[3 Nieve] --> N4[4 Volcán] --> N5[5 Noche] --> P[Puzzle de la puerta] --> J[Batalla final] --> E{Elección}
    E --> F1[Volver a casa]
    E --> F2[Quedarse como guardián]
```

Antes de cada tierra la guardiana la presenta; después de cada fruta se resuelve un recuerdo.

### Curva de dificultad

| Nivel | Objetivo | Reto nuevo | Bordes y obstáculos | Enemigos máx. | Anillos |
|---|---|---|---|---|---|
| **1 Bosque** | Aprender el ciclo | Materiales, fruta y primera amiga | Todos abiertos, sin piedras | 2 | 2 |
| **2 Desierto** | Planificar rutas | Primeras piedras y reto con material | Abiertos, 8 piedras | 2 | 3 |
| **3 Nieve** | Medir tiempos | Paredes parciales y deslizamiento | Arriba y abajo con huecos; barras de piedra | 3 | 3 |
| **4 Volcán** | Reaccionar a avisos | Pared cerrada salvo un hueco por lado | 4 muros con huecos, 4 barras | 3 | 4 |
| **5 Noche** | Dominar el movimiento | Enemigos que ignoran obstáculos | Huecos más estrechos, más barras | 3 | 4 |
| **Puzzle** | Ordenar la historia | Lógica en vez de reflejos | — | 0 | — |
| **Batalla** | Usar todo lo aprendido | Jefe que persigue y poderes | Arena abierta | 1 jefe | — |

**Ritmo dentro de cada tierra:** empieza con un máximo de 1 enemigo; sube a 2 con 5 manzanas y a 3 con 10, según el tope de la tierra. En un intento sin fallos, la fruta exige al menos 15 manzanas: Inti llega a ella rápido (75 ms por paso o menos, salvo con el poder Lento) y, si no usó Tijeras, también largo.

### Mapa de nivel: Tierra 4, Volcán

Muestra inicio, obstáculos, enemigos, coleccionables y meta. Los materiales aparecen **de uno en uno**; los números marcan su orden.

![Mapa de la tierra Volcán con inicio, piedras, huecos, culebras de lava, materiales, amiga y Fruta del Origen](img/mapa-nivel4-volcan.svg)

**Validación de mapas:** una comprobación en modo de depuración (tecla V) revisa los mapas para evitar zonas inalcanzables y trampas, y conserva libre una pista de salida.

---

## 6. Arte, Audio y UI/UX

### Dirección de arte

**Estilo:** 2D generado con código (formas, sombra, cara superior y brillo), tablero de casillas y aventura andina nocturna. Las escenas de historia usan ilustraciones pintadas generadas con IA, en WebP; si una no carga o aún no existe, se muestra la versión dibujada con código.

**Tipografías:** *Cinzel Decorative* en títulos y *Outfit* en textos y números (Google Fonts, licencia OFL).

![Paleta de cinco colores: noche de selva, hueso, oro de la Fruta, verde escama y rojo peligro](img/paleta.svg)

| Color | Uso | Contraste sobre el fondo |
|---|---|---|
| Noche de selva `#0b1410` | Fondo e interfaz | — |
| Hueso `#efe6d2` | Texto | 15,1:1 |
| Oro `#f2b33d` | Fruta, botones y selección | 10,1:1 |
| Verde escama `#3fae6a` | Inti y vida | 6,7:1 |
| Rojo `#d8433a` | Manzanas y peligro | 4,3:1: se reserva para formas, no para texto pequeño |

Cada tierra cambia suelo y partículas: hojas, arena, nieve, brasas y luciérnagas. **La serpiente se humaniza por etapas:** verde, escamas pálidas, manos pequeñas, rostro con ojos humanos y piel con pocas escamas.

### Moodboard (arte propio del proyecto, generado con IA)

| <img src="../Snake/assets/historia/bosque_borde.webp" width="250" alt="Inti al borde del bosque prohibido"> | <img src="../Snake/assets/historia/guardiana_aparece.webp" width="250" alt="La guardiana del bosque aparece ante Inti"> | <img src="../Snake/assets/historia/tierras.webp" width="250" alt="Las cinco tierras de la historia"> |
|:---:|:---:|:---:|
| **Entrada:** misterio y escala | **Guardiana:** verde oscuro, luz dorada y motivos andinos | **Mundo:** identidad de las cinco tierras |

**Regla de comodidad visual:** no hay destellos ni parpadeos. Los avisos usan fundidos, pulsos suaves, texto y forma.

### Audio

Los efectos se sintetizan con **WebAudio**, sin archivos externos.

| SFX | Diseño sonoro | Estado |
|---|---|---|
| Manzana | Onda cuadrada corta que sube | ✅ |
| Material | Triangular ascendente | ✅ |
| Aparece la fruta / se marchita | Tono suave que sube / diente de sierra que cae | ✅ |
| Muda | Tres notas descendentes | ✅ |
| Poder y escudo | Barrido ascendente / descendente al absorber | ✅ |
| Amiga se une / se pierde | Melodía de 3 notas / tono que cae | ✅ |
| Anillos y recuerdo completo | Clics suaves / acorde de 4 notas | ✅ |
| Puzzle: error / puerta | Tono grave / secuencia ascendente | ✅ |
| Golpe al jefe / victoria | Impacto grave / 5 notas ascendentes | ✅ |
| Fin del juego | Caída grave | ✅ |
| Inicio desde el menú | Pitido ascendente | ✅ |

**Música de fondo (BGM): pendiente, la versión actual no tiene.** Dirección propuesta: bucle ambiental andino y lento, con notas de timbre suave tipo flauta sobre un fondo grave, generado con WebAudio. Una variante por tierra y un pulso más rápido para el jefe; volumen por debajo de los SFX y respeto del botón de silencio.

### UI / HUD

![Boceto del HUD: puntos, nivel y récord arriba; poderes, reto de la amiga y materiales; tablero libre y franja táctil abajo](img/boceto-hud.svg)

| Elemento | Información |
|---|---|
| Franja superior | Puntos, tierra, récord, poderes activos, reto de la amiga y 3 materiales |
| Sobre el tablero | Cuenta atrás de la fruta y textos flotantes |
| En batalla | Vida del jefe (4 barras) y poderes con recarga |
| Celular | Texto ampliado según la pantalla; botón de pausa y poderes en la franja inferior |

No hay barra de vida del héroe (un golpe termina el intento, salvo escudo) ni minimapa (todo el tablero es visible).

### Flujo de menús

```mermaid
flowchart TD
    M[Menú: Nueva partida / Continuar] --> H[Historia]
    H --> J[Juego]
    M -->|Continuar| G[Etapa guardada]
    J <-->|P, Esc o botón| PA[Pausa y sonido]
    J -->|choque| GO[Fin del juego]
    GO -->|reintentar| J
    GO -->|tecla M| M
    J -->|come la fruta| RE[Espejo y recuerdo]
    RE -->|tierras 1 a 4| H
    RE -->|tierra 5| PU[Puzzle]
    PU --> B[Batalla]
    B -->|derrota: reintentar| B
    B -->|victoria| F[Final y créditos]
    F --> M
```

«Continuar» solo aparece si hay partida y lleva a la etapa guardada (tierra, puzzle, batalla o final). «Nueva partida» pide confirmación antes de borrar un guardado. El menú muestra el récord y los finales vistos.

---

## 7. Alcance Técnico y Plan de Producción (MVP)

### Motor y herramientas

| Área | Herramienta |
|---|---|
| Motor | **Phaser 3.80.1** (CDN), JavaScript, sin proceso de compilación |
| Arte | `Phaser.Graphics` y texturas generadas; ilustraciones con IA exportadas a WebP |
| Audio | WebAudio (osciladores) |
| Datos y guardado | Historia y niveles en `js/data.js`; `localStorage` |
| Editor y apoyo | Visual Studio Code; Claude Code como asistente de IA |
| Repositorio | Git y [GitHub](https://github.com/2026B-sof-jueg-gr1/VELASQUEZ-CANDO-CAROL-ABIGAIL-jueg-gr3) (`develop` → `main`) |
| Versión jugable | [Jugar en GitHub Pages](https://2026b-sof-jueg-gr1.github.io/VELASQUEZ-CANDO-CAROL-ABIGAIL-jueg-gr3/Snake/) |
| Publicación | GitHub Pages; GitHub Actions + Butler hacia [itch.io](https://abi-cvc.itch.io/amaru) |
| Pruebas | Modo `?debug=1` para saltar etapas, validar mapas y medir FPS |

### Matriz MoSCoW

**Must Have: sin esto no hay prototipo jugable**

| Entregable | Estado |
|---|---|
| Movimiento, manzanas, colisiones y reintento | ✅ Implementado |
| Ciclo materiales → fruta → muda en 5 tierras | ✅ Implementado |
| Victoria y derrota claras | ✅ Implementado |
| Cámara del recuerdo, puzzle, jefe y 2 finales | ✅ Implementado |
| Controles de teclado y táctiles, HUD y guardado | ✅ Implementado |

**Should Have: mejora la experiencia, no bloquea la entrega**

| Entregable | Estado |
|---|---|
| 5 enemigos, 5 amigas y 4 poderes | ✅ Implementado |
| Efectos de sonido y botón de silencio | ✅ Implementado |
| Música de fondo | ⏳ Pendiente |
| Ilustraciones pintadas restantes | ⏳ Parcial |
| Créditos de las ilustraciones con IA en el Muro de Honor de la web | ⏳ Pendiente |
| Medir rendimiento en un celular real (niveles 4, 5 y batalla) | ⏳ Pendiente |
| Pruebas con jugadores y ajuste de dificultad | ⏳ Pendiente |

**Won't Have: fuera de esta versión**

| Descartado | Razón |
|---|---|
| Medallas, modo desafío y resumen por tierra | No aportan al ciclo principal |
| Multijugador y clasificación en línea | Requieren servidor y cuentas |
| Editor de niveles | Los 5 mapas manuales cubren la historia |
| Voces grabadas | Aumentan costo de producción y peso |
| App nativa para tiendas | La versión web ya cubre PC y celular |

### Plan para cerrar la versión

| Orden | Tarea | Terminado cuando… |
|---|---|---|
| 1 | Pruebas con jugadores | Al menos 3 personas juegan sin ayuda y se anotan dónde mueren, cuánto tardan en el nivel 1 y qué no entienden |
| 2 | Rendimiento en celular | Niveles 4, 5 y batalla se juegan sin tirones, con FPS registrados |
| 3 | Ajuste de dificultad | Se corrigen los problemas repetidos; el nivel 1 queda en 2 a 3 minutos |
| 4 | Créditos y BGM | Las ilustraciones con IA están acreditadas; la música se puede silenciar |
| 5 | Arte restante | Solo si sobra tiempo; el dibujo con código ya sirve de respaldo |

### Riesgos

| Riesgo | Mitigación |
|---|---|
| Demasiado contenido para el tiempo disponible | Alcance congelado: antes de añadir funciones, probar y ajustar |
| Controles o texto incómodos en celular | Probar en dispositivo real; botones de al menos 44 px reales |
| Carga o memoria por ilustraciones | WebP, carga bajo demanda y dibujo de respaldo |
| Dificultad injusta | Reglas de aparición, gracia al cruzar bordes y pruebas con jugadores |
