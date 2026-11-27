const assert = require('node:assert/strict');
const { mkdir, rename } = require('node:fs/promises');
const { chromium } = require('playwright');
const { default: AxeBuilder } = require('@axe-core/playwright');

const url = process.env.PEDIATRIA_PREVIEW_URL || 'http://127.0.0.1:4387/';
const pathname = path => new URL(path.replace(/^\//, ''), url).pathname;
const sizes = [[320, 740], [360, 740], [390, 844], [768, 1024], [1366, 900], [1440, 900], [1920, 1080]];
const captureSizes = [360, 390, 768, 1366, 1440];
const imageDir = 'screenshots';
const portraitSelector = '.hero-portrait img';
const captureEnabled = !process.argv.includes('--no-capture');
const phaseCases = [
  ['bebe', /primeira consulta.*bebê/i],
  ['crianca', /consulta.*meu filho/i],
  ['adolescente', /consulta.*adolescente/i],
];

async function openPage(page) {
  const result = await page.goto(url, { waitUntil: 'networkidle' });
  assert.equal(result?.status(), 200);
  await page.evaluate(() => document.fonts.ready);
}

async function verifyLayout(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await openPage(page);
  assert.equal(await page.locator('h1').count(), 1);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  const portrait = page.locator(portraitSelector);
  assert.match(await portrait.getAttribute('alt'), /Dr\. Antônio Filho/);
  assert(await portrait.evaluate(img => img.complete && img.naturalWidth === 487 && img.clientWidth <= img.naturalWidth && img.currentSrc.endsWith('/antonio-filho-retrato-dia-medico.webp')));
  const cta = page.locator('[data-origin="hero"]');
  const bounds = await cta.boundingBox();
  assert(bounds, 'O botão de agendamento precisa estar visível');
  if (width <= 390) assert(bounds.y >= 0 && bounds.y + bounds.height <= height, 'Botão fora da primeira tela');

  if (captureEnabled && captureSizes.includes(width)) {
    if (width === 390 || width === 1440) {
      await page.screenshot({ path: imageDir + '/hero-' + width + '.png' });
    }
    await page.locator('footer .wordmark img').evaluate(async img => {
      img.loading = 'eager';
      await img.decode();
    });
    await page.screenshot({ path: imageDir + '/' + width + '.png', fullPage: true });
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log('OK viewport', width, height);
}

async function verifyImage(locator, path, width, height) {
  const image = await locator.evaluate(async img => {
    await img.decode();
    return { src: new URL(img.currentSrc).pathname, width: img.naturalWidth, height: img.naturalHeight };
  });
  assert.deepEqual(image, { src: pathname('img/' + path), width, height });
}

async function verifyIdentity(page) {
  await verifyImage(page.locator(portraitSelector), 'antonio-filho-retrato-dia-medico.webp', 487, 537);
  await verifyImage(page.locator('header .wordmark img'), 'antonio-filho-simbolo.webp', 91, 78);
  const headerColor = await page.locator('header').evaluate(header => getComputedStyle(header).backgroundColor);
  assert.equal(headerColor, 'rgb(251, 243, 228)');
  assert.equal(await page.locator('.care-body').evaluate(panel => getComputedStyle(panel).backgroundColor), headerColor);
  const footerLogo = page.locator('footer .wordmark img');
  await footerLogo.scrollIntoViewIfNeeded();
  await verifyImage(footerLogo, 'antonio-filho-marca.webp', 194, 124);
  assert.match(await footerLogo.getAttribute('alt'), /Dr\. Antônio Filho/);
  assert.equal(await page.locator('footer').evaluate(footer => getComputedStyle(footer).backgroundColor), 'rgb(33, 29, 22)');
  assert(await page.evaluate(() => {
    const font = getComputedStyle(document.querySelector('.hero-lead')).fontFamily;
    return font.startsWith('Outfit') && [...document.fonts].some(face => face.family === 'Outfit' && face.status === 'loaded');
  }));
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  console.log('OK retrato, marca no cabeçalho e no rodapé, fonte e cores do build');
}

async function verifyInteractions(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await openPage(page);
  await verifyIdentity(page);

  const menuButton = page.locator('#menu-button');
  const menu = page.locator('#mobile-menu');
  await menuButton.focus();
  await page.keyboard.press('Enter');
  await menu.waitFor({ state: 'visible' });
  await page.keyboard.press('Escape');
  await menu.waitFor({ state: 'hidden' });
  assert(await menuButton.evaluate(element => element === document.activeElement));
  await menuButton.click();
  await menu.getByRole('link', { name: 'Atendimento' }).click();
  await menu.waitFor({ state: 'hidden' });
  assert.equal(new URL(page.url()).hash, '#atendimento');
  await page.locator('#sticky-cta').waitFor({ state: 'visible' });

  const phaseControls = page.locator('input[type="radio"][name="phase"]');
  assert.deepEqual(await phaseControls.evaluateAll(radios => radios.map(radio => radio.value)), phaseCases.map(([phase]) => phase));
  await phaseControls.first().focus();
  await page.keyboard.press('Space');
  for (const [index, [phase, message]] of phaseCases.entries()) {
    if (index > 0) await page.keyboard.press('ArrowRight');
    assert(await phaseControls.nth(index).isChecked());
    assert(await phaseControls.nth(index).evaluate(control => document.activeElement === control));
    const panel = page.locator('[data-phase="' + phase + '"]');
    await panel.waitFor({ state: 'visible' });
    assert.equal(await page.locator('[data-phase]:visible').count(), 1);
    const href = new URL(await panel.locator('[data-origin="fase_' + phase + '"]').getAttribute('href'));
    assert.match(href.searchParams.get('text'), message);
  }

  const whatsapp = await page.locator('a[href*="wa.me"]').all();
  assert(whatsapp.length >= 4, 'Os caminhos de agendamento devem estar disponíveis');
  for (const anchor of whatsapp) {
    const href = new URL(await anchor.getAttribute('href'));
    assert.equal(href.hostname, 'wa.me');
    assert.equal(href.pathname, '/5587981325432');
    assert.match(href.searchParams.get('text'), /^Olá!/);
  }
  assert.equal(await page.locator('#avaliacoes a[href*="google"]').count(), 1);
  assert.equal(await page.locator('.review-score svg').count(), 1);

  const questions = page.locator('.faq summary');
  assert((await questions.count()) >= 2);
  await questions.first().focus();
  await page.keyboard.press('Enter');
  assert(await page.locator('.faq details').first().evaluate(detail => detail.open));
  await questions.nth(1).click();
  assert(await page.locator('.faq details').nth(1).evaluate(detail => detail.open));
  assert.equal(await page.locator('.faq details[open]').count(), 1);

  const motion = page.locator('#motion-button');
  await motion.scrollIntoViewIfNeeded();
  await page.locator('#sticky-cta').waitFor({ state: 'hidden' });
  await motion.click();
  assert.equal(await page.locator('html').getAttribute('data-motion'), 'off');
  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await page.locator('html').getAttribute('data-motion'), 'off');
  await questions.first().click();
  const pausedAnswer = page.locator('.faq details[open] .question-note');
  assert.equal(await pausedAnswer.evaluate(answer => getComputedStyle(answer).animationName), 'none');
  await page.getByRole('link', { name: 'Política de privacidade' }).click();
  assert.equal(new URL(page.url()).pathname.replace(/\/$/, ''), pathname('privacidade'));
  await page.close();

  const noJs = await browser.newPage({ viewport: { width: 360, height: 740 }, javaScriptEnabled: false });
  await openPage(noJs);
  assert(await noJs.locator('[data-origin="hero"]').isVisible());
  assert.equal(await noJs.locator('[data-phase]:visible').count(), 3);
  assert.equal(await noJs.locator('[data-instagram-slide]:visible').count(), 2);
  await noJs.locator('.faq summary').first().click();
  assert(await noJs.locator('.faq details[open]').isVisible());
  await noJs.close();
  console.log('OK menu, fases pelo teclado, WhatsApp, Google, FAQ, barra fixa, pausa, privacidade e sem JavaScript');
}

async function verifyDesktopScenes(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await openPage(page);
  await page.evaluate(() => window.scrollTo({ top: 245, behavior: 'instant' }));
  await page.waitForFunction(() => parseFloat(document.querySelector('.hero').style.getPropertyValue('--portrait-y')) > 0);
  const about = page.locator('#sobre');
  await about.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('#sobre').classList.contains('scene-active'));
  const timeline = page.locator('[data-timeline]');
  assert.deepEqual(await timeline.locator('time').allTextContents(), ['2001', '2004', '2007', '2023']);
  await timeline.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => parseFloat(document.querySelector('[data-timeline]').style.getPropertyValue('--timeline-progress')) > 0);
  await page.locator('.timeline-reached').first().waitFor();
  if (captureEnabled) await page.screenshot({ path: imageDir + '/trajetoria-1440.png' });

  const question = page.locator('.faq summary').first();
  await question.click();
  const answer = page.locator('.faq details[open] .question-note');
  const questionBounds = await question.boundingBox();
  const answerBounds = await answer.boundingBox();
  assert(answerBounds && questionBounds && answerBounds.x > questionBounds.x + questionBounds.width);
  if (captureEnabled) {
    await page.locator('#duvidas').scrollIntoViewIfNeeded();
    await page.screenshot({ path: imageDir + '/duvidas-1440.png' });
  }
  await page.close();
  console.log('OK cenas por rolagem e painel de dúvidas no desktop');
}

