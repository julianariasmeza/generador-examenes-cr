'use strict';

(()=>{

  const P = window.STEMHydrostaticsParameters;
  const H = window.STEMHydrostaticsBank;
  const F = H.formulas;

  const field = P.field;
  const register = P.register;

  const basic = 'Densidad, masa y volumen';
  const geometric = 'Densidad y cuerpos geométricos';

  const m = field('m','Masa','kg',12);
  const V = field('V','Volumen','m³',0.015);
  const rho = field('rho','Densidad','kg/m³',2700);

  const a = field('a','Arista o largo','m',0.4);
  const b = field('b','Ancho','m',0.3);
  const h = field('h','Altura','m',0.2);
  const r = field('r','Radio','m',0.15);

  register('density-rho',{

    topic:basic,
    label:'Calcular densidad',
    unit:'kg/m³',
    fields:[m,V],

    calculate:d=>F.density(d.m,d.V)

  });

  register('density-mass',{

    topic:basic,
    label:'Calcular masa',
    unit:'kg',
    fields:[rho,V],

    calculate:d=>F.mass(d.rho,d.V)

  });

  register('density-volume',{

    topic:basic,
    label:'Calcular volumen',
    unit:'m³',
    fields:[m,rho],

    calculate:d=>F.volume(d.m,d.rho)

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

    register('density-'+body.id,{

      topic:geometric,
      label:body.label+' - calcular densidad',
      unit:'kg/m³',

      fields:[...body.fields,m],

      calculate:d=>F.density(
        d.m,body.volume(d)
      )

    });

    register('mass-'+body.id,{

      topic:geometric,
      label:body.label+' - calcular masa',
      unit:'kg',

      fields:[...body.fields,rho],

      calculate:d=>F.mass(
        d.rho,body.volume(d)
      )

    });

  }

  register('weight-sphere',{

    topic:geometric,
    label:'Esfera - calcular peso',
    unit:'N',

    fields:[r,rho],

    calculate:d=>F.weight(
      F.mass(
        d.rho,
        4*Math.PI*d.r**3/3
      )
    )

  });

})();
