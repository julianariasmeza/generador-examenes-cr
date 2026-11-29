'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

global.window = global;

const groups = [

  'densidad',
  'presion',
  'fluidos',
  'pascal',
  'arquimedes',
  'flotacion'

];

const files = [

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

const P = window.STEMHydrostaticsParameters;
const C = window.STEMHydrostaticsCustom;
const H = window.STEMHydrostaticsBank;

assert.equal(P.models().length,74);
assert.equal(C.models().length,74);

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
      data.F,
      data.m*9.8*0.95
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

    data.E=
      data.W*random(0.01,1);

  }

  if(

    'W' in data &&
    'Wap' in data

  ){

    data.Wap=
      data.W*random(0,0.99);

  }

  return data;

}

// ====================================
// PRUEBAS ACUMULADAS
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

assert.equal(generated,74000);
assert.equal(figures,54000);

// ====================================
// RESULTADOS INDEPENDIENTES
// ====================================

const cases=[

  [
    'floating-buoyancy',
    {m:20},
    196
  ],

  [
    'floating-volume-mass',
    {m:20,rhoFluid:1000},
    0.02
  ],

  [
    'floating-submerged-percent',
    {rhoBody:600,rhoFluid:1000},
    60
  ],

  [
    'floating-emerged-percent',
    {rhoBody:600,rhoFluid:1000},
    40
  ],

  [
    'floating-body-density',
    {rhoFluid:1000,percent:60},
    600
  ],

  [
    'floating-volume-density',
    {rhoBody:600,rhoFluid:1000,V:0.025},
    0.015
  ],

  [
    'apparent-weight',
    {W:300,E:200},
    100
  ],

  [
    'apparent-buoyancy',
    {W:300,Wap:100},
    200
  ],

  [
    'apparent-real-weight',
    {Wap:100,E:200},
    300
  ],

  [
    'apparent-volume',
    {W:300,Wap:104,rhoFluid:1000},
    0.02
  ],

  [
    'apparent-fluid-density',
    {W:300,Wap:104,V:0.02},
    1000
  ],

  [
    'fluid-net-force',
    {m:20,rhoFluid:1000,V:0.025},
    49
  ],

  [
    'fluid-acceleration',
    {m:20,rhoFluid:1000,V:0.025},
    2.45
  ],

  [
    'fluid-net-force-density',
    {rhoBody:800,rhoFluid:1000,V:0.025},
    49
  ],

  [
    'fluid-acceleration-density',
    {rhoBody:800,rhoFluid:1000},
    2.45
  ],

  // FLOTACION NEUTRA

  [
    'floating-submerged-percent',
    {rhoBody:1000,rhoFluid:1000},
    100
  ],

  [
    'floating-emerged-percent',
    {rhoBody:1000,rhoFluid:1000},
    0
  ],

  [
    'fluid-net-force-density',
    {rhoBody:1000,rhoFluid:1000,V:0.025},
    0
  ],

  [
    'fluid-acceleration-density',
    {rhoBody:1000,rhoFluid:1000},
    0
  ],

  // FUERZAS Y ACELERACIONES NEGATIVAS

  [
    'fluid-net-force',
    {m:30,rhoFluid:1000,V:0.025},
    -49
  ],

  [
    'fluid-net-force-density',
    {rhoBody:1200,rhoFluid:1000,V:0.025},
    -49
  ],

  [
    'fluid-acceleration-density',
    {rhoBody:2000,rhoFluid:1000},
    -4.9
  ],

  // PESO APARENTE NULO

  [
    'apparent-weight',
    {W:200,E:200},
    0
  ],

  [
    'apparent-buoyancy',
    {W:200,Wap:0},
    200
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
// CASOS FISICAMENTE INCOMPATIBLES
// ====================================

const rejected=[

  [
    'floating-submerged-percent',
    {rhoBody:1200,rhoFluid:1000}
  ],

  [
    'floating-emerged-percent',
    {rhoBody:1200,rhoFluid:1000}
  ],

  [
    'floating-volume-density',
    {rhoBody:1200,rhoFluid:1000,V:0.025}
  ],

  [
    'floating-body-density',
    {rhoFluid:1000,percent:110}
  ],

  [
    'apparent-weight',
    {W:100,E:200}
  ],

  [
    'apparent-buoyancy',
    {W:100,Wap:200}
  ],

  [
    'apparent-volume',
    {W:100,Wap:200,rhoFluid:1000}
  ],

  [
    'fluid-acceleration',
    {m:0,rhoFluid:1000,V:0.025}
  ]

];

for(const [id,data] of rejected){

  assert.throws(()=>C.create(id,data));

  checks++;

}

console.log('');
console.log('Plantillas:',C.models().length);
console.log('Ejercicios generados:',generated);
console.log('Metadatos graficos:',figures);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'GENERADOR PERSONALIZADO DE FLOTACION VALIDADO'
);
