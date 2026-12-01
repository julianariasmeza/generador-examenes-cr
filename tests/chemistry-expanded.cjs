'use strict';

const assert=require('node:assert/strict');

global.window=global;

for(const name of [
  'index','utils','elementos',
  'particulas-atomicas','masa-atomica',
  'configuracion-electronica','numeros-cuanticos'
]){
  require('../banks/chemistry/'+name+'.js');
}

const B=STEMChemistryBank;
const C=STEMElectronConfig;

assert.equal(B.modelCount(),280);

assert.equal(
  C.text(C.configuration(11)),
  '1s² 2s² 2p⁶ 3s¹'
);

assert.equal(
  C.abbreviated(17),
  '[Ne] 3s² 3p⁵'
);

for(const e of C.elements()){
  assert.equal(
    C.configuration(e.Z).reduce(
      (s,o)=>s+o.electrons,0
    ),
    e.Z
  );

  assert.ok(C.configuration(e.Z).every(
    o=>o.electrons<=o.capacity
  ));
}

assert.throws(()=>C.configuration(24));
assert.throws(()=>C.configuration(29));

const z=B.generate('average-mass-2-isotopes-1',{
  masses:[35,37],
  abundances:[75,25]
});

assert.equal(z.r,'35,5 u');

assert.throws(()=>B.generate(
  'average-mass-2-isotopes-1',{
    masses:[35,37],
    abundances:[75,30]
  }
));

let total=0;
const summary={};

for(const model of B.models()){
  summary[model.topic]=(summary[model.topic]||0)+1;

  for(let i=0;i<100;i++){
    const z=B.generate(model.id);

    assert.equal(z.options.length,4);
    assert.equal(new Set(z.options).size,4);
    assert.equal(z.options.filter(x=>x===z.r).length,1);

    assert.ok(z.q && z.r && z.s);

    if(z.chemistryData?.abundances){
      const d=z.chemistryData;

      assert.ok(Math.abs(
        d.abundances.reduce((a,b)=>a+b,0)-100
      )<1e-8);

      const expected=d.masses.reduce(
        (s,m,i)=>s+m*d.abundances[i]/100,0
      );

      assert.equal(
        z.r,
        STEMChemistryUtils.fmt(expected)+' u'
      );
    }

    total++;
  }
}

console.table(summary);
console.log('MODELOS:',B.modelCount());
console.log('GENERACIONES VERIFICADAS:',total);
console.log('BANCO AMPLIADO APROBADO.');
