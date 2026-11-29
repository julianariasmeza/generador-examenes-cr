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
  )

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
const H=window.STEMHydrostaticsBank;

assert.equal(P.models().length,86);
assert.equal(C.models().length,86);

let generated=0;
let figures=0;
let checks=0;

function verify(id,data){

  const model=P.get(id);
  const original=JSON.stringify(data);

  const z=C.create(id,data);
  const result=P.calculate(id,data);

  const expected=
    `${H.f(result)} ${model.unit||''}`.trim();

  assert.equal(z.r,expected);
  assert.ok(z.q.length>20);
  assert.ok(z.s.includes(z.r));

  assert.equal(z.options.length,4);
  assert.equal(new Set(z.options).size,4);
  assert.ok(z.options.includes(z.r));

  assert.equal(z.topic,model.topic);

  assert.equal(
    z.hydrostaticsParameters.model,id
  );

  assert.deepEqual(
    z.hydrostaticsParameters.values,
    P.validate(id,data)
  );

  assert.equal(
    JSON.stringify(data),original
  );

  checks+=10;

  if(z.hydrostaticsData){

    assert.equal(
      typeof z.hydrostaticsData.type,
      'string'
    );

    assert.ok(z.hydrostaticsData.data);

    for(const value of Object.values(
      z.hydrostaticsData.data
    )){

      if(typeof value==='number'){

        assert.ok(Number.isFinite(value));

        checks++;

      }

    }

    figures++;
    checks+=2;

  }

  generated++;

  return z;

}

const random=(min,max)=>
  min+Math.random()*(max-min);

function randomData(model){

  const data=P.defaults(model.id);

  for(const field of model.fields){

    if(field.key==='angle'){

      data.angle=random(0,90);

    }else if(field.key==='percent'){

      data.percent=random(1,100);

    }else{

      data[field.key]*=random(0.2,4);

    }

  }

  if(model.id==='oblique-up-pressure'){

    data.F=Math.min(
      data.F,data.m*9.8*0.95
    );

  }

  if(model.id==='gauge-pressure'){

    data.Pabs=
      data.Patm*random(0.1,3);

  }

  if(model.id==='absolute-gas-pressure'){

    data.Pg=
      data.Patm*random(-0.9,3);

  }

  if([

    'absolute-liquid-depth',
    'absolute-liquid-density'

  ].includes(model.id)){

    data.Pabs=
      data.Patm+random(100,500000);

  }

  if(

    model.id.startsWith('floating-') &&
    'rhoBody' in data

  ){

    data.rhoBody=
      data.rhoFluid*random(0.05,1);

  }

  if(model.id==='apparent-weight'){

    data.E=data.W*random(0.01,1);

  }

  if('W' in data && 'Wap' in data){

    data.Wap=data.W*random(0,0.99);

  }

  // Generar profundidades físicamente posibles.

  if(model.id==='bubble-initial-depth'){

    const h1=random(0,100);

    const P1=data.Patm+data.rho*9.8*h1;

    const P2=data.Patm+
      data.rho*9.8*data.h2;

    data.V2=
      data.V1*P1/P2;

  }

  if(model.id==='bubble-final-depth'){

    const h2=random(0,100);

    const P1=data.Patm+
      data.rho*9.8*data.h1;

    const P2=data.Patm+data.rho*9.8*h2;

    data.V2=
      data.V1*P1/P2;

  }

  return data;

}

// ====================================
// VALIDACION DE LOS 86 MODELOS
// ====================================

for(const model of P.models()){

  assert.ok(C.has(model.id));

  for(let i=0;i<1000;i++){

    const data=i===0
      ? P.defaults(model.id)
      : randomData(model);

    verify(model.id,data);

  }

  console.log('OK | '+model.id);

}

assert.equal(generated,86000);

console.log('');
console.log('Plantillas:',C.models().length);
console.log('Ejercicios generados:',generated);
console.log('Metadatos graficos:',figures);

