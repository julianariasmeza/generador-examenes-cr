'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

global.window = global;

for(const file of [

  'banks/physics/index.js',
  'banks/physics/hidrostatica-utils.js',
  'banks/physics/pascal.js'

]){

  vm.runInThisContext(
    fs.readFileSync(file,'utf8'),
    {filename:file}
  );

}

const models =
  window.STEMPascalModels['Principio de Pascal'];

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

  const scientific = s.match(
    /^(-?\d+(?:\.\d+)?)\s*×\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/
  );

  if(scientific){

    const exponent = Number(
      [...scientific[2]]
        .map(c=>superscripts[c])
        .join('')
    );

    return Number(scientific[1])*10**exponent;

  }

  return Number(
    s.match(/^-?\d+(?:\.\d+)?/)[0]
  );

}

function values(q,unit){

  const pattern = new RegExp(
    '(\\d+(?:[,.]\\d+)?)\\s*'+unit+
    '(?![\\p{L}²³])',
    'gu'
  );

  return [...q.matchAll(pattern)]
    .map(m=>Number(m[1].replace(',','.')));

}

function verify(z,expected,unit){

  assert.ok(
    Number.isFinite(expected)
  );

  assert.ok(
    z.r.endsWith(' '+unit),
    z.r
  );

  const actual = parseAnswer(z.r);

  const tolerance =
    Math.abs(expected)<0.01 ||
    Math.abs(expected)>=1000000
      ? Math.abs(expected)*0.000005+1e-12
      : 0.005000001;

  assert.ok(
    Math.abs(actual-expected)<=tolerance,
    JSON.stringify({
      question:z.q,
      actual,
      expected,
      tolerance
    })
  );

  assert.equal(z.options.length,4);

  assert.equal(
    new Set(z.options).size,4
  );

  assert.ok(z.options.includes(z.r));

  assert.ok(
    z.options.every(o=>parseAnswer(o)>=0)
  );

}

for(let i=0;i<models.length;i++){

  for(let j=0;j<1000;j++){

    const z = models[i]();

    const q = z.q;

    const forces = values(q,'N');
    const areas = values(q,'m²');
    const masses = values(q,'kg');
    const centimeters = values(q,'cm');
    const squareCentimeters = values(q,'cm²');
    const meters = values(q,'m');

    let expected;

    switch(i){

      case 0:

        assert.equal(
          z.r,
          'Se transmite íntegramente en todas las direcciones.'
        );

        break;

      case 1: {

        const n = Number(
          q.match(/(\d+) veces/)[1]
        );

        assert.equal(
          z.r,
          `La fuerza de salida es ${n} veces la fuerza de entrada.`
        );

        break;

      }

      case 2:

        expected =
          forces[0]*areas[1]/areas[0];

        verify(z,expected,'N');

        break;

      case 3:

        expected =
          forces[0]*areas[0]/areas[1];

        verify(z,expected,'N');

        break;

      case 4:

        expected =
          forces[0]*areas[0]/forces[1];

        verify(z,expected,'m²');

        break;

      case 5:

        expected =
          forces[1]*areas[0]/forces[0];

        verify(z,expected,'m²');

        break;

      case 6:

        expected =
          masses[0]*9.8*areas[0]/areas[1];

        verify(z,expected,'N');

        break;

      case 7:

        expected =
          forces[0]*
          (centimeters[1]/centimeters[0])**2;

        verify(z,expected,'N');

        break;

      case 8:

        expected =
          squareCentimeters[0]*
          centimeters[0]/
          squareCentimeters[1];

        verify(z,expected,'cm');

        break;

      case 9:

        expected =
          forces[0]*meters[0]/forces[1];

        verify(z,expected,'m');

        break;

      default:

        throw new Error('Modelo no reconocido');

    }

    total++;

  }

  console.log(
    'OK | Pascal '+(i+1)+
    ' | 1000 ejercicios verificados'
  );

}

assert.equal(total,10000);

console.log('');
console.log('TOTAL: '+total);
console.log('BANCO DE PASCAL VALIDADO MATEMATICAMENTE');
