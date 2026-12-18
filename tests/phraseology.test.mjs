import assert from 'node:assert/strict';
import {
  parseInstruction, findAddressee, phrase, spokenAltitude, spokenAtis, spokenRunway,
} from '../src/phraseology.js';
import { SimEngine } from '../src/engine.js';
import { TraconEngine } from '../src/tracon.js';
import { AIRPORT, runwayGeometry } from '../src/config.js';

const weather = { windDir: 270, windSpeed: 8, altimeter: '29.95', visibilitySm: 10, live: false };
const ac = { callsign: 'CMX123' };
const g27 = runwayGeometry('27');

// --- spoken forms (ICAO Doc 4444, 12.2.2) ----------------------------------
assert.equal(spokenRunway('27', 'en'), 'two seven');
assert.equal(spokenRunway('09', 'en'), 'zero nine');
assert.equal(spokenRunway('12', 'en'), 'one two');
assert.equal(spokenRunway('30', 'es'), 'tres cero');
assert.equal(spokenRunway('09', 'es'), 'cero nueve');
assert.equal(spokenAtis('B', 'en'), 'Bravo');
assert.equal(spokenAtis('A', 'es'), 'Alfa');
assert.equal(spokenAtis('E', 'es'), 'Eco');
assert.equal(spokenAtis('J', 'es'), 'Julieta');
assert.equal(spokenAltitude(3000, 'en'), 'three thousand');
assert.equal(spokenAltitude(6500, 'en'), 'six thousand five hundred');
assert.equal(spokenAltitude(12000, 'en'), 'one two thousand');
assert.equal(spokenAltitude(3000, 'es'), 'tres mil');
assert.equal(spokenAltitude(6500, 'es'), 'seis mil quinientos');
assert.equal(spokenAltitude(2000, 'es'), 'dos mil');

// --- tower phraseology, English -------------------------------------------
{
  const taxi = phrase.taxi(ac, g27, 'en');
  assert.equal(taxi.atc, 'CMX123, taxi to holding point runway two seven via alpha.');
  assert.equal(taxi.pilot, 'Taxi to holding point runway two seven via alpha, CMX123.');

  const hold = phrase.holdShort(ac, g27, 'en');
  assert.equal(hold.atc, 'CMX123, hold short of runway two seven.');
  assert.equal(hold.pilot, 'Holding short of runway two seven, CMX123.');

  const lineUp = phrase.lineUp(ac, g27, 'en');
  assert.equal(lineUp.atc, 'CMX123, line up and wait runway two seven.');
  assert.equal(lineUp.pilot, 'Line up and wait runway two seven, CMX123.');

  const takeoff = phrase.takeoff(ac, g27, 'en');
  assert.equal(takeoff.atc, 'CMX123, runway two seven, cleared for takeoff.');
  assert.equal(takeoff.pilot, 'Cleared for takeoff runway two seven, CMX123.');

  const land = phrase.land(ac, g27, 'en');
  assert.equal(land.atc, 'CMX123, runway two seven, cleared to land.');
  assert.equal(land.pilot, 'Cleared to land runway two seven, CMX123.');

  const go = phrase.goAround(ac, 'en');
  assert.equal(go.atc, 'CMX123, go around, I say again, go around.');
  assert.equal(go.pilot, 'Going around, CMX123.');

  const ground = phrase.contactGround(ac, 'en');
  assert.equal(ground.atc, 'CMX123, contact ground 121.7.');
  assert.equal(ground.pilot, 'Ground 121.7, CMX123.');

  // A rolling aircraft is stopped with STOP IMMEDIATELY, not "cancel takeoff".
  const stop = phrase.cancelTakeoff(ac, 'en');
  assert.equal(stop.atc, 'CMX123, stop immediately, I say again stop immediately.');
  assert.equal(stop.pilot, 'Stopping, CMX123.');

  const gate = { id: 'G1' };
  assert.match(phrase.initialTaxi(ac, gate, 'B', 'en'), /with information Bravo\.$/);
  const inbound = phrase.initialInbound(ac, 2, 'east', 'B', 'en');
  assert.equal(inbound, 'Tower, CMX123, 2 miles east, inbound for landing with information Bravo.');
  assert.match(phrase.initialInbound(ac, 1, 'west', 'B', 'en'), /^Tower, CMX123, 1 mile west,/);
  assert.match(phrase.holdingShort(ac, g27, 'en'), /ready for departure\.$/);
  assert.equal(phrase.landed(ac, g27, gate, 'en'), 'Ground, CMX123, runway two seven vacated, taxi to the G1 ramp.');
}

