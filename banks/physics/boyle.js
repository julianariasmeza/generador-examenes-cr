'use strict';

(() => {

  const B = window.STEMPhysicsBank;
  const H = window.STEMHydrostaticsBank;

  const {rand,pick} = B;
  const {numeric,g,atmosphere,convert} = H;

  const F = H.formulas;

  const d = n => B.fmt(n);

  const ideal =
    ' Suponga comportamiento de gas ideal, temperatura constante y cantidad fija de gas. Todas las presiones indicadas son absolutas.';

  const bubbleConditions =
    ' Suponga temperatura constante, cantidad fija de gas y desprecie la tensión superficial.'+
    H.gravity+
    ' Considere Patm = 101325 Pa.';

  function figure(z,type,data){

    return {
      ...z,
      hydrostaticsData:{type,data}
    };

  }

  // ==========================================
  // LEY DE BOYLE: 10 MODELOS
  // ==========================================

  const boyle = [

    // B01: Relacion conceptual.

    ()=>B.item(

      'Según la ley de Boyle, ¿cómo se relacionan la presión absoluta y el volumen de una cantidad fija de gas ideal a temperatura constante?',

      'Son inversamente proporcionales.',

      'PV = constante. Al aumentar la presión disminuye el volumen.',

      [
        'Son directamente proporcionales.',
        'Son independientes entre sí.',
        'El volumen siempre permanece constante.'
      ]

    ),

    // B02: Compresion de un gas.

    ()=>{

      const P1 = rand(1,4);
      const ratio = rand(2,5);
      const P2 = P1*ratio;

      const V1 = rand(2,10)*ratio;

      return figure(
        numeric(
          `Un gas ocupa ${V1} L a una presión de ${P1} atm. Si su presión aumenta hasta ${P2} atm, determine su volumen final.`+ideal,
          F.boyleVolume(P1,V1,P2),
          'L',
          `P₁V₁ = P₂V₂; V₂ = ${P1} × ${V1}/${P2}`,
          [V1*ratio,V1,P2*V1]
        ),
        'boylePistons',
        {P1,P2,V1,pressureUnit:'atm',volumeUnit:'L',unknown:'V2'}
      );

    },

    // B03: Expansion de un gas.

    ()=>{

      const P2 = rand(5,20)/10;
      const ratio = rand(2,5);
      const P1 = P2*ratio;

      const V1 = rand(2,10);

      return figure(
        numeric(
          `Un gas ocupa ${V1} L a una presión de ${d(P1)} atm. Su presión disminuye hasta ${d(P2)} atm. Determine su volumen final.`+ideal,
          F.boyleVolume(P1,V1,P2),
          'L',
          `V₂ = P₁V₁/P₂ = ${d(P1)} × ${V1}/${d(P2)}`,
          [V1/ratio,V1,P2*V1]
        ),
        'boylePistons',
        {P1,P2,V1,pressureUnit:'atm',volumeUnit:'L',unknown:'V2'}
      );

    },

    // B04: Presion final.

    ()=>{

      const P1 = rand(10,40)/10;
      const ratio = rand(2,5);

      const V2 = rand(2,8);
      const V1 = V2*ratio;

      return figure(
        numeric(
          `Un gas ocupa inicialmente ${V1} L a una presión de ${d(P1)} atm. Se comprime hasta ocupar ${V2} L. Determine la presión final.`+ideal,
          F.boylePressure(P1,V1,V2),
          'atm',
          `P₂ = P₁V₁/V₂ = ${d(P1)} × ${V1}/${V2}`,
          [P1/ratio,P1,P1*V2]
        ),
        'boylePistons',
        {P1,V1,V2,pressureUnit:'atm',volumeUnit:'L',unknown:'P2'}
      );

    },

    // B05: Presion inicial.

    ()=>{

      const P1 = rand(50,150);
      const ratio = rand(2,5);

      const P2 = P1*ratio;
      const V2 = rand(2,10);
      const V1 = V2*ratio;

      return numeric(
        `Un gas ocupa inicialmente ${V1} L. Después de comprimirlo hasta ${V2} L, su presión es ${P2} kPa. Determine la presión inicial.`+ideal,
        P2*V2/V1,
        'kPa',
        `P₁ = P₂V₂/V₁ = ${P2} × ${V2}/${V1}`,
        [P2*V1/V2,P2,P2*V2]
      );

    },

    // B06: Volumen inicial.

    ()=>{

      const P1 = rand(50,150);
      const ratio = rand(2,5);
      const P2 = P1*ratio;

      const V2 = rand(2,10);

      return numeric(
        `Un gas se comprime desde una presión inicial de ${P1} kPa hasta una presión final de ${P2} kPa. Si su volumen final es ${V2} L, determine su volumen inicial.`+ideal,
        P2*V2/P1,
        'L',
        `V₁ = P₂V₂/P₁ = ${P2} × ${V2}/${P1}`,
        [P1*V2/P2,V2,P2*V2]
      );

    },

    // B07: Presion en unidades SI.

    ()=>{

      const P1 = rand(10,30)*10000;

      const V1 = rand(20,60)/1000;
      const V2 = rand(5,15)/1000;

      return figure(
        numeric(
          `Un gas ocupa ${d(V1)} m³ a una presión de ${P1} Pa. Se comprime hasta ocupar ${d(V2)} m³. Determine la presión final en pascales.`+ideal,
          F.boylePressure(P1,V1,V2),
          'Pa',
          `P₂ = ${P1} × ${d(V1)}/${d(V2)}`,
          [P1*V2/V1,P1,P1*V1*V2]
        ),
        'boylePistons',
        {P1,V1,V2,pressureUnit:'Pa',volumeUnit:'m³',unknown:'P2'}
      );

    },

    // B08: Conversion de presiones.

    ()=>{

      const P1 = rand(10,30)/10;
      const P2 = rand(50,90);

      const V1 = rand(2,10);

      const P1kPa =
        convert(P1,'pressure','atm','kPa');

      return numeric(
        `Un gas ocupa ${V1} L a una presión de ${d(P1)} atm. Su presión cambia hasta ${P2} kPa. Determine el volumen final en litros. Considere 1 atm = 101325 Pa.`+ideal,
        P1kPa*V1/P2,
        'L',
        `P₁ = ${d(P1)} × 101,325 kPa; V₂ = P₁V₁/P₂`,
        [P1*V1/P2,P2*V1/P1kPa,V1]
      );

    },

    // B09: Conversion de volumen.

    ()=>{

      const V1 = rand(500,1500);
      const P1 = rand(100,200);
      const P2 = rand(250,400);

      const V2 = F.boyleVolume(P1,V1,P2);

      return numeric(
        `Un gas ocupa ${V1} cm³ a una presión de ${P1} kPa. Su presión aumenta hasta ${P2} kPa. Determine su volumen final en litros.`+ideal,
        V2/1000,
        'L',
        `V₂ = ${P1} × ${V1}/${P2} cm³; V₂(L) = V₂(cm³)/1000`,
        [V2,V2/100,V2/10000]
      );

    },

    // B10: Razon de presiones.

    ()=>{

      const n = rand(2,8);

      return B.item(
        `El volumen de una cantidad fija de gas ideal se reduce a 1/${n} de su valor inicial sin variar la temperatura. ¿Qué sucede con su presión absoluta?`,
        `Aumenta ${n} veces.`,
        'P₁V₁ = P₂V₂; P₂/P₁ = V₁/V₂.',
        [
          `Se reduce a 1/${n} de la inicial.`,
          'Permanece constante.',
          `Aumenta ${n*n} veces.`
        ]
      );

    }

  ];

  // ==========================================
  // BURBUJAS: 5 MODELOS
  // ==========================================

  const bubbles = [

    // U01: Burbuja en agua dulce.

    ()=>{

      const V1 = rand(2,10);
      const h = rand(5,30);

      return figure(
        numeric(
          `Una burbuja de aire tiene un volumen de ${V1} cm³ a ${h} m de profundidad en agua de densidad 1000 kg/m³. Determine su volumen justo antes de alcanzar la superficie.`+bubbleConditions,
          F.bubbleVolume(V1,1000,h),
          'cm³',
          `P₁ = 101325 + 1000 × 9,8 × ${h}; P₂ = 101325; V₂ = P₁V₁/P₂`,
          [
            V1,
            V1*atmosphere/(atmosphere+1000*g*h),
            V1*1000*g*h/atmosphere
          ]
        ),
        'boyleBubble',
        {V1,h1:h,h2:0,rhoFluid:1000,volumeUnit:'cm³',unknown:'V2'}
      );

    },

    // U02: Burbuja en agua de mar.

    ()=>{

      const V1 = rand(3,12);
      const h = rand(10,50);
      const rho = pick([1020,1025,1030]);

      return figure(
        numeric(
          `Una burbuja de aire ocupa ${V1} cm³ a ${h} m de profundidad en agua de mar de densidad ${rho} kg/m³. Determine su volumen justo antes de llegar a la superficie.`+bubbleConditions,
          F.bubbleVolume(V1,rho,h),
          'cm³',
          `P₁ = 101325 + ${rho} × 9,8 × ${h}; V₂ = P₁ × ${V1}/101325`,
          [
            V1,
            V1*atmosphere/(atmosphere+rho*g*h),
            V1*rho*g*h/atmosphere
          ]
        ),
        'boyleBubble',
        {V1,h1:h,h2:0,rhoFluid:rho,volumeUnit:'cm³',unknown:'V2'}
      );

    },

    // U03: Burbuja entre dos profundidades.

    ()=>{

      const rho = pick([1000,1030]);

      const h2 = rand(2,10);
      const h1 = h2+rand(5,25);

      const V1 = rand(3,15);

      const P1 = atmosphere+rho*g*h1;
      const P2 = atmosphere+rho*g*h2;

      return figure(
        numeric(
          `Una burbuja de aire ocupa ${V1} cm³ a ${h1} m de profundidad en un líquido de densidad ${rho} kg/m³. Asciende hasta una profundidad de ${h2} m. Determine su nuevo volumen.`+bubbleConditions,
          P1*V1/P2,
          'cm³',
          `P₁ = 101325 + ${rho} × 9,8 × ${h1}; P₂ = 101325 + ${rho} × 9,8 × ${h2}; V₂ = P₁V₁/P₂`,
          [
            P2*V1/P1,
            V1,
            V1*h1/h2
          ]
        ),
        'boyleBubble',
        {V1,h1,h2,rhoFluid:rho,volumeUnit:'cm³',unknown:'V2'}
      );

    },

    // U04: Profundidad inicial.

    ()=>{

      const rho = pick([1000,1030]);

      const V1 = rand(3,10);
      const ratio = pick([1.5,2,2.5,3]);
      const V2 = V1*ratio;

      const h =
        atmosphere*(ratio-1)/(rho*g);

      return figure(
        numeric(
          `Una burbuja tiene un volumen de ${V1} cm³ a cierta profundidad en un líquido de densidad ${rho} kg/m³. Justo antes de alcanzar la superficie, su volumen es ${d(V2)} cm³. Determine la profundidad inicial.`+bubbleConditions,
          h,
          'm',
          `P₁ = Patm × V₂/V₁; h = (P₁ − Patm)/(ρg) = 101325 × (${d(V2)}/${V1} − 1)/(${rho} × 9,8)`,
          [
            atmosphere*ratio/(rho*g),
            atmosphere/(rho*g*ratio),
            atmosphere*(ratio-1)/rho
          ]
        ),
        'boyleBubble',
        {V1,V2,h2:0,rhoFluid:rho,volumeUnit:'cm³',unknown:'h1'}
      );

    },

    // U05: Comportamiento conceptual.

    ()=>figure(

      B.item(
        'Una burbuja de aire asciende desde el fondo de un líquido hasta acercarse a la superficie. Si su temperatura y cantidad de gas permanecen constantes y se desprecia la tensión superficial, ¿qué sucede con su presión y volumen?',
        'La presión disminuye y el volumen aumenta.',
        'La presión absoluta del líquido disminuye al reducirse la profundidad. Según la ley de Boyle, el volumen aumenta.',
        [
          'La presión aumenta y el volumen disminuye.',
          'La presión y el volumen aumentan.',
          'La presión y el volumen permanecen constantes.'
        ]
      ),

      'boyleBubble',

      {conceptual:true,unknown:'behavior'}

    )

  ];

  const groups = [

    ['Ley de Boyle',boyle],

    ['Ley de Boyle aplicada a burbujas',bubbles]

  ];

  for(const [topic,models] of groups){

    B.register(topic,()=>pick(models)());

  }

  window.STEMBoyleModels = Object.freeze(

    Object.fromEntries(
      groups.map(([topic,models])=>[
        topic,Object.freeze([...models])
      ])
    )

  );

})();
