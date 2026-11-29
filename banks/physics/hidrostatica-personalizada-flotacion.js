'use strict';

(()=>{

  const C = window.STEMHydrostaticsCustom;
  const H = window.STEMHydrostaticsBank;

  const register = C.register;
  const f = C.exact;
  const g = H.g;

  // ====================================
  // FLOTACION DE CUERPOS
  // ====================================

  register('floating-buoyancy',{

    question:d=>
      `Un cuerpo de ${f(d.m)} kg flota libremente `+
      'en equilibrio sobre un líquido. '+
      'Determine el empuje que experimenta.'+
      H.gravity,

    solution:d=>[
      'ΣFᵧ = 0',
      'E − W = 0',
      'E = W = mg',
      `E = (${f(d.m)})(9,8)`
    ].join('\n'),

    errors:d=>[
      d.m,
      d.m/g,
      d.m*g*g
    ],

    figure:d=>({
      type:'floatingBody',
      data:{
        m:d.m,
        unknown:'E'
      }
    })

  });

  register('floating-volume-mass',{

    question:d=>
      `Un cuerpo de masa ${f(d.m)} kg flota `+
      `en un líquido de densidad ${f(d.rhoFluid)} kg/m³. `+
      'Determine el volumen sumergido.'+
      H.gravity,

    solution:d=>[
      'E = W',
      'ρlíquido gVs = mg',
      'Vs = m / ρlíquido',
      `Vs = ${f(d.m)} / ${f(d.rhoFluid)}`
    ].join('\n'),

    errors:d=>[
      d.rhoFluid/d.m,
      d.m*g/d.rhoFluid,
      d.m/(d.rhoFluid*g)
    ],

    figure:d=>({
      type:'floatingBody',
      data:{
        m:d.m,
        rhoFluid:d.rhoFluid,
        unknown:'Vs'
      }
    })

  });

  register('floating-submerged-percent',{

    question:d=>
      `Un cuerpo homogéneo de densidad `+
      `${f(d.rhoBody)} kg/m³ permanece en equilibrio libre en un líquido `+
      `de densidad ${f(d.rhoFluid)} kg/m³. `+
      'Determine el porcentaje de su volumen sumergido.',

    solution:d=>[
      'E = W',
      'ρlíquido gVs = ρcuerpo gV',
      'Vs / V = ρcuerpo / ρlíquido',
      '% sumergido = (ρcuerpo / ρlíquido) × 100',
      `% sumergido = (${f(d.rhoBody)} / `+
      `${f(d.rhoFluid)}) × 100`
    ].join('\n'),

    errors:d=>[
      100*(1-d.rhoBody/d.rhoFluid),
      d.rhoBody/d.rhoFluid,
      50*d.rhoBody/d.rhoFluid
    ],

    figure:d=>({
      type:'floatingBody',
      data:{
        ...d,
        unknown:'percent'
      }
    })

  });

  register('floating-emerged-percent',{

    question:d=>
      `Un cuerpo de densidad ${f(d.rhoBody)} kg/m³ `+
      `permanece en equilibrio libre en un líquido de densidad `+
      `${f(d.rhoFluid)} kg/m³. `+
      'Determine el porcentaje de volumen que permanece '+
      'por encima de la superficie del líquido.',

    solution:d=>[
      'Vs / V = ρcuerpo / ρlíquido',
      '% emergido = 100(1 − Vs / V)',
      '% emergido = 100(1 − ρcuerpo / ρlíquido)',
      `% emergido = 100(1 − ${f(d.rhoBody)} / `+
      `${f(d.rhoFluid)})`
    ].join('\n'),

    errors:d=>[
      100*d.rhoBody/d.rhoFluid,
      1-d.rhoBody/d.rhoFluid,
      50*(1-d.rhoBody/d.rhoFluid)
    ],

    figure:d=>({
      type:'floatingBody',
      data:{
        ...d,
        unknown:'emergedPercent'
      }
    })

  });

  register('floating-body-density',{

    question:d=>
      `Un cuerpo permanece en equilibrio libre en un líquido de densidad `+
      `${f(d.rhoFluid)} kg/m³ con el ${f(d.percent)} % `+
      'de su volumen sumergido. '+
      'Determine la densidad promedio del cuerpo.',

    solution:d=>[
      'Vs / V = ρcuerpo / ρlíquido',
      'Vs / V = porcentaje / 100',
      'ρcuerpo = ρlíquido × porcentaje / 100',
      `ρcuerpo = (${f(d.rhoFluid)})`+
      `(${f(d.percent)} / 100)`
    ].join('\n'),

    errors:d=>[
      d.rhoFluid*(1-d.percent/100),
      d.rhoFluid*d.percent,
      d.rhoFluid/(d.percent/100)
    ]

  });

  register('floating-volume-density',{

    question:d=>
      `Un cuerpo de volumen total ${f(d.V)} m³ `+
      `y densidad ${f(d.rhoBody)} kg/m³ permanece en equilibrio libre `+
      `en un líquido de densidad ${f(d.rhoFluid)} kg/m³. `+
      'Determine el volumen sumergido.',

    solution:d=>[
      'E = W',
      'ρlíquido gVs = ρcuerpo gV',
      'Vs = ρcuerpo V / ρlíquido',
      `Vs = (${f(d.rhoBody)})(${f(d.V)}) `+
      `/ ${f(d.rhoFluid)}`
    ].join('\n'),

    errors:d=>[
      d.V*(1-d.rhoBody/d.rhoFluid),
      d.V*d.rhoFluid/d.rhoBody,
      d.V*d.rhoBody/d.rhoFluid*g
    ],

    figure:d=>({
      type:'floatingBody',
      data:{
        ...d,
        unknown:'Vs'
      }
    })

  });

  // ====================================
  // PESO APARENTE
  // ====================================

  register('apparent-weight',{

    question:d=>
      `Un cuerpo cuyo peso real es ${f(d.W)} N `+
      'permanece suspendido en equilibrio dentro de un líquido. '+
      `El empuje que experimenta es de ${f(d.E)} N. `+
      'Determine su peso aparente.',

    solution:d=>[
      'ΣFᵧ = 0',
      'Wap + E − W = 0',
      'Wap = W − E',
      `Wap = ${f(d.W)} − ${f(d.E)}`
    ].join('\n'),

    errors:d=>[
      d.W+d.E,
      d.E,
      d.W
    ]

  });

  register('apparent-buoyancy',{

    question:d=>
      `Un cuerpo tiene un peso real de ${f(d.W)} N `+
      `y un peso aparente de ${f(d.Wap)} N `+
      'cuando se encuentra suspendido en equilibrio en un líquido. '+
      'Determine el empuje que recibe.',

    solution:d=>[
      'Wap = W − E',
      'E = W − Wap',
      `E = ${f(d.W)} − ${f(d.Wap)}`
    ].join('\n'),

    errors:d=>[
      d.W+d.Wap,
      d.Wap,
      d.W
    ],

    figure:d=>({
      type:'apparentWeight',
      data:{
        W:d.W,
        Wap:d.Wap,
        unknown:'E'
      }
    })

  });

  register('apparent-real-weight',{

    question:d=>
      `Un objeto suspendido en equilibrio dentro de un líquido `+
      `presenta un peso aparente de ${f(d.Wap)} N `+
      `y recibe un empuje de ${f(d.E)} N. `+
      'Determine su peso real.',

    solution:d=>[
      'Wap = W − E',
      'W = Wap + E',
      `W = ${f(d.Wap)} + ${f(d.E)}`
    ].join('\n'),

    errors:d=>[
      Math.abs(d.Wap-d.E),
      d.Wap,
      d.E
    ]

  });

  register('apparent-volume',{

    question:d=>
      `Un cuerpo pesa ${f(d.W)} N fuera de un líquido `+
      `y presenta un peso aparente de ${f(d.Wap)} N `+
      'cuando se encuentra totalmente sumergido y suspendido en equilibrio. '+
      `La densidad del líquido es ${f(d.rhoFluid)} kg/m³. `+
      'Determine el volumen del cuerpo.'+
      H.gravity,

    solution:d=>[
      'E = W − Wap',
      `E = ${f(d.W)} − ${f(d.Wap)}`,
      `E ≈ ${C.intermediate(d.W-d.Wap)} N`,
      'E = ρlíquido gV',
      'V = E / (ρlíquido g)',
      `V ≈ ${C.intermediate(d.W-d.Wap)} / `+
      `[(${f(d.rhoFluid)})(9,8)]`
    ].join('\n'),

    errors:d=>[
      d.W/(d.rhoFluid*g),
      d.Wap/(d.rhoFluid*g),
      (d.W-d.Wap)/d.rhoFluid
    ],

    figure:d=>({
      type:'apparentWeight',
      data:{
        ...d,
        unknown:'V'
      }
    })

  });

  register('apparent-fluid-density',{

    question:d=>
      `Un cuerpo de volumen ${f(d.V)} m³ tiene `+
      `un peso real de ${f(d.W)} N. `+
      `Al mantenerlo completamente sumergido y suspendido en equilibrio en un líquido, `+
      `su peso aparente es ${f(d.Wap)} N. `+
      'Determine la densidad del líquido.'+
      H.gravity,

    solution:d=>[
      'E = W − Wap',
      `E = ${f(d.W)} − ${f(d.Wap)}`,
      `E ≈ ${C.intermediate(d.W-d.Wap)} N`,
      'E = ρlíquido gV',
      'ρlíquido = E / (gV)',
      `ρlíquido ≈ ${C.intermediate(d.W-d.Wap)} / `+
      `[(9,8)(${f(d.V)})]`
    ].join('\n'),

    errors:d=>[
      d.W/(g*d.V),
      d.Wap/(g*d.V),
      (d.W-d.Wap)/d.V
    ]

  });

  // ====================================
  // FUERZA RESULTANTE Y ACELERACION
  // ====================================

  const assumptions =
    ' Considere el sentido ascendente como positivo. '+
    'Desprecie la resistencia del líquido y los efectos '+
    'inerciales del fluido.';

  register('fluid-net-force',{

    question:d=>
      `Un cuerpo de masa ${f(d.m)} kg y volumen `+
      `${f(d.V)} m³ se libera estando totalmente `+
      `sumergido en un líquido de densidad `+
      `${f(d.rhoFluid)} kg/m³. `+
      'Determine la fuerza vertical resultante.'+
      assumptions+H.gravity,

    solution:d=>[
      'E = ρlíquido gV',
      'W = mg',
      'FR = E − W',
      'FR = ρlíquido gV − mg',
      'FR = g(ρlíquido V − m)',
      `FR = 9,8[(${f(d.rhoFluid)})(${f(d.V)}) − ${f(d.m)}]`
    ].join('\n'),

    errors:d=>[
      d.m*g-d.rhoFluid*g*d.V,
      d.rhoFluid*g*d.V+d.m*g,
      d.rhoFluid*g*d.V
    ],

    figure:d=>({
      type:'buoyancyForces',
      data:{
        ...d,
        unknown:'FR'
      }
    })

  });

  register('fluid-acceleration',{

    question:d=>
      `Un objeto de masa ${f(d.m)} kg y volumen `+
      `${f(d.V)} m³ se libera completamente sumergido `+
      `en un líquido de densidad ${f(d.rhoFluid)} kg/m³. `+
      'Determine su aceleración vertical inicial.'+
      assumptions+H.gravity,

    solution:d=>[
      'E = ρlíquido gV',
      'W = mg',
      'ΣFᵧ = ma',
      'E − W = ma',
      'ρlíquido gV − mg = ma',
      'a = g(ρlíquido V − m) / m',
      `a = 9,8[(${f(d.rhoFluid)})(${f(d.V)}) − ${f(d.m)}] / ${f(d.m)}`
    ].join('\n'),

    errors:d=>[
      (d.m*g-d.rhoFluid*g*d.V)/d.m,
      d.rhoFluid*g*d.V-d.m*g,
      d.rhoFluid*g*d.V/d.m
    ],

    figure:d=>({
      type:'buoyancyForces',
      data:{
        ...d,
        unknown:'a'
      }
    })

  });

  register('fluid-net-force-density',{

    question:d=>
      `Un cuerpo de densidad ${f(d.rhoBody)} kg/m³ `+
      `y volumen ${f(d.V)} m³ se libera completamente `+
      `sumergido en un líquido de densidad `+
      `${f(d.rhoFluid)} kg/m³. `+
      'Determine la fuerza vertical resultante.'+
      assumptions+H.gravity,

    solution:d=>[
      'E = ρlíquido gV',
      'W = ρcuerpo gV',
      'FR = E − W',
      'FR = (ρlíquido − ρcuerpo)gV',
      `FR = (${f(d.rhoFluid)} − ${f(d.rhoBody)})`+
      `(9,8)(${f(d.V)})`
    ].join('\n'),

    errors:d=>[
      (d.rhoBody-d.rhoFluid)*g*d.V,
      (d.rhoBody+d.rhoFluid)*g*d.V,
      (d.rhoFluid-d.rhoBody)*d.V
    ],

    figure:d=>({
      type:'buoyancyForces',
      data:{
        m:d.rhoBody*d.V,
        V:d.V,
        rhoFluid:d.rhoFluid,
        unknown:'FR'
      }
    })

  });

  register('fluid-acceleration-density',{

    question:d=>
      `Un cuerpo homogéneo de densidad `+
      `${f(d.rhoBody)} kg/m³ se libera completamente `+
      `sumergido en un líquido de densidad `+
      `${f(d.rhoFluid)} kg/m³. `+
      'Determine su aceleración vertical inicial.'+
      assumptions+H.gravity,

    solution:d=>[
      'ΣFᵧ = ma',
      'ρlíquido gV − ρcuerpo gV = ρcuerpo Va',
      '(ρlíquido − ρcuerpo)gV = ρcuerpo Va',
      'a = g(ρlíquido − ρcuerpo) / ρcuerpo',
      `a = 9,8(${f(d.rhoFluid)} − ${f(d.rhoBody)}) / ${f(d.rhoBody)}`
    ].join('\n'),

    errors:d=>[
      g*(d.rhoBody/d.rhoFluid-1),
      g*d.rhoFluid/d.rhoBody,
      g*(d.rhoFluid/d.rhoBody+1)
    ]

  });

})();
