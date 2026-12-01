'use strict';

const assert=require('node:assert/strict');

global.window=global;

require('../banks/chemistry/index.js');
require('../banks/chemistry/utils.js');

const B=STEMChemistryBank;
const U=STEMChemistryUtils;

assert.equal(U.fmt(12.50),'12,5');
assert.equal(U.sub(123),'₁₂₃');
assert.equal(U.sup(-3),'⁻³');

assert.equal(U.charge(0),'');
assert.equal(U.charge(1),'⁺');
assert.equal(U.charge(-1),'⁻');
assert.equal(U.charge(3),'³⁺');
assert.equal(U.charge(-2),'²⁻');

assert.equal(
  U.atomicNotation('Fe',56,26,3),
  '⁵⁶₂₆Fe³⁺'
);

assert.deepEqual(
  U.particles(26,56,3),
  {
    Z:26,A:56,q:3,
    protons:26,
    neutrons:30,
    electrons:23
  }
);

assert.equal(U.particles(17,35,-1).electrons,18);
assert.equal(U.particles(11,23,0).electrons,11);

assert.equal(
  U.scientific(6.022e23),
  '6,022 × 10²³'
);

assert.throws(()=>U.particles(20,15));
assert.throws(()=>U.particles(11,23,12));
assert.throws(()=>U.finite(''));
assert.throws(()=>U.positive(0));

B.register('test-atomic-number',{
  topic:'Partículas atómicas',
  level:'10',
  difficulty:'basic',

  generate(){

    const Z=B.rand(1,30);

    return B.item(
      `Un átomo posee ${Z} protones. Determine Z.`,
      String(Z),
      `Z = p⁺ = ${Z}`,
      U.numericOptions(Z)
    );
  }
});

assert.equal(B.modelCount(),1);

assert.deepEqual(
  B.topics({level:'10'}),
  ['Partículas atómicas']
);

assert.equal(B.topics({level:'11'}).length,0);

assert.throws(()=>B.register(
  'test-atomic-number',B.get('test-atomic-number')
));

for(let i=0;i<10000;i++){

  const z=B.question('Partículas atómicas');

  assert.equal(z.options.length,4);
  assert.equal(new Set(z.options).size,4);
  assert.ok(z.options.includes(z.r));
  assert.equal(z.chemistryLevel,'10');
  assert.equal(z.chemistryDifficulty,'basic');

  assert.equal(
    Number(z.r),
    Number(z.q.match(/posee (\d+)/)[1])
  );
}

console.log('10 000 generaciones verificadas.');
console.log('MOTOR CENTRAL DE QUIMICA APROBADO.');
