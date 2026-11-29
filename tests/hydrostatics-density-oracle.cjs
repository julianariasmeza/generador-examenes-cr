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
  'hidrostatica-personalizada.js',
  'hidrostatica-personalizada-densidad.js'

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

  'density-rho': d => d.m/d.V,

  'density-mass': d => d.rho*d.V,

  'density-volume': d => d.m/d.rho,

  'density-cube': d =>
    d.m/(d.a*d.a*d.a),

  'mass-cube': d =>
    d.rho*d.a*d.a*d.a,

  'density-prism': d =>
    d.m/(d.a*d.b*d.h),

  'mass-prism': d =>
    d.rho*d.a*d.b*d.h,

  'density-sphere': d =>
    3*d.m/(4*Math.PI*d.r**3),

  'mass-sphere': d =>
    4*Math.PI*d.rho*d.r**3/3,

  'density-cylinder': d =>
    d.m/(Math.PI*d.r**2*d.h),

  'mass-cylinder': d =>
    Math.PI*d.r**2*d.h*d.rho,

  'weight-sphere': d =>
    4*Math.PI*d.r**3*d.rho*g/3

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

assert.equal(P.models().length,12);

assert.equal(Object.keys(oracle).length,12);

for(const model of P.models()){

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

assert.equal(cases,60000);

console.log('');
console.log('Modelos:',P.models().length);
console.log('Casos:',cases);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'AUDITORIA INDEPENDIENTE DE DENSIDAD VALIDADA'
);
