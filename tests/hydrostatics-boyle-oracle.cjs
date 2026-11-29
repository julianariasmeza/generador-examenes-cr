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
  'hidrostatica-parametros-arquimedes.js',
  'hidrostatica-parametros-flotacion.js',
  'hidrostatica-parametros-boyle.js',
  'hidrostatica-personalizada.js',
  'hidrostatica-personalizada-densidad.js',
  'hidrostatica-personalizada-presion.js',
  'hidrostatica-personalizada-fluidos.js',
  'hidrostatica-personalizada-pascal.js',
  'hidrostatica-personalizada-arquimedes.js',
  'hidrostatica-personalizada-flotacion.js',
  'hidrostatica-personalizada-boyle.js'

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

  'boyle-final-pressure': d =>
    d.P1*d.V1/d.V2,

  'boyle-initial-pressure': d =>
    d.P2*d.V2/d.V1,

  'boyle-final-volume': d =>
    d.P1*d.V1/d.P2,

  'boyle-initial-volume': d =>
    d.P2*d.V2/d.P1,

  'boyle-mixed-pressure': d =>
    101.325*d.P1*d.V1/d.P2,

  'boyle-mixed-volume': d =>
    d.P1*d.V1/(1000*d.P2),

  'boyle-pressure-ratio': d =>
    d.V1/d.V2,

  'boyle-volume-ratio': d =>
    d.P1/d.P2,

  'bubble-surface-volume': d =>
    d.V1*(1+d.rho*9.8*d.h1/d.Patm),

  'bubble-depth-volume': d =>
    d.V1*(d.Patm+d.rho*9.8*d.h1)/
    (d.Patm+d.rho*9.8*d.h2),

  'bubble-initial-depth': d =>
    ((d.Patm+d.rho*9.8*d.h2)*d.V2/d.V1
    -d.Patm)/(d.rho*9.8),

  'bubble-final-depth': d =>
    ((d.Patm+d.rho*9.8*d.h1)*d.V1/d.V2
    -d.Patm)/(d.rho*9.8)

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

assert.equal(P.models().length,86);

const models = P.models().filter(
  model=>Object.hasOwn(oracle,model.id)
);

assert.equal(models.length,12);