// ====================================
// RESULTADOS INDEPENDIENTES
// ====================================

const cases=[

  [
    'boyle-final-pressure',
    {P1:100,V1:8,V2:4},
    200
  ],

  [
    'boyle-initial-pressure',
    {P2:200,V1:8,V2:4},
    100
  ],

  [
    'boyle-final-volume',
    {P1:100,P2:200,V1:8},
    4
  ],

  [
    'boyle-initial-volume',
    {P1:100,P2:200,V2:4},
    8
  ],

  [
    'boyle-mixed-pressure',
    {P1:2,P2:150,V1:8},
    10.808
  ],

  [
    'boyle-mixed-volume',
    {P1:100,P2:200,V1:1500},
    0.75
  ],

  [
    'boyle-pressure-ratio',
    {V1:8,V2:4},
    2
  ],

  [
    'boyle-volume-ratio',
    {P1:100,P2:200},
    0.5
  ],

  [
    'bubble-surface-volume',
    {
      V1:5,
      rho:1000,
      h1:10,
      Patm:98000
    },
    10
  ],

  [
    'bubble-depth-volume',
    {
      V1:6,
      rho:1000,
      h1:20,
      h2:10,
      Patm:98000
    },
    9
  ],

  [
    'bubble-initial-depth',
    {
      V1:6,
      V2:9,
      rho:1000,
      h2:10,
      Patm:98000
    },
    20
  ],

  [
    'bubble-final-depth',
    {
      V1:6,
      V2:9,
      rho:1000,
      h1:20,
      Patm:98000
    },
    10
  ],

  // PRESION CONSTANTE

  [
    'boyle-final-volume',
    {P1:100,P2:100,V1:8},
    8
  ],

  // PROFUNDIDADES IGUALES

  [
    'bubble-depth-volume',
    {
      V1:5,
      rho:1000,
      h1:10,
      h2:10,
      Patm:98000
    },
    5
  ],

  // BURBUJA EN DESCENSO

  [
    'bubble-depth-volume',
    {
      V1:9,
      rho:1000,
      h1:10,
      h2:20,
      Patm:98000
    },
    6
  ],

  // PROFUNDIDAD FINAL CERO

  [
    'bubble-final-depth',
    {
      V1:5,
      V2:10,
      rho:1000,
      h1:10,
      Patm:98000
    },
    0
  ],

  // PROFUNDIDAD INICIAL CERO

  [
    'bubble-initial-depth',
    {
      V1:10,
      V2:5,
      rho:1000,
      h2:10,
      Patm:98000
    },
    0
  ]

];

for(const [id,data,expected] of cases){

  verify(id,data);

  const result=P.calculate(id,data);

  assert.ok(

    Math.abs(result-expected)<=
    1e-10*Math.max(1,Math.abs(expected)),

    'Resultado incorrecto: '+id

  );

  checks++;

}

// ====================================
// CONDICIONES INCOMPATIBLES
// ====================================

const rejected=[

  [
    'boyle-final-pressure',
    {P1:100,V1:8,V2:0}
  ],

  [
    'boyle-final-volume',
    {P1:100,P2:0,V1:8}
  ],

  [
    'boyle-initial-pressure',
    {P2:-200,V1:8,V2:4}
  ],

  [
    'bubble-surface-volume',
    {
      V1:5,
      rho:1000,
      h1:-10,
      Patm:98000
    }
  ],

  [
    'bubble-final-depth',
    {
      V1:5,
      V2:100,
      rho:1000,
      h1:10,
      Patm:98000
    }
  ],

  [
    'bubble-initial-depth',
    {
      V1:100,
      V2:5,
      rho:1000,
      h2:10,
      Patm:98000
    }
  ]

];

for(const [id,data] of rejected){

  assert.throws(()=>C.create(id,data));

  checks++;

}

console.log('Casos independientes:',cases.length);
console.log('Casos rechazados:',rejected.length);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'GENERADOR PERSONALIZADO COMPLETO VALIDADO'
);
