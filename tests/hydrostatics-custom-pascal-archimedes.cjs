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
  'arquimedes'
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

assert.equal(P.models().length,59);
assert.equal(C.models().length,59);

let generated = 0;
let figures = 0;
let checks = 0;

function verify(id,data){

  const model = P.get(id);

  const original = JSON.stringify(data);

  const z = C.create(id,data);

  const expected =
    `${H.f(P.calculate(id,data))} ${model.unit}`.trim();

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

    figures++;
    checks+=2;

  }

  generated++;

  return z;

}

const random = (min,max)=>
  min+Math.random()*(max-min);

for(const model of P.models()){

  assert.ok(C.has(model.id));

  for(let i=0;i<1000;i++){

    const data = P.defaults(model.id);

    if(i>0){

      for(const field of model.fields){

        if(field.key==='angle'){

          data.angle=random(0,90);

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

    }

    verify(model.id,data);

  }

  console.log('OK | '+model.id);

}

assert.equal(generated,59000);
assert.equal(figures,44000);

// RESULTADOS INDEPENDIENTES CONOCIDOS

const cases = [

  [
    'pascal-output-force',
    {F1:200,A1:0.02,A2:0.4},
    4000
  ],

  [
    'pascal-input-force',
    {F2:4000,A1:0.02,A2:0.4},
    200
  ],

  [
    'pascal-output-area',
    {F1:200,F2:4000,A1:0.02},
    0.4
  ],

  [
    'pascal-input-area',
    {F1:200,F2:4000,A2:0.4},
    0.02
  ],

  [
    'pascal-vehicle',
    {m:1500,A1:0.02,A2:0.4},
    735
  ],

  [
    'pascal-radii',
    {F1:200,r1:3,r2:15},
    5000
  ],

  [
    'pascal-output-displacement',
    {A1:0.02,A2:0.4,d1:0.5},
    0.025
  ],

  [
    'pascal-input-displacement',
    {A1:0.02,A2:0.4,d2:0.025},
    0.5
  ],

  [
    'pascal-force-displacement',
    {F1:200,F2:4000,d1:0.5},
    0.025
  ],

  [
    'pascal-mechanical-advantage',
    {A1:0.02,A2:0.4},
    20
  ],

  [
    'archimedes-buoyancy',
    {rho:1000,V:0.025},
    245
  ],

  [
    'archimedes-volume',
    {rho:1000,E:245},
    0.025
  ],

  [
    'archimedes-density',
    {E:245,V:0.025},
    1000
  ],

  [
    'archimedes-cm3',
    {rho:1000,Vcm:500},
    4.9
  ],

  [
    'archimedes-liters',
    {rho:1000,VL:15},
    147
  ],

  [
    'archimedes-cube',
    {rho:1000,a:0.3},
    264.6
  ],

  [
    'archimedes-prism',
    {rho:1000,a:0.3,b:0.2,h:0.4},
    235.2
  ],

  [
    'archimedes-sphere',
    {rho:1000,r:0.15},
    44.1*Math.PI
  ],

  [
    'archimedes-cylinder',
    {rho:1000,r:0.2,h:0.5},
    196*Math.PI
  ],

  [
    'archimedes-difference',
    {rho1:850,rho2:1000,V:0.025},
    36.75
  ],

  [
    'archimedes-difference',
    {rho1:1000,rho2:850,V:0.025},
    -36.75
  ],

  [
    'archimedes-difference',
    {rho1:1000,rho2:1000,V:0.025},
    0
  ]

];

for(const [id,data,expected] of cases){

  const z = verify(id,data);

  const result = P.calculate(id,data);

  assert.ok(

    Math.abs(result-expected)<=
    1e-10*Math.max(1,Math.abs(expected))

  );

  assert.equal(

    z.r,

    `${H.f(result)} ${P.get(id).unit}`.trim()

  );

  checks+=2;

}

console.log('');
console.log('Plantillas:',C.models().length);
console.log('Ejercicios generados:',generated);
console.log('Metadatos graficos:',figures);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');

console.log(
  'GENERADOR PERSONALIZADO DE PASCAL Y ARQUIMEDES VALIDADO'
);
