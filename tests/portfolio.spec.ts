import { test, expect } from '@playwright/test';

const ready = async (page: import('@playwright/test').Page) => {
  await expect(page.locator('[data-model-state="ready"]')).toBeVisible();
};

test('the off-center avatar follows the pointer and returns to neutral', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await ready(page);
  const bounds = (await page.locator('.companion-scene canvas').boundingBox())!;
  const center = bounds.x + bounds.width / 2;
  expect(center - 100).toBeGreaterThan(720);
  const yaw = () => page.evaluate(() => ['leftEye', 'head', 'neck', 'chest'].map(name => (window as any).__marmot.humanoid.getNormalizedBoneNode(name).rotation.y as number));
  await page.mouse.move(center - 100, bounds.y + bounds.height / 2);
  await page.waitForTimeout(900);
  const left = await yaw();
  expect(left[1]).toBeLessThan(-0.06);
  expect(Math.abs(left[0])).toBeGreaterThan(Math.abs(left[1]));
  expect(Math.abs(left[1])).toBeGreaterThan(Math.abs(left[2]));
  await page.mouse.move(center + 100, bounds.y + bounds.height / 2);
  await page.waitForTimeout(900);
  expect((await yaw())[1]).toBeGreaterThan(0.06);
  await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointerleave')));
  await page.waitForTimeout(1500);
  for (const value of await yaw()) expect(Math.abs(value)).toBeLessThan(0.01);
  expect(errors).toEqual([]);
});

test('pages support direct entry, reload, history and a single persistent avatar', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  const uuid = await page.evaluate(() => (window as any).__marmot.scene.uuid);
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  for (const [name, path, text] of [['About me', 'about', 'Nara Institute'], ['Works', 'works', 'Nintendo'], ['Research & Projects', 'research', 'Federated Learning']]) {
    await nav.getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#/${path}$`));
    await expect(page.getByRole('heading', { name, exact: true, level: 1 })).toBeVisible();
    await expect(page.locator('main')).toContainText(text);
    expect(await page.evaluate(() => (window as any).__marmot.scene.uuid)).toBe(uuid);
    await expect(page.locator('canvas')).toHaveCount(1);
    await expect(page.locator('#marmot-chat')).toHaveCount(0);
  }
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Research & Projects', level: 1 })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Works', level: 1 })).toBeVisible();
});

test('research descriptions and links are available inline', async ({ page }) => {
  await page.goto('/#/research');
  const projects = page.locator('#projects');
  await expect(projects.locator('dialog, button')).toHaveCount(0);
  await expect(projects.locator('.project-description')).toHaveCount(7);
  await expect(projects).toContainText('IEEJ Transactions');
  await expect(projects.locator('.project-card').first().getByRole('link', { name: 'Details', exact: true })).toHaveAttribute('href', 'https://onlinelibrary.wiley.com/doi/10.1002/tee.70324');
  await page.getByLabel('Language / 言語').selectOption('ja');
  await expect(projects.getByRole('link', { name: '詳細', exact: true })).toHaveCount(3);
  await expect(projects.getByRole('link', { name: 'Github', exact: true })).toBeVisible();
  const misumaru = projects.locator('.project-card').filter({ hasText: 'MISUMARU' });
  await expect(misumaru.locator('.category')).toHaveText('ビジコン');
  await expect(misumaru).toContainText('ファイナリストに選出');
  await expect(misumaru.getByRole('link', { name: '発表動画', exact: true })).toBeVisible();
});

async function checkHeadingScroll(page: import('@playwright/test').Page) {
  const heading = page.locator('#page-heading');
  await page.locator('.section-block').waitFor();
  const before = (await heading.boundingBox())!;
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const distance = await page.evaluate(() => window.scrollY);
  expect(distance).toBeGreaterThan(0);
  expect((await heading.boundingBox())!.y).toBeCloseTo(before.y - distance, 0);
}

test('desktop headings scroll away while the small marmot stays in the header', async ({ page }) => {
  await page.goto('/#/works');
  await ready(page);
  for (const path of ['works', 'about', 'research']) {
    await page.locator(`.site-header a[href="#/${path}"]`).click();
    await page.locator(`.view-${path} .section-block`).waitFor();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    const header = (await page.locator('.site-header').boundingBox())!;
    const section = (await page.locator('.section-block').boundingBox())!;
    const avatar = (await page.locator('.companion-scene').boundingBox())!;
    expect(section.x).toBeCloseTo(header.x);
    expect(section.width).toBeCloseTo(header.width);
    expect(section.y).toBeGreaterThanOrEqual(avatar.y + avatar.height);
    expect(avatar.height).toBeLessThanOrEqual(64);
    expect(avatar.y + avatar.height).toBeLessThanOrEqual(header.height);
    await expect(page.locator('.chat-toggle, main nav')).toHaveCount(0);
    await checkHeadingScroll(page);
    await expect(page.locator('.site-header')).toBeInViewport({ ratio: 1 });
    expect((await page.locator('.companion-scene').boundingBox())!.y).toBeCloseTo(avatar.y);
  }
});

