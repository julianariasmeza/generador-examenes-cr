'use strict';

const assert=require('node:assert/strict');

global.window=global;

require('../banks/chemistry/index.js');
require('../banks/chemistry/utils.js');
require('../banks/chemistry/elementos.js');

const E=STEMChemistryElements;

assert.equal(E.count(),118);

assert.equal(
  new Set(E.all().map(e=>e.symbol)).size,
  118
);

assert.equal(
  new Set(E.all().map(e=>e.name)).size,
  118
);

E.all().forEach((e,i)=>{

  assert.equal(e.Z,i+1);
  assert.equal(E.get(e.symbol),e);
  assert.equal(E.get(e.name),e);
  assert.equal(E.get(e.Z),e);

  assert.ok(e.isotopes.every(A=>
    Number.isInteger(A) && A>=e.Z
  ));

  assert.ok(e.charges.every(q=>
    Number.isInteger(q) && q!==0 && q<=e.Z
  ));

});

assert.equal(E.get('Fe').Z,26);
assert.equal(E.get('oxigeno').symbol,'O');
assert.equal(E.get('U').Z,92);
assert.equal(E.get(118).symbol,'Og');

assert.equal(
  E.species('Fe',56,3).electrons,
  23
);

assert.equal(
  E.species('Cl',35,-1).electrons,
  18
);

assert.equal(
  E.species('Ca',40,2).neutrons,
  20
);

assert.throws(()=>E.species('Xx',40));
assert.throws(()=>E.species('Fe',1));
assert.throws(()=>E.species('Na',23,3));

let generated=0;

for(const charge of [
  'neutral','positive','negative','ion','mixed'
]){

  for(let i=0;i<2000;i++){

    const z=E.randomSpecies({charge});

    assert.equal(z.protons,z.Z);
    assert.equal(z.neutrons,z.A-z.Z);
    assert.equal(z.electrons,z.Z-z.q);

    assert.ok(
      E.get(z.symbol).isotopes.includes(z.A)
    );

    if(z.q!==0){
      assert.ok(
        E.get(z.symbol).charges.includes(z.q)
      );
    }

    if(charge==='neutral')assert.equal(z.q,0);
    if(charge==='positive')assert.ok(z.q>0);
    if(charge==='negative')assert.ok(z.q<0);
    if(charge==='ion')assert.notEqual(z.q,0);

    generated++;
  }
}

console.table({
  elementos:E.count(),
  elementosConIsotopos:E.available({
    isotopes:true
  }).length,
  elementosConIones:E.available({
    ions:true
  }).length,
  isotoposRegistrados:E.all().reduce(
    (n,e)=>n+e.isotopes.length,0
  ),
  especiesVerificadas:generated
});

console.log('BASE DE ELEMENTOS APROBADA.');
