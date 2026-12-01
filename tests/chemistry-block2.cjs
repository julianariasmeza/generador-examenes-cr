'use strict';

const assert=require('node:assert/strict');

global.window=global;

for(const name of [
  'index','utils','elementos',
  'particulas-atomicas','masa-atomica',
  'configuracion-electronica','numeros-cuanticos',
  'propiedades-periodicas','enlaces',
  'polaridad','nomenclatura-inorganica'
]){
  require('../banks/chemistry/'+name+'.js');
}

const B=STEMChemistryBank;

assert.equal(B.modelCount(),480);

let count=0;
const summary={};

for(const m of B.models()){

  summary[m.topic]=(summary[m.topic]||0)+1;

  for(let i=0;i<100;i++){

    const z=B.generate(m.id);

    assert.ok(z.q && z.r && z.s);
    assert.equal(z.options.length,4);
    assert.equal(new Set(z.options).size,4);
    assert.equal(
      z.options.filter(x=>x===z.r).length,1
    );

    assert.equal(z.chemistryKind,m.kind);

    count++;
  }
}

for(const topic of B.topics()){
  assert.ok(
    B.models({topic,kind:'conceptual'}).length>0,
    'Faltan preguntas conceptuales: '+topic
  );
}

console.table(summary);
console.log('MODELOS:',B.modelCount());
console.log('GENERACIONES VERIFICADAS:',count);
console.log('BANCO DE QUIMICA APROBADO.');
