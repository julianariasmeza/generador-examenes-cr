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
  'boyle.js'

];

for(const file of files){

  const path = 'banks/physics/'+file;

  vm.runInThisContext(
    fs.readFileSync(path,'utf8'),
    {filename:path}
  );

}

const groups = Object.entries(window)
  .filter(([name,value])=>

    /^STEM.*Models$/.test(name) &&
    value &&
    typeof value === 'object' &&
    Object.values(value).length>0 &&
    Object.values(value).every(
      models=>Array.isArray(models)
    )

  );

const inventory = new Map();

let modelCount = 0;
let generated = 0;
let withFigures = 0;
let withoutFigures = 0;

for(const [group,topics] of groups){

  for(const [topic,models] of Object.entries(topics)){

    for(let i=0;i<models.length;i++){

      modelCount++;

      for(let j=0;j<100;j++){

        const z = models[i]();

        generated++;

        const metadata = z.hydrostaticsData;

        if(!metadata){

          withoutFigures++;

          continue;

        }

        withFigures++;

        assert.equal(
          typeof metadata.type,
          'string'
        );

        assert.ok(
          metadata.data &&
          typeof metadata.data==='object'
        );

        const type = metadata.type;
        const data = metadata.data;

        if(!inventory.has(type)){

          inventory.set(type,{

            fields:new Set(),
            models:new Set(),
            unknowns:new Set(),
            examples:[],
            count:0

          });

        }

        const entry = inventory.get(type);

        entry.count++;

        entry.models.add(
          topic+' / Modelo '+(i+1)
        );

        for(const key of Object.keys(data)){

          entry.fields.add(key);

        }

        if(data.unknown){

          entry.unknowns.add(data.unknown);

        }

        if(entry.examples.length<2){

          entry.examples.push({

            q:z.q,
            data

          });

        }

      }

    }

  }

}

console.log('===== INVENTARIO GRAFICO =====');

for(const [type,entry] of inventory){

  console.log('');
  console.log('FIGURA: '+type);

  console.log(
    'Campos: '+[...entry.fields].sort().join(', ')
  );

  console.log(
    'Incognitas: '+[...entry.unknowns].join(', ')
  );

  console.log(
    'Modelos: '+[...entry.models].join(' | ')
  );

  console.log(
    'Ejercicios generados: '+entry.count
  );

  for(const example of entry.examples){

    console.log(
      'Ejemplo: '+JSON.stringify(example)
    );

  }

}

console.log('');
console.log('===== RESUMEN =====');

console.log('Modelos: '+modelCount);
console.log('Ejercicios: '+generated);
console.log('Con figuras: '+withFigures);
console.log('Sin figuras: '+withoutFigures);
console.log('Tipos de figuras: '+inventory.size);

assert.equal(modelCount,122);
assert.equal(generated,12200);

assert.equal(
  withFigures+withoutFigures,
  generated
);

assert.ok(inventory.size>0);

console.log('');
console.log('INVENTARIO GRAFICO VALIDADO');
