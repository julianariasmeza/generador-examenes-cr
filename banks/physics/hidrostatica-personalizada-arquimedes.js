'use strict';

(()=>{

  const C = window.STEMHydrostaticsCustom;
  const H = window.STEMHydrostaticsBank;

  const register = C.register;
  const f = C.exact;
  const g = H.g;

  register('archimedes-buoyancy',{

    question:d=>
      `Un cuerpo totalmente sumergido desplaza `+
      `${f(d.V)} m³ de un líquido cuya densidad `+
      `es de ${f(d.rho)} kg/m³. `+
      'Determine el empuje hidrostático.'+
      H.gravity,

    solution:d=>[
      'E = ρgV',
      `E = (${f(d.rho)})(9,8)(${f(d.V)})`
    ].join('\n'),

    errors:d=>[
      d.rho*d.V,
      d.rho*g/d.V,
      d.rho*d.V/g
    ],

    figure:d=>({
      type:'submergedBody',
      data:{
        rhoFluid:d.rho,
        V:d.V
      }
    })

  });

  register('archimedes-volume',{

    question:d=>
      `Un cuerpo sumergido en un líquido de densidad `+
      `${f(d.rho)} kg/m³ experimenta un empuje `+
      `de ${f(d.E)} N. Determine el volumen de líquido desplazado.`+
      H.gravity,

    solution:d=>[
      'E = ρgV',
      'V = E / (ρg)',
      `V = ${f(d.E)} / [(${f(d.rho)})(9,8)]`
    ].join('\n'),

    errors:d=>[
      d.E/d.rho,
      d.E*g/d.rho,
      d.rho*g/d.E
    ]

  });

  register('archimedes-density',{

    question:d=>
      `Un cuerpo desplaza ${f(d.V)} m³ de líquido `+
      `y experimenta un empuje de ${f(d.E)} N. `+
      'Determine la densidad del líquido.'+
      H.gravity,

    solution:d=>[
      'E = ρgV',
      'ρ = E / (gV)',
      `ρ = ${f(d.E)} / [(9,8)(${f(d.V)})]`
    ].join('\n'),

    errors:d=>[
      d.E/d.V,
      d.E*g/d.V,
      d.E*d.V/g
    ]

  });

  const conversions = [

    {
      id:'archimedes-cm3',
      key:'Vcm',
      unit:'cm³',
      factor:1e-6,
      equivalence:'1 cm³ = 10⁻⁶ m³'
    },

    {
      id:'archimedes-liters',
      key:'VL',
      unit:'L',
      factor:1e-3,
      equivalence:'1 L = 10⁻³ m³'
    }

  ];

  for(const c of conversions){

    register(c.id,{

      question:d=>
        `Un objeto totalmente sumergido desplaza `+
        `${f(d[c.key])} ${c.unit} de un líquido `+
        `de densidad ${f(d.rho)} kg/m³. `+
        'Determine el empuje en newtons.'+
        H.gravity,

      solution:d=>[

        c.equivalence,

        `V = (${C.intermediate(d[c.key])})(${C.intermediate(c.factor)})`,

        `V ≈ ${C.intermediate(d[c.key]*c.factor)} m³`,

        'E = ρgV',

        `E = (${f(d.rho)})(9,8)`+
        `(${C.intermediate(d[c.key]*c.factor)})`

      ].join('\n'),

      errors:d=>[
        d.rho*g*d[c.key],
        d.rho*d[c.key]*c.factor,
        d.rho*g*d[c.key]*c.factor*1000
      ],

      figure:d=>({
        type:'submergedBody',
        data:{
          rhoFluid:d.rho,
          V:d[c.key]*c.factor
        }
      })

    });

  }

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

      figure:d=>({
        type:'submergedCube',
        data:{
          a:d.a,
          rhoFluid:d.rho
        }
      })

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

      volume:d=>d.a*d.b*d.h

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

      figure:d=>({
        type:'submergedSphere',
        data:{
          r:d.r,
          rhoFluid:d.rho
        }
      })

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

      volume:d=>Math.PI*d.r**2*d.h

    }

  ];

  for(const body of bodies){

    register('archimedes-'+body.id,{

      question:d=>
        `Un cuerpo con forma de ${body.name}, `+
        `con ${body.description(d)}, `+
        'se encuentra totalmente sumergido en un líquido '+
        `de densidad ${f(d.rho)} kg/m³. `+
        'Determine el empuje que experimenta.'+
        H.gravity,

      solution:d=>[

        body.formula,

        body.substitution(d),

        `V ≈ ${C.intermediate(body.volume(d))} m³`,

        'E = ρgV',

        `E = (${f(d.rho)})(9,8)`+
        `(${C.intermediate(body.volume(d))})`

      ].join('\n'),

      errors:d=>[

        d.rho*body.volume(d),

        d.rho*g/body.volume(d),

        d.rho*body.volume(d)/g

      ],

      figure:d=>body.figure

        ? body.figure(d)

        : {
            type:'submergedBody',
            data:{
              rhoFluid:d.rho,
              V:body.volume(d)
            }
          }

    });

  }

  register('archimedes-difference',{

    question:d=>
      `Un cuerpo de volumen ${f(d.V)} m³ se sumerge `+
      `completamente en dos líquidos de densidades `+
      `${f(d.rho1)} kg/m³ y ${f(d.rho2)} kg/m³, `+
      'respectivamente. Determine la diferencia de empuje '+
      'ΔE = E₂ − E₁.'+
      H.gravity,

    solution:d=>[
      'E₁ = ρ₁gV',
      'E₂ = ρ₂gV',
      'ΔE = (ρ₂ − ρ₁)gV',
      `ΔE = (${f(d.rho2)} − ${f(d.rho1)})`+
      `(9,8)(${f(d.V)})`
    ].join('\n'),

    errors:d=>[
      (d.rho1-d.rho2)*g*d.V,
      (d.rho1+d.rho2)*g*d.V,
      (d.rho2-d.rho1)*d.V
    ],

    figure:d=>({
      type:'compareBuoyancy',
      data:{
        rhoA:d.rho1,
        rhoB:d.rho2
      }
    })

  });

})();
