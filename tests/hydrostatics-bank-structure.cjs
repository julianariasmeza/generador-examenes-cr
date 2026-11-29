'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

global.window = global;

for(const file of [

  'banks/physics/index.js',
  'banks/physics/hidrostatica-utils.js',
  'banks/physics/densidad.js',
  'banks/physics/presion-solidos.js',
  'banks/physics/presion-hidrostatica.js',
  'banks/physics/presion-atmosferica.js',
  'banks/physics/pascal.js',
  'banks/physics/arquimedes.js',
  'banks/physics/flotacion.js',
  'banks/physics/boyle.js'

]){

  vm.runInThisContext(
    fs.readFileSync(file,'utf8'),
    {filename:file}
  );

}

const groups = {

  ...window.STEMDensityModels,

  ...window.STEMSolidPressureModels,

  ...window.STEMHydrostaticPressureModels,

  ...window.STEMAtmosphericPressureModels,

  ...window.STEMPascalModels,

  ...window.STEMArchimedesModels,

  ...window.STEMFloatingModels,

  ...window.STEMBoyleModels

};

let total = 0;
let figures = 0;
let modelsCount = 0;

for(const [topic,models] of Object.entries(groups)){

  console.log('\nTEMA: '+topic);

  for(let i=0;i<models.length;i++){

    for(let j=0;j<1000;j++){

      const z = models[i]();

      assert.ok(z.q.trim());
      assert.ok(z.r.trim());
      assert.ok(z.s.trim());

      assert.equal(z.options.length,4);

      assert.equal(
        new Set(z.options).size,
        4
      );

      assert.ok(z.options.includes(z.r));

      assert.ok(
        !/(NaN|Infinity|undefined)/.test(
          JSON.stringify(z)
        )
      );

      if(z.hydrostaticsData){

        assert.ok(z.hydrostaticsData.type);
        assert.ok(z.hydrostaticsData.data);

        figures++;

      }

      total++;

    }

    modelsCount++;

    console.log(
      'OK | Modelo '+(i+1)+' | 1000 ejercicios'
    );

  }

}

assert.equal(modelsCount,122);
assert.equal(total,122000);

console.log('\n===== RESULTADOS =====');

console.log('Temas: '+Object.keys(groups).length);
console.log('Modelos: '+modelsCount);
console.log('Ejercicios: '+total);
console.log('Ejercicios con datos graficos: '+figures);

console.log('\nBANCO VALIDADO ESTRUCTURALMENTE');
