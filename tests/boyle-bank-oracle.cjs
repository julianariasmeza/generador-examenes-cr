'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

global.window = global;

for(const file of [

  'banks/physics/index.js',
  'banks/physics/hidrostatica-utils.js',
  'banks/physics/boyle.js'

]){

  vm.runInThisContext(
    fs.readFileSync(file,'utf8'),
    {filename:file}
  );

}

const groups = window.STEMBoyleModels;

let total = 0;

const superscripts = {
  '⁻':'-',
  '⁰':'0',
  '¹':'1',
  '²':'2',
  '³':'3',
  '⁴':'4',
  '⁵':'5',
  '⁶':'6',
  '⁷':'7',
  '⁸':'8',
  '⁹':'9'
};

function parseAnswer(answer){

  const s = answer.replace(/,/g,'.');

  const sci = s.match(
    /^(-?\d+(?:\.\d+)?)\s*×\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/
  );

  if(sci){

    const exponent = Number(
      [...sci[2]]
        .map(c=>superscripts[c])
        .join('')
    );

    return Number(sci[1])*10**exponent;

  }

  return Number(
    s.match(/^-?\d+(?:\.\d+)?/)[0]
  );

}

function values(q,unit){

  const pattern = new RegExp(
    '(\\d+(?:[,.]\\d+)?)\\s*'+unit+
    '(?![\\p{L}²³/])',
    'gu'
  );

  return [...q.matchAll(pattern)]
    .map(m=>Number(m[1].replace(',','.')));

}

function verify(z,expected,unit){

  assert.ok(Number.isFinite(expected));
  assert.ok(expected>0);

  assert.ok(
    z.r.endsWith(' '+unit),
    z.r
  );

  const actual = parseAnswer(z.r);

  const tolerance =
    expected<0.01 || expected>=1000000
      ? expected*0.000005+1e-12
      : 0.005000001;

  assert.ok(
    Math.abs(actual-expected)<=tolerance,
    JSON.stringify({
      question:z.q,
      expected,
      actual,
      tolerance
    })
  );

  assert.equal(z.options.length,4);
  assert.equal(new Set(z.options).size,4);
  assert.ok(z.options.includes(z.r));

  const options = z.options.map(parseAnswer);

  assert.equal(new Set(options).size,4);

  assert.ok(
    options.every(n=>Number.isFinite(n)&&n>=0)
  );

}

const boyle = groups['Ley de Boyle'];

for(let i=0;i<boyle.length;i++){

  for(let j=0;j<1000;j++){

    const z = boyle[i]();

    const q = z.q;

    const atm = values(q,'atm');
    const kPa = values(q,'kPa');
    const Pa = values(q,'Pa');

    const L = values(q,'L');
    const cm3 = values(q,'cm³');
    const m3 = values(q,'m³');

    switch(i){

      case 0:

        assert.equal(
          z.r,
          'Son inversamente proporcionales.'
        );

        break;

      case 1:
      case 2:

        verify(
          z,
          atm[0]*L[0]/atm[1],
          'L'
        );

        break;

      case 3:

        verify(
          z,
          atm[0]*L[0]/L[1],
          'atm'
        );

        break;

      case 4:

        verify(
          z,
          kPa[0]*L[1]/L[0],
          'kPa'
        );

        break;

      case 5:

        verify(
          z,
          kPa[1]*L[0]/kPa[0],
          'L'
        );

        break;

      case 6:

        verify(
          z,
          Pa[0]*m3[0]/m3[1],
          'Pa'
        );

        break;

      case 7:

        verify(
          z,
          atm[0]*101.325*L[0]/kPa[0],
          'L'
        );

        break;

      case 8:

        verify(
          z,
          kPa[0]*cm3[0]/kPa[1]/1000,
          'L'
        );

        break;

      case 9: {

        const n = Number(
          q.match(/1\/(\d+)/)[1]
        );

        assert.equal(
          z.r,
          `Aumenta ${n} veces.`
        );

        break;

      }

      default:

        throw new Error('Modelo desconocido');

    }

    total++;

  }

  console.log(
    'OK | Boyle '+(i+1)+
    ' | 1000 ejercicios'
  );

}

const bubbles =
  groups['Ley de Boyle aplicada a burbujas'];

for(let i=0;i<bubbles.length;i++){

  for(let j=0;j<1000;j++){

    const z = bubbles[i]();

    const q = z.q;

    const V = values(q,'cm³');
    const h = values(q,'m');
    const rho = values(q,'kg/m³');

    switch(i){

      case 0:
      case 1:

        verify(
          z,
          V[0]*(101325+rho[0]*9.8*h[0])/101325,
          'cm³'
        );

        break;

      case 2:

        verify(
          z,
          V[0]*
          (101325+rho[0]*9.8*h[0])/
          (101325+rho[0]*9.8*h[1]),
          'cm³'
        );

        break;

      case 3:

        verify(
          z,
          101325*(V[1]/V[0]-1)/(rho[0]*9.8),
          'm'
        );

        break;

      case 4:

        assert.equal(
          z.r,
          'La presión disminuye y el volumen aumenta.'
        );

        break;

      default:

        throw new Error('Modelo desconocido');

    }

    total++;

  }

  console.log(
    'OK | Burbujas '+(i+1)+
    ' | 1000 ejercicios'
  );

}

assert.equal(total,15000);

console.log('');
console.log('TOTAL: '+total);
console.log('BANCO DE BOYLE VALIDADO MATEMATICAMENTE');
