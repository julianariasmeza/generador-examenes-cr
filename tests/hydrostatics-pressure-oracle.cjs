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
  'hidrostatica-personalizada.js',
  'hidrostatica-personalizada-densidad.js',
  'hidrostatica-personalizada-presion.js'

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

const rad = angle =>
  angle*Math.PI/180;

const oracle = {

  'solid-pressure': d =>
    d.F/d.A,

  'solid-force': d =>
    d.P*d.A,

  'solid-area': d =>
    d.F/d.P,

  'solid-weight-pressure': d =>
    d.m*g/d.A,

  'solid-pressure-cm2': d =>
    d.F*10000/d.Acm,

  'contact-max-pressure': d =>
    Math.max(
      d.m*g/(d.a*d.b),
      d.m*g/(d.a*d.h),
      d.m*g/(d.b*d.h)
    ),

  'contact-min-pressure': d =>
    Math.min(
      d.m*g/(d.a*d.b),
      d.m*g/(d.a*d.h),
      d.m*g/(d.b*d.h)
    ),

  'contact-pressure-change': d =>
    d.F/d.A2-d.F/d.A1,

  'oblique-surface-pressure': d =>
    d.angle===0
      ? 0
      : d.F*Math.sin(rad(d.angle))/d.A,

  'oblique-normal-pressure': d =>
    d.angle===90
      ? 0
      : d.F*Math.cos(rad(d.angle))/d.A,

  'oblique-down-pressure': d =>
    (d.m*g+d.F*Math.sin(rad(d.angle)))/d.A,

  'oblique-up-pressure': d =>
    Math.max(
      0,
      d.m*g-d.F*Math.sin(rad(d.angle))
    )/d.A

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

assert.equal(P.models().length,24);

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

        if(key==='angle'){

          data[key] = 90*random();

        }else{

          data[key] *= 0.2+4*random();

        }

      }

    }

    if(id==='oblique-up-pressure'){

      data.F = Math.min(
        data.F,
        data.m*g*0.95
      );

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

// Casos especiales independientes.

const special = [

  [
    'solid-pressure',
    {F:0,A:0.2},
    0
  ],

  [
    'solid-pressure-cm2',
    {F:400,Acm:200},
    20000
  ],

  [
    'contact-max-pressure',
    {m:10,a:0.2,b:0.3,h:0.4},
    98/0.06
  ],

  [
    'contact-min-pressure',
    {m:10,a:0.2,b:0.3,h:0.4},
    98/0.12
  ],

  [
    'contact-pressure-change',
    {F:400,A1:0.1,A2:0.4},
    -3000
  ],

  [
    'contact-pressure-change',
    {F:400,A1:0.4,A2:0.1},
    3000
  ],

  [
    'contact-pressure-change',
    {F:400,A1:0.2,A2:0.2},
    0
  ],

  [
    'oblique-surface-pressure',
    {F:200,A:0.1,angle:0},
    0
  ],

  [
    'oblique-surface-pressure',
    {F:200,A:0.1,angle:90},
    2000
  ],

  [
    'oblique-normal-pressure',
    {F:200,A:0.1,angle:0},
    2000
  ],

  [
    'oblique-normal-pressure',
    {F:200,A:0.1,angle:90},
    0
  ],

  [
    'oblique-down-pressure',
    {m:10,F:100,A:0.2,angle:30},
    740
  ],

  [
    'oblique-up-pressure',
    {m:10,F:100,A:0.2,angle:30},
    240
  ],

  [
    'oblique-up-pressure',
    {m:10,F:98,A:0.2,angle:90},
    0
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

// Entradas fisicamente invalidas.

const invalid = [

  [
    'solid-pressure',
    {F:100,A:0}
  ],

  [
    'oblique-surface-pressure',
    {F:100,A:0.2,angle:-1}
  ],

  [
    'oblique-normal-pressure',
    {F:100,A:0.2,angle:91}
  ],

  [
    'oblique-up-pressure',
    {m:10,F:200,A:0.2,angle:90}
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

assert.equal(cases,60014);

console.log('');
console.log('Modelos:',models.length);
console.log('Casos:',cases);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'AUDITORIA INDEPENDIENTE DE PRESION VALIDADA'
);
