'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

global.window = global;

for(const file of [

  'index.js',
  'hidrostatica-utils.js',
  'hidrostatica-parametros.js',
  'hidrostatica-parametros-densidad.js',
  'hidrostatica-parametros-presion.js',
  'hidrostatica-parametros-fluidos.js',
  'hidrostatica-parametros-pascal.js',
  'hidrostatica-personalizada.js',
  'hidrostatica-personalizada-densidad.js',
  'hidrostatica-personalizada-presion.js',
  'hidrostatica-personalizada-fluidos.js',
  'hidrostatica-personalizada-pascal.js'

]){

  vm.runInThisContext(
    fs.readFileSync(
      'banks/physics/'+file,'utf8'
    ),
    {filename:file}
  );

}

const P = window.STEMHydrostaticsParameters;
const C = window.STEMHydrostaticsCustom;

const g = 9.8;

let checks = 0;
let cases = 0;

// Formulas independientes del motor.

const oracle = {

  'pascal-output-force': d =>
    (d.F1/d.A1)*d.A2,

  'pascal-input-force': d =>
    (d.F2/d.A2)*d.A1,

  'pascal-output-area': d =>
    d.F2/(d.F1/d.A1),

  'pascal-input-area': d =>
    d.F1/(d.F2/d.A2),

  'pascal-vehicle': d =>
    (d.m*9.8/d.A2)*d.A1,

  'pascal-radii': d => {

    const A1 = Math.PI*(d.r1/100)**2;
    const A2 = Math.PI*(d.r2/100)**2;

    return (d.F1/A1)*A2;

  },

  'pascal-output-displacement': d =>
    (d.A1*d.d1)/d.A2,

  'pascal-input-displacement': d =>
    (d.A2*d.d2)/d.A1,

  'pascal-force-displacement': d =>
    (d.F1*d.d1)/d.F2,

  'pascal-mechanical-advantage': d =>
    d.A2/d.A1

};

function check(condition,label,details={}){

  assert.ok(
    condition,
    JSON.stringify({label,...details})
  );

  checks++;

}

function verify(actual,expected,label,data){

  check(
    Number.isFinite(actual),
    label+': resultado no finito',
    {data,actual,expected}
  );

  const tolerance = Math.max(
    1e-25,
    Math.abs(expected)*1e-10
  );

  check(
    Math.abs(actual-expected)<=tolerance,
    label+': discrepancia matematica',
    {data,actual,expected,tolerance}
  );

}

// Interpretacion independiente de respuestas.