test('mobile has no reserved sidebar or horizontal overflow', async ({ page }) => {
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ['/', '/#/about', '/#/works', '/#/research']) {
      await page.goto(path);
      await ready(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await page.evaluate(() => getComputedStyle(document.body).paddingRight)).toBe('0px');
      if (path !== '/') await checkHeadingScroll(page);
      await expect(page.locator('.site-header')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.companion-scene canvas')).toBeInViewport();
      if (path === '/') {
        await expect(page.getByRole('button', { name: 'Chat with Marmot', exact: true })).toBeVisible();
      } else {
        await expect(page.locator('.footer-links')).toBeInViewport({ ratio: 1 });
        await expect(page.locator('.chat-toggle, #marmot-chat, main nav')).toHaveCount(0);
        const home = (await page.locator('.home-link').boundingBox())!;
        const avatar = (await page.locator('.companion-scene').boundingBox())!;
        expect(avatar).toEqual(home);
        await page.locator('.home-link').click();
        await expect(page.locator('.chat-toggle')).toBeVisible();
      }
    }
  }
});

test('language choice persists across pages and reloads', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Language / 言語').selectOption('ja');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await page.getByRole('navigation', { name: 'メインナビゲーション' }).getByRole('link', { name: '自己紹介', exact: true }).click();
  await expect(page.locator('main')).toContainText('奈良先端科学技術大学院大学');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await page.getByRole('navigation', { name: 'メインナビゲーション' }).getByRole('link', { name: '経歴', exact: true }).click();
  await expect(page.locator('main')).toContainText('任天堂');
  await page.getByLabel('Language / 言語').selectOption('en');
  await expect(page.getByRole('heading', { name: 'Works', level: 1 })).toBeVisible();
});

test('chat opens on demand, replies locally, and keeps history when closed', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await expect(page.locator('#marmot-chat')).toHaveCount(0);
  const toggle = page.getByRole('button', { name: 'Chat with Marmot', exact: true });
  await toggle.click();
  const input = page.getByLabel('Message for Marmot', { exact: true });
  await expect(input).toBeFocused();
  const send = page.getByRole('button', { name: 'Send message', exact: true });
  await input.fill('   ');
  await expect(send).toBeDisabled();
  const requests: string[] = [];
  page.on('request', request => { if (['fetch', 'xhr'].includes(request.resourceType())) requests.push(request.url()); });
  await input.fill('<b>こんにちは！</b>');
  await input.press('Enter');
  await expect(page.locator('.chat-message.marmot')).toHaveCount(2);
  await expect(page.locator('.chat-message.you')).toContainText('<b>こんにちは！</b>');
  await expect(page.locator('.chat-message.you b')).toHaveCount(0);
  expect(requests).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Works', exact: true }).click();
  await page.locator('.home-link').click();
  await toggle.click();
  await expect(page.getByRole('log')).toContainText('こんにちは');
});

test('carrot cursor works without motion and the avatar respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await ready(page);
  const cursor = await page.locator('html').evaluate(element => getComputedStyle(element).cursor);
  expect(cursor).toMatch(/carrot-cursor\.svg|data:image\/svg\+xml/);
  expect(cursor).toContain('6 28');
  await expect(page.locator('.motion-button')).toHaveCount(0);
  await page.mouse.move(1400, 30);
  await page.waitForTimeout(300);
  expect(Math.abs(await page.evaluate(() => (window as any).__marmot.humanoid.getNormalizedBoneNode('head').rotation.y))).toBeLessThan(0.01);
});

test('model errors do not prevent navigation and chat', async ({ page }) => {
  await page.route('**/models/Marmot.vrm', route => route.abort());
  await page.goto('/#/research');
  await expect(page.locator('[data-model-state="error"]')).toBeVisible();
  await expect(page.locator('.avatar-fallback img')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Research & Projects', level: 1 })).toBeVisible();
  await page.locator('.home-link').click();
  await page.getByRole('button', { name: 'Chat with Marmot' }).click();
  await expect(page.getByLabel('Message for Marmot', { exact: true })).toBeVisible();
});

test('home fits one screen with icon-only controls', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 844], [320, 568], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.locator('#hero-heading')).toBeVisible();
    for (const language of ['en', 'ja']) {
      if (language === 'ja') await page.getByLabel('Language / 言語').selectOption('ja');
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect(page.locator('.trail-pages, .hero-description, .hero-actions')).toHaveCount(0);
      await expect(page.locator('.hero-sticker, .wordmark')).toHaveCount(0);
      await expect(page.locator('.footer-links a svg')).toHaveCount(3);
      await expect(page.locator('.theme-switch')).toHaveText('');
      await page.mouse.wheel(0, 600);
      expect(await page.evaluate(() => scrollY)).toBe(0);
    }
    await page.getByLabel('Language / 言語').selectOption('en');
  }
});

