import { expect, test } from '@playwright/test';

test('landing page fills the viewport with pressure titles and remains responsive', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: "Rheim's" })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Portfolio' })).toBeVisible();
  await expect(page.locator('.hero-pressure--rheim .text-pressure-title')).toHaveText("Rheim's");
  await expect(page.locator('.hero-pressure--portfolio')).toHaveText('Portfolio');
  await expect(page.locator('.hero-pressure--portfolio')).toHaveCSS('font-family', /Alex Brush/);
  await expect(page.locator('.hero-pressure--portfolio .text-pressure-title')).toHaveCount(0);
  await expect(page.locator('.hero-pressure--rheim .text-pressure-title')).toHaveCSS('font-family', /Roboto Flex/);
  await expect(page.locator('.hero-pressure .text-pressure-title').first()).toHaveCSS('text-transform', 'uppercase');
  await expect(page.locator('.hero-copy__subtitle')).toHaveText('illustrator');
  await expect(page.locator('.hero-copy__subtitle')).toHaveCSS('font-family', /Alex Brush/);
  await expect(page.locator('#home')).toHaveCSS('background-color', 'rgb(33, 23, 37)');
  await expect(page.locator('#home .snow-live')).toHaveCount(1);
  await expect(page.locator('#about .snow-live')).toHaveCount(1);
  await expect(page.locator('#home .snow-live [data-live="true"]')).toBeAttached();
  await expect(page.locator('.hero-frame, .hero-frame__lace, .hero-frame__bow, .hero-frame__charm, .hero-frame__sticker')).toHaveCount(0);
  await expect(page.locator('.hero-copy__title')).toHaveAttribute('aria-label', "Rheim's Portfolio by Rhazzel Dueñas");
  await expect(page.locator('.scroll-cue')).toHaveAttribute('href', '#about');
  await expect(page.locator('.scroll-cue')).toBeVisible();
  await expect(page.locator('.scroll-cue')).toContainText('SCROLL TO DISCOVER');
  const desktopCenterOffset = await page.locator('.hero-copy__center').evaluate((center) => {
    const bounds = center.getBoundingClientRect();
    return Math.abs(bounds.top + bounds.height / 2 - window.innerHeight / 2);
  });
  expect(desktopCenterOffset).toBeLessThan(900 * 0.1);
  const desktopTitle = await page.locator('.hero-copy__title').evaluate((title) => {
    const rheim = title.querySelector('.hero-pressure--rheim')!.getBoundingClientRect();
    const portfolio = title.querySelector('.hero-pressure--portfolio')!.getBoundingClientRect();
    return {
      titleWidth: portfolio.width,
      combinedHeight: portfolio.bottom - rheim.top
    };
  });
  expect(desktopTitle.titleWidth).toBeGreaterThanOrEqual(1440 * 0.85);
  expect(desktopTitle.combinedHeight).toBeGreaterThanOrEqual(900 * 0.45);
  await expect(page.locator('.site-nav')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Open menu' })).toHaveCount(0);
  await expect(page.locator('#colorized .gallery-hint')).toHaveAttribute('aria-label', /Scroll or drag/);
  await expect(page.locator('#bw .gallery-hint')).toHaveAttribute('aria-label', /Swipe or drag/);
  await expect(page.locator('#selfdev .gallery-hint')).toHaveAttribute('aria-label', /Swipe left or right/);
  await expect(page.locator('.gallery-hint')).toHaveCount(3);
  await expect(page.locator('.gallery-hint__action svg')).toHaveCount(6);
  const hintRadius = await page.locator('.gallery-hint').evaluateAll((hints) =>
    hints.map((hint) => getComputedStyle(hint).borderRadius)
  );
  expect(hintRadius.every((radius) => radius !== '999px')).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileCenterOffset = await page.locator('.hero-copy__center').evaluate((center) => {
    const bounds = center.getBoundingClientRect();
    return Math.abs(bounds.top + bounds.height / 2 - window.innerHeight / 2);
  });
  expect(mobileCenterOffset).toBeLessThan(844 * 0.1);
  const hintBounds = await page.locator('.gallery-hint').evaluateAll((hints) =>
    hints.map((hint) => {
      const bounds = hint.getBoundingClientRect();
      return { left: bounds.left, right: bounds.right, width: bounds.width };
    })
  );
  expect(hintBounds).toHaveLength(3);
  hintBounds.forEach((bounds) => {
    expect(bounds.left).toBeGreaterThanOrEqual(0);
    expect(bounds.right).toBeLessThanOrEqual(390);
    expect(bounds.width).toBeGreaterThan(240);
  });
  await expect(page.locator('.gallery-hint__action')).toHaveCount(6);
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');
  const heroTitle = await page.locator('.hero-copy__title').evaluate((title) => {
    const rheim = title.querySelector('.hero-pressure--rheim')!.getBoundingClientRect();
    const portfolio = title.querySelector('.hero-pressure--portfolio')!.getBoundingClientRect();
    return {
      rheimTop: rheim.top,
      portfolioTop: portfolio.top,
      portfolioLeft: portfolio.left,
      portfolioRight: portfolio.right,
      titleWidth: portfolio.width,
      combinedHeight: portfolio.bottom - rheim.top
    };
  });
  expect(heroTitle.rheimTop).toBeLessThan(heroTitle.portfolioTop);
  expect(heroTitle.titleWidth).toBeGreaterThanOrEqual(390 * 0.9);
  expect(heroTitle.combinedHeight).toBeGreaterThanOrEqual(844 * 0.39);
  const heroTitleBounds = await page.locator('.hero-copy__title').evaluate((title) => {
    const rheim = title.querySelector('.hero-pressure--rheim')!.getBoundingClientRect();
    const portfolio = title.querySelector('.hero-pressure--portfolio')!.getBoundingClientRect();
    return { rheimBottom: rheim.bottom, portfolioTop: portfolio.top };
  });
  expect(heroTitleBounds.rheimBottom).toBeLessThanOrEqual(heroTitleBounds.portfolioTop);
  await expect(page.locator('#about-title')).toHaveText('About Me');
  await expect(page.locator('.about-header__sub')).toContainText('RHEIM ONLINE');
  await expect(page.locator('#about .about-copy p')).toHaveCount(1);
  await expect(page.locator('.about-copy__bio')).toContainText('hello everynyan. I’m Rhazzel');
  await expect(page.locator('#about .about-copy')).not.toContainText('DRAFT');
  await expect(page.locator('.about-copy__eyebrow')).toHaveText('DIGITAL ARTIST');
  await expect(page.locator('.about-copy__signature')).toHaveText('RHEIM');
  await expect(page.locator('#about .about-copy')).not.toContainText(/CHARACTER DESIGN|INDEPENDENT BY NATURE|OPEN TO COLLABORATION/);
  const aboutTop = await page.locator('.about-copy').evaluate((element) => element.getBoundingClientRect().top);
  expect(aboutTop).toBeGreaterThanOrEqual(900);

  const mobileHero = await page.locator('#home').evaluate((hero) => {
    const portfolio = hero.querySelector('.hero-pressure--portfolio')!.getBoundingClientRect();
    const panel = hero.querySelector('.hero-copy')!.getBoundingClientRect();
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      portfolioLeft: portfolio.left,
      portfolioRight: portfolio.right,
      panelLeft: panel.left,
      panelRight: panel.right
    };
  });
  expect(mobileHero.scrollWidth).toBeLessThanOrEqual(mobileHero.clientWidth);
  expect(mobileHero.portfolioLeft).toBeGreaterThanOrEqual(0);
  expect(mobileHero.portfolioRight).toBeLessThanOrEqual(390);
  expect(mobileHero.panelLeft).toBeGreaterThanOrEqual(0);
  expect(mobileHero.panelRight).toBeLessThanOrEqual(390);
  await page.setViewportSize({ width: 320, height: 740 });
  const narrowHero = await page.locator('#home').evaluate((hero) => {
    const portfolio = hero.querySelector('.hero-pressure--portfolio')!.getBoundingClientRect();
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      titleLeft: portfolio.left,
      titleRight: portfolio.right
    };
  });
  expect(narrowHero.scrollWidth).toBeLessThanOrEqual(narrowHero.clientWidth);
  expect(narrowHero.titleLeft).toBeGreaterThanOrEqual(0);
  expect(narrowHero.titleRight).toBeLessThanOrEqual(320);
});

