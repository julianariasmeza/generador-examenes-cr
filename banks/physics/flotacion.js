'use strict';

(() => {

  const B = window.STEMPhysicsBank;
  const H = window.STEMHydrostaticsBank;

  const {rand,pick} = B;
  const {numeric,g} = H;

  const F = H.formulas;

  const d = n => B.fmt(n);

  function figure(z,type,data){

    return {
      ...z,
      hydrostaticsData:{type,data}
    };

  }

  // ==========================================
  // FLOTACION: 8 MODELOS
  // ==========================================

  const floating = [

    // F01: Condicion de flotacion.

    ()=>B.item(
      'Un cuerpo flota libremente en equilibrio sobre un líquido. ¿Cómo se relacionan las magnitudes del empuje y del peso?',
      'El empuje es igual al peso.',
      'En equilibrio vertical, E − W = 0.',
      [
        'El empuje es mayor que el peso.',
        'El empuje es menor que el peso.',
        'El empuje siempre es cero.'
      ]
    ),

    // F02: Empuje sobre un cuerpo flotante.

    ()=>{

      const m = rand(2,50);
      const rhoFluid = 1000;

      return figure(
        numeric(
          `Un cuerpo de ${m} kg flota libremente en equilibrio sobre agua. Determine el empuje que experimenta.`+H.gravity,
          m*g,
          'N',
          `E = W = mg = ${m} × 9,8`,
          [m,m/g,2*m*g]
        ),
        'floatingBody',
        {m,rhoFluid,unknown:'E'}
      );

    },

    // F03: Volumen sumergido.

    ()=>{

      const m = rand(2,50);
      const rhoFluid = pick([850,1000,1030]);

      return figure(
        numeric(
          `Un objeto de ${m} kg flota libremente en un líquido de densidad ${rhoFluid} kg/m³. Determine el volumen sumergido.`,
          m/rhoFluid,
          'm³',
          `E = W; ρgVs = mg; Vs = ${m}/${rhoFluid}`,
          [m*rhoFluid,m/(rhoFluid*g),m*g/rhoFluid]
        ),
        'floatingBody',
        {m,rhoFluid,unknown:'Vs'}
      );

    },

    // F04: Porcentaje sumergido.

    ()=>{

      const rhoFluid = pick([800,1000,1200]);
      const fraction = rand(2,9)/10;
      const rhoBody = rhoFluid*fraction;

      return figure(
        numeric(
          `Un cuerpo homogéneo de densidad ${d(rhoBody)} kg/m³ flota libremente en un líquido de densidad ${rhoFluid} kg/m³. Determine el porcentaje de su volumen que permanece sumergido.`,
          100*fraction,
          '%',
          `100 Vs/V = 100 ρc/ρl = 100 × ${d(rhoBody)}/${rhoFluid}`,
          [100*(1-fraction),fraction,100/fraction]
        ),
        'floatingBody',
        {rhoBody,rhoFluid,unknown:'percent'}
      );

    },

    // F05: Porcentaje emergido.

    ()=>{

      const rhoFluid = 1000;
      const rhoBody = rand(2,9)*100;

      const fraction = rhoBody/rhoFluid;

      return figure(
        numeric(
          `Un cuerpo homogéneo de densidad ${rhoBody} kg/m³ flota sobre agua de densidad 1000 kg/m³. Determine el porcentaje de su volumen que permanece fuera del agua.`,
          100*(1-fraction),
          '%',
          `Porcentaje emergido = 100(1 − ρc/ρl) = 100(1 − ${rhoBody}/1000)`,
          [100*fraction,fraction,100]
        ),
        'floatingBody',
        {rhoBody,rhoFluid,unknown:'emergedPercent'}
      );

    },

    // F06: Densidad de un cuerpo flotante.

    ()=>{

      const rhoFluid = pick([850,1000,1200]);
      const percent = rand(2,9)*10;

      return numeric(
        `Un cuerpo homogéneo flota libremente en un líquido de densidad ${rhoFluid} kg/m³, con el ${percent} % de su volumen sumergido. Determine la densidad del cuerpo.`,
        rhoFluid*percent/100,
        'kg/m³',
        `ρc = ρl(Vs/V) = ${rhoFluid} × ${percent}/100`,
        [
          rhoFluid*100/percent,
          rhoFluid*(100-percent)/100,
          rhoFluid*percent
        ]
      );

    },

    // F07: Volumen total y sumergido.

    ()=>{

      const V = rand(10,80)/1000;
      const rhoBody = rand(2,8)*100;
      const rhoFluid = 1000;

      const Vs = V*rhoBody/rhoFluid;

      return figure(
        numeric(
          `Un cuerpo homogéneo de volumen ${d(V)} m³ y densidad ${rhoBody} kg/m³ flota libremente sobre agua de densidad 1000 kg/m³. Determine su volumen sumergido.`,
          Vs,
          'm³',
          `Vs = Vρc/ρl = ${d(V)} × ${rhoBody}/1000`,
          [V,V-Vs,V*rhoFluid/rhoBody]
        ),
        'floatingBody',
        {V,rhoBody,rhoFluid,unknown:'Vs'}
      );

    },

    // F08: Comparacion de densidades.

    ()=>{

      const rhoFluid = 1000;
      const rhoBody = rand(11,25)*100;

      return B.item(
        `Un cuerpo homogéneo de densidad ${rhoBody} kg/m³ se libera desde el reposo estando completamente sumergido en agua de densidad ${rhoFluid} kg/m³. ¿Hacia dónde se mueve inicialmente?`,
        'Hacia abajo.',
        'La densidad del cuerpo supera la del agua. El peso es mayor que el empuje.',
        [
          'Hacia arriba.',
          'Permanece en equilibrio.',
          'Se mueve necesariamente en dirección horizontal.'
        ]
      );

    }

  ];

  // ==========================================
  // PESO APARENTE: 6 MODELOS
  // ==========================================

  const apparent = [

    // W01: Peso aparente directo.

    ()=>{

      const V = rand(2,20)/1000;
      const rhoFluid = 1000;
      const rhoBody = rand(15,30)*100;

      const m = rhoBody*V;

      return figure(
        numeric(
          `Un cuerpo de ${d(m)} kg y volumen ${d(V)} m³ está completamente sumergido en agua de densidad 1000 kg/m³. Un dinamómetro situado arriba lo sostiene en equilibrio. Determine la lectura del dinamómetro.`+H.gravity,
          F.apparentWeight(m,rhoFluid,V),
          'N',
          `Wap = mg − ρgV = ${d(m)} × 9,8 − 1000 × 9,8 × ${d(V)}`,
          [m*g,rhoFluid*g*V,m*g+rhoFluid*g*V]
        ),
        'apparentWeight',
        {m,V,rhoFluid,unknown:'Wap'}
      );

    },

    // W02: Peso real y aparente.

    ()=>{

      const E = rand(10,50)*2;
      const Wap = rand(10,80)*2;
      const W = E+Wap;

      return figure(
        numeric(
          `Un cuerpo pesa ${W} N en el aire. Al sostenerlo completamente sumergido en un líquido mediante un dinamómetro situado arriba, la lectura es ${Wap} N. Desprecie el empuje del aire. Determine el empuje del líquido.`,
          E,
          'N',
          `E = W − Wap = ${W} − ${Wap}`,
          [W,Wap,W+Wap]
        ),
        'apparentWeight',
        {W,Wap,unknown:'E'}
      );

    },

    // W03: Peso real.

    ()=>{

      const E = rand(10,50);
      const Wap = rand(20,100);

      return numeric(
        `Un cuerpo sostenido en equilibrio por un dinamómetro situado arriba experimenta un empuje de ${E} N. El dinamómetro registra ${Wap} N. Determine el peso real del cuerpo.`,
        E+Wap,
        'N',
        `W = Wap + E = ${Wap} + ${E}`,
        [Math.abs(Wap-E),Wap,E]
      );

    },

    // W04: Volumen desde peso aparente.

    ()=>{

      const rhoFluid = pick([850,1000,1030]);
      const V = rand(5,40)/1000;

      const E = rhoFluid*g*V;
      const W = E+rand(20,100);

      const Wap = W-E;

      return figure(
        numeric(
          `Un cuerpo pesa ${d(W)} N en el aire. Completamente sumergido en un líquido de densidad ${rhoFluid} kg/m³ y sostenido en equilibrio por un dinamómetro situado arriba, su peso aparente es ${d(Wap)} N. Desprecie el empuje del aire. Determine el volumen del cuerpo.`+H.gravity,
          V,
          'm³',
          `V = (W − Wap)/(ρg) = (${d(W)} − ${d(Wap)})/(${rhoFluid} × 9,8)`,
          [W/(rhoFluid*g),Wap/(rhoFluid*g),E/rhoFluid]
        ),
        'apparentWeight',
        {W,Wap,rhoFluid,unknown:'V'}
      );

    },

    // W05: Densidad del liquido.

    ()=>{

      const V = rand(5,30)/1000;
      const rhoFluid = rand(7,13)*100;

      const E = rhoFluid*g*V;
      const Wap = rand(20,100);
      const W = Wap+E;

      return numeric(
        `Un cuerpo de volumen ${d(V)} m³ pesa ${d(W)} N en el aire. Al sostenerlo completamente sumergido en equilibrio mediante un dinamómetro situado arriba, su peso aparente es ${Wap} N. Desprecie el empuje del aire. Determine la densidad del líquido.`+H.gravity,
        rhoFluid,
        'kg/m³',
        `ρ = (W − Wap)/(gV) = (${d(W)} − ${Wap})/(9,8 × ${d(V)})`,
        [W/(g*V),Wap/(g*V),E/V]
      );

    },

    // W06: Comparacion de peso aparente.

    ()=>B.item(
      'Un mismo cuerpo se sostiene completamente sumergido mediante un dinamómetro situado arriba, primero en agua y luego en un líquido más denso. En ambos casos permanece en equilibrio con tensión positiva. ¿En cuál líquido es menor su peso aparente?',
      'En el líquido de mayor densidad.',
      'Al aumentar la densidad del líquido aumenta el empuje y disminuye la lectura del dinamómetro.',
      [
        'En el líquido de menor densidad.',
        'El peso aparente es necesariamente igual.',
        'El peso aparente depende únicamente del volumen del recipiente.'
      ]
    )

  ];

  // ==========================================
  // FUERZA RESULTANTE: 6 MODELOS
  // ==========================================

  const resultant = [

    // R01: Resultante hacia arriba.

    ()=>{

      const V = rand(5,30)/1000;
      const rhoBody = rand(3,8)*100;
      const m = rhoBody*V;

      return figure(
        numeric(
          `Un cuerpo de ${d(m)} kg y volumen ${d(V)} m³ se libera desde el reposo estando completamente sumergido en agua de densidad 1000 kg/m³. Determine la fuerza resultante vertical inicial, tomando hacia arriba como positivo.`+H.gravity,
          F.netVerticalForce(m,1000,V),
          'N',
          `FR = E − W = g(ρV − m) = 9,8(1000 × ${d(V)} − ${d(m)})`,
          [m*g,1000*g*V,-F.netVerticalForce(m,1000,V)],
          {signed:true}
        ),
        'buoyancyForces',
        {m,V,rhoFluid:1000}
      );

    },

    // R02: Resultante hacia abajo.

    ()=>{

      const V = rand(5,30)/1000;
      const rhoBody = rand(12,25)*100;
      const m = rhoBody*V;

      return figure(
        numeric(
          `Un cuerpo de ${d(m)} kg y volumen ${d(V)} m³ se libera desde el reposo estando completamente sumergido en agua de densidad 1000 kg/m³. Determine la fuerza resultante vertical inicial, tomando hacia arriba como positivo.`+H.gravity,
          F.netVerticalForce(m,1000,V),
          'N',
          `FR = E − W = g(ρV − m) = 9,8(1000 × ${d(V)} − ${d(m)})`,
          [m*g,1000*g*V,-F.netVerticalForce(m,1000,V)],
          {signed:true}
        ),
        'buoyancyForces',
        {m,V,rhoFluid:1000}
      );

    },

    // R03: Equilibrio neutro.

    ()=>{

      const rho = pick([850,1000,1030]);
      const V = rand(5,30)/1000;

      const m = rho*V;

      return figure(
        numeric(
          `Un cuerpo de masa ${d(m)} kg y volumen ${d(V)} m³ permanece completamente sumergido en un líquido de densidad ${rho} kg/m³. Si no actúan fuerzas adicionales, determine la fuerza resultante vertical.`+H.gravity,
          0,
          'N',
          `FR = E − W = g(ρV − m) = 9,8(${rho} × ${d(V)} − ${d(m)}) = 0`,
          [m*g,-m*g,2*m*g],
          {signed:true}
        ),
        'buoyancyForces',
        {m,V,rhoFluid:rho}
      );

    },

    // R04: Direccion de la resultante.

    ()=>{

      const E = rand(20,100);
      const W = E+rand(10,50);

      return B.item(
        `Sobre un cuerpo sumergido actúan únicamente un empuje de ${E} N y un peso de ${W} N. ¿Cuál es la dirección de la fuerza resultante?`,
        'Vertical hacia abajo.',
        `FR = E − W = ${E} − ${W} = ${E-W} N.`,
        [
          'Vertical hacia arriba.',
          'Horizontal hacia la derecha.',
          'La fuerza resultante es nula.'
        ]
      );

    },

    // R05: Aceleracion inicial ascendente.

    ()=>{

      const rhoFluid = 1000;
      const rhoBody = rand(4,8)*100;
      const V = rand(5,20)/1000;

      const m = rhoBody*V;
      const E = rhoFluid*g*V;

      return figure(
        numeric(
          `Un cuerpo de ${d(m)} kg y volumen ${d(V)} m³ se libera desde el reposo completamente sumergido en agua de densidad 1000 kg/m³. Desprecie la resistencia del líquido y su masa añadida. Determine la aceleración vertical inicial, tomando hacia arriba como positivo.`+H.gravity,
          F.netVerticalForce(m,rhoFluid,V)/m,
          'm/s²',
          `a = g(ρV − m)/m = 9,8(1000 × ${d(V)} − ${d(m)})/${d(m)}`,
          [E/m,g,-F.netVerticalForce(m,rhoFluid,V)/m],
          {signed:true}
        ),
        'buoyancyForces',
        {m,V,rhoFluid,unknown:'a'}
      );

    },

    // R06: Aceleracion inicial descendente.

    ()=>{

      const rhoFluid = 1000;
      const rhoBody = rand(12,25)*100;
      const V = rand(5,20)/1000;

      const m = rhoBody*V;
      const E = rhoFluid*g*V;

      return figure(
        numeric(
          `Un cuerpo de ${d(m)} kg y volumen ${d(V)} m³ se libera desde el reposo completamente sumergido en agua de densidad 1000 kg/m³. Desprecie la resistencia del líquido y su masa añadida. Determine la aceleración vertical inicial, tomando hacia arriba como positivo.`+H.gravity,
          F.netVerticalForce(m,rhoFluid,V)/m,
          'm/s²',
          `a = g(ρV − m)/m = 9,8(1000 × ${d(V)} − ${d(m)})/${d(m)}`,
          [E/m,g,-F.netVerticalForce(m,rhoFluid,V)/m],
          {signed:true}
        ),
        'buoyancyForces',
        {m,V,rhoFluid,unknown:'a'}
      );

    }

  ];

  const groups = [

    ['Flotacion de cuerpos',floating],

    ['Peso aparente',apparent],

    ['Fuerza resultante en fluidos',resultant]

  ];

  for(const [topic,models] of groups){

    B.register(topic,()=>pick(models)());

  }

  window.STEMFloatingModels = Object.freeze(

    Object.fromEntries(
      groups.map(([topic,models])=>[
        topic,Object.freeze([...models])
      ])
    )

  );

})();
