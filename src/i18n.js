// OpenTower - tiny zero-dependency UI dictionary.
// Pure data + a pure formatter so it can be tested in Node.

export const STRINGS = {
  en: {
    appTitle: 'OpenTower — free browser ATC simulator',
    brandTag: 'FREE ATC SIM',
    lede: 'A free browser ATC simulator. Work Ground and Tower at a single-runway field, or take the approach radar, with local pilots that call, read back and keep you busy.',
    newShift: 'NEW',
    strips: 'FLIGHT STRIPS',
    radio: 'RADIO',
    panelsAria: 'Flight strips and radio panels',
    waiting: '{count} waiting',
    scopeTower: 'Click an aircraft · type a clearance · Enter to transmit',
    scopeTracon: 'Click a target · vector, descend, clear the approach · Enter to transmit',
    scopeTowerAria: 'Airport radar scope',
    scopeTraconAria: 'Approach radar scope',
    transmit: 'TRANSMIT',
    cmdPlaceholder: 'e.g. CMX123 taxi to holding point via alpha',
    cmdPlaceholderTower: 'e.g. CMX123 taxi to holding point runway {runway} via alpha',
    cmdPlaceholderTracon: 'e.g. CMX123 turn left heading 270',
    cmdPlaceholderTiny: 'Callsign + clearance',
    send: 'SEND',
    pause: 'Pause',
    resume: 'Resume',
    speed: 'Simulation speed',
    voiceOn: 'VOICE ON',
    voiceOff: 'VOICE OFF',
    pilotVoices: 'Pilot voices',
    pushToTalk: 'Push to talk (M)',
    scenario: 'SCENARIO',
    missionSetup: 'MISSION SETUP',
    briefing: 'BRIEFING',
    modeTower: 'TOWER',
    modeTracon: 'APPROACH',
    shiftLength: 'SHIFT LENGTH',
    traffic: 'TRAFFIC',
    language: 'LANGUAGE · IDIOMA',
    shiftLengthAria: 'Shift length',
    trafficAria: 'Traffic level',
    languageAria: 'Language',
    duration5: '5 min',
    duration10: '10 min',
    duration20: '20 min',
    calm: 'Calm',
    busy: 'Busy',
    rush: 'Rush',
    liveWeather: 'LIVE WEATHER',
    liveWeatherHint: 'KPHX observation via NWS · wind sets the runway',
    languageNote: 'Language switches the UI, ATC/pilot phraseology, speech recognition and quick commands.',
    startShift: 'START FREE SHIFT →',
    startScenario: 'START SHIFT →',
    startApproach: 'START APPROACH →',
    fetching: 'FETCHING LIVE WEATHER…',
    noAccount: 'No account. No paywall. Runs entirely in your browser.',
    tip: 'Tip: pause and 1× / 2× / 4× speed live in the header. Speech recognition needs Chrome/Edge; typing always works.',
    howtoSummary: 'How to play · 30-second tutorial',
    howtoHtml: `<ol>
      <li>Click a strip or aircraft.</li>
      <li>Type the callsign and clearance: <code>N123AB taxi to holding point via alpha</code>.</li>
      <li>At the hold: <code>line up and wait</code>, then <code>cleared for takeoff</code>.</li>
      <li>Inbound: <code>cleared to land</code>; after landing <code>taxi to the ramp</code>.</li>
      <li>North ramp: <code>cross runway 12</code>.</li>
      <li>TRACON: vector → descend → <code>cleared ILS</code> → <code>contact tower</code>.</li>
      <li><b>MIC</b> (M) for voice, <b>V</b> mutes pilot voices.</li>
    </ol>`,
    credit: 'Open source · MIT · inspired by the tower/ground genre. Not affiliated with any commercial simulator.',
    debrief: 'SHIFT DEBRIEF',
    objectives: 'OBJECTIVES',
    incidents: 'INCIDENTS',
    playAgain: 'PLAY AGAIN',
    changeShift: 'CHANGE SHIFT',
    copyResult: 'COPY RESULT',
    copied: 'COPIED',
    newBest: 'NEW PERSONAL BEST',
    yourBest: 'Your best: {score}/100',
    noIncidents: 'No incidents. Clean shift.',
    met: 'met',
    missed: 'missed',
    best: 'Best',
    live: 'LIVE',
    simWx: 'SIM WX',
    wind: 'WIND',
    weatherUnavailable: 'Live weather unavailable — simulated wind will be used.',
    radioFx: 'RADIO AUDIO',
    radioFxHint: 'Static bed and push-to-talk clicks',
    towerClear: 'RWY {rwy} CLEAR',
    towerOccupied: 'RWY {rwy} OCCUPIED',
    waitingOne: '1 waiting',
    secondsRemaining: '{count} s remaining',
    alertRunwayOccupied: 'RUNWAY {rwy} OCCUPIED',
    alertCallsOne: '1 PILOT CALL WAITING',
    alertCalls: '{count} PILOT CALLS WAITING',
    gradeAp: 'Certification-level work.',
    gradeA: 'Smooth, safe and efficient.',
    gradeB: 'Solid shift. Sharper sequencing gets you an A.',
    gradeC: 'Safe enough, but calls waited. Plan ahead.',
    gradeD: 'Too many errors or delays. Slow the traffic down.',
    gradeF: 'Safety or service broke down. Rebuild from the basics.',
    updateAvailable: 'A new version is ready.',
    reload: 'Reload',
    micUnsupported: 'Speech recognition is not supported in this browser. Type the clearance instead.',
    micSecure: 'Microphone access requires HTTPS or localhost. Open the app at http://127.0.0.1:8080.',
    micStartError: 'Could not start speech recognition: {message}',
    listening: 'LISTENING',
    sttCorrected: 'Used the clearest transcription: {text}',
    braveHint: 'Brave often blocks the browser speech service. If MIC fails, type the clearance or use Chrome/Edge.',
    micTitleUnsupported: 'Speech recognition is not supported in this browser',
    noPilotCalls: 'No pilot calls answered.',
    unanswered: '{count} call(s) left unanswered.',
    clearanceErrors: '{count} clearance error(s).',
    noSafety: 'No safety errors.',
    callsWithin20: '{good} of {total} calls answered within 20 s (average {avg} s).',
    aircraftHandled: '{served} of {total} aircraft handled.',
    noTraffic: 'No traffic to handle.',
    failedTraffic: '{count} went around or was left unhandled.',
    stillWaiting: '{count} still waiting at the end.',
    lateDepartures: '{count} departure(s) held over 2 min (−{points}).',
    safety: 'Safety',
    communication: 'Communication',
    trafficScore: 'Traffic',
    handleAircraft: 'Handle {count} aircraft',
    maxIncidents: 'At most {count} incident(s)',
  },
  es: {
    appTitle: 'OpenTower — simulador ATC gratuito para navegador',
    brandTag: 'SIM ATC GRATIS',
    lede: 'Simulador ATC gratuito para navegador. Trabaja Ground y Tower en un campo de pista única, o toma el radar de aproximación, con pilotos locales que llaman, leen de vuelta y te mantienen ocupado.',
    newShift: 'NUEVO',
    strips: 'FICHAS DE VUELO',
    radio: 'RADIO',
    panelsAria: 'Paneles de fichas de vuelo y radio',
    waiting: '{count} en espera',
    scopeTower: 'Haga clic en una aeronave · escriba una autorización · Enter para transmitir',
    scopeTracon: 'Haga clic en un objetivo · vectorice, descienda, autorice la aproximación · Enter para transmitir',
    scopeTowerAria: 'Pantalla de radar del aeropuerto',
    scopeTraconAria: 'Pantalla de radar de aproximación',
    transmit: 'TRANSMITIR',
    cmdPlaceholder: 'p. ej. CMX123 ruede a punto de espera vía alfa',
    cmdPlaceholderTower: 'p. ej. CMX123 ruede a punto de espera pista {runway} vía alfa',
    cmdPlaceholderTracon: 'p. ej. CMX123 gire a la izquierda rumbo 270',
    cmdPlaceholderTiny: 'Indicativo + instrucción',
    send: 'ENVIAR',
    pause: 'Pausar',
    resume: 'Reanudar',
    speed: 'Velocidad de simulación',
    voiceOn: 'VOZ ON',
    voiceOff: 'VOZ OFF',
    pilotVoices: 'Voces de los pilotos',
    pushToTalk: 'Pulsar para hablar (M)',
    scenario: 'ESCENARIO',
    missionSetup: 'CONFIGURACIÓN',
    briefing: 'BRIEFING',
    modeTower: 'TORRE',
    modeTracon: 'APROXIMACIÓN',
    shiftLength: 'DURACIÓN',
    traffic: 'TRÁFICO',
    language: 'IDIOMA · LANGUAGE',
    shiftLengthAria: 'Duración del turno',
    trafficAria: 'Nivel de tráfico',
    languageAria: 'Idioma',
    duration5: '5 min',
    duration10: '10 min',
    duration20: '20 min',
    calm: 'Tranquilo',
    busy: 'Ocupado',
    rush: 'A tope',
    liveWeather: 'METEO EN VIVO',
    liveWeatherHint: 'Observación KPHX vía NWS · el viento fija la pista',
    languageNote: 'El idioma cambia la interfaz, la fraseología ATC/piloto, el reconocimiento de voz y los comandos rápidos.',
    startShift: 'EMPEZAR TURNO →',
    startScenario: 'EMPEZAR TURNO →',
    startApproach: 'EMPEZAR APROXIMACIÓN →',
    fetching: 'OBTENIENDO METEO EN VIVO…',
    noAccount: 'Sin cuenta. Sin paywall. Todo corre en tu navegador.',
    tip: 'Pausa y velocidad 1× / 2× / 4× en la cabecera. El reconocimiento de voz necesita Chrome/Edge; escribir siempre funciona.',
    howtoSummary: 'Cómo jugar · tutorial de 30 segundos',
    howtoHtml: `<ol>
      <li>Haz clic en una ficha o aeronave.</li>
      <li>Escribe indicativo y autorización: <code>N123AB ruede a punto de espera vía alfa</code>.</li>
      <li>En el punto de espera: <code>ruede a posición y mantenga</code>, luego <code>autorizado a despegar</code>.</li>
      <li>Llegada: <code>autorizado para aterrizar</code>; después <code>ruede a la plataforma</code>.</li>
      <li>Ramal norte: <code>cruce pista 12</code>.</li>
      <li>TRACON: vectorizar → descender → <code>autorizado ILS</code> → <code>contacte torre</code>.</li>
      <li><b>MIC</b> (M) para voz, <b>V</b> silencia a los pilotos.</li>
    </ol>`,
    credit: 'Open source · MIT · inspirado en el género torre/ground. Sin afiliación con ningún simulador comercial.',
    debrief: 'INFORME DEL TURNO',
    objectives: 'OBJETIVOS',
    incidents: 'INCIDENTES',
    playAgain: 'JUGAR OTRA VEZ',
    changeShift: 'CAMBIAR TURNO',
    copyResult: 'COPIAR RESULTADO',
    copied: 'COPIADO',
    newBest: 'NUEVO RÉCORD PERSONAL',
    yourBest: 'Tu mejor marca: {score}/100',
    noIncidents: 'Sin incidentes. Turno limpio.',
    met: 'cumplido',
    missed: 'fallado',
    best: 'Mejor',
    live: 'EN VIVO',
    simWx: 'VIENTO SIM',
    wind: 'VIENTO',
    weatherUnavailable: 'Clima en vivo no disponible — se usará viento simulado.',
    radioFx: 'AUDIO DE RADIO',
    radioFxHint: 'Ruido de fondo y clics de PTT',
    towerClear: 'PISTA {rwy} LIBRE',
    towerOccupied: 'PISTA {rwy} OCUPADA',
    waitingOne: '1 en espera',
    secondsRemaining: '{count} s restantes',
    alertRunwayOccupied: 'PISTA {rwy} OCUPADA',
    alertCallsOne: '1 LLAMADA ESPERANDO',
    alertCalls: '{count} LLAMADAS ESPERANDO',
    gradeAp: 'Trabajo de nivel certificación.',
    gradeA: 'Fluido, seguro y eficiente.',
    gradeB: 'Buen turno. Con mejor secuenciación llegarás a A.',
    gradeC: 'Suficientemente seguro, pero las llamadas esperaron. Planifica.',
    gradeD: 'Demasiados errores o retrasos. Baja el tráfico.',
    gradeF: 'Falló la seguridad o el servicio. Vuelve a lo básico.',
    updateAvailable: 'Hay una nueva versión lista.',
    reload: 'Recargar',
    micUnsupported: 'El reconocimiento de voz no está disponible en este navegador. Escribe la autorización.',
    micSecure: 'El micrófono requiere HTTPS o localhost. Abre la app en http://127.0.0.1:8080.',
    micStartError: 'No se pudo iniciar el reconocimiento de voz: {message}',
    listening: 'ESCUCHANDO',
    sttCorrected: 'Usé la transcripción más clara: {text}',
    braveHint: 'Brave suele bloquear el servicio de voz. Si MIC falla, escribe la autorización o usa Chrome/Edge.',
    micTitleUnsupported: 'El reconocimiento de voz no está disponible en este navegador',
    noPilotCalls: 'No se respondió ninguna llamada.',
    unanswered: '{count} llamada(s) sin responder.',
    clearanceErrors: '{count} error(es) de autorización.',
    noSafety: 'Sin errores de seguridad.',
    callsWithin20: '{good} de {total} llamadas respondidas en 20 s (media {avg} s).',
    aircraftHandled: '{served} de {total} aeronaves atendidas.',
    noTraffic: 'Sin tráfico que atender.',
    failedTraffic: '{count} frustrada(s) o sin atender.',
    stillWaiting: '{count} aún en frecuencia al final.',
    lateDepartures: '{count} salida(s) retenida(s) más de 2 min (−{points}).',
    safety: 'Seguridad',
    communication: 'Comunicación',
    trafficScore: 'Tráfico',
    handleAircraft: 'Atender {count} aeronaves',
    maxIncidents: 'Como máximo {count} incidencia(s)',
  },
};

