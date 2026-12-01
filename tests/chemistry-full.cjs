'use strict';

const assert=require('node:assert/strict');

global.window=global;

for(const name of [
  'index','utils','elementos',
  'particulas-atomicas','masa-atomica',
  'configuracion-electronica','numeros-cuanticos',
  'propiedades-periodicas','enlaces',
  'polaridad','nomenclatura-inorganica',
  'quimica-cuantitativa','organica','recursos-visuales'
]){
  require('../banks/chemistry/'+name+'.js');
}

const B=STEMChemistryBank;

const summary={};
const kinds={};
const levels={};
let generated=0;

for(const m of B.models()){

  summary[m.topic]=(summary[m.topic]||0)+1;
  kinds[m.kind]=(kinds[m.kind]||0)+1;
  levels[m.level]=(levels[m.level]||0)+1;

  for(let i=0;i<100;i++){

    const z=B.generate(m.id);

    assert.ok(z.q && z.r && z.s);
    assert.equal(z.options.length,4);
    assert.equal(new Set(z.options).size,4);
    assert.equal(z.options.filter(x=>x===z.r).length,1);
    assert.equal(z.chemistryKind,m.kind);

    generated++;

  }
}

for(const topic of B.topics()){
  assert.ok(
    B.models({topic,kind:'conceptual'}).length>0,
    'Faltan preguntas conceptuales: '+topic
  );
}

console.log('===== TEMAS =====');
console.table(summary);

console.log('===== TIPOS PEDAGOGICOS =====');
console.table(kinds);

console.log('===== NIVELES =====');
console.table(levels);

console.log('TEMAS:',B.topics().length);
console.log('MODELOS:',B.modelCount());
console.log('GENERACIONES:',generated);

assert.equal(B.modelCount(),1483);
assert.equal(generated,148300);

console.log('BANCO GENERAL DE QUIMICA APROBADO.');
