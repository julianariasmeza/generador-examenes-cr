'use strict';

(()=>{

  const C = window.STEMHydrostaticsCustom;
  const H = window.STEMHydrostaticsBank;

  const register = C.register;
  const f = C.exact;
  const g = H.g;

  const condition =
    ' Considere una cantidad fija de gas a temperatura constante.';

  const bubbleCondition =
    ' Suponga una cantidad fija de gas, temperatura constante, comportamiento ideal del gas '+
    'y equilibrio mecánico local. Desprecie la tensión superficial.'+
    H.gravity;

  const pistons = data=>({
    type:'boylePistons',
    data
  });

  const bubble = data=>({
    type:'boyleBubble',
    data
  });

  const absolute = (d,h)=>
    d.Patm+d.rho*g*h;

  // ====================================
  // LEY DE BOYLE: PRESIONES
  // ====================================

  register('boyle-final-pressure',{

    question:d=>
      `Un gas ocupa inicialmente ${f(d.V1)} L `+
      `a una presión absoluta de ${f(d.P1)} kPa. `+
      `Su volumen cambia a ${f(d.V2)} L. `+
      'Determine la presión absoluta final.'+
      condition,

    solution:d=>[
      'P₁V₁ = P₂V₂',
      'P₂ = P₁V₁ / V₂',
      `P₂ = (${f(d.P1)})(${f(d.V1)}) / ${f(d.V2)}`
    ].join('\n'),

    errors:d=>[
      d.P1*d.V2/d.V1,
      d.P1*d.V1*d.V2,
      d.P1
    ],

    figure:d=>pistons({
      ...d,
      pressureUnit:'kPa',
      volumeUnit:'L',
      unknown:'P2'
    })

  });

  register('boyle-initial-pressure',{

    question:d=>
      `Un gas tiene un volumen inicial de ${f(d.V1)} L. `+
      `Después de cambiar su volumen a ${f(d.V2)} L, `+
      `su presión absoluta es de ${f(d.P2)} kPa. `+
      'Determine la presión absoluta inicial.'+
      condition,

    solution:d=>[
      'P₁V₁ = P₂V₂',
      'P₁ = P₂V₂ / V₁',
      `P₁ = (${f(d.P2)})(${f(d.V2)}) / ${f(d.V1)}`
    ].join('\n'),

    errors:d=>[
      d.P2*d.V1/d.V2,
      d.P2*d.V1*d.V2,
      d.P2
    ],

    figure:d=>pistons({
      ...d,
      pressureUnit:'kPa',
      volumeUnit:'L',
      unknown:'P1'
    })

  });

  // ====================================
  // LEY DE BOYLE: VOLUMENES
  // ====================================

  register('boyle-final-volume',{

    question:d=>
      `Un gas ocupa ${f(d.V1)} L a una presión `+
      `absoluta de ${f(d.P1)} kPa. `+
      `La presión cambia a ${f(d.P2)} kPa. `+
      'Determine el volumen final.'+
      condition,

    solution:d=>[
      'P₁V₁ = P₂V₂',
      'V₂ = P₁V₁ / P₂',
      `V₂ = (${f(d.P1)})(${f(d.V1)}) / ${f(d.P2)}`
    ].join('\n'),

    errors:d=>[
      d.P2*d.V1/d.P1,
      d.P1*d.P2*d.V1,
      d.V1
    ],

    figure:d=>pistons({
      ...d,
      pressureUnit:'kPa',
      volumeUnit:'L',
      unknown:'V2'
    })

  });

  register('boyle-initial-volume',{

    question:d=>
      `Un gas pasa de una presión absoluta de `+
      `${f(d.P1)} kPa a ${f(d.P2)} kPa. `+
      `Su volumen final es de ${f(d.V2)} L. `+
      'Determine el volumen inicial.'+
      condition,

    solution:d=>[
      'P₁V₁ = P₂V₂',
      'V₁ = P₂V₂ / P₁',
      `V₁ = (${f(d.P2)})(${f(d.V2)}) / ${f(d.P1)}`
    ].join('\n'),

    errors:d=>[
      d.P1*d.V2/d.P2,
      d.P1*d.P2*d.V2,
      d.V2
    ],

    figure:d=>pistons({
      ...d,
      pressureUnit:'kPa',
      volumeUnit:'L',
      unknown:'V1'
    })

  });

  // ====================================
  // CONVERSIONES DE UNIDADES
  // ====================================

  register('boyle-mixed-pressure',{

    question:d=>
      `Un gas ocupa ${f(d.V1)} L a una presión `+
      `absoluta de ${f(d.P1)} atm. `+
      `Su presión final es de ${f(d.P2)} kPa. `+
      'Determine el volumen final en litros. '+
      'Utilice 1 atm = 101,325 kPa.'+
      condition,

    solution:d=>[
      '1 atm = 101,325 kPa',
      `P₁ = (${f(d.P1)})(101,325)`,
      `P₁ ≈ ${C.intermediate(d.P1*101.325)} kPa`,
      'P₁V₁ = P₂V₂',
      'V₂ = P₁V₁ / P₂',
      `V₂ = (${C.intermediate(d.P1*101.325)})`+
      `(${f(d.V1)}) / ${f(d.P2)}`
    ].join('\n'),

    errors:d=>[
      d.P1*d.V1/d.P2,
      d.P1*101325*d.V1/d.P2,
      d.P2*d.V1/(d.P1*101.325)
    ]

  });

  register('boyle-mixed-volume',{

    question:d=>
      `Un gas ocupa inicialmente ${f(d.V1)} cm³ `+
      `a una presión absoluta de ${f(d.P1)} kPa. `+
      `Su presión final es de ${f(d.P2)} kPa. `+
      'Determine el volumen final en litros.'+
      condition,

    solution:d=>[
      '1 cm³ = 10⁻³ L',
      `V₁ = (${f(d.V1)})(10⁻³)`,
      `V₁ ≈ ${C.intermediate(d.V1*1e-3)} L`,
      'P₁V₁ = P₂V₂',
      'V₂ = P₁V₁ / P₂',
      `V₂ = (${f(d.P1)})`+
      `(${C.intermediate(d.V1*1e-3)}) / ${f(d.P2)}`
    ].join('\n'),

    errors:d=>[
      d.P1*d.V1/d.P2,
      d.P1*d.V1*1e-6/d.P2,
      d.P2*d.V1*1e-3/d.P1
    ]

  });

  // ====================================
  // RELACIONES DE PROPORCIONALIDAD
  // ====================================

  register('boyle-pressure-ratio',{

    question:d=>
      `El volumen de un gas cambia de ${f(d.V1)} L `+
      `a ${f(d.V2)} L. `+
      'Determine la relación entre la presión absoluta '+
      'final y la inicial, P₂ / P₁.'+
      condition,

    solution:d=>[
      'P₁V₁ = P₂V₂',
      'P₂ / P₁ = V₁ / V₂',
      `P₂ / P₁ = ${f(d.V1)} / ${f(d.V2)}`
    ].join('\n'),

    errors:d=>[
      d.V2/d.V1,
      d.V1*d.V2,
      d.V1/d.V2*100
    ]

  });

  register('boyle-volume-ratio',{

    question:d=>
      `La presión absoluta de un gas cambia de `+
      `${f(d.P1)} kPa a ${f(d.P2)} kPa. `+
      'Determine la relación entre el volumen final '+
      'y el volumen inicial, V₂ / V₁.'+
      condition,

    solution:d=>[
      'P₁V₁ = P₂V₂',
      'V₂ / V₁ = P₁ / P₂',
      `V₂ / V₁ = ${f(d.P1)} / ${f(d.P2)}`
    ].join('\n'),

    errors:d=>[
      d.P2/d.P1,
      d.P1*d.P2,
      d.P1/d.P2*100
    ]

  });

  // ====================================
  // BURBUJA QUE ASCIENDE A LA SUPERFICIE
  // ====================================

  register('bubble-surface-volume',{

    question:d=>
      `Una burbuja de aire tiene un volumen de `+
      `${f(d.V1)} cm³ a una profundidad `+
      `de ${f(d.h1)} m en un líquido de densidad `+
      `${f(d.rho)} kg/m³. `+
      `La presión atmosférica es ${f(d.Patm)} Pa. `+
      'Determine su volumen al llegar a la superficie.'+
      bubbleCondition,

    solution:d=>[
      'P₁ = Patm + ρgh₁',
      `P₁ = ${f(d.Patm)} + `+
      `(${f(d.rho)})(9,8)(${f(d.h1)})`,
      `P₁ ≈ ${C.intermediate(absolute(d,d.h1))} Pa`,
      `P₂ = Patm = ${f(d.Patm)} Pa`,
      'P₁V₁ = P₂V₂',
      'V₂ = P₁V₁ / P₂',
      `V₂ = (${C.intermediate(absolute(d,d.h1))})`+
      `(${f(d.V1)}) / ${f(d.Patm)}`
    ].join('\n'),

    errors:d=>[
      d.V1*d.rho*g*d.h1/d.Patm,
      d.V1*d.Patm/absolute(d,d.h1),
      d.V1
    ],

    figure:d=>bubble({
      V1:d.V1,
      h1:d.h1,
      h2:0,
      rhoFluid:d.rho,
      Patm:d.Patm,
      volumeUnit:'cm³',
      unknown:'V2'
    })

  });

  // ====================================
  // BURBUJA ENTRE DOS PROFUNDIDADES
  // ====================================

  register('bubble-depth-volume',{

    question:d=>
      `Una burbuja de aire ocupa ${f(d.V1)} cm³ `+
      `a una profundidad de ${f(d.h1)} m. `+
      `Posteriormente se encuentra a ${f(d.h2)} m `+
      'de profundidad. '+
      `La densidad del líquido es ${f(d.rho)} kg/m³ `+
      `y la presión atmosférica es ${f(d.Patm)} Pa. `+
      'Determine el volumen final de la burbuja.'+
      bubbleCondition,

    solution:d=>[

      'P₁ = Patm + ρgh₁',

      `P₁ = ${f(d.Patm)} + `+
      `(${f(d.rho)})(9,8)(${f(d.h1)})`,

      `P₁ ≈ ${C.intermediate(absolute(d,d.h1))} Pa`,

      'P₂ = Patm + ρgh₂',

      `P₂ = ${f(d.Patm)} + `+
      `(${f(d.rho)})(9,8)(${f(d.h2)})`,

      `P₂ ≈ ${C.intermediate(absolute(d,d.h2))} Pa`,

      'P₁V₁ = P₂V₂',

      'V₂ = P₁V₁ / P₂',

      `V₂ = (${C.intermediate(absolute(d,d.h1))})`+
      `(${f(d.V1)}) / `+
      `${C.intermediate(absolute(d,d.h2))}`

    ].join('\n'),

    errors:d=>[
      d.V1*absolute(d,d.h2)/absolute(d,d.h1),
      d.V1*absolute(d,d.h1)/d.Patm,
      d.V1
    ],

    figure:d=>bubble({
      V1:d.V1,
      h1:d.h1,
      h2:d.h2,
      rhoFluid:d.rho,
      Patm:d.Patm,
      volumeUnit:'cm³',
      unknown:'V2'
    })

  });

  // ====================================
  // PROFUNDIDAD INICIAL
  // ====================================

  register('bubble-initial-depth',{

    question:d=>
      `Una burbuja tiene un volumen inicial de `+
      `${f(d.V1)} cm³. `+
      `Cuando se encuentra a ${f(d.h2)} m `+
      `de profundidad, su volumen es ${f(d.V2)} cm³. `+
      `La densidad del líquido es ${f(d.rho)} kg/m³ `+
      `y la presión atmosférica es ${f(d.Patm)} Pa. `+
      'Determine la profundidad inicial.'+
      bubbleCondition,

    solution:d=>[

      'P₁V₁ = P₂V₂',

      '(Patm + ρgh₁)V₁ = (Patm + ρgh₂)V₂',

      'ρgh₁V₁ = ρgh₂V₂ + Patm(V₂ − V₁)',

      'h₁ = h₂V₂/V₁ + Patm(V₂ − V₁)/(ρgV₁)',

      `h₁ = (${C.exact(d.h2)})(${C.exact(d.V2)})/(${C.exact(d.V1)}) + `+
      `(${C.exact(d.Patm)})(${C.exact(d.V2)} − ${C.exact(d.V1)})/`+
      `[(${C.exact(d.rho)})(9,8)(${C.exact(d.V1)})]`

    ].join('\\n'),

    errors:d=>{

      const P2=absolute(d,d.h2);
      const P1=P2*d.V2/d.V1;

      return [
        P1/(d.rho*g),
        (P1-d.Patm)/d.rho,
        d.h2
      ];

    },

    figure:d=>bubble({
      V1:d.V1,
      V2:d.V2,
      h2:d.h2,
      rhoFluid:d.rho,
      Patm:d.Patm,
      volumeUnit:'cm³',
      unknown:'h1'
    })

  });

  // ====================================
  // PROFUNDIDAD FINAL
  // ====================================

  register('bubble-final-depth',{

    question:d=>
      `Una burbuja de aire ocupa ${f(d.V1)} cm³ `+
      `a una profundidad de ${f(d.h1)} m. `+
      `Su volumen cambia a ${f(d.V2)} cm³. `+
      `La densidad del líquido es ${f(d.rho)} kg/m³ `+
      `y la presión atmosférica es ${f(d.Patm)} Pa. `+
      'Determine la profundidad final.'+
      bubbleCondition,

    solution:d=>[

      'P₁V₁ = P₂V₂',

      '(Patm + ρgh₁)V₁ = (Patm + ρgh₂)V₂',

      'ρgh₂V₂ = ρgh₁V₁ + Patm(V₁ − V₂)',

      'h₂ = h₁V₁/V₂ + Patm(V₁ − V₂)/(ρgV₂)',

      `h₂ = (${C.exact(d.h1)})(${C.exact(d.V1)})/(${C.exact(d.V2)}) + `+
      `(${C.exact(d.Patm)})(${C.exact(d.V1)} − ${C.exact(d.V2)})/`+
      `[(${C.exact(d.rho)})(9,8)(${C.exact(d.V2)})]`

    ].join('\\n'),

    errors:d=>{

      const P1=absolute(d,d.h1);
      const P2=P1*d.V1/d.V2;

      return [
        P2/(d.rho*g),
        (P2-d.Patm)/d.rho,
        d.h1
      ];

    },

    figure:d=>bubble({
      V1:d.V1,
      V2:d.V2,
      h1:d.h1,
      rhoFluid:d.rho,
      Patm:d.Patm,
      volumeUnit:'cm³',
      unknown:'h2'
    })

  });

})();
