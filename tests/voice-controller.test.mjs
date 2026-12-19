import assert from 'node:assert/strict';
import { VoiceController } from '../src/voice.js';

function makeElement() {
  return {
    textContent: '',
    title: '',
    disabled: false,
    dataset: {},
    value: '',
    listeners: {},
    classList: {
      classes: new Set(),
      add(name) { this.classes.add(name); },
      remove(name) { this.classes.delete(name); },
      toggle(name, on) { if (on) this.classes.add(name); else this.classes.delete(name); },
      contains(name) { return this.classes.has(name); },
    },
    setAttribute(name, value) { this[name] = value; },
    addEventListener(type, fn) { this.listeners[type] = fn; },
  };
}

function makeRoot() {
  const elements = {
    '#btn-mic': makeElement(),
    '#btn-tts': makeElement(),
    '#cmd': makeElement(),
    '#voice-toast': makeElement(),
  };
  return {
    elements,
    querySelector: (sel) => elements[sel] || null,
  };
}

function makeRecognition() {
  return class FakeRecognition {
    constructor() {
      this.started = 0;
      this.stopped = 0;
    }
    start() { this.started += 1; this.onstart?.(); }
    stop() { this.stopped += 1; this.onend?.(); }
  };
}

function makeSynth() {
  const spoken = [];
  return {
    spoken,
    cancelled: 0,
    getVoices: () => [],
    addEventListener: () => {},
    speak: (utterance) => { spoken.push(utterance); },
    cancel() { this.cancelled += 1; },
  };
}

{
  const root = makeRoot();
  const recognitionClass = makeRecognition();
  const synth = makeSynth();
  const sent = [];
  const logs = [];
  const engine = { radio: [], mode: 'tracon', log: (...args) => logs.push(args) };
  const voice = new VoiceController({
    root,
    getEngine: () => engine,
    getLang: () => 'en',
    tr: (key) => key,
    onTransmit: (text, options) => sent.push([text, options]),
    SpeechRecognition: recognitionClass,
    speechSynthesis: synth,
    navigatorObject: null,
  });

  assert.equal(voice.recognition.lang, 'en-US');
  assert.equal(root.elements['#btn-tts'].textContent, 'voiceOn');
  voice.setLanguage('es');
  assert.equal(voice.recognition.lang, 'es-ES');

  const final = Object.assign([{ transcript: 'turn left heading 270' }], { isFinal: true });
  voice.recognition.onresult({ resultIndex: 0, results: [final] });
  assert.deepEqual(sent, [['turn left heading 270', { voice: true }]]);
  assert.equal(root.elements['#cmd'].value, 'turn left heading 270');

  voice.voiceError('not-allowed');
  assert.match(root.elements['#voice-toast'].textContent, /permission/i);
  assert.equal(logs[0][0], 'SYS');
  assert.match(logs[0][1], /MIC:/);

  voice.toggleTts();
  assert.equal(root.elements['#btn-tts'].textContent, 'voiceOff');
  assert.equal(root.elements['#btn-tts'].classList.contains('off'), true);

  voice.toggleMic();
  assert.equal(voice.recognition.started, 1);
  assert.equal(voice.listening, true);
  voice.toggleMic();
  assert.equal(voice.recognition.stopped, 1);
  assert.equal(voice.listening, false);
}

// Unsupported browsers keep typing available and disable the mic button.
{
  const root = makeRoot();
  const voice = new VoiceController({
    root,
    getLang: () => 'en',
    tr: (key) => key,
    SpeechRecognition: null,
    speechSynthesis: null,
    navigatorObject: null,
  });
  assert.equal(root.elements['#btn-mic'].disabled, true);
  assert.equal(root.elements['#btn-mic'].title, 'micTitleUnsupported');
  voice.toggleMic();
  assert.match(root.elements['#voice-toast'].textContent, /micUnsupported/);
}

console.log('OpenTower voice-controller checks passed');

// --- pilot readbacks are spoken clause by clause, keyed once per transmission
{
  class FakeUtterance { constructor(text) { this.text = text; } }
  const spoken = [];
  const audioLog = [];
  const audio = {
    squelch: (kind) => audioLog.push(`squelch:${kind}`),
    duck: (on) => audioLog.push(`duck:${on}`),
    unlock: async () => true,
    setEnabled() {},
    setAmbient() {},
    startAmbient() {},
  };
  const synth = {
    getVoices: () => [{ name: 'Google US English', lang: 'en-US', localService: false }],
    addEventListener: () => {},
    cancel: () => {},
    speak(utterance) {
      spoken.push({ text: utterance.text, voice: utterance.voice, rate: utterance.rate, pitch: utterance.pitch });
      setTimeout(() => utterance.onend?.(), 5);
    },
  };
  const voice = new VoiceController({
    root: makeRoot(),
    getLang: () => 'en',
    tr: (key) => key,
    speechSynthesis: synth,
    Utterance: FakeUtterance,
    navigatorObject: null,
    audio,
  });
  voice.voices = synth.getVoices();

  voice.speak('Ground, CMX123 at G1, ready to taxi with information Bravo.', { key: 'CMX123', wake: 'M', kind: 'departure' });
  voice.speak('Ida al aire, N930G.', { key: 'N930G', wake: 'L' });
  await new Promise((resolve) => setTimeout(resolve, 900));

  assert.equal(spoken.length, 3, 'the long readback is two clauses, the short one stays whole');
  assert.equal(spoken[0].text, 'Ground, Charlie Mike Xray One Two Three at G1,');
  assert.equal(spoken[1].text, 'ready to taxi with information Bravo.');
  assert.equal(spoken[2].text, 'Ida al aire, November Nine Three Zero Golf.');
  assert.equal(spoken[0].voice.name, 'Google US English', 'the best natural voice is cast');
  assert.ok(spoken[1].pitch < spoken[0].pitch, 'pitch drifts down across the transmission');
  assert.ok(spoken.every((s) => s.rate >= 0.86 && s.rate <= 1.18), 'rate stays in range');
  assert.deepEqual(
    audioLog.filter((entry) => entry.startsWith('squelch:')),
    ['squelch:open', 'squelch:close', 'squelch:open', 'squelch:close'],
    'one squelch pair per transmission, not per clause',
  );

  // A newer transmission never overlaps the one on the air.
  voice.speak('Cleared to land runway two seven, CMX123.', { key: 'CMX123', wake: 'M' });
  voice.cancelAll();
  assert.equal(voice.queue.length, 0);
  assert.equal(voice.speaking, false);
}
