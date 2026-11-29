'use strict';

(() => {

  const B = window.STEMPhysicsBank;
  const H = window.STEMHydrostaticsBank;

  const {rand,pick} = B;
  const {numeric,convert} = H;

  // Los datos del enunciado no se redondean
  // a dos decimales.
  const f = n => B.fmt(n);
  const F = H.formulas;
  const G = H.geometry;

  const materials = [

    {name:'aluminio',rho:2700},
    {name:'cobre',rho:8960},
    {name:'hierro',rho:7870},
    {name:'plomo',rho:11340},
    {name:'plata',rho:10490},
    {name:'vidrio',rho:2500},
    {name:'zinc',rho:7140},
    {name:'oro',rho:19300}

  ];

  function conceptual(q,r,s,wrong,data=null) {

    const z = B.item(q,r,s,wrong);

    return data
      ? {...z,hydrostaticsData:data}
      : z;

  }

  function figure(z,type,data) {

    return {
      ...z,
      hydrostaticsData:{type,data}
    };

  }

  // ==========================================
  // DENSIDAD CONCEPTUAL
  // ==========================================

  const concepts = [

    // C01: Division de un material.

    ()=>{

      const rho = rand(10,90)*100;
      const n = rand(2,10);

      return numeric(
        `Una barra homogenea tiene una densidad de ${f(rho)} kg/m³. Si se divide en ${n} partes iguales, ¿cuál es la densidad de cada parte?`,
        rho,
        'kg/m³',
        'La masa y el volumen disminuyen en la misma proporcion. ρ permanece constante',
        [rho/n,rho*n,rho+n]
      );

    },

    // C02: Igual masa y diferente volumen.

    ()=>{

      const m = rand(2,20);

      return conceptual(
        `Dos esferas A y B tienen una masa de ${m} kg cada una. La esfera A tiene mayor volumen que la esfera B. ¿Cuál afirmación es correcta?`,
        'La esfera B tiene mayor densidad.',
        'Con masa constante, la densidad es inversamente proporcional al volumen.',
        [
          'La esfera A tiene mayor densidad.',
          'Ambas tienen igual densidad.',
          'La densidad no depende del volumen.'
        ],
        {
          type:'compareSpheres',
          data:{mA:m,mB:m,larger:'A'}
        }
      );

    },

    // C03: Igual volumen y diferente masa.

    ()=>{

      const mB = rand(2,20);
      const mA = mB+rand(5,50);

      return conceptual(
        `Dos cubos A y B tienen el mismo volumen. Sus masas son ${mA} kg y ${mB} kg, respectivamente. ¿Cuál tiene mayor densidad?`,
        'El cubo A.',
        'Con volumen constante, una masa mayor implica una densidad mayor.',
        [
          'El cubo B.',
          'Ambos tienen igual densidad.',
          'No es posible comparar sus densidades.'
        ],
        {
          type:'compareCubes',
          data:{mA,mB}
        }
      );

    },

    // C04: Diferentes cantidades de liquido.

    ()=>{

      const n = rand(2,5);

      return conceptual(
        `Dos recipientes iguales contienen el mismo líquido homogéneo a igual temperatura. Uno está lleno y el otro contiene solamente 1/${n} de su capacidad. ¿Cómo son las densidades del líquido?`,
        'Son iguales.',
        'La densidad es una propiedad intensiva y no depende de la cantidad de sustancia.',
        [
          `La del recipiente lleno es ${n} veces mayor.`,
          `La del recipiente lleno es ${n} veces menor.`,
          'La densidad depende del tamaño del recipiente.'
        ],
        {
          type:'compareLiquids',
          data:{fraction:1/n}
        }
      );

    },

    // C05: Cambio de volumen.

    ()=>{

      const n = rand(2,6);

      return conceptual(
        `La masa de un cuerpo permanece constante mientras su volumen aumenta hasta ser ${n} veces el inicial. ¿Qué sucede con su densidad?`,
        `Se reduce a 1/${n} de la inicial.`,
        'ρ = m/V. Si el volumen aumenta y la masa permanece constante, la densidad disminuye.',
        [
          `Aumenta ${n} veces.`,
          'Permanece constante.',
          `Aumenta ${n*n} veces.`
        ]
      );

    },

    // C06: Cambio de masa.

    ()=>{

      const n = rand(2,6);

      return conceptual(
        `Un recipiente de volumen fijo contiene una sustancia cuya masa aumenta hasta ser ${n} veces la inicial. ¿Qué sucede con la densidad media?`,
        `Aumenta ${n} veces.`,
        'Con volumen constante, la densidad es directamente proporcional a la masa.',
        [
          `Se reduce a 1/${n} de la inicial.`,
          'Permanece constante.',
          `Aumenta ${n*n} veces.`
        ]
      );

    },

    // C07: Temperatura y expansion.

    ()=>conceptual(
      'Un material se calienta y experimenta una expansión térmica sin perder masa. ¿Qué ocurre con su densidad?',
      'Disminuye.',
      'La masa permanece constante y el volumen aumenta; por tanto, ρ = m/V disminuye.',
      [
        'Aumenta.',
        'Permanece necesariamente constante.',
        'Se vuelve igual a cero.'
      ]
    ),

    // C08: Propiedad intensiva.

    ()=>conceptual(
      'Dos muestras de un mismo material homogéneo se encuentran a igual temperatura y presión. Una tiene mayor masa que la otra. ¿Cuál afirmación es correcta?',
      'Ambas tienen la misma densidad.',
      'La densidad no depende de la cantidad de material cuando se mantienen las condiciones físicas.',
      [
        'La muestra de mayor masa tiene necesariamente mayor densidad.',
        'La muestra de menor masa tiene necesariamente mayor densidad.',
        'La muestra de mayor volumen siempre tiene menor densidad.'
      ]
    )

  ];

  // ==========================================
  // DENSIDAD, MASA Y VOLUMEN
  // ==========================================

  const calculations = [

    // N01: Calculo directo de densidad.

    ()=>{

      const m = rand(10,100)/10;
      const V = rand(2,50)/1000;

      return numeric(
        `Un objeto tiene una masa de ${f(m)} kg y ocupa un volumen de ${f(V)} m³. Determine su densidad.`,
        F.density(m,V),
        'kg/m³',
        `ρ = m/V = ${f(m)}/${f(V)}`,
        [m*V,V/m,m/V/1000]
      );

    },

    // N02: Calculo de masa.

    ()=>{

      const rho = rand(7,15)*100;
      const V = rand(5,50)/1000;

      return numeric(
        `Un recipiente contiene ${f(V)} m³ de un líquido cuya densidad es ${rho} kg/m³. Determine la masa del líquido.`,
        F.mass(rho,V),
        'kg',
        `m = ρV = ${rho} × ${f(V)}`,
        [rho/V,V/rho,rho*V*1000]
      );

    },

    // N03: Calculo de volumen.

    ()=>{

      const mat = pick(materials);
      const m = rand(10,150)/10;

      return numeric(
        `Una pieza de ${mat.name} tiene una masa de ${f(m)} kg y una densidad de ${mat.rho} kg/m³. Determine su volumen.`,
        F.volume(m,mat.rho),
        'm³',
        `V = m/ρ = ${f(m)}/${mat.rho}`,
        [m*mat.rho,mat.rho/m,m/mat.rho*1000]
      );

    },

    // N04: Densidad en g/cm³.

    ()=>{

      const m = rand(100,900);
      const V = rand(20,250);

      return numeric(
        `Un cuerpo tiene una masa de ${m} g y un volumen de ${V} cm³. Determine su densidad en g/cm³.`,
        m/V,
        'g/cm³',
        `ρ = m/V = ${m}/${V}`,
        [m*V,V/m,m/V*1000]
      );

    },

    // N05: Conversion de densidad.

    ()=>{

      const rho = rand(50,950)/100;

      return numeric(
        `Una sustancia tiene una densidad de ${f(rho)} g/cm³. Exprese su densidad en kg/m³.`,
        convert(rho,'density','g/cm³','kg/m³'),
        'kg/m³',
        `ρ = ${f(rho)} × 1000`,
        [rho/1000,rho*100,rho*10]
      );

    },

    // N06: Masa con conversion de volumen.

    ()=>{

      const mat = pick(materials);
      const Vcm = rand(10,500);
      const V = convert(Vcm,'volume','cm³','m³');

      return numeric(
        `Un bloque de ${mat.name} ocupa ${Vcm} cm³. Si su densidad es ${mat.rho} kg/m³, determine su masa en kilogramos.`,
        F.mass(mat.rho,V),
        'kg',
        `V = ${Vcm} × 10⁻⁶ m³; m = ρV = ${mat.rho} × ${f(V)}`,
        [
          mat.rho*Vcm,
          mat.rho*Vcm/1000,
          mat.rho*Vcm/10000
        ]
      );

    },

    // N07: Volumen en litros.

    ()=>{

      const m = rand(10,200)/10;
      const rho = rand(8,15)*100;
      const V = F.volume(m,rho);

      return numeric(
        `Una sustancia tiene una masa de ${f(m)} kg y una densidad de ${rho} kg/m³. Determine su volumen en litros.`,
        convert(V,'volume','m³','L'),
        'L',
        `V = m/ρ = ${f(m)}/${rho} m³; V(L) = V(m³) × 1000`,
        [V,V*100,V*10000]
      );

    },

    // N08: Diferencia de densidades.

    ()=>{

      const V = rand(2,30)/1000;
      const mA = rand(2,20);
      const mB = mA+rand(2,20);

      return numeric(
        `Dos cuerpos tienen un volumen de ${f(V)} m³ cada uno. Sus masas son ${mA} kg y ${mB} kg. Determine la diferencia positiva entre sus densidades.`,
        (mB-mA)/V,
        'kg/m³',
        `Δρ = ρB − ρA = (${mB} − ${mA})/${f(V)}`,
        [mA/V,mB/V,(mA+mB)/V]
      );

    }

  ];

  // ==========================================
  // DENSIDAD Y GEOMETRIA
  // ==========================================

  const solids = [

    // G01: Densidad de un cubo.

    ()=>{

      const a = rand(2,10)/10;
      const m = rand(5,50);

      return figure(
        numeric(
          `Un cubo homogéneo de masa ${m} kg tiene una arista de ${f(a)} m. Determine su densidad.`,
          F.density(m,G.cube(a)),
          'kg/m³',
          `V = a³ = (${f(a)})³; ρ = m/V`,
          [m/a,m/a**2,m*a**3]
        ),
        'cube',
        {a,m}
      );

    },

    // G02: Masa de un cubo.

    ()=>{

      const mat = pick(materials);
      const a = rand(2,10)/10;

      return figure(
        numeric(
          `Un cubo de ${mat.name} tiene una arista de ${f(a)} m y una densidad de ${mat.rho} kg/m³. Determine su masa.`,
          F.mass(mat.rho,G.cube(a)),
          'kg',
          `V = a³; m = ρa³ = ${mat.rho} × (${f(a)})³`,
          [mat.rho*a,mat.rho*a*a,mat.rho/a**3]
        ),
        'cube',
        {a,rho:mat.rho}
      );

    },

    // G03: Densidad de un prisma.

    ()=>{

      const a = rand(2,10)/10;
      const b = rand(2,10)/10;
      const h = rand(2,10)/10;
      const m = rand(10,100);

      return figure(
        numeric(
          `Un bloque rectangular de masa ${m} kg tiene ${f(a)} m de largo, ${f(b)} m de ancho y ${f(h)} m de altura. Determine su densidad.`,
          F.density(m,G.prism(a,b,h)),
          'kg/m³',
          `V = ${f(a)} × ${f(b)} × ${f(h)}; ρ = m/V`,
          [m/(a*b),m/(a*h),m*a*b*h]
        ),
        'prism',
        {a,b,h,m}
      );

    },

    // G04: Masa de un prisma.

    ()=>{

      const mat = pick(materials);
      const a = rand(2,10)/10;
      const b = rand(2,10)/10;
      const h = rand(2,10)/10;

      return figure(
        numeric(
          `Un bloque de ${mat.name} mide ${f(a)} m de largo, ${f(b)} m de ancho y ${f(h)} m de altura. Su densidad es ${mat.rho} kg/m³. Determine su masa.`,
          F.mass(mat.rho,G.prism(a,b,h)),
          'kg',
          `m = ρV = ${mat.rho} × ${f(a)} × ${f(b)} × ${f(h)}`,
          [mat.rho*a*b,mat.rho/(a*b*h)]
        ),
        'prism',
        {a,b,h,rho:mat.rho}
      );

    },

    // G05: Densidad de una esfera.

    ()=>{

      const r = rand(5,50)/100;
      const m = rand(5,100);

      return figure(
        numeric(
          `Una esfera homogénea tiene una masa de ${m} kg y un radio de ${f(r)} m. Determine su densidad.`,
          F.density(m,G.sphere(r)),
          'kg/m³',
          `V = (4/3)π(${f(r)})³; ρ = m/V`,
          [m/(Math.PI*r*r),m/r**3,m*r**3]
        ),
        'sphere',
        {r,m}
      );

    },

    // G06: Peso de una esfera.

    ()=>{

      const mat = pick(materials);
      const r = rand(5,85)/100;
      const m = F.mass(mat.rho,G.sphere(r));

      return figure(
        numeric(
          `Una esfera de ${mat.name} tiene una densidad de ${mat.rho} kg/m³ y un radio de ${f(r)} m. Determine la magnitud de su peso.`+H.gravity,
          F.weight(m),
          'N',
          `V = (4/3)π(${f(r)})³; m = ρV; W = mg`,
          [m,mat.rho*r*H.g,mat.rho*Math.PI*r*r*H.g]
        ),
        'sphere',
        {r,rho:mat.rho}
      );

    },

    // G07: Densidad de un cilindro.

    ()=>{

      const r = rand(5,30)/100;
      const h = rand(10,80)/100;
      const m = rand(5,100);

      return figure(
        numeric(
          `Un cilindro homogéneo tiene una masa de ${m} kg, un radio de ${f(r)} m y una altura de ${f(h)} m. Determine su densidad.`,
          F.density(m,G.cylinder(r,h)),
          'kg/m³',
          `V = π(${f(r)})² × ${f(h)}; ρ = m/V`,
          [m/(Math.PI*r*r),m/(r*h),m*r*r*h]
        ),
        'cylinder',
        {r,h,m}
      );

    },

    // G08: Masa de un cilindro.

    ()=>{

      const mat = pick(materials);
      const r = rand(5,30)/100;
      const h = rand(10,80)/100;

      return figure(
        numeric(
          `Un cilindro de ${mat.name} tiene un radio de ${f(r)} m, una altura de ${f(h)} m y una densidad de ${mat.rho} kg/m³. Determine su masa.`,
          F.mass(mat.rho,G.cylinder(r,h)),
          'kg',
          `V = π(${f(r)})² × ${f(h)}; m = ρV`,
          [mat.rho*Math.PI*r*r,mat.rho*r*h]
        ),
        'cylinder',
        {r,h,rho:mat.rho}
      );

    }

  ];

  const groups = [

    ['Densidad conceptual',concepts],

    ['Densidad, masa y volumen',calculations],

    ['Densidad y cuerpos geometricos',solids]

  ];

  for(const [topic,models] of groups){

    B.register(topic,()=>pick(models)());

  }

  window.STEMDensityModels = Object.freeze(
    Object.fromEntries(
      groups.map(([topic,models])=>[
        topic,Object.freeze([...models])
      ])
    )
  );

})();
