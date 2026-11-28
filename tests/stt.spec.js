import { test, expect } from '@playwright/test';

test.use({ locale: 'es-MX' });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.__speechInstances = [];
    class FakeSpeechRecognition {
      constructor() {
        this.lang = '';
        this.maxAlternatives = 1;
        this.interimResults = false;
        this.continuous = false;
        window.__speechInstances.push(this);
      }
      start() { this.onstart?.(); }
      stop() { this.onend?.(); }
      emit(transcripts) {
        const chunk = transcripts.map((transcript) => ({ transcript }));
        chunk.isFinal = true;
        this.onresult?.({ resultIndex: 0, results: [chunk] });
      }
    }
    window.SpeechRecognition = FakeSpeechRecognition;
  });
});

test('Spanish phonetic callsign recognized from an STT alternative', async ({ page }) => {
  await page.goto('/?debug');
  await page.locator('#live-wx').uncheck();
  await page.locator('#btn-start').click();
  await page.waitForFunction(() => Boolean(window.__opentower?.engine));

  const speech = await page.evaluate(() => ({
    lang: window.__speechInstances[0]?.lang,
    maxAlternatives: window.__speechInstances[0]?.maxAlternatives,
  }));
  expect(speech).toEqual({ lang: 'es-MX', maxAlternatives: 5 });

  await page.evaluate(() => {
    const e = window.__opentower.engine;
    e.aircraft = [];
    e.spawnTimer = 9999;
    e.spawn('departure', { callsign: 'N123AB', type: 'B738', gate: 'F1' });
    e.tick(0.2);
  });

  await page.locator('#btn-mic').click();
  await page.evaluate(() => {
    window.__speechInstances[0].emit([
      'N uno dos tres',
      'N uno dos tres alfa bravo ruede a la pista',
    ]);
  });

  await expect(page.locator('#voice-toast')).toContainText('transcripción más clara');
  await expect(page.locator('#radio')).toContainText('MIC: N uno dos tres alfa bravo ruede a la pista');
  await expect.poll(() => page.evaluate(
    () => window.__opentower.engine.aircraft.find((a) => a.callsign === 'N123AB')?.phase,
  )).toMatch(/taxi/);
});

test('Spanish STT fallback: intent wins when no callsign in alternatives', async ({ page }) => {
  await page.goto('/?debug');
  await page.locator('#live-wx').uncheck();
  await page.locator('#btn-start').click();
  await page.waitForFunction(() => Boolean(window.__opentower?.engine));

  await page.evaluate(() => {
    const e = window.__opentower.engine;
    e.aircraft = [];
    e.spawnTimer = 9999;
    e.spawn('departure', { callsign: 'N123AB', type: 'B738', gate: 'F1' });
    e.tick(0.2);
  });

  await page.locator('#btn-mic').click();
  await page.evaluate(() => {
    window.__speechInstances[0].emit([
      'ruede a la pista',
      'autorizado para despegar',
    ]);
  });

  await expect(page.locator('#voice-toast')).toContainText('transcripción más clara');
  await expect(page.locator('#radio')).toContainText('MIC: autorizado para despegar');
});
