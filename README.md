# OpenTower

[![CI](https://github.com/TheAlexUbe/opentower/actions/workflows/ci.yml/badge.svg)](https://github.com/TheAlexUbe/opentower/actions/workflows/ci.yml)

**Simulador ATC gratuito y open source para navegador.** Trabaja Ground y Tower
en Copper Mesa (KXCM), cruza la pista 12 del ramal norte, o ponte en el radar de
aproximación y vectoriza llegadas. Los pilotos llaman, leen de vuelta y te
mantienen ocupado; tú das las autorizaciones por texto o por voz.

**Demo:** https://thealexube.github.io/opentower/

- Sin cuenta, sin paywall, sin backend.
- Todo corre en el navegador (HTML + módulos ES, sin build).
- Interfaz y radio bilingües (inglés/español), con TTS local y STT Web Speech.
- Diseño móvil con pestañas STRIPS/RADIO, radar compacto y controles táctiles.
- METAR real de KPHX (NWS) que fija viento, altímetro y pista activa; si no hay
  red, usa viento simulado.
- Instalable como PWA y funcional offline.
- Aerolíneas, libreas y nombres comerciales ficticios; código original, MIT.

![OpenTower tower view](docs/screenshot.png)

![OpenTower demo](docs/demo.gif)

## Navegadores

| Navegador | Juego | TTS | STT (MIC) |
|---|---|---|---|
| Chrome / Edge | Sí | Sí | Sí, requiere servicio de voz |
| Firefox | Sí | Sí | No garantizado |
| Safari | Sí | Sí | No garantizado |
| Brave | Sí | Sí | Bloqueado por el servicio de voz |

El juego, el teclado, los tests y el modo offline no dependen de ninguna API de
voz. Si el STT falla, la app muestra el error y permite escribir la autorización.

## Arrancar

```bash
cd opentower
python3 -m http.server 8080
# abre http://127.0.0.1:8080
```

También vale cualquier servidor estático (`npx serve`, nginx, GitHub Pages…).
No abras `index.html` con `file://`: los módulos ES y el service worker necesitan
HTTP.

### Instalar como app (PWA)

En Chrome/Edge, icono de instalar en la barra de direcciones (o menú →
*Instalar OpenTower*). Una vez cargada, la app funciona offline; el METAR en vivo
solo se actualiza cuando hay red.

## Escenarios incluidos

| Escenario | Qué practica |
|---|---|
| Free shift | Tráfico continuo con duración y densidad a elegir |
| First shift | Una salida y una llegada, ritmo tranquilo |
| Morning push | Cuatro salidas y una llegada intercalada |
| Heavy arrival | Un 777 con separación de estela y un 737 detrás |
| North ramp | Rodaje al ramal norte cruzando la pista 12 |
| Approach final | Modo TRACON: vectores, descenso, ILS y handoff a torre |

Cada escenario tiene objetivos (aeronaves atendidas e incidencias máximas) que
aparecen en el debrief.

## Torre y Ground

1. Elige escenario y pulsa **START SHIFT** (o **START APPROACH** en TRACON).
2. Haz clic en una aeronave o en su *strip*.
3. Escribe la autorización y pulsa Enter. El indicativo va delante.
4. La pista activa la decide el viento (09 o 27). Si pides la otra, el piloto
   responde *unable*.
5. Las llegadas lejanas aparecen en el inset **FINAL 0–4 NM** antes de la
   decisión de go-around.

| Situación | Transmisión |
|---|---|
| Salida en puerta | `N123AB taxi to holding point runway 27 via alpha` |
| Espera activa | `N123AB hold short of runway 27` |
| En el punto de espera | `N123AB line up and wait runway 27` |
| Alineado | `N123AB runway 27 cleared for takeoff` |
| Despegue en carrera | `N123AB stop immediately` |
| Llegada en final | `CMX123 runway 27 cleared to land` |
| Llegada en final | `CMX123 go around` |
| Tras aterrizar | `N123AB taxi to the ramp` |
| Rodaje | `N123AB continue taxi` |
| Radio | `N123AB say again`, `N123AB standby`, `N123AB roger` |

### Fraseología

Las transmisiones ATC y los readbacks siguen la fraseología del **OACI Doc 4444
(PANS-ATM), capítulo 12**; en español, la transposición oficial del **MGTAM**
(México): `RUEDE A PUNTO DE ESPERA`, `MANTENGA FUERA DE PISTA`,
`RUEDE A POSICIÓN Y MANTENGA`, `AUTORIZADO A DESPEGAR`, `AUTORIZADO PARA
ATERRIZAR`, `IDA AL AIRE`, `STOP IMMEDIATELY` / `ABORTE DESPEGUE` para detener
una carrera de despegue, y las altitudes se dicen en palabras (`tres mil
quinientos`), no dígito a dígito. Las distancias se notifican en millas enteras,
el designador ATIS se deletrea (`información Bravo`) y los readbacks repiten
siempre pista, punto de espera y rumbo/velocidad/nivel.

El parser es tolerante y sigue aceptando variantes regionales habituales que no
se usan en la salida canónica: `alto antes de la pista`, `alinéese y espere`,
`frustrada`, `autorizado para despegar`, `cancele el despegue` y `velocidad 180`.

### Radio en español

En **RADIO LANGUAGE · IDIOMA** elige **Español** antes de empezar el turno.
Cambia a la vez:

- la fraseología ATC/piloto y los readbacks;
- el idioma del reconocimiento de voz (`es-ES`, o `es-MX`/`es-US`/`es-419`
  según el navegador);
- la voz TTS de los pilotos;
- los botones rápidos y los avisos operativos.

El parser acepta inglés o español aunque elijas uno; la radio responde en el
idioma seleccionado. Entiende las 26 letras en alfabeto NATO, en nombre español
(`A`, `Be`, `Ce`, `Efe`, `Ene`, `Uve`, `Equis`, `Zeta`…) o sueltas, y variantes
típicas del reconocimiento de voz (`Charly`, `Maik`, `Wiski`, `Fox Trot`,
`Noviembre`, `Niner`). También acepta indicativos mixtos como
`N uno dos tres a be` o `N 123 A BRAVO`.

| Situación | Transmisión en español |
|---|---|
| Salida en puerta | `N123AB ruede a punto de espera pista 27 vía alfa` |
| Indicativo deletreado | `N uno dos tres alfa bravo, ruede a punto de espera pista 27` |
| Espera activa | `N123AB mantenga fuera de pista 27` |
| En el punto de espera | `N123AB ruede a posición y mantenga pista 27` |
| Alineado | `N123AB autorizado a despegar` |
| Despegue en carrera | `N123AB aborte despegue` |
| Llegada en final | `CMX123 autorizado para aterrizar` |
| Ida al aire | `CMX123 ida al aire` |
| Tras aterrizar | `N123AB ruede a la plataforma` |
| Cruce de la 12 | `N123AB cruce pista 12` |
| Radio | `N123AB repita`, `N123AB espere`, `N123AB recibido` |

En Approach: `gire a la izquierda`, `descienda y mantenga 3000`,
`mantenga 180 nudos`, `autorizado aproximación ILS pista 27`, `contacte torre`,
`contacte centro`.

### Pista 12 y ramal norte

Las puertas **N1/N2** están al otro lado de la inactiva **12/30**. Al llegar al
punto de espera, la aeronave llama *"holding short of runway one two"*. Autoriza el
cruce con:

```
N123AB cross runway 12
```

Después continúa al punto de espera de la pista activa (o a su puerta, si es una
llegada). Si no autorizas el cruce, se queda esperando y cuenta como tráfico
pendiente.

![North ramp crossing](docs/crossing.png)

## Modo Approach (TRACON)

El escenario **Approach final** abre un radar de área de 20 NM. Las llegadas
entran a 12–16 NM y 6.000–9.000 ft; tienes que vectorizarlas, bajarlas y
establecerlas en la final antes de 4 NM.

| Acción | Transmisión |
|---|---|
| Viraje | `CMX123 turn left`, `CMX123 turn right` |
| Rumbo | `CMX123 heading 270` |
| Altitud | `CMX123 descend and maintain 3000`, `CMX123 descend to 3000` |
| Ascenso | `CMX123 climb and maintain 6000`, `CMX123 climb to 6000` |
| Velocidad | `CMX123 maintain 180 knots` |
| Aproximación | `CMX123 cleared ILS approach runway 27` |
| Handoff | `CMX123 contact tower` |
| Salida | `CMX123 contact center` |
| Ida al aire | `CMX123 go around` |

La aproximación exige estar a menos de 12 NM y dentro del localizador (1,5 NM laterales, 20°); si te desvías más de 2,5 NM, el piloto se va al aire.
Una vez establecida, la aeronave sigue la senda de 3°. Si no la autorizas antes
de 4 NM, o no la entregas a torre antes de 1,5 NM, se va al aire. La separación
mínima es 3 NM / 1.000 ft.

![Approach radar](docs/tracon.png)

## Voz

- **MIC** (o tecla `M`): reconocimiento de voz del navegador. Usa `en-US` o un
  locale español (`es-ES`, `es-MX`, `es-US`, `es-419`) según
  **RADIO LANGUAGE · IDIOMA** y el idioma del dispositivo. Pide hasta cinco
  transcripciones y elige la que identifica una aeronave activa; si no es la
  primera, lo indica con un aviso. Funciona en Chrome/Edge; **Brave y algunos
  Chromium no implementan el servicio de Google** y devuelven `network`. La app
  muestra el error y el teclado sigue disponible. El texto reconocido se envía
  como transmisión y queda registrado como `MIC:` en la radio.
- **VOICE ON/OFF** (o tecla `V`): lee las respuestas de los pilotos con
  `speechSynthesis`. Cada indicativo recibe su propia voz, siempre dentro de la
  banda de las voces más humanas que expone el navegador (Edge *Online
  (Natural)*, *Enhanced/Premium* y Siri de Apple, las de Google en Chrome; las
  voces SAPI antiguas de Windows, `eSpeak`, `compact` y las de novedad de macOS
  quedan fuera de esa banda), y su propio tono y velocidad: los pesados hablan
  más grave y despacio, las ligeras más agudo y rápido. Cada transmisión se
  dice por grupos de frase: se corta en las comas con una respiración de
  110–219 ms entre grupos, el tono baja poco a poco a lo largo de la frase
  (declinación) y cada grupo recibe un vaivén mínimo y determinista, para que
  un readback largo no suene a una sola línea plana. Solo hay una transmisión
  en frecuencia a la vez; las llamadas viejas se descartan en lugar de
  acumularse.
- **RADIO AUDIO** (panel de inicio): ruido de fondo de radio, chasquidos de
  PTT y cola de portadora al cerrar el micrófono, generados con Web Audio, sin
  archivos de audio. Cada pulsación varía ligeramente en duración, nivel y
  filtro para que no suene a bucle. El ruido se atenúa bajo cada transmisión,
  se detiene al pausar o terminar el turno y se puede apagar sin silenciar a
  los pilotos. Requiere un gesto del usuario: el botón de empezar es el que
  desbloquea el audio.
- Si el navegador no soporta reconocimiento, el botón MIC queda deshabilitado.
- No hay backend propio: el TTS usa las voces del sistema. El STT lo gestiona
  el navegador y, en Chrome/Edge, puede usar su servicio de voz; Brave no lo
  soporta. Si falla, escribe la autorización.

## Meteorología

Al iniciar se consulta la observación más reciente de **KPHX** en
`api.weather.gov` (CORS abierto). Se usan viento, ráfagas, altímetro, visibilidad
y temperatura; el viento elige la pista activa. Si la consulta falla o está
desactivada, se usa viento simulado y se indica `SIM WX`.

## Puntuación

- **Safety /40**: incursiones, conflictos de rodaje o aéreos, estela, go-arounds.
- **Communication /30**: rapidez de respuesta y autorizaciones incorrectas.
- **Traffic /30**: aeronaves atendidas, salidas retenidas y tráfico pendiente.

Al final hay debrief con nota A+…F, desglose, objetivos e incidencias. La mejor
nota se guarda en `localStorage` por escenario y dificultad, con lectura segura
(si el almacenamiento está bloqueado, la app sigue funcionando).

## Atajos

- `Space` pausa/continúa.
- `1`, `2`, `4` fijan la velocidad de simulación.
- `M` activa/desactiva el micrófono; `V` silencia las voces.
- `Esc` quita la selección.
- `/` o `Enter` enfocan la radio.
- Botones rápidos contextuales bajo la radio.

## Arquitectura

```
index.html
styles.css
src/
  config.js       tipos de aeronave, aerolíneas, geometría de KXCM
  airport.js      rutas de rodaje, ramal norte y cruce de la 12
  phraseology.js  parser de intenciones + frases y readbacks
  i18n.js         diccionario EN/ES, traductor y aplicación del idioma
  voice.js        voz/TTS: casting de voces, prosodia, STT y diagnósticos
  radio-audio.js  ruido de radio y chasquidos PTT generados (Web Audio)
  engine.js       torre: reloj, movimiento, clearances, conflictos, scoring
  scope-renderer.js  proyección y hit-testing compartidos de canvas
  render.js       radar de torre en canvas
  tracon.js       motor de aproximación (TRACON), sin DOM
  tracon-renderer.js  radar de aproximación en canvas
  weather.js      METAR/observación NWS y selección de pista
  scenarios.js    escenarios y objetivos
  scenario-state.js  estado puro de escenario/dificultad
  ui.js           UI, bucle, strips y radio; sin motores concretos
  main.js         composition root: conecta motores y renderers
tests/engine.test.mjs
tests/tower-fixes.test.mjs
tests/tracon.test.mjs
tests/phraseology.test.mjs
tests/i18n.test.mjs
tests/ui-state.test.mjs
tests/regressions.test.mjs
tests/pwa.test.mjs
tests/voice-controller.test.mjs
tests/voice-audio.test.mjs
tests/architecture.test.mjs
tests/audio.spec.js
tests/smoke.spec.js
tests/mobile.spec.js
tests/pwa.spec.js
playwright.config.js
.github/workflows/ci.yml
manifest.webmanifest
sw.js
```

- **Motores puros**: `engine.js` y `tracon.js` no tocan el DOM y se testean en
  Node. Los renderers viven en `render.js` y `tracon-renderer.js`.
- **Composition root**: `main.js` solo conecta los motores y renderers con
  `ui.js`; no contiene lógica de interfaz ni de simulación.
- **Proyección compartida**: `scope-renderer.js` centraliza `resize`, `sx`, `sy`,
  `pick` y el hit-testing, respetando los ejes Y opuestos de cada radar.
- **Determinista**: PRNG con semilla; misma semilla, mismo tráfico.
- **Sin dependencias de runtime**: módulos ES nativos, sin frameworks ni CDN.
  Playwright es solo una dependencia de desarrollo para la suite de navegador.
- **Datos**: aeropuerto, aerolíneas, tipos y libreas ficticios; valores de
  rendimiento típicos.
- **Capas verificadas**: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) documenta
  el mapa de capas real y las reglas de imports. El grafo se regenera con
  `graphify .` y no se commitea.

## Tests

```bash
npm test          # tests Node sin dependencias
npm run test:e2e  # smoke test de navegador con Playwright
npm run test:all  # ambos
```

Cubren parser, geometría, salida y llegada completas, puntuación, escenarios,
cruce de la pista 12 con cerrojo de ocupación, modo TRACON (go-around, localizador,
vector, descenso, ILS y handoff), cancelación de despegue, hold short, validación
de pista, inset de final, estado de escenarios, puntuación sin llamadas
respondidas, handoffs por distancia, fraseología OACI/MGTAM en inglés y español
(frases canónicas, readbacks, formas habladas y variantes aceptadas), i18n EN/ES,
fraseología fonética en inglés y español, radio en español, diagnóstico de voz,
TTS fonético, eventos STT, arquitectura de módulos y el controlador de voz.
Incluye un bot de 300 s para detectar bloqueos, regresiones de conflictos/señalización,
integridad de assets PWA, layout móvil en 320×568 y landscape, y smoke tests reales:
cargar, empezar, generar tráfico, vectorizar, autorizar ILS, entregar a torre,
aterrizar y recargar la app sin conexión.

## Alcance

Incluido: Ground + Tower, pista 09/27, pista 12/30 inactiva con cruces, ramal
norte, salidas/llegadas, taxi, line up, takeoff, landing, go-around, conflictos,
estela, meteorología real, voz local, TRACON, escenarios, PWA offline y debrief.

No incluido (todavía): 8 aeropuertos, SIDs/STARs reales, multiplayer, IA en
nube. Es un simulador independiente y original, no un clon.

## Roadmap

- **Ahora:** estabilidad de puntuación y handoffs, i18n completa, accesibilidad,
  PWA con actualización controlada, CI y Pages.
- **Siguiente:** tutorial interactivo de primer turno, más escenarios, checklist
  de TRACON y separación de estela más detallada.
- **Más adelante:** SIDs/STARs, más aeropuertos, multiplayer y perfiles de
  dificultad avanzados.

## Contribuir

Las contribuciones son bienvenidas. Lee [`CONTRIBUTING.md`](CONTRIBUTING.md) y
respeta el [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md). Abre un issue antes de un
cambio grande. Para vulnerabilidades usa [`SECURITY.md`](SECURITY.md): no abras
un issue público.

## Versión

Versión actual: **1.3.0**. El historial está en [`CHANGELOG.md`](CHANGELOG.md) y
las notas de cada versión en
[GitHub Releases](https://github.com/TheAlexUbe/opentower/releases).

## Licencia

MIT. Ver `LICENSE`.
