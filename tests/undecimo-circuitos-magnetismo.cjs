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
  'electricidad.js',
  'circuitos.js',
  'magnetismo.js'
]){
  vm.runInThisContext(
    fs.readFileSync('banks/physics/'+file,'utf8'),
    {filename:file}
  );
}

const U=window.STEMUndecimo;
const C=window.STEMCircuitMath;

assert.equal(U.models().length,211);

function near(a,b){

  assert.ok(
    Math.abs(a-b)<=1e-10*Math.max(
      Math.abs(b),1e-20
    ),
    `${a} != ${b}`
  );

}

let total=0;

for(const model of U.models()){

  for(let i=0;i<100;i++){

    const z=U.generate(model.id);

    assert.ok(z.q&&z.r&&z.s);
    assert.equal(z.options.length,4);
    assert.equal(new Set(z.options).size,4);
    assert.ok(z.options.includes(z.r));

    if(model.kind==='numeric'){
      assert.ok(Number.isFinite(z.undecimoValue));
    }

    if(z.undecimoParameters){

      const repeat=U.generate(
        model.id,z.undecimoParameters
      );

      assert.equal(repeat.r,z.r);
      assert.equal(repeat.q,z.q);

    }

    if(z.undecimoFigure?.type==='resistor-network'){

      const d=z.undecimoFigure.data;
      const result=C.solve(d,d.layout);

      // Conservación de potencia.

      near(
        result.powers.reduce((a,b)=>a+b,0),
        d.V*result.It
      );

      // Ley de corrientes de Kirchhoff.

      for(const group of d.layout){

        near(
          group.reduce(
            (sum,j)=>sum+result.currents[j],0
          ),
          result.It
        );

      }

      // Ley de voltajes de Kirchhoff.

      near(
        d.layout.reduce(
          (sum,g)=>sum+result.voltages[g[0]],0
        ),
        d.V
      );

    }

    total++;

  }

}

const cases=[

  ['circuit-series-2-equivalent',
    {V:12,R:[2,4],index:0},6],

  ['circuit-series-2-current',
    {V:12,R:[2,4],index:0},2],

  ['circuit-series-2-voltage',
    {V:12,R:[2,4],index:1},8],

  ['circuit-series-2-power',
    {V:12,R:[2,4],index:1},16],

  ['circuit-parallel-2-equivalent',
    {V:12,R:[6,3],index:0},2],

  ['circuit-parallel-2-current',
    {V:12,R:[6,3],index:0},6],

  ['circuit-mixed-3-equivalent',
    {V:12,R:[2,6,3],index:0},4],

  ['circuit-mixed-3-voltage',
    {V:12,R:[2,6,3],index:1},6],

  ['circuit-mixed-3-power',
    {V:12,R:[2,6,3],index:2},12],

  ['magnetic-wire-cm-field',
    {I:10,r:5,factor:2},4e-5],

  ['magnetic-wire-mm-field',
    {I:10,r:5,factor:2},4e-4],

  ['magnetic-loop-field',
    {N:100,I:2,r:10,factor:2},
    4*Math.PI*1e-4],

  ['magnetic-solenoid-field',
    {N:1000,I:2,L:50,factor:2},
    16*Math.PI*1e-4],

  ['magnetic-particle-force',
    {q:5,v:1000,B:0.2,angle:90},
    0.001],

  ['magnetic-particle-parallel',
    {q:5,v:1000,B:0.2,angle:90},
    0],

  ['magnetic-conductor-force',
    {I:5,L:40,B:0.2,angle:90},
    0.4],

  ['magnetic-induction-emf',
    {N:100,flux:0.02,t:0.5},
    4]

];

for(const [id,data,expected] of cases){

  near(
    U.generate(id,data).undecimoValue,
    expected
  );

}

console.log('OK | Casos matemáticos de referencia');
console.log('OK | Ley de corrientes de Kirchhoff');
console.log('OK | Ley de voltajes de Kirchhoff');
console.log('OK | Conservación de potencia');

console.log(
  'Circuitos:',
  U.models().filter(
    m=>m.id.startsWith('circuit-')
  ).length
);

console.log(
  'Magnetismo:',
  U.models().filter(
    m=>m.id.startsWith('magnetic-')
  ).length
);

console.log('Modelos acumulados:',U.models().length);
console.log('Generaciones comprobadas:',total);
console.log('===== PASOS 328 Y 329 COMPLETADOS =====');