test('hero pressure responds to pointer and reduced motion keeps snow disabled', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const hero = page.locator('#home');
  const pressure = page.locator('.hero-pressure--rheim .text-pressure-title span').first();
  await expect(hero.locator('.hero-copy__title')).toBeVisible();
  const pressureBounds = await pressure.boundingBox();
  if (!pressureBounds) throw new Error('Expected the first pressure character to be rendered.');
  await expect.poll(() => pressure.evaluate((element) => getComputedStyle(element).fontVariationSettings)).not.toBe('normal');
  const restingVariation = await pressure.evaluate((element) => getComputedStyle(element).fontVariationSettings);
  const restingAxes = await pressure.evaluate((element) => {
    const values = getComputedStyle(element).fontVariationSettings;
    return {
      weight: Number(values.match(/["']wght["']\s+([\d.]+)/)?.[1]),
      width: Number(values.match(/["']wdth["']\s+([\d.]+)/)?.[1])
    };
  });
  expect(restingAxes.weight).toBeGreaterThanOrEqual(550);
  expect(restingAxes.width).toBeGreaterThanOrEqual(100);
  await page.mouse.move(pressureBounds.x + pressureBounds.width / 2, pressureBounds.y + pressureBounds.height / 2);
  await expect.poll(() => pressure.evaluate((element) => getComputedStyle(element).fontVariationSettings)).not.toBe(restingVariation);
  await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 0.8, behavior: 'instant' }));
  const naturalFlow = await page.evaluate(() => ({
    heroTop: document.querySelector('#home')?.getBoundingClientRect().top,
    aboutTop: document.querySelector('#about')?.getBoundingClientRect().top,
    progress: Number(getComputedStyle(document.documentElement).getPropertyValue('--hero-exit-opacity'))
  }));
  expect(naturalFlow.heroTop).toBeLessThan(0);
  expect(naturalFlow.aboutTop).toBeGreaterThan(0);
  expect(naturalFlow.aboutTop).toBeLessThan(900);
  expect(naturalFlow.progress).toBeLessThan(0.8);
  expect(naturalFlow.progress).toBeGreaterThan(0.6);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.hero-copy__center')).toHaveCSS('transform', 'none');
  await expect(page.locator('.about-frame')).toHaveCSS('opacity', '1');
  await expect(page.locator('#home .snow-live')).toHaveCount(0);
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
});

test('scroll reveal begins before its content reaches the viewport', async ({ page }) => {
  await page.goto('/');
  const intro = page.locator('#about .about-copy');
  await page.evaluate(() => {
    const element = document.querySelector('#about .about-copy');
    if (!element) throw new Error('Expected the About biography.');
    const top = element.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top - window.innerHeight - 80);
  });
  await expect(intro).toHaveClass(/is-visible/);
  expect(await intro.evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThan(
    await page.evaluate(() => window.innerHeight)
  );
});

test('contact cards show the supplied contact details and link out correctly', async ({ page }) => {
  await page.goto('/');
  const contact = page.locator('#contact');
  await expect(contact.locator('.contact-card')).toHaveCount(4);
  await expect(contact.getByRole('link', { name: /rhazzelakemieduenas@gmail.com/ })).toHaveAttribute(
    'href',
    'mailto:rhazzelakemieduenas@gmail.com'
  );
  await expect(contact.getByRole('link', { name: /0\.045rh/ })).toHaveAttribute(
    'href',
    'https://www.instagram.com/0.045rh/'
  );
  await expect(contact.getByRole('link', { name: /Rhazzel Duenas/ })).toHaveAttribute(
    'href',
    'https://www.facebook.com/rheimy.104'
  );
  await expect(contact.locator('.contact-card').filter({ hasText: 'rh.45' })).toHaveAttribute(
    'aria-label',
    'Discord: rh.45'
  );
  await expect(contact.locator('.contact-card__icon svg')).toHaveCount(4);
});

test('About lanyard is ready on page load before entering view', async ({ page }) => {
  await page.goto('/');
  const scene = page.locator('.lanyard-scene');
  await expect(scene).toHaveAttribute('aria-label', /Drag to swing it and click to flip/);
  const lanyard = scene.locator('.lanyard');
  await expect(lanyard).toHaveAttribute('data-lanyard-ready', 'true', { timeout: 20000 });
  await expect(scene.locator('canvas.lanyard-canvas')).toBeVisible();
  await expect(scene.locator('.lanyard-fallback')).toBeHidden();
  const desktopLayout = await page.locator('#about').evaluate((section) => {
    const biography = section.querySelector('.about-copy');
    const lanyard = section.querySelector('.lanyard-scene');
    if (!biography || !lanyard) throw new Error('Expected the biography and lanyard.');
    return {
      biography: biography.getBoundingClientRect().toJSON(),
      lanyard: lanyard.getBoundingClientRect().toJSON()
    };
  });
  expect(desktopLayout.lanyard.left).toBeLessThan(desktopLayout.biography.left);
  expect(Math.abs(desktopLayout.lanyard.top - desktopLayout.biography.top)).toBeLessThan(160);
  await scene.scrollIntoViewIfNeeded();
  const canvas = scene.locator('canvas.lanyard-canvas');
  await expect(canvas).toBeVisible({ timeout: 20_000 });
  await expect(scene.locator('.lanyard')).toHaveAttribute('data-lanyard-ready', 'true');
  await expect(scene.locator('.lanyard-fallback')).toBeHidden();
  const bounds = await canvas.boundingBox();
  expect(bounds?.width).toBeGreaterThan(150);
  expect(bounds?.height).toBeGreaterThan(300);

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileBounds = await scene.boundingBox();
  expect(mobileBounds?.x).toBeGreaterThanOrEqual(0);
  expect((mobileBounds?.x ?? 0) + (mobileBounds?.width ?? 0)).toBeLessThanOrEqual(390);
  expect(mobileBounds?.height).toBeLessThanOrEqual(420);
  expect(await page.locator('html').evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(390);
});

test('section headers keep the TechText effect and readable contrast', async ({ page }) => {
  await page.goto('/');
  await page.locator('#about').scrollIntoViewIfNeeded();
  await expect(page.locator('#about-title')).toHaveCSS('font-family', /Alex Brush/);
  await expect(page.locator('.hero-pressure--rheim .text-pressure-title')).toHaveCSS('font-family', /Roboto Flex/);
  await expect(page.locator('body')).toHaveCSS('font-family', /Yuji Syuku/);
  await expect(page.locator('.about-copy__bio')).toHaveCSS('font-family', /Yuji Syuku/);
  await expect(page.locator('.about-copy__signature')).toHaveCSS('font-family', /Syne Tactile/);
  const aboutCanvas = page.locator('#about-title').locator('xpath=..').locator('.section-title-tech canvas');
  await expect(aboutCanvas).toBeVisible();
  const titleSize = await aboutCanvas.evaluate((canvas) => {
    const bounds = canvas.getBoundingClientRect();
    return { width: bounds.width, height: bounds.height };
  });
  expect(titleSize.width).toBeGreaterThan(300);
  expect(titleSize.height).toBeGreaterThan(80);

  const selfDevelopmentColor = await page.locator('#selfdev').evaluate((section) => getComputedStyle(section).color);
  expect(selfDevelopmentColor).toBe('rgb(253, 221, 221)');
  await expect(page.locator('#bw-title')).toHaveText('Black & White');
});

test('TechText canvas sleeps after pointer effects settle', async ({ page }) => {
  await page.addInitScript(() => {
    const clearRect = CanvasRenderingContext2D.prototype.clearRect;
    window.__techTextDraws = 0;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (this.canvas.dataset.performanceProbe === 'tech-text') window.__techTextDraws += 1;
      return clearRect.apply(this, args);
    };
  });
  await page.goto('/');
  const section = page.locator('#colorized');
  await section.locator('.spiral-live').scrollIntoViewIfNeeded();
  const canvas = section.locator('.section-title-tech canvas');
  await expect(canvas).toBeVisible();
  await canvas.evaluate((element) => { element.dataset.performanceProbe = 'tech-text'; });
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Expected the Colorized heading canvas to be visible.');
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.waitForTimeout(700);
  await page.evaluate(() => { window.__techTextDraws = 0; });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__techTextDraws)).toBeLessThanOrEqual(1);
});

