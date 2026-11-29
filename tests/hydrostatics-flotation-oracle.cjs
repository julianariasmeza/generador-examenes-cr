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
  'hidrostatica-personalizada.js',
  'hidrostatica-personalizada-densidad.js',
  'hidrostatica-personalizada-presion.js',
  'hidrostatica-personalizada-fluidos.js',
  'hidrostatica-personalizada-pascal.js',
  'hidrostatica-personalizada-arquimedes.js',
  'hidrostatica-personalizada-flotacion.js'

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

  'floating-buoyancy': d =>
    d.m*9.8,

  'floating-volume-mass': d =>
    d.m/d.rhoFluid,

  'floating-submerged-percent': d =>
    100*d.rhoBody/d.rhoFluid,

  'floating-emerged-percent': d =>
    100*(d.rhoFluid-d.rhoBody)/d.rhoFluid,

  'floating-body-density': d =>
    d.rhoFluid*d.percent/100,

  'floating-volume-density': d =>
    d.rhoBody*d.V/d.rhoFluid,

  'apparent-weight': d =>
    d.W-d.E,

  'apparent-buoyancy': d =>
    d.W-d.Wap,

  'apparent-real-weight': d =>
    d.Wap+d.E,

  'apparent-volume': d =>
    (d.W-d.Wap)/(9.8*d.rhoFluid),

  'apparent-fluid-density': d =>
    (d.W-d.Wap)/(9.8*d.V),

  'fluid-net-force': d =>
    9.8*(d.rhoFluid*d.V-d.m),

  'fluid-acceleration': d =>
    9.8*(d.rhoFluid*d.V-d.m)/d.m,

  'fluid-net-force-density': d =>
    (d.rhoFluid-d.rhoBody)*9.8*d.V,

  'fluid-acceleration-density': d =>
    9.8*(d.rhoFluid-d.rhoBody)/d.rhoBody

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

