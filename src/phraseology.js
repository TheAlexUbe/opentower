// OpenTower - radio phraseology: parse controller text and build readbacks.
// Standard ATC phraseology; all strings are original.

/**
 * Normalise a radio transmission for intent parsing.
 *
 * Uppercases, strips accents and punctuation, collapses whitespace and maps
 * Spanish phonetic spellings (`Alfa`, `Julieta`, `Equis`…) to their English
 * parser tokens so both languages share one grammar.
 *
 * @param {string} text - Raw controller or pilot text.
 * @returns {string} Normalised uppercase phrase.
 */
export function normalize(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\bALFA\b/g, 'ALPHA')
    .replace(/\bECO\b/g, 'ECHO')
    .replace(/\bJULIETA\b/g, 'JULIETT')
    .replace(/\bNOVIEMBRE\b/g, 'NOVEMBER')
    .replace(/\bEQUIS\b/g, 'XRAY')
    .replace(/\bI GRIEGA\b/g, 'YANKEE')
    .replace(/\bGRIEGA\b/g, 'YANKEE')
    .replace(/\bYANQUI\b/g, 'YANKEE')
    .replace(/\bYANKI\b/g, 'YANKEE')
    .replace(/\bYE\b/g, 'YANKEE')
    .replace(/\bJOTA\b/g, 'JULIETT')
    .replace(/\bUVE DOBLE\b/g, 'WHISKEY')
    .replace(/\bDOBLE UVE\b/g, 'WHISKEY')
    .replace(/\bDOBLE VE\b/g, 'WHISKEY')
    .replace(/\bDOBLE U\b/g, 'WHISKEY')
    .replace(/\bWHISKY\b/g, 'WHISKEY')
    .replace(/\bX RAY\b/g, 'XRAY')
    .replace(/\bNINER\b/g, 'NINE')
    .replace(/\s+/g, ' ')
    .trim();
}

const NATO = {
  A: 'ALPHA', B: 'BRAVO', C: 'CHARLIE', D: 'DELTA', E: 'ECHO', F: 'FOXTROT',
  G: 'GOLF', H: 'HOTEL', I: 'INDIA', J: 'JULIETT', K: 'KILO', L: 'LIMA',
  M: 'MIKE', N: 'NOVEMBER', O: 'OSCAR', P: 'PAPA', Q: 'QUEBEC', R: 'ROMEO',
  S: 'SIERRA', T: 'TANGO', U: 'UNIFORM', V: 'VICTOR', W: 'WHISKEY',
  X: 'XRAY', Y: 'YANKEE', Z: 'ZULU',
};
const DIGIT_WORDS = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
const DIGIT_WORDS_ES = ['CERO', 'UNO', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
const DIGIT_SAY_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const DIGIT_SAY_ES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];

// Spoken words for the ATIS designator (ICAO Doc 4444: the designator is read
// with the ICAO spelling alphabet, never as a bare letter).
const ATIS_SPELLING_EN = {
  A: 'Alpha', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot',
  G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima',
  M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo',
  S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey',
  X: 'Xray', Y: 'Yankee', Z: 'Zulu',
};
const ATIS_SPELLING_ES = {
  ...ATIS_SPELLING_EN, A: 'Alfa', E: 'Eco', J: 'Julieta',
};

const SMALL_EN = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
];
const TENS_EN = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const HUNDREDS_ES = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
const SMALL_ES = [
  'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
  'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte',
  'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve',
];
const TENS_ES = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];

