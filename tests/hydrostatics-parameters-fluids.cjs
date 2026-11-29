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
  'hidrostatica-parametros-fluidos.js'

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

assert.equal(P.models().length,39);

// ====================================
// CASOS CONOCIDOS
// ====================================

equal(
  'hydro-pressure',
  {rho:1000,h:5},
  49000
);

equal(
  'hydro-depth',
  {rho:1000,P:49000},
  5
);

equal(
  'hydro-density',
  {P:49000,h:5},
  1000
);

equal(
  'hydro-depth-difference',
  {rho:1000,h1:2,h2:8},
  58800
);

equal(
  'hydro-liquid-difference',
  {rho1:850,rho2:1000,h:5},
  7350
);

equal(
  'pressure-atm-pa',
  {P:2},
  202650
);

equal(
  'pressure-pa-atm',
  {P:202650},
  2
);

equal(
  'pressure-atm-kpa',
  {P:2},
  202.65
);

equal(
  'pressure-kpa-atm',
  {P:202.65},
  2
);

equal(
  'pressure-mmhg-pa',
  {P:760},
  101325
);

equal(
  'absolute-liquid-pressure',
  {rho:1000,h:5,Patm:101325},
  150325
);

equal(
  'gauge-pressure',
  {Pabs:150325,Patm:101325},
  49000
);

equal(
  'absolute-gas-pressure',
  {Pg:49000,Patm:101325},
  150325
);

equal(
  'absolute-liquid-depth',
  {Pabs:150325,rho:1000,Patm:101325},
  5
);

equal(
  'absolute-liquid-density',
  {Pabs:150325,h:5,Patm:101325},
  1000
);

// ====================================
// CASOS EXTREMOS
// ====================================

equal(
  'hydro-pressure',
  {rho:1000,h:0},
  0
);

equal(
  'hydro-depth',
  {rho:1000,P:0},
  0
);

equal(
  'hydro-depth-difference',
  {rho:1000,h1:8,h2:2},
  -58800
);

equal(
  'hydro-liquid-difference',
  {rho1:1000,rho2:850,h:5},
  -7350
);

equal(
  'absolute-liquid-pressure',
  {rho:1000,h:0,Patm:101325},
  101325
);

equal(
  'gauge-pressure',
  {Pabs:81325,Patm:101325},
  -20000
);

equal(
  'absolute-gas-pressure',
  {Pg:-20000,Patm:101325},
  81325
);

equal(
  'gauge-pressure',
  {Pabs:101325,Patm:101325},
  0
);

equal(
  'absolute-liquid-depth',
  {Pabs:101325,rho:1000,Patm:101325},
  0
);

reject(
  'absolute-gas-pressure',
  {Pg:-101325,Patm:101325}
);

reject(
  'absolute-gas-pressure',
  {Pg:-120000,Patm:101325}
);

reject(
  'absolute-liquid-depth',
  {Pabs:80000,rho:1000,Patm:101325}
);

reject(
  'absolute-liquid-density',
  {Pabs:101325,h:5,Patm:101325}
);

reject(
  'hydro-density',
  {P:49000,h:0}
);

reject(
  'hydro-pressure',
  {rho:1000,h:-5}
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

  const h = random(0.1,100);
  const h1 = random(0,50);
  const h2 = random(0,50);

  const Patm = random(80000,110000);

  const ph = rho*9.8*h;

  const pa = Patm+ph;

  const pg = random(-0.9*Patm,300000);

  const atm = random(0.1,10);

  const mmHg = random(10,1500);

  equal(
    'hydro-pressure',
    {rho,h},
    ph
  );

  equal(
    'hydro-depth',
    {rho,P:ph},
    h
  );

  equal(
    'hydro-density',
    {P:ph,h},
    rho
  );

  equal(
    'hydro-depth-difference',
    {rho,h1,h2},
    rho*9.8*h2-rho*9.8*h1
  );

  equal(
    'hydro-liquid-difference',
    {rho1,rho2,h},
    rho2*9.8*h-rho1*9.8*h
  );

  equal(
    'pressure-atm-pa',
    {P:atm},
    atm*101325
  );

  equal(
    'pressure-pa-atm',
    {P:atm*101325},
    atm
  );

  equal(
    'pressure-atm-kpa',
    {P:atm},
    atm*101325/1000
  );

  equal(
    'pressure-kpa-atm',
    {P:atm*101325/1000},
    atm
  );

  equal(
    'pressure-mmhg-pa',
    {P:mmHg},
    mmHg/760*101325
  );

  equal(
    'absolute-liquid-pressure',
    {rho,h,Patm},
    pa
  );

  equal(
    'gauge-pressure',
    {Pabs:Patm+pg,Patm},
    pg
  );

  equal(
    'absolute-gas-pressure',
    {Pg:pg,Patm},
    Patm+pg
  );

  equal(
    'absolute-liquid-depth',
    {Pabs:pa,rho,Patm},
    h
  );

  equal(
    'absolute-liquid-density',
    {Pabs:pa,h,Patm},
    rho
  );

}

// ====================================
// VALIDACION GENERAL
// ====================================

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

      NaN,
      Infinity,
      -Infinity,
      '',
      'abc',
      null,
      undefined

    ];

    if(!field.signed){
      invalid.push(-1);
    }

    if(!field.signed && !field.nonnegative){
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
console.log('MOTOR PARAMETRICO DE FLUIDOS VALIDADO');
