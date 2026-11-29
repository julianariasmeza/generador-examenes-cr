'use strict';

(()=>{

  const C = window.STEMHydrostaticsCustom;
  const H = window.STEMHydrostaticsBank;

  const register = C.register;
  const f = C.exact;
  const g = H.g;

  const hydraulic = data=>({
    type:'hydraulicPress',
    data
  });

  register('pascal-output-force',{

    question:d=>
      'Considere un sistema hidráulico ideal con los pistones al mismo nivel. '+
      `Una prensa hidráulica tiene un pistón de entrada `+
      `de ${f(d.A1)} m² y uno de salida de ${f(d.A2)} m². `+
      `Se aplica una fuerza de ${f(d.F1)} N al pistón de entrada. `+
      'Determine la fuerza de salida.',

    solution:d=>[
      'F₁ / A₁ = F₂ / A₂',
      'F₂ = F₁A₂ / A₁',
      `F₂ = (${f(d.F1)})(${f(d.A2)}) / ${f(d.A1)}`
    ].join('\n'),

    errors:d=>[
      d.F1*d.A1/d.A2,
      d.F1/d.A1,
      d.F1*d.A2
    ],

    figure:d=>hydraulic({
      ...d,
      unknown:'F2'
    })

  });

  register('pascal-input-force',{

    question:d=>
      'Considere un sistema hidráulico ideal con los pistones al mismo nivel. '+
      `Una prensa hidráulica posee pistones de áreas `+
      `${f(d.A1)} m² y ${f(d.A2)} m², respectivamente. `+
      `Si la fuerza de salida es de ${f(d.F2)} N, `+
      'determine la fuerza que debe aplicarse al pistón de entrada.',

    solution:d=>[
      'F₁ / A₁ = F₂ / A₂',
      'F₁ = F₂A₁ / A₂',
      `F₁ = (${f(d.F2)})(${f(d.A1)}) / ${f(d.A2)}`
    ].join('\n'),

    errors:d=>[
      d.F2*d.A2/d.A1,
      d.F2/d.A2,
      d.F2*d.A1
    ],

    figure:d=>hydraulic({
      ...d,
      unknown:'F1'
    })

  });

  register('pascal-output-area',{

    question:d=>
      'Considere un sistema hidráulico ideal con los pistones al mismo nivel. '+
      `Sobre un pistón de entrada de ${f(d.A1)} m² `+
      `se aplica una fuerza de ${f(d.F1)} N. `+
      `La fuerza obtenida en el pistón de salida `+
      `es de ${f(d.F2)} N. Determine el área de salida.`,

    solution:d=>[
      'F₁ / A₁ = F₂ / A₂',
      'A₂ = F₂A₁ / F₁',
      `A₂ = (${f(d.F2)})(${f(d.A1)}) / ${f(d.F1)}`
    ].join('\n'),

    errors:d=>[
      d.F1*d.A1/d.F2,
      d.F2/d.F1,
      d.F2*d.A1
    ],

    figure:d=>hydraulic({
      ...d,
      unknown:'A2'
    })

  });

  register('pascal-input-area',{

    question:d=>
      'Considere un sistema hidráulico ideal con los pistones al mismo nivel. '+
      `Una prensa hidráulica recibe una fuerza de ${f(d.F1)} N `+
      `y produce una fuerza de ${f(d.F2)} N. `+
      `El área del pistón de salida es de ${f(d.A2)} m². `+
      'Determine el área del pistón de entrada.',

    solution:d=>[
      'F₁ / A₁ = F₂ / A₂',
      'A₁ = F₁A₂ / F₂',
      `A₁ = (${f(d.F1)})(${f(d.A2)}) / ${f(d.F2)}`
    ].join('\n'),

    errors:d=>[
      d.F2*d.A2/d.F1,
      d.F1/d.F2,
      d.F1*d.A2
    ],

    figure:d=>hydraulic({
      ...d,
      unknown:'A1'
    })

  });

  register('pascal-vehicle',{

    question:d=>
      'Considere un sistema hidráulico ideal con los pistones al mismo nivel. '+
      `Un elevador hidráulico sostiene un vehículo `+
      `de ${f(d.m)} kg. Los pistones de entrada y salida `+
      `tienen áreas de ${f(d.A1)} m² y ${f(d.A2)} m², `+
      'respectivamente. Determine la fuerza de entrada '+
      'necesaria para mantener el vehículo en equilibrio.'+
      H.gravity,

    solution:d=>[
      'F₂ = W = mg',
      `F₂ = (${f(d.m)})(9,8)`,
      `F₂ ≈ ${C.intermediate(d.m*g)} N`,
      'F₁ = F₂A₁ / A₂',
      `F₁ ≈ (${C.intermediate(d.m*g)})(${f(d.A1)}) / ${f(d.A2)}`
    ].join('\n'),

    errors:d=>[
      d.m*d.A1/d.A2,
      d.m*g*d.A2/d.A1,
      d.m*g
    ],

    figure:d=>hydraulic({
      ...d,
      vehicle:true,
      unknown:'F1'
    })

  });

  register('pascal-radii',{

    question:d=>
      'Considere un sistema hidráulico ideal con los pistones al mismo nivel. '+
      `Una prensa hidráulica posee pistones circulares `+
      `de radios ${f(d.r1)} cm y ${f(d.r2)} cm. `+
      `Sobre el primero se aplica una fuerza de ${f(d.F1)} N. `+
      'Determine la fuerza obtenida en el segundo pistón.',

    solution:d=>[
      'A₁ = πr₁²',
      'A₂ = πr₂²',
      'F₂ = F₁A₂ / A₁',
      'F₂ = F₁(r₂ / r₁)²',
      `F₂ = (${f(d.F1)})(${f(d.r2)} / ${f(d.r1)})²`
    ].join('\n'),

    errors:d=>[
      d.F1*d.r2/d.r1,
      d.F1*(d.r1/d.r2)**2,
      d.F1*d.r2**2
    ],

    figure:d=>hydraulic({
      ...d,
      A1:Math.PI*(d.r1/100)**2,
      A2:Math.PI*(d.r2/100)**2,
      radiusUnit:'cm',
      unknown:'F2'
    })

  });

  register('pascal-output-displacement',{

    question:d=>
      'Considere un líquido incompresible y un sistema sin fugas. '+
      `Los pistones de entrada y salida de un sistema `+
      `hidráulico tienen áreas de ${f(d.A1)} m² y `+
      `${f(d.A2)} m². El pistón de entrada desciende `+
      `${f(d.d1)} m. Determine cuánto asciende el pistón de salida.`,

    solution:d=>[
      'A₁d₁ = A₂d₂',
      'd₂ = A₁d₁ / A₂',
      `d₂ = (${f(d.A1)})(${f(d.d1)}) / ${f(d.A2)}`
    ].join('\n'),

    errors:d=>[
      d.A2*d.d1/d.A1,
      d.d1*d.A1,
      d.d1/d.A2
    ],

    figure:d=>hydraulic({
      ...d,
      displacementUnit:'m',
      unknown:'d2'
    })

  });

  register('pascal-input-displacement',{

    question:d=>
      'Considere un líquido incompresible y un sistema sin fugas. '+
      `Una prensa hidráulica tiene áreas de entrada `+
      `y salida de ${f(d.A1)} m² y ${f(d.A2)} m². `+
      `El pistón de salida asciende ${f(d.d2)} m. `+
      'Determine cuánto debe descender el pistón de entrada.',

    solution:d=>[
      'A₁d₁ = A₂d₂',
      'd₁ = A₂d₂ / A₁',
      `d₁ = (${f(d.A2)})(${f(d.d2)}) / ${f(d.A1)}`
    ].join('\n'),

    errors:d=>[
      d.A1*d.d2/d.A2,
      d.A2*d.d2,
      d.d2/d.A1
    ],

    figure:d=>hydraulic({
      ...d,
      displacementUnit:'m',
      unknown:'d1'
    })

  });

  register('pascal-force-displacement',{

    question:d=>
      'Desprecie las pérdidas de energía y los cambios de energía almacenada en el sistema. '+
      `En una prensa hidráulica ideal se aplica una `+
      `fuerza constante de ${f(d.F1)} N durante `+
      `un desplazamiento de ${f(d.d1)} m. `+
      `La fuerza de salida es de ${f(d.F2)} N. `+
      'Determine el desplazamiento del pistón de salida.',

    solution:d=>[
      'W₁ = W₂',
      'F₁d₁ = F₂d₂',
      'd₂ = F₁d₁ / F₂',
      `d₂ = (${f(d.F1)})(${f(d.d1)}) / ${f(d.F2)}`
    ].join('\n'),

    errors:d=>[
      d.F2*d.d1/d.F1,
      d.F1*d.d1,
      d.d1/d.F2
    ]

  });

  register('pascal-mechanical-advantage',{

    question:d=>
      'Considere un sistema hidráulico ideal con los pistones al mismo nivel. '+
      `Una prensa hidráulica ideal posee un pistón `+
      `de entrada de ${f(d.A1)} m² y uno de salida `+
      `de ${f(d.A2)} m². Determine su ventaja mecánica `+
      'ideal, definida como F₂ / F₁.',

    solution:d=>[
      'VM = F₂ / F₁',
      'VM = A₂ / A₁',
      `VM = ${f(d.A2)} / ${f(d.A1)}`
    ].join('\n'),

    errors:d=>[
      d.A1/d.A2,
      d.A1*d.A2,
      d.A1+d.A2
    ],

    figure:d=>hydraulic({
      ...d,
      areaRatio:true
    })

  });

})();
