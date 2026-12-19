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

const NEURAL_VOICE = /(natural|neural|wavenet|premium|enhanced|siri|multilingual)/i;
const MALE_HINT = /(david|mark|alex|guy|davis|ryan|daniel|george|jorge|diego|carlos|pablo|enrique|raul|juan|andres|lorenzo)/i;
const GOOD_CLASSIC = /(samantha|alex|karen|moira|tessa|serena|daniel|victoria|fiona|ava|zoe|evan|nathan|allison|tom|kate|oliver|susan|mónica|monica|paulina|marisol|jorge|diego|juan|carlos|soledad|luciana|valentina|camila|renata|isabela)/i;
const ROBOTIC_VOICE = /\b(espeak|compact|pico|festival|robot|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|kathy|fred|grandma|grandpa|rocko|shelley|sandy|eddy|flo|reed)\b/i;
const VOC_EXCLUDE = -1000;
// Voices further than this below the best one for the language are not offered
// to pilots: sharing the one best-sounding voice is more human than giving a
// random callsign the old desktop SAPI or eSpeak fallback.
const VOICE_BAND = 18;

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
  const lower = name.toLowerCase();
  const neural = NEURAL_VOICE.test(name);
  // Edge's "Online (Natural)", Safari's Enhanced/Premium and Siri voices are
  // the human-sounding ones; Chrome's Google network voices come next; macOS
  // classics (Samantha, Alex, Daniel…) are solid; old Windows SAPI voices
  // ("Microsoft David - English (United States)", "... Desktop") are not.
  if (neural) score += 30;
  if (/\bgoogle\b/.test(lower)) score += 22;
  if (GOOD_CLASSIC.test(name)) score += 14;
  if (/(microsoft|windows)/.test(lower) && !neural && !/online/.test(lower)) score -= 26;
  if (ROBOTIC_VOICE.test(name)) score -= 80;
  if (MALE_HINT.test(name)) score += 4;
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
 * Voice for one callsign: pick inside the band of best-scoring human voices
 * for the language, so pilots vary between natural voices when the browser has
 * several (Edge Aria/Guy/Jenny, macOS Enhanced voices…) and never fall out of
 * the band onto a robotic one.
 *
 * @param {Array<object>} voices - Every voice the browser exposes.
 * @param {'en'|'es'} [lang]
 * @param {string} [key] - Callsign, stable speaker key.
 * @returns {object|null} The chosen voice, or null when none fits the language.
 */