function fill(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) => (vars[key] == null ? `{${key}}` : String(vars[key])));
}

/**
 * Translate a UI or radio key for the requested language.
 *
 * Falls back to English and then to the key itself, and interpolates
 * `{placeholder}` tokens from `vars`.
 *
 * @param {'en'|'es'} lang - Selected radio/UI language.
 * @param {string} key - Dictionary key.
 * @param {Record<string, string|number>} [vars] - Interpolation values.
 * @returns {string} Translated, interpolated text.
 */
export function t(lang, key, vars = {}) {
  const dict = STRINGS[lang === 'es' ? 'es' : 'en'];
  const template = dict[key] ?? STRINGS.en[key] ?? key;
  return fill(template, vars);
}

/** True when the selected language is Spanish. */
export function isSpanish(lang) {
  return lang === 'es';
}

/** Pick the English or Spanish variant for the current language. */
export function pickLanguage(lang, en, es) {
  return isSpanish(lang) ? es : en;
}

/**
 * Build a translator bound to a live language getter.
 *
 * @param {() => ('en'|'es')} getLang
 * @returns {(key: string, vars?: Record<string, string|number>) => string}
 */
export function createTranslator(getLang) {
  return (key, vars = {}) => t(typeof getLang === 'function' ? getLang() : getLang, key, vars);
}

