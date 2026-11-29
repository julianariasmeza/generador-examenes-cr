const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');

global.window=global;

const files=[
  'index.js',
  'hidrostatica-utils.js',
  'undecimo-utils.js',
  'electrostatica.js',
  'electrostatica-vectores.js',
  'campo-electrico.js',
  'electrostatica-avanzada.js',
  'electricidad.js',
  'circuitos.js',
  'magnetismo.js',
  'ondas-optica-relatividad.js'
];

for(const file of files){

  vm.runInThisContext(
    fs.readFileSync('banks/physics/'+file,'utf8'),
    {filename:file}
  );

}

const U=window.STEMUndecimo;
const models=U.models();

assert.equal(models.length,301);

assert.equal(
  models.filter(m=>m.id.startsWith('wave-')).length,
  30
);

assert.equal(
  models.filter(m=>m.id.startsWith('optics-')).length,
  35
);

assert.equal(
  models.filter(m=>
    /^(relativity|quantum|modern)-/.test(m.id)
  ).length,
  25
);

let total=0;
let numeric=0;
let conceptual=0;
let figures=0;

for(const model of models){

  for(let i=0;i<100;i++){

    const z=U.generate(model.id);

    assert.ok(z.q&&z.r&&z.s,model.id);
    assert.equal(z.options.length,4,model.id);
    assert.equal(new Set(z.options).size,4,model.id);
    assert.ok(z.options.includes(z.r),model.id);

    if(model.kind==='numeric'){

      assert.ok(
        Number.isFinite(z.undecimoValue),
        model.id
      );

      numeric++;

    }else{

      conceptual++;

    }

    if(z.undecimoParameters){

      const repeat=U.generate(
        model.id,z.undecimoParameters
      );

      assert.equal(repeat.q,z.q,model.id);
      assert.equal(repeat.r,z.r,model.id);

    }

    if(z.undecimoFigure){
      figures++;
    }

    total++;

  }

}

const cases=[

  ['wave-general-v',{f:5,L:2},10],
  ['wave-general-f',{v:10,L:2},5],
  ['wave-general-L',{v:10,f:5},2],

  ['wave-oscillations-N',{f:5,t:4},20],

  ['wave-period',{x:5},0.2],
  ['wave-frequency',{x:0.2},5],

  ['wave-echo-d',{v:344,t:2},344],
  ['wave-echo-t',{v:344,d:344},2],

  ['optics-reflection-surface',{a:30},60],
  ['optics-reflection-between',{a:30},60],

  ['optics-mirror-object-image',
    {d:2,observer:3,movement:1},4],

  ['optics-mirror-observer-image',
    {d:2,observer:3,movement:1},5],

  ['optics-glass-speed',{n:1.5},2e8],

  ['optics-snell-enter-angle2',
    {n1:1,n2:1.5,a:30},
    Math.asin(1/3)*180/Math.PI],

  ['optics-critical-glass-air',
    {n1:1.5,n2:1},
    41.810314895778596],

  ['optics-wavelength-medium',
    {L:600,n:1.5},400],

  ['relativity-lorentz-gamma',
    {b:0.8},5/3],

  ['relativity-time-observed',
    {b:0.8,t0:6},10],

  ['relativity-length-observed',
    {b:0.8,L0:100},60],

  ['relativity-energy-rest',
    {m:0.001,b:0.8},9e13],

  ['relativity-velocity-same',
    {a:0.6,b:0.2},
    (0.8/1.12)*3e8],

  ['quantum-photon-energy',
    {L:600},3.313e-19],

  ['quantum-debroglie-wavelength',
    {m:9.109e-31,v:100000},
    6.626e-34/(9.109e-31*100000)]

];

for(const [id,data,expected] of cases){

  const actual=U.generate(id,data).undecimoValue;

  assert.ok(
    Math.abs(actual-expected)
      <=1e-10*Math.max(Math.abs(expected),1e-100),

    `${id}: ${actual} != ${expected}`
  );

}

console.log('OK | 23 casos matemáticos de referencia');
console.log('OK | Reproducción de parámetros');
console.log('OK | Opciones únicas');
console.log('OK | Resultados finitos');

console.log('Electrostática: 76');
console.log('Electricidad y circuitos: 90');
console.log('Magnetismo: 45');
console.log('Ondas y sonido: 30');
console.log('Óptica: 35');
console.log('Relatividad y física moderna: 25');

console.log('Modelos:',models.length);
console.log('Generaciones:',total);
console.log('Ejercicios numéricos:',numeric);
console.log('Ejercicios conceptuales:',conceptual);
console.log('Metadatos de figuras:',figures);

console.log(
  '===== PASOS 330, 331 Y 332 COMPLETADOS ====='
);
