'use strict';

(() => {

  const B = window.STEMPhysicsBank;
  const H = window.STEMHydrostaticsBank;

  const {rand,pick} = B;
  const {numeric,g,water} = H;
  const F = H.formulas;

  const d = n => B.fmt(n);

  const liquids = [

    {name:'agua',rho:1000},
    {name:'agua de mar',rho:1030},
    {name:'aceite',rho:920},
    {name:'alcohol',rho:790},
    {name:'glicerina',rho:1260}

  ];

  function figure(z,type,data){

    return {
      ...z,
      hydrostaticsData:{type,data}
    };

  }

  const models = [

    // H01: Presion en una piscina.

    ()=>{

      const h = rand(10,50)/10;

      return figure(
        numeric(
          `Una piscina contiene agua de densidad 1000 kg/m³ hasta una profundidad de ${d(h)} m. Determine la presión hidrostática en el fondo.`+H.gravity,
          F.hydrostatic(water,h),
          'Pa',
          `Ph = ρgh = 1000 × 9,8 × ${d(h)}`,
          [water*h,water*g/h,water*g*h+H.atmosphere]
        ),
        'hydrostaticTank',
        {rho:water,h,liquid:'agua'}
      );

    },

    // H02: Presion sobre un buzo.

    ()=>{

      const h = rand(2,30);

      return figure(
        numeric(
          `Un buzo se encuentra a ${h} m de profundidad en agua de densidad 1000 kg/m³. Determine la presión hidrostática a esa profundidad.`+H.gravity,
          F.hydrostatic(water,h),
          'Pa',
          `Ph = ρgh = 1000 × 9,8 × ${h}`,
          [water*h,water*g/h,water*g*h+H.atmosphere]
        ),
        'diver',
        {rho:water,h}
      );

    },

    // H03: Diferentes liquidos.

    ()=>{

      const liquid = pick(liquids);
      const h = rand(10,80)/10;

      return figure(
        numeric(
          `Un tanque contiene ${liquid.name} de densidad ${liquid.rho} kg/m³. La altura del líquido es ${d(h)} m. Determine la presión hidrostática en el fondo.`+H.gravity,
          F.hydrostatic(liquid.rho,h),
          'Pa',
          `Ph = ${liquid.rho} × 9,8 × ${d(h)}`,
          [
            liquid.rho*h,
            liquid.rho*g/h,
            liquid.rho*g*h+H.atmosphere
          ]
        ),
        'hydrostaticTank',
        {rho:liquid.rho,h,liquid:liquid.name}
      );

    },

    // H04: Calculo de profundidad.

    ()=>{

      const liquid = pick(liquids);
      const h = rand(10,100)/10;

      const P = F.hydrostatic(liquid.rho,h);

      return figure(
        numeric(
          `En un líquido de densidad ${liquid.rho} kg/m³ se mide una presión hidrostática de ${d(P)} Pa. Determine la profundidad del punto.`+H.gravity,
          h,
          'm',
          `h = Ph/(ρg) = ${d(P)}/(${liquid.rho} × 9,8)`,
          [P/liquid.rho,P*g/liquid.rho,P/(water*g)]
        ),
        'hydrostaticTank',
        {rho:liquid.rho,P,unknown:'h'}
      );

    },

    // H05: Densidad de un liquido.

    ()=>{

      const rho = rand(7,15)*100;
      const h = rand(10,80)/10;
      const P = F.hydrostatic(rho,h);

      return numeric(
        `Un líquido produce una presión hidrostática de ${d(P)} Pa a una profundidad de ${d(h)} m. Determine la densidad del líquido.`+H.gravity,
        rho,
        'kg/m³',
        `ρ = Ph/(gh) = ${d(P)}/(9,8 × ${d(h)})`,
        [P/h,P*g/h,P/(g+h)]
      );

    },

    // H06: Presion en agua de mar.

    ()=>{

      const rho = pick([1020,1025,1030]);
      const h = rand(20,200);

      return figure(
        numeric(
          `Un submarino se encuentra a ${h} m de profundidad en agua de mar de densidad ${rho} kg/m³. Determine la presión hidrostática en ese punto.`+H.gravity,
          F.hydrostatic(rho,h),
          'Pa',
          `Ph = ${rho} × 9,8 × ${h}`,
          [rho*h,water*g*h,rho*g*h+H.atmosphere]
        ),
        'submarine',
        {rho,h}
      );

    },

    // H07: Diferencia de presiones.

    ()=>{

      const liquid = pick(liquids);
      const hA = rand(1,5);
      const hB = hA+rand(2,10);

      const PA = F.hydrostatic(liquid.rho,hA);
      const PB = F.hydrostatic(liquid.rho,hB);

      return figure(
        numeric(
          `En un recipiente con ${liquid.name} de densidad ${liquid.rho} kg/m³, el punto A está a ${hA} m de profundidad y el punto B a ${hB} m. Determine la diferencia de presión PB − PA.`+H.gravity,
          PB-PA,
          'Pa',
          `ΔP = ρg(hB − hA) = ${liquid.rho} × 9,8 × (${hB} − ${hA})`,
          [PA,PB,PA+PB]
        ),
        'hydrostaticPoints',
        {rho:liquid.rho,hA,hB,liquid:liquid.name}
      );

    },

    // H08: Comparacion de liquidos.

    ()=>{

      const rhoA = rand(7,10)*100;
      const rhoB = rhoA+rand(2,6)*100;
      const h = rand(2,10);

      return figure(
        numeric(
          `Dos recipientes contienen líquidos de densidades ${rhoA} kg/m³ y ${rhoB} kg/m³. Ambos tienen una profundidad de ${h} m. Determine la diferencia positiva entre las presiones hidrostáticas en sus fondos.`+H.gravity,
          (rhoB-rhoA)*g*h,
          'Pa',
          `ΔP = (ρB − ρA)gh = (${rhoB} − ${rhoA}) × 9,8 × ${h}`,
          [rhoA*g*h,rhoB*g*h,(rhoA+rhoB)*g*h]
        ),
        'compareFluidPressure',
        {rhoA,rhoB,h}
      );

    },

    // H09: Igual profundidad.

    ()=>figure(

      B.item(
        'Tres recipientes abiertos de formas diferentes contienen agua en reposo. Los puntos A, B y C se encuentran a igual profundidad respecto a sus respectivas superficies libres. ¿Cómo son sus presiones hidrostáticas?',
        'Las tres presiones son iguales.',
        'La presión hidrostática depende de la densidad, la gravedad y la profundidad, no de la forma del recipiente.',
        [
          'La presión es mayor en el recipiente más ancho.',
          'La presión es mayor en el recipiente más estrecho.',
          'La presión depende únicamente del volumen total de agua.'
        ]
      ),

      'communicatingPressure',
      {equalDepth:true}

    ),

    // H10: Relacion con la profundidad.

    ()=>{

      const n = rand(2,6);

      return B.item(
        `En un mismo líquido homogéneo en reposo, el punto B se encuentra a una profundidad ${n} veces mayor que la del punto A. ¿Cómo se relacionan sus presiones hidrostáticas?`,
        `La presión en B es ${n} veces la presión en A.`,
        'Como Ph = ρgh, la presión hidrostática es directamente proporcional a la profundidad.',
        [
          'Las presiones son iguales.',
          `La presión en B es 1/${n} de la presión en A.`,
          `La presión en B es ${n*n} veces la presión en A.`
        ]
      );

    }

  ];

  const topic = 'Presion hidrostatica';

  B.register(topic,()=>pick(models)());

  window.STEMHydrostaticPressureModels =
    Object.freeze({
      [topic]:Object.freeze([...models])
    });

})();