test('About snow animates only while its section is visible', async ({ page }) => {
  await page.goto('/');
  const aboutSnow = page.locator('#about .snow-live canvas');
  await page.locator('#about').scrollIntoViewIfNeeded();
  await expect(aboutSnow).toBeVisible();
  await page.locator('#colorized').scrollIntoViewIfNeeded();
  await expect(aboutSnow).toHaveCount(0);
});

test('carnation accents render prominently and centered in their assigned gallery sections', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/');
  const artworkBounds = (flower: ReturnType<typeof page.locator>) => flower.locator('canvas').evaluate((canvas) => {
    const element = canvas as HTMLCanvasElement;
    const copy = document.createElement('canvas');
    copy.width = element.width;
    copy.height = element.height;
    const context = copy.getContext('2d');
    if (!context) throw new Error('Expected the flower pixel sampling context.');
    context.drawImage(element, 0, 0);
    const pixels = context.getImageData(0, 0, copy.width, copy.height).data;
    let minX = copy.width;
    let maxX = 0;
    let minY = copy.height;
    let maxY = 0;
    for (let y = 0; y < copy.height; y += 2) {
      for (let x = 0; x < copy.width; x += 2) {
        if (pixels[(y * copy.width + x) * 4 + 3] < 16) continue;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
    return {
      width: maxX - minX + 1,
      height: maxY - minY + 1,
      canvasWidth: copy.width,
      canvasHeight: copy.height
    };
  });
  const flowers = [
    ['#colorized', 'pink-carnation'],
    ['#bw', 'white-carnation'],
    ['#selfdev', 'carnation-bouquet']
  ] as const;

  for (const [sectionSelector, flowerId] of flowers) {
    const section = page.locator(sectionSelector);
    const stage = section.locator('.gallery-stage');
    const flower = section.locator(`.flower-accent[data-flower="${flowerId}"]`);
    await flower.scrollIntoViewIfNeeded();
    await expect(flower.locator('canvas')).toBeVisible();
    await expect(flower).toHaveAttribute('data-flower-state', /^(bloom|complete)$/);
    await expect(flower).toHaveAttribute('data-bloomed', 'true', { timeout: 70_000 });

    const alignment = await Promise.all([
      flower.boundingBox(),
      stage.boundingBox()
    ]);
    if (!alignment[0] || !alignment[1]) throw new Error(`Expected ${flowerId} to have visible bounds.`);
    expect(Math.abs(alignment[0].x - alignment[1].x)).toBeLessThan(1);
    expect(Math.abs(alignment[0].y - alignment[1].y)).toBeLessThan(1);
    expect(Math.abs(alignment[0].width - alignment[1].width)).toBeLessThan(1);
    expect(Math.abs(alignment[0].height - alignment[1].height)).toBeLessThan(1);
    const desktopArtwork = await artworkBounds(flower);
    expect(desktopArtwork.width / desktopArtwork.canvasWidth).toBeGreaterThan(0.8);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  for (const [sectionSelector, flowerId] of flowers) {
    const section = page.locator(sectionSelector);
    const mobileFlower = section.locator(`.flower-accent[data-flower="${flowerId}"]`);
    await mobileFlower.scrollIntoViewIfNeeded();
    await expect(mobileFlower).toHaveAttribute('data-bloomed', 'true', { timeout: 70_000 });
    const mobileAlignment = await Promise.all([
      mobileFlower.boundingBox(),
      section.locator('.gallery-stage').boundingBox()
    ]);
    if (!mobileAlignment[0] || !mobileAlignment[1]) throw new Error(`Expected mobile ${flowerId} bounds.`);
    expect(Math.abs(mobileAlignment[0].width - mobileAlignment[1].width)).toBeLessThan(1);
    expect(Math.abs(mobileAlignment[0].height - mobileAlignment[1].height)).toBeLessThan(1);
    const mobileArtwork = await artworkBounds(mobileFlower);
    expect(mobileArtwork.width / mobileArtwork.canvasWidth).toBeGreaterThan(0.8);
    expect(mobileArtwork.height / mobileArtwork.canvasHeight).toBeGreaterThan(0.85);
  }
});

test('carnation bloom pauses off-screen and stays complete when revisited', async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    const clearRect = CanvasRenderingContext2D.prototype.clearRect;
    const fillText = CanvasRenderingContext2D.prototype.fillText;
    (window as Window & { __flowerDraws?: number }).__flowerDraws = 0;
    (window as Window & { __flowerGlyphDraws?: number }).__flowerGlyphDraws = 0;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (this.canvas.classList.contains('flower-accent__canvas')) {
        const probe = window as Window & { __flowerDraws?: number };
        probe.__flowerDraws = (probe.__flowerDraws ?? 0) + 1;
      }
      return clearRect.apply(this, args);
    };
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      if (this.canvas.classList.contains('flower-accent__canvas')) {
        const probe = window as Window & { __flowerGlyphDraws?: number };
        probe.__flowerGlyphDraws = (probe.__flowerGlyphDraws ?? 0) + 1;
      }
      return fillText.apply(this, args);
    };
  });
  await page.goto('/');
  const flower = page.locator('#colorized .flower-accent');
  await flower.scrollIntoViewIfNeeded();
  await expect(flower).toHaveAttribute('data-flower-state', 'complete', { timeout: 70_000 });
  await expect(flower).toHaveAttribute('data-bloomed', 'true');
  expect(await page.evaluate(() => (window as Window & { __flowerGlyphDraws?: number }).__flowerGlyphDraws ?? 0)).toBe(0);
  const drawsAfterBloom = await page.evaluate(() => (window as Window & { __flowerDraws?: number }).__flowerDraws ?? 0);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as Window & { __flowerDraws?: number }).__flowerDraws ?? 0)).toBe(drawsAfterBloom);

  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(flower).toHaveAttribute('data-flower-state', 'paused');
  await page.locator('#colorized .gallery-stage').scrollIntoViewIfNeeded();
  await expect(flower).toHaveAttribute('data-flower-state', 'complete');
  await expect(flower).toHaveAttribute('data-bloomed', 'true');
});

