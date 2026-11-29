'use strict';

(() => {

  const B = window.STEMPhysicsBank;
  const H = window.STEMHydrostaticsBank;

  const {rand,pick} = B;
  const {numeric,convert,g,atmosphere} = H;
  const F = H.formulas;

  const d = n => B.fmt(n);

  const atmText =
    ' Considere Patm = 101325 Pa.';

  const constants =
    H.gravity+atmText;

  function figure(z,type,data){

    return {
      ...z,
      hydrostaticsData:{type,data}
    };

  }

  // ==========================================
  // PRESION ATMOSFERICA
  // ==========================================

  const atmospheric = [

    // A01: Atmosferas a pascales.

    ()=>{

      const P = rand(50,250)/100;

      return numeric(
        `Una presión tiene un valor de ${d(P)} atm. Exprésela en pascales. Considere 1 atm = 101325 Pa.`,
        P*atmosphere,
        'Pa',
        `P = ${d(P)} × 101325`,
        [P/atmosphere,P*1000,P*101.325]
      );

    },

    // A02: Pascales a atmosferas.

    ()=>{

      const atm = rand(5,40)/10;
      const P = atm*atmosphere;

      return numeric(
        `Una presión tiene un valor de ${d(P)} Pa. Exprésela en atmósferas. Considere 1 atm = 101325 Pa.`,
        atm,
        'atm',
        `P = ${d(P)}/101325`,
        [P/1000,P*atmosphere,P/100000]
      );

    },

    // A03: Atmosferas a kilopascales.

    ()=>{

      const atm = rand(50,250)/100;

      return numeric(
        `Una presión de ${d(atm)} atm debe expresarse en kilopascales. Considere 1 atm = 101325 Pa.`,
        convert(atm,'pressure','atm','kPa'),
        'kPa',
        `P = ${d(atm)} × 101325/1000`,
        [atm*101325,atm/101.325,atm*1000]
      );

    },

    // A04: Kilopascales a atmosferas.

    ()=>{

      const P = rand(50,300);

      return numeric(
        `Una presión tiene un valor de ${P} kPa. Exprésela en atmósferas. Considere 1 atm = 101325 Pa.`,
        convert(P,'pressure','kPa','atm'),
        'atm',
        `P = ${P} × 1000/101325`,
        [P/101325,P*101.325,P/1000]
      );

    },

    // A05: Presion y altitud.

    ()=>B.item(
      'En condiciones atmosféricas habituales, ¿qué ocurre con la presión atmosférica cuando aumenta la altitud?',
      'Disminuye.',
      'Al aumentar la altitud disminuye, en general, el peso de la columna de aire situada por encima del punto.',
      [
        'Aumenta.',
        'Permanece siempre constante.',
        'Se vuelve negativa.'
      ]
    ),

    // A06: Origen de la presion atmosferica.

    ()=>B.item(
      '¿Cuál es la causa principal de la variación de la presión atmosférica con la altura?',
      'El peso del aire bajo la acción de la gravedad.',
      'El gradiente vertical de presión atmosférica está relacionado con el peso del aire.',
      [
        'La ausencia de masa en el aire.',
        'La rotación de los recipientes.',
        'La presión ejercida únicamente por los océanos.'
      ]
    )

  ];

  // ==========================================
  // PRESION ABSOLUTA Y MANOMETRICA
  // ==========================================

  const absolute = [

    // B01: Presion absoluta en agua.

    ()=>{

      const h = rand(1,20);

      return figure(
        numeric(
          `Un buzo se encuentra a ${h} m de profundidad en agua de densidad 1000 kg/m³. Determine la presión absoluta a esa profundidad.`+constants,
          F.absolutePressure(1000,h),
          'Pa',
          `Pabs = Patm + ρgh = 101325 + 1000 × 9,8 × ${h}`,
          [
            1000*g*h,
            atmosphere-1000*g*h,
            atmosphere+1000*h
          ]
        ),
        'diver',
        {rho:1000,h,Patm:atmosphere}
      );

    },

    // B02: Presion absoluta en otro liquido.

    ()=>{

      const rho = pick([790,850,920,950,1260]);
      const h = rand(10,100)/10;

      return figure(
        numeric(
          `Un tanque abierto contiene un líquido de densidad ${rho} kg/m³ hasta una profundidad de ${d(h)} m. Determine la presión absoluta en el fondo.`+constants,
          F.absolutePressure(rho,h),
          'Pa',
          `Pabs = 101325 + ${rho} × 9,8 × ${d(h)}`,
          [rho*g*h,atmosphere+rho*h,atmosphere-rho*g*h]
        ),
        'hydrostaticTank',
        {rho,h,Patm:atmosphere}
      );

    },

    // B03: Profundidad desde presion absoluta.

    ()=>{

      const rho = pick([920,1000,1030]);
      const h = rand(10,100)/10;

      const P = F.absolutePressure(rho,h);

      return numeric(
        `En un líquido abierto a la atmósfera, de densidad ${rho} kg/m³, se mide una presión absoluta de ${d(P)} Pa. Determine la profundidad.`+constants,
        h,
        'm',
        `h = (Pabs − Patm)/(ρg) = (${d(P)} − 101325)/(${rho} × 9,8)`,
        [P/(rho*g),(P-atmosphere)/rho,P/rho]
      );

    },

    // B04: Presion manometrica positiva.

    ()=>{

      const gauge = rand(10,100)*1000;
      const P = atmosphere+gauge;

      return numeric(
        `La presión absoluta de un gas es ${P} Pa. Determine su presión manométrica respecto a la atmósfera.`+atmText,
        gauge,
        'Pa',
        `Pman = Pabs − Patm = ${P} − 101325`,
        [P,P+atmosphere,atmosphere]
      );

    },

    // B05: Presion absoluta desde manometrica.

    ()=>{

      const gauge = rand(10,100)*1000;

      return numeric(
        `Un manómetro indica una presión de ${gauge} Pa por encima de la presión atmosférica. Determine la presión absoluta del gas.`+atmText,
        atmosphere+gauge,
        'Pa',
        `Pabs = Patm + Pman = 101325 + ${gauge}`,
        [gauge,atmosphere,atmosphere-gauge]
      );

    },

    // B06: Presion manometrica negativa.

    ()=>{

      const P = rand(40,95)*1000;

      return numeric(
        `Un recipiente cerrado contiene un gas cuya presión absoluta es ${P} Pa. Determine su presión manométrica respecto a la atmósfera, incluyendo el signo.`+atmText,
        P-atmosphere,
        'Pa',
        `Pman = Pabs − Patm = ${P} − 101325`,
        [atmosphere-P,P+atmosphere,P],
        {signed:true}
      );

    },

    // B07: Presion en la superficie libre.

    ()=>B.item(
      'En la superficie libre de un líquido abierto a la atmósfera, ¿cuál es el valor de la presión absoluta?',
      'Es igual a la presión atmosférica.',
      'En la superficie libre h = 0; por tanto, Pabs = Patm.',
      [
        'Siempre es igual a cero.',
        'Es el doble de la presión atmosférica.',
        'Es independiente de la presión atmosférica.'
      ]
    ),

    // B08: Densidad desde presion absoluta.

    ()=>{

      const rho = rand(7,15)*100;
      const h = rand(2,10);

      const P = F.absolutePressure(rho,h);

      return figure(
        numeric(
          `En un recipiente abierto, la presión absoluta a ${h} m de profundidad es ${d(P)} Pa. Determine la densidad del líquido.`+constants,
          rho,
          'kg/m³',
          `ρ = (Pabs − Patm)/(gh) = (${d(P)} − 101325)/(9,8 × ${h})`,
          [P/(g*h),(P-atmosphere)/h,P/h]
        ),
        'hydrostaticTank',
        {h,P,Patm:atmosphere,unknown:'rho'}
      );

    }

  ];

  const groups = [

    ['Presion atmosferica',atmospheric],

    ['Presion absoluta y manometrica',absolute]

  ];

  for(const [topic,models] of groups){

    B.register(topic,()=>pick(models)());

  }

  window.STEMAtmosphericPressureModels =
    Object.freeze(
      Object.fromEntries(
        groups.map(([topic,models])=>[
          topic,Object.freeze([...models])
        ])
      )
    );

})();
