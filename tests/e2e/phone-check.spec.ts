import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

type SpeechResult = { transcript?: string; error?: string };

async function mockSpeech(page: Page, result: SpeechResult) {
  await page.addInitScript((outcome) => {
    class Fake {
      onresult?: (event: unknown) => void;
      onerror?: (event: unknown) => void;
      onend?: () => void;
      abort() {}
      start() {
        setTimeout(() => {
          if (outcome.error) this.onerror?.({ error: outcome.error });
          else if (outcome.transcript) this.onresult?.({ results: [[{ transcript: outcome.transcript }]] });
          this.onend?.();
        });
      }
    }
    Object.assign(window, { SpeechRecognition: Fake, webkitSpeechRecognition: Fake });
  }, result);
}

let problems: string[];
test.beforeEach(({ page }) => {
  problems = [];
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('pageerror', (error) => problems.push(error.message));
});

test('Uber and WhatsApp stay closed until the destination is confirmed', async ({ page }) => {
  await page.goto('/');
  const links = page.locator('#link-a, #link-a2, #link-b, #link-whatsapp');
  await expect(links).toHaveCount(4);
  const hrefs = () => links.evaluateAll((all) => all.map((link) => link.getAttribute('href')));
  expect(await hrefs()).toEqual([null, null, null, null]);
  await expect(page.locator('#handoff')).toBeHidden();

  await page.getByRole('button', { name: 'Haan' }).click();
  await expect(page.getByRole('link', { name: 'Open link A in Uber' })).toHaveAttribute('href', /^https:\/\/m\.uber\.com\/looking\?client_id=test-client-id&drop/);
  await expect(page.getByRole('link', { name: 'Open link A2 in Uber' })).toHaveAttribute('href', /pickup=my_location/);
  await expect(page.getByRole('link', { name: 'Open link B in Uber' })).toHaveAttribute('href', /^uber:\/\/\?action=setPickup/);
  await expect(page.getByText('No ride is booked by this page.')).toBeVisible();
  await expect(page.getByText('not affiliated with')).toBeVisible();

  await page.getByRole('button', { name: 'Nahi' }).click();
  await expect(page.locator('#handoff')).toBeHidden();
  expect(await hrefs()).toEqual([null, null, null, null]);
  expect(problems).toEqual([]);
});

test('a wrong family number closes WhatsApp, and the number is never saved', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Haan' }).click();
  const link = page.locator('#link-whatsapp');
  await expect(link).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/);
  const input = page.getByLabel('Family mobile number');
  await input.fill('12345');
  await expect(page.getByText('Enter a 10-digit Indian mobile number')).toBeVisible();
  await expect(link).not.toHaveAttribute('href');
  await input.fill('98765 43210');
  await expect(link).toHaveAttribute('href', /^https:\/\/wa\.me\/919876543210\?text=/);
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }))).not.toContain('98765');
});

for (const [name, result, message] of [
  ['shows what was heard', { transcript: 'इंडिया गेट' }, 'Heard: इंडिया गेट'],
  ['explains a blocked microphone', { error: 'not-allowed' }, 'The microphone is blocked.'],
  ['explains silence', {}, 'Nothing was heard.'],
  ['explains no internet', { error: 'network' }, 'Listening needs the internet.'],
] as [string, SpeechResult, string][]) {
  test(`speech ${name}`, async ({ page }) => {
    await mockSpeech(page, result);
    await page.goto('/');
    await page.getByRole('button', { name: 'Speak phrase 1', exact: true }).click();
    await expect(page.getByText(message)).toBeVisible();
  });
}

test('a browser without speech says so', async ({ page }) => {
  await page.addInitScript(() => Object.assign(window, { SpeechRecognition: undefined, webkitSpeechRecognition: undefined }));
  await page.goto('/');
  await expect(page.getByText('This browser cannot listen.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Speak phrase 1', exact: true })).toBeDisabled();
});

test('location shows accuracy only', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 28.123456, longitude: 77.123456, accuracy: 25 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Find my location' }).click();
  await expect(page.getByText('accurate to about 25 metres')).toBeVisible();
  await expect(page.locator('body')).not.toContainText('28.12');
});

test('refused location is explained', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (_ok, fail) =>
      fail?.({ code: 1, PERMISSION_DENIED: 1 } as GeolocationPositionError);
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Find my location' }).click();
  await expect(page.getByText('Location is blocked.')).toBeVisible();
});

test('answers survive a reload, reach the report and can be deleted', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Phone model').fill('Test phone');
  await page.getByRole('button', { name: 'Haan' }).click();
  await page.locator('[name="a.opens"]').selectOption('Uber app');
  await page.reload();
  await page.getByRole('button', { name: 'Copy my results' }).click();
  await expect(page.getByLabel('Your results')).toHaveValue(/Phone: Test phone[\s\S]*Link A\n1\. What opened\? Uber app/);
  page.on('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete my answers' }).click();
  await expect(page.getByLabel('Phone model')).toHaveValue('');
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('no accessibility violations, small targets or overflow', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Haan' }).click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  const small = await page
    .locator('button:visible, a:visible, select:visible, input:visible')
    .evaluateAll((all) => all.filter((el) => el.getBoundingClientRect().height < 64).map((el) => el.outerHTML));
  expect(small).toEqual([]);
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, `overflow at ${width}px`).toBeLessThanOrEqual(0);
  }
});

test('security headers and the 404 page are served', async ({ page, request }) => {
  const headers = (await request.get('/')).headers();
  expect(headers['content-security-policy']).toContain("default-src 'self'");
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['permissions-policy']).toContain('microphone=(self), geolocation=(self)');
  expect(headers['strict-transport-security']).toBeTruthy();
  expect(headers['x-content-type-options']).toBe('nosniff');
  const response = await page.goto('/missing');
  expect(response?.status()).toBe(404);
  await page.getByRole('link', { name: 'Go to the home page' }).click();
  await expect(page).toHaveTitle('Phone check | Bol Saathi');
});
