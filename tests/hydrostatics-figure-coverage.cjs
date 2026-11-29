'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

global.window = global;

const files = [

  'index.js',
  'hidrostatica-utils.js',

  'densidad.js',
  'presion-solidos.js',
  'presion-hidrostatica.js',
  'presion-atmosferica.js',
  'pascal.js',
  'arquimedes.js',
  'flotacion.js',
  'boyle.js',

  'hidrostatica-figuras.js',
  'hidrostatica-figuras-presion.js',
  'hidrostatica-figuras-arquimedes.js',
  'hidrostatica-figuras-flotacion.js',
  'hidrostatica-figuras-boyle.js'

];

for(const file of files){

  vm.runInThisContext(

    fs.readFileSync(
      'banks/physics/'+file,
      'utf8'
    ),

    {filename:file}

  );

}

const M =
  window.STEMHydrostaticsFigures;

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

const missing = new Set();
const used = new Set();

let modelCount = 0;
let total = 0;
let graphical = 0;

for(const [topic,models] of Object.entries(groups)){

  let topicFigures = 0;

  for(const model of models){

    modelCount++;

    for(let i=0;i<1000;i++){

      const z = model();

      total++;

      if(!z.hydrostaticsData){

        continue;

      }

      graphical++;
      topicFigures++;

      const {type,data} =
        z.hydrostaticsData;

      assert.equal(
        typeof type,'string'
      );

      assert.ok(
        data &&
        typeof data==='object'
      );

      used.add(type);

      if(!M.has(type)){

        missing.add(type);

      }

    }

  }

  console.log(

    'OK | '+topic+
    ' | '+models.length+' modelos'+
    ' | '+topicFigures+' figuras'

  );

}

console.log('');
console.log('===== RENDERIZADORES =====');

for(const type of M.types()){

  console.log(
    (used.has(type)?'OK':'SIN USO')+
    ' | '+type
  );

}

console.log('');
console.log('===== RESUMEN =====');

console.log('Modelos: '+modelCount);
console.log('Ejercicios: '+total);
console.log('Con metadatos graficos: '+graphical);
console.log('Sin figuras: '+(total-graphical));
console.log('Renderizadores: '+M.types().length);
console.log('Tipos utilizados: '+used.size);
console.log('Tipos faltantes: '+missing.size);

if(missing.size){

  console.log(
    'FALTANTES:',
    [...missing]
  );

}

assert.equal(modelCount,122);
assert.equal(total,122000);
assert.equal(missing.size,0);

console.log('');
console.log('COBERTURA GRAFICA COMPLETA VALIDADA');
