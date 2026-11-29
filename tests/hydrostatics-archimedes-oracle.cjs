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
  'hidrostatica-personalizada.js',
  'hidrostatica-personalizada-densidad.js',
  'hidrostatica-personalizada-presion.js',
  'hidrostatica-personalizada-fluidos.js',
  'hidrostatica-personalizada-pascal.js',
  'hidrostatica-personalizada-arquimedes.js'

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

  'archimedes-buoyancy': d =>
    d.rho*9.8*d.V,

  'archimedes-volume': d =>
    d.E/(d.rho*9.8),

  'archimedes-density': d =>
    d.E/(9.8*d.V),

  'archimedes-cm3': d =>
    d.rho*9.8*d.Vcm/1000000,

  'archimedes-liters': d =>
    d.rho*9.8*d.VL/1000,

  'archimedes-cube': d =>
    d.rho*9.8*d.a*d.a*d.a,

  'archimedes-prism': d =>
    d.rho*9.8*d.a*d.b*d.h,

  'archimedes-sphere': d =>
    4*Math.PI*d.r**3*d.rho*9.8/3,

  'archimedes-cylinder': d =>
    Math.PI*d.r**2*d.h*d.rho*9.8,

  'archimedes-difference': d =>
    (d.rho2-d.rho1)*9.8*d.V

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

assert.equal(P.models().length,59);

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

  ['archimedes-buoyancy',
    {rho:1000,V:0.025},245],

  ['archimedes-volume',
    {rho:1000,E:245},0.025],

  ['archimedes-density',
    {E:245,V:0.025},1000],

  ['archimedes-cm3',
    {rho:1000,Vcm:500},4.9],

  ['archimedes-cm3',
    {rho:1000,Vcm:1000000},9800],

  ['archimedes-liters',
    {rho:1000,VL:15},147],

  ['archimedes-liters',
    {rho:1000,VL:1000},9800],

  ['archimedes-cube',
    {rho:1000,a:0.1},9.8],

  ['archimedes-cube',
    {rho:1000,a:0.5},1225],

  ['archimedes-prism',
    {rho:1000,a:0.2,b:0.3,h:0.4},235.2],

  ['archimedes-sphere',
    {rho:1000,r:0.1},39.2*Math.PI/3],

  ['archimedes-cylinder',
    {rho:1000,r:0.1,h:0.5},49*Math.PI],

  ['archimedes-difference',
    {rho1:800,rho2:1000,V:0.025},49],

  ['archimedes-difference',
    {rho1:1000,rho2:800,V:0.025},-49],

  ['archimedes-difference',
    {rho1:1000,rho2:1000,V:0.025},0],

  ['archimedes-buoyancy',
    {rho:1000,V:0.0000001},0.00098],

  ['archimedes-buoyancy',
    {rho:1000,V:1000},9800000]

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

  const rho = 100+1900*random();
  const rho2 = 100+1900*random();
  const V = 0.001+2*random();

  const E = P.calculate(
    'archimedes-buoyancy',
    {rho,V}
  );

  verify(
    P.calculate(
      'archimedes-volume',
      {rho,E}
    ),
    V,
    'recuperacion-volumen',
    {rho,V,E}
  );

  verify(
    P.calculate(
      'archimedes-density',
      {E,V}
    ),
    rho,
    'recuperacion-densidad',
    {rho,V,E}
  );

  verify(
    P.calculate(
      'archimedes-cm3',
      {rho,Vcm:V*1000000}
    ),
    E,
    'equivalencia-cm3',
    {rho,V}
  );

  verify(
    P.calculate(
      'archimedes-liters',
      {rho,VL:V*1000}
    ),
    E,
    'equivalencia-litros',
    {rho,V}
  );

  verify(
    P.calculate(
      'archimedes-buoyancy',
      {rho,V:2*V}
    ),
    2*E,
    'proporcionalidad-volumen',
    {rho,V}
  );

  verify(
    P.calculate(
      'archimedes-buoyancy',
      {rho:2*rho,V}
    ),
    2*E,
    'proporcionalidad-densidad',
    {rho,V}
  );

  const difference = P.calculate(
    'archimedes-difference',
    {rho1:rho,rho2,V}
  );

  verify(
    difference,
    (rho2-rho)*9.8*V,
    'diferencia-empujes',
    {rho,rho2,V}
  );

  verify(
    P.calculate(
      'archimedes-difference',
      {rho1:rho2,rho2:rho,V}
    ),
    -difference,
    'simetria-diferencia',
    {rho,rho2,V}
  );

}

console.log('OK | Recuperacion del volumen');
console.log('OK | Recuperacion de la densidad');
console.log('OK | Conversion de cm3');
console.log('OK | Conversion de litros');
console.log('OK | Proporcionalidad con el volumen');
console.log('OK | Proporcionalidad con la densidad');
console.log('OK | Diferencia de empujes');
console.log('OK | Simetria de la diferencia');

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

assert.equal(cases,50017);

console.log('');
console.log('Modelos:',models.length);
console.log('Casos:',cases);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'AUDITORIA INDEPENDIENTE DE ARQUIMEDES VALIDADA'
);
