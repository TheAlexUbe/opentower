// OpenTower - browser speech-recognition diagnostics.
// Pure helpers so the error copy can be tested in Node.

import { RadioAudio } from './radio-audio.js';

export const SPEECH_ERROR_COPY = {
  network: 'Speech service unavailable. Brave and some Chromium builds block the browser speech service — type the clearance or use Chrome/Edge with speech enabled.',
  'not-allowed': 'Microphone permission denied. Allow the microphone in the browser and try again.',
  'service-not-allowed': 'The browser blocked the speech service.',
  'audio-capture': 'No microphone was found. Check the input device and try again.',
  'no-speech': 'No speech detected. Hold the mic button and speak again.',
  'language-not-supported': 'This browser speech service does not support English.',
  'bad-grammar': 'The speech service rejected the grammar.',
  aborted: '',
};

export const SPEECH_ERROR_COPY_ES = {
  network: 'Servicio de voz no disponible. Brave y algunos navegadores Chromium bloquean el servicio de voz del navegador; escriba la autorización o use Chrome/Edge con voz activada.',
  'not-allowed': 'Permiso de micrófono denegado. Permita el micrófono en el navegador e inténtelo de nuevo.',
  'service-not-allowed': 'El navegador bloqueó el servicio de voz.',
  'audio-capture': 'No se encontró un micrófono. Revise el dispositivo de entrada e inténtelo de nuevo.',
  'no-speech': 'No se detectó voz. Mantenga pulsado el botón del micrófono y hable de nuevo.',
  'language-not-supported': 'El servicio de voz de este navegador no admite español.',
  'bad-grammar': 'El servicio de voz rechazó la gramática.',
  aborted: '',
};

/**
 * BCP 47 language tag used by SpeechRecognition and speechSynthesis.
 *
 * Spanish follows the device locale when it is a supported Spanish region,
 * because es-MX/es-US models transcribe Latin-American mic input noticeably
 * better than es-ES.
 */
export function speechLocale(lang = 'en', browserLang = '') {
  if (lang !== 'es') return 'en-US';
  const locale = String(browserLang || '').toLowerCase();
  const match = /^es-(mx|us|419|ar|cl|co|pe|ve)\b/.exec(locale);
  if (!match) return 'es-ES';
  const region = match[1];
  return region === '419' ? 'es-419' : `es-${region.toUpperCase()}`;
}

/** Back-compatible helper; callers can now pass the browser locale. */
export function speechLang(lang = 'en', browserLang = '') {
  return speechLocale(lang, browserLang);
}

const NATO_WORDS = {
  A: 'Alpha', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot',
  G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima',
  M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo',
  S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey',
  X: 'Xray', Y: 'Yankee', Z: 'Zulu',
};
const NATO_WORDS_ES = {
  ...NATO_WORDS,
  A: 'Alfa', E: 'Eco',
};
const DIGIT_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const DIGIT_WORDS_ES = ['Cero', 'Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'];

function spellToken(token, lang = 'en') {
  const letters = lang === 'es' ? NATO_WORDS_ES : NATO_WORDS;
  const digits = lang === 'es' ? DIGIT_WORDS_ES : DIGIT_WORDS;
  return [...token].map((ch) => {
    if (ch >= '0' && ch <= '9') return digits[Number(ch)];
    if (ch === '.') return lang === 'es' ? 'Punto' : 'Point';
    return letters[ch] || ch;
  }).join(' ');
}

/**
 * Make callsigns and numbers speakable before handing text to TTS.
 * N279NJ -> "November Two Seven Nine November Juliett".
 *
 * @param {string} text - Pilot readback text.
 * @param {'en'|'es'} [lang] - Radio language for digit/letter names.
 */
export function phoneticSpeech(text, lang = 'en') {
  const source = String(text || '');
  if (!source.trim()) return '';
  const spell = (token) => spellToken(token, lang);
  return source
    .replace(/\b(?:N\d{1,4}[A-Z]{0,2}|[A-Z]{2,3}\d{1,4}[A-Z]{0,2})\b/g, spell)
    .replace(/\b\d+(?:\.\d+)?\b/g, spell);
}

/** Saved radio language wins; otherwise follow a Spanish browser locale. */
export function preferredRadioLang(stored, browserLang = 'en') {
  if (stored === 'es' || stored === 'en') return stored;
  return String(browserLang || '').toLowerCase().startsWith('es') ? 'es' : 'en';
}