async function verifyAutomaticRotations(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.clock.install();
  await openPage(page);

  const care = page.locator('#atendimento');
  const phaseButton = page.locator('#phase-motion');
  const currentPhase = () => care.locator('[name="phase"]:checked').getAttribute('value');
  const phaseBefore = await currentPhase();
  await page.clock.fastForward(6600);
  assert.equal(await currentPhase(), phaseBefore, 'A alternância deve aguardar a entrada na tela');
  await page.locator('.phase-options').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('#atendimento').dataset.phaseRotating === 'true');
  await page.clock.fastForward(6600);
  assert.equal(await currentPhase(), 'crianca');
  await page.clock.fastForward(6600);
  assert.equal(await currentPhase(), 'adolescente');
  await phaseButton.click();
  await page.clock.fastForward(6600);
  assert.equal(await currentPhase(), 'adolescente');
  assert.match(await phaseButton.textContent(), /Reproduzir/);

  const carousel = page.locator('[data-instagram-carousel]');
  assert.deepEqual(await carousel.locator('article img').evaluateAll(images => images.map(img => new URL(img.src).pathname)), [
    pathname('img/instagram-diagnostico-precoce.webp'),
    pathname('img/instagram-cuidado-mamadeira.webp'),
  ]);
  const active = carousel.locator('[data-instagram-slide][data-active]');
  await page.mouse.move(2, 2);
  await carousel.scrollIntoViewIfNeeded();
  await carousel.evaluate(element => new Promise(resolve => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .25) return;
      observer.disconnect();
      resolve();
    }, { threshold: .25 });
    observer.observe(element);
  }));
  assert(await carousel.evaluate(element => !element.matches(':hover, :focus-within')));
  const firstPost = await active.locator('a').getAttribute('href');
  await page.clock.fastForward(7600);
  const secondPost = await active.locator('a').getAttribute('href');
  assert.notEqual(secondPost, firstPost, 'O destaque do Instagram deve rodar automaticamente');
  await carousel.getByRole('button', { name: 'Próxima publicação' }).click();
  assert.equal(await active.locator('a').getAttribute('href'), firstPost);
  await page.clock.fastForward(7600);
  assert.equal(await active.locator('a').getAttribute('href'), firstPost);
  await page.close();
  console.log('OK autoplay das fases e do Instagram, controles e pausa após interação');
}

