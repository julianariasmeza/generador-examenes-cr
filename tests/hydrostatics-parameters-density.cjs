'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

global.window = global;

for(const file of [

  'index.js',
  'hidrostatica-utils.js',
  'hidrostatica-parametros.js',
  'hidrostatica-parametros-densidad.js'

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
    Math.abs(actual-expected) <=
      1e-10*Math.max(1,Math.abs(expected)),

    actual+' != '+expected
  );

  checks++;

}

assert.equal(P.models().length,12);

// Casos conocidos.

equal(
  P.calculate('density-rho',{m:12,V:0.015}),
  800
);

equal(
  P.calculate('density-mass',{rho:2700,V:0.02}),
  54
);

equal(
  P.calculate('density-volume',{m:20,rho:1000}),
  0.02
);

equal(
  P.calculate('density-cube',{a:0.2,m:8}),
  1000
);

equal(
  P.calculate('mass-cube',{a:0.2,rho:1000}),
  8
);

equal(
  P.calculate('density-rho',{m:'12',V:'0,015'}),
  800
);

// Pruebas aleatorias independientes.

const random = (min,max)=>
  min+Math.random()*(max-min);

for(let i=0;i<1000;i++){

  const m = random(1,100);
  const V = random(0.001,0.5);
  const rho = random(100,20000);

  const a = random(0.05,2);
  const b = random(0.05,2);
  const h = random(0.05,2);
  const r = random(0.05,1);

  equal(
    P.calculate('density-rho',{m,V}),
    m/V
  );

  equal(
    P.calculate('density-mass',{rho,V}),
    rho*V
  );

  equal(
    P.calculate('density-volume',{m,rho}),
    m/rho
  );

  equal(
    P.calculate('density-cube',{m,a}),
    m/(a*a*a)
  );

  equal(
    P.calculate('mass-cube',{rho,a}),
    rho*a*a*a
  );

  equal(
    P.calculate('density-prism',{m,a,b,h}),
    m/(a*b*h)
  );

  equal(
    P.calculate('mass-prism',{rho,a,b,h}),
    rho*a*b*h
  );

  equal(
    P.calculate('density-sphere',{m,r}),
    3*m/(4*Math.PI*r*r*r)
  );

  equal(
    P.calculate('mass-sphere',{rho,r}),
    4*Math.PI*r*r*r*rho/3
  );

  equal(
    P.calculate('density-cylinder',{m,r,h}),
    m/(Math.PI*r*r*h)
  );

  equal(
    P.calculate('mass-cylinder',{rho,r,h}),
    Math.PI*r*r*h*rho
  );

  equal(
    P.calculate('weight-sphere',{rho,r}),
    4*Math.PI*r*r*r*rho*9.8/3
  );

}

// Validacion de entradas incorrectas.

for(const model of P.models()){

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

assert.throws(()=>P.calculate('inexistente',{}));

checks++;

console.log('');
console.log('Modelos:',P.models().length);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');
console.log('MOTOR PARAMETRICO DE DENSIDAD VALIDADO');