// --- pilot voice casting ----------------------------------------------------
// Browsers expose a small, wildly different voice list. The old code grabbed
// the first name that looked male; these helpers rank by how a radio pilot
// actually sounds, then give each callsign its own voice and prosody.

const NATURAL_VOICE = /(natural|neural|google|microsoft|siri|premium|enhanced|wavenet)/i;
const MALE_HINT = /(david|mark|alex|guy|davis|ryan|daniel|george|jorge|diego|carlos|pablo|enrique|raul|juan|andres|lorenzo)/i;
const ROBOTIC_VOICE = /(espeak|eSpeak|compact|pico|festival|robot|albert|zarvox|bells|trinoids|whisper)/i;
const VOC_EXCLUDE = -1000;

/** 32-bit FNV-1a, so a callsign always maps to the same voice. */
function hashKey(key = '') {
  let h = 0x811c9dc5;
  const text = String(key);
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Rank one voice for radio use. Higher is better; voices in the wrong language
 * are excluded with {@link VOC_EXCLUDE}.
 *
 * @param {{name?: string, lang?: string, localService?: boolean, default?: boolean}} voice
 * @param {'en'|'es'} [lang]
 */
export function scoreVoice(voice, lang = 'en') {
  const vLang = String(voice?.lang || '').replace('_', '-').toLowerCase();
  const want = speechLocale(lang, '').toLowerCase();
  const prefix = want.slice(0, 2);
  if (!vLang.startsWith(prefix)) return VOC_EXCLUDE;
  let score = 0;
  score += vLang === want ? 40 : 20;
  const name = String(voice?.name || '');
  if (NATURAL_VOICE.test(name)) score += 28;
  if (MALE_HINT.test(name)) score += 18;
  if (ROBOTIC_VOICE.test(name)) score -= 80;
  // Network voices are usually the good ones; local ones are usually compact.
  if (voice?.localService === false) score += 6;
  if (voice?.default) score += 3;
  return score;
}

/**
 * Voices for `lang`, best first.
 *
 * @param {Array<object>} voices
 * @param {'en'|'es'} [lang]
 */
export function rankVoices(voices = [], lang = 'en') {
  return voices
    .map((voice, index) => ({ voice, index, score: scoreVoice(voice, lang) }))
    .filter((entry) => entry.score > VOC_EXCLUDE)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.voice);
}

/**
 * Callsign that identifies the speaker in a radio line, used as the voice seed.
 *
 * @param {string} text
 * @returns {string} The last callsign in the line, or '' when there is none.
 */
export function voiceKeyFor(text = '') {
  const matches = String(text).match(/\b(?:N\d{1,4}[A-Z]{0,2}|[A-Z]{2,3}\d{1,4}[A-Z]{0,2})\b/g);
  return matches?.length ? matches[matches.length - 1] : '';
}

/**
 * Index of the voice a given callsign uses, so two pilots never sound the same
 * when the browser has enough voices.
 *
 * @param {number} count - Number of ranked voices available.
 * @param {string} key - Callsign or other stable speaker key.
 */
export function pilotVoiceIndex(count, key = '') {
  if (!count || count < 1) return 0;
  return hashKey(key || 'pilot') % count;
}

/**
 * Speech rate and pitch for one pilot. Heavies are slower and lower, lights
 * quicker and brighter, with a small deterministic wobble per callsign so the
 * frequency does not sound like one robot repeating itself.
 *
 * @param {string} key - Callsign.
 * @param {{wake?: string, kind?: string}} [traits]
 */
export function pilotProsody(key = '', { wake, kind } = {}) {
  const h = hashKey(key || 'pilot');
  let rate = 1.02;
  let pitch = 0.92;
  if (wake === 'H' || wake === 'J') {
    rate -= 0.06;
    pitch -= 0.14;
  } else if (wake === 'L') {
    rate += 0.04;
    pitch += 0.07;
  }
  if (kind === 'departure') rate += 0.02;
  rate += ((h % 7) - 3) * 0.008;
  pitch += (((h >>> 4) % 9) - 4) * 0.012;
  const round = (n) => Math.round(n * 1000) / 1000;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  return {
    rate: round(clamp(rate, 0.86, 1.18)),
    pitch: round(clamp(pitch, 0.62, 1.35)),
    volume: 0.9,
  };
}