export function castVoice(voices = [], lang = 'en', key = '') {
  const ranked = voices
    .map((voice) => ({ voice, score: scoreVoice(voice, lang) }))
    .filter((entry) => entry.score > VOC_EXCLUDE)
    .sort((a, b) => b.score - a.score);
  if (!ranked.length) return null;
  const top = ranked[0].score;
  const pool = ranked.filter((entry) => entry.score >= top - VOICE_BAND);
  return pool[pilotVoiceIndex(pool.length, key)].voice;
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
 * Split one transmission where a pilot would take a breath: at the commas
 * (never inside a spelled-out frequency or callsign), merging clauses that
 * would be too short to sound natural and breaking clauses that run too long.
 * Short utterances also survive engines that truncate long ones.
 *
 * @param {string} text - Speakable pilot line (after {@link phoneticSpeech}).
 * @param {number} [max] - Longest chunk before it is broken at a space.
 * @returns {string[]} One or more clauses, in order.
 */
export function splitTransmission(text, max = 78) {
  const source = String(text || '').trim();
  if (!source) return [];
  // One breath group can run well past the merge size (a long readback clause
  // is still said in one go); only a pathological clause is broken at spaces.
  const hardMax = max + 60;
  const clauses = source
    .split(/(?<=[,;:])\s+/)
    .filter(Boolean)
    .flatMap((clause) => {
      if (clause.length <= hardMax) return [clause];
      const pieces = [];
      let rest = clause;
      while (rest.length > max) {
        let cut = rest.lastIndexOf(' ', max);
        if (cut <= 0) cut = max;
        pieces.push(rest.slice(0, cut).trim());
        rest = rest.slice(cut).trim();
      }
      if (rest) pieces.push(rest);
      return pieces;
    });
  const chunks = [];
  let current = '';
  for (const clause of clauses) {
    // A lone vocative ("Ground,", "Torre,") sticks to the next clause even if
    // that runs a little past the merge size: a one-word utterance is clipped.
    const limit = current.length < 18 ? max + 24 : max;
    if (current && (current + ' ' + clause).length <= limit) {
      current = `${current} ${clause}`;
      continue;
    }
    if (current) chunks.push(current);
    current = clause;
  }
  if (current) chunks.push(current);
  return chunks;
}

/**
 * Prosody for one clause of a transmission: the pilot's own rate and pitch
 * with a gentle downward pitch drift across the sentence (declination) and a
 * small deterministic wobble per clause, so a long readback stops sounding like
 * one flat robotic line.
 *
 * @param {string} key - Callsign.
 * @param {{wake?: string, kind?: string}} [traits]
 * @param {number} [partIndex] - Zero-based clause index.
 * @param {number} [partCount] - Clauses in the transmission.
 */
export function deliveryProsody(key = '', traits = {}, partIndex = 0, partCount = 1) {
  const base = pilotProsody(key, traits);
  const h = hashKey(`${key || 'pilot'}:${partIndex}`);
  const drift = partCount > 1 ? partIndex / (partCount - 1) : 0;
  const round = (n) => Math.round(n * 1000) / 1000;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  return {
    rate: round(clamp(base.rate * (1 + (((h >>> 3) % 5) - 2) * 0.012), 0.86, 1.18)),
    pitch: round(clamp(base.pitch * (1 - 0.035 * drift) + ((h % 5) - 2) * 0.006, 0.62, 1.35)),
    volume: base.volume,
  };
}

/**
 * Breath between two clauses of one transmission, 110–219 ms, deterministic
 * per callsign and clause.
 *
 * @param {string} key - Callsign.
 * @param {number} [partIndex] - Index of the clause that just finished.
 */
export function partPauseMs(key = '', partIndex = 0) {
  return 110 + (hashKey(`${key || 'pilot'}:pause:${partIndex}`) % 110);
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
    Utterance = globalThis.SpeechSynthesisUtterance,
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
    this.Utterance = Utterance;
    this.audio = audio === false ? null : (audio || new RadioAudio());
    this.recognition = SpeechRecognition ? new SpeechRecognition() : null;
    this.listening = false;
    this.ttsOn = true;
    this.speaking = false;
    this.queue = [];
    this.partTimer = null;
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
    const Utterance = this.Utterance;
    if (!Utterance) return;
    const key = traits.key || voiceKeyFor(text);
    const lang = speechLocale(this.getLang(), this.browserLang);
    // Cast inside the band of the most human voices the browser exposes; if it
    // has none for the language, the engine default takes over.
    const voice = castVoice(this.voices, this.getLang(), key);
    const chunks = splitTransmission(spoken);
    const parts = chunks.map((chunk, index) => {
      const utterance = new Utterance(chunk);
      if (voice) {
        try {
          utterance.voice = voice;
        } catch {
          // Some engines reject voice objects that are not theirs; fall back to
          // the engine default rather than dropping the transmission.
        }
      }
      utterance.lang = lang;
      const prosody = deliveryProsody(key, traits, index, chunks.length);
      utterance.rate = prosody.rate;
      utterance.pitch = prosody.pitch;
      utterance.volume = prosody.volume;
      return utterance;
    });
    this.enqueue({ parts, index: 0, key });
  }

  /**
   * Queue one transmission (one or more clauses spoken back to back). The
   * radio only carries one transmission at a time, and stale chatter is
   * dropped instead of piling up behind a busy frequency.
   */
  enqueue(transmission) {
    if (!transmission?.parts?.length) return;
    // Keep the transmission on the air plus the two newest ones waiting.
    while (this.queue.length >= 3) {
      this.queue.splice(this.speaking ? 1 : 0, 1);
    }
    this.queue.push(transmission);
    this.pump();
  }

  /** Next thing on the frequency: first clause of the oldest transmission. */
  pump() {
    if (!this.synth || this.speaking || this.partTimer || !this.queue.length) return;
    const tx = this.queue[0];
    if (tx.index >= tx.parts.length) {
      this.endTransmission();
      return;
    }
    const utterance = tx.parts[tx.index];
    utterance.onend = () => this.finishPart();
    utterance.onerror = () => this.finishPart();
    this.speaking = true;
    if (tx.index === 0) {
      this.audio?.squelch('open');
      this.audio?.duck(true);
    }
    try {
      this.synth.speak(utterance);
    } catch {
      this.finishPart();
      return;
    }
    // Some engines (or a fake in tests) end the utterance synchronously.
    if (!this.speaking) return;
    // Some engines never fire onend; never let one clause wedge the queue.
    if (this.speechGuard) clearTimeout(this.speechGuard);
    const chars = String(utterance.text || '').length;
    this.speechGuard = setTimeout(() => this.finishPart(), Math.min(20000, Math.max(5000, chars * 110 + 3000)));
  }

  /** One clause ended: breathe briefly and speak the next, or key the mic off. */
  finishPart() {
    if (!this.speaking) return;
    this.speaking = false;
    if (this.speechGuard) clearTimeout(this.speechGuard);
    this.speechGuard = null;
    const tx = this.queue[0];
    if (!tx) {
      this.audio?.squelch('close');
      this.audio?.duck(false);
      return;
    }
    tx.index += 1;
    if (tx.index >= tx.parts.length) {
      this.endTransmission();
      return;
    }
    if (this.partTimer) clearTimeout(this.partTimer);
    this.partTimer = setTimeout(() => {
      this.partTimer = null;
      this.pump();
    }, partPauseMs(tx.key, tx.index - 1));
  }

  /** Whole transmission done: close the squelch and leave a short gap. */
  endTransmission() {
    this.queue.shift();
    this.audio?.squelch('close');
    this.audio?.duck(false);
    if (this.partTimer) clearTimeout(this.partTimer);
    this.partTimer = setTimeout(() => {
      this.partTimer = null;
      this.pump();
    }, 140);
  }

  /** Drop the queue and silence the radio (pause, mute, end of shift). */
  cancelAll() {
    this.queue = [];
    this.speaking = false;
    if (this.speechGuard) clearTimeout(this.speechGuard);
    if (this.partTimer) clearTimeout(this.partTimer);
    this.speechGuard = null;
    this.partTimer = null;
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
