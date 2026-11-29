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
  'hidrostatica-parametros-pascal.js'

]){

  vm.runInThisContext(

    fs.readFileSync(
      'banks/physics/'+file,'utf8'
    ),

    {filename:file}

  );

}

const P = window.STEMHydrostaticsParameters;

let checks = 0;

function equal(actual,expected){

  assert.ok(

    Math.abs(actual-expected)<=
      1e-10*Math.max(1,Math.abs(expected)),

    actual+' != '+expected

  );

  checks++;

}

function test(id,data,expected){

  equal(
    P.calculate(id,data),
    expected
  );

}

assert.equal(P.models().length,49);

// CASOS CONOCIDOS

test(
  'pascal-output-force',
  {F1:200,A1:0.02,A2:0.4},
  4000
);

test(
  'pascal-input-force',
  {F2:4000,A1:0.02,A2:0.4},
  200
);

test(
  'pascal-output-area',
  {F1:200,F2:4000,A1:0.02},
  0.4
);

test(
  'pascal-input-area',
  {F1:200,F2:4000,A2:0.4},
  0.02
);

test(
  'pascal-vehicle',
  {m:1500,A1:0.02,A2:0.4},
  735
);

test(
  'pascal-radii',
  {F1:200,r1:3,r2:15},
  5000
);

test(
  'pascal-output-displacement',
  {A1:0.02,A2:0.4,d1:0.5},
  0.025
);

test(
  'pascal-input-displacement',
  {A1:0.02,A2:0.4,d2:0.025},
  0.5
);

test(
  'pascal-force-displacement',
  {F1:200,F2:4000,d1:0.5},
  0.025
);

test(
  'pascal-mechanical-advantage',
  {A1:0.02,A2:0.4},
  20
);

// CASOS ALEATORIOS

const random = (min,max)=>
  min+Math.random()*(max-min);

for(let i=0;i<1000;i++){

  const F1 = random(10,1000);

  const A1 = random(0.001,0.1);
  const A2 = random(0.001,2);

  const F2 = F1*A2/A1;

  const m = random(100,5000);

  const r1 = random(1,10);
  const r2 = random(1,50);

  const d1 = random(0.01,2);
  const d2 = A1*d1/A2;

  test(
    'pascal-output-force',
    {F1,A1,A2},
    F2
  );

  test(
    'pascal-input-force',
    {F2,A1,A2},
    F1
  );

  test(
    'pascal-output-area',
    {F1,F2,A1},
    A2
  );

  test(
    'pascal-input-area',
    {F1,F2,A2},
    A1
  );

  test(
    'pascal-vehicle',
    {m,A1,A2},
    m*9.8*A1/A2
  );

  test(
    'pascal-radii',
    {F1,r1,r2},
    F1*Math.PI*r2*r2/
      (Math.PI*r1*r1)
  );

  test(
    'pascal-output-displacement',
    {A1,A2,d1},
    d2
  );

  test(
    'pascal-input-displacement',
    {A1,A2,d2},
    d1
  );

  test(
    'pascal-force-displacement',
    {F1,F2,d1},
    d2
  );

  test(
    'pascal-mechanical-advantage',
    {A1,A2},
    A2/A1
  );

  // Conservacion del volumen.

  const outputDisplacement =
    P.calculate(
      'pascal-output-displacement',
      {A1,A2,d1}
    );

  equal(
    A1*d1,
    A2*outputDisplacement
  );

  // Conservacion del trabajo ideal.

  const outputForce =
    P.calculate(
      'pascal-output-force',
      {F1,A1,A2}
    );

  equal(
    F1*d1,
    outputForce*outputDisplacement
  );

  // Igualdad de presiones.

  equal(
    F1/A1,
    outputForce/A2
  );

}

// VALIDACION DE PARAMETROS

const models = P.models().filter(
  model=>model.topic==='Principio de Pascal'
);

assert.equal(models.length,10);

for(const model of models){

  const defaults = P.defaults(model.id);

  assert.ok(
    Number.isFinite(
      P.calculate(model.id,defaults)
    )
  );

  checks++;

  for(const field of model.fields){

    for(const invalid of [

      0,
      -1,
      NaN,
      Infinity,
      -Infinity,
      '',
      'abc',
      null,
      undefined

    ]){

      assert.throws(()=>P.calculate(

        model.id,

        {
          ...defaults,
          [field.key]:invalid
        }

      ));

      checks++;

    }

  }

  console.log('OK | '+model.label);

}

console.log('');
console.log('Modelos nuevos:',models.length);
console.log('Modelos acumulados:',P.models().length);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'MOTOR PARAMETRICO DE PASCAL VALIDADO'
);
