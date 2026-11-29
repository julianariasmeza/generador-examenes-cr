const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch({headless:true});

    try {
      const page = await browser.newPage();
      const errors = [];

      page.on('pageerror', e => errors.push(e.message));

      page.on('dialog', async d => {
        if (d.type() === 'prompt') {
          await d.accept('Plantilla de prueba');
        } else {
          await d.accept();
        }
      });

      await page.goto('http://127.0.0.1:8766/');
      await page.waitForSelector('.stem-rich-editor');

      const result = await page.evaluate(() => {
        const R = window.STEMInstructions;
        const field = $('instructions');

        const html = '<ul><li>Use tinta azul.</li>' +
          '<li><strong>Revise la prueba.</strong></li></ul>';

        field.value = R.encode(html);
        R.refresh('instructions');

        const click = label => {
          const b = [...document.querySelectorAll('button')]
            .find(b => b.textContent.trim() === label);
          if (!b) throw Error('Botón no encontrado: '+label);
          b.click();
        };

        click('Guardar plantilla');

        const key = 'stem-instruction-templates-v1';
        const stored = JSON.parse(localStorage.getItem(key));

        const savedTemplate = stored.some(t =>
          t.name === 'Plantilla de prueba' &&
          R.render(t.value).includes('<strong>')
        );

        field.value = 'Texto temporal';
        R.refresh('instructions');

        click('Cargar plantilla');

        const loadedTemplate =
          R.render(field.value).includes('<strong>');

        click('Eliminar plantilla');

        const deletedTemplate =
          !JSON.parse(localStorage.getItem(key))
            .some(t => t.name === 'Plantilla de prueba');

        $('generate').click();
        $('apply').click();

        const printedBold = !!document.querySelector(
          '#exam .instructions strong'
        );

        const printedList = !!document.querySelector(
          '#exam .instructions ul'
        );

        $('save').click();

        field.value = 'Texto modificado';
        R.refresh('instructions');

        $('load').click();

        const recovered =
          R.render(field.value).includes('<strong>');

        const source = latex();

        return {
          savedTemplate,
          loadedTemplate,
          deletedTemplate,
          printedBold,
          printedList,
          recovered,
          latexBold: source.includes(
            '\\textbf{Revise la prueba.}'
          ),
          latexList: source.includes('\\begin{itemize}'),
          noInternalPrefix: !source.includes('STEM-RICH:'),
          underline: R.latex(
            R.encode('<u>Importante</u>'), texPlain
          ).includes('\\underline{Importante}'),
          alignment: R.latex(
            R.encode('<p style="text-align:center">Texto</p>'),
            texPlain
          ).includes('\\begin{center}')
        };
      });

      console.log('\n===== '+engine.name()+' =====');
      console.table(result);

      for (const [k,v] of Object.entries(result)) {
        assert.equal(v,true,k);
      }

      assert.deepEqual(errors,[]);

      console.log('INTEGRACION APROBADA');

    } finally {
      await browser.close();
    }
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
