'use strict';

(()=>{

  const C = window.STEMHydrostaticsCustom;
  const H = window.STEMHydrostaticsBank;

  const register = C.register;
  const f = C.exact;
  const g = H.g;

  // ====================================
  // PRESION HIDROSTATICA
  // ====================================

  register('hydro-pressure',{

    question:d=>
      `Un líquido tiene una densidad de ${f(d.rho)} kg/m³. `+
      `Determine la presión hidrostática a una `+
      `profundidad de ${f(d.h)} m.`+
      H.gravity,

    solution:d=>[
      'P = ρgh',
      `P = (${f(d.rho)})(9,8)(${f(d.h)})`
    ].join('\n'),

    errors:d=>[
      d.rho*d.h,
      d.rho*g,
      d.rho*d.h/g
    ],

    figure:d=>({
      type:'hydrostaticTank',
      data:{
        rho:d.rho,
        h:d.h,
        unknown:'P'
      }
    })

  });

  register('hydro-depth',{

    question:d=>
      `En un líquido de densidad ${f(d.rho)} kg/m³ `+
      `se registra una presión hidrostática de ${f(d.P)} Pa. `+
      'Determine la profundidad correspondiente.'+
      H.gravity,

    solution:d=>[
      'P = ρgh',
      'h = P / (ρg)',
      `h = ${f(d.P)} / [(${f(d.rho)})(9,8)]`
    ].join('\n'),

    errors:d=>[
      d.P/d.rho,
      d.P*g/d.rho,
      d.rho*g/(d.P||1)
    ],

    figure:d=>({
      type:'hydrostaticTank',
      data:{
        rho:d.rho,
        P:d.P,
        unknown:'h'
      }
    })

  });

  register('hydro-density',{

    question:d=>
      `A una profundidad de ${f(d.h)} m, `+
      `la presión hidrostática de un líquido es `+
      `de ${f(d.P)} Pa. Determine su densidad.`+
      H.gravity,

    solution:d=>[
      'P = ρgh',
      'ρ = P / (gh)',
      `ρ = ${f(d.P)} / [(9,8)(${f(d.h)})]`
    ].join('\n'),

    errors:d=>[
      d.P/d.h,
      d.P*g/d.h,
      d.P*d.h/g
    ],

    figure:d=>({
      type:'hydrostaticTank',
      data:{
        h:d.h,
        P:d.P,
        unknown:'rho'
      }
    })

  });

  register('hydro-depth-difference',{

    question:d=>
      `Dos puntos de un líquido de densidad `+
      `${f(d.rho)} kg/m³ se encuentran a profundidades `+
      `de ${f(d.h1)} m y ${f(d.h2)} m, respectivamente. `+
      'Determine la diferencia de presión ΔP = P₂ − P₁.'+
      H.gravity,

    solution:d=>[
      'P₁ = ρgh₁',
      'P₂ = ρgh₂',
      'ΔP = ρg(h₂ − h₁)',
      `ΔP = (${f(d.rho)})(9,8)`+
      `(${f(d.h2)} − ${f(d.h1)})`
    ].join('\n'),

    errors:d=>[
      d.rho*g*(d.h1-d.h2),
      d.rho*g*(d.h1+d.h2),
      d.rho*(d.h2-d.h1)
    ],

    figure:d=>({
      type:'hydrostaticPoints',
      data:{
        rho:d.rho,
        hA:d.h1,
        hB:d.h2
      }
    })

  });

  register('hydro-liquid-difference',{

    question:d=>
      `Dos líquidos tienen densidades de `+
      `${f(d.rho1)} kg/m³ y ${f(d.rho2)} kg/m³. `+
      `A una misma profundidad de ${f(d.h)} m, `+
      'determine la diferencia de presión '+
      'hidrostática ΔP = P₂ − P₁.'+
      H.gravity,

    solution:d=>[
      'P₁ = ρ₁gh',
      'P₂ = ρ₂gh',
      'ΔP = (ρ₂ − ρ₁)gh',
      `ΔP = (${f(d.rho2)} − ${f(d.rho1)})`+
      `(9,8)(${f(d.h)})`
    ].join('\n'),

    errors:d=>[
      (d.rho1-d.rho2)*g*d.h,
      (d.rho1+d.rho2)*g*d.h,
      (d.rho2-d.rho1)*d.h
    ],

    figure:d=>({
      type:'compareFluidPressure',
      data:{
        rhoA:d.rho1,
        rhoB:d.rho2,
        h:d.h
      }
    })

  });

  // ====================================
  // PRESION ATMOSFERICA Y CONVERSIONES
  // ====================================

  const conversions = [

    {
      id:'pressure-atm-pa',
      from:'atm',
      to:'Pa',
      factor:101325,
      equivalence:'1 atm = 101325 Pa',
      operation:'multiply',
      value:101325
    },

    {
      id:'pressure-pa-atm',
      from:'Pa',
      to:'atm',
      factor:1/101325,
      equivalence:'1 atm = 101325 Pa',
      operation:'divide',
      value:101325
    },

    {
      id:'pressure-atm-kpa',
      from:'atm',
      to:'kPa',
      factor:101.325,
      equivalence:'1 atm = 101,325 kPa',
      operation:'multiply',
      value:101.325
    },

    {
      id:'pressure-kpa-atm',
      from:'kPa',
      to:'atm',
      factor:1/101.325,
      equivalence:'1 atm = 101,325 kPa',
      operation:'divide',
      value:101.325
    },

    {
      id:'pressure-mmhg-pa',
      from:'mmHg',
      to:'Pa',
      factor:101325/760,
      equivalence:'760 mmHg ≈ 101325 Pa',
      operation:'mmhg'
    }

  ];

  for(const c of conversions){

    register(c.id,{

      question:d=>
        `Convierta una presión de ${f(d.P)} ${c.from} `+
        `a ${c.to}. Utilice ${c.equivalence}.`,

      solution:d=>{

        let operation;

        if(c.operation==='multiply'){

          operation=
            `P = (${f(d.P)})(${C.intermediate(c.value)})`;

        }else if(c.operation==='divide'){

          operation=
            `P = ${f(d.P)} / ${C.intermediate(c.value)}`;

        }else{

          operation=
            `P = (${f(d.P)})(101325) / 760`;

        }

        return [
          c.equivalence,
          operation
        ].join('\n');

      },

      errors:d=>[
        d.P/c.factor,
        d.P*c.factor*1000,
        d.P*c.factor/1000
      ]

    });

  }

  // ====================================
  // PRESION ABSOLUTA Y MANOMETRICA
  // ====================================

  register('absolute-liquid-pressure',{

    question:d=>
      `Un recipiente abierto contiene un líquido `+
      `de densidad ${f(d.rho)} kg/m³. `+
      `La presión atmosférica es ${f(d.Patm)} Pa. `+
      `Determine la presión absoluta a una `+
      `profundidad de ${f(d.h)} m.`+
      H.gravity,

    solution:d=>[
      'Pabs = Patm + ρgh',
      `Pabs = ${f(d.Patm)} + `+
      `(${f(d.rho)})(9,8)(${f(d.h)})`
    ].join('\n'),

    errors:d=>[
      d.rho*g*d.h,
      d.Patm-d.rho*g*d.h,
      d.Patm+d.rho*d.h
    ],

    figure:d=>({
      type:'hydrostaticTank',
      data:{
        rho:d.rho,
        h:d.h,
        Patm:d.Patm,
        unknown:'P'
      }
    })

  });

  register('gauge-pressure',{

    question:d=>
      `La presión absoluta de un sistema es `+
      `${f(d.Pabs)} Pa y la presión atmosférica `+
      `es ${f(d.Patm)} Pa. `+
      'Determine la presión manométrica.',

    solution:d=>[
      'Pman = Pabs − Patm',
      `Pman = ${f(d.Pabs)} − ${f(d.Patm)}`
    ].join('\n'),

    errors:d=>[
      d.Pabs+d.Patm,
      d.Patm-d.Pabs,
      d.Pabs
    ]

  });

  register('absolute-gas-pressure',{

    question:d=>
      `Un gas tiene una presión manométrica `+
      `de ${f(d.Pg)} Pa. `+
      `La presión atmosférica es de ${f(d.Patm)} Pa. `+
      'Determine la presión absoluta del gas.',

    solution:d=>[
      'Pabs = Patm + Pman',
      `Pabs = ${f(d.Patm)} + (${f(d.Pg)})`
    ].join('\n'),

    errors:d=>[
      d.Patm-d.Pg,
      Math.abs(d.Pg),
      d.Patm
    ]

  });

  register('absolute-liquid-depth',{

    question:d=>
      `En un líquido de densidad ${f(d.rho)} kg/m³ `+
      `se mide una presión absoluta de ${f(d.Pabs)} Pa. `+
      `La presión atmosférica es ${f(d.Patm)} Pa. `+
      'El líquido está en reposo y su superficie está expuesta a la atmósfera. Determine la profundidad del punto de medición.'+
      H.gravity,

    solution:d=>[
      'Pabs = Patm + ρgh',
      'h = (Pabs − Patm) / (ρg)',
      `h = (${f(d.Pabs)} − ${f(d.Patm)}) `+
      `/ [(${f(d.rho)})(9,8)]`
    ].join('\n'),

    errors:d=>[
      d.Pabs/(d.rho*g),
      (d.Pabs+d.Patm)/(d.rho*g),
      (d.Pabs-d.Patm)/d.rho
    ],

    figure:d=>({
      type:'hydrostaticTank',
      data:{
        rho:d.rho,
        P:d.Pabs,
        Patm:d.Patm,
        unknown:'h'
      }
    })

  });

  register('absolute-liquid-density',{

    question:d=>
      `A una profundidad de ${f(d.h)} m, `+
      `un líquido presenta una presión absoluta `+
      `de ${f(d.Pabs)} Pa. `+
      `La presión atmosférica es ${f(d.Patm)} Pa. `+
      'El líquido está en reposo y su superficie está expuesta a la atmósfera. Determine la densidad del líquido.'+
      H.gravity,

    solution:d=>[
      'Pabs = Patm + ρgh',
      'ρ = (Pabs − Patm) / (gh)',
      `ρ = (${f(d.Pabs)} − ${f(d.Patm)}) `+
      `/ [(9,8)(${f(d.h)})]`
    ].join('\n'),

    errors:d=>[
      d.Pabs/(g*d.h),
      (d.Pabs+d.Patm)/(g*d.h),
      (d.Pabs-d.Patm)/d.h
    ],

    figure:d=>({
      type:'hydrostaticTank',
      data:{
        h:d.h,
        P:d.Pabs,
        Patm:d.Patm,
        unknown:'rho'
      }
    })

  });

})();