test('carnation accents honor reduced motion with a static fully bloomed frame', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const flower = page.locator('#bw .flower-accent');
  await flower.scrollIntoViewIfNeeded();
  await expect(flower.locator('canvas')).toBeVisible();
  await expect(flower).toHaveAttribute('data-flower-state', 'complete');
  await expect(flower).toHaveAttribute('data-bloomed', 'true');
});

test('self-development previews crop while the viewer keeps full artwork', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    document.dispatchEvent(new CustomEvent('viewer:open', { detail: { id: 'conflict-management-poster', group: 'selfdev' } }));
  });
  const dialog = page.locator('#artwork-viewer');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('#viewer-image')).toHaveAttribute('src', /full/);
  await expect(dialog.locator('#viewer-title')).toHaveText('Conflict Management Poster');
  await page.getByRole('button', { name: 'Close artwork viewer' }).click();
  await expect(dialog).not.toBeVisible();
});

test('viewer reopens safely during its close animation and restores page scrolling', async ({ page }) => {
  await page.goto('/');
  await page.locator('#selfdev').scrollIntoViewIfNeeded();
  const firstArtwork = page.locator('#selfdev [data-viewer-id="introduction-poster"]');
  await firstArtwork.evaluate((button) => (button as HTMLButtonElement).click());
  const dialog = page.locator('#artwork-viewer');
  await expect(dialog).toBeVisible();

  await page.getByRole('button', { name: 'Close artwork viewer' }).evaluate((button) => (button as HTMLButtonElement).click());
  await page.evaluate(() => {
    document.dispatchEvent(new CustomEvent('viewer:open', { detail: { id: 'business-card', group: 'selfdev' } }));
  });
  await expect(dialog).toBeVisible();
  await expect(page.locator('#viewer-title')).toHaveText('Business Card');
  await expect(page.locator('#viewer-image-status')).toBeHidden();
  await page.waitForTimeout(300);
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS('opacity', '1');

  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  await firstArtwork.evaluate((button) => (button as HTMLButtonElement).click());
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS('opacity', '1');
  await dialog.evaluate((element) => element.dispatchEvent(new MouseEvent('click', { bubbles: true })));
  await expect(dialog).not.toBeVisible();
});

