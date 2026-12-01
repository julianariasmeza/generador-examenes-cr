'use strict';

(()=>{
  const B=window.STEMChemistryBank;

  function conceptual(z){
    return ['conceptual','interpretation']
      .includes(z.chemistryKind);
  }

  function create(topic,p,z){

    if(!B.has(topic)){
      throw new Error('Tema químico no registrado.');
    }

    if(!Number.isInteger(p)||p<1||p>10){
      throw new Error('Puntaje inválido.');
    }

    const isConcept=conceptual(z);

    let labels=isConcept
      ?[
        'Identifica correctamente el concepto químico.',
        'Justifica la respuesta mediante principios químicos.'
      ]
      :[
        'Identifica los datos y realiza las conversiones necesarias.',
        'Aplica correctamente la relación química correspondiente.',
        'Desarrolla correctamente el procedimiento.',
        'Obtiene el resultado correcto con su unidad, cuando corresponda.'
      ];

    if(p===1){
      labels=['Resuelve correctamente el ítem.'];
    }else if(!isConcept && p===2){
      labels=[
        'Desarrolla correctamente el procedimiento.',
        'Obtiene el resultado correcto.'
      ];
    }else if(!isConcept && p===3){
      labels=[
        'Identifica los datos y la relación correspondiente.',
        'Desarrolla correctamente el procedimiento.',
        'Obtiene el resultado correcto.'
      ];
    }

    const base=Math.floor(p/labels.length);
    const remainder=p%labels.length;

    return labels.map((label,i)=>({
      label,
      p:base+(i<remainder?1:0)
    }));
  }

  window.STEMChemistryRubrics=Object.freeze({
    has:B.has,
    conceptual,
    create
  });

})();
