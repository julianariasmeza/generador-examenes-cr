
'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

global.window = global;

const groups = [

  'densidad',
  'presion',
  'fluidos',
  'pascal',
  'arquimedes',
  'flotacion',
  'boyle'

];

const files = [

  'index.js',

  'hidrostatica-utils.js',

  'hidrostatica-parametros.js',

  ...groups.map(
    g=>'hidrostatica-parametros-'+g+'.js'
  ),

  'hidrostatica-personalizada.js',

  ...groups.map(
    g=>'hidrostatica-personalizada-'+g+'.js'
  )

];

for(const file of files){

  vm.runInThisContext(

    fs.readFileSync(
      'banks/physics/'+file,'utf8'
    ),

    {filename:file}

  );

}

const P = window.STEMHydrostaticsParameters;
const C = window.STEMHydrostaticsCustom;

assert.equal(P.models().length,86);

let checks = 0;
let cases = 0;
let rejected = 0;
let seed = 20261129;

function random(){

  seed = (
    Math.imul(seed,1664525)+1013904223
  )>>>0;

  return seed/4294967296;

}

function check(condition,message){

  assert.ok(condition,message);

  checks++;

}

const superscript = {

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

function parse(answer,unit){

  const suffix = unit ? ' '+unit : '';

  check(
    !unit || answer.endsWith(suffix),
    'Unidad incorrecta: '+answer
  );

  const text = (

    unit
      ? answer.slice(0,-suffix.length)
      : answer

  ).trim()
    .replace(',','.')
    .replace(
      /[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g,
      c=>superscript[c]
    )
    .replace(
      /\s*×\s*10([+-]?\d+)$/,
      'e$1'
    );

  check(
    /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/
      .test(text),
    'Formato incorrecto: '+answer
  );

  const value = Number(text);

  check(
    Number.isFinite(value),
    'Alternativa no finita'
  );

  return value;

}

for(const model of P.models()){

  let accepted = 0;
  let attempts = 0;

  while(accepted<1000){

    attempts++;

    assert.ok(
      attempts<=20000,
      'Demasiados intentos: '+model.id
    );

    const data = P.defaults(model.id);

    if(attempts>1){

      for(const key of Object.keys(data)){

        data[key] *= 0.1+3*random();

      }

    }

    // Generar estados fisicamente compatibles
    // para los modelos inversos de burbujas.

    if(attempts>1){

      if(model.id==='bubble-initial-depth'){

        const h1 = 0.1+100*random();

        const P1 =
          data.Patm+data.rho*9.8*h1;

        const P2 =
          data.Patm+data.rho*9.8*data.h2;

        data.V2 = P1*data.V1/P2;

      }

      if(model.id==='bubble-final-depth'){

        const h2 = 0.1+100*random();

        const P1 =
          data.Patm+data.rho*9.8*data.h1;

        const P2 =
          data.Patm+data.rho*9.8*h2;

        data.V2 = P1*data.V1/P2;

      }

    }

    let validated;

    try{

      validated = P.validate(model.id,data);

    }catch(error){

      rejected++;

      continue;

    }

    const result = P.calculate(
      model.id,validated
    );

    const z = C.create(
      model.id,validated
    );

    const unit = model.unit || '';

    check(
      z.options.length===4,
      model.id+': cantidad de alternativas'
    );

    check(
      new Set(z.options).size===4,
      model.id+': alternativas textuales repetidas'
    );

    check(
      z.options.includes(z.r),
      model.id+': respuesta ausente'
    );

    const values = z.options.map(
      option=>parse(option,unit)
    );

    check(
      new Set(values).size===4,
      model.id+': alternativas numericas repetidas'
    );

    const answer = parse(z.r,unit);

    const error = result===0
      ? Math.abs(answer)
      : Math.abs(
          (answer-result)/result
        );

    check(
      error<=0.0100000001,
      model.id+': precision insuficiente'
    );

    check(
      z.s.includes(z.r),
      model.id+': solucion incoherente'
    );

    check(
      model.signed ||
      values.every(n=>n>=0),
      model.id+': alternativa negativa'
    );

    if(unit==='%'){

      check(
        values.every(n=>n>=0 && n<=100),
        model.id+': porcentaje fuera de rango'
      );

    }

    accepted++;
    cases++;

  }

  console.log(
    'OK | '+model.id+
    ' | '+accepted+' ejercicios'
  );

}

assert.equal(cases,86000);

console.log('');
console.log('Modelos:',P.models().length);
console.log('Ejercicios:',cases);
console.log('Combinaciones descartadas:',rejected);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'AUDITORIA DE DISTRACTORES VALIDADA'
);
