const {chromium, webkit} = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch({headless:true});

    try {
      const page = await browser.newPage();

      await page.goto('http://127.0.0.1:8766/');

      await page.waitForSelector('#docPageNumbers', {
        state:'attached'
      });

      const result = await page.evaluate(() => {
        const defaults = documentSettings();

        config.document = {
          showPageNumbers:true,
          pageNumberFormat:'total',
          pageNumberPosition:'center'
        };

        const total = pageNumberCSS();

        config.document.pageNumberFormat = 'simple';
        const simple = pageNumberCSS();

        config.document.pageNumberFormat = 'page';
        config.document.pageNumberPosition = 'right';
        const right = pageNumberCSS();

        config.document.pageNumberPosition = 'left';
        const left = pageNumberCSS();

        config.document.showPageNumbers = false;
        const disabled = pageNumberCSS();

        return {
          defaults: defaults.showPageNumbers === true,
          total: total.includes('counter(pages)'),
          current: total.includes('counter(page)'),
          center: total.includes('@bottom-center'),
          simple: !simple.includes('counter(pages)'),
          right: right.includes('@bottom-right'),
          left: left.includes('@bottom-left'),
          disabled: disabled === ''
        };
      });

      console.log('\n===== '+engine.name()+' =====');
      console.table(result);

      for (const [k,v] of Object.entries(result)) {
        assert.equal(v,true,k);
      }

      if (engine.name() === 'chromium') {
        const css = await page.evaluate(() => {
          config.document = {
            showPageNumbers:true,
            pageNumberFormat:'total',
            pageNumberPosition:'center'
          };
          return pageNumberCSS();
        });

        await page.setContent(`
          <style>
            @page {
              size: letter;
              margin: 1.5cm;
              ${css}
            }
            .sheet {
              break-after: page;
            }
          </style>
          <div class="sheet">Prueba de página uno</div>
          <div class="sheet">Prueba de página dos</div>
          <div>Prueba de página tres</div>
        `);

        await page.pdf({
          path:'/tmp/stem-numeracion.pdf',
          preferCSSPageSize:true,
          displayHeaderFooter:false
        });

        console.log('PDF de prueba generado.');
      }

    } finally {
      await browser.close();
    }
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
