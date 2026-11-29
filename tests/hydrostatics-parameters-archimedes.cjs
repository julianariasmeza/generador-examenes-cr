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
  'hidrostatica-parametros-arquimedes.js'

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

assert.equal(P.models().length,59);

// ====================================
// CASOS CONOCIDOS
// ====================================

equal(
  'archimedes-buoyancy',
  {rho:1000,V:0.025},
  245
);

equal(
  'archimedes-volume',
  {rho:1000,E:245},
  0.025
);

equal(
  'archimedes-density',
  {E:245,V:0.025},
  1000
);

equal(
  'archimedes-cm3',
  {rho:1000,Vcm:500},
  4.9
);

equal(
  'archimedes-liters',
  {rho:1000,VL:15},
  147
);

equal(
  'archimedes-cube',
  {rho:1000,a:0.2},
  78.4
);

equal(
  'archimedes-prism',
  {rho:1000,a:0.3,b:0.2,h:0.4},
  235.2
);

equal(
  'archimedes-sphere',
  {rho:1000,r:0.15},
  44.1*Math.PI
);

equal(
  'archimedes-cylinder',
  {rho:1000,r:0.2,h:0.5},
  196*Math.PI
);

equal(
  'archimedes-difference',
  {rho1:850,rho2:1000,V:0.025},
  36.75
);

// DIFERENCIAS NEGATIVAS Y NULAS

equal(
  'archimedes-difference',
  {rho1:1000,rho2:850,V:0.025},
  -36.75
);

equal(
  'archimedes-difference',
  {rho1:1000,rho2:1000,V:0.025},
  0
);

// ====================================
// PRUEBAS ALEATORIAS
// ====================================

const random = (min,max)=>
  min+Math.random()*(max-min);

for(let i=0;i<1000;i++){

  const rho = random(500,1500);
  const rho1 = random(500,1500);
  const rho2 = random(500,1500);

  const V = random(0.001,0.5);

  const Vcm = V*1e6;
  const VL = V*1000;

  const a = random(0.05,2);
  const b = random(0.05,2);
  const h = random(0.05,2);
  const r = random(0.05,1);

  const E = rho*9.8*V;

  equal(
    'archimedes-buoyancy',
    {rho,V},
    E
  );

  equal(
    'archimedes-volume',
    {rho,E},
    V
  );

  equal(
    'archimedes-density',
    {E,V},
    rho
  );

  equal(
    'archimedes-cm3',
    {rho,Vcm},
    E
  );

  equal(
    'archimedes-liters',
    {rho,VL},
    E
  );

  equal(
    'archimedes-cube',
    {rho,a},
    rho*9.8*a*a*a
  );

  equal(
    'archimedes-prism',
    {rho,a,b,h},
    rho*9.8*a*b*h
  );

  equal(
    'archimedes-sphere',
    {rho,r},
    4*rho*9.8*Math.PI*r*r*r/3
  );

  equal(
    'archimedes-cylinder',
    {rho,r,h},
    rho*9.8*Math.PI*r*r*h
  );

  equal(
    'archimedes-difference',
    {rho1,rho2,V},
    rho2*9.8*V-rho1*9.8*V
  );

}

// ====================================
// VALIDACION DE PARAMETROS
// ====================================

const models = P.models().filter(
  model=>model.topic==='Principio de Arquímedes'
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

      reject(model.id,{

        ...defaults,
        [field.key]:invalid

      });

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
  'MOTOR PARAMETRICO DE ARQUIMEDES VALIDADO'
);
