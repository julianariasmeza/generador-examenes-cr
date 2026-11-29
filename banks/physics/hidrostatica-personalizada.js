'use strict';

(()=>{

  const B = window.STEMPhysicsBank;
  const H = window.STEMHydrostaticsBank;
  const P = window.STEMHydrostaticsParameters;

  const registry = new Map();

  function exact(n){

    if(!Number.isFinite(n)){
      throw new Error('Magnitud no finita.');
    }

    return String(n).replace('.',',');

  }




  function intermediate(n){

    if(!Number.isFinite(n)){
      throw new Error('Magnitud no finita.');
    }

    if(n===0){
      return '0';
    }

    const rounded=Number(n.toPrecision(8));

    return exact(
      Number.isFinite(rounded) && rounded!==0
        ? rounded
        : n
    );

  }

  function numericKey(text){

    const superscripts = {
      '⁰':'0',
      '¹':'1',
      '²':'2',
      '³':'3',
      '⁴':'4',
      '⁵':'5',
      '⁶':'6',
      '⁷':'7',
      '⁸':'8',
      '⁹':'9',
      '⁻':'-',
      '⁺':'+'
    };

    let normalized = String(text)
      .trim()
      .replace(/−/g,'-')
      .replace(/,/g,'.')
      .replace(/\s+/g,'');

    normalized = normalized.replace(
      /[×x·*]10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/g,
      (_,exp)=>'e'+[...exp].map(
        c=>superscripts[c]
      ).join('')
    );

    normalized = normalized.replace(
      /[×x·*]10\^([+-]?\d+)/g,
      'e$1'
    );

    const value = Number(normalized);

    if(
      normalized.length===0 ||
      !Number.isFinite(value)
    ){
      return 'text:'+normalized;
    }

    return 'number:'+String(value);

  }

  function register(id,definition){

    if(!P.has(id)){
      throw new Error('Modelo desconocido: '+id);
    }

    if(registry.has(id)){
      throw new Error('Plantilla duplicada: '+id);
    }

    if(
      typeof definition.question!=='function' ||
      typeof definition.solution!=='function'
    ){

      throw new Error(
        'Plantilla incompleta: '+id
      );

    }

    registry.set(
      id,
      Object.freeze({...definition})
    );

  }

  function get(id){

    if(!registry.has(id)){
      throw new Error('Plantilla desconocida: '+id);
    }

    return registry.get(id);

  }

  function create(id,values){

    const model = P.get(id);
    const definition = get(id);

    const data = P.validate(id,values);
    const result = P.calculate(id,data);

    const unit = model.unit || '';

    const render = n=>
      `${H.f(n)} ${unit}`.trim();

    const answer = render(result);

    const min = model.signed
      ? -Infinity
      : 0;

    const max = unit==='%'
      ? 100
      : Infinity;

    if(result<min || result>max){

      throw new Error(
        'Resultado fuera del dominio fisico.'
      );

    }

    const scale = Math.abs(result) || 1;

    const candidates = [

      ...(definition.errors?.(data,result)||[]),

      result*2,
      result/2,
      result*3,
      result/3,
      result*1.5,

      result+scale,
      result+2*scale,
      result+3*scale,

      result-scale,
      result-2*scale,

      0

    ];

    if(unit==='%'){
      candidates.push(25,50,75,100);
    }

    const usedKeys = new Set([
  numericKey(H.f(result))
]);

const wrong = [];

for(const candidate of candidates){

  if(!Number.isFinite(candidate)){
    continue;
  }

  if(candidate < min || candidate > max){
    continue;
  }

  const key = numericKey(H.f(candidate));

  if(usedKeys.has(key)){
    continue;
  }

  usedKeys.add(key);
  wrong.push(render(candidate));

  if(wrong.length === 3){
    break;
  }

}

    if(wrong.length<3){

      throw new Error(
        'No se pudieron generar alternativas distintas.'
      );

    }

    const q = definition.question(data)+

      ' Utilice dos decimales cuando sea suficiente; conserve hasta cuatro cifras significativas si necesita mayor precisión. '+

      'En notación científica utilice hasta seis cifras significativas.';

    const solution = [

      definition.solution(data,result),

      'Respuesta: '+answer

    ].join('\n');

    const item = B.item(
      q,answer,solution,wrong.slice(0,3)
    );

    const figure = definition.figure?.(data);

    return {

      ...item,

      topic:model.topic,

      hydrostaticsParameters:{

        model:id,
        values:{...data}

      },

      ...(figure
        ? {hydrostaticsData:figure}
        : {})

    };

  }

  window.STEMHydrostaticsCustom = Object.freeze({

    exact, intermediate, register,
    get,
    create,

    has:id=>registry.has(id),

    models:()=>[...registry.keys()]

  });

})();