assert.equal(P.models().length,74);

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

      if(id.startsWith('floating-')){

        if('rhoBody' in data && 'rhoFluid' in data){

          data.rhoBody =
            data.rhoFluid*(0.01+0.98*random());

        }

        if('percent' in data){

          data.percent = 1+99*random();

        }

      }

      if(id==='apparent-weight'){

        data.E = data.W*(0.01+0.98*random());

      }

      if([

        'apparent-buoyancy',
        'apparent-volume',
        'apparent-fluid-density'

      ].includes(id)){

        data.Wap = data.W*(0.01+0.98*random());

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

// CASOS ESPECIALES

const special = [

  ['floating-buoyancy',
    {m:20},196],

  ['floating-volume-mass',
    {m:20,rhoFluid:1000},0.02],

  ['floating-submerged-percent',
    {rhoBody:600,rhoFluid:1000},60],

  ['floating-submerged-percent',
    {rhoBody:1000,rhoFluid:1000},100],

  ['floating-emerged-percent',
    {rhoBody:600,rhoFluid:1000},40],

  ['floating-emerged-percent',
    {rhoBody:1000,rhoFluid:1000},0],

  ['floating-body-density',
    {rhoFluid:1000,percent:60},600],

  ['floating-body-density',
    {rhoFluid:1000,percent:100},1000],

  ['floating-volume-density',
    {rhoBody:600,rhoFluid:1000,V:0.025},0.015],

  ['floating-volume-density',
    {rhoBody:1000,rhoFluid:1000,V:0.025},0.025],

  ['apparent-weight',
    {W:300,E:200},100],

  ['apparent-weight',
    {W:300,E:300},0],

  ['apparent-buoyancy',
    {W:300,Wap:100},200],

  ['apparent-real-weight',
    {Wap:100,E:200},300],

  ['apparent-volume',
    {W:300,Wap:104,rhoFluid:1000},0.02],

  ['apparent-fluid-density',
    {W:300,Wap:104,V:0.02},1000],

  ['fluid-net-force',
    {m:20,V:0.025,rhoFluid:1000},49],

  ['fluid-net-force',
    {m:30,V:0.025,rhoFluid:1000},-49],

  ['fluid-net-force',
    {m:25,V:0.025,rhoFluid:1000},0],

  ['fluid-acceleration',
    {m:20,V:0.025,rhoFluid:1000},2.45],

  ['fluid-acceleration',
    {m:40,V:0.02,rhoFluid:1000},-4.9],

  ['fluid-acceleration',
    {m:25,V:0.025,rhoFluid:1000},0],

  ['fluid-net-force-density',
    {rhoBody:600,rhoFluid:1000,V:0.025},98],

  ['fluid-net-force-density',
    {rhoBody:1400,rhoFluid:1000,V:0.025},-98],

  ['fluid-net-force-density',
    {rhoBody:1000,rhoFluid:1000,V:0.025},0],

  ['fluid-acceleration-density',
    {rhoBody:500,rhoFluid:1000},9.8],

  ['fluid-acceleration-density',
    {rhoBody:2000,rhoFluid:1000},-4.9],

  ['fluid-acceleration-density',
    {rhoBody:1000,rhoFluid:1000},0]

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

  const rhoFluid = 500+1500*random();

  const rhoBody =
    rhoFluid*(0.01+0.98*random());

  const V = 0.001+2*random();

  const m = rhoBody*V;

  const data = {rhoBody,rhoFluid,V};

  const submerged = P.calculate(
    'floating-submerged-percent',
    data
  );

  const emerged = P.calculate(
    'floating-emerged-percent',
    data
  );

  verify(
    submerged+emerged,
    100,
    'suma-porcentajes',
    data
  );

  verify(
    P.calculate(
      'floating-body-density',
      {rhoFluid,percent:submerged}
    ),
    rhoBody,
    'recuperacion-densidad',
    data
  );

  const Vs = P.calculate(
    'floating-volume-density',
    data
  );

  verify(
    Vs,
    P.calculate(
      'floating-volume-mass',
      {m,rhoFluid}
    ),
    'equivalencia-volumen',
    data
  );

  verify(
    rhoFluid*9.8*Vs,
    m*9.8,
    'equilibrio-flotacion',
    data
  );

  const FR = P.calculate(
    'fluid-net-force',
    {m,V,rhoFluid}
  );

  verify(
    FR,
    P.calculate(
      'fluid-net-force-density',
      data
    ),
    'equivalencia-fuerza',
    data
  );

  const acceleration = P.calculate(
    'fluid-acceleration',
    {m,V,rhoFluid}
  );

  verify(
    acceleration,
    P.calculate(
      'fluid-acceleration-density',
      data
    ),
    'equivalencia-aceleracion',
    data
  );

  verify(
    m*acceleration,
    FR,
    'segunda-ley-newton',
    data
  );

  const W = 100+900*random();

  const E = W*(0.01+0.98*random());

  const Wap = P.calculate(
    'apparent-weight',
    {W,E}
  );

  verify(
    Wap+E,
    W,
    'equilibrio-peso-aparente',
    {W,E,Wap}
  );

  verify(
    P.calculate(
      'apparent-buoyancy',
      {W,Wap}
    ),
    E,
    'recuperacion-empuje',
    {W,E,Wap}
  );

  verify(
    P.calculate(
      'apparent-real-weight',
      {Wap,E}
    ),
    W,
    'recuperacion-peso-real',
    {W,E,Wap}
  );

}

console.log('OK | Suma de porcentajes');
console.log('OK | Recuperacion de densidad');
console.log('OK | Equivalencia de volumen');
console.log('OK | Equilibrio de flotacion');
console.log('OK | Equivalencia de fuerza');
console.log('OK | Equivalencia de aceleracion');
console.log('OK | Segunda ley de Newton');
console.log('OK | Equilibrio de peso aparente');
console.log('OK | Recuperacion del empuje');
console.log('OK | Recuperacion del peso real');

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

  ['floating-submerged-percent',
    {rhoBody:1200,rhoFluid:1000}],

  ['floating-emerged-percent',
    {rhoBody:1200,rhoFluid:1000}],

  ['floating-volume-density',
    {rhoBody:1200,rhoFluid:1000,V:0.025}],

  ['floating-body-density',
    {rhoFluid:1000,percent:101}],

  ['apparent-weight',
    {W:100,E:200}],

  ['apparent-buoyancy',
    {W:100,Wap:200}],

  ['apparent-volume',
    {W:100,Wap:200,rhoFluid:1000}],

  ['apparent-fluid-density',
    {W:100,Wap:200,V:0.025}]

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

assert.equal(cases,75028);

console.log('');
console.log('Modelos:',models.length);
console.log('Casos:',cases);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'AUDITORIA INDEPENDIENTE DE FLOTACION VALIDADA'
);
