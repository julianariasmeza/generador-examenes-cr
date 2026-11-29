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

  'hidrostatica-personalizada.js',
  'hidrostatica-personalizada-densidad.js',
  'hidrostatica-personalizada-presion.js',
  'hidrostatica-personalizada-fluidos.js'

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

assert.equal(P.models().length,39);
assert.equal(C.models().length,39);

let generated = 0;
let figures = 0;
let checks = 0;

function verify(id,data){

  const model = P.get(id);
  const original = JSON.stringify(data);

  const z = C.create(id,data);

  const expected =
    `${H.f(P.calculate(id,data))} ${model.unit}`.trim();

  assert.equal(z.r,expected);

  assert.ok(z.q.length>20);
  assert.ok(z.s.includes(z.r));

  assert.equal(z.options.length,4);

  assert.equal(
    new Set(z.options).size,4
  );

  assert.ok(z.options.includes(z.r));

  assert.equal(z.topic,model.topic);

  assert.equal(
    z.hydrostaticsParameters.model,id
  );

  assert.deepEqual(
    z.hydrostaticsParameters.values,
    P.validate(id,data)
  );

  assert.equal(
    JSON.stringify(data),original
  );

  checks+=10;

  if(z.hydrostaticsData){

    assert.equal(
      typeof z.hydrostaticsData.type,
      'string'
    );

    assert.ok(z.hydrostaticsData.data);

    figures++;
    checks+=2;

  }

  generated++;

  return z;

}

const random = (min,max)=>
  min+Math.random()*(max-min);

// ====================================
// PRUEBAS DE LOS 39 MODELOS
// ====================================

for(const model of P.models()){

  assert.ok(C.has(model.id));

  for(let i=0;i<1000;i++){

    const data = P.defaults(model.id);

    if(i>0){

      for(const field of model.fields){

        if(field.key==='angle'){

          data.angle=random(0,90);

        }else{

          data[field.key]*=random(0.2,4);

        }

      }

      if(model.id==='oblique-up-pressure'){

        data.F=Math.min(
          data.F,
          data.m*9.8*0.95
        );

      }

      if(model.id==='gauge-pressure'){

        data.Pabs=
          data.Patm*random(0.1,3);

      }

      if(model.id==='absolute-gas-pressure'){

        data.Pg=
          data.Patm*random(-0.9,3);

      }

      if([

        'absolute-liquid-depth',
        'absolute-liquid-density'

      ].includes(model.id)){

        data.Pabs=
          data.Patm+random(100,500000);

      }

    }

    verify(model.id,data);

  }

  console.log('OK | '+model.id);

}

assert.equal(generated,39000);
assert.equal(figures,27000);

// ====================================
// CASOS FISICOS ESPECIALES
// ====================================

const cases = [

  [
    'hydro-pressure',
    {rho:1000,h:0},
    0
  ],

  [
    'hydro-depth',
    {rho:1000,P:0},
    0
  ],

  [
    'hydro-pressure',
    {rho:1000,h:5},
    49000
  ],

  [
    'hydro-depth-difference',
    {rho:1000,h1:5,h2:5},
    0
  ],

  [
    'hydro-depth-difference',
    {rho:1000,h1:8,h2:2},
    -58800
  ],

  [
    'hydro-liquid-difference',
    {rho1:1000,rho2:1000,h:5},
    0
  ],

  [
    'hydro-liquid-difference',
    {rho1:1000,rho2:850,h:5},
    -7350
  ],

  [
    'gauge-pressure',
    {Pabs:80000,Patm:101325},
    -21325
  ],

  [
    'gauge-pressure',
    {Pabs:101325,Patm:101325},
    0
  ],

  [
    'absolute-gas-pressure',
    {Pg:-20000,Patm:101325},
    81325
  ],

  [
    'absolute-liquid-pressure',
    {rho:1000,h:0,Patm:101325},
    101325
  ],

  [
    'absolute-liquid-depth',
    {rho:1000,Pabs:101325,Patm:101325},
    0
  ],

  [
    'pressure-atm-pa',
    {P:2},
    202650
  ],

  [
    'pressure-pa-atm',
    {P:202650},
    2
  ],

  [
    'pressure-mmhg-pa',
    {P:760},
    101325
  ]

];

for(const [id,data,expected] of cases){

  const z = verify(id,data);

  assert.equal(
    z.r,
    `${H.f(expected)} ${P.get(id).unit}`.trim()
  );

  checks++;

}

// ====================================
// CONDICIONES INCOMPATIBLES
// ====================================

assert.throws(()=>C.create(

  'absolute-gas-pressure',

  {
    Pg:-150000,
    Patm:101325
  }

));

assert.throws(()=>C.create(

  'absolute-liquid-depth',

  {
    Pabs:80000,
    Patm:101325,
    rho:1000
  }

));

assert.throws(()=>C.create(

  'absolute-liquid-density',

  {
    Pabs:101325,
    Patm:101325,
    h:5
  }

));

checks+=3;

console.log('');
console.log('Plantillas:',C.models().length);
console.log('Ejercicios generados:',generated);
console.log('Metadatos graficos:',figures);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'GENERADOR PERSONALIZADO DE FLUIDOS VALIDADO'
);
