const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  for (const [name, engine] of [
    ['Chromium', chromium],
    ['WebKit', webkit]
  ]) {
    const browser = await engine.launch({
      headless: true
    });

    try {
      const page = await browser.newPage();
      const errors = [];

      page.on('pageerror', e => errors.push(e.message));

      await page.goto('http://127.0.0.1:8766/', {
        waitUntil: 'domcontentloaded'
      });

      await page.waitForSelector('.stem-rich-editor');

      const result = await page.evaluate(() => {
        const R = window.STEMInstructions;
        const T = window.STEMInstructionTemplates;

        const html = '<ul><li>Use tinta azul.</li>' +
          '<li>Consta de <strong>5 páginas</strong>.</li></ul>';

        const encoded = R.encode(html);
        const rendered = R.render(encoded);

        const clean = R.sanitize(
          '<script>alert(1)</script>' +
          '<img src=x onerror=alert(1)>' +
          '<b onclick="alert(1)">Seguro</b>'
        );

        const tex = R.latex(encoded, s => s);

        const field = document.getElementById('instructions');

        field.value = encoded;
        R.refresh('instructions');

        const editor = field.nextElementSibling
          .querySelector('.stem-rich-editor');

        const recovered = editor.innerHTML.includes(
          '<strong>5 páginas</strong>'
        );

        editor.innerHTML = '<ol><li>Primera</li>' +
          '<li><em>Segunda</em></li></ol>';

        editor.dispatchEvent(
          new Event('input', { bubbles: true })
        );

        return {
          editors: document.querySelectorAll(
            '.stem-rich-editor'
          ).length === 2,

          bold: rendered.includes('<strong>'),
          bullets: rendered.includes('<ul>'),
          numbered: R.render(field.value).includes('<ol>'),
          italic: R.render(field.value).includes('<em>'),

          security: !/script|onerror|onclick|<img/i.test(clean),

          legacy: R.render('Texto anterior') === 'Texto anterior',

          lineBreaks: R.render('Uno\nDos').includes('<br>'),

          latexList: tex.includes('\\begin{itemize}'),

          latexBold: tex.includes('\\textbf{5 páginas}'),

          chemistry: T.template('Química').includes(
            'tabla periódica'
          ),

          physics: T.template('Física').includes(
            'unidades correspondientes'
          ),

          mathematics: T.template('Matemática').includes(
            'procedimientos'
          ),

          recovered,

          synchronized: field.value.startsWith('STEM-RICH:'),

          customTemplates: [...document.querySelectorAll('button')]
            .some(b => b.textContent === 'Guardar plantilla')
        };
      });

      console.log('\n===== ' + name + ' =====');
      console.table(result);

      for (const [key, value] of Object.entries(result)) {
        assert.equal(value, true, name + ': ' + key);
      }

      assert.deepEqual(errors, []);

      console.log('TODAS LAS PRUEBAS APROBADAS');

    } finally {
      await browser.close();
    }
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
