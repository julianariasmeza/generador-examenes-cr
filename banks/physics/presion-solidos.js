'use strict';

(() => {

  const B = window.STEMPhysicsBank;
  const H = window.STEMHydrostaticsBank;

  const {rand,pick} = B;
  const {f,numeric,convert,g} = H;
  const F = H.formulas;

  // Formato exacto para los datos del enunciado.
  const d = n => B.fmt(n);

  function figure(z,type,data) {

    return {
      ...z,
      hydrostaticsData:{type,data}
    };

  }

  // ==========================================
  // PRESION, FUERZA Y AREA
  // ==========================================

  const calculations = [

    // P01: Presion directa.

    ()=>{

      const force = rand(10,150)*20;
      const A = rand(5,80)/100;

      return figure(
        numeric(
          `Una fuerza perpendicular de ${force} N actúa sobre una superficie de ${d(A)} m². Determine la presión ejercida.`,
          F.pressure(force,A),
          'Pa',
          `P = F/A = ${force}/${d(A)}`,
          [force*A,A/force,force/A/1000]
        ),
        'normalPressure',
        {force,A}
      );

    },

    // P02: Fuerza perpendicular.

    ()=>{

      const P = rand(10,90)*1000;
      const A = rand(5,80)/100;

      return numeric(
        `Una presión de ${P} Pa actúa sobre una superficie de ${d(A)} m². Determine la magnitud de la fuerza perpendicular.`,
        F.force(P,A),
        'N',
        `F = PA = ${P} × ${d(A)}`,
        [P/A,A/P,P*A/1000]
      );

    },

    // P03: Area de contacto.

    ()=>{

      const force = rand(10,100)*100;
      const P = rand(10,80)*1000;

      return numeric(
        `Una fuerza perpendicular de ${force} N produce una presión de ${P} Pa. Determine el área de contacto.`,
        F.area(force,P),
        'm²',
        `A = F/P = ${force}/${P}`,
        [P/force,force*P,force/P*100]
      );

    },

    // P04: Presion producida por el peso.

    ()=>{

      const m = rand(10,100);
      const A = rand(10,80)/100;

      return figure(
        numeric(
          `Una caja de ${m} kg descansa sobre una superficie horizontal. Su área de contacto es ${d(A)} m². Determine la presión ejercida sobre el suelo.`+H.gravity,
          F.pressure(F.weight(m),A),
          'Pa',
          `W = mg = ${m} × 9,8; P = W/A = ${d(m*g)}/${d(A)}`,
          [m/A,m*g*A,m/A/g]
        ),
        'weightPressure',
        {m,A}
      );

    },

    // P05: Presion de una persona.

    ()=>{

      const m = rand(45,100);
      const Acm = rand(25,50)*10;
      const A = convert(Acm,'area','cm²','m²');

      return numeric(
        `Una persona de ${m} kg permanece de pie sobre una superficie horizontal. El área total de contacto de sus zapatos es ${Acm} cm². Determine la presión ejercida en pascales.`+H.gravity,
        F.pressure(F.weight(m),A),
        'Pa',
        `A = ${Acm} × 10⁻⁴ m²; W = ${m} × 9,8; P = W/A`,
        [m*g/Acm,m/A,m*g*A]
      );

    },

    // P06: Area minima.

    ()=>{

      const force = rand(20,150)*100;
      const P = rand(20,80)*1000;

      return numeric(
        `Una máquina ejerce una fuerza perpendicular de ${force} N. Si la presión no debe superar ${P} Pa, determine el área mínima de contacto.`,
        F.area(force,P),
        'm²',
        `P = F/A; A mínima = F/P = ${force}/${P}`,
        [P/force,force*P,force/P/10]
      );

    },

    // P07: Conversion de area.

    ()=>{

      const force = rand(10,100)*10;
      const Acm = rand(10,80)*10;
      const A = convert(Acm,'area','cm²','m²');

      return figure(
        numeric(
          `Una prensa ejerce una fuerza perpendicular de ${force} N sobre un área de ${Acm} cm². Determine la presión en pascales.`,
          F.pressure(force,A),
          'Pa',
          `A = ${Acm} × 10⁻⁴ m²; P = ${force}/${d(A)}`,
          [force/Acm,force*A,force/A/100]
        ),
        'normalPressure',
        {force,A,displayArea:Acm,areaUnit:'cm²'}
      );

    },

    // P08: Presion en kilopascales.

    ()=>{

      const force = rand(20,100)*100;
      const A = rand(5,50)/100;

      const P = F.pressure(force,A);

      return numeric(
        `Una fuerza perpendicular de ${force} N actúa sobre un área de ${d(A)} m². Determine la presión en kilopascales.`,
        P/1000,
        'kPa',
        `P = ${force}/${d(A)} Pa; P(kPa) = P(Pa)/1000`,
        [P,P/100,P/10000]
      );

    }

  ];

  // ==========================================
  // SUPERFICIES DE CONTACTO
  // ==========================================

  const surfaces = [

    // S01: Comparacion conceptual.

    ()=>{

      const z = B.item(
        'Un mismo bloque se coloca sobre tres superficies de contacto diferentes. El área de apoyo en A es mayor que en B y el área en B es mayor que en C. ¿En cuál posición ejerce mayor presión?',
        'En la posición C.',
        'El peso permanece constante. Como P = W/A, la presión es mayor cuando el área de contacto es menor.',
        [
          'En la posición A.',
          'En la posición B.',
          'En las tres posiciones ejerce igual presión.'
        ]
      );

      return figure(
        z,
        'pressureOrientations',
        {a:0.6,b:0.4,h:0.2}
      );

    },

    // S02: Cambio de area.

    ()=>{

      const n = rand(2,8);

      return B.item(
        `Una fuerza perpendicular permanece constante mientras el área de contacto se reduce a 1/${n} de su valor inicial. ¿Qué sucede con la presión?`,
        `Aumenta ${n} veces.`,
        'La presión es inversamente proporcional al área cuando la fuerza permanece constante.',
        [
          `Se reduce a 1/${n} de la inicial.`,
          'Permanece constante.',
          `Aumenta ${n*n} veces.`
        ]
      );

    },

    // S03: Presion maxima de un prisma.

    ()=>{

      const a = rand(6,10)/10;
      const b = rand(3,5)/10;
      const h = rand(1,2)/10;
      const m = rand(10,80);

      const Amin = b*h;

      return figure(
        numeric(
          `Un bloque rectangular de ${m} kg mide ${d(a)} m de largo, ${d(b)} m de ancho y ${d(h)} m de alto. Determine la máxima presión que puede ejercer al apoyarse sobre una de sus caras en un suelo horizontal.`+H.gravity,
          m*g/Amin,
          'Pa',
          `A mínima = ${d(b)} × ${d(h)} = ${d(Amin)} m²; P máxima = mg/A mínima`,
          [m*g/(a*b),m*g/(a*h),m/Amin]
        ),
        'pressureOrientations',
        {a,b,h,m}
      );

    },

    // S04: Presion minima de un prisma.

    ()=>{

      const a = rand(6,10)/10;
      const b = rand(3,5)/10;
      const h = rand(1,2)/10;
      const m = rand(10,80);

      const Amax = a*b;

      return figure(
        numeric(
          `Un bloque rectangular de ${m} kg tiene dimensiones de ${d(a)} m, ${d(b)} m y ${d(h)} m. Determine la mínima presión que puede ejercer sobre un suelo horizontal al apoyarse sobre una de sus caras.`+H.gravity,
          m*g/Amax,
          'Pa',
          `A máxima = ${d(a)} × ${d(b)} = ${d(Amax)} m²; P mínima = mg/A máxima`,
          [m*g/(b*h),m*g/(a*h),m/Amax]
        ),
        'pressureOrientations',
        {a,b,h,m}
      );

    },

    // S05: Diferencia de presiones.

    ()=>{

      const force = rand(10,100)*10;
      const A1 = rand(30,60)/100;
      const A2 = rand(5,20)/100;

      const P1 = force/A1;
      const P2 = force/A2;

      return figure(
        numeric(
          `Un bloque ejerce una fuerza perpendicular de ${force} N. Inicialmente su área de apoyo es ${d(A1)} m² y posteriormente es ${d(A2)} m². Determine cuánto aumenta la presión.`,
          P2-P1,
          'Pa',
          `ΔP = F/A₂ − F/A₁ = ${force}/${d(A2)} − ${force}/${d(A1)}`,
          [P1,P2,P1+P2]
        ),
        'compareContactAreas',
        {force,A1,A2}
      );

    },

    // S06: Razon entre presiones.

    ()=>{

      const n = rand(2,8);
      const A2 = rand(5,15)/100;
      const A1 = A2*n;

      return figure(
        numeric(
          `Un mismo cuerpo se apoya primero sobre un área de ${d(A1)} m² y luego sobre un área de ${d(A2)} m². Determine la razón P₂/P₁ entre las presiones ejercidas.`,
          n,
          '',
          `P₂/P₁ = A₁/A₂ = ${d(A1)}/${d(A2)}`,
          [1/n,1,n*n]
        ),
        'compareContactAreas',
        {A1,A2}
      );

    }

  ];

  // ==========================================
  // FUERZAS OBLICUAS
  // ==========================================

  const oblique = [

    // O01: Angulo respecto a la superficie.

    ()=>{

      const force = rand(10,100)*10;
      const angle = pick([30,45,60]);
      const A = rand(10,60)/100;

      const normal = F.perpendicularForce(force,angle);

      return figure(
        numeric(
          `Una fuerza de ${force} N actúa hacia una superficie formando un ángulo de ${angle}° con ella. Si el área de contacto es ${d(A)} m², determine la presión debida exclusivamente a esta fuerza.`,
          normal/A,
          'Pa',
          `F perpendicular = ${force} sen(${angle}°); P = F perpendicular/A`,
          [
            force/A,
            force*Math.cos(angle*Math.PI/180)/A,
            normal*A
          ]
        ),
        'obliquePressure',
        {force,angle,A,reference:'surface'}
      );

    },

    // O02: Angulo respecto a la normal.

    ()=>{

      const force = rand(10,100)*10;
      const angle = pick([30,45,60]);
      const A = rand(10,60)/100;

      const normal =
        force*Math.cos(angle*Math.PI/180);

      return figure(
        numeric(
          `Una fuerza de ${force} N dirigida hacia una superficie forma un ángulo de ${angle}° con la normal a dicha superficie. El área de contacto es ${d(A)} m². Determine la presión debida a esta fuerza.`,
          normal/A,
          'Pa',
          `F perpendicular = ${force} cos(${angle}°); P = F perpendicular/A`,
          [
            force/A,
            force*Math.sin(angle*Math.PI/180)/A,
            normal*A
          ]
        ),
        'obliquePressure',
        {force,angle,A,reference:'normal'}
      );

    },

    // O03: Calculo inverso de fuerza.

    ()=>{

      const P = rand(10,80)*1000;
      const A = rand(10,50)/100;
      const angle = pick([30,45,60]);

      const force =
        P*A/Math.sin(angle*Math.PI/180);

      return figure(
        numeric(
          `Una fuerza dirigida hacia una superficie forma un ángulo de ${angle}° con ella y produce una presión de ${P} Pa sobre un área de ${d(A)} m². Determine la magnitud de la fuerza aplicada.`,
          force,
          'N',
          `P = F sen(θ)/A; F = ${P} × ${d(A)}/sen(${angle}°)`,
          [P*A,P/A,P*A*Math.sin(angle*Math.PI/180)]
        ),
        'obliquePressure',
        {P,A,angle,reference:'surface'}
      );

    },

    // O04: Peso y fuerza adicional hacia abajo.

    ()=>{

      const m = rand(10,60);
      const force = rand(10,80)*10;
      const angle = pick([30,45,60]);
      const A = rand(10,60)/100;

      const vertical =
        F.perpendicularForce(force,angle);

      return figure(
        numeric(
          `Un bloque de ${m} kg permanece en reposo sobre una superficie horizontal. Se aplica una fuerza de ${force} N dirigida oblicuamente hacia abajo, formando ${angle}° con la horizontal. El área de apoyo es ${d(A)} m². Determine la presión total sobre el suelo.`+H.gravity,
          (m*g+vertical)/A,
          'Pa',
          `N = mg + F sen(θ); P = (${m} × 9,8 + ${force} sen(${angle}°))/${d(A)}`,
          [m*g/A,vertical/A,(m*g+force)/A]
        ),
        'obliqueWeightPressure',
        {m,force,angle,A,direction:'down'}
      );

    },

    // O05: Peso y fuerza oblicua hacia arriba.

    ()=>{

      const m = rand(20,80);
      const force = rand(5,15)*10;
      const angle = pick([30,45,60]);
      const A = rand(10,60)/100;

      const vertical =
        F.perpendicularForce(force,angle);

      return figure(
        numeric(
          `Un bloque de ${m} kg permanece en reposo sobre una superficie horizontal. Una fuerza de ${force} N tira del bloque hacia arriba formando ${angle}° con la horizontal. El área de apoyo es ${d(A)} m². Determine la presión total sobre el suelo.`+H.gravity,
          (m*g-vertical)/A,
          'Pa',
          `N = mg − F sen(θ); P = (${m} × 9,8 − ${force} sen(${angle}°))/${d(A)}`,
          [m*g/A,(m*g+vertical)/A,vertical/A]
        ),
        'obliqueWeightPressure',
        {m,force,angle,A,direction:'up'}
      );

    }

  ];

  const groups = [

    ['Presion en solidos',calculations],

    ['Presion y superficies de contacto',surfaces],

    ['Presion y fuerzas oblicuas',oblique]

  ];

  for(const [topic,models] of groups){

    B.register(topic,()=>pick(models)());

  }

  window.STEMSolidPressureModels = Object.freeze(
    Object.fromEntries(
      groups.map(([topic,models])=>[
        topic,Object.freeze([...models])
      ])
    )
  );

})();
