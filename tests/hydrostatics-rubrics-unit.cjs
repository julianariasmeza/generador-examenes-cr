'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

global.window = global;

vm.runInThisContext(

  fs.readFileSync(

    'banks/physics/hidrostatica-rubricas.js',

    'utf8'

  )

);

const R = window.STEMHydrostaticsRubrics;

assert.equal(R.topics.length,16);

assert.equal(
  new Set(R.topics).size,
  16
);

assert.ok(
  R.has('Presión hidrostática')
);

assert.ok(
  R.has('Principio de Arquímedes')
);

assert.ok(
  R.has('Flotación de cuerpos')
);

assert.ok(
  !R.has('Tema inexistente')
);

const samples = [

  {

    q:'Calcule la magnitud solicitada.',

    r:'125,5 N'

  },

  {

    q:'Explique qué ocurre con el cuerpo.',

    r:'El cuerpo asciende.'

  },

  {

    q:'¿Cuántas veces aumenta la presión?',

    r:'Aumenta 3 veces.'

  },

  {

    q:'Calcule la presión manométrica.',

    r:'-25000 Pa'

  }

];

let checks = 0;

function validate(rubric,p){

  assert.ok(
    Array.isArray(rubric)
  );

  assert.ok(
    rubric.length>=1
  );

  assert.ok(
    rubric.length<=p
  );

  assert.equal(

    rubric.reduce(
      (sum,r)=>sum+r.p,0
    ),

    p

  );

  assert.equal(

    new Set(
      rubric.map(r=>r.label)
    ).size,

    rubric.length

  );

  for(const r of rubric){

    assert.equal(
      typeof r.label,'string'
    );

    assert.ok(
      r.label.trim().length>0
    );

    assert.ok(
      Number.isInteger(r.p)
    );

    assert.ok(
      r.p>=1 && r.p<=10
    );

  }

}

for(const topic of R.topics){

  for(const z of samples){

    for(let p=1;p<=10;p++){

      validate(
        R.create(topic,p,z),
        p
      );

      checks++;

    }

  }

  for(const p of [

    -1,0,11,100,1.5,
    NaN,Infinity,
    undefined,null,'abc'

  ]){

    assert.deepEqual(

      R.create(topic,p,samples[0]),

      []

    );

    checks++;

  }

  console.log(
    'OK | '+topic
  );

}

assert.deepEqual(

  R.create('Tema inexistente',5),

  []

);

assert.ok(
  R.conceptual(samples[1])
);

assert.ok(
  R.proportional(samples[2])
);

assert.ok(
  !R.conceptual(samples[0])
);

assert.ok(
  !R.conceptual(samples[3])
);

console.log('');
console.log('Temas: '+R.topics.length);
console.log('Casos validados: '+checks);

assert.equal(checks,800);

console.log('');
console.log('MOTOR DE RUBRICAS VALIDADO');
