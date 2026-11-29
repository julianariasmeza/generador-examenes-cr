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
  'hidrostatica-parametros-flotacion.js'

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

assert.equal(P.models().length,74);

// ====================================
// CASOS CONOCIDOS
// ====================================

equal(
  'floating-buoyancy',
  {m:20},
  196
);

equal(
  'floating-volume-mass',
  {m:20,rhoFluid:1000},
  0.02
);

equal(
  'floating-submerged-percent',
  {rhoBody:600,rhoFluid:1000},
  60
);

equal(
  'floating-emerged-percent',
  {rhoBody:600,rhoFluid:1000},
  40
);

equal(
  'floating-body-density',
  {rhoFluid:1000,percent:60},
  600
);

equal(
  'floating-volume-density',
  {rhoBody:600,rhoFluid:1000,V:0.05},
  0.03
);

equal(
  'apparent-weight',
  {W:300,E:200},
  100
);

equal(
  'apparent-buoyancy',
  {W:300,Wap:100},
  200
);

equal(
  'apparent-real-weight',
  {Wap:100,E:200},
  300
);

equal(
  'apparent-volume',
  {W:300,Wap:104,rhoFluid:1000},
  0.02
);

equal(
  'apparent-fluid-density',
  {W:300,Wap:104,V:0.02},
  1000
);

equal(
  'fluid-net-force',
  {m:10,rhoFluid:1000,V:0.02},
  98
);

equal(
  'fluid-acceleration',
  {m:10,rhoFluid:1000,V:0.02},
  9.8
);

equal(
  'fluid-net-force-density',
  {rhoBody:500,rhoFluid:1000,V:0.02},
  98
);

equal(
  'fluid-acceleration-density',
  {rhoBody:500,rhoFluid:1000},
  9.8
);

// ====================================
// EQUILIBRIO Y CASOS EXTREMOS
// ====================================

equal(
  'floating-submerged-percent',
  {rhoBody:1000,rhoFluid:1000},
  100
);

equal(
  'floating-emerged-percent',
  {rhoBody:1000,rhoFluid:1000},
  0
);

equal(
  'apparent-weight',
  {W:200,E:200},
  0
);

equal(
  'fluid-net-force',
  {m:20,rhoFluid:1000,V:0.02},
  0
);

equal(
  'fluid-net-force',
  {m:30,rhoFluid:1000,V:0.02},
  -98
);

equal(
  'fluid-acceleration-density',
  {rhoBody:2000,rhoFluid:1000},
  -4.9
);

equal(
  'fluid-acceleration-density',
  {rhoBody:1000,rhoFluid:1000},
  0
);

reject(
  'floating-submerged-percent',
  {rhoBody:1200,rhoFluid:1000}
);

reject(
  'floating-emerged-percent',
  {rhoBody:1200,rhoFluid:1000}
);

reject(
  'floating-volume-density',
  {rhoBody:1200,rhoFluid:1000,V:0.05}
);

reject(
  'floating-body-density',
  {rhoFluid:1000,percent:110}
);

reject(
  'apparent-weight',
  {W:100,E:200}
);

reject(
  'apparent-buoyancy',
  {W:100,Wap:200}
);

reject(
  'apparent-volume',
  {W:100,Wap:100,rhoFluid:1000}
);

reject(
  'apparent-fluid-density',
  {W:100,Wap:100,V:0.02}
);

// ====================================
// PRUEBAS ALEATORIAS
// ====================================

const random = (min,max)=>
  min+Math.random()*(max-min);

for(let i=0;i<1000;i++){

  const rhoFluid = random(500,1500);

  const fraction = random(0.1,1);

  const rhoBody = rhoFluid*fraction;

  const V = random(0.001,0.5);

  const m = rhoBody*V;

  const Vs = fraction*V;

  const E = rhoFluid*9.8*V;

  const Wap = random(0,1000);

  const W = E+Wap;

  const rhoSolid = random(200,5000);

  const massSolid = rhoSolid*V;

  const net = E-massSolid*9.8;

  equal(
    'floating-buoyancy',
    {m},
    rhoFluid*9.8*Vs
  );

  equal(
    'floating-volume-mass',
    {m,rhoFluid},
    Vs
  );

  equal(
    'floating-submerged-percent',
    {rhoBody,rhoFluid},
    100*fraction
  );

  equal(
    'floating-emerged-percent',
    {rhoBody,rhoFluid},
    100-100*fraction
  );

  equal(
    'floating-body-density',
    {rhoFluid,percent:100*fraction},
    rhoBody
  );

  equal(
    'floating-volume-density',
    {rhoBody,rhoFluid,V},
    Vs
  );

  equal(
    'apparent-weight',
    {W,E},
    Wap
  );

  equal(
    'apparent-buoyancy',
    {W,Wap},
    E
  );

  equal(
    'apparent-real-weight',
    {Wap,E},
    W
  );

  equal(
    'apparent-volume',
    {W,Wap,rhoFluid},
    V
  );

  equal(
    'apparent-fluid-density',
    {W,Wap,V},
    rhoFluid
  );

  equal(
    'fluid-net-force',
    {m:massSolid,rhoFluid,V},
    net
  );

  equal(
    'fluid-acceleration',
    {m:massSolid,rhoFluid,V},
    net/massSolid
  );

  equal(
    'fluid-net-force-density',
    {rhoBody:rhoSolid,rhoFluid,V},
    net
  );

  equal(
    'fluid-acceleration-density',
    {rhoBody:rhoSolid,rhoFluid},
    net/massSolid
  );

}

// ====================================
// VALIDACION DE PARAMETROS
// ====================================

const topics = [

  'Flotación de cuerpos',
  'Peso aparente',
  'Fuerza resultante en fluidos'

];

const models = P.models().filter(
  model=>topics.includes(model.topic)
);

assert.equal(models.length,15);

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
console.log('Modelos nuevos:',models.length);
console.log('Modelos acumulados:',P.models().length);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'MOTOR PARAMETRICO DE FLOTACION VALIDADO'
);
