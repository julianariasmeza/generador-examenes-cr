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
  'hidrostatica-personalizada.js',
  'hidrostatica-personalizada-densidad.js',
  'hidrostatica-personalizada-presion.js',
  'hidrostatica-personalizada-fluidos.js'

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

const atmosphere = 101325;

const oracle = {

  'hydro-pressure': d =>
    d.rho*g*d.h,

  'hydro-depth': d =>
    d.P/(d.rho*g),

  'hydro-density': d =>
    d.P/(g*d.h),

  'hydro-depth-difference': d =>
    d.rho*g*(d.h2-d.h1),

  'hydro-liquid-difference': d =>
    (d.rho2-d.rho1)*g*d.h,

  'pressure-atm-pa': d =>
    d.P*atmosphere,

  'pressure-pa-atm': d =>
    d.P/atmosphere,

  'pressure-atm-kpa': d =>
    d.P*101.325,

  'pressure-kpa-atm': d =>
    d.P/101.325,

  'pressure-mmhg-pa': d =>
    d.P*atmosphere/760,

  'absolute-liquid-pressure': d =>
    d.Patm+d.rho*g*d.h,

  'gauge-pressure': d =>
    d.Pabs-d.Patm,

  'absolute-gas-pressure': d =>
    d.Patm+d.Pg,

  'absolute-liquid-depth': d =>
    (d.Pabs-d.Patm)/(d.rho*g),

  'absolute-liquid-density': d =>
    (d.Pabs-d.Patm)/(g*d.h)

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

  const suffix = ' '+unit;

  assert.ok(
    answer.endsWith(suffix),
    'Unidad incorrecta: '+answer
  );

  checks++;

  let text = answer
    .slice(0,-suffix.length)
    .trim()
    .replace(',','.');

  const superscripts = {
    '⁻':'-',
    '⁺':'+',
    '⁰':'0',
    '¹':'1',
    '²':'2',
    '³':'3',
    '⁴':'4',
    '⁵':'5',
    '⁶':'6',
    '⁷':'7',
    '⁸':'8',
    '⁹':'9'
  };

  text = text.replace(
    /[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]/g,
    c=>superscripts[c]
  );

  text = text.replace(
    /\s*×\s*10([+-]?\d+)$/,
    'e$1'
  );

  const value = Number(text);

  check(
    Number.isFinite(value),
    'Respuesta numerica invalida',
    {answer}
  );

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

assert.equal(P.models().length,39);

const models = P.models().filter(
  model=>Object.hasOwn(oracle,model.id)
);

assert.equal(models.length,15);

assert.equal(Object.keys(oracle).length,15);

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

      if(id==='gauge-pressure'){

        data.Pabs =
          data.Patm*(0.1+2.9*random());

      }

      if(id==='absolute-gas-pressure'){

        data.Pg =
          data.Patm*(-0.9+3.9*random());

      }

      if([

        'absolute-liquid-depth',
        'absolute-liquid-density'

      ].includes(id)){

        data.Pabs =
          data.Patm+100+500000*random();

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

assert.equal(cases,75000);

// Casos especiales independientes.

const special = [

  [
    'hydro-pressure',
    {rho:1000,h:0},
    0
  ],

  [
    'hydro-pressure',
    {rho:1000,h:5},
    49000
  ],

  [
    'hydro-depth',
    {rho:1000,P:0},
    0
  ],

  [
    'hydro-depth',
    {rho:1000,P:49000},
    5
  ],

  [
    'hydro-density',
    {P:49000,h:5},
    1000
  ],

  [
    'hydro-depth-difference',
    {rho:1000,h1:2,h2:8},
    58800
  ],

  [
    'hydro-depth-difference',
    {rho:1000,h1:8,h2:2},
    -58800
  ],

  [
    'hydro-depth-difference',
    {rho:1000,h1:5,h2:5},
    0
  ],

  [
    'hydro-liquid-difference',
    {rho1:850,rho2:1000,h:5},
    7350
  ],

  [
    'hydro-liquid-difference',
    {rho1:1000,rho2:850,h:5},
    -7350
  ],

  [
    'hydro-liquid-difference',
    {rho1:1000,rho2:1000,h:5},
    0
  ],

  [
    'pressure-atm-pa',
    {P:2},
    202650
  ],

  [
    'pressure-pa-atm',
    {P:202650},
    2
  ],

  [
    'pressure-atm-kpa',
    {P:2},
    202.65
  ],

  [
    'pressure-kpa-atm',
    {P:202.65},
    2
  ],

  [
    'pressure-mmhg-pa',
    {P:760},
    101325
  ],

  [
    'absolute-liquid-pressure',
    {rho:1000,h:0,Patm:101325},
    101325
  ],

  [
    'absolute-liquid-pressure',
    {rho:1000,h:5,Patm:101325},
    150325
  ],

  [
    'gauge-pressure',
    {Pabs:150325,Patm:101325},
    49000
  ],

  [
    'gauge-pressure',
    {Pabs:81325,Patm:101325},
    -20000
  ],

  [
    'gauge-pressure',
    {Pabs:101325,Patm:101325},
    0
  ],

  [
    'absolute-gas-pressure',
    {Pg:-20000,Patm:101325},
    81325
  ],

  [
    'absolute-gas-pressure',
    {Pg:0,Patm:101325},
    101325
  ],

  [
    'absolute-liquid-depth',
    {Pabs:101325,rho:1000,Patm:101325},
    0
  ],

  [
    'absolute-liquid-depth',
    {Pabs:150325,rho:1000,Patm:101325},
    5
  ],

  [
    'absolute-liquid-density',
    {Pabs:150325,h:5,Patm:101325},
    1000
  ]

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

// Condiciones fisicamente incompatibles.

const invalid = [

  [
    'absolute-gas-pressure',
    {Pg:-101325,Patm:101325}
  ],

  [
    'absolute-gas-pressure',
    {Pg:-120000,Patm:101325}
  ],

  [
    'absolute-liquid-depth',
    {Pabs:80000,rho:1000,Patm:101325}
  ],

  [
    'absolute-liquid-density',
    {Pabs:101325,h:5,Patm:101325}
  ],

  [
    'hydro-density',
    {P:49000,h:0}
  ],

  [
    'hydro-pressure',
    {rho:1000,h:-5}
  ]

];

for(const [id,data] of invalid){

  assert.throws(
    ()=>P.calculate(id,data)
  );

  assert.throws(
    ()=>C.create(id,data)
  );

  checks+=2;

  console.log('OK | Entrada rechazada | '+id);

}

assert.equal(cases,75026);

console.log('');
console.log('Modelos:',models.length);
console.log('Casos:',cases);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'AUDITORIA INDEPENDIENTE DE FLUIDOS VALIDADA'
);