/**
 * Apply every `data-i18n*` attribute under a document/root.
 *
 * Kept free of app state: callers pass the current pause state and the root so
 * this can be exercised with a fake DOM in Node.
 *
 * @param {'en'|'es'} lang
 * @param {{root?: Document, paused?: boolean}} [options]
 */
export function applyStaticI18n(lang = 'en', { root = globalThis.document, paused = false } = {}) {
  if (!root) return;
  const next = lang === 'es' ? 'es' : 'en';
  root.documentElement.lang = next;
  root.title = t(next, 'appTitle');
  for (const el of root.querySelectorAll('[data-i18n]')) {
    el.textContent = t(next, el.dataset.i18n);
  }
  for (const el of root.querySelectorAll('[data-i18n-html]')) {
    el.innerHTML = t(next, el.dataset.i18nHtml);
  }
  for (const el of root.querySelectorAll('[data-i18n-placeholder]')) {
    el.placeholder = t(next, el.dataset.i18nPlaceholder);
  }
  for (const el of root.querySelectorAll('[data-i18n-title]')) {
    el.title = t(next, el.dataset.i18nTitle);
  }
  for (const el of root.querySelectorAll('[data-i18n-aria-label]')) {
    el.setAttribute('aria-label', t(next, el.dataset.i18nAriaLabel));
  }
  const pause = root.querySelector('#btn-pause');
  if (pause) {
    const key = paused ? 'resume' : 'pause';
    pause.title = t(next, key);
    pause.setAttribute('aria-label', t(next, key));
  }
  const mic = root.querySelector('#btn-mic');
  if (mic) {
    if (mic.disabled) {
      mic.title = t(next, 'micTitleUnsupported');
      mic.setAttribute('aria-label', t(next, 'micTitleUnsupported'));
    } else if (mic.dataset.braveHint) {
      mic.title = t(next, 'braveHint');
      mic.setAttribute('aria-label', t(next, 'braveHint'));
    } else {
      mic.title = t(next, 'pushToTalk');
      mic.setAttribute('aria-label', t(next, 'pushToTalk'));
    }
  }
}

