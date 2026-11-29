(function(){

  'use strict';

  const P = window.STEMHydrostaticsParameters;
  const C = window.STEMHydrostaticsCustom;
  const H = window.STEMHydrostaticsBank;

  const $ = id => document.getElementById(id);

  let current = null;
  let pending = null;
  let previewItem = null;

  function install(){

    if($('hydrostaticsParametersPanel')) return;

    const panel = document.createElement('fieldset');

    panel.id = 'hydrostaticsParametersPanel';
    panel.hidden = true;

    panel.innerHTML = `

      <legend>Parámetros de hidrostática</legend>

      <p id="hp_topic"></p>

      <label>Modelo de ejercicio
        <select id="hp_model"></select>
      </label>

      <div id="hp_fields"
        style="display:grid;
        grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));
        gap:12px">
      </div>

      <p id="hp_result" aria-live="polite"></p>

      <details id="hp_preview">

        <summary>Vista previa del ejercicio</summary>

        <h4>Enunciado</h4>
        <p id="hp_question"></p>

        <h4>Procedimiento</h4>
        <div id="hp_solution"
          style="white-space:pre-wrap;
          overflow-wrap:anywhere">
        </div>


        <h4>Respuesta correcta</h4>

        <p id="hp_answer"
          style="font-weight:600">
        </p>

        <h4>Alternativas disponibles</h4>

        <ol id="hp_options"
          type="A">
        </ol>

        <div id="hp_figure_container" hidden>

          <h4>Figura del ejercicio</h4>

          <img id="hp_figure"
            alt="Representación gráfica del ejercicio"
            style="display:block;
            width:100%;
            max-width:540px;
            height:auto;
            margin:12px auto;
            border-radius:8px;
            background:#ffffff">

          <small>
            Representación esquemática,
            no necesariamente a escala.
          </small>

        </div>

      </details>

      <small>
        Utilice coma o punto decimal.
        Las unidades se indican en cada campo.
        También puede utilizar notación científica,
        por ejemplo: 2,5e-3.
      </small>

      <div style="display:flex;flex-wrap:wrap;gap:10px">

        <button type="button" id="hp_reset">
          Restablecer valores
        </button>

        <button type="button" id="hp_apply" disabled>
          Recalcular ejercicio
        </button>

      </div>

    `;

    $('e_q').closest('label').before(panel);

    $('hp_apply').onclick = apply;

    $('hp_model').onchange = ()=>{

      buildFields();
      preview();

    };

    $('hp_fields').addEventListener(
      'input',preview
    );

    $('hp_reset').onclick = ()=>{

      buildFields();
      preview();

    };

  }

  function buildFields(values){

    const id = $('hp_model').value;
    const model = P.get(id);

    $('hp_fields').replaceChildren();

    for(const field of model.fields){

      const label = document.createElement('label');

      label.textContent = field.label+
        (field.unit ? ' ('+field.unit+')' : '');

      const input = document.createElement('input');

      input.id = 'hp_field_'+field.key;
      input.type = 'text';
      input.inputMode = 'decimal';
      input.autocomplete = 'off';

      input.value = C.exact(
        values?.[field.key] ?? field.value
      );

      const limits = [];

      if(!field.signed){

        limits.push(
          field.nonnegative
            ? 'Valor mayor o igual que cero.'
            : 'Valor mayor que cero.'
        );

      }

      if(field.min!==undefined){

        limits.push(
          'Mínimo: '+C.exact(field.min)
        );

      }

      if(field.max!==undefined){

        limits.push(
          'Máximo: '+C.exact(field.max)
        );

      }

      input.title = limits.join(' ');

      label.appendChild(input);

      $('hp_fields').appendChild(label);

    }

  }

  function read(){

    const id = $('hp_model').value;
    const model = P.get(id);

    const values = Object.fromEntries(

      model.fields.map(field=>[

        field.key,
        $('hp_field_'+field.key).value

      ])

    );

    return {id,values};

  }


  function validateFields(){

    const {id,values} = read();
    const model = P.get(id);

    const errors = [];

    const pattern =
      /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?$/;

    for(const field of model.fields){

      const input = $('hp_field_'+field.key);

      const raw = input.value.trim();

      let message = '';

      const value = Number(raw.replace(',','.'));

      if(!pattern.test(raw) ||
         !Number.isFinite(value)){

        message = 'Introduzca un número válido.';

      }else if(!field.signed &&
        (field.nonnegative ? value<0 : value<=0)){

        message = field.nonnegative
          ? 'El valor no puede ser negativo.'
          : 'El valor debe ser mayor que cero.';

      }else if(field.min!==undefined &&
               value<field.min){

        message = 'Valor mínimo: '+C.exact(field.min);

      }else if(field.max!==undefined &&
               value>field.max){

        message = 'Valor máximo: '+C.exact(field.max);

      }

      input.setAttribute(
        'aria-invalid',
        message ? 'true' : 'false'
      );

      input.style.borderColor =
        message ? '#dc2626' : '';

      if(message){

        errors.push(field.label+': '+message);

      }

    }

    if(errors.length){

      throw new Error(errors.join('\n'));

    }

    return {

      id,
      values:P.validate(id,values)

    };

  }


  function clearPreview(){

    previewItem = null;

    $('hp_question').textContent = '';
    $('hp_solution').textContent = '';
    $('hp_answer').textContent = '';

    $('hp_options').replaceChildren();

    $('hp_figure').removeAttribute('src');

    $('hp_figure_container').hidden = true;

    $('hp_preview').hidden = true;

  }

  function renderPreview(z){

    previewItem = null;

    const count = current.k === 'sel'
      ? (current.options?.length === 4 ? 4 : 3)
      : 4;

    const options = window.STEMPhysicsBank.shuffle([

      z.r,

      ...z.options.filter(
        option => option !== z.r
      ).slice(0,count-1)

    ]);

    z = {...z,options};

    $('hp_question').textContent = z.q;

    $('hp_solution').textContent = z.s;

    $('hp_answer').textContent = z.r;

    $('hp_options').replaceChildren();

    for(const option of z.options){

      const li = document.createElement('li');

      li.textContent = option;

      if(option===z.r){

        li.style.fontWeight = '600';
        li.style.color = '#0d9488';

      }

      $('hp_options').appendChild(li);

    }

    const image = $('hp_figure');
    const container = $('hp_figure_container');

    image.removeAttribute('src');
    container.hidden = true;

    if(z.hydrostaticsData){

      const F = window.STEMHydrostaticsFigures;

      if(!F){

        throw new Error(
          'Motor de figuras no disponible.'
        );

      }

      const {type,data} = z.hydrostaticsData;

      const generated = F.attach(z,type,data);

      image.src = generated.image;

      previewItem = generated;

      container.hidden = false;

    }

    if(!previewItem){

      previewItem = {
        ...z,
        image:'',
        figures:[]
      };

    }

    $('hp_preview').hidden = false;

  }

  function preview(){

    if(!current) return null;

    const result = $('hp_result');

    $('hp_apply').disabled = true;

    result.style.whiteSpace = 'pre-wrap';

    try{

      const {id,values} = validateFields();

      const z = C.create(id,values);

      result.textContent =
        'Respuesta calculada: '+z.r;

      result.style.color = '';

      renderPreview(z);

      $('hp_apply').disabled = false;

      return z;

    }catch(error){

      result.textContent = error.message;
      result.style.color = '#dc2626';

      clearPreview();

      return null;

    }

  }

  function prepare(z){

    current = null;
    pending = null;
    previewItem = null;

    const panel = $('hydrostaticsParametersPanel');

    if(!panel) return;

    const models = P.models().filter(model=>

      model.topic===z.topic &&
      C.has(model.id)

    );

    panel.hidden =
      !models.length || z.k==='corr';

    if(panel.hidden) return;

    current = z;

    $('hp_topic').textContent = z.topic;

    $('hp_model').replaceChildren();

    for(const model of models){

      const option = document.createElement('option');

      option.value = model.id;
      option.textContent = model.label;

      $('hp_model').appendChild(option);

    }

    const saved = z.hydrostaticsParameters;

    const restored = saved &&
      models.some(model=>model.id===saved.model);

    if(restored){

      $('hp_model').value = saved.model;

      buildFields(saved.values);

    }else{

      $('hp_model').value = models[0].id;

      buildFields();

    }

    const generated = preview();

    if(generated && !restored){

      $('hp_result').textContent =
        'Valores iniciales de referencia. '+
        'Respuesta calculada: '+generated.r;

    }

  }


  function automaticSource(z){

    if(!z?.hydrostaticsData) return '';

    if(z.hydrostaticsFigureSrc){
      return z.hydrostaticsFigureSrc;
    }

    const F = window.STEMHydrostaticsFigures;

    if(!F) return '';

    try{

      const {type,data} = z.hydrostaticsData;
      const src = F.create(type,data);

      return questionFigures(z).some(
        figure=>figure.src===src
      ) ? src : '';

    }catch(error){

      return '';

    }

  }

  function apply(){

    if(!current) return;

    try{

      const {id,values} = validateFields();

      const cached = previewItem?.hydrostaticsParameters;

      const matches = cached &&
        cached.model===id &&
        Object.keys(values).every(
          key=>values[key]===cached.values[key]
        );

      if(!matches){

        if(!preview()) return;

      }

      const z = previewItem;

      if(!z || z.topic!==current.topic){

        throw new Error('Tema incompatible.');

      }

      const development = [

        'dev',
        'exercise',
        'problem',
        'restricted'

      ].includes(current.k);

      const options = [...z.options];

      const points = Number($('e_p').value);

      let rubric = [];

      if(development){

        if(!Number.isInteger(points) ||
           points<1 || points>10){

          throw new Error(
            'El puntaje debe ser un entero entre 1 y 10.'
          );

        }

        rubric = window.STEMHydrostaticsRubrics.create(

          z.topic,
          points,
          z

        );

      }

      const question = z.q +

        (development
          ? ' Muestre el procedimiento correspondiente.'
          : '');

      const previousSource = pending
        ? pending.figureSrc
        : automaticSource(current);

      const previousFigures = draftFigures.map(
        figure=>({...figure})
      );

      const automaticIndex = previousSource
        ? previousFigures.findIndex(
            figure=>figure.src===previousSource
          )
        : -1;

      const previousAutomatic = automaticIndex>=0
        ? previousFigures[automaticIndex]
        : null;

      const retained = previousFigures.filter(
        figure=>!previousSource ||
          figure.src!==previousSource
      );

      const generated = (z.figures || []).map(
        figure=>({
          ...figure,
          ...(previousAutomatic ? {
            width:previousAutomatic.width,
            align:previousAutomatic.align,
            caption:previousAutomatic.caption
          } : {})
        })
      );

      if(retained.length+generated.length>8){

        throw new Error(
          'Máximo de ocho figuras por pregunta.'
        );

      }

      retained.splice(
        automaticIndex>=0
          ? automaticIndex : 0,
        0,
        ...generated
      );

      openFigureManager({
        ...z,
        figures:retained
      });

      $('e_q').value = question;
      $('e_r').value = z.r;
      $('e_s').value = z.s;

      $('e_options').value = options.join('\n');

      $('e_rubric').value = rubric.map(

        r=>r.p+' | '+r.label

      ).join('\n');

      $('e_image').value = '';
      $('e_remove').checked = false;

      pending = {

        parameters:z.hydrostaticsParameters,
        figureData:z.hydrostaticsData,
        figureSrc:z.image,

        q:question,
        r:z.r,
        s:z.s

      };

      $('hp_result').textContent =

        'Ejercicio recalculado. Respuesta: '+

        z.r+

        '. Aplicá los cambios para guardar.';

      $('hp_result').style.color = '';

    }catch(error){

      $('hp_result').textContent = error.message;
      $('hp_result').style.color = '#dc2626';

    }

  }


  function save(z){

    if(!current) return;

    const applied = pending &&

      z.q===pending.q &&
      z.r===pending.r &&
      z.s===pending.s;

    if(applied){

      z.hydrostaticsParameters = {

        model:pending.parameters.model,

        values:{
          ...pending.parameters.values
        }

      };

      const matchingFigure =

        pending.figureData &&
        pending.figureSrc &&
        z.figures?.some(
          figure=>figure.src===pending.figureSrc
        );

      if(matchingFigure){

        z.hydrostaticsFigureSrc =
          pending.figureSrc;

        z.hydrostaticsData = {

          type:pending.figureData.type,

          data:{
            ...pending.figureData.data
          }

        };

      }else{

        delete z.hydrostaticsData;
        delete z.hydrostaticsFigureSrc;

      }

      return;

    }

    const changed =

      z.q!==current.q ||
      z.r!==current.r ||
      z.s!==current.s;

    if(changed || pending){

      const sources = new Set([

        automaticSource(current),
        pending?.figureSrc

      ].filter(Boolean));

      z.figures = questionFigures(z).filter(
        figure=>!sources.has(figure.src)
      );

      z.image = z.figures[0]?.src || '';

      delete z.hydrostaticsParameters;
      delete z.hydrostaticsData;
      delete z.hydrostaticsFigureSrc;

      return;

    }

    if(z.hydrostaticsData){

      const originalImage = automaticSource(current);

      const matchingFigure =

        originalImage &&
        z.figures?.some(
          figure=>figure.src===originalImage
        );

      if(matchingFigure){

        z.hydrostaticsFigureSrc = originalImage;

      }else{

        delete z.hydrostaticsData;
        delete z.hydrostaticsFigureSrc;

      }

    }

  }

  window.STEMHydrostaticsEditor = Object.freeze({

    prepare,
    save

  });

  window.addEventListener('load',install);

})();
