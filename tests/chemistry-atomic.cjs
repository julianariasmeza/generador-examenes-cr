'use strict';

const assert=require('node:assert/strict');

global.window=global;

require('../banks/chemistry/index.js');
require('../banks/chemistry/utils.js');
require('../banks/chemistry/elementos.js');
require('../banks/chemistry/particulas-atomicas.js');

const B=STEMChemistryBank;
const E=STEMChemistryElements;

const models=B.models({
  topic:'Partículas atómicas'
});

assert.equal(models.length,100);

const summary={};
let count=0;

for(const m of models){

  summary[m.kind]=(summary[m.kind]||0)+1;

  for(let i=0;i<100;i++){

    const z=B.generate(m.id);

    assert.ok(z.q);
    assert.ok(z.r);
    assert.ok(z.s);

    assert.equal(z.options.length,4);
    assert.equal(new Set(z.options).size,4);

    assert.equal(
      z.options.filter(o=>o===z.r).length,
      1
    );

    assert.equal(z.chemistryLevel,'10');
    assert.equal(z.chemistryKind,m.kind);

    if(z.chemistryData){

      const d=z.chemistryData;

      const a=E.species(
        d.symbol,d.A,d.q
      );

      assert.equal(a.Z,a.protons);
      assert.equal(a.A,a.protons+a.neutrons);
      assert.equal(a.q,a.protons-a.electrons);

    }

    count++;

  }

}

const examples=[
  ['atomic-neutrons-notation','30'],
  ['atomic-electrons-notation','23'],
  ['atomic-charge-notation','3'],
  ['atomic-A-notation','56'],
  ['atomic-Z-notation','26'],
  ['atomic-inverse-positive-Z','26'],
  ['atomic-inverse-positive-A','56']
];

for(const [id,answer] of examples){

  const z=B.generate(id,{
    symbol:'Fe',
    A:56,
    q:3
  });

  assert.equal(z.r,answer);

}

assert.equal(
  B.models({kind:'conceptual'}).length,
  38
);

assert.throws(()=>B.generate(
  'atomic-electrons-cation',
  {symbol:'Cl',A:35,q:-1}
));

console.table(summary);

console.log('Modelos registrados:',models.length);
console.log('Generaciones verificadas:',count);
console.log('PARTICULAS ATOMICAS APROBADAS.');
