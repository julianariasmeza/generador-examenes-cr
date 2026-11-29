'use strict';

(() => {

  const $=id=>document.getElementById(id);
  const U=window.STEMUndecimo;
  const B=window.STEMUndecimoBank;

  let current=null;
  let pending=null;
  let applied=null;

  function mount(){

    if($('undecimoEditor')) return;

    const panel=document.createElement('fieldset');

    panel.id='undecimoEditor';
    panel.hidden=true;

    panel.innerHTML=`
      <legend>Parámetros de Física — Undécimo</legend>

      <p>Modifique los parámetros base del modelo
      para regenerar el ejercicio.</p>

      <div id="undecimoFields"></div>

      <button type="button" id="undecimoPreview">
        Recalcular ejercicio
      </button>

      <pre id="undecimoResult"
        style="white-space:pre-wrap"></pre>

      <button type="button" id="undecimoApply"
        disabled>Aplicar cambios</button>
    `;

    $('e_q').closest('label')?.before(panel);

    if(!panel.isConnected){
      $('editForm').prepend(panel);
    }

    $('undecimoPreview').onclick=preview;
    $('undecimoApply').onclick=apply;

  }

  function prepare(z){

    mount();

    current=z;
    pending=null;
    applied=null;

    const panel=$('undecimoEditor');
    const data=z.undecimoParameters;

    panel.hidden=!(
      U.has(z.undecimoModel) &&
      data &&
      Object.keys(data).length
    );

    $('undecimoFields').replaceChildren();
    $('undecimoResult').textContent='';
    $('undecimoApply').disabled=true;

    if(panel.hidden) return;

    Object.entries(data).forEach(([key,value])=>{

      const label=document.createElement('label');
      label.textContent=key+' ';

      const input=document.createElement('input');

      input.dataset.parameter=key;
      input.type='text';

      input.value=Array.isArray(value)
        ?value.join('; ')
        :String(value).replace('.',',');

      input.style.width='100%';

      input.oninput=()=>{
        pending=null;
        $('undecimoApply').disabled=true;
        $('undecimoResult').textContent='';
      };

      label.append(input);
      $('undecimoFields').append(label);

    });

  }

  function number(value){

    const text=value.trim().replace(',','.');

    if(!text||!Number.isFinite(Number(text))){
      throw new Error('Valor numérico inválido');
    }

    return Number(text);

  }

  function preview(){

    pending=null;
    $('undecimoApply').disabled=true;

    try{

      const data={};

      $('undecimoFields')
        .querySelectorAll('[data-parameter]')
        .forEach(input=>{

          const key=input.dataset.parameter;
          const old=current.undecimoParameters[key];

          data[key]=Array.isArray(old)
            ?input.value.split(';').map(number)
            :typeof old==='number'
              ?number(input.value)
              :input.value.trim();

        });

      const z=B.generate(current.undecimoModel,data);

      const count=current.k==='sel'
        ?current.options.length:4;

      z.options=window.STEMPhysicsBank.shuffle([
        z.r,
        ...z.options.filter(x=>x!==z.r)
          .slice(0,count-1)
      ]);

      pending=z;

      $('undecimoResult').textContent=
        z.q+'\n\nRespuesta: '+z.r+'\n\n'+z.s;

      $('undecimoApply').disabled=false;

    }catch(error){

      $('undecimoResult').textContent=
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

        rubric=window.STEMUndecimoRubrics.create(
          current.topic,points,z
        );
      }

      const question=z.q+(development
        ? window.STEMUndecimoRubrics.conceptual(z)
          ? ' Justifique su respuesta.'
          : ' Muestre el procedimiento correspondiente.'
        : '');

      const source=applied
        ? applied.undecimoFigureSrc
        : current.undecimoFigureSrc;

      const figures=draftFigures.map(f=>({...f}));

      const index=source
        ? figures.findIndex(f=>f.src===source)
        : -1;

      const previous=index>=0?figures[index]:null;

      const retained=figures.filter(
        (_,i)=>i!==index
      );

      const generated=(z.figures||[]).map(f=>({
        ...f,
        ...(previous?{
          width:previous.width,
          align:previous.align,
          caption:previous.caption
        }:{})
      }));

      if(retained.length+generated.length>8){
        throw new Error(
          'Máximo de ocho figuras por pregunta.'
        );
      }

      retained.splice(
        index>=0?index:0,0,...generated
      );

      openFigureManager({
        ...z,
        figures:retained
      });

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

      $('undecimoResult').textContent=
        'Cambios aplicados. Guarde el ejercicio.';

      $('undecimoApply').disabled=true;

    }catch(error){

      $('undecimoResult').textContent=
        'Error: '+error.message;

    }
  }

  function save(z){

    if(!current||!U.has(current.undecimoModel)){
      return;
    }

    const reference=applied||current;

    const matches=
      z.q===reference.q &&
      z.r===reference.r &&
      z.s===reference.s;

    if(matches){

      z.undecimoParameters=
        reference.undecimoParameters;

      z.undecimoValue=reference.undecimoValue;

      const source=reference.undecimoFigureSrc;

      if(source&&z.figures?.some(
        f=>f.src===source
      )){
        z.undecimoFigure=reference.undecimoFigure;
        z.undecimoFigureSrc=source;
      }else{
        delete z.undecimoFigure;
        delete z.undecimoFigureSrc;
      }

    }else{

      const sources=new Set([
        current.undecimoFigureSrc,
        applied?.undecimoFigureSrc
      ].filter(Boolean));

      z.figures=(z.figures||[]).filter(
        f=>!sources.has(f.src)
      );

      delete z.undecimoModel;
      delete z.undecimoTopic;
      delete z.undecimoParameters;
      delete z.undecimoValue;
      delete z.undecimoFigure;
      delete z.undecimoFigureSrc;
    }

    z.image=z.figures?.[0]?.src||'';

    pending=null;
    applied=null;
    current=null;
  }

  window.STEMUndecimoEditor=Object.freeze({
    prepare,save
  });

})();
