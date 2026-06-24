const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1085 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto('http://localhost:8000/index.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const state = await page.evaluate(() => ({
    count: document.getElementById('adsCountNum')?.textContent,
    rows: document.querySelectorAll('#adsTableBody tr').length,
    hasCalendar: !!document.querySelector('.date-calendar'),
    dateFields: document.querySelectorAll('.date-field').length,
    dropdowns: document.querySelectorAll('.ads-dropdown').length,
    sortBtns: document.querySelectorAll('.ads-sort-btn').length,
    searchInputs: document.querySelectorAll('.ads-search-field input').length,
    paginationBtns: document.querySelectorAll('#pagination button').length,
    radioCount: document.querySelectorAll('.ads-radio').length,
  }));

  // Test search
  await page.fill('.ads-search-field input[data-search-key="vacancy"]', 'слес');
  await page.waitForTimeout(300);
  const afterSearch = await page.textContent('#adsCountNum');

  // Test radio "Все"
  await page.click('.ads-radio[data-status="Все"]');
  await page.waitForTimeout(200);
  const afterAll = await page.textContent('#adsCountNum');

  // Test date field click
  await page.click('.ads-date-field[data-date-role="from"]');
  await page.waitForTimeout(500);
  const calendarVisible = await page.evaluate(() => {
    const c = document.querySelector('.date-calendar');
    return c && !c.hidden;
  });

  // Test dropdown
  await page.click('.ads-dropdown--xml');
  await page.waitForTimeout(300);
  const dropdownOpen = await page.evaluate(() => document.querySelector('.ads-dropdown--xml')?.classList.contains('is-open'));

  console.log(JSON.stringify({ errors, state, afterSearch, afterAll, calendarVisible, dropdownOpen }, null, 2));
  await browser.close();
})();