/**
 * Localised, user-facing message for a speech-recognition error code.
 *
 * @param {string} code - Browser `SpeechRecognitionErrorEvent.error` value.
 * @param {'en'|'es'} [lang] - Radio language.
 * @returns {string} Human-readable guidance; typing always remains available.
 */
export function speechErrorMessage(code, lang = 'en') {
  const copy = lang === 'es' ? SPEECH_ERROR_COPY_ES : SPEECH_ERROR_COPY;
  if (Object.prototype.hasOwnProperty.call(copy, code)) {
    return copy[code];
  }
  return lang === 'es'
    ? `El reconocimiento de voz falló (${code || 'error desconocido'}). Escriba la autorización.`
    : `Speech recognition failed (${code || 'unknown error'}). Type the clearance instead.`;
}

/** Pull all interim/final alternatives out of a SpeechRecognition event. */
export function transcriptsFromSpeechEvent(event) {
  let interim = '';
  const alternatives = [];
  const results = event?.results || [];
  const start = event?.resultIndex || 0;
  for (let i = start; i < results.length; i++) {
    const chunk = results[i];
    if (!chunk) continue;
    if (chunk.isFinal) {
      for (const alt of chunk) {
        const text = typeof alt?.transcript === 'string' ? alt.transcript.trim() : '';
        if (text) alternatives.push(text);
      }
    } else {
      interim += chunk[0]?.transcript || '';
    }
  }
  return { interim: interim.trim(), final: alternatives[0] || '', alternatives };
}

/**
 * Browser voice layer: speech recognition, pilot TTS and the mic/voice buttons.
 *
 * All app state is injected so the controller can be instantiated by the
 * composition root and kept out of the simulation/UI modules. Pure helpers
 * above remain testable in Node.
 */
export class VoiceController {
  /**
   * @param {{
   *   root?: Document|null,
   *   getEngine?: () => object|null,
   *   getLang?: () => ('en'|'es'),
   *   tr?: (key: string, vars?: Record<string, string|number>) => string,
   *   onTransmit?: (text: string, options: {voice: boolean}) => void,
   *   chooseTranscript?: (candidates: string[]) => string,
   *   SpeechRecognition?: Function|null,
   *   speechSynthesis?: object|null,
   *   navigatorObject?: Navigator|null,
   *   audio?: object|false|null,
   * }} [options]
   */
  constructor({
    root = globalThis.document || null,
    getEngine = () => null,
    getLang = () => 'en',
    tr = (key) => key,
    onTransmit = () => {},
    chooseTranscript = null,
    SpeechRecognition = globalThis.window?.SpeechRecognition || globalThis.window?.webkitSpeechRecognition || null,
    speechSynthesis = globalThis.window?.speechSynthesis || null,
    navigatorObject = globalThis.navigator || null,
    audio = null,
  } = {}) {
    this.root = root;
    this.getEngine = getEngine;
    this.getLang = getLang;
    this.tr = tr;
    this.onTransmit = onTransmit;
    this.micButton = root?.querySelector?.('#btn-mic') || null;
    this.ttsButton = root?.querySelector?.('#btn-tts') || null;
    this.cmdInput = root?.querySelector?.('#cmd') || null;
    this.toastElement = root?.querySelector?.('#voice-toast') || null;
    this.browserLang = navigatorObject?.language || '';
    this.chooseTranscript = chooseTranscript || ((candidates) => candidates[0] || '');
    this.synth = speechSynthesis;
    this.audio = audio === false ? null : (audio || new RadioAudio());
    this.recognition = SpeechRecognition ? new SpeechRecognition() : null;
    this.listening = false;
    this.ttsOn = true;
    this.speaking = false;
    this.queue = [];
    this.speechGuard = null;
    this.speechCursor = 0;
    this.toastTimer = null;
    this.voices = [];

    if (this.synth) {
      this.loadVoices();
      this.synth.addEventListener?.('voiceschanged', () => this.loadVoices());
    }

    if (this.recognition) {
      this.recognition.lang = speechLocale(this.getLang(), this.browserLang);
      this.recognition.interimResults = true;
      this.recognition.continuous = false;
      this.recognition.maxAlternatives = 5;
      this.recognition.onstart = () => {
        this.listening = true;
        this.micButton?.classList.add('listening');
        if (this.micButton) this.micButton.textContent = this.tr('listening');
        this.micButton?.setAttribute('aria-pressed', 'true');
        this.hideToast();
        this.cancelAll();
      };
      this.recognition.onend = () => {
        this.listening = false;
        this.micButton?.classList.remove('listening');
        if (this.micButton) this.micButton.textContent = 'MIC';
        this.micButton?.setAttribute('aria-pressed', 'false');
      };
      this.recognition.onerror = (event) => {
        this.listening = false;
        this.micButton?.classList.remove('listening');
        if (this.micButton) this.micButton.textContent = 'MIC';
        this.micButton?.setAttribute('aria-pressed', 'false');
        this.voiceError(event?.error || event?.message || 'unknown');
      };
      this.recognition.onresult = (event) => {
        const { interim, final, alternatives } = transcriptsFromSpeechEvent(event);
        if (interim && this.cmdInput) this.cmdInput.value = interim;
        const candidates = alternatives.length ? alternatives : (final ? [final] : []);
        if (!candidates.length) return;
        const chosen = this.chooseTranscript(candidates) || candidates[0];
        if (this.cmdInput) this.cmdInput.value = chosen;
        this.hideToast();
        if (chosen !== final && chosen !== candidates[0]) {
          this.showToast(this.tr('sttCorrected', { text: chosen }), 'ok', 4500);
        }
        this.onTransmit(chosen, { voice: true });
      };
    } else if (this.micButton) {
      this.micButton.disabled = true;
      this.micButton.title = this.tr('micTitleUnsupported');
      this.micButton.setAttribute('aria-label', this.tr('micTitleUnsupported'));
    }

    if (this.recognition && navigatorObject?.brave?.isBrave) {
      navigatorObject.brave.isBrave()
        .then((isBrave) => {
          if (isBrave && this.micButton) {
            this.micButton.dataset.braveHint = '1';
            this.micButton.title = this.tr('braveHint');
            this.micButton.setAttribute('aria-label', this.tr('braveHint'));
          }
        })
        .catch(() => {});
    }

    this.micButton?.addEventListener('click', () => this.toggleMic());
    this.ttsButton?.addEventListener('click', () => this.toggleTts());
    this.updateTtsButton();
  }