// --- tower phraseology, Spanish (Doc 4444 ES / MGTAM) ---------------------
{
  const taxi = phrase.taxi(ac, g27, 'es');
  assert.equal(taxi.atc, 'CMX123, ruede a punto de espera pista dos siete vía alfa.');
  assert.equal(taxi.pilot, 'Ruedo a punto de espera pista dos siete vía alfa, CMX123.');

  const hold = phrase.holdShort(ac, g27, 'es');
  assert.equal(hold.atc, 'CMX123, mantenga fuera de pista dos siete.');
  assert.equal(hold.pilot, 'Mantengo fuera de pista dos siete, CMX123.');

  const lineUp = phrase.lineUp(ac, g27, 'es');
  assert.equal(lineUp.atc, 'CMX123, ruede a posición y mantenga pista dos siete.');
  assert.equal(lineUp.pilot, 'Ruedo a posición y mantengo pista dos siete, CMX123.');

  const takeoff = phrase.takeoff(ac, g27, 'es');
  assert.equal(takeoff.atc, 'CMX123, pista dos siete, autorizado a despegar.');
  assert.equal(takeoff.pilot, 'Autorizado a despegar pista dos siete, CMX123.');

  const land = phrase.land(ac, g27, 'es');
  assert.equal(land.atc, 'CMX123, pista dos siete, autorizado para aterrizar.');
  assert.equal(land.pilot, 'Autorizado para aterrizar pista dos siete, CMX123.');

  const go = phrase.goAround(ac, 'es');
  assert.equal(go.atc, 'CMX123, ida al aire, repito, ida al aire.');
  assert.equal(go.pilot, 'Ida al aire, CMX123.');

  const ground = phrase.contactGround(ac, 'es');
  assert.equal(ground.atc, 'CMX123, contacte control terrestre 121.7.');
  assert.equal(ground.pilot, 'Control terrestre 121.7, CMX123.');

  const stop = phrase.cancelTakeoff(ac, 'es');
  assert.equal(stop.atc, 'CMX123, aborte despegue, repito, aborte despegue.');
  assert.equal(stop.pilot, 'Abortando, CMX123.');

  const gate = { id: 'G1' };
  assert.match(phrase.initialTaxi(ac, gate, 'B', 'es'), /con información Bravo\.$/);
  assert.equal(
    phrase.initialInbound(ac, 2, 'east', 'B', 'es'),
    'Torre, CMX123, 2 millas al este, con información Bravo, aproximando para aterrizar.',
  );
  assert.match(phrase.holdingShort(ac, g27, 'es'), /listo para despegar\.$/);
  assert.equal(phrase.landed(ac, g27, gate, 'es'), 'Tierra, CMX123, pista dos siete libre, ruedo a la plataforma G1.');
}

// --- parser accepts the standard (and the familiar regional) phrasings ----
const type = (text) => parseInstruction(text).type;
assert.deepEqual(parseInstruction('N123AB taxi to holding point runway 27 via alpha'), {
  type: 'taxi', to: 'runway', viaBravo: false, runway: '27',
});
assert.deepEqual(parseInstruction('N123AB ruede a punto de espera pista dos siete vía alfa'), {
  type: 'taxi', to: 'runway', viaBravo: false, runway: '27',
});
assert.equal(type('N123AB hold position'), 'holdShort');
assert.equal(type('N123AB mantenga fuera de pista 27'), 'holdShort');
assert.equal(type('N123AB mantenga corto de pista 27'), 'holdShort');
assert.equal(type('N123AB mantenga posición'), 'holdShort');
assert.equal(type('N123AB ruede a posición y mantenga pista 27'), 'lineUp');
assert.equal(type('N123AB alinee y mantenga pista 27'), 'lineUp');
assert.equal(type('N123AB entre y mantenga pista 27'), 'lineUp');
assert.equal(type('N123AB line up runway 27'), 'lineUp');
assert.equal(type('N123AB runway 27 cleared for takeoff'), 'takeoff');
assert.equal(type('N123AB pista 27 autorizado a despegar'), 'takeoff');
assert.equal(type('N123AB stop immediately'), 'abort');
assert.equal(type('N123AB cancel takeoff clearance'), 'abort');
assert.equal(type('N123AB aborte despegue'), 'abort');
assert.equal(type('N123AB deténgase inmediatamente'), 'abort');
assert.equal(type('N123AB contacteo control terrestre'), 'unknown');
assert.equal(type('N123AB contacte control terrestre'), 'contact');
assert.equal(type('N123AB ida al aire'), 'goAround');
// Familiar regional variants the game used before keep working.
assert.equal(type('N123AB alto antes de la pista 27'), 'holdShort');
assert.equal(type('N123AB alinéese y espere'), 'lineUp');
assert.equal(type('N123AB autorizado para despegar'), 'takeoff');
assert.equal(type('N123AB frustrada'), 'goAround');

