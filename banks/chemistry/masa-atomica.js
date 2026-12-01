'use strict';

(() => {
  const B=window.STEMChemistryBank;
  const U=window.STEMChemistryUtils;
  const E=window.STEMChemistryElements;
  const topic='Masa atómica promedio';

  function register(id,kind,difficulty,generate){
    B.register('average-mass-'+id,{
      topic,level:'10',kind,difficulty,generate
    });
  }

  function dataset(n){
    const e=B.pick(E.all().filter(
      e=>e.isotopes.length>=n
    ));

    const masses=B.shuffle(e.isotopes)
      .slice(0,n).sort((a,b)=>a-b);

    const cuts=B.shuffle(
      Array.from({length:99},(_,i)=>i+1)
    ).slice(0,n-1).sort((a,b)=>a-b);

    const limits=[0,...cuts,100];

    const abundances=masses.map(
      (_,i)=>limits[i+1]-limits[i]
    );

    return {
      symbol:e.symbol,
      name:e.name,
      masses,
      abundances
    };
  }

  function validate(d,n){
    if(!d || !Array.isArray(d.masses) ||
       !Array.isArray(d.abundances) ||
       d.masses.length!==n ||
       d.abundances.length!==n){
      throw new Error('Datos isotópicos inválidos.');
    }

    const masses=d.masses.map(U.positive);
    const abundances=d.abundances.map(U.positive);

    if(new Set(masses).size!==n ||
       Math.abs(abundances.reduce((a,b)=>a+b,0)-100)>1e-8){
      throw new Error('Abundancias o masas inválidas.');
    }

    return {...d,masses,abundances};
  }

  const average=d=>d.masses.reduce(
    (s,m,i)=>s+m*d.abundances[i]/100,0
  );

  function numeric(q,r,s,unit=''){
    const f=n=>U.fmt(n)+(unit?' '+unit:'');
    const wrong=new Set();

    for(const delta of [0.1,-0.1,0.5,-0.5,1,-1,2]){
      const x=r+delta;
      if(x>0 && f(x)!==f(r))wrong.add(f(x));
      if(wrong.size===3)break;
    }

    return B.item(q,f(r),s,[...wrong]);
  }

  const contexts=[
    'En una práctica de laboratorio',
    'En una investigación escolar',
    'En un análisis isotópico',
    'En una actividad de química',
    'En una simulación científica',
    'En un estudio de composición isotópica',
    'En un ejercicio de aplicación',
    'En una muestra hipotética',
    'En un análisis de datos',
    'En una experiencia didáctica'
  ];

  for(const n of [2,3,4,5]){
    for(let j=0;j<contexts.length;j++){
      register(
        `${n}-isotopes-${j+1}`,
        j<5?'calculation':'problem',
        n<=3?'basic':'intermediate',
        parameters=>{
          const d=validate(parameters||dataset(n),n);
          const r=average(d);

          const text=d.masses.map(
            (m,i)=>`${U.fmt(m)} u (${U.fmt(d.abundances[i])} %)`
          ).join('; ');

          const terms=d.masses.map(
            (m,i)=>`${U.fmt(m)} × ${U.fmt(d.abundances[i])}`
          ).join(' + ');

          return {
            ...numeric(
              `${contexts[j]} se utilizan los siguientes datos hipotéticos de masas isotópicas aproximadas y abundancias: ${text}. Calcule la masa atómica promedio.`,
              r,
              `M = (${terms}) / 100 = ${U.fmt(r)} u`,
              'u'
            ),
            chemistryData:d
          };
        }
      );
    }
  }

  for(let j=0;j<10;j++){
    register(
      `unknown-abundance-${j+1}`,
      'calculation','advanced',
      ()=>{
        const d=dataset(2);
        const [a,b]=d.masses;
        const r=average(d);
        const x=d.abundances[0];

        const wrong=B.shuffle(
          Array.from({length:99},(_,i)=>i+1)
            .filter(v=>v!==x)
        ).slice(0,3).map(v=>`${v} %`);

        return B.item(
          `${contexts[j]} se consideran dos isótopos con masas aproximadas ${a} u y ${b} u. La masa promedio hipotética es ${U.fmt(r)} u. Determine la abundancia porcentual del isótopo más ligero.`,
          `${x} %`,
          `${U.fmt(r)} = (${a}x + ${b}(100 − x))/100; x = ${x} %`,
          wrong
        );
      }
    );
  }

  for(let j=0;j<10;j++){
    register(
      `unknown-mass-${j+1}`,
      'problem','advanced',
      ()=>{
        const d=dataset(2);
        const [a,b]=d.masses;
        const [p1,p2]=d.abundances;
        const r=average(d);

        return numeric(
          `${contexts[j]} se estudian dos isótopos. El primero tiene masa aproximada ${a} u y abundancia ${p1} %. El segundo tiene abundancia ${p2} %. Si la masa promedio hipotética es ${U.fmt(r)} u, determine la masa del segundo isótopo.`,
          b,
          `m₂ = (100 × ${U.fmt(r)} − ${a} × ${p1})/${p2} = ${b} u`,
          'u'
        );
      }
    );
  }

  const concepts=[
    ['¿Qué representa la masa atómica promedio?',
     'Promedio ponderado de las masas isotópicas',
     'Suma de los números másicos','Cantidad de neutrones','Masa del electrón'],
    ['¿Qué factor determina el aporte de cada isótopo al promedio?',
     'Su abundancia relativa','Su carga eléctrica','Su número de electrones','Su estado físico'],
    ['¿Cuánto deben sumar las abundancias porcentuales?',
     '100 %','50 %','200 %','10 %'],
    ['Si todos los isótopos tienen igual abundancia, ¿qué promedio se obtiene?',
     'Media aritmética','Media geométrica','Producto de las masas','Suma de las masas'],
    ['¿En qué unidad se expresa habitualmente la masa atómica?',
     'u','mol','L','Pa'],
    ['¿Por qué la masa atómica promedio puede ser decimal?',
     'Es un promedio ponderado','Los protones se dividen','Los neutrones tienen carga','El número atómico es decimal'],
    ['¿Entre cuáles valores se encuentra el promedio de masas con abundancias positivas?',
     'Entre la menor y la mayor masa isotópica','Por encima de todas las masas','Por debajo de todas las masas','Siempre en cero'],
    ['¿Qué sucede si aumenta la abundancia del isótopo más pesado a costa del más ligero?',
     'Aumenta la masa promedio','Disminuye necesariamente','El número atómico aumenta','Desaparecen los protones'],
    ['¿Qué magnitud comparten los isótopos de un elemento?',
     'Número atómico','Número másico','Cantidad de neutrones','Masa isotópica'],
    ['¿Cómo se convierte una abundancia porcentual en fracción?',
     'Dividiendo entre 100','Multiplicando por 100','Sumando 100','Restando 100']
  ];

  concepts.forEach(([q,r,...wrong],i)=>{
    register(`concept-${i+1}`,'conceptual','basic',
      ()=>B.item(q,r,`Respuesta: ${r}.`,wrong));
  });

  for(let j=0;j<10;j++){
    register(
      `dominant-isotope-${j+1}`,
      'interpretation','intermediate',
      ()=>{
        const a=B.rand(10,100);
        const b=a+B.rand(1,5);
        const p=B.rand(55,95);
        const r=(a*p+b*(100-p))/100;

        return B.item(
          `${contexts[j]} un elemento hipotético tiene dos isótopos de masas ${a} u y ${b} u. Su masa promedio es ${U.fmt(r)} u. ¿Cuál es el más abundante?`,
          `El de ${a} u`,
          `El promedio está más cerca de ${a} u.`,
          [`El de ${b} u`,'Ambos por igual','No se puede determinar']
        );
      }
    );
  }
})();
