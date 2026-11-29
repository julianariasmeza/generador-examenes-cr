'use strict';

(()=>{

  const P = window.STEMHydrostaticsParameters;
  const H = window.STEMHydrostaticsBank;
  const F = H.formulas;

  const field = P.field;
  const register = P.register;

  const topic = 'Principio de Arquímedes';

  const rho = field(
    'rho','Densidad del líquido','kg/m³',1000
  );

  const V = field(
    'V','Volumen sumergido','m³',0.025
  );

  const E = field(
    'E','Empuje','N',245
  );

  const a = field('a','Arista o largo','m',0.3);
  const b = field('b','Ancho','m',0.2);
  const h = field('h','Altura','m',0.4);
  const r = field('r','Radio','m',0.15);

  register('archimedes-buoyancy',{

    topic,
    label:'Calcular empuje hidrostático',
    unit:'N',
    fields:[rho,V],

    calculate:d=>F.buoyancy(d.rho,d.V)

  });

  register('archimedes-volume',{

    topic,
    label:'Calcular volumen desplazado',
    unit:'m³',
    fields:[rho,E],

    calculate:d=>F.displacedVolume(d.E,d.rho)

  });

  register('archimedes-density',{

    topic,
    label:'Calcular densidad del líquido',
    unit:'kg/m³',
    fields:[E,V],

    calculate:d=>F.buoyancyDensity(d.E,d.V)

  });

  register('archimedes-cm3',{

    topic,
    label:'Empuje con volumen en cm³',
    unit:'N',

    fields:[
      rho,
      field('Vcm','Volumen sumergido','cm³',500)
    ],

    calculate:d=>F.buoyancy(
      d.rho,d.Vcm*1e-6
    )

  });

  register('archimedes-liters',{

    topic,
    label:'Empuje con volumen en litros',
    unit:'N',

    fields:[
      rho,
      field('VL','Volumen sumergido','L',15)
    ],

    calculate:d=>F.buoyancy(
      d.rho,d.VL*1e-3
    )

  });

  const bodies = [

    {
      id:'cube',
      label:'Cubo',
      fields:[a],
      volume:d=>d.a**3
    },

    {
      id:'prism',
      label:'Prisma rectangular',
      fields:[a,b,h],
      volume:d=>d.a*d.b*d.h
    },

    {
      id:'sphere',
      label:'Esfera',
      fields:[r],
      volume:d=>4*Math.PI*d.r**3/3
    },

    {
      id:'cylinder',
      label:'Cilindro',
      fields:[r,h],
      volume:d=>Math.PI*d.r**2*d.h
    }

  ];

  for(const body of bodies){

    register('archimedes-'+body.id,{

      topic,
      label:body.label+' totalmente sumergido',
      unit:'N',

      fields:[rho,...body.fields],

      calculate:d=>F.buoyancy(
        d.rho,body.volume(d)
      )

    });

  }

  register('archimedes-difference',{

    topic,
    label:'Diferencia de empuje entre líquidos',
    unit:'N',
    signed:true,

    fields:[

      field(
        'rho1','Densidad del líquido 1','kg/m³',850
      ),

      field(
        'rho2','Densidad del líquido 2','kg/m³',1000
      ),

      V

    ],

    calculate:d=>
      (d.rho2-d.rho1)*H.g*d.V

  });

})();
