'use strict';

/* Exam STEM CR 2.8.5.0
   Motor de exportación directa a PDF */

window.STEMExamPDF = (() => {

  const CM = 72 / 2.54;

  const PAPERS = {
    'Carta': [612, 792],
    'Legal': [612, 1008],
    'Oficio': [612, 936],
    'Doble carta': [792, 1224]
  };

  function pageSize(paper, orientation) {

    const size = [...(PAPERS[paper] || PAPERS.Carta)];

    if (orientation === 'Horizontal') {
      size.reverse();
    }

    return {
      width: size[0],
      height: size[1]
    };
  }

  function pageFooter(settings, margin) {

    if (settings.showPageNumbers === false) {
      return undefined;
    }

    const alignment = ['left', 'center', 'right']
      .includes(settings.pageNumberPosition)
      ? settings.pageNumberPosition
      : 'center';

    return (currentPage, pageCount) => {

      const formats = {
        simple: String(currentPage),
        page: `Página ${currentPage}`,
        total: `Página ${currentPage} de ${pageCount}`
      };

      return {
        text: formats[settings.pageNumberFormat]
          || formats.total,
        alignment,
        fontSize: 9,
        color: '#333333',
        margin: [margin, 10, margin, 0]
      };
    };
  }

  function createDefinition(c, content) {

    const settings = c.document || {};

    const value = Number(c.margin);

    const margin = Number.isFinite(value) && value >= 0
      ? value * CM
      : 1.5 * CM;

    const bottom = settings.showPageNumbers === false
      ? margin
      : Math.max(margin, 30);

    return {
      pageSize: pageSize(c.paper, c.orientation),

      pageMargins: [
        margin,
        margin,
        margin,
        bottom
      ],

      defaultStyle: {
        font: 'Roboto',
        fontSize: Number(c.font) || 11,
        color: '#111111'
      },

      info: {
        title: c.test || 'Examen',
        author: c.teacher || 'Exam STEM CR',
        subject: c.subject || '',
        creator: 'Exam STEM CR'
      },

      footer: pageFooter(settings, margin),

      content
    };
  }

  function download(c, content, filename) {

    if (!window.pdfMake) {
      throw new Error('Motor PDF no disponible.');
    }

    const definition = createDefinition(c, content);

    window.pdfMake
      .createPdf(definition)
      .download(filename || 'Examen.pdf');
  }

  function test() {

    const c = {
      paper: 'Carta',
      orientation: 'Vertical',
      margin: 1.5,
      font: 11,
      test: 'Prueba del motor PDF',
      document: {
        showPageNumbers: true,
        pageNumberFormat: 'total',
        pageNumberPosition: 'center'
      }
    };

    const content = Array.from(
      { length: 3 },
      (_, i) => ({
        stack: [
          {
            text: 'EXAM STEM CR',
            fontSize: 18,
            bold: true,
            alignment: 'center',
            color: '#0F172A'
          },
          {
            text: 'Prueba de exportación directa',
            alignment: 'center',
            margin: [0, 10, 0, 20]
          },
          {
            text: `Contenido de la página ${i + 1}`,
            bold: true
          },
          {
            text: 'Matemática, Física y Química.',
            margin: [0, 10, 0, 10]
          },
          {
            text: 'Este texto debe poder seleccionarse.'
          }
        ],
        ...(i > 0 ? { pageBreak: 'before' } : {})
      })
    );

    download(c, content, 'Prueba-Exam-STEM-CR.pdf');
  }

  return {
    pageSize,
    pageFooter,
    createDefinition,
    download,
    test
  };

})();
