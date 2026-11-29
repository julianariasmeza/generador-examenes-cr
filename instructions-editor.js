'use strict';

(() => {
  const allowed = new Set([
    'P','DIV','BR','B','STRONG','I','EM','U',
    'UL','OL','LI','SPAN'
  ]);

  const blocked = new Set([
    'SCRIPT','STYLE','IFRAME','OBJECT','EMBED',
    'SVG','MATH','IMG','LINK','META','TEMPLATE'
  ]);

  function escape(value) {
    const node = document.createElement('div');
    node.textContent = String(value ?? '');
    return node.innerHTML;
  }

  function sanitize(html) {
    const source = document.createElement('template');
    source.innerHTML = String(html ?? '');

    const output = document.createElement('div');

    function copy(node, parent) {
      if (node.nodeType === 3) {
        parent.appendChild(
          document.createTextNode(node.textContent)
        );
        return;
      }

      if (node.nodeType !== 1) return;
      if (blocked.has(node.tagName)) return;

      let target = parent;

      if (allowed.has(node.tagName)) {
        target = document.createElement(
          node.tagName.toLowerCase()
        );

        parent.appendChild(target);
      }

      const align = node.style?.textAlign ||
        node.getAttribute('align');

      if (target !== parent &&
          ['left','center','right','justify'].includes(align)) {
        target.style.textAlign = align;
      }

      const styles = [
        [
          node.style?.fontWeight === 'bold' ||
          Number(node.style?.fontWeight) >= 600,
          'strong'
        ],
        [node.style?.fontStyle === 'italic', 'em'],
        [
          (node.style?.textDecoration || '')
            .includes('underline'),
          'u'
        ]
      ];

      for (const [active, tag] of styles) {
        if (active) {
          const wrapper = document.createElement(tag);
          target.appendChild(wrapper);
          target = wrapper;
        }
      }

      for (const child of node.childNodes) {
        copy(child, target);
      }
    }

    for (const node of source.content.childNodes) {
      copy(node, output);
    }

    return output.innerHTML;
  }

  function fromText(value) {
    return escape(value).replace(/\r?\n/g, '<br>');
  }

  function render(value) {
    const text = String(value ?? '');

    return text.startsWith('STEM-RICH:')
      ? sanitize(text.slice(10))
      : fromText(text);
  }

  function encode(html) {
    return 'STEM-RICH:' + sanitize(html);
  }

  function plain(value) {
    const box = document.createElement('div');
    box.innerHTML = render(value);

    return box.textContent || '';
  }

  function mount(textarea) {
    if (!textarea || textarea.dataset.richMounted) return;

    textarea.dataset.richMounted = '1';

    const container = document.createElement('div');
    container.className = 'stem-rich-container';

    const toolbar = document.createElement('div');
    toolbar.className = 'stem-rich-toolbar';

    const editor = document.createElement('div');
    editor.className = 'stem-rich-editor';
    editor.contentEditable = 'true';
    editor.setAttribute('role', 'textbox');
    editor.setAttribute('aria-multiline', 'true');
    editor.setAttribute('aria-label', 'Editar instrucciones');
    editor.innerHTML = render(textarea.value);

    function sync() {
      textarea.value = encode(editor.innerHTML);

      textarea.dispatchEvent(
        new Event('input', { bubbles: true })
      );
    }

    const commands = [
      ['B','bold','Negrita'],
      ['I','italic','Cursiva'],
      ['U','underline','Subrayado'],
      ['• Lista','insertUnorderedList','Viñetas'],
      ['1. Lista','insertOrderedList','Numeración'],
      ['Izq.','justifyLeft','Alinear a la izquierda'],
      ['Centro','justifyCenter','Centrar'],
      ['Der.','justifyRight','Alinear a la derecha'],
      ['Just.','justifyFull','Justificar'],
      ['↶','undo','Deshacer'],
      ['↷','redo','Rehacer'],
      ['Limpiar','removeFormat','Quitar formato']
    ];

    for (const [label, command, title] of commands) {
      const button = document.createElement('button');

      button.type = 'button';
      button.textContent = label;
      button.title = title;
      button.setAttribute('aria-label', title);

      if (command === 'bold') {
        button.style.fontWeight = 'bold';
      }

      if (command === 'italic') {
        button.style.fontStyle = 'italic';
      }

      if (command === 'underline') {
        button.style.textDecoration = 'underline';
      }

      button.addEventListener('mousedown', e => {
        e.preventDefault();
      });

      button.addEventListener('click', () => {
        editor.focus();
        document.execCommand(command, false, null);
        sync();
      });

      toolbar.appendChild(button);
    }

    editor.addEventListener('input', sync);

    editor.addEventListener('paste', e => {
      e.preventDefault();

      const html = e.clipboardData.getData('text/html');
      const text = e.clipboardData.getData('text/plain');

      document.execCommand(
        'insertHTML',
        false,
        html ? sanitize(html) : fromText(text)
      );

      sync();
    });

    editor.addEventListener('drop', e => {
      e.preventDefault();
    });

    container.append(toolbar, editor);
    textarea.after(container);
    textarea.hidden = true;

    textarea.addEventListener('change', () => {
      editor.innerHTML = render(textarea.value);
    });

    return editor;
  }

  function refresh(id) {
    const textarea = document.getElementById(id);

    if (textarea) {
      textarea.dispatchEvent(new Event('change'));
    }
  }


  function latex(value, escapeTex) {
    const root = document.createElement('div');
    root.innerHTML = render(value);

    function convert(node) {
      if (node.nodeType === 3) {
        return escapeTex(node.textContent);
      }

      if (node.nodeType !== 1) return '';

      const content = [...node.childNodes]
        .map(convert).join('');

      let result;

      switch (node.tagName) {
        case 'B':
        case 'STRONG':
          result = '\\textbf{' + content + '}';
          break;

        case 'I':
        case 'EM':
          result = '\\textit{' + content + '}';
          break;

        case 'U':
          result = '\\underline{' + content + '}';
          break;

        case 'BR':
          result = '\\par\n';
          break;

        case 'UL':
          result = '\n\\begin{itemize}\n' +
            content + '\\end{itemize}\n';
          break;

        case 'OL':
          result = '\n\\begin{enumerate}\n' +
            content + '\\end{enumerate}\n';
          break;

        case 'LI':
          result = '\\item ' + content + '\n';
          break;

        case 'P':
        case 'DIV':
          result = '\n' + content + '\\par\n';
          break;

        default:
          result = content;
      }

      const align = node.style.textAlign;

      const environments = {
        left: 'flushleft',
        center: 'center',
        right: 'flushright'
      };

      if (environments[align]) {
        const env = environments[align];
        result = '\n\\begin{' + env + '}\n' +
          result + '\n\\end{' + env + '}\n';
      }

      return result;
    }

    return [...root.childNodes].map(convert).join('');
  }

  window.STEMInstructions = Object.freeze({
    latex,
    sanitize,
    fromText,
    render,
    encode,
    plain,
    mount,
    refresh
  });
})();
