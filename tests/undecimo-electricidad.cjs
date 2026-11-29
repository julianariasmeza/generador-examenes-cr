const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');

global.window=global;

for(const file of [
  'index.js',
  'hidrostatica-utils.js',
  'undecimo-utils.js',
  'electrostatica.js',
  'electrostatica-vectores.js',
  'campo-electrico.js',
  'electrostatica-avanzada.js',
  'electricidad.js'
]){
  vm.runInThisContext(
    fs.readFileSync('banks/physics/'+file,'utf8'),
    {filename:file}
  );
}

const U=window.STEMUndecimo;

assert.equal(U.models().length,126);

const models=U.models().slice(76);

assert.equal(models.length,50);

let total=0;

for(const model of models){

  for(let i=0;i<100;i++){

    const z=U.generate(model.id);

    assert.ok(z.q && z.r && z.s);
    assert.equal(z.options.length,4);
    assert.equal(new Set(z.options).size,4);
    assert.ok(z.options.includes(z.r));

    if(model.kind==='numeric'){
      assert.ok(Number.isFinite(z.undecimoValue));
      assert.ok(z.undecimoValue>=0);
    }

    if(z.undecimoParameters){

      const repeat=U.generate(
        model.id,z.undecimoParameters
      );

      assert.equal(repeat.q,z.q);
      assert.equal(repeat.r,z.r);

    }

    total++;

  }

}

const cases=[
  ['current-intensity-seconds',{Q:24,t:6},4],
  ['current-intensity-minutes',{Q:120,t:2},1],
  ['current-charge-minutes',{I:2,t:3},360],
  ['current-time-minutes',{Q:360,I:2},3],
  ['ohm-current-standard',{V:12,R:6},2],
  ['ohm-current-milli',{V:12,R:6},2000],
  ['ohm-current-kilo',{V:12,R:6},2],
  ['ohm-current-micro',{V:12,R:6},2],
  ['ohm-voltage-kilo',{I:2,R:6},12],
  ['ohm-resistance-kilo',{V:12,I:2},6],
  ['resistivity-resistance',{rho:2e-8,L:10,A:2},0.1],
  ['electric-power-vi',{V:12,I:2},24],
  ['electric-power-ir',{I:2,R:6},24],
  ['electric-power-vr',{V:12,R:6},24],
  ['electric-power-pr',{P:24,R:6},2],
  ['electric-power-vp',{V:12,P:24},6],
  ['electric-energy-joules',{P:100,t:2},12000],
  ['electric-energy-kwh',{P:500,t:4},2],
  ['electric-energy-month',{P:500,h:4,days:30},60],
  ['electric-energy-cost',{E:60,tariff:100},6000],
  ['electric-energy-time',{E:2,P:500},4],
  ['electric-energy-power',{E:2,t:4},500],
  ['electric-energy-conversion',{E:2},7200000],
  ['electric-safety-total-current',{
    V:120,P1:120,P2:240,P3:360
  },6],
  ['electric-safety-ideal-lamps',{
    V:120,limit:15,P:100
  },18]
];

for(const [id,data,expected] of cases){

  const z=U.generate(id,data);

  assert.ok(
    Math.abs(z.undecimoValue-expected)
      <=1e-10*Math.max(Math.abs(expected),1e-12),
    `${id}: ${z.undecimoValue} != ${expected}`
  );

}

console.log('OK | 25 casos matemáticos de referencia');

for(const topic of [...new Set(models.map(m=>m.topic))]){
  console.log(topic+': '+U.modelsByTopic(topic).length);
}

console.log('Modelos nuevos:',models.length);
console.log('Modelos acumulados:',U.models().length);
console.log('Generaciones comprobadas:',total);
console.log('===== PASO 328.1 COMPLETADO =====');
