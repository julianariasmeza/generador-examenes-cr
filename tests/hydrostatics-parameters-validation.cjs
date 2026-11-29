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

assert.equal(P.models().length,86);

// FORMATOS VALIDOS

const valid = [

  [2.5,2.5],
  ['2,5',2.5],
  ['2.5',2.5],
  [' 2,5 ',2.5],
  ['+2,5',2.5],
  ['0,5',0.5],
  [',5',0.5],
  ['.5',0.5],
  ['1,25e3',1250],
  ['1.25E3',1250],
  ['2e-3',0.002],
  ['2E+3',2000]

];

for(const [input,expected] of valid){

  const data = P.validate(

    'density-rho',

    {
      m:input,
      V:1
    }

  );

  assert.equal(data.m,expected);

  checks++;

}

// FORMATOS INVALIDOS

const invalid = [

  '',
  ' ',
  'abc',
  'NaN',
  'Infinity',
  '-Infinity',
  '0xFF',
  '0b101',
  '0o17',
  '2,5.3',
  '1,2,3',
  '1.2.3',
  '1 000',
  '2_000',
  '2 kg',
  '1e',
  '1e+',
  '1e999',
  '--2',
  '+-2',
  true,
  false,
  [],
  [2],
  {},
  null,
  undefined,
  NaN,
  Infinity,
  -Infinity

];

// VALIDACION EN TODOS LOS MODELOS

for(const model of P.models()){

  const defaults = P.defaults(model.id);

  const original = P.calculate(
    model.id,defaults
  );

  assert.ok(Number.isFinite(original));

  checks++;

  const decimalStrings = Object.fromEntries(

    Object.entries(defaults).map(

      ([key,value])=>[
        key,
        String(value).replace('.',',')
      ]

    )

  );

  assert.equal(

    P.calculate(model.id,decimalStrings),

    original

  );

  checks++;

  for(const field of model.fields){

    for(const value of invalid){

      assert.throws(()=>P.validate(

        model.id,

        {
          ...defaults,
          [field.key]:value
        }

      ));

      checks++;

    }

  }

  console.log('OK | '+model.id);

}

// PRESIONES MANOMETRICAS NEGATIVAS

assert.equal(

  P.validate(

    'absolute-gas-pressure',

    {
      Pg:'-20,5e3',
      Patm:101325
    }

  ).Pg,

  -20500

);

checks++;

// PROFUNDIDAD CERO

assert.equal(

  P.calculate(

    'hydro-pressure',

    {
      rho:'1000',
      h:'0'
    }

  ),

  0

);

checks++;

console.log('');
console.log('Modelos:',P.models().length);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'VALIDACION NUMERICA ESTRICTA SUPERADA'
);