async function audit(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 94000
  });
  await page.addInitScript(() => {
    window.pageMetrics = { lcp: 0, cls: 0 };
    new PerformanceObserver(list => {
      window.pageMetrics.lcp = list.getEntries().at(-1)?.startTime ?? 0;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(list => {
      for (const event of list.getEntries()) if (!event.hadRecentInput) window.pageMetrics.cls += event.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await openPage(page);
  assert.equal(await page.locator('html').getAttribute('data-motion'), 'off');
  assert.equal(await page.locator('.hero-portrait').evaluate(element => getComputedStyle(element).animationName), 'none');
  assert(await page.locator('#phase-motion').isHidden());
  assert(await page.locator('[data-instagram-rotation]').isHidden());
  console.log('Métricas de laboratório', await page.evaluate(() => window.pageMetrics));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
  for (const route of ['/', '/privacidade/']) {
    if (route !== '/') await page.goto(new URL(pathname(route), url).href, { waitUntil: 'networkidle' });
    const result = await new AxeBuilder({ page }).withTags(tags).analyze();
    console.log('Axe', route, JSON.stringify(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }))));
    assert.equal(result.violations.length, 0);
  }
  await context.close();
}

async function captureMotion(browser, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, recordVideo: { dir: imageDir + '/motion' } });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  for (const frame of [0, 400, 900, 2200]) {
    await page.evaluate(async time => {
      const delay = time - performance.now();
      if (delay > 0) await new Promise(resolve => setTimeout(resolve, delay));
    }, frame);
    await page.screenshot({ path: imageDir + '/motion/hero-' + width + '-' + frame + 'ms.png' });
  }
  await page.evaluate(async () => {
    const start = performance.now();
    const duration = 7800;
    const distance = document.documentElement.scrollHeight - innerHeight;
    await new Promise(resolve => {
      const frame = now => {
        const progress = Math.min(1, (now - start) / duration);
        window.scrollTo({ top: distance * progress, behavior: 'instant' });
        if (progress < 1) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    });
  });
  const video = page.video();
  await context.close();
  await rename(await video.path(), imageDir + '/motion/rolagem-' + width + '.webm');
}

(async () => {
  if (captureEnabled) await mkdir(imageDir, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const [width, height] of sizes) await verifyLayout(browser, width, height);
    await verifyInteractions(browser);
    await verifyDesktopScenes(browser);
    await verifyAutomaticRotations(browser);
    await audit(browser);
    if (process.argv.includes('--motion')) {
      await captureMotion(browser, 390, 844);
      await captureMotion(browser, 1440, 900);
    }
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
