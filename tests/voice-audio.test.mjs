import assert from 'node:assert/strict';
import {
  scoreVoice, rankVoices, castVoice, pilotVoiceIndex, pilotProsody, deliveryProsody,
  splitTransmission, partPauseMs, phoneticSpeech, voiceKeyFor,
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

// --- modern browser voice lists: human voices lead, robotic ones trail -----
const edgeVoices = [
  { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US', localService: false },
  { name: 'Microsoft Guy Online (Natural) - English (United States)', lang: 'en-US', localService: false },
  { name: 'Microsoft Davis Online (Natural) - English (United States)', lang: 'en-US', localService: false },
  { name: 'Microsoft David - English (United States)', lang: 'en-US', localService: true },
  { name: 'Microsoft Zira - English (United States)', lang: 'en-US', localService: true },
  { name: 'English (America)+eSpeak', lang: 'en-US', localService: true },
  { name: 'Bubbles', lang: 'en-US', localService: true },
  { name: 'Microsoft Elvira Online (Natural) - Spanish (Spain)', lang: 'es-ES', localService: false },
  { name: 'Microsoft Sabina - Spanish (Spain)', lang: 'es-ES', localService: true },
];
const edgeRanked = rankVoices(edgeVoices, 'en');
assert.match(edgeRanked[0].name, /Online \(Natural\)/, 'Edge neural voices rank first');
const naturalAt = edgeRanked.findIndex((v) => v.name.includes('Online (Natural)'));
const davidAt = edgeRanked.findIndex((v) => v.name === 'Microsoft David - English (United States)');
const bubblesAt = edgeRanked.findIndex((v) => v.name === 'Bubbles');
assert.ok(davidAt > naturalAt, 'old SAPI desktop voices rank below Online (Natural)');
assert.ok(bubblesAt > davidAt, 'macOS novelty voices rank last');
assert.ok(
  scoreVoice({ name: 'Samantha (Enhanced)', lang: 'en-US' }, 'en')
    > scoreVoice({ name: 'Microsoft David - English (United States)', lang: 'en-US' }, 'en'),
  'Enhanced Apple voice beats legacy SAPI',
);

// castVoice never leaves the band of the most human voices, for any callsign.
for (const key of ['CMX123', 'N930G', 'AMA560', 'RGA41', 'CFX77', 'MTA9']) {
  const chosen = castVoice(edgeVoices, 'en', key);
  assert.ok(chosen && /Online \(Natural\)/.test(chosen.name), `${key} gets a natural voice (${chosen && chosen.name})`);
}
assert.equal(castVoice(edgeVoices, 'es', 'CMX123').name, 'Microsoft Elvira Online (Natural) - Spanish (Spain)');
assert.equal(castVoice([{ name: 'Google français', lang: 'fr-FR' }], 'en', 'CMX123'), null, 'no voice for the radio language');
assert.equal(castVoice(edgeVoices, 'en', 'CMX123').name, castVoice(edgeVoices, 'en', 'CMX123').name, 'casting is stable');
const castNames = new Set(['CMX123', 'N930G', 'AMA560', 'RGA41', 'CFX77', 'MTA9', 'N172OT', 'RGA225']
  .map((key) => castVoice(edgeVoices, 'en', key).name));
assert.ok(castNames.size >= 2, 'pilots vary across the natural voices');
// One good voice and nothing else: everyone shares it instead of a robotic one.
const singleGood = [{ name: 'Google US English', lang: 'en-US', localService: false }, { name: 'English (America)+eSpeak', lang: 'en-US', localService: true }];
for (const key of ['CMX123', 'N930G', 'AMA560']) {
  assert.equal(castVoice(singleGood, 'en', key).name, 'Google US English');
}

// --- delivery: clause splitting, breath pauses and prosody drift ------------
const spokenLine = phoneticSpeech('Ground, CMX123 at G1, ready to taxi with information Bravo.', 'en');
assert.deepEqual(splitTransmission(spokenLine), [
  'Ground, Charlie Mike Xray One Two Three at G1,',
  'ready to taxi with information Bravo.',
]);
assert.deepEqual(splitTransmission('Ida al aire, CMX123.'), ['Ida al aire, CMX123.'], 'short line stays whole');
assert.deepEqual(splitTransmission('   '), []);
const longLine = splitTransmission('alpha bravo charlie delta echo foxtrot golf hotel india juliett kilo lima '.repeat(4), 30);
assert.ok(longLine.length >= 2 && longLine.every((c) => c.length <= 90), 'a pathological clause breaks at words');
assert.equal(longLine.join(' '), 'alpha bravo charlie delta echo foxtrot golf hotel india juliett kilo lima '.repeat(4).trim());
// A vocative is never left alone as its own clipped utterance.
const checkIn = phoneticSpeech('Torre, N930G en el punto de espera de la pista dos siete, listo para despegar.', 'es');
assert.deepEqual(splitTransmission(checkIn), [
  'Torre, November Nueve Tres Cero Golf en el punto de espera de la pista dos siete,',
  'listo para despegar.',
]);

const first = deliveryProsody('CMX123', { wake: 'M' }, 0, 3);
const last = deliveryProsody('CMX123', { wake: 'M' }, 2, 3);
assert.ok(last.pitch < first.pitch, 'pitch drifts down across a transmission');
assert.notDeepEqual(deliveryProsody('CMX123', {}, 0, 2), deliveryProsody('CMX123', {}, 1, 2), 'each clause wobbles');
for (const key of ['CMX123', 'N930G', 'CFX77', 'RGA225']) {
  for (const partIndex of [0, 1, 3]) {
    const p = deliveryProsody(key, { wake: 'H' }, partIndex, 4);
    assert.ok(p.rate >= 0.86 && p.rate <= 1.18, `rate stays in range (${p.rate})`);
    assert.ok(p.pitch >= 0.62 && p.pitch <= 1.35, `pitch stays in range (${p.pitch})`);
  }
}
assert.deepEqual(deliveryProsody('N930G', {}, 1, 2), deliveryProsody('N930G', {}, 1, 2), 'delivery is deterministic');
const p1 = partPauseMs('CMX123', 0);
assert.ok(p1 >= 110 && p1 <= 219, `pause is a short breath (${p1} ms)`);
assert.equal(p1, partPauseMs('CMX123', 0), 'pause is deterministic');
assert.notEqual(partPauseMs('CMX123', 0), partPauseMs('CMX123', 1), 'breath varies by clause');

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
