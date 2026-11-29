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
  'hidrostatica-parametros-boyle.js'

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

function close(actual,expected){

  assert.ok(

    Math.abs(actual-expected)<=
      1e-9*Math.max(1,Math.abs(expected)),

    actual+' != '+expected

  );

  checks++;

}

function equal(id,data,expected){

  close(
    P.calculate(id,data),
    expected
  );

}

function reject(id,data){

  assert.throws(()=>P.calculate(id,data));

  checks++;

}

assert.equal(P.models().length,86);

// ====================================
// CASOS CONOCIDOS
// ====================================

equal(
  'boyle-final-pressure',
  {P1:100,V1:8,V2:4},
  200
);

equal(
  'boyle-initial-pressure',
  {P2:200,V1:8,V2:4},
  100
);

equal(
  'boyle-final-volume',
  {P1:100,P2:200,V1:8},
  4
);

equal(
  'boyle-initial-volume',
  {P1:100,P2:200,V2:4},
  8
);

equal(
  'boyle-mixed-pressure',
  {P1:2,P2:101.325,V1:5},
  10
);

equal(
  'boyle-mixed-volume',
  {P1:100,P2:200,V1:1500},
  0.75
);

equal(
  'boyle-pressure-ratio',
  {V1:8,V2:4},
  2
);

equal(
  'boyle-volume-ratio',
  {P1:100,P2:200},
  0.5
);

// ====================================
// BURBUJAS: CASOS CONOCIDOS
// ====================================

equal(
  'bubble-surface-volume',

  {
    V1:5,
    rho:1000,
    h1:10,
    Patm:98000
  },

  10
);

equal(
  'bubble-depth-volume',

  {
    V1:5,
    rho:1000,
    h1:20,
    h2:5,
    Patm:98000
  },

  10
);

equal(
  'bubble-initial-depth',

  {
    V1:5,
    V2:10,
    rho:1000,
    h2:5,
    Patm:98000
  },

  20
);

equal(
  'bubble-final-depth',

  {
    V1:5,
    V2:10,
    rho:1000,
    h1:20,
    Patm:98000
  },

  5
);

// ====================================
// CASOS EXTREMOS
// ====================================

equal(
  'bubble-surface-volume',

  {
    V1:5,
    rho:1000,
    h1:0,
    Patm:101325
  },

  5
);

equal(
  'bubble-depth-volume',

  {
    V1:5,
    rho:1000,
    h1:10,
    h2:10,
    Patm:101325
  },

  5
);

equal(
  'bubble-final-depth',

  {
    V1:5,
    V2:10,
    rho:1000,
    h1:10,
    Patm:98000
  },

  0
);

equal(
  'bubble-initial-depth',

  {
    V1:10,
    V2:5,
    rho:1000,
    h2:10,
    Patm:98000
  },

  0
);

reject(
  'bubble-final-depth',

  {
    V1:5,
    V2:50,
    rho:1000,
    h1:10,
    Patm:101325
  }

);

reject(
  'bubble-initial-depth',

  {
    V1:50,
    V2:5,
    rho:1000,
    h2:10,
    Patm:101325
  }

);

// ====================================
// PRUEBAS ALEATORIAS
// ====================================

const random = (min,max)=>
  min+Math.random()*(max-min);

for(let i=0;i<1000;i++){

  const P1 = random(50,500);
  const P2 = random(50,500);

  const V1 = random(0.1,20);

  const V2 = P1*V1/P2;

  const rho = random(500,1500);

  const Patm = random(80000,110000);

  const h1 = random(0,100);
  const h2 = random(0,100);

  const pa = Patm+rho*9.8*h1;
  const pb = Patm+rho*9.8*h2;

  const vb1 = random(1,50);
  const vb2 = pa*vb1/pb;

  equal(
    'boyle-final-pressure',
    {P1,V1,V2},
    P2
  );

  equal(
    'boyle-initial-pressure',
    {P2,V1,V2},
    P1
  );

  equal(
    'boyle-final-volume',
    {P1,P2,V1},
    V2
  );

  equal(
    'boyle-initial-volume',
    {P1,P2,V2},
    V1
  );

  equal(
    'boyle-mixed-pressure',

    {
      P1:P1/101.325,
      P2,V1
    },

    V2
  );

  equal(
    'boyle-mixed-volume',

    {
      P1,P2,
      V1:V1*1000
    },

    V2
  );

  equal(
    'boyle-pressure-ratio',
    {V1,V2},
    P2/P1
  );

  equal(
    'boyle-volume-ratio',
    {P1,P2},
    V2/V1
  );

  equal(
    'bubble-surface-volume',

    {
      V1:vb1,
      rho,h1,Patm
    },

    pa*vb1/Patm
  );

  equal(
    'bubble-depth-volume',

    {
      V1:vb1,
      rho,h1,h2,Patm
    },

    vb2
  );

  equal(
    'bubble-initial-depth',

    {
      V1:vb1,
      V2:vb2,
      rho,h2,Patm
    },

    h1
  );

  equal(
    'bubble-final-depth',

    {
      V1:vb1,
      V2:vb2,
      rho,h1,Patm
    },

    h2
  );

  // Conservacion de PV para un gas.

  const calculatedVolume =
    P.calculate(
      'boyle-final-volume',
      {P1,P2,V1}
    );

  close(
    P1*V1,
    P2*calculatedVolume
  );

  // Conservacion de PV para una burbuja.

  const calculatedBubble =
    P.calculate(

      'bubble-depth-volume',

      {
        V1:vb1,
        rho,h1,h2,Patm
      }

    );

  close(
    pa*vb1,
    pb*calculatedBubble
  );

}

// ====================================
// VALIDACION DE PARAMETROS
// ====================================

const topics = [

  'Ley de Boyle',
  'Ley de Boyle aplicada a burbujas'

];

const models = P.models().filter(
  model=>topics.includes(model.topic)
);

assert.equal(models.length,12);

for(const model of models){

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
console.log('Modelos nuevos:',models.length);
console.log('Modelos acumulados:',P.models().length);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'MOTOR PARAMETRICO DE BOYLE VALIDADO'
);
