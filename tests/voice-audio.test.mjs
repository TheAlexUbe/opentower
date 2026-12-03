import assert from 'node:assert/strict';
import {
  scoreVoice, rankVoices, pilotVoiceIndex, pilotProsody, voiceKeyFor,
} from '../src/voice.js';
import { RadioAudio } from '../src/radio-audio.js';

const voices = [
  { name: 'Google US English', lang: 'en-US', localService: false },
  { name: 'English (America)+eSpeak', lang: 'en-US', localService: true },
  { name: 'Daniel', lang: 'en-GB', localService: true },
  { name: 'Monica', lang: 'es-ES', localService: false },
  { name: 'Google español', lang: 'es-ES', localService: false },
];

// --- voice ranking ----------------------------------------------------------
const en = rankVoices(voices, 'en');
assert.equal(en[0].name, 'Google US English', 'the natural US voice wins for English');
assert.ok(en.every((v) => v.lang.startsWith('en')), 'Spanish voices are filtered out for English');
assert.equal(en.at(-1).name, 'English (America)+eSpeak', 'robotic voices rank last');
assert.ok(scoreVoice(voices[0], 'en') > scoreVoice(voices[3], 'en'), 'wrong-language voice scores lower');

const es = rankVoices(voices, 'es');
assert.ok(es.length === 2 && es.every((v) => v.lang.startsWith('es')), 'Spanish ranking keeps only Spanish voices');
assert.equal(es[0].name, 'Google español');

// A locale exactly matching the requested one beats another region.
assert.ok(
  scoreVoice({ name: 'Alex', lang: 'en-US' }, 'en') > scoreVoice({ name: 'Alex', lang: 'en-GB' }, 'en'),
  'same-region voice scores higher',
);

// --- voice casting ----------------------------------------------------------
assert.equal(pilotVoiceIndex(4, 'CMX123'), 1, 'index is a stable hash of the callsign');
assert.equal(pilotVoiceIndex(4, 'CMX123'), pilotVoiceIndex(4, 'CMX123'), 'same callsign, same voice');
assert.equal(pilotVoiceIndex(0, 'CMX123'), 0, 'no voices still yields a usable index');
const spread = new Set(['CMX123', 'N930G', 'AMA560', 'RGA41'].map((k) => pilotVoiceIndex(4, k)));
assert.equal(spread.size, 4, 'four pilots with four voices sound different');

// --- prosody ----------------------------------------------------------------
const heavy = pilotProsody('CMX123', { wake: 'H' });
const light = pilotProsody('CMX123', { wake: 'L' });
assert.ok(heavy.pitch < light.pitch, 'a heavy sits lower than a light');
assert.ok(heavy.rate < light.rate, 'a heavy talks slower than a light');
for (const p of [heavy, light, pilotProsody('N930G')]) {
  assert.ok(p.rate >= 0.86 && p.rate <= 1.18, `rate stays sane (${p.rate})`);
  assert.ok(p.pitch >= 0.62 && p.pitch <= 1.35, `pitch stays sane (${p.pitch})`);
}
assert.deepEqual(pilotProsody('N930G', { wake: 'H' }), pilotProsody('N930G', { wake: 'H' }), 'prosody is deterministic');
assert.notDeepEqual(pilotProsody('N930G'), pilotProsody('AMA560'), 'different pilots get different voices');

// --- speaker key ------------------------------------------------------------
assert.equal(voiceKeyFor('Taxi to runway zero nine via alpha, RGA41.'), 'RGA41');
assert.equal(voiceKeyFor('Tierra, N930G en W1, listo para rodar.'), 'N930G');
assert.equal(voiceKeyFor('Cleared to land.'), '', 'lines without a callsign return no key');

// --- audio layer degrades to no-ops ----------------------------------------
const silent = new RadioAudio();
assert.equal(await silent.unlock(), false, 'no AudioContext means no audio');
silent.squelch('open');
silent.duck(true);
silent.setEnabled(false);
silent.setAmbient(false);
silent.dispose();
assert.equal(silent.ready, false);

console.log('OpenTower voice casting and radio audio checks passed');