function underHundredEn(n) {
  if (n < 20) return SMALL_EN[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return ones ? `${TENS_EN[tens]} ${SMALL_EN[ones]}` : TENS_EN[tens];
}

function underThousandEn(n) {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (!hundreds) return underHundredEn(rest);
  return rest ? `${SMALL_EN[hundreds]} hundred ${underHundredEn(rest)}` : `${SMALL_EN[hundreds]} hundred`;
}

function underHundredEs(n) {
  if (n <= 29) return SMALL_ES[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return ones ? `${TENS_ES[tens]} y ${SMALL_ES[ones]}` : TENS_ES[tens];
}

function underThousandEs(n) {
  if (n === 100) return 'cien';
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (!hundreds) return underHundredEs(rest);
  return rest ? `${HUNDREDS_ES[hundreds]} ${underHundredEs(rest)}` : HUNDREDS_ES[hundreds];
}

/**
 * Spoken form of an altitude in feet (ICAO Doc 4444, 12.2.2): whole thousands
 * in words ("two thousand five hundred"), group form ("one two thousand") from
 * 10 000 ft upwards. Spanish keeps the same construction ("dos mil quinientos").
 *
 * @param {number} value - Altitude in feet.
 * @param {'en'|'es'} [lang] - Radio language.
 * @returns {string} Words instead of digits.
 */
export function spokenAltitude(value, lang = 'en') {
  const n = Math.max(0, Math.round(Number(value) || 0));
  if (lang === 'es') {
    const thousands = Math.floor(n / 1000);
    const rest = n % 1000;
    const head = thousands >= 10
      ? `${[...String(thousands)].map((d) => DIGIT_SAY_ES[Number(d)]).join(' ')} mil`
      : (thousands === 1 ? 'mil' : (thousands ? `${SMALL_ES[thousands]} mil` : ''));
    if (!head) return underThousandEs(rest);
    return rest ? `${head} ${underThousandEs(rest)}` : head;
  }
  const thousands = Math.floor(n / 1000);
  const rest = n % 1000;
  const head = thousands >= 10
    ? `${[...String(thousands)].map((d) => DIGIT_SAY_EN[Number(d)]).join(' ')} thousand`
    : (thousands ? `${SMALL_EN[thousands]} thousand` : '');
  if (!head) return underThousandEn(rest);
  return rest ? `${head} ${underThousandEn(rest)}` : head;
}
const DIGIT_WORDS_OH = ['OH', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];

/**
 * Spoken forms for each letter: NATO word, Spanish letter name, bare letter,
 * then frequent speech-to-text mishearings. The first form is the canonical
 * one used by text-to-speech; the rest are only used for matching callsigns.
 */
const LETTER_FORMS = {
  A: ['ALPHA', 'A'],
  B: ['BRAVO', 'BE', 'B'],
  C: ['CHARLIE', 'CHARLY', 'CE', 'C'],
  D: ['DELTA', 'DE', 'D'],
  E: ['ECHO', 'E'],
  F: ['FOXTROT', 'FOX TROT', 'EFE', 'F'],
  G: ['GOLF', 'GE', 'G'],
  H: ['HOTEL', 'HACHE', 'H'],
  I: ['INDIA', 'I'],
  J: ['JULIETT', 'JULIETA', 'JOTA', 'J'],
  K: ['KILO', 'KA', 'K'],
  L: ['LIMA', 'ELE', 'L'],
  M: ['MIKE', 'MAIK', 'MAIC', 'EME', 'M'],
  N: ['NOVEMBER', 'NOVIEMBRE', 'ENE', 'N'],
  O: ['OSCAR', 'O'],
  P: ['PAPA', 'PE', 'P'],
  Q: ['QUEBEC', 'CU', 'Q'],
  R: ['ROMEO', 'ERRE', 'R'],
  S: ['SIERRA', 'ESE', 'S'],
  T: ['TANGO', 'TE', 'T'],
  U: ['UNIFORM', 'UNIFORME', 'U'],
  V: ['VICTOR', 'UVE', 'V'],
  W: ['WHISKEY', 'WHISKY', 'WISKI', 'WHISKI', 'UVE DOBLE', 'DOBLE UVE', 'DOBLE U', 'W'],
  X: ['XRAY', 'X RAY', 'EQUIS', 'X'],
  Y: ['YANKEE', 'YANQUI', 'YANKI', 'YE', 'I GRIEGA', 'Y'],
  Z: ['ZULU', 'ZETA', 'Z'],
};

const DIGIT_STYLES = [
  (run) => run,
  (run) => [...run].join(' '),
  (run) => [...run].map((d) => DIGIT_WORDS[Number(d)]).join(' '),
  (run) => [...run].map((d) => DIGIT_WORDS_ES[Number(d)]).join(' '),
  (run) => [...run].map((d) => DIGIT_WORDS_OH[Number(d)]).join(' '),
];

function* combinations(values, size) {
  if (!size) {
    yield [];
    return;
  }
  for (let i = 0; i <= values.length - size; i++) {
    for (const rest of combinations(values.slice(i + 1), size - 1)) yield [values[i], ...rest];
  }
}

function* tuples(size, length) {
  if (!length) {
    yield [];
    return;
  }
  for (let i = 0; i < size; i++) {
    for (const rest of tuples(size, length - 1)) yield [i, ...rest];
  }
}

/** Letter-form index vectors, uniform first, then one/two/three deviations. */
function* letterVectors(count, maxForms, cap = 1200) {
  const seen = new Set();
  let emitted = 0;
  const emit = (vec) => {
    const id = vec.join('.');
    if (seen.has(id)) return null;
    seen.add(id);
    emitted += 1;
    return emitted <= cap ? vec : null;
  };
  const push = (vec) => {
    const next = emit(vec);
    if (next) return next;
    return emitted > cap ? null : undefined;
  };
  for (let form = 0; form < maxForms; form++) {
    const next = push(Array(count).fill(form));
    if (next === null) return;
    if (next) yield next;
  }
  const positions = [...Array(count).keys()];
  for (let size = 1; size <= count; size++) {
    for (const subset of combinations(positions, size)) {
      for (const values of tuples(maxForms, size)) {
        const vec = Array(count).fill(0);
        subset.forEach((position, i) => { vec[position] = values[i]; });
        const next = push(vec);
        if (next === null) return;
        if (next) yield next;
      }
    }
  }
}

/** Generate spoken variants of a callsign, mixing NATO, Spanish and bare letters. */
function aliasKeysFor(raw) {
  const keys = new Set();
  const chars = [...raw];
  const letters = chars.filter((ch) => /[A-Z]/.test(ch));
  if (!letters.length) return [];
  const forms = letters.map((ch) => LETTER_FORMS[ch] || [ch]);
  const maxForms = Math.max(...forms.map((list) => list.length));
  let letterNo = 0;
  const positions = chars.map((ch) => (/[A-Z]/.test(ch) ? letterNo++ : -1));

  for (const vector of letterVectors(letters.length, maxForms)) {
    for (const digitStyle of DIGIT_STYLES) {
      const out = [];
      let i = 0;
      while (i < chars.length) {
        if (/[0-9]/.test(chars[i])) {
          let run = '';
          while (i < chars.length && /[0-9]/.test(chars[i])) run += chars[i++];
          out.push(digitStyle(run));
        } else {
          const options = forms[positions[i]];
          out.push(options[Math.min(vector[positions[i]], options.length - 1)]);
          i += 1;
        }
      }
      const key = normalize(out.join(' '));
      if (key) keys.add(key);
    }
  }
  return [...keys];
}

/** Spell a callsign in ICAO/NATO words, with optional digit handling. */
function spell(text, { digitsAsWords = true, firstLetterAsLetter = false, digitWords = DIGIT_WORDS } = {}) {
  const clean = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return [...clean].map((ch, i) => {
    if (ch >= '0' && ch <= '9') return digitsAsWords ? digitWords[Number(ch)] : ch;
    if (firstLetterAsLetter && i === 0) return ch;
    return NATO[ch] || ch;
  }).join(' ');
}

/** Spell letters and keep a run of digits together ("NOVEMBER 123 ALPHA BRAVO"). */
function spellMixed(text, { firstLetterAsLetter = false, digitWords = DIGIT_WORDS } = {}) {
  const clean = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const out = [];
  let digits = '';
  [...clean].forEach((ch, i) => {
    if (ch >= '0' && ch <= '9') {
      digits += ch;
      return;
    }
    if (digits) {
      out.push(digits);
      digits = '';
    }
    out.push(firstLetterAsLetter && i === 0 ? ch : (NATO[ch] || ch));
  });
  if (digits) out.push(digits);
  return out.join(' ');
}

/** Spell digits as words (or raw) but keep letters as single letters. */
function spellLoose(text, { digitsAsWords = true, digitWords = DIGIT_WORDS } = {}) {
  const clean = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return [...clean].map((ch) => {
    if (ch >= '0' && ch <= '9') return digitsAsWords ? digitWords[Number(ch)] : ch;
    return ch;
  }).join(' ');
}

/** Keep digit runs together and letters as single letters ("N 123 A B"). */
function spellLooseMixed(text) {
  const clean = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const out = [];
  let digits = '';
  [...clean].forEach((ch) => {
    if (ch >= '0' && ch <= '9') {
      digits += ch;
      return;
    }
    if (digits) {
      out.push(digits);
      digits = '';
    }
    out.push(ch);
  });
  if (digits) out.push(digits);
  return out.join(' ');
}

/**
 * Spoken form of a runway designator for text-to-speech.
 *
 * Every digit is spoken separately (ICAO Doc 4444, 12.2.2): `09` is
 * "zero nine" and `27` is "two seven", never "twenty-seven".
 *
 * @param {string} r - Runway designator, for example `27` or `09`.
 * @param {'en'|'es'} [lang] - Radio language.
 * @returns {string} Words instead of digits (`two seven`, `dos siete`).
 */
export function spokenRunway(r, lang = 'en') {
  const digits = String(r).replace(/[^0-9]/g, '');
  if (!digits) return String(r);
  const words = lang === 'es' ? DIGIT_SAY_ES : DIGIT_SAY_EN;
  return [...digits].map((d) => words[Number(d)]).join(' ');
}

/**
 * Spoken ATIS designator for the radio ("information Bravo", "información Bravo").
 *
 * @param {string} letter - ATIS designator letter, for example `B`.
 * @param {'en'|'es'} [lang] - Radio language.
 * @returns {string} ICAO spelling-alphabet word, or the original value.
 */
export function spokenAtis(letter, lang = 'en') {
  const key = String(letter || '').trim().toUpperCase();
  const table = lang === 'es' ? ATIS_SPELLING_ES : ATIS_SPELLING_EN;
  return table[key] || String(letter);
}

function esc(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keysFor(ac) {
  const keys = new Set();
  const raw = normalize(ac.callsign).replace(/\s+/g, '');
  if (raw) {
    keys.add(raw);
    if (raw.startsWith('N') && raw.length >= 3) keys.add(raw.slice(1));
    keys.add(spellLooseMixed(raw));
    for (const digitWords of [DIGIT_WORDS, DIGIT_WORDS_ES]) {
      keys.add(spell(raw, { digitWords }));
      keys.add(spellMixed(raw, { digitWords }));
      keys.add(spellLoose(raw, { digitWords }));
      keys.add(spell(raw, { digitsAsWords: false, digitWords }));
      keys.add(spellLoose(raw, { digitsAsWords: false, digitWords }));
      if (raw.startsWith('N')) {
        keys.add(spell(raw, { firstLetterAsLetter: true, digitWords }));
        keys.add(spellMixed(raw, { firstLetterAsLetter: true, digitWords }));
        keys.add(spell(raw, { digitsAsWords: false, firstLetterAsLetter: true, digitWords }));
        keys.add(spell(raw.slice(1), { digitWords }));
      }
    }
    if (raw.includes('0')) {
      const full = spell(raw);
      keys.add(full.replace(/\bZERO\b/g, 'OH'));
      if (raw.startsWith('N')) keys.add(spell(raw, { firstLetterAsLetter: true }).replace(/\bZERO\b/g, 'OH'));
      keys.add(spellLoose(raw).replace(/\bZERO\b/g, 'OH'));
    }
    for (const key of aliasKeysFor(raw)) keys.add(key);
  }
  const spoken = normalize(ac.spoken);
  if (spoken) {
    keys.add(spoken);
    keys.add(spoken.replace(/\s+/g, ''));
    for (const digitWords of [DIGIT_WORDS, DIGIT_WORDS_ES, DIGIT_WORDS_OH]) {
      const spelled = spoken.replace(/\d/g, (d) => ` ${digitWords[Number(d)]} `).replace(/\s+/g, ' ').trim();
      if (spelled !== spoken) keys.add(spelled);
    }
  }
  return [...keys].filter(Boolean);
}

const keyCache = new WeakMap();

function cachedKeysFor(ac) {
  let keys = keyCache.get(ac);
  if (!keys) {
    keys = keysFor(ac);
    keyCache.set(ac, keys);
  }
  return keys;
}

/** Longest exact token match wins; identical length matches are ambiguous. */
export function findAddressee(text, aircraft) {
  const t = normalize(text);
  let best = null;
  const ties = [];
  for (const ac of aircraft) {
    for (const key of cachedKeysFor(ac)) {
      const re = new RegExp(`(^| )${esc(key)}( |$)`);
      if (!re.test(t)) continue;
      if (!best || key.length > best.len) {
        best = { ac, len: key.length };
        ties.length = 0;
        ties.push(ac);
      } else if (key.length === best.len && best.ac !== ac) {
        ties.push(ac);
      }
    }
  }
  if (!best) return { aircraft: null, ambiguous: false };
  return { aircraft: best.ac, ambiguous: ties.length > 1 };
}

function runwayIn(t) {
  if (/(^| )(27|TWO SEVEN|DOS SIETE|VEINTISIETE)( |$)/.test(t)) return '27';
  if (/(^| )(09|9|NINE|ZERO NINE|OH NINE|NUEVE|CERO NUEVE)( |$)/.test(t)) return '09';
  return null;
}

/**
 * Parse a controller transmission into a deterministic intent.
 *
 * Accepts English and Spanish and returns the first matching intent (`taxi`,
 * `takeoff`, `crossRunway`, `clearedIls`, `sayAgain`…). It never executes free
 * text; the engine `command()` applies the returned intent.
 *
 * @param {string} text - Raw controller transmission.
 * @returns {{type: string, [key: string]: unknown}} Parsed intent.
 */
export function parseInstruction(text) {
  const t = normalize(text);
  if (!t) return { type: 'empty' };
  const runway = runwayIn(t);

  if (/(^| )(SAY AGAIN|REPEAT|REPITE|REPITA|OTRA VEZ|DIGA OTRA VEZ)( |$)/.test(t)) return { type: 'sayAgain' };
  if (/(^| )(GO AROUND|MISSED APPROACH|FRUSTRADA|FRUSTRADO|IDA AL AIRE|MOTOR Y AL AIRE|DESESTIMADA|DESESTIMADO)( |$)/.test(t)) return { type: 'goAround' };
  if (/(^| )(CANCEL (THE )?TAKEOFF( CLEARANCE)?|ABORT|STOP IMMEDIATELY|CANCELE (EL )?DESPEGUE|CANCELAR (EL )?DESPEGUE|ABORTE( EL)?( DESPEGUE)?|ABORTA( EL)?( DESPEGUE)?|DETENGA(SE)? INMEDIATAMENTE)( |$)/.test(t)) return { type: 'abort' };
  if (/(^| )(CONTINUE TAXI|CONTINUE|CONTINUE RODAJE|CONTINUE EL RODAJE|CONTINUE CON EL RODAJE|CONTINUA|PROSIGA|SIGA)( |$)/.test(t)) return { type: 'continueTaxi' };
  if (/(^| )(LINE UP AND WAIT|LINE UP|LUAW|RUEDE A POSICION( Y MANTENGA)?|ALINEE(SE)?( Y (MANTENGA|ESPER(E|EN)))?|ENTRE Y MANTENGA|ALINEARSE Y (ESPERAR|MANTENER)|ALINEA Y (ESPERA|MANTENGA))( |$)/.test(t)) return { type: 'lineUp', runway };
  if (/(^| )(CLEARED (FOR )?TAKEOFF|TAKEOFF|AUTORIZADO (PARA |A )?(EL )?(DESPEGAR|DESPEGUE)|DESPEGAR|DESPEGUE)( |$)/.test(t)) return { type: 'takeoff', runway };
  if (/(^| )(CLEARED TO LAND|CLEARED (FOR )?LAND|LAND|AUTORIZADO (PARA |A )?(EL )?(ATERRIZAR|ATERRIZAJE)|ATERRIZAR|ATERRIZAJE)( |$)/.test(t)) return { type: 'land', runway };
  if (/(^| )(CROSS (RUNWAY )?(12|ONE TWO|TWELVE)|CRUCE (LA )?(PISTA )?(12|UNO DOS|DOCE)|CRUZAR (LA )?(PISTA )?(12|UNO DOS|DOCE))( |$)/.test(t)) return { type: 'cross', runway: '12' };
  if (/(^| )(HOLD SHORT( OF)?|HOLD POSITION|ALTO ANTES( (DE LA )?PISTA)?|DETENGASE ANTES( (DE LA )?PISTA)?|ESPERE ANTES( (DE LA )?PISTA)?|MANTENGASE ANTES( (DE LA )?PISTA)?|MANTENGA FUERA( DE)?( LA)?( PISTA)?|MANTENGA CORTO( DE)?( LA)?( PISTA)?|MANTENGA POSICION|MANTENGA (DIRECCION )?DE (LA )?PISTA|ESPERE EN EL PUNTO DE ESPERA|ALTO EN EL PUNTO DE ESPERA)( |$)/.test(t)) return { type: 'holdShort', runway };
  if (/(^| )(TAXI|TAXIING|RUEDE|RUEDA|RODIA|RODAR|RODANDO)( |$)/.test(t)) {
    const viaBravo = /(^| )(VIA|POR)( LA)? (BRAVO|B)( |$)/.test(t);
    const toRamp = /(^| )(RAMP|GATE|PARKING|APRON|PLATAFORMA|RAMPA|PUERTA|HANGAR)( |$)/.test(t);
    return { type: 'taxi', to: toRamp ? 'ramp' : 'runway', viaBravo, runway };
  }
  if (/(^| )(CONTACT (GROUND|TOWER)|MONITOR|FREQUENCY|CONTACTE (CON )?((LA |EL )?(TIERRA|TORRE|CONTROL TERRESTRE|CONTROL DE TIERRA))|CONTACTO CON (LA |EL )?(TIERRA|TORRE|CONTROL TERRESTRE)|LLAME A (LA |EL )?(TIERRA|TORRE|CONTROL TERRESTRE)|CAMBIE A (LA |EL )?(TIERRA|TORRE|CONTROL TERRESTRE)|CAMBIO (A|CON) (LA |EL )?(TIERRA|TORRE|CONTROL TERRESTRE)|PASE A (LA |EL )?(TIERRA|TORRE|CONTROL TERRESTRE)|CONTACTAR (LA |EL )?(TIERRA|TORRE|CONTROL TERRESTRE))( |$)/.test(t)) return { type: 'contact' };
  if (/(^| )(STANDBY|HOLD ON|ESPERE|ESPERA|AGUARDE|MANTENGASE)( |$)/.test(t)) return { type: 'standby' };
  if (/(^| )(ROGER|AFFIRM|ACKNOWLEDGE|COPY|RECIBIDO|COPIO|ENTENDIDO|AFIRMATIVO|CORRECTO)( |$)/.test(t)) return { type: 'ack' };
  return { type: 'unknown' };
}

/**
 * Choose the most useful SpeechRecognition alternative for the active traffic.
 *
 * Candidates with a unique callsign and a recognisable instruction win, then
 * unique callsigns, then candidates with an instruction. Ties keep the order
 * returned by the browser.
 *
 * @param {string[]} candidates - Final transcripts from one recognition event.
 * @param {Array<{callsign: string, spoken?: string}>} aircraft - Active traffic.
 * @returns {string} Best transcript, or '' when none contains usable speech.
 */
export function pickBestTranscript(candidates, aircraft = []) {
  let best = '';
  let bestScore = -Infinity;
  for (const candidate of Array.isArray(candidates) ? candidates : []) {
    const text = typeof candidate === 'string' ? candidate.trim() : '';
    if (!text) continue;
    const { aircraft: ac, ambiguous } = findAddressee(text, aircraft);
    const type = parseInstruction(text).type;
    const hasIntent = type !== 'unknown' && type !== 'empty';
    const score = (ac && !ambiguous ? 3 : 0) + (hasIntent ? 1 : 0) - (ambiguous ? 2 : 0);
    if (score <= bestScore) continue;
    bestScore = score;
    best = text;
  }
  return best;
}

export const phrase = {
  // ICAO Doc 4444, 12.3.4.7: TAXI TO HOLDING POINT [number] RUNWAY (number) VIA (route)
  taxi: (ac, geo, lang = 'en') => {
    const r = spokenRunway(geo.runway, lang);
    if (lang === 'es') {
      return {
        atc: `${ac.callsign}, ruede a punto de espera pista ${r} vía alfa.`,
        pilot: `Ruedo a punto de espera pista ${r} vía alfa, ${ac.callsign}.`,
      };
    }
    return {
      atc: `${ac.callsign}, taxi to holding point runway ${r} via alpha.`,
      pilot: `Taxi to holding point runway ${r} via alpha, ${ac.callsign}.`,
    };
  },
  taxiRamp: (ac, gate, lang = 'en') => ({
    atc: lang === 'es'
      ? `${ac.callsign}, ruede a la plataforma ${gate.id}.`
      : `${ac.callsign}, taxi to the ${gate.id} ramp.`,
    pilot: lang === 'es'
      ? `Ruedo a la plataforma ${gate.id}, ${ac.callsign}.`
      : `Taxi to the ${gate.id} ramp, ${ac.callsign}.`,
  }),
  // ICAO Doc 4444, 12.3.4.8: HOLD SHORT OF RUNWAY (number) / readback HOLDING
  // SHORT OF RUNWAY (number). Spanish: MANTENGA FUERA DE PISTA (number) /
  // readback MANTENGO FUERA.
  holdShort: (ac, geo, lang = 'en') => {
    const r = spokenRunway(geo.runway, lang);
    return {
      atc: lang === 'es'
        ? `${ac.callsign}, mantenga fuera de pista ${r}.`
        : `${ac.callsign}, hold short of runway ${r}.`,
      pilot: lang === 'es'
        ? `Mantengo fuera de pista ${r}, ${ac.callsign}.`
        : `Holding short of runway ${r}, ${ac.callsign}.`,
    };
  },
  // ICAO Doc 4444, 12.3.4.10: LINE UP AND WAIT RUNWAY (number). Spanish (Doc
  // 4444 ES / MGTAM): RUEDE A POSICIÓN Y MANTENGA PISTA (number).
  lineUp: (ac, geo, lang = 'en') => {
    const r = spokenRunway(geo.runway, lang);
    return {
      atc: lang === 'es'
        ? `${ac.callsign}, ruede a posición y mantenga pista ${r}.`
        : `${ac.callsign}, line up and wait runway ${r}.`,
      pilot: lang === 'es'
        ? `Ruedo a posición y mantengo pista ${r}, ${ac.callsign}.`
        : `Line up and wait runway ${r}, ${ac.callsign}.`,
    };
  },
  // ICAO Doc 4444, 12.3.4.11: RUNWAY (number) CLEARED FOR TAKE-OFF. Spanish:
  // PISTA (number) AUTORIZADO A DESPEGAR.
  takeoff: (ac, geo, lang = 'en') => {
    const r = spokenRunway(geo.runway, lang);
    return {
      atc: lang === 'es'
        ? `${ac.callsign}, pista ${r}, autorizado a despegar.`
        : `${ac.callsign}, runway ${r}, cleared for takeoff.`,
      pilot: lang === 'es'
        ? `Autorizado a despegar pista ${r}, ${ac.callsign}.`
        : `Cleared for takeoff runway ${r}, ${ac.callsign}.`,
    };
  },
  // ICAO Doc 4444, 12.3.4.16: RUNWAY (number) CLEARED TO LAND. Spanish:
  // PISTA (number) AUTORIZADO PARA ATERRIZAR.
  land: (ac, geo, lang = 'en') => {
    const r = spokenRunway(geo.runway, lang);
    return {
      atc: lang === 'es'
        ? `${ac.callsign}, pista ${r}, autorizado para aterrizar.`
        : `${ac.callsign}, runway ${r}, cleared to land.`,
      pilot: lang === 'es'
        ? `Autorizado para aterrizar pista ${r}, ${ac.callsign}.`
        : `Cleared to land runway ${r}, ${ac.callsign}.`,
    };
  },
  // ICAO Doc 4444, 12.3.4.18: GO AROUND / readback GOING AROUND. Spanish
  // (Doc 4444 ES / MGTAM): IDA AL AIRE / IDA AL AIRE.
  goAround: (ac, lang = 'en') => ({
    atc: lang === 'es'
      ? `${ac.callsign}, ida al aire, repito, ida al aire.`
      : `${ac.callsign}, go around, I say again, go around.`,
    pilot: lang === 'es' ? `Ida al aire, ${ac.callsign}.` : `Going around, ${ac.callsign}.`,
  }),
  // ICAO Doc 4444, 12.3.1.4: CONTACT (unit) (frequency). Spanish (MGTAM):
  // CONTACTE CONTROL TERRESTRE (frecuencia).
  contactGround: (ac, lang = 'en') => ({
    atc: lang === 'es'
      ? `${ac.callsign}, contacte control terrestre 121.7.`
      : `${ac.callsign}, contact ground 121.7.`,
    pilot: lang === 'es' ? `Control terrestre 121.7, ${ac.callsign}.` : `Ground 121.7, ${ac.callsign}.`,
  }),
  continueTaxi: (ac, lang = 'en') => ({
    atc: lang === 'es' ? `${ac.callsign}, continúe el rodaje.` : `${ac.callsign}, continue taxi.`,
    pilot: lang === 'es' ? `Continúo el rodaje, ${ac.callsign}.` : `Continuing taxi, ${ac.callsign}.`,
  }),
  // ICAO Doc 4444, 12.3.4.11: an aircraft that has started its takeoff roll is
  // stopped with STOP IMMEDIATELY (readback STOPPING); Spanish: ABORTE DESPEGUE
  // (readback ABORTANDO).
  cancelTakeoff: (ac, lang = 'en') => ({
    atc: lang === 'es'
      ? `${ac.callsign}, aborte despegue, repito, aborte despegue.`
      : `${ac.callsign}, stop immediately, I say again stop immediately.`,
    pilot: lang === 'es' ? `Abortando, ${ac.callsign}.` : `Stopping, ${ac.callsign}.`,
  }),
  initialTaxi: (ac, gate, atis, lang = 'en') => {
    const info = spokenAtis(atis, lang);
    return lang === 'es'
      ? `Tierra, ${ac.callsign} en ${gate.id}, listo para rodar con información ${info}.`
      : `Ground, ${ac.callsign} at ${gate.id}, ready to taxi with information ${info}.`;
  },
  initialInbound: (ac, nm, direction, atis, lang = 'en') => {
    const info = spokenAtis(atis, lang);
    const distance = Math.max(1, Math.round(Number(nm) || 1));
    if (lang === 'es') {
      const side = direction === 'east' ? 'este' : 'oeste';
      return `Torre, ${ac.callsign}, ${distance} ${distance === 1 ? 'milla' : 'millas'} al ${side}, con información ${info}, aproximando para aterrizar.`;
    }
    return `Tower, ${ac.callsign}, ${distance} ${distance === 1 ? 'mile' : 'miles'} ${direction}, inbound for landing with information ${info}.`;
  },
  holdingShort: (ac, geo, lang = 'en') => {
    const r = spokenRunway(geo.runway, lang);
    return lang === 'es'
      ? `Torre, ${ac.callsign} en el punto de espera de la pista ${r}, listo para despegar.`
      : `Tower, ${ac.callsign} holding short runway ${r}, ready for departure.`;
  },
  landed: (ac, geo, gate, lang = 'en') => {
    const r = spokenRunway(geo.runway, lang);
    return lang === 'es'
      ? `Tierra, ${ac.callsign}, pista ${r} libre, ruedo a la plataforma ${gate.id}.`
      : `Ground, ${ac.callsign}, runway ${r} vacated, taxi to the ${gate.id} ramp.`;
  },
};
