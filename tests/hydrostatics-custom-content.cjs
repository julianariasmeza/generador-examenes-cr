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

assert.equal(P.models().length,86);
assert.equal(C.models().length,86);

let checks=0;
let models=0;

const catalog=[];
const warnings=[];

function check(condition,message){

  assert.ok(condition,message);

  checks++;

}

function optionValue(option,unit){

  let text=String(option).trim();

  if(unit){

    check(
      text.endsWith(unit),
      'Unidad incorrecta: '+text
    );

    text=text.slice(0,-unit.length).trim();

  }

  text=text
    .replace(/−/g,'-')
    .replace(/,/g,'.')
    .replace(/\s+/g,'');

  const superscripts={
    '⁰':'0',
    '¹':'1',
    '²':'2',
    '³':'3',
    '⁴':'4',
    '⁵':'5',
    '⁶':'6',
    '⁷':'7',
    '⁸':'8',
    '⁹':'9',
    '⁻':'-',
    '⁺':'+'
  };

  text=text.replace(
    /[×x·*]10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/g,
    (_,exp)=>'e'+[...exp].map(
      c=>superscripts[c]
    ).join('')
  );

  text=text.replace(
    /[×x·*]10\^([+-]?\d+)/g,
    'e$1'
  );

  const result=Number(text);

  check(
    text.length>0 &&
    Number.isFinite(result),
    'Alternativa no numerica: '+option
  );

  return result;

}

for(const model of P.models()){

  const data=P.defaults(model.id);

  const z=C.create(model.id,data);

  const content=[
    z.q,
    z.s,
    z.r,
    ...z.options
  ].join('\n');

  check(
    !/\b(undefined|NaN|Infinity|null)\b/.test(content),
    model.id+' | Contenido invalido'
  );

  check(
    typeof z.q==='string' && z.q.length>20,
    model.id+' | Enunciado incompleto'
  );

  check(
    typeof z.s==='string' && z.s.length>20,
    model.id+' | Procedimiento incompleto'
  );

  check(
    z.s.includes(z.r),
    model.id+' | Respuesta ausente'
  );

  check(
    z.options.length===4,
    model.id+' | Cantidad de alternativas'
  );

  const numericOptions=z.options.map(
    x=>optionValue(x,model.unit||'')
  );

  check(
    new Set(numericOptions).size===4,
    model.id+' | Alternativas equivalentes'
  );

  check(
    z.options.includes(z.r),
    model.id+' | Respuesta no disponible'
  );

  check(
    z.topic===model.topic,
    model.id+' | Tema incorrecto'
  );

  check(
    z.hydrostaticsParameters.model===model.id,
    model.id+' | Modelo incorrecto'
  );

  if(model.unit==='%'){

    check(
      numericOptions.every(
        x=>x>=0 && x<=100
      ),
      model.id+' | Porcentaje invalido'
    );

  }

  if(!model.signed){

    check(
      numericOptions.every(x=>x>=0),
      model.id+' | Alternativa negativa'
    );

  }

  const longDecimals=(
    z.s.match(/-?\d+,\d+/g)||[]
  ).filter(value=>{

    const digits=value
      .replace(/[^\d]/g,'')
      .replace(/^0+/,'')
      .replace(/0+$/,'');

    return digits.length>8;

  });

  if(longDecimals.length){

    warnings.push({

      model:model.id,

      values:[
        ...new Set(longDecimals)
      ]

    });

  }

  catalog.push([

    '='.repeat(75),

    'MODELO: '+model.id,

    'TEMA: '+model.topic,

    'DATOS: '+JSON.stringify(data),

    '',

    'ENUNCIADO:',

    z.q,

    '',

    'ALTERNATIVAS:',

    ...z.options.map(
      (x,i)=>String.fromCharCode(65+i)+') '+x
    ),

    '',

    'PROCEDIMIENTO:',

    z.s,

    '',

    'RESPUESTA: '+z.r,

    '',

    'FIGURA: '+JSON.stringify(
      z.hydrostaticsData||null
    ),

    ''

  ].join('\n'));

  models++;

  console.log('OK | '+model.id);

}

fs.writeFileSync(

  '/tmp/stem-hydrostatics-custom-catalog.txt',

  catalog.join('\n'),

  'utf8'

);

console.log('\n===== AVISOS DE FORMATO =====');

for(const warning of warnings){

  console.log(

    warning.model+' | '+

    warning.values.join(' ; ')

  );

}

console.log('\n===== RESULTADOS =====');

console.log('Modelos auditados:',models);
console.log('Comprobaciones:',checks);
console.log('Avisos de formato:',warnings.length);
console.log('Errores: 0');

console.log(
  'Catalogo: /tmp/stem-hydrostatics-custom-catalog.txt'
);

console.log(
  'AUDITORIA DE CONTENIDO COMPLETADA'
);