test('clicking the animated Self-development artwork opens the portfolio viewer', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#selfdev');
  await section.scrollIntoViewIfNeeded();
  const canvas = section.locator('.circle-live canvas');
  await expect(section).toHaveAttribute('data-live', 'true', { timeout: 8000 });
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Expected the Self-development circular gallery canvas.');
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await expect(page.locator('#artwork-viewer')).toBeVisible();
  await expect(page.locator('#viewer-title')).not.toBeEmpty();
});

test('Self-development keeps its circular gallery finite at both ends', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#selfdev');
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute('data-live', 'true', { timeout: 8000 });
  const gallery = section.locator('.circle-live .circular-gallery');
  const items = gallery.locator('[data-gallery-list] button');
  const first = items.nth(0);
  const middle = items.nth(1);
  const last = items.nth(2);
  await expect(items).toHaveCount(3);
  await expect(first).toHaveAttribute('aria-current', 'true');

  await first.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(first).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(middle).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(last).toHaveAttribute('aria-current', 'true');

  const bounds = await gallery.boundingBox();
  if (!bounds) throw new Error('Expected Self-development gallery bounds.');
  const centerX = bounds.x + bounds.width / 2;
  const centerY = bounds.y + bounds.height / 2;
  await page.mouse.move(centerX, centerY);
  await page.mouse.down();
  await page.mouse.move(centerX + 700, centerY, { steps: 10 });
  await page.mouse.up();
  await expect(first).toHaveAttribute('aria-current', 'true');
  await page.mouse.move(centerX, centerY);
  await page.mouse.down();
  await page.mouse.move(centerX - 700, centerY, { steps: 10 });
  await page.mouse.up();
  await expect(last).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(last).toHaveAttribute('aria-current', 'true');
});

test('Self-development allows vertical scrolling over the circular gallery', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#selfdev');
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute('data-live', 'true', { timeout: 8000 });
  const gallery = section.locator('.circle-live .circular-gallery');
  await expect(gallery).toHaveCSS('touch-action', 'pan-y');
  const bounds = await gallery.boundingBox();
  if (!bounds) throw new Error('Expected Self-development gallery bounds.');
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 360);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 50);
});

