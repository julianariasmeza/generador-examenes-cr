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
  'hidrostatica-rubricas.js'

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

const R =
  window.STEMHydrostaticsRubrics;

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

let models = 0;
let generated = 0;
let rubricCount = 0;

let conceptual = 0;
let proportional = 0;
let numerical = 0;

assert.equal(
  Object.keys(groups).length,
  16
);

for(const [topic,list] of Object.entries(groups)){

  assert.ok(
    R.has(topic),
    'Tema sin rubrica: '+topic
  );

  let topicCount = 0;

  for(let i=0;i<list.length;i++){

    models++;

    for(let j=0;j<100;j++){

      const z = list[i]();

      generated++;

      const before =
        JSON.stringify(z);

      if(R.proportional(z)){

        proportional++;

      }else if(R.conceptual(z)){

        conceptual++;

      }else{

        numerical++;

      }

      for(let p=1;p<=10;p++){

        try{

          const rubric =
            R.create(topic,p,z);

          assert.ok(
            Array.isArray(rubric)
          );

          assert.ok(
            rubric.length>0
          );

          assert.ok(
            rubric.length<=p
          );

          const sum = rubric.reduce(

            (total,r)=>total+r.p,

            0

          );

          assert.equal(sum,p);

          assert.equal(

            new Set(
              rubric.map(r=>r.label)
            ).size,

            rubric.length

          );

          for(const r of rubric){

            assert.ok(
              typeof r.label==='string'
            );

            assert.ok(
              r.label.trim()
            );

            assert.ok(
              Number.isInteger(r.p)
            );

            assert.ok(
              r.p>=1 && r.p<=10
            );

          }

          assert.equal(

            JSON.stringify(z),

            before

          );

          assert.deepEqual(

            R.create(topic,p,z),

            rubric

          );

          rubricCount++;
          topicCount++;

        }catch(error){

          throw new Error(

            topic+
            ' | Modelo '+(i+1)+
            ' | Puntos '+p+
            ' | '+error.message+
            ' | Pregunta: '+z.q

          );

        }

      }

    }

  }

  console.log(

    'OK | '+topic+

    ' | '+list.length+' modelos'+

    ' | '+topicCount+' rubricas'

  );

}

assert.equal(models,122);

assert.equal(generated,12200);

assert.equal(rubricCount,122000);

assert.equal(

  conceptual+proportional+numerical,

  generated

);

console.log('');
console.log('===== CLASIFICACION =====');
console.log('Conceptuales: '+conceptual);
console.log('Proporcionalidad: '+proportional);
console.log('Numericos: '+numerical);

console.log('');
console.log('===== RESULTADOS =====');
console.log('Temas: '+Object.keys(groups).length);
console.log('Modelos: '+models);
console.log('Ejercicios: '+generated);
console.log('Rubricas validadas: '+rubricCount);

console.log('');
console.log('RUBRICAS DEL BANCO VALIDADAS');
