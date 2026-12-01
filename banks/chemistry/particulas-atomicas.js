'use strict';

(() => {

  const B=window.STEMChemistryBank;
  const U=window.STEMChemistryUtils;
  const E=window.STEMChemistryElements;

  const topic='Partículas atómicas';

  function register(id,kind,difficulty,generate){

    B.register('atomic-'+id,{
      topic,
      level:'10',
      kind,
      difficulty,
      generate
    });

  }

  function species(parameters,charge='mixed'){

    if(parameters){

      return E.species(
        parameters.symbol,
        U.integer(parameters.A,1,350),
        U.integer(parameters.q ?? 0,-118,118)
      );

    }

    return E.randomSpecies({
      charge,
      maxZ:56
    });

  }

  function numeric(q,r,s,z,min=0){

    return {
      ...B.item(
        q,String(r),s,
        U.numericOptions(r,min)
      ),
      chemistryData:{
        symbol:z.symbol,
        A:z.A,
        q:z.q
      }
    };

  }

  // 30 modelos de calculo directo e interpretacion.

  const targets=[
    {
      id:'Z',
      label:'número atómico',
      value:z=>z.Z,
      solution:z=>`Z = p⁺ = ${z.Z}`
    },
    {
      id:'A',
      label:'número másico',
      value:z=>z.A,
      solution:z=>`A = Z + n⁰ = ${z.Z} + ${z.neutrons} = ${z.A}`
    },
    {
      id:'protons',
      label:'número de protones',
      value:z=>z.protons,
      solution:z=>`p⁺ = Z = ${z.Z}`
    },
    {
      id:'neutrons',
      label:'número de neutrones',
      value:z=>z.neutrons,
      solution:z=>`n⁰ = A − Z = ${z.A} − ${z.Z} = ${z.neutrons}`
    },
    {
      id:'electrons',
      label:'número de electrones',
      value:z=>z.electrons,
      solution:z=>`e⁻ = Z − q = ${z.Z} − (${z.q}) = ${z.electrons}`
    },
    {
      id:'charge',
      label:'número de carga',
      value:z=>z.q,
      solution:z=>`q = p⁺ − e⁻ = ${z.protons} − ${z.electrons} = ${z.q}`
    }
  ];

  const formats=[
    {
      id:'notation',
      kind:'interpretation',
      difficulty:'basic',
      charge:'mixed',
      text:z=>`Considere la especie ${z.notation}.`
    },
    {
      id:'neutral',
      kind:'calculation',
      difficulty:'basic',
      charge:'neutral',
      text:z=>`Un átomo neutro de ${z.name} posee ${z.protons} protones y ${z.neutrons} neutrones.`
    },
    {
      id:'cation',
      kind:'calculation',
      difficulty:'intermediate',
      charge:'positive',
      text:z=>`Una especie posee ${z.protons} protones, ${z.neutrons} neutrones y ${z.electrons} electrones.`
    },
    {
      id:'anion',
      kind:'calculation',
      difficulty:'intermediate',
      charge:'negative',
      text:z=>`Un anión posee ${z.protons} protones, ${z.neutrons} neutrones y ${z.electrons} electrones.`
    },
    {
      id:'laboratory',
      kind:'problem',
      difficulty:'intermediate',
      charge:'mixed',
      text:z=>`En un laboratorio se analiza una especie de ${z.name} con número másico ${z.A}, número atómico ${z.Z} y número de carga ${z.q}.`
    }
  ];

  for(const t of targets){

    for(const f of formats){

      register(
        `${t.id}-${f.id}`,
        f.kind,
        f.difficulty,
        parameters=>{

          const z=species(parameters,f.charge);

          if(
            (f.charge==='neutral' && z.q!==0) ||
            (f.charge==='positive' && z.q<=0) ||
            (f.charge==='negative' && z.q>=0)
          ){
            throw new Error('Carga incompatible con el modelo.');
          }

          return numeric(
            `${f.text(z)} Determine el ${t.label}.`,
            t.value(z),
            t.solution(z),
            z,
            t.id==='charge'?-118:0
          );

        }
      );

    }

  }

  // 30 preguntas conceptuales.

  const concepts=[
    [
      '¿Qué partícula determina la identidad de un elemento químico?',
      'Protón',
      ['Neutrón','Electrón','Fotón'],
      'El número de protones determina el número atómico.'
    ],
    [
      '¿Qué representa el número atómico?',
      'Cantidad de protones',
      ['Cantidad de neutrones','Cantidad de nucleones','Masa atómica promedio'],
      'Z corresponde al número de protones.'
    ],
    [
      '¿Qué representa el número másico?',
      'Protones más neutrones',
      ['Protones más electrones','Neutrones más electrones','Únicamente electrones'],
      'A = Z + n⁰.'
    ],
    [
      '¿Cuál partícula subatómica posee carga negativa?',
      'Electrón',
      ['Protón','Neutrón','Núcleo'],
      'El electrón posee carga eléctrica negativa.'
    ],
    [
      '¿Cuál partícula subatómica carece de carga eléctrica?',
      'Neutrón',
      ['Protón','Electrón','Catión'],
      'El neutrón es eléctricamente neutro.'
    ],
    [
      '¿Cuál partícula posee carga positiva?',
      'Protón',
      ['Electrón','Neutrón','Anión'],
      'El protón posee carga positiva.'
    ],
    [
      '¿Dónde se localizan los protones?',
      'En el núcleo',
      ['En los orbitales','En la nube electrónica','Fuera del átomo'],
      'Los protones forman parte del núcleo.'
    ],
    [
      '¿Dónde se localizan los neutrones?',
      'En el núcleo',
      ['En los orbitales','En la nube electrónica','En los enlaces exclusivamente'],
      'Los neutrones forman parte del núcleo.'
    ],
    [
      '¿Qué caracteriza a un átomo neutro?',
      'Igual cantidad de protones y electrones',
      ['Igual cantidad de protones y neutrones','Ausencia de electrones','Ausencia de protones'],
      'Las cargas positivas y negativas se compensan.'
    ],
    [
      '¿Cómo se forma un catión monoatómico a partir de un átomo neutro?',
      'Pierde electrones',
      ['Gana electrones','Pierde protones','Gana neutrones'],
      'La pérdida de electrones produce carga positiva.'
    ],
    [
      '¿Cómo se forma un anión monoatómico a partir de un átomo neutro?',
      'Gana electrones',
      ['Pierde electrones','Gana protones','Pierde neutrones'],
      'La ganancia de electrones produce carga negativa.'
    ],
    [
      '¿Qué tienen en común los isótopos de un elemento?',
      'Número atómico',
      ['Número másico necesariamente','Número de neutrones necesariamente','Masa isotópica'],
      'Los isótopos tienen el mismo Z.'
    ],
    [
      '¿En qué se diferencian los isótopos de un mismo elemento?',
      'Número de neutrones',
      ['Número de protones','Número atómico','Identidad química'],
      'Los isótopos tienen diferente cantidad de neutrones.'
    ],
    [
      '¿Qué tienen en común dos núclidos isóbaros?',
      'Número másico',
      ['Número atómico','Número de neutrones necesariamente','Símbolo químico'],
      'Los isóbaros poseen igual A y diferente Z.'
    ],
    [
      '¿Qué tienen en común dos núclidos isótonos?',
      'Número de neutrones',
      ['Número de protones','Número másico necesariamente','Símbolo químico'],
      'Los isótonos poseen igual cantidad de neutrones.'
    ],
    [
      '¿Qué ocurre con Z cuando un átomo pierde electrones?',
      'Permanece constante',
      ['Aumenta','Disminuye','Se hace cero'],
      'La ionización no modifica el núcleo.'
    ],
    [
      '¿Qué ocurre con A cuando un átomo gana electrones?',
      'Permanece constante',
      ['Aumenta','Disminuye','Se duplica'],
      'Los electrones no forman parte del número másico.'
    ],
    [
      '¿Qué sucede si cambia el número de protones de un núcleo?',
      'Cambia la identidad del elemento',
      ['Solo cambia su carga electrónica','Siempre se obtiene un isótopo del mismo elemento','No cambia ninguna propiedad'],
      'Un Z diferente identifica otro elemento.'
    ],
    [
      '¿Qué significa que un ion tenga carga 2+?',
      'Posee dos electrones menos que protones',
      ['Posee dos protones menos que electrones','Posee dos neutrones adicionales','Posee únicamente dos protones'],
      'q = p⁺ − e⁻ = +2.'
    ],
    [
      '¿Qué significa que un ion tenga carga 3−?',
      'Posee tres electrones más que protones',
      ['Posee tres protones adicionales','Posee tres electrones menos','Carece de neutrones'],
      'q = p⁺ − e⁻ = −3.'
    ],
    [
      '¿Qué partículas constituyen los nucleones?',
      'Protones y neutrones',
      ['Protones y electrones','Neutrones y electrones','Solo electrones'],
      'Los nucleones son protones y neutrones.'
    ],
    [
      '¿Cuál partícula tiene una masa mucho menor que la del protón?',
      'Electrón',
      ['Neutrón','Núcleo de helio','Núcleo de carbono'],
      'La masa del electrón es mucho menor.'
    ],
    [
      '¿En qué región se concentra casi toda la masa del átomo?',
      'Núcleo',
      ['Nube electrónica','Orbital externo','Espacio entre átomos'],
      'Los protones y neutrones concentran casi toda la masa.'
    ],
    [
      '¿Cuál relación permite calcular el número de neutrones?',
      'A − Z',
      ['A + Z','Z − A','A × Z'],
      'n⁰ = A − Z.'
    ],
    [
      '¿Cuál relación permite calcular la carga de un ion?',
      'Protones menos electrones',
      ['Neutrones menos protones','Protones más electrones','Electrones más neutrones'],
      'q = p⁺ − e⁻.'
    ],
    [
      '¿Puede un átomo neutro carecer de neutrones?',
      'Sí, como el hidrógeno-1',
      ['No, todos poseen neutrones','Solo si pierde electrones','Solo si posee carga negativa'],
      'El hidrógeno-1 posee un protón y ningún neutrón.'
    ],
    [
      '¿Qué caracteriza a dos especies isoelectrónicas?',
      'Igual número de electrones',
      ['Igual número másico','Igual número de protones necesariamente','Igual número de neutrones'],
      'Las especies isoelectrónicas poseen igual cantidad de electrones.'
    ],
    [
      '¿Qué ocurre con la carga cuando un átomo pierde un electrón?',
      'Aumenta en una unidad positiva',
      ['Disminuye en una unidad','No cambia','Se hace necesariamente negativa'],
      'Al perder carga negativa, q aumenta en una unidad.'
    ],
    [
      '¿Cuál dato permite identificar un elemento en la tabla periódica?',
      'Número atómico',
      ['Número másico exclusivamente','Número de neutrones exclusivamente','Carga del ion exclusivamente'],
      'Cada elemento tiene un número atómico único.'
    ],
    [
      '¿Cuál afirmación sobre el número másico es correcta?',
      'Es un número entero',
      ['Siempre es decimal','Siempre coincide con la masa atómica promedio','Incluye la masa de todos los electrones'],
      'A es la cantidad entera de nucleones.'
    ]
  ];

  concepts.forEach(([q,r,wrong,s],i)=>{

    register(
      `concept-${i+1}`,
      'conceptual',
      'basic',
      ()=>B.item(q,r,s,wrong)
    );

  });

  // 20 modelos de identificacion y analisis.

  const identification=[
    {
      id:'symbol',
      label:'símbolo químico',
      answer:z=>z.symbol,
      wrong:z=>B.shuffle(
        E.all().filter(e=>e.Z!==z.Z)
      ).slice(0,3).map(e=>e.symbol)
    },
    {
      id:'name',
      label:'nombre del elemento',
      answer:z=>z.name,
      wrong:z=>B.shuffle(
        E.all().filter(e=>e.Z!==z.Z)
      ).slice(0,3).map(e=>e.name)
    },
    {
      id:'mass',
      label:'número másico',
      answer:z=>String(z.A),
      wrong:z=>U.numericOptions(z.A)
    },
    {
      id:'neutrons',
      label:'número de neutrones',
      answer:z=>String(z.neutrons),
      wrong:z=>U.numericOptions(z.neutrons)
    },
    {
      id:'electrons',
      label:'número de electrones',
      answer:z=>String(z.electrons),
      wrong:z=>U.numericOptions(z.electrons)
    }
  ];

  const presentations=[
    {
      id:'p-n-e',
      text:z=>`Una especie posee ${z.protons} protones, ${z.neutrons} neutrones y ${z.electrons} electrones.`
    },
    {
      id:'Z-A-q',
      text:z=>`Para una especie química se conoce Z = ${z.Z}, A = ${z.A} y q = ${z.q}.`
    },
    {
      id:'A-n-e',
      text:z=>`Una especie posee A = ${z.A}, ${z.neutrons} neutrones y ${z.electrons} electrones.`
    },
    {
      id:'A-n-q',
      text:z=>`Una especie posee A = ${z.A}, ${z.neutrons} neutrones y número de carga ${z.q}.`
    }
  ];

  for(const t of identification){

    for(const f of presentations){

      register(
        `identify-${t.id}-${f.id}`,
        'interpretation',
        'intermediate',
        parameters=>{

          const z=species(parameters);

          const r=t.answer(z);

          return {
            ...B.item(
              `${f.text(z)} Determine el ${t.label}.`,
              r,
              `Z = ${z.Z}; A = ${z.A}; p⁺ = ${z.protons}; n⁰ = ${z.neutrons}; e⁻ = ${z.electrons}. Respuesta: ${r}.`,
              t.wrong(z)
            ),
            chemistryData:{
              symbol:z.symbol,
              A:z.A,
              q:z.q
            }
          };

        }
      );

    }

  }

  // 10 modelos de comparacion entre especies.

  const relations=[
    {
      id:'isotopes',
      name:'Isótopos',
      check:(a,b)=>a.Z===b.Z && a.A!==b.A
    },
    {
      id:'isobars',
      name:'Isóbaros',
      check:(a,b)=>a.A===b.A && a.Z!==b.Z
    },
    {
      id:'isotones',
      name:'Isótonos',
      check:(a,b)=>a.neutrons===b.neutrons && a.Z!==b.Z
    },
    {
      id:'isoelectronic',
      name:'Isoelectrónicas',
      check:(a,b)=>a.electrons===b.electrons
    }
  ];

  const pool=E.available({
    isotopes:true,
    maxZ:36
  }).flatMap(e=>
    e.isotopes.flatMap(A=>
      [0,...e.charges].map(q=>
        E.species(e.symbol,A,q)
      )
    )
  );

  const pairs=[];

  for(let i=0;i<pool.length;i++){

    for(let j=i+1;j<pool.length;j++){

      const a=pool[i],b=pool[j];

      const matches=relations.filter(
        t=>t.check(a,b)
      );

      if(matches.length===1){

        pairs.push({
          a,b,relation:matches[0].id
        });

      }

    }

  }

  for(const relation of relations){

    const candidates=pairs.filter(
      p=>p.relation===relation.id
    );

    for(const form of ['notation','data']){

      register(
        `relation-${relation.id}-${form}`,
        'conceptual',
        'advanced',
        ()=>{

          const {a,b}=B.pick(candidates);

          const text=form==='notation'
            ? `${a.notation} y ${b.notation}`
            : `X (Z=${a.Z}, A=${a.A}, q=${a.q}) y Y (Z=${b.Z}, A=${b.A}, q=${b.q})`;

          return B.item(
            `Considere las especies ${text}. ¿Cómo se clasifican según la relación entre sus partículas?`,
            relation.name,
            `Primera especie: Z=${a.Z}, A=${a.A}, n⁰=${a.neutrons}, e⁻=${a.electrons}. Segunda especie: Z=${b.Z}, A=${b.A}, n⁰=${b.neutrons}, e⁻=${b.electrons}. Relación: ${relation.name}.`,
            relations.filter(
              t=>t.id!==relation.id
            ).map(t=>t.name)
          );

        }
      );

    }

  }

  for(const charge of ['positive','negative']){

    register(
      `ion-change-${charge}`,
      'problem',
      'intermediate',
      parameters=>{

        const z=species(parameters,charge);

        if (
          (charge==='positive' && z.q<=0) ||
          (charge==='negative' && z.q>=0)
        ){
          throw new Error('Carga incompatible con el modelo.');
        }
        const amount=Math.abs(z.q);

        const action=z.q>0?'pierde':'gana';

        return numeric(
          `Un átomo neutro de ${z.name} (Z=${z.Z}) ${action} ${amount} electrones. ¿Cuántos electrones posee después del proceso?`,
          z.electrons,
          `e⁻ = ${z.Z} − (${z.q}) = ${z.electrons}`,
          z
        );

      }
    );

  }

  // 10 modelos inversos y problemas combinados.

  for(const charge of ['positive','negative']){

    for(const target of ['Z','A','neutrons','electrons','charge']){

      register(
        `inverse-${charge}-${target}`,
        'problem',
        'advanced',
        parameters=>{

          const z=species(parameters,charge);

          if(
            (charge==='positive' && z.q<=0) ||
            (charge==='negative' && z.q>=0)
          ){
            throw new Error('Carga incompatible.');
          }

          const definitions={
            Z:[
              `Un ion tiene ${z.electrons} electrones y número de carga ${z.q}. Determine Z.`,
              z.Z,
              `Z = e⁻ + q = ${z.electrons} + (${z.q}) = ${z.Z}`
            ],
            A:[
              `Un ion posee ${z.electrons} electrones, número de carga ${z.q} y ${z.neutrons} neutrones. Determine A.`,
              z.A,
              `Z = ${z.electrons} + (${z.q}) = ${z.Z}; A = ${z.Z} + ${z.neutrons} = ${z.A}`
            ],
            neutrons:[
              `Un ion posee ${z.electrons} electrones, número de carga ${z.q} y A = ${z.A}. Determine la cantidad de neutrones.`,
              z.neutrons,
              `Z = ${z.electrons} + (${z.q}) = ${z.Z}; n⁰ = ${z.A} − ${z.Z} = ${z.neutrons}`
            ],
            electrons:[
              `Un ion posee A = ${z.A}, ${z.neutrons} neutrones y número de carga ${z.q}. Determine la cantidad de electrones.`,
              z.electrons,
              `Z = ${z.A} − ${z.neutrons} = ${z.Z}; e⁻ = ${z.Z} − (${z.q}) = ${z.electrons}`
            ],
            charge:[
              `Un ion posee A = ${z.A}, ${z.neutrons} neutrones y ${z.electrons} electrones. Determine su número de carga.`,
              z.q,
              `Z = ${z.A} − ${z.neutrons} = ${z.Z}; q = ${z.Z} − ${z.electrons} = ${z.q}`
            ]
          };

          const [q,r,s]=definitions[target];

          return numeric(
            q,r,s,z,
            target==='charge'?-118:0
          );

        }
      );

    }

  }

})();