test('mobile Black & White preview displays the full artwork ratio', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#bw').scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    document.dispatchEvent(new CustomEvent('viewer:open', { detail: { id: 'makoto', group: 'bw' } }));
  });
  const dialog = page.locator('#artwork-viewer');
  const image = dialog.locator('#viewer-image');
  await expect(dialog).toBeVisible();
  await expect(image).toHaveAttribute('src', /full/);
  await expect(image).toHaveCSS('object-fit', 'contain');
  await expect.poll(() => image.evaluate((element) => {
    const artwork = element as HTMLImageElement;
    return artwork.naturalWidth > 0 && artwork.naturalHeight > 0
      ? artwork.naturalWidth / artwork.naturalHeight
      : 0;
  })).toBeGreaterThan(0);
  await expect.poll(() => image.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    const artwork = element as HTMLImageElement;
    return Math.abs(bounds.width / bounds.height - artwork.naturalWidth / artwork.naturalHeight);
  })).toBeLessThan(0.02);
});

test('spiral gallery responds to pointer dragging', async ({ page }) => {
  await page.goto('/');
  const gallery = page.locator('#colorized .spiral-live');
  await gallery.scrollIntoViewIfNeeded();
  await expect(page.locator('#colorized')).toHaveAttribute('data-live', 'true');
  const spiral = gallery.locator('.infinite-spiral');
  const card = spiral.locator('.infinite-spiral__item').first();
  const before = await card.evaluate((element) => element.style.transform);
  const box = await spiral.boundingBox();
  if (!box) throw new Error('Spiral gallery must have a visible bounding box before dragging.');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 120, { steps: 8 });
  await page.mouse.up();
  await expect.poll(() => card.evaluate((element) => element.style.transform)).not.toBe(before);
});

test('mobile spiral enlarges artwork and blurs cards away from the center', async ({ page }) => {
  const maxCardWidthByViewport: number[] = [];
  for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const section = page.locator('#colorized');
    await section.scrollIntoViewIfNeeded();
    await expect(section).toHaveAttribute('data-live', 'true', { timeout: 8000 });
    const cards = page.locator('#colorized .infinite-spiral__item');
    await expect(cards.first()).toBeVisible();
    if (viewport.width <= 700) {
      await expect(page.locator('#colorized .infinite-spiral')).toHaveCSS('touch-action', 'pan-y');
    }
    await expect.poll(() => cards.evaluateAll((elements) =>
      elements.some((element) => Number.parseFloat(getComputedStyle(element).filter.match(/blur\(([\d.]+)px\)/)?.[1] ?? '0') > 0)
    )).toBe(true);
    maxCardWidthByViewport.push(await cards.evaluateAll((elements) =>
      Math.max(...elements.map((element) => element.getBoundingClientRect().width))
    ));
  }
  expect(maxCardWidthByViewport[1]).toBeGreaterThan(maxCardWidthByViewport[0]);
});

test('page scrolling is smooth unless reduced motion is requested', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
});

test('clicking a spiral artwork opens its full preview without dragging', async ({ page }) => {
  await page.goto('/');
  const gallery = page.locator('#colorized .spiral-live');
  await gallery.scrollIntoViewIfNeeded();
  await expect(page.locator('#colorized')).toHaveAttribute('data-live', 'true');
  await page.locator('.infinite-spiral__item').first().waitFor();

  const clickPoint = await page.locator('.infinite-spiral__item').evaluateAll((cards) => {
    const candidates = cards
      .map((card) => {
        const style = getComputedStyle(card);
        const bounds = card.getBoundingClientRect();
        return {
          opacity: Number.parseFloat(style.opacity),
          zIndex: Number.parseInt(style.zIndex, 10),
          pointerEvents: style.pointerEvents,
          x: bounds.x + bounds.width / 2,
          y: bounds.y + bounds.height / 2
        };
      })
      .filter((card) => card.opacity > 0.25 && card.pointerEvents === 'auto')
      .sort((left, right) => right.zIndex - left.zIndex);
    return candidates[0] ?? null;
  });
  expect(clickPoint).not.toBeNull();
  if (!clickPoint) throw new Error('Expected a visible spiral artwork to click.');
  await page.mouse.click(clickPoint.x, clickPoint.y);
  await expect(page.locator('#artwork-viewer')).toBeVisible();
});

