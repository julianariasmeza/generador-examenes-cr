'use strict';

(()=>{

  const P = window.STEMHydrostaticsParameters;
  const H = window.STEMHydrostaticsBank;

  const field = P.field;
  const register = P.register;

  const topic = 'Principio de Pascal';

  const F1 = field(
    'F1','Fuerza de entrada','N',200
  );

  const F2 = field(
    'F2','Fuerza de salida','N',4000
  );

  const A1 = field(
    'A1','Área del pistón de entrada','m²',0.02
  );

  const A2 = field(
    'A2','Área del pistón de salida','m²',0.4
  );

  const d1 = field(
    'd1','Desplazamiento de entrada','m',0.5
  );

  const d2 = field(
    'd2','Desplazamiento de salida','m',0.025
  );

  register('pascal-output-force',{

    topic,
    label:'Calcular fuerza de salida',
    unit:'N',
    fields:[F1,A1,A2],

    calculate:d=>d.F1*d.A2/d.A1

  });

  register('pascal-input-force',{

    topic,
    label:'Calcular fuerza de entrada',
    unit:'N',
    fields:[F2,A1,A2],

    calculate:d=>d.F2*d.A1/d.A2

  });

  register('pascal-output-area',{

    topic,
    label:'Calcular área de salida',
    unit:'m²',
    fields:[F1,F2,A1],

    calculate:d=>d.F2*d.A1/d.F1

  });

  register('pascal-input-area',{

    topic,
    label:'Calcular área de entrada',
    unit:'m²',
    fields:[F1,F2,A2],

    calculate:d=>d.F1*d.A2/d.F2

  });

  register('pascal-vehicle',{

    topic,
    label:'Elevador hidráulico de vehículos',
    unit:'N',

    fields:[
      field('m','Masa del vehículo','kg',1500),
      A1,A2
    ],

    calculate:d=>d.m*H.g*d.A1/d.A2

  });

  register('pascal-radii',{

    topic,
    label:'Fuerza mediante radios de pistones',
    unit:'N',

    fields:[
      F1,
      field('r1','Radio de entrada','cm',3),
      field('r2','Radio de salida','cm',15)
    ],

    calculate:d=>d.F1*(d.r2/d.r1)**2

  });

  register('pascal-output-displacement',{

    topic,
    label:'Desplazamiento del pistón de salida',
    unit:'m',
    fields:[A1,A2,d1],

    calculate:d=>d.A1*d.d1/d.A2

  });

  register('pascal-input-displacement',{

    topic,
    label:'Desplazamiento del pistón de entrada',
    unit:'m',
    fields:[A1,A2,d2],

    calculate:d=>d.A2*d.d2/d.A1

  });

  register('pascal-force-displacement',{

    topic,
    label:'Desplazamiento mediante fuerzas',
    unit:'m',
    fields:[F1,F2,d1],

    calculate:d=>d.F1*d.d1/d.F2

  });

  register('pascal-mechanical-advantage',{

    topic,
    label:'Ventaja mecánica hidráulica',
    unit:'',
    fields:[A1,A2],

    calculate:d=>d.A2/d.A1

  });

})();