  loadVoices() {
    if (!this.synth) return;
    this.voices = this.synth.getVoices() || [];
  }

  setLanguage(lang) {
    if (this.recognition) this.recognition.lang = speechLocale(lang, this.browserLang);
  }

  resetSpeechCursor() {
    this.speechCursor = this.getEngine()?.radio.length || 0;
  }

  showToast(text, tone = 'error', ms = 9000) {
    if (!this.toastElement) return;
    this.toastElement.textContent = text;
    this.toastElement.classList.remove('hidden');
    this.toastElement.classList.toggle('ok', tone === 'ok');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastElement.classList.add('hidden'), ms);
  }

  hideToast() {
    if (this.toastElement) this.toastElement.classList.add('hidden');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = null;
  }

  voiceError(code) {
    const message = speechErrorMessage(code, this.getLang());
    if (!message) return;
    this.showToast(message);
    const engine = this.getEngine();
    if (engine) engine.log('SYS', `MIC: ${message}`, engine.mode === 'tracon' ? 'APP' : 'TWR');
  }

  speak(text, traits = {}) {
    if (!this.ttsOn || !this.synth || !text) return;
    if (this.listening) this.stopMic();
    const spoken = phoneticSpeech(text, this.getLang());
    if (!spoken) return;
    const Utterance = globalThis.SpeechSynthesisUtterance;
    if (!Utterance) return;
    const utterance = new Utterance(spoken);
    const key = traits.key || voiceKeyFor(text);
    const lang = speechLocale(this.getLang(), this.browserLang);
    const ranked = rankVoices(this.voices, this.getLang());
    const voice = ranked.length ? ranked[pilotVoiceIndex(ranked.length, key)] : null;
    if (voice) {
      try {
        utterance.voice = voice;
      } catch {
        // Some engines reject voice objects that are not theirs; fall back to
        // the engine default rather than dropping the transmission.
      }
    }
    utterance.lang = lang;
    const prosody = pilotProsody(key, traits);
    utterance.rate = prosody.rate;
    utterance.pitch = prosody.pitch;
    utterance.volume = prosody.volume;
    this.enqueue(utterance);
  }

  /**
   * Queue one utterance. The radio only carries one transmission at a time, and
   * stale chatter is dropped instead of piling up behind a busy frequency.
   */
  enqueue(utterance) {
    if (this.queue.length >= 3) this.queue.shift();
    this.queue.push(utterance);
    this.pump();
  }

  pump() {
    if (!this.synth || this.speaking || !this.queue.length) return;
    const utterance = this.queue.shift();
    utterance.onend = () => this.finishSpeaking();
    utterance.onerror = () => this.finishSpeaking();
    this.speaking = true;
    this.audio?.squelch('open');
    this.audio?.duck(true);
    try {
      this.synth.speak(utterance);
    } catch {
      this.finishSpeaking();
    }
    // Some engines never fire onend; never let one utterance wedge the queue.
    if (this.speechGuard) clearTimeout(this.speechGuard);
    this.speechGuard = setTimeout(() => this.finishSpeaking(), 15000);
  }

  finishSpeaking() {
    if (!this.speaking) return;
    this.speaking = false;
    if (this.speechGuard) clearTimeout(this.speechGuard);
    this.speechGuard = null;
    this.audio?.squelch('close');
    this.audio?.duck(false);
    setTimeout(() => this.pump(), 120);
  }

  /** Drop the queue and silence the radio (pause, mute, end of shift). */
  cancelAll() {
    this.queue = [];
    this.speaking = false;
    if (this.speechGuard) clearTimeout(this.speechGuard);
    this.speechGuard = null;
    this.audio?.duck(false);
    try {
      this.synth?.cancel();
    } catch {
      // ignore
    }
  }

  /** Browsers only start audio inside a gesture; the start button calls this. */
  async unlockAudio() {
    return this.audio ? this.audio.unlock() : false;
  }

  /** Toggle the generated radio bed and squelch without muting voices. */
  setRadioFx(on) {
    this.audio?.setEnabled(on);
    if (on) this.audio?.startAmbient();
  }

  /** Start/stop just the static bed (pause, debrief). */
  setRadioAmbient(on) {
    this.audio?.setAmbient(on);
  }

  speakNewPilot() {
    const engine = this.getEngine();
    if (!engine || !this.ttsOn) {
      if (engine) this.speechCursor = engine.radio.length;
      return;
    }
    if (this.speechCursor > engine.radio.length) this.speechCursor = engine.radio.length;
    const aircraft = typeof engine.activeAircraft === 'function' ? engine.activeAircraft() : [];
    for (let i = this.speechCursor; i < engine.radio.length; i++) {
      const entry = engine.radio[i];
      if (entry.from !== 'PILOT') continue;
      const key = voiceKeyFor(entry.text);
      const ac = key ? aircraft.find((a) => a.callsign === key) : null;
      this.speak(entry.text, { key, wake: ac?.wake, kind: ac?.kind });
    }
    this.speechCursor = engine.radio.length;
  }

  updateTtsButton() {
    if (!this.ttsButton) return;
    this.ttsButton.textContent = this.ttsOn ? this.tr('voiceOn') : this.tr('voiceOff');
    this.ttsButton.title = this.tr('pilotVoices');
    this.ttsButton.classList.toggle('off', !this.ttsOn);
  }

  toggleTts() {
    this.ttsOn = !this.ttsOn;
    if (!this.ttsOn) this.cancelAll();
    if (this.ttsOn) this.resetSpeechCursor();
    this.updateTtsButton();
  }

  startMic() {
    if (!this.recognition) {
      this.showToast(this.tr('micUnsupported'));
      return;
    }
    const win = globalThis.window;
    if (typeof win?.isSecureContext === 'boolean' && !win.isSecureContext) {
      this.showToast(this.tr('micSecure'));
      return;
    }
    this.recognition.lang = speechLocale(this.getLang(), this.browserLang);
    this.cancelAll();
    try {
      this.recognition.start();
    } catch (err) {
      this.showToast(this.tr('micStartError', { message: err?.message || err }));
    }
  }

  stopMic() {
    if (!this.recognition || !this.listening) return;
    try {
      this.recognition.stop();
    } catch {
      // ignore
    }
  }

  toggleMic() {
    if (!this.recognition) {
      this.showToast(this.tr('micUnsupported'));
      return;
    }
    if (this.listening) this.stopMic();
    else this.startMic();
  }
}