test('gallery stages are ready by the time their sections enter view', async ({ page }) => {
  for (const viewport of [{ width: 1365, height: 768 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');

    const colorized = page.locator('#colorized');
    await colorized.locator('.spiral-live').scrollIntoViewIfNeeded();
    await expect(colorized).toHaveAttribute('data-live', 'true', { timeout: 8000 });
    await expect(colorized.locator('.spiral-live .infinite-spiral')).toBeVisible();
    await expect(colorized.locator('.gallery-fallback')).toHaveCSS('opacity', '0');

    const bw = page.locator('#bw');
    await bw.locator('.flex-live').scrollIntoViewIfNeeded();
    await expect(bw).toHaveAttribute('data-live', 'true', { timeout: 8000 });
    await expect(bw.locator('.flex-live canvas')).toBeVisible();
    await expect(bw.locator('.gallery-fallback')).toHaveCount(0);

    const selfdev = page.locator('#selfdev');
    await selfdev.locator('.circle-live').scrollIntoViewIfNeeded();
    await expect(selfdev).toHaveAttribute('data-live', 'true', { timeout: 8000 });
    await expect(selfdev.locator('.circle-live canvas')).toBeVisible();
    await expect(selfdev.locator('.gallery-fallback')).toHaveCSS('opacity', '0');
    await expect(selfdev.locator('[data-gallery-list] button')).toHaveCount(3);
  }
});

test('normal-motion galleries never show static artwork fallbacks and pause off-screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');

  const bw = page.locator('#bw');
  const selfdev = page.locator('#selfdev');
  const bwFallback = bw.locator('.gallery-fallback');
  await expect(bwFallback).toHaveCount(0);
  await expect(selfdev.locator('.gallery-fallback')).toHaveCSS('display', 'none');

  await bw.locator('.flex-live').scrollIntoViewIfNeeded();
  const bwCanvas = bw.locator('.flex-live canvas');
  await expect(bwCanvas).toBeVisible();
  await expect(bw).toHaveAttribute('data-ready', 'true', { timeout: 8000 });
  await expect(bw.locator('.flex-carousel')).toHaveAttribute('data-loaded-count', '5', { timeout: 8000 });
  await bwCanvas.evaluate((canvas) => {
    (window as Window & { __bwCanvas?: HTMLCanvasElement }).__bwCanvas = canvas as HTMLCanvasElement;
  });

  await selfdev.locator('.circle-live').scrollIntoViewIfNeeded();
  await expect(selfdev).toHaveAttribute('data-live', 'true', { timeout: 8000 });
  await expect(selfdev.locator('.circle-live canvas')).toBeVisible();

  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(bwCanvas).toHaveCount(1);
  await expect(bw.locator('.flex-carousel')).toHaveAttribute('data-enabled', 'false');
  await expect(bwFallback).toHaveCount(0);
  await bw.locator('.flex-live').scrollIntoViewIfNeeded();
  await expect(bw.locator('.flex-carousel')).toHaveAttribute('data-enabled', 'true');
  expect(await bwCanvas.evaluate((canvas) => (
    (window as Window & { __bwCanvas?: HTMLCanvasElement }).__bwCanvas === canvas
  ))).toBe(true);
});

test('Black & White keeps its live carousel without a static fallback under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const section = page.locator('#bw');
  await expect(section.locator('.gallery-fallback')).toHaveCount(0);
  await section.locator('.flex-live').scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute('data-live', 'true', { timeout: 8000 });
  await expect(section.locator('.flex-live canvas')).toBeVisible();
  await expect(section.locator('.flex-carousel')).toHaveAttribute('data-loaded-count', '5', { timeout: 8000 });
});

test('gallery animations remain active until their entire stage leaves the viewport', async ({ page }) => {
  await page.goto('/');

  const section = page.locator('#bw');
  const host = section.locator('.flex-live');
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute('data-live', 'true', { timeout: 8000 });

  await host.evaluate((gallery) => {
    const rect = gallery.getBoundingClientRect();
    window.scrollTo(0, rect.top + window.scrollY + rect.height - 100);
  });

  const visibleRatio = () => host.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return Math.max(0, Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0)) / rect.height;
  });
  await expect.poll(visibleRatio).toBeGreaterThan(0);
  await expect.poll(visibleRatio).toBeLessThan(0.3);
  await expect(section).toHaveAttribute('data-live', 'true');
  await expect(host.locator('canvas')).toBeVisible();
  await expect(section.locator('.gallery-fallback')).toHaveCount(0);
});

test('Black & White and finite Self-development galleries stay available while scrolling', async ({ page }) => {
  await page.goto('/');
  const bw = page.locator('#bw');
  const selfdev = page.locator('#selfdev');
  await bw.locator('.flex-live').scrollIntoViewIfNeeded();
  await expect(bw).toHaveAttribute('data-live', 'true', { timeout: 8000 });
  await expect(bw.locator('.flex-live canvas')).toBeVisible();
  await selfdev.locator('.circle-live').scrollIntoViewIfNeeded();
  await expect(selfdev).toHaveAttribute('data-live', 'true', { timeout: 8000 });
  await expect(selfdev.locator('.circle-live canvas')).toBeVisible();
});

