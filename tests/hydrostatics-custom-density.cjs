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
  'hidrostatica-personalizada.js',
  'hidrostatica-personalizada-densidad.js'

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

assert.equal(P.models().length,12);
assert.equal(C.models().length,12);

let generated = 0;
let figures = 0;
let checks = 0;

for(const model of P.models()){

  assert.ok(C.has(model.id));

  for(let i=0;i<1000;i++){

    const data = P.defaults(model.id);

    if(i>0){

      for(const key of Object.keys(data)){

        data[key] *=
          0.2+Math.random()*4;

      }

    }

    const original = JSON.stringify(data);

    const z = C.create(model.id,data);

    const result = P.calculate(model.id,data);

    const expected =
      `${H.f(result)} ${model.unit}`.trim();

    assert.equal(z.r,expected);

    assert.ok(z.q.length>20);
    assert.ok(z.s.includes(z.r));

    assert.equal(z.options.length,4);
    assert.equal(new Set(z.options).size,4);

    assert.ok(z.options.includes(z.r));

    assert.equal(z.topic,model.topic);

    assert.equal(
      z.hydrostaticsParameters.model,
      model.id
    );

    assert.deepEqual(
      z.hydrostaticsParameters.values,
      P.validate(model.id,data)
    );

    assert.equal(
      JSON.stringify(data),
      original
    );

    checks+=10;

    if(z.hydrostaticsData){

      assert.ok([

        'cube',
        'prism',
        'sphere',
        'cylinder'

      ].includes(z.hydrostaticsData.type));

      figures++;
      checks++;

    }

    generated++;

  }

  console.log('OK | '+model.id);

}

assert.equal(generated,12000);
assert.equal(figures,9000);

console.log('');
console.log('Plantillas:',C.models().length);
console.log('Ejercicios generados:',generated);
console.log('Metadatos graficos:',figures);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'GENERADOR PERSONALIZADO DE DENSIDAD VALIDADO'
);
