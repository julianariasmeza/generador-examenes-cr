'use strict';

const assert=require('node:assert/strict');

global.window=global;

for(const name of [
  'index','utils','elementos',
  'particulas-atomicas','masa-atomica',
  'configuracion-electronica','numeros-cuanticos',
  'propiedades-periodicas','enlaces',
  'polaridad','nomenclatura-inorganica',
  'quimica-cuantitativa'
]){
  require('../banks/chemistry/'+name+'.js');
}

const B=STEMChemistryBank;

const sub='₀₁₂₃₄₅₆₇₈₉';

function atoms(formula){
  const tokens=formula.replace(
    /[₀-₉]/g,c=>String(sub.indexOf(c))
  ).match(/[A-Z][a-z]?|\d+|\(|\)/g);

  let i=0;

  function parse(){
    const result={};

    while(i<tokens.length && tokens[i]!==')'){
      let part={};

      if(tokens[i]==='('){
        i++;
        part=parse();
        assert.equal(tokens[i++],')');
      }else{
        const symbol=tokens[i++];
        assert.match(symbol,/^[A-Z][a-z]?$/);
        part[symbol]=1;
      }

      const k=/^\d+$/.test(tokens[i]||'')
        ?Number(tokens[i++]):1;

      for(const [symbol,n] of Object.entries(part)){
        result[symbol]=(result[symbol]||0)+n*k;
      }
    }

    return result;
  }

  return parse();
}

function sideAtoms(side){
  const result={};

  for(const [formula,k] of side){
    for(const [symbol,n] of Object.entries(atoms(formula))){
      result[symbol]=(result[symbol]||0)+k*n;
    }
  }

  return result;
}

for(const r of STEMChemistryReactions.all()){

  assert.deepEqual(
    sideAtoms(r.left),
    sideAtoms(r.right)
  );

  const mass=side=>side.reduce(
    (s,[formula,k,M])=>s+k*M,0
  );

  assert.ok(
    Math.abs(mass(r.left)-mass(r.right))<1e-8
  );

}

let count=0;
const summary={};

for(const m of B.models()){

  summary[m.topic]=(summary[m.topic]||0)+1;

  for(let i=0;i<100;i++){

    const z=B.generate(m.id);

    assert.ok(z.q && z.r && z.s);
    assert.equal(z.options.length,4);
    assert.equal(new Set(z.options).size,4);
    assert.equal(z.options.filter(x=>x===z.r).length,1);
    assert.equal(z.chemistryKind,m.kind);

    count++;
  }

}

for(const topic of B.topics()){
  assert.ok(
    B.models({topic,kind:'conceptual'}).length>0,
    'Faltan preguntas conceptuales: '+topic
  );
}

console.table(summary);

console.log('MODELOS TOTALES:',B.modelCount());
console.log('MODELOS NUEVOS:',B.modelCount()-480);
console.log('GENERACIONES VERIFICADAS:',count);
console.log('CONSERVACION DE ATOMOS Y MASA: OK');
console.log('BANCO CUANTITATIVO APROBADO.');
