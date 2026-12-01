'use strict';

window.STEMExamExport = (() => {

  const CM = 72 / 2.54;

  async function exportExam(config, show) {

    const root = document.getElementById('exam');

    if (!root || !root.querySelector('.question')) {
      throw new Error('Genere un examen antes de exportar.');
    }

    if (window.MathJax?.startup?.promise) {
      await window.MathJax.startup.promise;
      await window.MathJax.typesetPromise([root]);
    }

    const size = STEMExamPDF.pageSize(
      config.paper, config.orientation
    );

    const margin = Number(config.margin) * CM;
    const available = size.width - 2 * margin;

    async function imageData(img) {

      if (img.decode) await img.decode();

      if (/^data:image\/(png|jpeg);base64,/.test(img.src)) {
        return img.src;
      }

      const canvas = document.createElement('canvas');

      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      canvas.getContext('2d').drawImage(img, 0, 0);

      return canvas.toDataURL('image/png');
    }

    async function convertChildren(el, width) {

      const result = [];
      let text = [];

      function flush() {
        if (text.length) {
          result.push({text});
          text = [];
        }
      }

      for (const node of el.childNodes) {

        if (node.nodeType === 3) {
          const value = node.textContent.replace(/\s+/g, ' ');
          if (value.trim() || text.length) text.push(value);
          continue;
        }

        if (node.nodeType !== 1) continue;

        if (node.matches('.tools, .answer') &&
            (!node.matches('.answer') || !show)) continue;

        if (node.matches('br')) {
          text.push('\n');
          continue;
        }

        if (node.matches('strong, b, em, i, span') &&
            !node.querySelector('svg, mjx-container, img') &&
            !node.matches('.student-blank')) {

          text.push({
            text: node.textContent,
            bold: node.matches('strong, b'),
            italics: node.matches('em, i')
          });

          continue;
        }

        flush();

        const converted = await convert(node, width);

        if (converted) result.push(converted);
      }

      flush();

      return result;
    }

    async function convert(el, width) {

      if (el.matches('.tools, button, script, style')) {
        return null;
      }

      if (el.matches('.answer') && !show) {
        return null;
      }

      if (el.matches('mjx-container, svg')) {

        const original = el.matches('svg')
          ? el : el.querySelector('svg');

        if (!original) {
          throw new Error('No se pudo convertir una fórmula.');
        }

        const svg = original.cloneNode(true);
        const rect = original.getBoundingClientRect();

        svg.setAttribute('xmlns',
          'http://www.w3.org/2000/svg');

        svg.setAttribute('width',
          Math.max(1, rect.width * 0.75));

        svg.setAttribute('height',
          Math.max(1, rect.height * 0.75));

        svg.setAttribute('color', '#111111');

        return {
          svg: new XMLSerializer().serializeToString(svg),
          width: Math.min(width, rect.width * 0.75),
          margin: [0, 2, 0, 2]
        };
      }

      if (el.matches('img')) {

        const ratio = el.naturalWidth /
          Math.max(1, el.naturalHeight);

        const maxWidth = el.matches('.institution-logo')
          ? 2 * CM : width;

        return {
          image: await imageData(el),
          fit: [maxWidth, Math.min(12 * CM, maxWidth / ratio)],
          alignment: 'center',
          margin: [0, 4, 0, 4]
        };
      }

      if (el.matches('.institution')) {

        const widths = ['*', '*', '*'];
        const cells = [];

        for (const child of el.children) {

          cells.push({
            stack: await convertChildren(child, width / 3 - 12),
            fontSize: 9,
            alignment: child.matches('.institution-score')
              ? 'left' : 'center'
          });
        }

        return {
          table: {
            widths,
            body: [cells]
          },
          margin: [0, 0, 0, 8]
        };
      }

      if (el.matches('.student-fields')) {

        return {
          stack: Array.from(el.children).map(child => ({
            text: child.textContent.trim() +
              ' __________________________',
            margin: [0, 4, 0, 4]
          }))
        };
      }

      if (el.matches('table')) {

        const rows = Array.from(el.rows);
        const count = Math.max(...rows.map(row =>
          Array.from(row.cells).reduce(
            (sum, cell) => sum + cell.colSpan, 0
          )
        ));

        const body = [];

        for (const row of rows) {

          const cells = [];

          for (const cell of row.cells) {

            cells.push({
              stack: await convertChildren(
                cell, width / count
              ),
              bold: cell.tagName === 'TH',
              colSpan: cell.colSpan,
              fillColor: cell.matches('.blocked')
                ? '#DDDDDD'
                : cell.tagName === 'TH'
                  ? '#F0F0F0' : undefined
            });

            for (let i = 1; i < cell.colSpan; i++) {
              cells.push({});
            }
          }

          while (cells.length < count) cells.push('');

          body.push(cells);
        }

        return {
          table: {
            headerRows: 1,
            widths: Array(count).fill('*'),
            body
          },
          fontSize: count > 8 ? 7 : 9,
          margin: [0, 5, 0, 5]
        };
      }

      if (el.matches('.exam-figure')) {

        const fraction = Math.min(
          100, parseFloat(el.style.width) || 75
        ) / 100;

        return {
          stack: await convertChildren(el, width * fraction),
          alignment: el.matches('.figure-left')
            ? 'left'
            : el.matches('.figure-right')
              ? 'right' : 'center',
          margin: [0, 5, 0, 5]
        };
      }

      if (el.matches('.workbox, .split, .line')) {

        const height = Math.min(
          20, parseFloat(el.style.minHeight) || 0
        ) * CM;

        const stack = await convertChildren(el, width - 10);

        if (el.matches('.line')) {
          return {
            canvas: [{
              type: 'line',
              x1: 0,
              y1: height,
              x2: width,
              y2: height,
              lineWidth: 0.5
            }],
            margin: [0, 3, 0, 5]
          };
        }

        const split = el.matches('.split');

        return {
          table: {
            widths: split ? ['*', '*'] : ['*'],
            heights: Math.max(12, height),
            body: [split
              ? ['Operación', 'Respuesta']
              : [{stack: stack.length ? stack : ['']}]]
          },
          margin: [0, 4, 0, 4]
        };
      }

      if (el.matches('li')) {
        return {
          stack: await convertChildren(el, width - 12),
          margin: [12, 2, 0, 2]
        };
      }

      if (el.matches('ul, ol')) {

        const entries = [];

        for (const child of el.children) {
          entries.push(await convert(child, width - 12));
        }

        return el.matches('ol')
          ? {ol: entries}
          : {ul: entries};
      }

      const stack = await convertChildren(el, width);

      if (!stack.length) return null;

      const result = {stack};

      if (el.matches('h3, h4, strong')) {
        result.bold = true;
        result.margin = [0, 8, 0, 5];
      }

      if (el.matches('.center, figcaption')) {
        result.alignment = 'center';
      }

      if (el.matches('.answer')) {
        result.color = '#7030A0';
        result.margin = [0, 4, 0, 6];
      }

      if (el.matches('.question, .exam-question-group')) {
        result.margin = [0, 5, 0, 8];
      }

      if (el.matches('.pagebreak')) {
        result.pageBreak = 'before';
      }

      return result;
    }

    const content = await convertChildren(root, available);

    const filename = [
      config.test || 'Examen',
      config.subject,
      config.level,
      show ? 'Solucionario' : ''
    ].filter(Boolean).join(' - ')
      .replace(/[\\/:*?"<>|]/g, '-') + '.pdf';

    const definition = STEMExamPDF.createDefinition(
      config, content
    );


    const settings = config.document || {};

    if (settings.showPageNumbers === false) {
      delete definition.footer;
    } else {
      definition.footer = (current, total) => ({
        text: settings.pageNumberFormat === 'simple'
          ? String(current)
          : settings.pageNumberFormat === 'page'
            ? 'Página ' + current
            : 'Página ' + current + ' de ' + total,
        alignment: ['left','center','right'].includes(
          settings.pageNumberPosition
        ) ? settings.pageNumberPosition : 'center',
        fontSize: 9,
        margin: [margin, 5, margin, 0]
      });
    }

    await new Promise((resolve, reject) => {

      try {
        pdfMake.createPdf(definition).getBlob(blob => {

          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');

          a.href = url;
          a.download = filename;

          document.body.appendChild(a);
          a.click();
          a.remove();

          setTimeout(() => URL.revokeObjectURL(url), 60000);

          resolve();
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  return {exportExam};

})();