test('Self-development circular gallery starts before all textures finish loading', async ({ page }) => {
  await page.goto('/');
  const imageUrls = await page.locator('#selfdev .gallery-fallback img').evaluateAll((images) =>
    images.map((image) => (image as HTMLImageElement).src)
  );
  let delayedResponses = 0;
  for (const url of imageUrls) {
    await page.route(url, async (route) => {
      await page.waitForTimeout(3000);
      delayedResponses += 1;
      await route.continue();
    });
  }

  await page.reload();
  const section = page.locator('#selfdev');
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute('data-live', 'true', { timeout: 2500 });
  await expect(section.locator('.circle-live canvas')).toBeVisible();
  expect(delayedResponses).toBe(0);
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

test('Black & White animation starts without waiting for every artwork image', async ({ page }) => {
  await page.goto('/');
  const imageUrls = await page.locator('head link[rel="preload"][as="image"]').evaluateAll((links) =>
    links
      .map((link) => (link as HTMLLinkElement).href)
      .filter((url) => !url.includes('girlfriend') && !url.includes('ciit-logo'))
  );
  expect(imageUrls).toHaveLength(5);

  const blockedUrls = new Set<string>();
  for (const url of imageUrls.slice(1)) {
    await page.route(url, async (route) => {
      blockedUrls.add(route.request().url());
      await route.abort();
    });
  }

  await page.reload();
  const section = page.locator('#bw');
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute('data-live', 'true', { timeout: 8000 });
  await expect(section).toHaveAttribute('data-ready', 'true', { timeout: 8000 });
  expect(blockedUrls.size).toBe(4);
  await expect(section.locator('.flex-live canvas')).toBeVisible();
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

test('gallery activation keeps the Colorized and Black & White boundary stable', async ({ page }) => {
  for (const viewport of [{ width: 1365, height: 768 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const bw = page.locator('#bw');
    const sectionHeight = async () => bw.evaluate((section) => section.getBoundingClientRect().height);
    const initialHeight = await sectionHeight();

    await bw.locator('.gallery-stage').scrollIntoViewIfNeeded();
    await expect(bw).toHaveAttribute('data-live', 'true', { timeout: 8000 });
    await expect(bw.locator('.gallery-fallback')).toHaveCount(0);
    expect(await sectionHeight()).toBeCloseTo(initialHeight, 0);

    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    expect(await sectionHeight()).toBeCloseTo(initialHeight, 0);
  }
});

test('page theme follows Black & White when scrolling in either direction', async ({ page }) => {
  await page.goto('/');
  await page.locator('#bw').scrollIntoViewIfNeeded();
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'light');

  await page.locator('#selfdev').scrollIntoViewIfNeeded();
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'dark');

  await page.locator('#bw').scrollIntoViewIfNeeded();
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'light');
});

test('Black & White gallery allows page scrolling in both directions', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#bw');
  await page.evaluate(() => {
    const bw = document.querySelector('#bw');
    if (!bw) throw new Error('Expected the Black & White section.');
    const top = bw.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + bw.getBoundingClientRect().height / 2 - window.innerHeight / 2, behavior: 'instant' });
  });
  await expect(section).toHaveAttribute('data-live', 'true', { timeout: 8000 });
  await expect(section.locator('.flex-live canvas')).toBeVisible();

  const gallery = section.locator('.gallery-stage');
  const bounds = await gallery.boundingBox();
  if (!bounds) throw new Error('Expected the Black & White gallery to be visible.');
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  const beforeDown = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 360);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(beforeDown + 50);
  const afterDown = await page.evaluate(() => window.scrollY);
  const movedBounds = await gallery.boundingBox();
  if (!movedBounds) throw new Error('Expected the Black & White gallery to remain visible after scrolling.');
  await page.mouse.move(movedBounds.x + movedBounds.width / 2, movedBounds.y + movedBounds.height / 2);
  await page.mouse.wheel(0, -360);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(afterDown - 50);
});

test('spiral animation pauses while its gallery is off-screen', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#colorized');
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute('data-live', 'true');
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await expect.poll(() => section.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return bounds.bottom <= 0 || bounds.top >= innerHeight;
  })).toBe(true);
  await page.waitForTimeout(150);

  await expect(page.locator('.infinite-spiral__item')).toHaveCount(0);
  await expect(section).not.toHaveAttribute('data-live');
});

test('spiral rests when visible until the user scrolls or drags it', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#colorized');
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute('data-live', 'true');
  await page.waitForTimeout(300);

  const changes = await page.locator('.infinite-spiral__item').first().evaluate(async (card) => {
    let count = 0;
    const observer = new MutationObserver((records) => { count += records.length; });
    observer.observe(card, { attributes: true, attributeFilter: ['style'] });
    await new Promise((resolve) => window.setTimeout(resolve, 400));
    observer.disconnect();
    return count;
  });
  expect(changes).toBe(0);
});

test('self-development artwork previews work with reduced motion enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const section = page.locator('#selfdev');
  await section.scrollIntoViewIfNeeded();
  const fallback = section.locator('.gallery-fallback');
  await expect(fallback).toBeVisible();
  await expect(section.locator('.circle-live canvas')).toHaveCount(0);
  const previewText = await page.locator('.gallery-fallback').evaluateAll((galleries) => galleries.map((gallery) => gallery.textContent ?? '').join(' '));
  expect(previewText).not.toContain('DRAFT');
  await expect(page.locator('.gallery-fallback figcaption span')).toHaveCount(0);
  await fallback.getByRole('button', { name: /Open Introduction Poster/ }).click();
  await expect(page.locator('#artwork-viewer')).toBeVisible();
  await expect(page.locator('#viewer-title')).toHaveText('Introduction Poster');
  await expect(page.locator('#viewer-description')).toBeHidden();
  await expect(page.locator('#viewer-image')).not.toHaveAttribute('alt', /DRAFT/);
});

test('motion preferences update running canvas effects without reloading', async ({ page }) => {
  await page.goto('/');
  await page.locator('#about').scrollIntoViewIfNeeded();
  await expect(page.locator('.pixel-snow-canvas').first()).toBeVisible();

  const spiral = page.locator('#colorized .spiral-live');
  await spiral.scrollIntoViewIfNeeded();
  await expect(spiral.locator('.infinite-spiral')).toBeVisible();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(spiral.locator('.infinite-spiral')).toHaveCount(0);
  await expect(page.locator('.pixel-snow-canvas')).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(spiral.locator('.infinite-spiral')).toBeVisible();
  await page.locator('#about').scrollIntoViewIfNeeded();
  await expect(page.locator('.pixel-snow-canvas').first()).toBeVisible();
});

test('mobile layout keeps the viewport free of horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.hero-copy__title')).toBeVisible();
  const dimensions = await page.evaluate(() => ({ viewport: innerWidth, content: document.documentElement.scrollWidth }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});
