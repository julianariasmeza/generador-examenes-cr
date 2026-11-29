'use strict';

(()=>{

  const P = window.STEMHydrostaticsParameters;
  const H = window.STEMHydrostaticsBank;
  const F = H.formulas;

  const field = P.field;
  const register = P.register;

  const solid = 'Presión en sólidos';

  const contact =
    'Presión y superficies de contacto';

  const oblique =
    'Presión y fuerzas oblicuas';

  const force = field(
    'F','Fuerza aplicada','N',400,
    {nonnegative:true}
  );

  const positiveForce = field(
    'F','Fuerza aplicada','N',400
  );

  const area = field(
    'A','Área de contacto','m²',0.2
  );

  const pressure = field(
    'P','Presión','Pa',2000
  );

  const mass = field(
    'm','Masa','kg',40
  );

  const angle = field(
    'angle','Ángulo','°',30,
    {nonnegative:true,min:0,max:90}
  );

  const a = field('a','Largo','m',0.6);
  const b = field('b','Ancho','m',0.4);
  const h = field('h','Altura','m',0.2);

  const sin = x=>Math.sin(x*Math.PI/180);

  const cos = x=>Math.cos(x*Math.PI/180);

  register('solid-pressure',{

    topic:solid,
    label:'Calcular presión',
    unit:'Pa',
    fields:[force,area],

    calculate:d=>F.pressure(d.F,d.A)

  });

  register('solid-force',{

    topic:solid,
    label:'Calcular fuerza',
    unit:'N',
    fields:[pressure,area],

    calculate:d=>F.force(d.P,d.A)

  });

  register('solid-area',{

    topic:solid,
    label:'Calcular área',
    unit:'m²',
    fields:[positiveForce,pressure],

    calculate:d=>F.area(d.F,d.P)

  });

  register('solid-weight-pressure',{

    topic:solid,
    label:'Presión producida por el peso',
    unit:'Pa',
    fields:[mass,area],

    calculate:d=>F.pressure(
      F.weight(d.m),d.A
    )

  });

  register('solid-pressure-cm2',{

    topic:solid,
    label:'Presión con área en cm²',
    unit:'Pa',

    fields:[
      force,
      field('Acm','Área de contacto','cm²',250)
    ],

    calculate:d=>F.pressure(
      d.F,d.Acm*1e-4
    )

  });

  register('contact-max-pressure',{

    topic:contact,
    label:'Prisma - presión máxima',
    unit:'Pa',

    fields:[mass,a,b,h],

    calculate:d=>F.pressure(

      F.weight(d.m),

      Math.min(
        d.a*d.b,
        d.a*d.h,
        d.b*d.h
      )

    )

  });

  register('contact-min-pressure',{

    topic:contact,
    label:'Prisma - presión mínima',
    unit:'Pa',

    fields:[mass,a,b,h],

    calculate:d=>F.pressure(

      F.weight(d.m),

      Math.max(
        d.a*d.b,
        d.a*d.h,
        d.b*d.h
      )

    )

  });

  register('contact-pressure-change',{

    topic:contact,
    label:'Variación de presión',
    unit:'Pa',
    signed:true,

    fields:[

      force,

      field('A1','Área inicial','m²',0.4),

      field('A2','Área final','m²',0.1)

    ],

    calculate:d=>
      F.pressure(d.F,d.A2)-
      F.pressure(d.F,d.A1)

  });

  register('oblique-surface-pressure',{

    topic:oblique,
    label:'Ángulo respecto a la superficie',
    unit:'Pa',

    fields:[force,area,angle],

    calculate:d=>F.pressure(
      d.F*sin(d.angle),d.A
    )

  });

  register('oblique-normal-pressure',{

    topic:oblique,
    label:'Ángulo respecto a la normal',
    unit:'Pa',

    fields:[force,area,angle],

    calculate:d=>F.pressure(
      d.angle===90 ? 0 : d.F*cos(d.angle),
      d.A
    )

  });

  register('oblique-down-pressure',{

    topic:oblique,
    label:'Fuerza oblicua descendente',
    unit:'Pa',

    fields:[mass,force,area,angle],

    calculate:d=>F.pressure(

      F.weight(d.m)+d.F*sin(d.angle),

      d.A

    )

  });

  register('oblique-up-pressure',{

    topic:oblique,
    label:'Fuerza oblicua ascendente',
    unit:'Pa',

    fields:[mass,force,area,angle],

    validate:d=>{

      if(d.F*sin(d.angle)>F.weight(d.m)){

        throw new Error(
          'El cuerpo pierde contacto con la superficie.'
        );

      }

    },

    calculate:d=>F.pressure(

      Math.max(
        0,
        F.weight(d.m)-d.F*sin(d.angle)
      ),

      d.A

    )

  });

})();
