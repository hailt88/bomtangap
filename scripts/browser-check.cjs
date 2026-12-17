// Optional visual smoke check: set PLAYWRIGHT_MODULE to an installed playwright package path.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.resolve('bom-tang-ap-mo-phong.html')).href);
    await page.waitForFunction(() => document.querySelector('#plate-model').textContent.includes('Awashi'));
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('#select-vent-mode').inputValue(), 'check_air');
    assert.equal(await page.locator('#cold-vent-system').getAttribute('data-main-mm'), '34');
    assert.equal(await page.locator('#cold-vent-system').getAttribute('data-mouth-mm'), '27');
    const ventBox = await page.locator('#cold-vent-check-node').boundingBox();
    const tankBox = await page.locator('#main-tank-body').boundingBox();
    assert.ok(ventBox.y + ventBox.height < tankBox.y, 'Cold vent mouth must be above main tank top');
    const solarMarkup = await page.locator('#solar-vent-open').innerHTML();
    const report = [];
    const output = process.env.VISUAL_OUTPUT || require('node:os').tmpdir();
    fs.mkdirSync(output, { recursive: true });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 1100 });
      for (const scenario of ['normal', 'power_outage', 'pump_maint', 'bypass_leak', 'bypass_maint']) {
        await page.locator('#btn-scen-' + scenario).click();
        const collisions = await page.evaluate(() => {
          const texts = [...document.querySelectorAll('#plumbing-svg text')].filter(el => {
            for (let p = el; p && p !== document; p = p.parentElement) {
              if (getComputedStyle(p).display === 'none') return false;
            }
            return true;
          });
          const pairs = [];
          for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
            const a = texts[i].getBoundingClientRect(), b = texts[j].getBoundingClientRect();
            if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1)
              pairs.push([texts[i].textContent, texts[j].textContent]);
          }
          return pairs;
        });
        report.push({ width, scenario, collisions });
        if (width === 1440) await page.locator('#plumbing-svg').screenshot({ path: path.join(output, scenario + '.png') });
      }
    }
    await page.locator('#preset-450').click();
    for (const value of ['open', 'closed', 'check_air']) {
      await page.locator('#select-vent-mode').selectOption(value);
      assert.equal(await page.locator('#solar-vent-open').innerHTML(), solarMarkup, 'Cold control must not alter solar vent');
    }
    await page.locator('#cold-vent-check-node').click();
    assert.equal(await page.locator('#select-vent-mode').inputValue(), 'closed');
    await page.locator('#btn-scen-normal').click();
    assert.equal(await page.locator('#select-vent-mode').inputValue(), 'check_air');
    await page.locator('#slider-pump-bar').fill('3.5');
    await page.locator('#slider-pump-bar').dispatchEvent('input');
    assert.match(await page.locator('#plate-model').textContent(), /Bơm tùy chỉnh/);
    await page.locator('#btn-scen-normal').click();
    assert.match(await page.locator('#plate-model').textContent(), /Bơm tùy chỉnh/);
    await page.locator('#quick-vBypassIso').click();
    await page.locator('#fix-washer').click();
    await page.locator('#btn-copy-bom').click();
    assert.equal(await page.locator('#copy-btn-text').textContent(), 'Đã chép!');
    assert.equal(errors.length, 0, errors.join('\n'));
    fs.writeFileSync(path.join(output, 'browser-report.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ errors, report, output }, null, 2));
    assert.ok(report.every(item => item.collisions.length === 0), 'SVG label overlaps found');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
