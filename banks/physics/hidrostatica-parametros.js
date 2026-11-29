'use strict';

(()=>{

  const B = window.STEMPhysicsBank;
  const H = window.STEMHydrostaticsBank;

  const registry = new Map();

  function field(key,label,unit,value,limits={}){

    return Object.freeze({
      key,label,unit,value,
      signed:limits.signed===true,
      nonnegative:limits.nonnegative===true,
      min:limits.min,
      max:limits.max
    });

  }

  function register(id,model){

    if(registry.has(id)){
      throw new Error('Modelo duplicado: '+id);
    }

    registry.set(id,Object.freeze({
      ...model,
      id,
      fields:Object.freeze([...model.fields])
    }));

  }

  function get(id){

    if(!registry.has(id)){
      throw new Error('Modelo desconocido: '+id);
    }

    return registry.get(id);

  }


  function parseNumber(raw){

    if(typeof raw === 'number'){

      if(!Number.isFinite(raw)){
        throw new Error('Numero no finito.');
      }

      return raw;

    }

    if(typeof raw !== 'string'){
      throw new Error('Tipo numerico invalido.');
    }

    const text = raw.trim();

    const pattern =
      /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?$/;

    if(!pattern.test(text)){
      throw new Error('Formato numerico invalido.');
    }

    const value = Number(
      text.replace(',','.')
    );

    if(!Number.isFinite(value)){
      throw new Error('Numero fuera de rango.');
    }

    return value;

  }

  function validate(id,values){

    const model = get(id);

    const data = {};

    for(const field of model.fields){

      const raw = values?.[field.key];

      if(
        raw===undefined ||
        raw===null ||
        String(raw).trim()===''
      ){
        throw new Error(
          'Falta indicar: '+field.label
        );
      }

      const value = parseNumber(raw);

      if(!Number.isFinite(value)){
        throw new Error(
          'Valor invalido: '+field.label
        );
      }

      if(
        !field.signed &&
        (field.nonnegative ? value<0 : value<=0)
      ){
        throw new Error(
          'Valor fuera de rango: '+field.label
        );
      }

      if(
        (field.min!==undefined && value<field.min) ||
        (field.max!==undefined && value>field.max)
      ){
        throw new Error(
          'Valor fuera de limites: '+field.label
        );
      }

      data[field.key] = value;

    }

    if(model.validate){
      model.validate(data);
    }

    return data;

  }

  function calculate(id,values){

    const model = get(id);

    const data = validate(id,values);

    const result = model.calculate(data);

    if(!Number.isFinite(result)){
      throw new Error('Resultado no finito.');
    }

    return result;

  }

  window.STEMHydrostaticsParameters =
    Object.freeze({

      field,
      register,
      get,
      validate,
      calculate,

      has:id=>registry.has(id),

      models:()=>[...registry.values()],

      defaults:id=>Object.fromEntries(
        get(id).fields.map(f=>[f.key,f.value])
      )

    });

})();
