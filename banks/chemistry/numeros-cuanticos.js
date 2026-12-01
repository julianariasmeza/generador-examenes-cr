'use strict';

(()=>{
  const B=window.STEMChemistryBank;
  const C=window.STEMElectronConfig;
  const U=window.STEMChemistryUtils;

  const topic='Números cuánticos';

  function register(id,kind,difficulty,generate){
    B.register('quantum-'+id,{
      topic,level:'10',kind,difficulty,generate
    });
  }

  function quantum(Z){
    const c=C.configuration(Z);
    const last=c[c.length-1];
    const l={s:0,p:1,d:2,f:3}[last.l];
    const boxes=2*l+1;
    const i=last.electrons-1;

    return [
      last.n,
      l,
      -l+i%boxes,
      i<boxes?0.5:-0.5
    ];
  }

  const format=a=>`(${a.map(v=>U.fmt(v)).join('; ')})`;

  for(let j=0;j<20;j++){
    register(
      `last-electron-${j+1}`,
      'calculation','intermediate',
      parameters=>{
        const e=parameters
          ?C.elements().find(x=>x.symbol===parameters.symbol)
          :B.pick(C.elements());

        if(!e) throw new Error('Elemento incompatible.');
        const a=quantum(e.Z);
        const r=format(a);

        const wrong=[
          format([a[0]+1,a[1],a[2],a[3]]),
          format([a[0],a[1],a[2],-a[3]]),
          format([a[0]+2,a[1],a[2],a[3]])
        ];

        return {
          ...B.item(
          `Determine (n; l; mₗ; mₛ) del último electrón de ${e.symbol} (Z=${e.Z}), según el orden de llenado. Ordene los orbitales desde mₗ = −l hasta +l y coloque primero los espines +½.`,
          r,
          `${C.text(C.configuration(e.Z))}. Números cuánticos: ${r}.`,
          wrong
          ),
          chemistryData:{symbol:e.symbol}
        };
      }
    );
  }

  const concepts=[
    ['¿Qué representa el número cuántico n?','Nivel principal','Orientación orbital','Espín','Carga nuclear'],
    ['¿Qué representa el número cuántico l?','Subnivel','Carga eléctrica','Número másico','Espín'],
    ['¿Qué representa el número cuántico mₗ?','Orientación del orbital','Masa del electrón','Nivel principal','Carga nuclear'],
    ['¿Cuáles son los valores permitidos de mₛ?','+½ y −½','0 y 1','−1 y +1','2 y −2'],
    ['¿Cuál es el valor de l para un subnivel s?','0','1','2','3'],
    ['¿Cuál es el valor de l para un subnivel p?','1','0','2','3'],
    ['¿Cuál es el valor de l para un subnivel d?','2','0','1','3'],
    ['¿Cuál es el valor de l para un subnivel f?','3','0','1','2'],
    ['¿Cuántos orbitales contiene un subnivel p?','3','1','5','7'],
    ['¿Cuántos orbitales contiene un subnivel d?','5','1','3','7'],
    ['¿Cuántos orbitales contiene un subnivel f?','7','1','3','5'],
    ['¿Cuántos electrones admite un orbital?','2','1','6','10'],
    ['¿Qué valores puede tomar l para n=2?','0 y 1','1 y 2','2 y 3','0 y 2'],
    ['¿Qué valores puede tomar mₗ cuando l=1?','−1, 0 y +1','0 y +1','−2 y +2','Solo 0'],
    ['¿Cuál es el menor valor permitido de n?','1','0','−1','2']
  ];

  concepts.forEach(([q,r,...wrong],i)=>{
    register(`concept-${i+1}`,'conceptual','basic',
      ()=>B.item(q,r,`Respuesta: ${r}.`,wrong));
  });

  for(let j=0;j<15;j++){
    register(
      `valid-set-${j+1}`,
      'interpretation','advanced',
      ()=>{
        const n=B.rand(1,7);
        const l=B.rand(0,n-1);
        const m=B.rand(-l,l);
        const s=B.pick([-0.5,0.5]);

        const r=format([n,l,m,s]);

        return B.item(
          '¿Cuál conjunto de números cuánticos (n; l; mₗ; mₛ) es permitido?',
          r,
          `Se cumple n ≥ 1, 0 ≤ l < n, −l ≤ mₗ ≤ l y mₛ = ±½.`,
          [
            format([n,n,m,s]),
            format([n,l,l+1,s]),
            format([n,l,m,1])
          ]
        );
      }
    );
  }
})();
