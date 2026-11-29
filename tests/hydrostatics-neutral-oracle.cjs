
'use strict';

const fs=require('fs');
const vm=require('vm');
const assert=require('node:assert/strict');

global.window=global;

for(const file of [
  'banks/physics/index.js',
  'banks/physics/hidrostatica-utils.js'
]){

  vm.runInThisContext(
    fs.readFileSync(file,'utf8'),
    {filename:file}
  );

}

const H=window.STEMHydrostaticsBank;
const F=H.formulas;

let checks=0;
let neutralCases=0;
let nearNeutralCases=0;
let distractorCases=0;

function check(condition,message){

  assert.ok(condition,message);
  checks++;

}

// EQUILIBRIO NEUTRO Y CASOS CERCANOS.

for(const rho of [850,1000,1030,1200]){

  for(const V of [0.005,0.025,0.05,0.125]){

    const m=rho*V;

    check(
      F.netVerticalForce(m,rho,V)===0,
      'Fuerza neutra incorrecta'
    );

    check(
      F.apparentWeight(m,rho,V)===0,
      'Peso aparente neutro incorrecto'
    );

    neutralCases++;

    for(const delta of [1e-3,1e-6,1e-9,1e-12]){

      const lighter=m-delta;
      const heavier=m+delta;

      check(
        F.netVerticalForce(lighter,rho,V)>0,
        'Fuerza ascendente incorrecta'
      );

      check(
        F.netVerticalForce(heavier,rho,V)<0,
        'Fuerza descendente incorrecta'
      );

      check(
        F.apparentWeight(heavier,rho,V)>0,
        'Peso aparente positivo incorrecto'
      );

      nearNeutralCases+=2;

    }

  }

}

console.log('OK | Equilibrio neutro');
console.log('OK | Conservacion del signo');

// DISTRACTORES CON RESPUESTA NULA.

function parseOption(option,unit){

  const superscripts={
    '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4',
    '⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9',
    '⁻':'-','⁺':'+'
  };

  const suffix=unit?' '+unit:'';

  check(
    option.endsWith(suffix),
    'Unidad incorrecta'
  );

  const raw=(unit
    ?option.slice(0,-suffix.length)
    :option)
    .trim()
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g,
      c=>superscripts[c])
    .replace(',','.')
    .replace(/\s*×\s*10([+-]?\d+)$/,'e$1');

  const n=Number(raw);

  check(Number.isFinite(n),'Numero invalido');

  return n;

}

for(const unit of ['N','Pa','m','m/s²','%','']){

  for(const signed of [false,true]){

    for(const errors of [[],[0,0,0],[1,2,3]]){

      const z=H.numeric(
        'Prueba de respuesta nula.',
        0,
        unit,
        'Resultado',
        errors,
        {signed}
      );

      const values=z.options.map(
        option=>parseOption(option,unit)
      );

      check(z.options.length===4,'Cantidad incorrecta');

      check(new Set(values).size===4,'Duplicados');

      check(z.options.includes(z.r),'Respuesta ausente');

      check(parseOption(z.r,unit)===0,'Respuesta incorrecta');

      check(z.s.includes(z.r),'Solucion incorrecta');

      if(!signed){

        check(
          values.every(n=>n>=0),
          'Distractor negativo'
        );

      }

      if(unit==='%'){

        check(
          values.every(n=>n<=100),
          'Porcentaje superior a 100'
        );

      }

      distractorCases++;

    }

  }

}

// EQUIVALENCIA ENTRE NOTACIONES.

const z=H.numeric(
  'Prueba de equivalencia numerica.',
  0.01,
  'N',
  'Resultado',
  [0.0099999999,0.01,0.02,0.03]
);

check(
  new Set(
    z.options.map(x=>parseOption(x,'N'))
  ).size===4,
  'Alternativas numericamente equivalentes'
);

console.log('OK | Distractores nulos');
console.log('OK | Equivalencia numerica');

console.log('');
console.log('===== RESULTADOS =====');
console.log('Equilibrio neutro:',neutralCases);
console.log('Casos cercanos:',nearNeutralCases);
console.log('Distractores:',distractorCases);
console.log('Comprobaciones:',checks);
console.log('Errores: 0');