// Callsign resolution still reads the standard holding-point call.
const traffic = [{ callsign: 'N123AB', spoken: 'N123AB' }, { callsign: 'CMX123', spoken: 'COPPER MESA 123' }];
assert.equal(
  findAddressee('November one two three alpha bravo, taxi to holding point runway two seven via alpha', traffic).aircraft.callsign,
  'N123AB',
);

console.log('OpenTower phraseology checks passed');

// --- engine: crossing and readback wording -------------------------------
{
  const e = new SimEngine({ duration: 600, difficulty: 'calm', seed: 11, weather });
  e.spawnTimer = 9999;
  e.aircraft = [];
  const dep = e.spawn('departure', { gate: 'N1', type: 'PC12', callsign: 'N123AB' });
  dep.readyAt = 0;
  e.tick(0.2);
  e.command(`${dep.callsign} taxi to holding point runway ${e.geo.runway} via alpha`);
  for (let i = 0; i < 3000 && dep.phase !== 'crossing'; i++) e.tick(0.1);
  assert.equal(dep.phase, 'crossing', 'north ramp holds at runway 12');
  assert.match(dep.call.text, /holding short of runway one two/i, 'call uses HOLDING SHORT OF');
  const cross = e.command(`${dep.callsign} cross runway 12`);
  assert.equal(cross.ok, true);
  assert.equal(cross.atc, `${dep.callsign}, cross runway one two.`);
  assert.equal(cross.pilot, `Cross runway one two, ${dep.callsign}.`);

  // Hold-short readback keeps the runway designator and the word "of".
  const dep2 = e.spawn('departure', { gate: 'G1', type: 'B738', callsign: 'N456CD' });
  dep2.readyAt = 0;
  e.tick(0.2);
  e.command(`${dep2.callsign} taxi to holding point runway ${e.geo.runway} via alpha`);
  e.tick(1);
  const hold = e.command(`${dep2.callsign} hold short of runway ${e.geo.runway}`);
  assert.equal(hold.ok, true);
  assert.match(hold.atc, /hold short of runway two seven\.$/);
  assert.match(hold.pilot, /^Holding short of runway two seven,/);
}

console.log('OpenTower phraseology engine checks passed');

// --- engine: a cancelled north-ramp takeoff still holds for runway 12 -----
{
  const e = new SimEngine({ duration: 600, difficulty: 'calm', seed: 12, weather });
  e.spawnTimer = 9999;
  e.aircraft = [];
  const dep = e.spawn('departure', { gate: 'N1', type: 'PC12', callsign: 'ABORT1' });
  assert.ok(dep, 'north-ramp departure spawned');
  dep.phase = 'lined_up';
  dep.x = e.geo.lineupX;
  dep.y = 0;
  dep.speed = 0;
  dep.heading = e.geo.dir === -1 ? Math.PI : 0;
  assert.equal(e.command(`${dep.callsign} cleared for takeoff`).ok, true);
  dep.speed = 20;
  dep.x = e.geo.lineupX - e.geo.dir * 30;
  const stop = e.command(`${dep.callsign} stop immediately`);
  assert.equal(stop.ok, true, 'stop immediately accepted');
  assert.equal(dep.phase, 'abort');
  assert.match(stop.atc, /stop immediately, I say again stop immediately\.$/);
  assert.equal(stop.pilot, `Stopping, ${dep.callsign}.`);
  for (let i = 0; i < 1200 && dep.phase !== 'aborted'; i++) e.tick(0.1);
  assert.equal(dep.phase, 'aborted', 'aircraft stopped');
  const recover = e.command(`${dep.callsign} taxi to the ramp`);
  assert.equal(recover.ok, true);
  assert.equal(dep.phase, 'abortTaxi');
  assert.ok(dep.route.some((p) => p.cross), 'recovery route includes the runway 12 crossing');
  for (let i = 0; i < 3000 && dep.phase !== 'crossing'; i++) e.tick(0.1);
  assert.equal(dep.phase, 'crossing', 'recovery holds short of runway 12');
  assert.equal(e.command(`${dep.callsign} cross runway 12`).ok, true);
  for (let i = 0; i < 4000 && dep.phase !== 'done'; i++) e.tick(0.1);
  assert.equal(dep.phase, 'done', 'recovered aircraft parks at its north gate');
  assert.ok(e.radio.some((r) => /returned to N1 after the cancelled takeoff/i.test(r.text)));
}

