const {chromium, webkit, devices} = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  for (const [engine, device] of [
    [chromium, 'Pixel 7'],
    [webkit, 'iPhone 13']
  ]) {
    const browser = await engine.launch({headless:true});

    try {
      const page = await browser.newPage(devices[device]);
      const errors = [];

      page.on('pageerror', e => errors.push(e.message));

      await page.goto('http://127.0.0.1:8766/');
      await page.waitForSelector('#topicName', {
        state:'attached'
      });

      await page.evaluate(() => {
        config.subject = 'Física';
        $('topicLevelFilter').value = 'all';
        $('topicName').value = '';
        $('topicDialog').showModal();
      });

      await page.locator('#topicShowAll').tap();

      const all = await page.locator('.topic-option').count();
      assert.ok(all > 0);

      await page.locator('#topicLevelFilter').selectOption('10');
      const tenth = await page.locator('.topic-option').count();

      await page.locator('#topicLevelFilter').selectOption('11');
      const eleventh = await page.locator('.topic-option').count();

      assert.ok(tenth > 0);
      assert.ok(eleventh > 0);
      assert.equal(tenth + eleventh, all);

      await page.locator('#topicLevelFilter').selectOption('all');
      const expected = await page.evaluate(
        () => availableBankTopics()[0]
      );

      assert.ok(expected);

      await page.locator('#topicName').fill(expected);

      const found = await page.locator('.topic-option').count();
      assert.ok(found > 0);

      await page.locator('.topic-option').first().tap();

      const selected = await page.locator('#topicName').inputValue();
      assert.equal(selected, expected);

      assert.equal(
        await page.locator('#topicSuggestions').isVisible(),
        false
      );

      await page.locator('#topicName').fill('Tema personalizado');

      assert.equal(
        await page.locator('#topicName').inputValue(),
        'Tema personalizado'
      );

      assert.deepEqual(errors, []);

      console.log('\n===== '+device+' =====');
      console.table({
        temas:all,
        decimo:tenth,
        undecimo:eleventh,
        busqueda:found,
        seleccion:selected,
        personalizado:true,
        errores:errors.length
      });

      console.log('PRUEBAS APROBADAS');

    } finally {
      await browser.close();
    }
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
