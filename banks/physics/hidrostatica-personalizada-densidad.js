'use strict';

(()=>{

  const C = window.STEMHydrostaticsCustom;
  const H = window.STEMHydrostaticsBank;

  const register = C.register;
  const f = C.exact;

  register('density-rho',{

    question:d=>
      `Un cuerpo tiene una masa de ${f(d.m)} kg `+
      `y ocupa un volumen de ${f(d.V)} m³. `+
      'Determine su densidad.',

    solution:d=>
      'ρ = m / V\n'+
      `ρ = ${f(d.m)} / ${f(d.V)}`,

    errors:d=>[
      d.V/d.m,
      d.m*d.V,
      d.m/(d.V*1000)
    ]

  });

  register('density-mass',{

    question:d=>
      `Un material posee una densidad de ${f(d.rho)} kg/m³ `+
      `y un volumen de ${f(d.V)} m³. `+
      'Determine su masa.',

    solution:d=>
      'm = ρV\n'+
      `m = (${f(d.rho)})(${f(d.V)})`,

    errors:d=>[
      d.rho/d.V,
      d.V/d.rho,
      d.rho*d.V*1000
    ]

  });

  register('density-volume',{

    question:d=>
      `Un objeto tiene una masa de ${f(d.m)} kg `+
      `y una densidad de ${f(d.rho)} kg/m³. `+
      'Determine su volumen.',

    solution:d=>
      'V = m / ρ\n'+
      `V = ${f(d.m)} / ${f(d.rho)}`,

    errors:d=>[
      d.rho/d.m,
      d.m*d.rho,
      d.m/d.rho*1000
    ]

  });

  const bodies = [

    {

      id:'cube',
      name:'cubo',

      description:d=>
        `una arista de ${f(d.a)} m`,

      formula:'V = a³',

      substitution:d=>
        `V = (${f(d.a)})³`,

      volume:d=>d.a**3,

      dimensions:d=>({a:d.a})

    },

    {

      id:'prism',
      name:'prisma rectangular',

      description:d=>
        `dimensiones de ${f(d.a)} m, `+
        `${f(d.b)} m y ${f(d.h)} m`,

      formula:'V = abh',

      substitution:d=>
        `V = (${f(d.a)})(${f(d.b)})(${f(d.h)})`,

      volume:d=>d.a*d.b*d.h,

      dimensions:d=>({
        a:d.a,b:d.b,h:d.h
      })

    },

    {

      id:'sphere',
      name:'esfera',

      description:d=>
        `un radio de ${f(d.r)} m`,

      formula:'V = 4πr³ / 3',

      substitution:d=>
        `V = 4π(${f(d.r)})³ / 3`,

      volume:d=>4*Math.PI*d.r**3/3,

      dimensions:d=>({r:d.r})

    },

    {

      id:'cylinder',
      name:'cilindro',

      description:d=>
        `un radio de ${f(d.r)} m `+
        `y una altura de ${f(d.h)} m`,

      formula:'V = πr²h',

      substitution:d=>
        `V = π(${f(d.r)})²(${f(d.h)})`,

      volume:d=>Math.PI*d.r**2*d.h,

      dimensions:d=>({
        r:d.r,h:d.h
      })

    }

  ];

  for(const body of bodies){

    register('density-'+body.id,{

      question:d=>
        `Se tiene un cuerpo con forma de ${body.name}, `+
        `con ${body.description(d)} `+
        `y una masa de ${f(d.m)} kg. `+
        'Determine su densidad.',

      solution:d=>[

        body.formula,
        body.substitution(d),

        `V ≈ ${C.intermediate(body.volume(d))} m³`,

        'ρ = m / V',

        `ρ = ${f(d.m)} / ${C.intermediate(body.volume(d))}`

      ].join('\n'),

      errors:d=>[

        body.volume(d)/d.m,

        d.m*body.volume(d),

        d.m/(body.volume(d)*1000)

      ],

      figure:d=>({

        type:body.id,

        data:{
          ...body.dimensions(d),
          m:d.m
        }

      })

    });

    register('mass-'+body.id,{

      question:d=>
        `Se tiene un cuerpo con forma de ${body.name}, `+
        `con ${body.description(d)}. `+
        `Su densidad es de ${f(d.rho)} kg/m³. `+
        'Determine su masa.',

      solution:d=>[

        body.formula,
        body.substitution(d),

        `V ≈ ${C.intermediate(body.volume(d))} m³`,

        'm = ρV',

        `m = (${f(d.rho)})(${C.intermediate(body.volume(d))})`

      ].join('\n'),

      errors:d=>[

        d.rho/body.volume(d),

        body.volume(d)/d.rho,

        d.rho*body.volume(d)*1000

      ],

      figure:d=>({

        type:body.id,

        data:{
          ...body.dimensions(d),
          rho:d.rho
        }

      })

    });

  }

  register('weight-sphere',{

    question:d=>
      `Una esfera tiene un radio de ${f(d.r)} m `+
      `y una densidad de ${f(d.rho)} kg/m³. `+
      'Determine su peso.'+H.gravity,

    solution:d=>{

      const V = 4*Math.PI*d.r**3/3;
      const m = d.rho*V;

      return [

        'V = 4πr³ / 3',

        `V = 4π(${f(d.r)})³ / 3`,

        `V ≈ ${C.intermediate(V)} m³`,

        'm = ρV',

        `m ≈ (${f(d.rho)})(${C.intermediate(V)})`,

        `m ≈ ${C.intermediate(m)} kg`,

        'W = mg',

        `W ≈ (${C.intermediate(m)})(9,8)`

      ].join('\n');

    },

    errors:d=>{

      const V = 4*Math.PI*d.r**3/3;
      const m = d.rho*V;

      return [
        m,
        m/H.g,
        d.rho*H.g
      ];

    },

    figure:d=>({

      type:'sphere',

      data:{
        r:d.r,
        rho:d.rho
      }

    })

  });

})();