console.log('OpenTower abort-recovery crossing checks passed');

// --- TRACON: speed, altitude, approach clearance and go-around wording -----
{
  const e = new TraconEngine({ duration: 600, seed: 33, difficulty: 'calm', weather });
  e.spawnTimer = 9999;
  e.aircraft = [];
  const AC = e.spawn('arrival', { callsign: 'CMX321', type: 'B738' });
  assert.ok(AC, 'arrival spawned');

  // "maintain 180 knots" must be a speed instruction, not an altitude one.
  const speed = e.command(`${AC.callsign} maintain 180 knots`);
  assert.equal(speed.ok, true, 'maintain 180 knots accepted');
  assert.equal(AC.assignedSpeed, 180);
  assert.match(speed.atc, /maintain 180 knots\.$/);
  assert.match(speed.pilot, /^Maintain 180 knots,/);

  const alt = e.command(`${AC.callsign} descend to 3000`);
  assert.equal(alt.ok, true, 'descend to 3000 accepted');
  assert.equal(AC.assignedAlt, 3000);
  assert.match(alt.atc, /descend and maintain three thousand\.$/);
  assert.match(alt.pilot, /^Descend and maintain three thousand,/);

  AC.alt = 3000;
  const climb = e.command(`${AC.callsign} climb to 6000`);
  assert.equal(climb.ok, true);
  assert.equal(AC.assignedAlt, 6000);
  assert.match(climb.atc, /climb and maintain six thousand\.$/);

  const NM = 1852;
  AC.hdg = e.geo.heading;
  AC.assignedHdg = e.geo.heading;
  AC.x = e.geo.thresholdX - e.geo.dir * 6 * NM;
  AC.y = 0;
  AC.alt = 3000;
  const wrong = e.command(`${AC.callsign} cleared ILS approach runway 09`);
  assert.equal(wrong.ok, false, 'wrong-runway approach clearance rejected');
  assert.match(wrong.atc, /active runway is 27/);
  const cleared = e.command(`${AC.callsign} cleared for the ILS runway 27`);
  assert.equal(cleared.ok, true, 'cleared for the ILS accepted');
  assert.match(cleared.atc, /cleared ILS approach runway two seven\.$/);
  assert.match(cleared.pilot, /^Cleared ILS approach runway two seven,/);

  const go = e.command(`${AC.callsign} go around`);
  assert.equal(go.ok, true);
  assert.equal(go.atc, `${AC.callsign}, go around.`);
  assert.equal(go.pilot, `Going around, ${AC.callsign}.`);
}

console.log('OpenTower TRACON phraseology checks passed');

// Check-in calls read whole miles, spelled ATIS and spoken altitudes.
{
  const e = new SimEngine({ duration: 600, difficulty: 'calm', seed: 21, weather, lang: 'es' });
  e.spawnTimer = 9999;
  e.aircraft = [];
  const dep = e.spawn('departure', { callsign: 'N930G', gate: 'W1', type: 'C172' });
  dep.readyAt = 0;
  e.tick(0.2);
  assert.match(dep.call.text, /listo para rodar con información [A-Z][a-z]+\.$/);
  const arr = e.spawn('arrival', { callsign: 'N123AB', type: 'C172' });
  assert.match(arr.call.text, /^Torre, N123AB, \d+ millas al (este|oeste), con información [A-Z][a-z]+, aproximando para aterrizar\.$/);

  const t = new TraconEngine({ duration: 600, seed: 22, difficulty: 'calm', weather });
  t.spawnTimer = 9999;
  t.aircraft = [];
  const a = t.spawn('arrival', { callsign: 'N555AB', type: 'B738' });
  assert.match(a.call.text, /miles (north|northeast|east|southeast|south|southwest|west|northwest), [a-z ]+ feet, inbound\.$/);
  assert.doesNotMatch(a.call.text, /\d+ feet/, 'altitude is spoken in words, not digits');
}

console.log('OpenTower check-in phraseology checks passed');