function parseAnswer(answer,unit){

  const suffix = unit ? ' '+unit : '';

  assert.ok(
    typeof answer==='string' &&
    (!unit || answer.endsWith(suffix)),
    'Unidad incorrecta: '+answer
  );

  checks++;

  const raw = (
    unit
      ? answer.slice(0,-suffix.length)
      : answer
  ).trim().replace(',','.');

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

  const normalized = raw
    .replace(
      /[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g,
      c=>superscript[c]
    )
    .replace(
      /\s*×\s*10([+-]?\d+)$/,
      'e$1'
    );

  assert.ok(
    /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/
      .test(normalized),
    'Formato numerico incorrecto: '+answer
  );

  const value = Number(normalized);

  assert.ok(
    Number.isFinite(value),
    'Respuesta no finita: '+answer
  );

  checks++;

  return value;

}

function verifyDisplayed(z,expected,unit,id){

  const actual = parseAnswer(z.r,unit);

  const magnitude = Math.abs(expected);

  const scientific =
    magnitude>0 &&
    (magnitude<0.01 || magnitude>=1e6);

  const tolerance = scientific
    ? 0.500001 *
      10**(Math.floor(Math.log10(magnitude))-5)
    : 0.005000001;

  check(
    Math.abs(actual-expected)<=tolerance,
    id+': redondeo incorrecto',
    {actual,expected,tolerance,answer:z.r}
  );

  check(
    z.options.length===4,
    id+': cantidad de alternativas'
  );

  check(
    new Set(z.options).size===4,
    id+': alternativas repetidas'
  );

  check(
    z.options.includes(z.r),
    id+': respuesta correcta ausente'
  );

  const numericOptions = z.options.map(
    option=>parseAnswer(option,unit)
  );

  check(
    new Set(numericOptions).size===4,
    id+': alternativas numericamente equivalentes'
  );

  check(
    z.s.includes(z.r),
    id+': respuesta ausente del procedimiento'
  );

}

// Generador determinista reproducible.

let seed = 20261129;

function random(){

  seed = (
    Math.imul(seed,1664525)+1013904223
  )>>>0;

  return seed/4294967296;

}

assert.equal(P.models().length,49);

const models = P.models().filter(
  model=>Object.hasOwn(oracle,model.id)
);

assert.equal(models.length,10);

assert.equal(Object.keys(oracle).length,10);

for(const model of models){

  const id = model.id;

  assert.equal(
    typeof oracle[id],
    'function',
    'Modelo sin formula independiente: '+id
  );

  for(let i=0;i<5000;i++){

    const data = P.defaults(id);

    if(i>0){

      for(const key of Object.keys(data)){

        data[key] *= 0.2+4*random();

      }

    }

    const expected = oracle[id](data);

    const actual = P.calculate(id,data);

    verify(actual,expected,id,data);

    const z = C.create(id,data);

    verifyDisplayed(
      z,
      expected,
      model.unit,
      id
    );

    cases++;

  }

  console.log(
    'OK | '+id+' | 5000 casos'
  );

}

assert.equal(cases,50000);

// CASOS ESPECIALES

const special = [

  ['pascal-output-force',
    {F1:200,A1:0.02,A2:0.4},4000],

  ['pascal-input-force',
    {F2:4000,A1:0.02,A2:0.4},200],

  ['pascal-output-area',
    {F1:200,F2:4000,A1:0.02},0.4],

  ['pascal-input-area',
    {F1:200,F2:4000,A2:0.4},0.02],

  ['pascal-vehicle',
    {m:1500,A1:0.02,A2:0.4},735],

  ['pascal-radii',
    {F1:200,r1:3,r2:15},5000],

  ['pascal-output-displacement',
    {A1:0.02,A2:0.4,d1:0.5},0.025],

  ['pascal-input-displacement',
    {A1:0.02,A2:0.4,d2:0.025},0.5],

  ['pascal-force-displacement',
    {F1:200,F2:4000,d1:0.5},0.025],

  ['pascal-mechanical-advantage',
    {A1:0.02,A2:0.4},20],

  ['pascal-mechanical-advantage',
    {A1:0.1,A2:0.1},1],

  ['pascal-mechanical-advantage',
    {A1:0.4,A2:0.1},0.25],

  ['pascal-output-force',
    {F1:500,A1:0.2,A2:0.2},500],

  ['pascal-radii',
    {F1:100,r1:5,r2:5},100],

  ['pascal-radii',
    {F1:400,r1:10,r2:5},100],

  ['pascal-output-displacement',
    {A1:0.001,A2:1,d1:0.5},0.0005]

];

for(const [id,data,expected] of special){

  verify(
    P.calculate(id,data),
    expected,
    id,
    data
  );

  verifyDisplayed(
    C.create(id,data),
    expected,
    P.get(id).unit,
    id
  );

  cases++;

  console.log('OK | Caso especial | '+id);

}

// IDENTIDADES FISICAS INDEPENDIENTES

for(let i=0;i<5000;i++){

  const F1 = 10+990*random();
  const A1 = 0.001+0.5*random();
  const A2 = 0.001+2*random();
  const d1 = 0.01+2*random();

  const F2 = P.calculate(
    'pascal-output-force',
    {F1,A1,A2}
  );

  const d2 = P.calculate(
    'pascal-output-displacement',
    {A1,A2,d1}
  );

  const VM = P.calculate(
    'pascal-mechanical-advantage',
    {A1,A2}
  );

  verify(
    F2/A2,
    F1/A1,
    'igualdad-presiones',
    {F1,A1,A2}
  );

  verify(
    A2*d2,
    A1*d1,
    'conservacion-volumen',
    {A1,A2,d1}
  );

  verify(
    F2*d2,
    F1*d1,
    'conservacion-trabajo',
    {F1,A1,A2,d1}
  );

  verify(
    VM,
    F2/F1,
    'ventaja-mecanica',
    {F1,A1,A2}
  );

}

console.log('OK | Igualdad de presiones');
console.log('OK | Conservacion del volumen');
console.log('OK | Conservacion del trabajo');
console.log('OK | Ventaja mecanica');

// VALIDACION DE ENTRADAS INVALIDAS

let rejected = 0;

for(const model of models){

  const defaults = P.defaults(model.id);

  for(const field of model.fields){

    for(const invalid of [
      0,-1,NaN,Infinity,-Infinity,
      '', 'abc',null,undefined
    ]){

      const data = {
        ...defaults,
        [field.key]:invalid
      };

      assert.throws(
        ()=>P.calculate(model.id,data)
      );

      assert.throws(
        ()=>C.create(model.id,data)
      );

      checks+=2;
      rejected++;

    }

  }

}

console.log('Entradas rechazadas:',rejected);

assert.equal(cases,50016);

console.log('');
console.log('Modelos:',models.length);
console.log('Casos:',cases);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'AUDITORIA INDEPENDIENTE DE PASCAL VALIDADA'
);
