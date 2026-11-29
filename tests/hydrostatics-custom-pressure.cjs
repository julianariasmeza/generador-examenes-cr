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
const H = window.STEMHydrostaticsBank;

assert.equal(P.models().length,24);
assert.equal(C.models().length,24);

let generated = 0;
let figures = 0;
let checks = 0;

function verify(model,data){

  const original = JSON.stringify(data);

  const z = C.create(model.id,data);

  const result = P.calculate(model.id,data);

  assert.equal(
    z.r,
    `${H.f(result)} ${model.unit}`.trim()
  );

  assert.ok(z.q.length>20);

  assert.ok(z.s.includes(z.r));

  assert.equal(z.options.length,4);

  assert.equal(
    new Set(z.options).size,4
  );

  assert.ok(z.options.includes(z.r));

  assert.equal(z.topic,model.topic);

  assert.equal(
    z.hydrostaticsParameters.model,
    model.id
  );

  assert.deepEqual(
    z.hydrostaticsParameters.values,
    P.validate(model.id,data)
  );

  assert.equal(
    JSON.stringify(data),
    original
  );

  checks+=10;

  if(z.hydrostaticsData){

    assert.ok([

      'cube',
      'prism',
      'sphere',
      'cylinder',
      'normalPressure',
      'weightPressure',
      'pressureOrientations',
      'compareContactAreas',
      'obliquePressure',
      'obliqueWeightPressure'

    ].includes(z.hydrostaticsData.type));

    figures++;
    checks++;

  }

  generated++;

  return z;

}

for(const model of P.models()){

  assert.ok(C.has(model.id));

  for(let i=0;i<1000;i++){

    const data = P.defaults(model.id);

    if(i>0){

      for(const field of model.fields){

        if(field.key==='angle'){

          data.angle=Math.random()*90;

        }else{

          data[field.key]*=
            0.2+Math.random()*4;

        }

      }

      if(model.id==='oblique-up-pressure'){

        data.F=Math.min(
          data.F,
          data.m*9.8*0.95
        );

      }

    }

    verify(model,data);

  }

  console.log('OK | '+model.id);

}

assert.equal(generated,24000);
assert.equal(figures,19000);

// CASOS ESPECIALES

const cases = [

  [
    'solid-pressure',
    {F:0,A:0.2},
    '0 Pa'
  ],

  [
    'oblique-surface-pressure',
    {F:400,A:0.2,angle:0},
    '0 Pa'
  ],

  [
    'oblique-normal-pressure',
    {F:400,A:0.2,angle:90},
    '0 Pa'
  ],

  [
    'oblique-up-pressure',
    {m:10,F:98,A:0.2,angle:90},
    '0 Pa'
  ],

  [
    'contact-pressure-change',
    {F:400,A1:0.1,A2:0.4},
    '-3000 Pa'
  ],

  [
    'contact-pressure-change',
    {F:400,A1:0.2,A2:0.2},
    '0 Pa'
  ]

];

for(const [id,data,expected] of cases){

  const z = verify(P.get(id),data);

  assert.equal(z.r,expected);

  checks++;

}

assert.throws(()=>C.create(

  'oblique-up-pressure',

  {
    m:10,
    F:200,
    A:0.2,
    angle:90
  }

));

checks++;

console.log('');
console.log('Plantillas:',C.models().length);
console.log('Ejercicios generados:',generated);
console.log('Metadatos graficos:',figures);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'GENERADOR PERSONALIZADO DE PRESION VALIDADO'
);
