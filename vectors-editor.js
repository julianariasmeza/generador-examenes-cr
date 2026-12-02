'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const V = window.STEMVectors;
  const B = window.STEMPhysicsBank;

  let current = null;
  let pending = null;

  function install(){
    const panel = document.createElement('fieldset');

    panel.id = 'vectorParametersPanel';
    panel.hidden = true;

    panel.innerHTML = `
      <legend>Parámetros del sistema vectorial</legend>

      <p class="hint">
        Modificá las fuerzas y recalculá el ejercicio.
      </p>

      <label>Cantidad de fuerzas
        <select id="vp_count">
          <option value="3">3 fuerzas</option>
          <option value="4">4 fuerzas</option>
          <option value="5">5 fuerzas</option>
        </select>
      </label>

      <div id="vp_fields" class="grid"></div>

      <label>Incógnita
        <select id="vp_target">
          <option value="both">Magnitud y dirección</option>
          <option value="magnitude">Magnitud resultante</option>
          <option value="x">Componente horizontal</option>
          <option value="y">Componente vertical</option>
          <option value="angle">Dirección angular</option>
          <option value="equilibrium">Fuerza equilibrante</option>
        </select>
      </label>

      <p class="hint">
        Ángulos desde +x en sentido antihorario.
      </p>

      <p id="vp_result" aria-live="polite"></p>

      <button type="button" id="vp_apply" class="primary">
        Recalcular ejercicio
      </button>

      <p class="hint">
        Aplicá los cambios de la pregunta para guardar.
      </p>
    `;

    $('e_q').closest('label').before(panel);

    $('vp_count').onchange = () => {
      const old = readVectors();
      fields(old);
      preview();
    };

    panel.addEventListener('input',preview);
    panel.addEventListener('change',preview);

    $('vp_apply').onclick = apply;
  }

  function fields(vectors){
    const count = Number($('vp_count').value);

    $('vp_fields').innerHTML =
      Array.from({length:count},(_,i)=>{
        const v = vectors[i] || {
          F:80,
          a:i*60
        };

        return `
          <label>F${i+1} (N)
            <input type="number"
              id="vp_f${i}"
              min="1"
              max="100000"
              step="any"
              value="${v.F}">
          </label>

          <label>Ángulo F${i+1} (°)
            <input type="number"
              id="vp_a${i}"
              min="0"
              max="359.99"
              step="any"
              value="${v.a}">
          </label>
        `;
      }).join('');
  }

  function readVectors(){
    return Array.from(
      $('vp_fields').querySelectorAll(
        'input[id^="vp_f"]'
      )
    ).map((input,i)=>({
      F:input.valueAsNumber,
      a:$('vp_a'+i).valueAsNumber
    }));
  }

  function read(){
    return {
      vectors:readVectors(),
      target:$('vp_target').value,
      level:window.STEMVectorRubrics
        .parameters(current)?.level || 2
    };
  }

  function fmt(n){
    return (Math.abs(n)<0.005?0:n)
      .toFixed(2).replace('.',',');
  }

  function preview(){
    if(!current) return;

    try{
      const data=read();
      const z=V.calculate(data.vectors);

      if(z.theta===null &&
         ['both','angle','equilibrium']
           .includes(data.target)){
        throw new Error(
          'La resultante nula no tiene dirección definida.'
        );
      }

      $('vp_result').textContent =
        `Rx = ${fmt(z.x)} N | `+
        `Ry = ${fmt(z.y)} N | `+
        `R = ${fmt(z.R)} N | `+
        (z.theta===null
          ? 'Sin dirección definida'
          : `θ = ${fmt(z.theta)}°`);

      $('vp_apply').disabled=false;

    }catch(error){
      $('vp_result').textContent=error.message;
      $('vp_apply').disabled=true;
    }
  }

  function prepare(z){
    current=null;
    pending=null;

    const compatible =
      z.topic==='Vectores' &&
      z.k!=='corr';

    $('vectorParametersPanel').hidden=!compatible;

    if(!compatible) return;

    current=z;

    const figureData = (z.figures || [])
      .find(f => Array.isArray(f.vectorData));

    const data=z.vectorParameters ||
      figureData?.vectorParameters || {
      vectors:[
        {F:80,a:0},
        {F:110,a:50},
        {F:70,a:150}
      ],
      target:'both',
      level:2
    };

    $('vp_count').value=data.vectors.length;
    $('vp_target').value=data.target;

    fields(data.vectors);
    preview();

    if(!z.vectorParameters && !figureData?.vectorParameters){
      $('vp_result').textContent =
        'Valores de referencia. Recalcular sustituirá el ejercicio original.';
    }
  }

  function apply(){
    if(!current) return;

    try{
      const z=V.create(read());

      const count=current.options.length===4
        ?4:3;

      const options=B.shuffle([
        z.r,
        ...z.options.filter(x=>x!==z.r)
          .slice(0,count-1)
      ]);

      const development=[
        'dev','exercise','problem','restricted'
      ].includes(current.k);

      $('e_q').value=z.q+
        (development
          ?' Muestre el procedimiento correspondiente.'
          :'');

      $('e_r').value=z.r;
      $('e_s').value=z.s;
      $('e_options').value=options.join('\n');

      const points=Number($('e_p').value);

      if(development &&
         Number.isInteger(points) &&
         points>=1 && points<=10){

        $('e_rubric').value=
          window.STEMVectorRubrics
            .create(points)
            .map(r=>r.p+' | '+r.label)
            .join('\n');
      }


      openFigureManager(z);

      $('e_image').value='';
      $('e_remove').checked=false;

      pending={
        parameters:z.vectorParameters,
        src:z.image,
        q:$('e_q').value,
        r:$('e_r').value,
        s:$('e_s').value
      };

      $('vp_result').textContent =
        'Ejercicio recalculado. Respuesta: '+z.r;

    }catch(error){
      alert(error.message);
    }
  }

  function save(z){
    if(!current) return;

    if(pending &&
       z.q===pending.q &&
       z.r===pending.r &&
       z.s===pending.s){

      z.vectorParameters=pending.parameters;

      for(const f of z.figures||[]){
        if(f.src===pending.src){
          f.vectorData=pending.parameters.vectors;
          f.vectorParameters=pending.parameters;
        }
      }

    }else if(
      z.q!==current.q ||
      z.r!==current.r ||
      z.s!==current.s
    ){
      delete z.vectorParameters;

      for(const f of z.figures||[]){
        delete f.vectorData;
        delete f.vectorParameters;
      }
    }
  }

  window.STEMVectorsEditor=Object.freeze({
    prepare,save
  });

  window.addEventListener('load',install);

})();
