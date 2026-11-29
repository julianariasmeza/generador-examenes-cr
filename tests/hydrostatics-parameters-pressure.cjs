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
  'hidrostatica-parametros-presion.js'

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

function equal(id,data,expected){

  const actual = P.calculate(id,data);

  assert.ok(

    Math.abs(actual-expected)<=
      1e-10*Math.max(1,Math.abs(expected)),

    id+': '+actual+' != '+expected

  );

  checks++;

}

function reject(id,data){

  assert.throws(()=>P.calculate(id,data));

  checks++;

}

assert.equal(P.models().length,24);

// Casos conocidos.

equal(
  'solid-pressure',
  {F:400,A:0.2},
  2000
);

equal(
  'solid-force',
  {P:2000,A:0.2},
  400
);

equal(
  'solid-area',
  {F:400,P:2000},
  0.2
);

equal(
  'solid-pressure-cm2',
  {F:400,Acm:200},
  20000
);

equal(
  'solid-weight-pressure',
  {m:10,A:0.2},
  490
);

equal(
  'oblique-surface-pressure',
  {F:200,A:0.1,angle:30},
  1000
);

equal(
  'oblique-normal-pressure',
  {F:200,A:0.1,angle:60},
  1000
);

equal(
  'oblique-down-pressure',
  {m:10,F:100,A:0.2,angle:30},
  740
);

equal(
  'oblique-up-pressure',
  {m:10,F:100,A:0.2,angle:30},
  240
);

// Casos extremos.

equal(
  'oblique-surface-pressure',
  {F:100,A:0.2,angle:0},
  0
);

equal(
  'oblique-normal-pressure',
  {F:100,A:0.2,angle:90},
  0
);

equal(
  'oblique-up-pressure',
  {m:10,F:98,A:0.2,angle:90},
  0
);

equal(
  'contact-pressure-change',
  {F:100,A1:0.1,A2:0.2},
  -500
);

equal(
  'contact-pressure-change',
  {F:100,A1:0.2,A2:0.2},
  0
);

reject(
  'oblique-up-pressure',
  {m:10,F:200,A:0.2,angle:90}
);

reject(
  'oblique-surface-pressure',
  {F:100,A:0.2,angle:91}
);

reject(
  'oblique-surface-pressure',
  {F:100,A:0.2,angle:-1}
);

reject(
  'solid-pressure',
  {F:100,A:0}
);

// Casos aleatorios.

const random = (min,max)=>
  min+Math.random()*(max-min);

for(let i=0;i<1000;i++){

  const m = random(1,100);
  const F = random(1,1000);
  const A = random(0.01,2);
  const pressure = random(100,100000);

  const Acm = random(10,1000);

  const a = random(0.1,2);
  const b = random(0.1,2);
  const h = random(0.1,2);

  const A1 = random(0.01,2);
  const A2 = random(0.01,2);

  const angle = random(0,90);

  const rad = angle*Math.PI/180;

  const up = random(0,m*9.8);

  const areas = [
    a*b,a*h,b*h
  ].sort((x,y)=>x-y);

  equal(
    'solid-pressure',
    {F,A},
    F/A
  );

  equal(
    'solid-force',
    {P:pressure,A},
    pressure*A
  );

  equal(
    'solid-area',
    {F,P:pressure},
    F/pressure
  );

  equal(
    'solid-weight-pressure',
    {m,A},
    m*9.8/A
  );

  equal(
    'solid-pressure-cm2',
    {F,Acm},
    F*10000/Acm
  );

  equal(
    'contact-max-pressure',
    {m,a,b,h},
    m*9.8/areas[0]
  );

  equal(
    'contact-min-pressure',
    {m,a,b,h},
    m*9.8/areas[2]
  );

  equal(
    'contact-pressure-change',
    {F,A1,A2},
    F*(1/A2-1/A1)
  );

  equal(
    'oblique-surface-pressure',
    {F,A,angle},
    F*Math.sin(rad)/A
  );

  equal(
    'oblique-normal-pressure',
    {F,A,angle},
    F*Math.cos(rad)/A
  );

  equal(
    'oblique-down-pressure',
    {m,F,A,angle},
    (m*9.8+F*Math.sin(rad))/A
  );

  equal(
    'oblique-up-pressure',
    {m,F:up,A,angle},
    (m*9.8-up*Math.sin(rad))/A
  );

}

// Validacion general.

for(const model of P.models()){

  const defaults = P.defaults(model.id);

  assert.ok(
    Number.isFinite(
      P.calculate(model.id,defaults)
    )
  );

  checks++;

  for(const field of model.fields){

    const invalid = [

      -1,
      NaN,
      Infinity,
      -Infinity,
      '',
      'abc',
      null,
      undefined

    ];

    if(!field.nonnegative){
      invalid.push(0);
    }

    if(field.max!==undefined){
      invalid.push(field.max+1);
    }

    for(const value of invalid){

      reject(model.id,{

        ...defaults,
        [field.key]:value

      });

    }

  }

  console.log('OK | '+model.label);

}

console.log('');
console.log('Modelos acumulados:',P.models().length);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');
console.log('MOTOR PARAMETRICO DE PRESION VALIDADO');
