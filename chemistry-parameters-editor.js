'use strict';

(() => {

  const $=id=>document.getElementById(id);
  const B=window.STEMChemistryBank;
  const E=window.STEMChemistryElements;

  let current=null;
  let pending=null;
  let applied=null;

  function supported(z){
    return Boolean(
      z &&
      z.k!=='corr' &&
      z.chemistryModel?.startsWith('atomic-') &&
      B.get(z.chemistryModel) &&
      z.chemistryData
    );
  }

  function mount(){

    if($('chemParameters')) return;

    const panel=document.createElement('fieldset');

    panel.id='chemParameters';
    panel.hidden=true;

    panel.innerHTML=`
      <legend>Parámetros de Química</legend>

      <p>Personalice los datos del ejercicio.</p>

      <label>Elemento químico
        <select id="chemParamElement"></select>
      </label>

      <label>Número másico (A)
        <select id="chemParamMass"></select>
      </label>

      <label>Número de carga (q)
        <select id="chemParamCharge"></select>
      </label>

      <div id="chemParamSummary"
           aria-live="polite"></div>

      <button type="button" id="chemParamPreview">
        Recalcular ejercicio
      </button>

      <pre id="chemParamResult"
           style="white-space:pre-wrap;overflow-wrap:anywhere"
           aria-live="polite"></pre>

      <button type="button" id="chemParamApply" disabled>
        Aplicar cambios
      </button>
    `;

    $('e_q').closest('label')?.before(panel);

    if(!panel.isConnected){
      $('editForm').prepend(panel);
    }

    $('chemParamElement').onchange=()=>{
      updateSpecies();
      invalidate();
    };

    $('chemParamMass').onchange=invalidate;
    $('chemParamCharge').onchange=invalidate;
    $('chemParamPreview').onclick=preview;
    $('chemParamApply').onclick=apply;
  }

  function allowedCharges(element){

    const id=current.chemistryModel;

    let charges=[0,...element.charges];

    if(id.endsWith('-neutral')){
      charges=charges.filter(q=>q===0);
    }

    if(
      id.endsWith('-cation') ||
      id.endsWith('-positive') ||
      id.startsWith('atomic-inverse-positive-')
    ){
      charges=charges.filter(q=>q>0);
    }

    if(
      id.endsWith('-anion') ||
      id.endsWith('-negative') ||
      id.startsWith('atomic-inverse-negative-')
    ){
      charges=charges.filter(q=>q<0);
    }

    return [...new Set(charges)];
  }

  function setOptions(id,values,selected,label){

    const select=$(id);

    select.replaceChildren();

    for(const value of values){
      select.add(new Option(
        label(value),String(value)
      ));
    }

    if(values.some(v=>String(v)===String(selected))){
      select.value=String(selected);
    }
  }

  function updateSpecies(A,q){

    const element=E.get($('chemParamElement').value);

    if(!element) return;

    setOptions(
      'chemParamMass',
      element.isotopes,
      A,
      n=>String(n)
    );

    setOptions(
      'chemParamCharge',
      allowedCharges(element),
      q,
      n=>n>0?'+'+n:String(n)
    );

    summary();
  }

  function parameters(){

    return {
      symbol:$('chemParamElement').value,
      A:Number($('chemParamMass').value),
      q:Number($('chemParamCharge').value)
    };
  }

  function summary(){

    try{

      const p=parameters();

      const z=E.species(p.symbol,p.A,p.q);

      $('chemParamSummary').textContent=
        z.notation+
        ' | Z = '+z.Z+
        ' | Protones: '+z.protons+
        ' | Neutrones: '+z.neutrons+
        ' | Electrones: '+z.electrons;

    }catch(error){

      $('chemParamSummary').textContent=error.message;

    }
  }

  function invalidate(){

    pending=null;

    $('chemParamApply').disabled=true;
    $('chemParamResult').textContent='';

    summary();
  }

  function prepare(z){

    mount();

    current=z;
    pending=null;
    applied=null;

    $('chemParameters').hidden=!supported(z);

    $('chemParamResult').textContent='';
    $('chemParamSummary').textContent='';
    $('chemParamApply').disabled=true;

    if(!supported(z)) return;

    const data=z.chemistryData;

    const elements=E.available({
      isotopes:true,
      maxZ:56
    }).filter(e=>allowedCharges(e).length);

    setOptions(
      'chemParamElement',
      elements.map(e=>e.symbol),
      data.symbol,
      symbol=>{
        const e=E.get(symbol);
        return e.Z+' — '+e.name+' ('+symbol+')';
      }
    );

    updateSpecies(data.A,data.q);
  }

  function preview(){

    pending=null;

    $('chemParamApply').disabled=true;

    try{

      if(!supported(current)){
        throw new Error('Modelo no editable.');
      }

      const data=parameters();

      E.species(data.symbol,data.A,data.q);

      const z=B.generate(current.chemistryModel,data);

      if(
        z.chemistryData?.symbol!==data.symbol ||
        z.chemistryData?.A!==data.A ||
        z.chemistryData?.q!==data.q
      ){
        throw new Error('El modelo no conserva los parámetros.');
      }

      const count=current.k==='sel'
        ?current.options.length:4;

      z.options=B.shuffle([
        z.r,
        ...z.options.filter(o=>o!==z.r)
          .slice(0,count-1)
      ]);

      pending=z;

      $('chemParamResult').textContent=
        z.q+'\n\nRespuesta: '+z.r+'\n\n'+z.s;

      $('chemParamApply').disabled=false;

    }catch(error){

      $('chemParamResult').textContent=
        'Error: '+error.message;

    }
  }

  function apply(){

    if(!pending) return;

    try{

      const z=pending;

      const development=[
        'dev','exercise','problem','restricted'
      ].includes(current.k);

      const points=Number($('e_p').value);

      let rubric=[];

      if(development){

        if(!Number.isInteger(points)||
           points<1||points>10){
          throw new Error(
            'El puntaje debe estar entre 1 y 10.'
          );
        }

        rubric=window.STEMChemistryRubrics.create(
          current.topic,points,z
        );
      }

      const conceptual=[
        'conceptual','interpretation'
      ].includes(z.chemistryKind);

      const question=z.q+(development
        ?conceptual
          ?' Justifique su respuesta.'
          :' Muestre el procedimiento correspondiente.'
        :'');

      $('e_q').value=question;
      $('e_r').value=z.r;
      $('e_s').value=z.s;
      $('e_options').value=z.options.join('\n');

      if(development){
        $('e_rubric').value=rubric.map(
          r=>r.p+' | '+r.label
        ).join('\n');
      }

      applied={...z,q:question};

      pending=null;

      $('chemParamResult').textContent=
        'Cambios aplicados. Guarde el ejercicio.';

      $('chemParamApply').disabled=true;

    }catch(error){

      $('chemParamResult').textContent=
        'Error: '+error.message;

    }
  }

  function save(z){

    if(!supported(current)) return;

    const reference=applied||current;

    const matches=
      z.q===reference.q &&
      z.r===reference.r &&
      z.s===reference.s;

    if(matches){

      z.chemistryData={
        ...reference.chemistryData
      };

    }else{

      delete z.chemistryData;
      delete z.chemistryModel;
      delete z.chemistryTopic;
      delete z.chemistryLevel;
      delete z.chemistryDifficulty;
      delete z.chemistryKind;

    }

    current=null;
    pending=null;
    applied=null;
  }

  window.STEMChemistryParametersEditor=
    Object.freeze({prepare,save,supported});

})();
