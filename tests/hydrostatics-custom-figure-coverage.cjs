'use strict';

const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');

global.window=global;

const groups=[
  'densidad',
  'presion',
  'fluidos',
  'pascal',
  'arquimedes',
  'flotacion',
  'boyle'
];

const files=[

  'index.js',
  'hidrostatica-utils.js',
  'hidrostatica-parametros.js',

  ...groups.map(
    x=>'hidrostatica-parametros-'+x+'.js'
  ),

  'hidrostatica-personalizada.js',

  ...groups.map(
    x=>'hidrostatica-personalizada-'+x+'.js'
  ),

  'hidrostatica-figuras.js',
  'hidrostatica-figuras-presion.js',
  'hidrostatica-figuras-arquimedes.js',
  'hidrostatica-figuras-flotacion.js',
  'hidrostatica-figuras-boyle.js'

];

for(const file of files){

  vm.runInThisContext(
    fs.readFileSync(
      'banks/physics/'+file,'utf8'
    ),
    {filename:file}
  );

}

const P=window.STEMHydrostaticsParameters;
const C=window.STEMHydrostaticsCustom;
const F=window.STEMHydrostaticsFigures;

assert.ok(P);
assert.ok(C);
assert.ok(F,'Motor grafico no encontrado');

assert.equal(P.models().length,86);
assert.equal(C.models().length,86);

const inventory=new Map();

let withFigures=0;
let withoutFigures=0;
let checks=0;

for(const model of P.models()){

  const data=P.defaults(model.id);
  const z=C.create(model.id,data);

  if(!z.hydrostaticsData){

    withoutFigures++;

    console.log(
      'SIN FIGURA | '+model.id
    );

    continue;

  }

  const metadata=z.hydrostaticsData;

  assert.equal(
    typeof metadata.type,'string'
  );

  assert.ok(
    F.has(metadata.type),
    'Renderizador inexistente: '+metadata.type
  );

  assert.ok(
    metadata.data &&
    typeof metadata.data==='object'
  );

  checks+=3;

  for(const [key,value] of Object.entries(
    metadata.data
  )){

    assert.notEqual(
      value,undefined,
      model.id+' | '+key
    );

    checks++;

    if(typeof value==='number'){

      assert.ok(
        Number.isFinite(value),
        model.id+' | '+key
      );

      checks++;

    }

  }

  inventory.set(
    metadata.type,
    (inventory.get(metadata.type)||0)+1
  );

  withFigures++;

  console.log(
    'OK | '+model.id+
    ' | '+metadata.type
  );

}

assert.equal(withFigures,62);
assert.equal(withoutFigures,24);

console.log('\n===== INVENTARIO GRAFICO =====');

console.table(
  [...inventory.entries()].map(
    ([type,models])=>({
      renderizador:type,
      modelos:models
    })
  )
);

console.log('Modelos:',C.models().length);
console.log('Modelos con figura:',withFigures);
console.log('Modelos sin figura:',withoutFigures);
console.log('Renderizadores utilizados:',inventory.size);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'COMPATIBILIDAD GRAFICA VALIDADA'
);
