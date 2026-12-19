import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Use the bundled recipes, independent of the live library and its credentials.
  await page.route('**/api/recipes', r => r.fulfill({ json: { recipes: [], titleOverrides: {} } }));
});

async function open(page: Page, path = '/') {
  await page.goto(path);
  await expect(page.locator('.spread')).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
}

async function touch(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  return (type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', x = 0) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 340 }] : [] });
}

test('the sheet follows a held swipe and returns to the same scroll position on cancellation', async ({ page }) => {
  await open(page, '/book/gyoza-soup');
  const finger = await touch(page);
  const scroll = page.locator('.page-scroll').first();
  const top = await scroll.evaluate(el => { el.scrollTop = 100; return el.scrollTop; });
  expect(top).toBeGreaterThan(0);
  await finger('touchStart', 680);
  await finger('touchMove', 590);
  const sheet = page.locator('.spread:first-child .leaf-right');
  const angle = () => sheet.evaluate(el => Math.acos(new DOMMatrix(getComputedStyle(el).transform).m11));
  await expect.poll(angle).toBeGreaterThan(.1);
  const first = await angle();
  await finger('touchMove', 420);
  await expect.poll(angle).toBeGreaterThan(first + .1);
  await finger('touchCancel');
  await expect(page.locator('.spread')).toHaveCount(1);
  await expect(page).toHaveURL(/gyoza-soup$/);
  expect(await scroll.evaluate(el => el.scrollTop)).toBe(top);
});

test('a short pull snaps back and a full swipe turns the spread', async ({ page }) => {
  await open(page);
  const finger = await touch(page);
  await finger('touchStart', 680);
  await finger('touchMove', 658);
  await expect(page.locator('.spread')).toHaveCount(2);
  await finger('touchEnd');
  await expect(page.locator('.spread')).toHaveCount(1);
  await expect(page).toHaveURL('/');
  await finger('touchStart', 680);
  await finger('touchMove', 400);
  await finger('touchEnd');
  await expect(page).toHaveURL('/book/soba-noodle-salad');
  await expect(page.locator('.spread')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('Soba');
});

test('rapid page changes and mid-turn reversal settle on the requested recipe', async ({ page }) => {
  await open(page);
  for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowRight', 'ArrowRight', 'ArrowRight']) {
    await page.keyboard.press(key);
  }
  await expect(page).toHaveURL('/book/miso-soup');
  await expect(page.locator('.spread')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('Miso');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.spread')).toHaveCount(2);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.spread')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('Miso');
});

test('folding mid-turn keeps the selected recipe and a single page', async ({ page }) => {
  await open(page);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.spread')).toHaveCount(2);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.paper')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('Soba');
  await page.getByRole('button', { name: 'Method', exact: true }).tap();
  await expect(page.locator('.paper-left')).toHaveCount(0);
  await expect(page.locator('.paper-right')).toHaveCount(1);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('h1')).toContainText('Pad Thai');
  await page.setViewportSize({ width: 820, height: 905 });
  await expect(page.locator('.paper')).toHaveCount(2);
  await expect(page).toHaveURL('/book/vegetable-pad-thai');
});

test('reduced motion skips the turn in both layouts', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  for (const width of [820, 390]) {
    await page.setViewportSize({ width, height: 860 });
    await expect(page.locator('.paper')).toHaveCount(width === 820 ? 2 : 1);
    await page.keyboard.press('ArrowRight');
    expect(await page.locator('.spread').count()).toBe(1);
    expect(await page.locator('.leaves').evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  }
  await expect(page.locator('.paper-right')).toHaveCount(1);
});

async function listenToTurns(page: Page) {
  await page.addInitScript(() => {
    // Identify the recordings by their decoded lengths, independent of
    // playback speed. Leave the browser's audio graph and playback intact.
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer) {
        const ms = Math.round(this.buffer.duration * 1000);
        const direction = ms === 431 ? 'F' : ms === 494 ? 'B' : '';
        const root = document.documentElement;
        root.dataset.pageTurns = (root.dataset.pageTurns ?? '') + direction;
      }
      return start.apply(this, args);
    };
  });
  return () => page.evaluate(() => document.documentElement.dataset.pageTurns ?? '');
}

test('only committed page turns play audio and the Sound switch survives reload', async ({ page }) => {
  const turns = await listenToTurns(page);
  const setSound = async (enabled: boolean) => {
    await page.getByRole('button', { name: 'Open menu' }).click();
    const toggle = page.getByRole('button', { name: 'Sound', exact: true });
    await expect(toggle).toHaveAttribute('aria-pressed', String(!enabled));
    await toggle.click();
    await page.getByRole('button', { name: 'Close menu' }).click();
  };
  await open(page);
  const finger = await touch(page);
  await finger('touchStart', 680);
  await finger('touchMove', 510);
  await expect(page.locator('.spread')).toHaveCount(2);
  await finger('touchCancel');
  await expect(page.locator('.spread')).toHaveCount(1);
  expect(await turns()).toBe('');
  await finger('touchStart', 680);
  await finger('touchMove', 390);
  await finger('touchEnd');
  await expect.poll(turns).toBe('F');
  await expect(page.locator('.spread')).toHaveCount(1);
  await finger('touchStart', 170);
  await finger('touchMove', 440);
  await finger('touchEnd');
  await expect.poll(turns).toBe('FB');
  await expect(page.locator('.spread')).toHaveCount(1);
  await page.getByRole('button', { name: 'Next recipe' }).click();
  await expect.poll(turns).toBe('FBF');
  await expect(page.locator('.spread')).toHaveCount(1);
  await setSound(false);
  await page.reload();
  await expect(page.locator('.spread')).toHaveCount(1);
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL('/');
  await expect(page.locator('.spread')).toHaveCount(1);
  expect(await turns()).toBe('');
  await setSound(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Method', exact: true }).tap();
  await expect.poll(turns).toBe('F');
  await page.getByRole('button', { name: 'Ingredients', exact: true }).tap();
  await expect.poll(turns).toBe('FB');
});

test('audio follows physical direction on reversal, wraparound and reduced motion', async ({ page }) => {
  const turns = await listenToTurns(page);
  await open(page);
  await page.keyboard.press('ArrowRight');
  await expect.poll(turns).toBe('F');
  await page.keyboard.press('ArrowLeft');
  await expect.poll(turns).toBe('FB');
  await expect(page.locator('.spread')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Previous recipe' }).click();
  await expect.poll(turns).toBe('FBB');
  await page.keyboard.press('ArrowRight');
  await expect.poll(turns).toBe('FBBF');
  await expect(page).toHaveURL('/');
});
