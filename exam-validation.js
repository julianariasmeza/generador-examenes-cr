'use strict';

window.STEMValidation = (() => {

  const normalize = value => String(value ?? '')
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ');

  const units = {
    'm': ['length', 1],
    'cm': ['length', .01],
    'mm': ['length', .001],
    'km': ['length', 1000],
    'kg': ['mass', 1],
    'g': ['mass', .001],
    'mg': ['mass', .000001],
    's': ['time', 1],
    'min': ['time', 60],
    'h': ['time', 3600],
    'm/s': ['speed', 1],
    'km/h': ['speed', 1/3.6],
    'N': ['force', 1],
    'kN': ['force', 1000],
    'Pa': ['pressure', 1],
    'kPa': ['pressure', 1000],
    'J': ['energy', 1],
    'kJ': ['energy', 1000],
    'C': ['charge', 1],
    'mC': ['charge', .001],
    'μC': ['charge', .000001],
    'nC': ['charge', 1e-9],
    'A': ['current', 1],
    'mA': ['current', .001],
    'V': ['voltage', 1],
    'mV': ['voltage', .001],
    'Ω': ['resistance', 1],
    'kΩ': ['resistance', 1000],
    'mol': ['amount', 1],
    'mmol': ['amount', .001],
    'L': ['volume', 1],
    'mL': ['volume', .001],
    'mol/L': ['molarity', 1],
    'mmol/L': ['molarity', .001],
    'g/mol': ['molar-mass', 1],
    'kg/mol': ['molar-mass', 1000],
    'moléculas': ['molecules', 1],
    'átomos': ['atoms', 1],
    'partículas': ['particles', 1]
  };

  function scalar(value) {

    let text = normalize(value)
      .replace(/−/g, '-')
      .replace(/µ/g, 'μ');

    const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';

    text = text.replace(
      /10([⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,
      (_, exponent) => '10^' + [...exponent]
        .map(c => c === '⁻' ? '-' :
          c === '⁺' ? '+' : superscripts.indexOf(c))
        .join('')
    );

    text = text.replace(
      /\s*[×·]\s*10\s*\^\s*\{?([+-]?\d+)\}?/g,
      'e$1'
    );

    const match = text.match(
      /^([+-]?\d+(?:[.,]\d+)?(?:e[+-]?\d+)?)(?:\s*\/\s*([+-]?\d+(?:[.,]\d+)?))?(?:\s*([%°a-zA-ZáéíóúÁÉÍÓÚμΩ²³/]+))?$/i
    );

    if (!match) return null;

    const number = s => Number(s.replace(',', '.'));

    let n = number(match[1]);

    if (match[2]) n /= number(match[2]);

    if (!Number.isFinite(n)) return null;

    const unit = match[3] || '';
    const conversion = units[unit] || [unit, 1];

    return {
      value: n * conversion[1],
      dimension: conversion[0]
    };
  }

  function comparable(options) {

    const parsed = options.map(scalar);

    if (!parsed.length || parsed.some(x => !x)) {
      return null;
    }

    if (!parsed.every(
      x => x.dimension === parsed[0].dimension
    )) return null;

    return parsed;
  }

  function ordered(options) {

    const parsed = comparable(options);

    if (!parsed) return [...options];

    return options.map((text, i) => ({
      text,
      value: parsed[i].value
    })).sort((a,b) => a.value - b.value)
      .map(x => x.text);
  }

  function simplify(value) {

    return String(value ?? '').replace(
      /^([+-]?\d+)[,.](\d+)(?=$|\s|[eE%°])/,
      (_, integer, decimals) => {
        const rest = decimals.replace(/0+$/, '');
        return integer + (rest ? ',' + rest : '');
      }
    );
  }

  function normalizeQuestion(z) {

    if (z.k !== 'sel' || !Array.isArray(z.options)) {
      return z;
    }

    const topic = normalize(z.topic).toLowerCase();

    if (!/notaci.n cient.fica|cifras significativas|redondeo/.test(topic)) {

      const options = z.options.map(simplify);
      const answer = simplify(z.r);

      if (new Set(options).size === options.length &&
          options.includes(answer)) {
        z.options = options;
        z.r = answer;
      }
    }

    z.options = ordered(z.options);

    return z;
  }

  function validate() {

    const errors = [];
    const warnings = [];

    if (!items.length) {
      errors.push('El examen no contiene preguntas.');
      return {errors, warnings};
    }

    errors.push(...validateTopicBlocks());

    const seen = new Map();

    items.forEach((z, i) => {

      const prefix = 'Pregunta ' + (i + 1) + ': ';
      const question = normalize(z.q);

      if (!question ||
          question === 'Escriba el enunciado aquí') {
        errors.push(prefix + 'Enunciado incompleto.');
      }

      if (!normalize(z.r)) {
        errors.push(prefix + 'Falta la respuesta correcta.');
      }

      if (!Number.isFinite(Number(z.p)) ||
          Number(z.p) <= 0) {
        errors.push(prefix + 'Puntaje inválido.');
      }

      if (z.k !== 'corr' && question) {

        const key =
          chemistryQuestionKey(z) ??
          question.toLowerCase();

        if (seen.has(key)) {
          errors.push(prefix + 'Enunciado repetido con la pregunta ' +
            seen.get(key) + '.');
        }

        seen.set(key, i + 1);
      }

      if (z.k === 'sel') {

        const options = Array.isArray(z.options)
          ? z.options.map(normalize) : [];

        if (![3,4].includes(options.length)) {
          errors.push(prefix + 'Debe tener tres o cuatro alternativas.');
        }

        if (options.some(x => !x ||
            /^Alternativa \d+$/.test(x))) {
          errors.push(prefix + 'Alternativas incompletas.');
        }

        if (new Set(options).size !== options.length) {
          errors.push(prefix + 'Alternativas repetidas.');
        }

        if (options.filter(
          x => x === normalize(z.r)
        ).length !== 1) {
          errors.push(prefix + 'Respuesta correcta no identificada de forma única.');
        }

        const parsed = comparable(options);

        if (parsed) {

          const values = parsed.map(x => x.value);

          for (let a = 0; a < values.length; a++) {
            for (let b = a + 1; b < values.length; b++) {

              const tolerance = 1e-12 *
                Math.max(Math.abs(values[a]), Math.abs(values[b]));

              if (Math.abs(values[a] - values[b]) <= tolerance) {
                errors.push(prefix + 'Alternativas numéricamente equivalentes.');
              }
            }
          }
        }
      }

      if (z.rubric?.length) {

        const sum = z.rubric.reduce(
          (a,r) => a + Number(r.p), 0
        );

        if (z.rubric.some(r =>
          !normalize(r.label) ||
          !Number.isFinite(Number(r.p)) ||
          Number(r.p) <= 0
        )) {
          errors.push(prefix + 'Rúbrica incompleta o inválida.');
        }

        if (!Number.isFinite(sum) ||
            Math.abs(sum - Number(z.p)) > 1e-8) {
          errors.push(prefix + 'La rúbrica no coincide con el puntaje.');
        }
      }

      if (!normalize(z.s) && z.k !== 'corr') {
        warnings.push(prefix + 'No tiene procedimiento o explicación.');
      }
    });

    if (config.specifications?.rows?.length) {

      const result = STEMSpecifications.validate(
        config.specifications
      );

      warnings.push(...result.errors.map(
        x => 'Tabla de especificaciones: ' + x
      ));

      warnings.push(...result.warnings);

      const comparison = specificationComparison();

      if (comparison && !comparison.matches) {
        warnings.push(
          'La tabla de especificaciones no coincide con el examen.'
        );
      }
    }

    return {
      errors: [...new Set(errors)],
      warnings: [...new Set(warnings)]
    };
  }

  function review(result = validate()) {

    const dialog = document.getElementById('reviewDialog');

    const content = document.getElementById('reviewContent');

    content.replaceChildren();

    const summary = document.createElement('div');
    summary.className = 'review-summary';

    for (const [label, count, type] of [
      ['Errores críticos', result.errors.length, 'error'],
      ['Advertencias', result.warnings.length, 'warning']
    ]) {
      const card = document.createElement('div');
      card.className = 'review-stat ' +
        (count ? type : 'success');

      const number = document.createElement('strong');
      number.textContent = count;

      const caption = document.createElement('span');
      caption.textContent = label;

      card.append(number, caption);
      summary.append(card);
    }

    content.append(summary);

    for (const [title, entries, color] of [
      ['Errores críticos', result.errors, '#FCA5A5'],
      ['Advertencias', result.warnings, '#FCD34D']
    ]) {

      if (!entries.length) continue;

      const heading = document.createElement('h3');

      heading.textContent = title;
      heading.style.color = color;

      content.append(heading);

      const list = document.createElement('ul');

      entries.forEach(message => {
        const li = document.createElement('li');
        li.textContent = message;
        list.append(li);
      });

      content.append(list);
    }

    if (!result.errors.length && !result.warnings.length) {
      const p = document.createElement('p');
      p.className = 'review-success';
      p.textContent = '✓ Examen listo para exportar.';
      content.append(p);
    }

    if (!dialog.open) dialog.showModal();
  }

  function allowExport() {

    const result = validate();

    if (result.errors.length) {
      review(result);
      say('Corregí los errores antes de exportar.');
      return false;
    }

    if (result.warnings.length) {
      return confirm(
        'El examen tiene ' + result.warnings.length +
        ' advertencias. ¿Deseás exportarlo de todas formas?'
      );
    }

    return true;
  }

  function init() {

    document.body.insertAdjacentHTML('beforeend', `
      <dialog id="reviewDialog"
        aria-labelledby="reviewTitle">

        <header class="review-header">
          <h2 id="reviewTitle">Revisión del examen</h2>
          <button type="button" class="review-close"
            aria-label="Cerrar revisión"
            onclick="this.closest('dialog').close()">
            &times;
          </button>
        </header>

        <div id="reviewContent"></div>

        <footer class="review-footer">
          <button type="button" class="review-done"
            onclick="this.closest('dialog').close()">
            Cerrar
          </button>
        </footer>

      </dialog>
    `);

    document.getElementById('reviewExam').onclick =
      () => review();
  }

  return {
    scalar, comparable, ordered, simplify,
    normalizeQuestion, validate, review,
    allowExport, init
  };

})();
