'use strict';

(() => {

  const U=window.STEMUndecimo;
  const B=window.STEMUndecimoBank;

  function conceptual(z){

    return U.has(z.undecimoModel)
      && U.get(z.undecimoModel).kind==='conceptual';

  }

  function create(topic,p,z){

    if(!B.has(topic)){
      throw new Error('Tema no registrado');
    }

    if(!Number.isInteger(p)||p<1||p>10){
      throw new Error('Puntaje inválido');
    }

    const isConcept=conceptual(z);

    const labels=isConcept
      ?[
        'Identifica correctamente el concepto físico.',
        'Justifica la respuesta mediante principios físicos.'
      ]
      :[
        'Identifica los datos y realiza las conversiones necesarias.',
        'Selecciona la relación física correspondiente.',
        'Sustituye los valores y desarrolla correctamente el procedimiento.',
        'Obtiene el resultado correcto con su unidad, cuando corresponda.'
      ];

    if(p===1){

      return [{
        p:1,
        label:isConcept
          ?'Responde correctamente y justifica su respuesta.'
          :'Resuelve correctamente el ejercicio.'
      }];

    }

    if(!isConcept&&p===2){

      return [
        {p:1,label:'Plantea y desarrolla correctamente el procedimiento.'},
        {p:1,label:'Obtiene el resultado correcto.'}
      ];

    }

    if(!isConcept&&p===3){

      return [
        {p:1,label:'Selecciona la fórmula y los datos correspondientes.'},
        {p:1,label:'Realiza correctamente las sustituciones y operaciones.'},
        {p:1,label:'Obtiene el resultado correcto.'}
      ];

    }

    const base=Math.floor(p/labels.length);
    const remainder=p%labels.length;

    return labels.map((label,i)=>({
      label,
      p:base+(i<remainder?1:0)
    }));

  }

  window.STEMUndecimoRubrics=Object.freeze({
    has:B.has,
    conceptual,
    create
  });

})();
