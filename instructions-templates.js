'use strict';

(() => {
  const R = window.STEMInstructions;

  function template(subject) {
    const lines = [
      'Conteste la prueba con lapicero de tinta azul o negro. Si contesta con lápiz o utiliza corrector, no tiene derecho a reclamos.',
      'La prueba es totalmente individual y debe responder en los espacios designados para ello.',
      'Escriba con letra legible. Lo que no se entiende no será calificado.',
      'Se permite el uso de calculadora científica durante la aplicación de la prueba.'
    ];

    if (['Química','Ciencias'].includes(subject)) {
      lines.push(
        'Se permite el uso de la tabla periódica que se adjunta a la prueba.'
      );
    }

    if (['Física','Ciencias'].includes(subject)) {
      lines.push(
        'Muestre los procedimientos y exprese los resultados con las unidades correspondientes.'
      );
    }

    if (subject === 'Matemática') {
      lines.push(
        'Muestre los procedimientos cuando se soliciten.'
      );
    }

    lines.push(
      ['Química','Ciencias'].includes(subject)
        ? 'No se permite el uso de dispositivos electrónicos, tablas periódicas adicionales ni otros recursos no autorizados.'
        : 'No se permite el uso de dispositivos electrónicos ni otros recursos no autorizados.',
      'Confíe en lo que usted sabe.',
      'Revise que la prueba esté completa.'
    );

    return '<ul>' + lines.map(
      line => '<li>' + R.fromText(line) + '</li>'
    ).join('') + '</ul>';
  }

  function init() {
    const field = document.getElementById('instructions');
    const container = field.nextElementSibling;

    if (!container?.classList.contains('stem-rich-container')) {
      return;
    }

    const toolbar = document.createElement('div');
    toolbar.className = 'stem-rich-toolbar';

    const select = document.createElement('select');

    select.add(new Option('Seleccionar plantilla', ''));

    for (const subject of ['Matemática','Física','Química','Ciencias']) {
      select.add(new Option(subject, subject));
    }

    const apply = document.createElement('button');
    apply.type = 'button';
    apply.textContent = 'Usar plantilla';

    apply.onclick = () => {
      if (!select.value) return;

      if (field.value.trim() &&
          !confirm('¿Reemplazar las instrucciones actuales?')) {
        return;
      }

      field.value = R.encode(template(select.value));
      R.refresh('instructions');

      field.dispatchEvent(
        new Event('input', { bubbles: true })
      );
    };

    toolbar.append(select, apply);

    const key = 'stem-instruction-templates-v1';

    function readTemplates() {
      try {
        const data = JSON.parse(
          localStorage.getItem(key) || '[]'
        );

        return Array.isArray(data)
          ? data.filter(t =>
              t &&
              typeof t.name === 'string' &&
              typeof t.value === 'string'
            )
          : [];
      } catch {
        return [];
      }
    }

    function writeTemplates(data) {
      try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
      } catch {
        alert('No se pudieron guardar las plantillas.');
        return false;
      }
    }

    const custom = document.createElement('select');

    function refreshTemplates() {
      custom.replaceChildren(
        new Option('Mis plantillas', '')
      );

      readTemplates().forEach((t, i) => {
        custom.add(new Option(t.name, String(i)));
      });
    }

    function button(label, action) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.onclick = action;
      return b;
    }

    const saveCustom = button('Guardar plantilla', () => {
      if (!R.plain(field.value).trim()) {
        return alert('Escriba las instrucciones primero.');
      }

      const name = prompt('Nombre de la plantilla:')?.trim();

      if (!name) return;

      const data = readTemplates();
      const index = data.findIndex(t => t.name === name);

      if (index >= 0 &&
          !confirm('¿Reemplazar esta plantilla?')) return;

      const entry = {
        name,
        value: R.encode(R.render(field.value))
      };

      if (index >= 0) data[index] = entry;
      else data.push(entry);

      if (writeTemplates(data)) {
        refreshTemplates();
        custom.value = String(index >= 0
          ? index : data.length - 1);
      }
    });

    const loadCustom = button('Cargar plantilla', () => {
      if (custom.value === '') return;

      const t = readTemplates()[Number(custom.value)];

      if (!t) return;

      if (!confirm('¿Reemplazar las instrucciones actuales?')) {
        return;
      }

      field.value = R.encode(R.render(t.value));
      R.refresh('instructions');

      field.dispatchEvent(
        new Event('input', { bubbles: true })
      );
    });

    const deleteCustom = button('Eliminar plantilla', () => {
      if (custom.value === '') return;

      const data = readTemplates();
      const i = Number(custom.value);

      if (!data[i]) return;

      if (!confirm('¿Eliminar ' + data[i].name + '?')) return;

      data.splice(i, 1);

      if (writeTemplates(data)) refreshTemplates();
    });

    refreshTemplates();

    const personal = document.createElement('div');
    personal.className = 'stem-rich-toolbar';

    personal.append(
      custom, saveCustom, loadCustom, deleteCustom
    );

    container.prepend(personal);

    container.prepend(toolbar);
  }

  window.STEMInstructionTemplates = Object.freeze({
    template,
    init
  });
})();