/**
 * Switch the UI/radio language and refresh every localised surface.
 *
 * `onApply` owns app-specific refreshes (strips, radio, engine weather, speech
 * recognition); this module owns the language state, static DOM and persistence
 * contract.
 *
 * @param {'en'|'es'} lang
 * @param {{
 *   settings: {lang: string},
 *   root?: Document,
 *   paused?: boolean,
 *   persist?: boolean,
 *   selectChip?: (lang: 'en'|'es') => void,
 *   persistLanguage?: (lang: 'en'|'es') => void,
 *   onApply?: (lang: 'en'|'es') => void,
 * }} options
 * @returns {'en'|'es'} The applied language.
 */
export function applyLanguage(lang, {
  settings,
  root = globalThis.document,
  paused = false,
  persist = true,
  selectChip = null,
  persistLanguage = null,
  onApply = null,
} = {}) {
  const next = lang === 'es' ? 'es' : 'en';
  if (settings) settings.lang = next;
  selectChip?.(next);
  applyStaticI18n(next, { root, paused });
  const cmd = root?.querySelector?.('#cmd');
  if (cmd) cmd.setAttribute('lang', next);
  for (const sel of ['#radio', '#live-radio', '#quick', '#strips', '#pending-badge', '#scope-alert', '#voice-toast', '.scope-help', '#wind-line']) {
    const el = root?.querySelector?.(sel);
    if (el) el.setAttribute('lang', next);
  }
  onApply?.(next);
  if (persist) persistLanguage?.(next);
  return next;
}
