import { test, expect } from '@playwright/test';

// The browser speech engine is faked so the pilot casting can be asserted:
// what prosody each transmission gets, and that the radio never carries two
// transmissions at once. Voice ranking itself is unit-tested in
// tests/voice-audio.test.mjs, because a fake voice object cannot be assigned to
// a real SpeechSynthesisUtterance.

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.__spoken = [];
    window.__audioContexts = 0;
    window.__turn = 0; // 0 = idle, 1 = a transmission is playing
    window.__overlaps = 0;

    const voices = [
      { name: 'Google US English', lang: 'en-US', localService: false, default: true },
      { name: 'English (America)+eSpeak', lang: 'en-US', localService: true, default: false },
      { name: 'Daniel', lang: 'en-GB', localService: true, default: false },
    ];

    const synth = {
      speaking: false,
      cancel() { this.speaking = false; window.__turn = 0; },
      addEventListener() {},
      removeEventListener() {},
      getVoices: () => voices,
      speak(utterance) {
        if (window.__turn === 1) window.__overlaps += 1;
        window.__turn = 1;
        this.speaking = true;
        window.__spoken.push({
          text: utterance.text,
          lang: utterance.lang,
          rate: utterance.rate,
          pitch: utterance.pitch,
        });
        setTimeout(() => {
          this.speaking = false;
          window.__turn = 0;
          utterance.onend?.({ type: 'end' });
        }, 40);
      },
    };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: () => synth });

    const RealAudioContext = window.AudioContext || window.webkitAudioContext;
    if (RealAudioContext) {
      window.AudioContext = class extends RealAudioContext {
        constructor(...args) {
          super(...args);
          window.__audioContexts += 1;
        }
      };
    }
  });
});

test('pilot calls are spoken with per-aircraft prosody', async ({ page }) => {
  await page.goto('/?debug');
  await page.locator('#live-wx').uncheck();
  await page.locator('#btn-start').click();
  await page.waitForFunction(() => window.__spoken.length > 0, null, { timeout: 25000 });

  const spoken = await page.evaluate(() => window.__spoken.slice(0, 3));
  expect(spoken[0].lang).toBe('en-US');

  for (const line of spoken) {
    expect(line.rate).toBeGreaterThan(0.85);
    expect(line.rate).toBeLessThan(1.19);
    expect(line.pitch).toBeGreaterThan(0.6);
    expect(line.pitch).toBeLessThan(1.36);
  }

  // Callsigns are spelled out for the synthesiser instead of read as words.
  expect(spoken[0].text).toMatch(/November|Zero|One|Two|Three|Four|Five|Six|Seven|Eight|Nine/);

  // One transmission at a time on the frequency.
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => window.__overlaps)).toBe(0);
});

test('radio ambience unlocks on the start gesture and honours the FX switch', async ({ page }) => {
  await page.goto('/?debug');
  await page.locator('#radio-fx').uncheck();
  await page.locator('#live-wx').uncheck();
  await page.locator('#btn-start').click();
  await page.waitForFunction(() => Boolean(window.__opentower?.engine));

  expect(await page.evaluate(() => window.__audioContexts)).toBeGreaterThan(0);

  // The switch belongs to the player's settings: it survives a shift.
  expect(await page.evaluate(() => document.getElementById('radio-fx').checked)).toBe(false);
  await page.evaluate(() => window.__opentower.finish());
  await page.locator('#btn-menu').click();
  expect(await page.evaluate(() => document.getElementById('radio-fx').checked)).toBe(false);

  // Muting the bed is separate from muting the pilots.
  await expect(page.locator('#btn-tts')).toHaveText('VOICE ON');
});