test('research entries show separate citation lines and project links', async ({ page }) => {
  await page.goto('/#/research');
  const cards = page.locator('.project-card');
  await expect(cards).toHaveCount(7);
  await expect(page.locator('.project-card img, .project-art')).toHaveCount(0);
  await expect(page.locator('.category')).toHaveText(['Journal', 'Poster', 'Poster', 'Presentation & demo', 'Presentation & demo', 'Project', 'Business contest']);
  const rows = await cards.evaluateAll(items => items.map(item => item.getBoundingClientRect()));
  for (let i = 1; i < rows.length; i++) expect(rows[i].top).toBeGreaterThanOrEqual(rows[i - 1].bottom);
  await expect(cards.locator('h3 + .project-authors + .project-venue + .project-description')).toHaveCount(5);
  await expect(page.getByText('NVIDIA Student Ambassador Workshop', { exact: true })).toHaveCount(2);
  await expect(page.getByText('Graduate Research')).toHaveCount(0);
  for (const [text, url] of [
    ['RISING 2026', 'https://ken.ieice.org/ken/paper/2026120222BD/'],
    ['P1-09', 'https://www.ieice.org/cs/icetc/doc/ICETC2026_program.pdf#page=4'],
    ['Kimunect', 'https://github.com/sou0922/kimunect-demo'],
    ['MISUMARU', 'https://youtu.be/xSOrmM3CMG8?t=4381'],
  ]) {
    await expect(cards.filter({ hasText: text }).getByRole('link')).toHaveAttribute('href', url);
  }
});

test('experience categories and internship article match their entries', async ({ page }) => {
  await page.goto('/#/works');
  await expect(page.locator('main')).not.toContainText('Learning by');
  const experience = page.locator('.experience-row');
  await expect(experience).toHaveCount(11);
  await expect(experience.filter({ hasText: 'NVIDIA AI Technology Center' }).locator('.category')).toHaveText('Ambassador');
  await expect(experience.filter({ hasText: 'Part-time' }).locator('h3')).toHaveText(['Nintendo', 'Humallage']);
  await expect(experience.filter({ hasText: 'Volunteer' }).locator('h3')).toHaveText(['SIGGRAPH Asia 2025', 'Expo 2025 Osaka, Kansai, Japan', 'SIGGRAPH Asia 2024']);
  await expect(experience.filter({ hasText: 'SIGGRAPH Asia' }).locator('.date')).toHaveText(['2025.12', '2024.12']);
  await expect(experience.locator('[data-category="Internship"]')).toHaveCount(5);
  await expect(experience.filter({ hasText: 'Sansan' }).getByRole('link', { name: 'Internship article' }))
    .toHaveAttribute('href', 'https://buildersbox.corp-sansan.com/entry/2026/10/23/150000');
  const pksha = experience.filter({ hasText: 'PKSHA Technology' });
  await expect(pksha).toContainText('AI Research & Solution');
  await expect(pksha.getByRole('link')).toHaveCount(0);
  await page.goto('/#/about');
  await expect(page.locator('.more-about')).toHaveCount(0);
});

test('interactive targets use a hand cursor and visible hover feedback', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Works', exact: true });
  await link.hover();
  const style = await link.evaluate(element => ({ cursor: getComputedStyle(element).cursor, outline: getComputedStyle(element).outlineStyle }));
  expect(style.cursor).toBe('pointer');
  expect(style.outline).toBe('solid');
});

test('three languages and day/night preference persist', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero-role')).toHaveText('NAIST · First-year master’s student');
  await expect(page.locator('.meadow')).toHaveCount(0);
  await expect(page.locator('.motion-button')).toHaveCount(0);
  await page.getByLabel('Language / 言語').selectOption('ja');
  await expect(page.locator('.hero-role')).toContainText('修士1年（M1）');
  await page.getByRole('button', { name: '夜モードに切り替え' }).click();
  await page.getByLabel('Language / 言語').selectOption('marmot');
  await expect(page.locator('html')).toHaveAttribute('data-language', 'marmot');
  await expect(page.locator('.hero-role')).toHaveText('奈良先端のM1だもきゅ');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');
  await expect(page.getByLabel('Language / 言語')).toHaveValue('marmot');
  await page.getByRole('button', { name: 'ひるにするもきゅ' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'day');
});

