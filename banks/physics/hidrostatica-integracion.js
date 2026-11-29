'use strict';

(() => {

  const B = window.STEMPhysicsBank;
  const F = window.STEMHydrostaticsFigures;
  const R = window.STEMHydrostaticsRubrics;

  const groups = {

    ...window.STEMDensityModels,
    ...window.STEMSolidPressureModels,
    ...window.STEMHydrostaticPressureModels,
    ...window.STEMAtmosphericPressureModels,
    ...window.STEMPascalModels,
    ...window.STEMArchimedesModels,
    ...window.STEMFloatingModels,
    ...window.STEMBoyleModels

  };

  const names = Object.freeze({

    'Densidad conceptual':
      'Densidad conceptual',

    'Densidad, masa y volumen':
      'Densidad, masa y volumen',

    'Densidad y cuerpos geometricos':
      'Densidad y cuerpos geométricos',

    'Presion en solidos':
      'Presión en sólidos',

    'Presion y superficies de contacto':
      'Presión y superficies de contacto',

    'Presion y fuerzas oblicuas':
      'Presión y fuerzas oblicuas',

    'Presion hidrostatica':
      'Presión hidrostática',

    'Presion atmosferica':
      'Presión atmosférica',

    'Presion absoluta y manometrica':
      'Presión absoluta y manométrica',

    'Principio de Pascal':
      'Principio de Pascal',

    'Principio de Arquimedes':
      'Principio de Arquímedes',

    'Flotacion de cuerpos':
      'Flotación de cuerpos',

    'Peso aparente':
      'Peso aparente',

    'Fuerza resultante en fluidos':
      'Fuerza resultante en fluidos',

    'Ley de Boyle':
      'Ley de Boyle',

    'Ley de Boyle aplicada a burbujas':
      'Ley de Boyle aplicada a burbujas'

  });

  const registry = {};

  let total = 0;

  if(Object.keys(groups).length!==16){

    throw new Error(
      'Cantidad incorrecta de temas de hidrostatica.'
    );

  }

  // Validar antes de registrar.

  for(const [key,models] of Object.entries(groups)){

    const topic = names[key];

    if(!topic){

      throw new Error(
        'Tema sin nombre publico: '+key
      );

    }

    if(!R.has(topic)){

      throw new Error(
        'Tema sin rubrica: '+topic
      );

    }

    if(!B.has(key)){

      throw new Error(
        'Banco original no registrado: '+key
      );

    }

    if(B.canonical(key)!==B.canonical(topic) && B.has(topic)){

      throw new Error(
        'Colision con otro tema: '+topic
      );

    }

    if(

      !Array.isArray(models) ||

      !models.length ||

      models.some(model=>typeof model!=='function')

    ){

      throw new Error(
        'Modelos invalidos: '+topic
      );

    }

    registry[topic] = Object.freeze(
      [...models]
    );

    total += models.length;

  }

  if(total!==122){

    throw new Error(
      'Cantidad incorrecta de modelos: '+total
    );

  }

  function has(topic){

    return Object.prototype.hasOwnProperty.call(
      registry,topic
    );

  }

  function generate(topic,index){

    if(!has(topic)){

      throw new Error(
        'Tema de hidrostatica no registrado.'
      );

    }

    const models = registry[topic];

    if(index===undefined){

      index = B.rand(
        0,models.length-1
      );

    }

    if(

      !Number.isInteger(index) ||

      index<0 ||

      index>=models.length

    ){

      throw new Error(
        'Indice de modelo invalido.'
      );

    }

    const z = models[index]();

    if(z.hydrostaticsData){

      const {type,data} =
        z.hydrostaticsData;

      if(!F.has(type)){

        throw new Error(
          'Figura no registrada: '+type
        );

      }

      return F.attach(z,type,data);

    }

    return z;

  }

  for(const topic of Object.keys(registry)){

    B.register(

      topic,

      ()=>generate(topic)

    );

  }

  window.STEMHydrostaticsAliases =
    Object.freeze({...names});

  window.STEMHydrostatics = Object.freeze({

    topics:Object.freeze(
      Object.keys(registry)
    ),

    models:Object.freeze(registry),

    modelCount:total,

    has,

    generate

  });

})();
