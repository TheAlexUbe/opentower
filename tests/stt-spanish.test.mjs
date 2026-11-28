import assert from 'node:assert/strict';
import { findAddressee, parseInstruction, pickBestTranscript } from '../src/phraseology.js';
import {
  VoiceController,
  phoneticSpeech,
  speechLocale,
  transcriptsFromSpeechEvent,
} from '../src/voice.js';

// Every Spanish letter name / common STT mishearing must resolve to the callsign.
const LETTER_VARIANTS = {
  A: ['alfa', 'a'],
  B: ['bravo', 'be'],
  C: ['charlie', 'charly', 'ce'],
  D: ['delta', 'de'],
  E: ['eco', 'echo', 'e'],
  F: ['foxtrot', 'fox trot', 'efe'],
  G: ['golf', 'ge'],
  H: ['hotel', 'hache'],
  I: ['india', 'i'],
  J: ['julieta', 'juliett', 'jota'],
  K: ['kilo', 'ka'],
  L: ['lima', 'ele'],
  M: ['mike', 'maik', 'maic', 'eme'],
  N: ['noviembre', 'november', 'ene'],
  O: ['oscar', 'o'],
  P: ['papa', 'pe'],
  Q: ['quebec', 'cu'],
  R: ['romeo', 'erre'],
  S: ['sierra', 'ese'],
  T: ['tango', 'te'],
  U: ['uniforme', 'uniform', 'u'],
  V: ['victor', 'uve'],
  W: ['whisky', 'wiski', 'whiskey', 'uve doble', 'doble uve'],
  X: ['xray', 'equis'],
  Y: ['yankee', 'yanqui', 'ye', 'i griega'],
  Z: ['zulu', 'zeta'],
};

for (const [letter, variants] of Object.entries(LETTER_VARIANTS)) {
  for (const word of variants) {
    const ac = [{ callsign: `N123${letter}`, spoken: `N123${letter}` }];
    const phrase = `N uno dos tres ${word}`;
    const found = findAddressee(phrase, ac);
    assert.equal(found.aircraft?.callsign, `N123${letter}`, `${phrase} -> N123${letter}`);
  }
}

// Mixed forms, digit styles and airline prefixes.
{
  const ac = [
    { callsign: 'N123AB', spoken: 'N123AB' },
    { callsign: 'N123UW', spoken: 'N123UW' },
    { callsign: 'N123CM', spoken: 'N123CM' },
    { callsign: 'N123FT', spoken: 'N123FT' },
    { callsign: 'N123VZ', spoken: 'N123VZ' },
    { callsign: 'CMX452', spoken: 'CMX452' },
  ];
  const cases = [
    ['N 123 A BRAVO', 'N123AB'],
    ['N uno dos tres a be', 'N123AB'],
    ['ENE UNO DOS TRES ALFA BRAVO, ruede a la pista dos siete', 'N123AB'],
    ['N uno dos tres uniforme whiskey', 'N123UW'],
    ['N uno dos tres uniforme wiski', 'N123UW'],
    ['N uno dos tres charly maik', 'N123CM'],
    ['N uno dos tres fox trot tango', 'N123FT'],
    ['N uno dos tres uve zeta', 'N123VZ'],
    ['N 1 2 3 alfa bravo', 'N123AB'],
    ['CMX cuatro cinco dos', 'CMX452'],
    ['ce eme equis 452', 'CMX452'],
  ];
  for (const [phrase, expected] of cases) {
    const found = findAddressee(phrase, ac);
    assert.equal(found.aircraft?.callsign, expected, `${phrase} -> ${expected}`);
    assert.equal(found.ambiguous, false, `${phrase} must be unambiguous`);
  }
}