test('chat never overlaps the avatar on desktop and mobile', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [1024, 768], [390, 844], [320, 568], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await ready(page);
    const before = await page.locator('.companion-scene').boundingBox();
    await page.getByRole('button', { name: 'Chat with Marmot', exact: true }).click();
    expect(await page.locator('.companion-scene').boundingBox()).toEqual(before);
    const chat = (await page.locator('.marmot-chat').boundingBox())!;
    const avatar = (await page.locator('.companion-scene').boundingBox())!;
    expect(chat.x + chat.width <= avatar.x || avatar.x + avatar.width <= chat.x || chat.y + chat.height <= avatar.y || avatar.y + avatar.height <= chat.y).toBe(true);
    expect(avatar.y).toBeGreaterThanOrEqual(0);
    expect(chat.y).toBeGreaterThanOrEqual(0);
    expect(chat.y + chat.height).toBeLessThanOrEqual(height);
    await expect(page.getByLabel('Message for Marmot', { exact: true })).toBeVisible();
  }
});

test('forepaw motion stays subtle and reduced motion stays still', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await expect.poll(() => page.evaluate(() => (window as any).__marmot.scene.userData.behavior?.strength), { timeout: 12000 }).toBeGreaterThan(0.8);
  const arms = () => page.evaluate(() => ['leftLowerArm', 'rightLowerArm'].map(name => (window as any).__marmot.humanoid.getNormalizedBoneNode(name).rotation.z));
  const day = await arms();
  expect(Math.max(...day.map(Math.abs))).toBeGreaterThan(0.02);
  expect(Math.max(...day.map(Math.abs))).toBeLessThan(0.2);
  await page.getByRole('button', { name: 'Switch to night mode' }).click();
  await expect.poll(() => page.evaluate(() => (window as any).__marmot.scene.userData.behavior?.mode)).toBe('night');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await ready(page);
  expect(await arms()).toEqual([0, 0]);
});

 test('footer groups remain inside the viewport without overlapping', async ({ page }) => {
  for (const [width, height] of [[1440,900], [390,844], [320,568], [844,390]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const boxes = await page.locator('.site-footer > *').evaluateAll(nodes => nodes.map(node => { const r = node.getBoundingClientRect(); return { x:r.x,y:r.y,right:r.right,bottom:r.bottom }; }));
    for (const box of boxes) { expect(box.x).toBeGreaterThanOrEqual(0); expect(box.right).toBeLessThanOrEqual(width); expect(box.bottom).toBeLessThanOrEqual(height); }
    for (let i=0; i<boxes.length; i++) for (let j=i+1; j<boxes.length; j++) {
      const a=boxes[i], b=boxes[j];
      expect(a.right<=b.x || b.right<=a.x || a.bottom<=b.y || b.bottom<=a.y).toBe(true);
    }
  }
});

 test('the held sign updates with replies and survives reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await ready(page);
  const scene = page.locator('.canvas-container');
  await page.locator('.chat-toggle').click();
  await expect(scene).toHaveAttribute('data-sign-text', 'もきゅ！ きゅるる〜');
  // Each wrist should be outside its edge, with the fingertips curling across the front.
  await expect.poll(() => page.evaluate(() => {
    const model = (window as any).__marmot;
    const board = model.scene.parent?.getObjectByName('MarmotSign');
    if (!board?.visible) return false;
    const halfWidth = board.children[0].geometry.parameters.width / 2;
    return ['left', 'right'].every(side => {
      const relative = (bone: string) => board.worldToLocal(model.humanoid.getRawBoneNode(side + bone).getWorldPosition(board.position.clone()));
      const wrist = relative('Hand');
      const tip = relative('MiddleDistal');
      return Math.abs(wrist.x) > halfWidth && Math.abs(tip.x) < halfWidth &&
        Math.abs(tip.y) < 0.04 && tip.z > 0.008;
    });
  })).toBe(true);
  await page.getByLabel('Message for Marmot', { exact: true }).fill('こんにちは');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(scene).toHaveAttribute('data-sign-text', 'もきゅ……');
  await expect.poll(() => scene.getAttribute('data-sign-text')).not.toBe('もきゅ……');
  await expect(scene).not.toHaveAttribute('data-sign-text', 'もきゅ！ きゅるる〜');
  await page.keyboard.press('Escape');
  await expect(scene).not.toHaveAttribute('data-sign-text');
});

test.describe('touch tracking', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('the marmot looks toward taps on either side, then relaxes', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    const yaw = () => page.evaluate(() => (window as any).__marmot.humanoid.getNormalizedBoneNode('head').rotation.y);
    await page.touchscreen.tap(28, 390);
    await expect.poll(yaw).toBeLessThan(-0.08);
    await page.touchscreen.tap(362, 390);
    await expect.poll(yaw).toBeGreaterThan(0.08);
    await expect.poll(async () => Math.abs(await yaw())).toBeLessThan(0.01);
  });
});
