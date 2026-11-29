
'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

global.window = global;

for(const file of [

  'index.js',
  'hidrostatica-utils.js'

]){

  vm.runInThisContext(
    fs.readFileSync(
      'banks/physics/'+file,'utf8'
    ),
    {filename:file}
  );

}

const H = window.STEMHydrostaticsBank;

let checks = 0;

const expected = [

  [0,'0'],
  [-0,'0'],

  [0.015,'0,015'],
  [0.025,'0,025'],
  [0.035,'0,035'],
  [0.045,'0,045'],
  [0.095,'0,095'],
  [0.125,'0,125'],

  [0.0123456,'0,01235'],

  [1.005,'1,01'],
  [1.015,'1,02'],
  [1.025,'1,03'],
  [2.675,'2,68'],
  [9.995,'10'],

  [245.12345,'245,12'],

  [-0.015,'-0,015'],
  [-0.025,'-0,025'],
  [-1.005,'-1,01'],
  [-2.675,'-2,68'],

  [0.000025,'2,5 × 10⁻⁵'],
  [0.000123456,'1,23456 × 10⁻⁴'],

  [999999.995,'1 × 10⁶'],
  [1000000,'1 × 10⁶'],
  [1234567,'1,23457 × 10⁶']

];

for(const [value,answer] of expected){

  assert.equal(
    H.f(value),
    answer,
    'Redondeo incorrecto: '+value
  );

  checks++;

  console.log(
    'OK | '+value+' -> '+answer
  );

}

const superscript = {

  '⁰':'0',
  '¹':'1',
  '²':'2',
  '³':'3',
  '⁴':'4',
  '⁵':'5',
  '⁶':'6',
  '⁷':'7',
  '⁸':'8',
  '⁹':'9',
  '⁻':'-',
  '⁺':'+'

};

function parse(text){

  return Number(
    text
      .replace(',','.')
      .replace(
        /[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g,
        c=>superscript[c]
      )
      .replace(
        /\s*×\s*10([+-]?\d+)$/,
        'e$1'
      )
  );

}

let seed = 20261129;

function random(){

  seed = (
    Math.imul(seed,1664525)+1013904223
  )>>>0;

  return seed/4294967296;

}

let maxError = 0;

for(let i=0;i<100000;i++){

  const exponent = -12+24*random();

  const magnitude =
    (1+9*random())*10**exponent;

  const value =
    i%2===0 ? magnitude : -magnitude;

  const formatted = H.f(value);

  const recovered = parse(formatted);

  assert.ok(Number.isFinite(recovered));

  checks++;

  assert.equal(
    Math.sign(recovered),
    Math.sign(value)
  );

  checks++;

  const relativeError =
    Math.abs(recovered-value)/Math.abs(value);

  assert.ok(
    relativeError<=0.0100000001,
    JSON.stringify({
      value,
      formatted,
      recovered,
      relativeError
    })
  );

  checks++;

  maxError = Math.max(
    maxError,
    relativeError
  );

  assert.equal(
    H.f(-magnitude),
    '-'+H.f(magnitude)
  );

  checks++;

}

for(const invalid of [

  NaN,
  Infinity,
  -Infinity

]){

  assert.throws(()=>H.f(invalid));

  checks++;

}

console.log('');
console.log('Casos especiales:',expected.length);
console.log('Casos deterministas: 100000');
console.log('Comprobaciones:',checks);
console.log('Error relativo maximo (%):',maxError*100);
console.log('Errores: 0');

console.log(
  'AUDITORIA DE PRECISION VALIDADA'
);
