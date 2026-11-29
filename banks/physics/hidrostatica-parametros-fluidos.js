'use strict';

(()=>{

  const P = window.STEMHydrostaticsParameters;
  const H = window.STEMHydrostaticsBank;
  const F = H.formulas;

  const field = P.field;
  const register = P.register;

  const hydro = 'Presión hidrostática';
  const atmospheric = 'Presión atmosférica';
  const absolute = 'Presión absoluta y manométrica';

  const rho = field(
    'rho','Densidad del líquido','kg/m³',1000
  );

  const depth = field(
    'h','Profundidad','m',5,
    {nonnegative:true}
  );

  const positiveDepth = field(
    'h','Profundidad','m',5
  );

  const pressure = field(
    'P','Presión hidrostática','Pa',49000,
    {nonnegative:true}
  );

  const positivePressure = field(
    'P','Presión hidrostática','Pa',49000
  );

  const Patm = field(
    'Patm','Presión atmosférica','Pa',101325
  );

  const Pabs = field(
    'Pabs','Presión absoluta','Pa',150325
  );

  const Pg = field(
    'Pg','Presión manométrica','Pa',49000,
    {signed:true}
  );

  // ====================================
  // PRESION HIDROSTATICA
  // ====================================

  register('hydro-pressure',{

    topic:hydro,
    label:'Calcular presión hidrostática',
    unit:'Pa',
    fields:[rho,depth],

    calculate:d=>F.hydrostatic(d.rho,d.h)

  });

  register('hydro-depth',{

    topic:hydro,
    label:'Calcular profundidad',
    unit:'m',
    fields:[rho,pressure],

    calculate:d=>F.depth(d.P,d.rho)

  });

  register('hydro-density',{

    topic:hydro,
    label:'Calcular densidad del líquido',
    unit:'kg/m³',
    fields:[positivePressure,positiveDepth],

    calculate:d=>F.fluidDensity(d.P,d.h)

  });

  register('hydro-depth-difference',{

    topic:hydro,
    label:'Diferencia de presión entre profundidades',
    unit:'Pa',
    signed:true,

    fields:[

      rho,

      field('h1','Profundidad inicial','m',2,
        {nonnegative:true}),

      field('h2','Profundidad final','m',8,
        {nonnegative:true})

    ],

    calculate:d=>
      d.rho*H.g*(d.h2-d.h1)

  });

  register('hydro-liquid-difference',{

    topic:hydro,
    label:'Diferencia de presión entre líquidos',
    unit:'Pa',
    signed:true,

    fields:[

      field('rho1','Densidad del líquido 1','kg/m³',850),

      field('rho2','Densidad del líquido 2','kg/m³',1000),

      depth

    ],

    calculate:d=>
      (d.rho2-d.rho1)*H.g*d.h

  });

  // ====================================
  // CONVERSIONES DE PRESION
  // ====================================

  const conversions = [

    ['atm-pa','atm','Pa',2,101325],

    ['pa-atm','Pa','atm',202650,1/101325],

    ['atm-kpa','atm','kPa',2,101.325],

    ['kpa-atm','kPa','atm',202.65,1/101.325],

    ['mmhg-pa','mmHg','Pa',760,101325/760]

  ];

  for(const [id,from,to,value,factor] of conversions){

    register('pressure-'+id,{

      topic:atmospheric,
      label:'Convertir '+from+' a '+to,
      unit:to,

      fields:[
        field('P','Presión',from,value,
          {nonnegative:true})
      ],

      calculate:d=>d.P*factor

    });

  }

  // ====================================
  // PRESION ABSOLUTA Y MANOMETRICA
  // ====================================

  register('absolute-liquid-pressure',{

    topic:absolute,
    label:'Presión absoluta en un líquido',
    unit:'Pa',

    fields:[rho,depth,Patm],

    calculate:d=>
      F.absolutePressure(d.rho,d.h,d.Patm)

  });

  register('gauge-pressure',{

    topic:absolute,
    label:'Calcular presión manométrica',
    unit:'Pa',
    signed:true,

    fields:[Pabs,Patm],

    calculate:d=>
      F.gaugePressure(d.Pabs,d.Patm)

  });

  register('absolute-gas-pressure',{

    topic:absolute,
    label:'Presión absoluta a partir de la manométrica',
    unit:'Pa',

    fields:[Pg,Patm],

    validate:d=>{

      if(d.Pg+d.Patm<=0){

        throw new Error(
          'La presión absoluta debe ser positiva.'
        );

      }

    },

    calculate:d=>d.Patm+d.Pg

  });

  register('absolute-liquid-depth',{

    topic:absolute,
    label:'Profundidad a partir de presión absoluta',
    unit:'m',

    fields:[Pabs,rho,Patm],

    validate:d=>{

      if(d.Pabs<d.Patm){

        throw new Error(
          'Presión incompatible con un líquido abierto.'
        );

      }

    },

    calculate:d=>
      F.absoluteDepth(d.Pabs,d.rho,d.Patm)

  });

  register('absolute-liquid-density',{

    topic:absolute,
    label:'Densidad a partir de presión absoluta',
    unit:'kg/m³',

    fields:[Pabs,positiveDepth,Patm],

    validate:d=>{

      if(d.Pabs<=d.Patm){

        throw new Error(
          'La presión absoluta debe superar la atmosférica.'
        );

      }

    },

    calculate:d=>
      F.fluidDensity(d.Pabs-d.Patm,d.h)

  });

})();