assert.equal(Object.keys(oracle).length,12);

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

    if(i>0){

      if(id==='bubble-initial-depth'){

        const knownDepth = 0.1+100*random();

        const initialPressure =
          data.Patm+data.rho*9.8*knownDepth;

        const finalPressure =
          data.Patm+data.rho*9.8*data.h2;

        data.V2 =
          initialPressure*data.V1/finalPressure;

      }

      if(id==='bubble-final-depth'){

        const knownDepth = 0.1+100*random();

        const initialPressure =
          data.Patm+data.rho*9.8*data.h1;

        const finalPressure =
          data.Patm+data.rho*9.8*knownDepth;

        data.V2 =
          initialPressure*data.V1/finalPressure;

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

assert.equal(cases,60000);

// CASOS ESPECIALES

const special = [

  ['boyle-final-pressure',
    {P1:100,V1:8,V2:4},200],

  ['boyle-initial-pressure',
    {P2:200,V1:8,V2:4},100],

  ['boyle-final-volume',
    {P1:100,P2:200,V1:8},4],

  ['boyle-initial-volume',
    {P1:100,P2:200,V2:4},8],

  ['boyle-final-pressure',
    {P1:100,V1:5,V2:5},100],

  ['boyle-final-volume',
    {P1:100,P2:100,V1:5},5],

  ['boyle-mixed-pressure',
    {P1:2,P2:101.325,V1:4},8],

  ['boyle-mixed-pressure',
    {P1:1,P2:202.65,V1:4},2],

  ['boyle-mixed-volume',
    {P1:100,P2:200,V1:1500},0.75],

  ['boyle-mixed-volume',
    {P1:100,P2:100,V1:1000},1],

  ['boyle-pressure-ratio',
    {V1:8,V2:4},2],

  ['boyle-pressure-ratio',
    {V1:4,V2:8},0.5],

  ['boyle-pressure-ratio',
    {V1:5,V2:5},1],

  ['boyle-volume-ratio',
    {P1:100,P2:200},0.5],

  ['boyle-volume-ratio',
    {P1:200,P2:100},2],

  ['boyle-volume-ratio',
    {P1:100,P2:100},1],

  ['bubble-surface-volume',
    {V1:5,rho:1000,h1:10,Patm:98000},10],

  ['bubble-surface-volume',
    {V1:5,rho:1000,h1:0,Patm:98000},5],

  ['bubble-depth-volume',
    {V1:5,rho:1000,h1:20,h2:5,Patm:98000},10],

  ['bubble-depth-volume',
    {V1:10,rho:1000,h1:5,h2:20,Patm:98000},5],

  ['bubble-depth-volume',
    {V1:5,rho:1000,h1:10,h2:10,Patm:98000},5],

  ['bubble-depth-volume',
    {V1:5,rho:1000,h1:0,h2:0,Patm:98000},5],

  ['bubble-initial-depth',
    {V1:5,V2:10,rho:1000,h2:0,Patm:98000},10],

  ['bubble-initial-depth',
    {V1:10,V2:5,rho:1000,h2:10,Patm:98000},0],

  ['bubble-final-depth',
    {V1:5,V2:10,rho:1000,h1:10,Patm:98000},0],

  ['bubble-final-depth',
    {V1:10,V2:5,rho:1000,h1:0,Patm:98000},10],

  ['bubble-final-depth',
    {V1:5,V2:5,rho:1000,h1:10,Patm:98000},10],

  ['bubble-initial-depth',
    {V1:5,V2:5,rho:1000,h2:10,Patm:98000},10],

  ['boyle-final-volume',
    {P1:100,P2:1000000,V1:1},0.0001],

  ['boyle-final-pressure',
    {P1:100000,V1:100,V2:1},10000000]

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

  const P1 = 50+450*random();
  const P2 = 50+450*random();
  const V1 = 0.1+20*random();

  const V2 = P.calculate(
    'boyle-final-volume',
    {P1,P2,V1}
  );

  verify(
    P2*V2,
    P1*V1,
    'conservacion-PV',
    {P1,P2,V1,V2}
  );

  verify(
    P.calculate(
      'boyle-final-pressure',
      {P1,V1,V2}
    ),
    P2,
    'recuperacion-presion-final',
    {P1,P2,V1,V2}
  );

  verify(
    P.calculate(
      'boyle-initial-pressure',
      {P2,V1,V2}
    ),
    P1,
    'recuperacion-presion-inicial',
    {P1,P2,V1,V2}
  );

  verify(
    P.calculate(
      'boyle-initial-volume',
      {P1,P2,V2}
    ),
    V1,
    'recuperacion-volumen-inicial',
    {P1,P2,V1,V2}
  );

  verify(
    P.calculate(
      'boyle-pressure-ratio',
      {V1,V2}
    ),
    P2/P1,
    'relacion-presiones',
    {P1,P2,V1,V2}
  );

  verify(
    P.calculate(
      'boyle-volume-ratio',
      {P1,P2}
    ),
    V2/V1,
    'relacion-volumenes',
    {P1,P2,V1,V2}
  );

  verify(
    P.calculate(
      'boyle-mixed-pressure',
      {P1:P1/101.325,P2,V1}
    ),
    V2,
    'conversion-presion',
    {P1,P2,V1,V2}
  );

  verify(
    P.calculate(
      'boyle-mixed-volume',
      {P1,P2,V1:V1*1000}
    ),
    V2,
    'conversion-volumen',
    {P1,P2,V1,V2}
  );

  const rho = 500+1500*random();
  const Patm = 80000+40000*random();

  const h1 = 0.1+100*random();
  const h2 = 0.1+100*random();

  const initialVolume = 0.1+20*random();

  const initialPressure =
    Patm+rho*9.8*h1;

  const finalPressure =
    Patm+rho*9.8*h2;

  const finalVolume = P.calculate(
    'bubble-depth-volume',
    {V1:initialVolume,rho,Patm,h1,h2}
  );

  verify(
    finalPressure*finalVolume,
    initialPressure*initialVolume,
    'conservacion-PV-burbuja',
    {rho,Patm,h1,h2}
  );

  verify(
    P.calculate(
      'bubble-initial-depth',
      {
        V1:initialVolume,
        V2:finalVolume,
        rho,Patm,h2
      }
    ),
    h1,
    'recuperacion-profundidad-inicial',
    {rho,Patm,h1,h2}
  );

  verify(
    P.calculate(
      'bubble-final-depth',
      {
        V1:initialVolume,
        V2:finalVolume,
        rho,Patm,h1
      }
    ),
    h2,
    'recuperacion-profundidad-final',
    {rho,Patm,h1,h2}
  );

  verify(
    P.calculate(
      'bubble-surface-volume',
      {V1:initialVolume,rho,Patm,h1}
    ),
    P.calculate(
      'bubble-depth-volume',
      {V1:initialVolume,rho,Patm,h1,h2:0}
    ),
    'equivalencia-superficie',
    {rho,Patm,h1}
  );

}

console.log('OK | Conservacion del producto PV');
console.log('OK | Recuperacion de presiones');
console.log('OK | Recuperacion de volumenes');
console.log('OK | Relaciones de proporcionalidad');
console.log('OK | Conversiones de unidades');
console.log('OK | Conservacion PV en burbujas');
console.log('OK | Recuperacion de profundidades');
console.log('OK | Equivalencia en la superficie');

// VALIDACION DE ENTRADAS INVALIDAS

let rejected = 0;

for(const model of models){

  const defaults = P.defaults(model.id);

  for(const field of model.fields){

    const invalidValues = [
      NaN,Infinity,-Infinity,
      '', 'abc',null,undefined
    ];

    if(!field.signed){
      invalidValues.push(-1);
    }

    if(!field.signed && !field.nonnegative){
      invalidValues.push(0);
    }

    if(field.max!==undefined){
      invalidValues.push(field.max+1);
    }

    for(const invalid of invalidValues){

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

const incompatible = [

  ['bubble-initial-depth',
    {V1:10,V2:1,rho:1000,h2:0,Patm:98000}],

  ['bubble-final-depth',
    {V1:1,V2:10,rho:1000,h1:0,Patm:98000}],

  ['bubble-initial-depth',
    {V1:10,V2:1,rho:1000,h2:10,Patm:98000}],

  ['bubble-final-depth',
    {V1:1,V2:10,rho:1000,h1:10,Patm:98000}]

];

for(const [id,data] of incompatible){

  assert.throws(
    ()=>P.calculate(id,data)
  );

  assert.throws(
    ()=>C.create(id,data)
  );

  checks+=2;

  console.log('OK | Restriccion fisica | '+id);

}

assert.equal(cases,60030);

console.log('');
console.log('Modelos:',models.length);
console.log('Casos:',cases);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'AUDITORIA INDEPENDIENTE DE BOYLE VALIDADA'
);
