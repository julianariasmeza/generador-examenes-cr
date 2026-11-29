const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');

global.window=global;

const html=fs.readFileSync('index.html','utf8');

const scripts=[...html.matchAll(
  /<script src="(banks\/physics\/[^"?]+)(?:\?[^"]*)?"/g
)].map(m=>m[1]);

for(const file of scripts){
  vm.runInThisContext(
    fs.readFileSync(file,'utf8'),
    {filename:file}
  );
}

const U=window.STEMUndecimo;
const R=window.STEMUndecimoRubrics;
const L=window.STEMPhysicsLevels;

assert.equal(L.topics('10').length,61);
assert.equal(L.topics('11').length,45);
assert.equal(L.topics('all').length,106);

assert.equal(L.level('MRU'),'10');
assert.equal(L.level('Ley de Coulomb'),'11');
assert.equal(L.level('Ley de Ohm'),'11');

let checks=0;

for(const model of U.models()){

  for(let i=0;i<10;i++){

    const z=U.generate(model.id);

    for(let p=1;p<=10;p++){

      const rubric=R.create(model.topic,p,z);

      assert.equal(
        rubric.reduce((sum,r)=>sum+r.p,0),
        p
      );

      assert.ok(rubric.every(r=>
        r.label&&Number.isInteger(r.p)&&r.p>0
      ));

      checks++;

    }

  }

}

console.log('OK | Décimo:',L.topics('10').length);
console.log('OK | Undécimo:',L.topics('11').length);
console.log('OK | Ambos:',L.topics('all').length);
console.log('OK | Rúbricas comprobadas:',checks);

console.log('===== RUBRICAS Y NIVELES COMPLETADOS =====');
