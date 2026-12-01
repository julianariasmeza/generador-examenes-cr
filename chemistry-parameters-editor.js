'use strict';

(() => {

  const $=id=>document.getElementById(id);
  const B=window.STEMChemistryBank;
  const E=window.STEMChemistryElements;

  let current=null;
  let pending=null;
  let applied=null;

  function atomic(z){
    return Boolean(
      z &&
      z.k!=='corr' &&
      z.chemistryModel?.startsWith('atomic-') &&
      B.get(z.chemistryModel) &&
      z.chemistryData
    );
  }

  function supported(z){
    return Boolean(
      z && z.k!=='corr' &&
      B.get(z.chemistryModel) &&
      z.chemistryData &&
      (
        atomic(z) ||
        /^average-mass-[2-5]-isotopes-/.test(z.chemistryModel) ||
        /^electron-(complete|abbreviated)-[0-9]+$/.test(z.chemistryModel) ||
        /^quantum-last-electron-/.test(z.chemistryModel) ||
        z.chemistryModel.startsWith('quantitative-') ||
        /^organic-(alkane|alkene|alkyne)-mass-/.test(z.chemistryModel)
      )
    );
  }

  const labels={
    n:'Cantidad base de sustancia (mol)',
    mol:'Cantidad de sustancia (mol)',
    p:'Porcentaje de concentración (%)',
    total:'Cantidad total de disolución',
    C:'Concentración (mol/L)',
    V:'Volumen de disolución (L)',
    C2:'Concentración final (mol/L)',
    k:'Factor de dilución',
    V1:'Volumen inicial (mL)'
  };

  function field(key,label,value){

    const wrapper=document.createElement('label');
    wrapper.textContent=label;

    const input=document.createElement('input');

    input.type='text';
    input.inputMode='decimal';
    input.dataset.chemKey=key;
    input.value=String(value).replace('.',',');
    input.oninput=invalidate;

    wrapper.append(input);

    $('chemGenericFields').append(wrapper);
  }

  function genericFields(z){

    const box=$('chemGenericFields');
    box.replaceChildren();

    const data=z.chemistryData;

    if(Array.isArray(data.masses)){

      data.masses.forEach((m,i)=>{
        field(
          'mass-'+i,
          'Masa del isótopo '+(i+1)+' (u)',
          m
        );

        field(
          'abundance-'+i,
          'Abundancia del isótopo '+(i+1)+' (%)',
          data.abundances[i]
        );
      });

      return;
    }

    if(data.symbol){

      const label=document.createElement('label');
      label.textContent='Elemento químico';

      const select=document.createElement('select');
      select.dataset.chemKey='symbol';

      const min=z.chemistryModel.startsWith(
        'electron-abbreviated-'
      )?3:1;

      for(const e of window.STEMElectronConfig.elements()){
        if(e.Z>=min){
          select.add(new Option(
            e.Z+' — '+e.name+' ('+e.symbol+')',
            e.symbol
          ));
        }
      }

      select.value=data.symbol;
      select.onchange=invalidate;

      label.append(select);
      box.append(label);

      return;
    }

    for(const [key,value] of Object.entries(data)){

      let label=labels[key]||key;

      if(key==='total'){
        label=z.topic==='Porcentaje masa/masa'
          ?'Masa total de disolución (g)'
          :'Volumen total de disolución (mL)';
      }

      field(key,label,value);
    }
  }

  function genericParameters(){

    const data=structuredClone(current.chemistryData);

    for(const input of $('chemGenericFields')
      .querySelectorAll('[data-chem-key]')){

      const key=input.dataset.chemKey;

      if(key==='symbol'){
        data.symbol=input.value;
        continue;
      }

      const raw=input.value.trim().replace(',','.');

      if(!raw || !Number.isFinite(Number(raw))){
        throw new Error('Introduzca valores numéricos válidos.');
      }

      const value=Number(raw);

      if(key.startsWith('mass-')){
        data.masses[Number(key.split('-')[1])]=value;
      }else if(key.startsWith('abundance-')){
        data.abundances[Number(key.split('-')[1])]=value;
      }else{
        data[key]=value;
      }
    }

    return data;
  }

  function sameParameters(actual,expected){

    if(!actual)return false;

    return Object.keys(expected).every(key=>{
      if(Array.isArray(expected[key])){
        return JSON.stringify(actual[key])===
          JSON.stringify(expected[key]);
      }

      return actual[key]===expected[key];
    });
  }

  function mount(){

    if($('chemParameters')) return;

    const panel=document.createElement('fieldset');

    panel.id='chemParameters';
    panel.hidden=true;

    panel.innerHTML=`
      <legend>Parámetros de Química</legend>

      <p>Personalice los datos del ejercicio.</p>

      <div id="chemAtomicFields">
      <label>Elemento químico
        <select id="chemParamElement"></select>
      </label>

      <label>Número másico (A)
        <select id="chemParamMass"></select>
      </label>

      <label>Número de carga (q)
        <select id="chemParamCharge"></select>
      </label>

      </div>

      <div id="chemGenericFields" hidden></div>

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

    if(!atomic(current)){
      return genericParameters();
    }

    return {
      symbol:$('chemParamElement').value,
      A:Number($('chemParamMass').value),
      q:Number($('chemParamCharge').value)
    };
  }

  function summary(){

    if(!atomic(current)){
      $('chemParamSummary').textContent=
        'Modifique los datos y recalcule el ejercicio.';
      return;
    }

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

    $('chemAtomicFields').hidden=!atomic(z);
    $('chemGenericFields').hidden=atomic(z);

    if(!atomic(z)){
      genericFields(z);
      summary();
      return;
    }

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

      if(atomic(current)){
        E.species(data.symbol,data.A,data.q);
      }

      const z=B.generate(current.chemistryModel,data);

      if(!sameParameters(z.chemistryData,data)){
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
