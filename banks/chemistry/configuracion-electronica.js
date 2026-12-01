'use strict';

window.STEMElectronConfig=(()=>{
  const B=window.STEMChemistryBank;
  const E=window.STEMChemistryElements;
  const U=window.STEMChemistryUtils;

  const order=[
    [1,'s',2],[2,'s',2],[2,'p',6],
    [3,'s',2],[3,'p',6],[4,'s',2],
    [3,'d',10],[4,'p',6]
  ];

  // Primera etapa: Z <= 36, sin Cr ni Cu.
  const elements=E.all().filter(
    e=>e.Z<=36 && ![24,29].includes(e.Z)
  );

  function configuration(Z){
    if(!elements.some(e=>e.Z===Z)){
      throw new Error('Elemento fuera del conjunto admitido.');
    }

    let remaining=Z;
    const result=[];

    for(const [n,l,capacity] of order){
      if(!remaining)break;
      const electrons=Math.min(remaining,capacity);
      result.push({n,l,electrons,capacity});
      remaining-=electrons;
    }

    return result;
  }

  function text(c){
    return c.map(
      o=>`${o.n}${o.l}${U.sup(o.electrons)}`
    ).join(' ');
  }

  function abbreviated(Z){
    const core=[2,10,18].filter(n=>n<Z).pop();

    if(!core)return text(configuration(Z));

    return `[${E.get(core).symbol}] `+
      text(configuration(Z).slice(
        configuration(core).length
      ));
  }

  function choose(parameters,min=1){
    if(parameters){
      const e=E.get(parameters.symbol);
      if(!e || !elements.includes(e) || e.Z<min){
        throw new Error('Elemento incompatible.');
      }
      return e;
    }

    return B.pick(elements.filter(e=>e.Z>=min));
  }

  function register(id,topic,kind,difficulty,generate){
    B.register('electron-'+id,{
      topic,level:'10',kind,difficulty,generate
    });
  }

  for(const mode of ['complete','abbreviated']){
    const topic=mode==='complete'
      ?'Configuración electrónica completa'
      :'Configuración electrónica abreviada';

    const format=mode==='complete'
      ?Z=>text(configuration(Z))
      :abbreviated;

    for(let j=0;j<15;j++){
      register(
        `${mode}-${j+1}`,topic,
        j<10?'calculation':'interpretation',
        mode==='complete'?'basic':'intermediate',
        parameters=>{
          const e=choose(parameters,mode==='complete'?1:3);
          const r=format(e.Z);

          const wrong=B.shuffle(elements.filter(
            x=>x.Z!==e.Z
          )).slice(0,3).map(x=>format(x.Z));

          return {
            ...B.item(
              `Determine la configuración electrónica ${mode==='complete'?'completa':'abreviada'} del átomo neutro de ${e.name} (${e.symbol}, Z=${e.Z}).`,
              r,
              `Número de electrones = ${e.Z}. Configuración: ${r}.`,
              wrong
            ),
            chemistryData:{symbol:e.symbol}
          };
        }
      );
    }

    const concepts=[
      ['¿Cuántos electrones admite como máximo un subnivel s?','2','4','6','10'],
      ['¿Cuántos electrones admite como máximo un subnivel p?','6','2','8','10'],
      ['¿Cuántos electrones admite como máximo un subnivel d?','10','2','6','14'],
      ['¿Cuántos electrones admite como máximo un subnivel f?','14','6','10','18'],
      ['¿Qué principio establece el llenado de orbitales de menor energía primero?','Aufbau','Hund','Pauli','Avogadro'],
      ['¿Qué principio limita a dos electrones de espines opuestos por orbital?','Pauli','Hund','Aufbau','Dalton'],
      ['¿Qué regla establece la ocupación individual de orbitales degenerados antes del apareamiento?','Hund','Pauli','Aufbau','Boyle'],
      ['¿Qué representa el superíndice en 2p⁴?','Cantidad de electrones','Número atómico','Cantidad de protones','Número de orbitales'],
      ['¿Qué representa el 3 en 3p²?','Nivel principal','Cantidad de electrones','Número másico','Carga eléctrica'],
      ['¿Qué se utiliza para representar el núcleo electrónico en una configuración abreviada?','Símbolo de un gas noble entre corchetes','Número másico','Símbolo de un halógeno','Carga del ion']
    ];

    concepts.forEach(([q,r,...wrong],i)=>{
      register(`${mode}-concept-${i+1}`,topic,
        'conceptual','basic',
        ()=>B.item(q,r,`Respuesta: ${r}.`,wrong));
    });
  }

  return Object.freeze({
    configuration,text,abbreviated,
    elements:()=>[...elements]
  });
})();