// Alternative transcripts: prefer a unique callsign with a recognisable intent.
{
  const ac = [
    { callsign: 'N123AB', spoken: 'N123AB' },
    { callsign: 'N123CM', spoken: 'N123CM' },
  ];
  const candidates = [
    'N uno dos tres',
    'alfa bravo autorizado para despegar',
    'N uno dos tres charly maik autorizado para aterrizar',
    'N uno dos tres alfa bravo ruede a la pista',
  ];
  const best = pickBestTranscript(candidates, ac);
  assert.match(best, /charly maik|alfa bravo/);
  assert.notEqual(parseInstruction(best).type, 'unknown', 'the chosen transcript has an intent');

  assert.equal(pickBestTranscript([], ac), '');
  assert.equal(pickBestTranscript(['', null, undefined], ac), '');
  assert.equal(
    pickBestTranscript(['sin indicativo, despegue', 'otra cosa'], ac),
    'sin indicativo, despegue',
    'an intent still wins when no callsign is present',
  );
}

// Locale follows the device for Spanish; English stays en-US.
{
  assert.equal(speechLocale('es', 'es-MX'), 'es-MX');
  assert.equal(speechLocale('es', 'es-US'), 'es-US');
  assert.equal(speechLocale('es', 'es-419'), 'es-419');
  assert.equal(speechLocale('es', 'es-GB'), 'es-ES');
  assert.equal(speechLocale('es', ''), 'es-ES');
  assert.equal(speechLocale('en', 'es-MX'), 'en-US');
}

// TTS spells in the active language without changing the default English copy.
{
  assert.equal(phoneticSpeech('N123AB', 'es'), 'November Uno Dos Tres Alfa Bravo');
  assert.equal(phoneticSpeech('N123AB'), 'November One Two Three Alpha Bravo');
}

// Browser events can carry several final alternatives.
{
  const a = Object.assign([{ transcript: 'primera' }, { transcript: 'segunda' }], { isFinal: true });
  const b = Object.assign([{ transcript: 'tercera' }], { isFinal: true });
  const parsed = transcriptsFromSpeechEvent({ resultIndex: 0, results: [a, b] });
  assert.equal(parsed.final, 'primera');
  assert.deepEqual(parsed.alternatives, ['primera', 'segunda', 'tercera']);
  assert.deepEqual(transcriptsFromSpeechEvent(undefined), { interim: '', final: '', alternatives: [] });
}

// The voice controller asks the app to choose the best alternative, in the device locale.
{
  const elements = {};
  const makeElement = () => ({
    textContent: '',
    title: '',
    disabled: false,
    dataset: {},
    value: '',
    listeners: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {},
    addEventListener(type, fn) { this.listeners[type] = fn; },
  });
  const root = {
    elements,
    querySelector(sel) {
      if (!elements[sel]) elements[sel] = makeElement();
      return elements[sel];
    },
  };
  const sent = [];
  let seenCandidates = null;
  const voice = new VoiceController({
    root,
    getLang: () => 'es',
    tr: (key) => key,
    onTransmit: (text, options) => sent.push([text, options]),
    chooseTranscript: (candidates) => {
      seenCandidates = candidates;
      return 'N uno dos tres alfa bravo autorizado para aterrizar';
    },
    SpeechRecognition: class {
      start() {}
      stop() {}
    },
    speechSynthesis: null,
    navigatorObject: { language: 'es-MX' },
  });
  assert.equal(voice.recognition.lang, 'es-MX');
  assert.equal(voice.recognition.maxAlternatives, 5);
  const chunk = Object.assign(
    [{ transcript: 'N uno dos tres' }, { transcript: 'N uno dos tres alfa bravo autorizado para aterrizar' }],
    { isFinal: true },
  );
  voice.recognition.onresult({ resultIndex: 0, results: [chunk] });
  assert.deepEqual(seenCandidates, ['N uno dos tres', 'N uno dos tres alfa bravo autorizado para aterrizar']);
  assert.deepEqual(sent, [['N uno dos tres alfa bravo autorizado para aterrizar', { voice: true }]]);
}

console.log('OpenTower Spanish STT checks passed');
