'use strict';

(()=>{

  const C = window.STEMHydrostaticsCustom;
  const H = window.STEMHydrostaticsBank;

  const register = C.register;
  const f = C.exact;
  const g = H.g;

  const sin = a=>Math.sin(a*Math.PI/180);

  const cos = a=>
    a===90 ? 0 : Math.cos(a*Math.PI/180);

  register('solid-pressure',{

    question:d=>
      `Una fuerza perpendicular de ${f(d.F)} N `+
      `actúa sobre una superficie de ${f(d.A)} m². `+
      'Determine la presión ejercida.',

    solution:d=>
      'P = F / A\n'+
      `P = ${f(d.F)} / ${f(d.A)}`,

    errors:d=>[
      d.F*d.A,
      d.A/d.F,
      d.F/d.A*100
    ],

    figure:d=>({
      type:'normalPressure',
      data:{force:d.F,A:d.A}
    })

  });

  register('solid-force',{

    question:d=>
      `Sobre una superficie de ${f(d.A)} m² `+
      `se ejerce una presión uniforme de ${f(d.P)} Pa. `+
      'Determine la fuerza perpendicular aplicada.',

    solution:d=>
      'P = F / A\n'+
      'F = PA\n'+
      `F = (${f(d.P)})(${f(d.A)})`,

    errors:d=>[
      d.P/d.A,
      d.A/d.P,
      d.P*d.A*100
    ]

  });

  register('solid-area',{

    question:d=>
      `Una fuerza perpendicular de ${f(d.F)} N `+
      `produce una presión de ${f(d.P)} Pa. `+
      'Determine el área de contacto.',

    solution:d=>
      'P = F / A\n'+
      'A = F / P\n'+
      `A = ${f(d.F)} / ${f(d.P)}`,

    errors:d=>[
      d.P/d.F,
      d.F*d.P,
      d.F/d.P*100
    ]

  });

  register('solid-weight-pressure',{

    question:d=>
      `Un cuerpo de ${f(d.m)} kg descansa `+
      `sobre una superficie horizontal. `+
      `Su área de contacto es de ${f(d.A)} m². `+
      'Determine la presión que ejerce.'+
      H.gravity,

    solution:d=>[
      'W = mg',
      `W = (${f(d.m)})(9,8)`,
      `W ≈ ${C.intermediate(d.m*g)} N`,
      'P = W / A',
      `P ≈ ${C.intermediate(d.m*g)} / ${f(d.A)}`
    ].join('\n'),

    errors:d=>[
      d.m/d.A,
      d.m*g*d.A,
      d.m/(g*d.A)
    ],

    figure:d=>({
      type:'weightPressure',
      data:{m:d.m,A:d.A}
    })

  });

  register('solid-pressure-cm2',{

    question:d=>
      `Una fuerza perpendicular de ${f(d.F)} N `+
      `actúa sobre un área de ${f(d.Acm)} cm². `+
      'Determine la presión en pascales.',

    solution:d=>[
      '1 cm² = 10⁻⁴ m²',
      `A = ${f(d.Acm)} × 10⁻⁴ m²`,
      `A ≈ ${C.intermediate(d.Acm*1e-4)} m²`,
      'P = F / A',
      `P = ${f(d.F)} / ${C.intermediate(d.Acm*1e-4)}`
    ].join('\n'),

    errors:d=>[
      d.F/d.Acm,
      d.F/(d.Acm*0.01),
      d.F/(d.Acm*0.001)
    ],

    figure:d=>({
      type:'normalPressure',
      data:{
        force:d.F,
        A:d.Acm*1e-4,
        displayArea:d.Acm,
        areaUnit:'cm²'
      }
    })

  });

  for(const maximum of [true,false]){

    const id = maximum
      ? 'contact-max-pressure'
      : 'contact-min-pressure';

    const adjective = maximum
      ? 'máxima'
      : 'mínima';

    const area = d=>
      (maximum?Math.min:Math.max)(
        d.a*d.b,
        d.a*d.h,
        d.b*d.h
      );

    register(id,{

      question:d=>
        `Un prisma rectangular de ${f(d.m)} kg `+
        `tiene dimensiones de ${f(d.a)} m, `+
        `${f(d.b)} m y ${f(d.h)} m. `+
        `Determine la presión ${adjective} `+
        'que puede ejercer al apoyarse sobre una de sus caras.'+
        H.gravity,

      solution:d=>[
        'A₁ = ab',
        `A₁ = (${f(d.a)})(${f(d.b)})`,
        `A₁ ≈ ${C.intermediate(d.a*d.b)} m²`,
        'A₂ = ah',
        `A₂ = (${f(d.a)})(${f(d.h)})`,
        `A₂ ≈ ${C.intermediate(d.a*d.h)} m²`,
        'A₃ = bh',
        `A₃ = (${f(d.b)})(${f(d.h)})`,
        `A₃ ≈ ${C.intermediate(d.b*d.h)} m²`,
        maximum
          ? 'Para maximizar P se selecciona el área menor.'
          : 'Para minimizar P se selecciona el área mayor.',
        `Área seleccionada ≈ ${C.intermediate(area(d))} m²`,
        'W = mg',
        `W = (${f(d.m)})(9,8)`,
        `W ≈ ${C.intermediate(d.m*g)} N`,
        'P = W / A',
        `P ≈ ${C.intermediate(d.m*g)} / ${C.intermediate(area(d))}`
      ].join('\n'),

      errors:d=>[
        d.m/area(d),
        d.m*g*area(d),
        d.m*g/
          (maximum?Math.max:Math.min)(
            d.a*d.b,d.a*d.h,d.b*d.h
          )
      ],

      figure:d=>({
        type:'pressureOrientations',
        data:{
          a:d.a,b:d.b,h:d.h,m:d.m
        }
      })

    });

  }

  register('contact-pressure-change',{

    question:d=>
      `Una fuerza perpendicular constante de ${f(d.F)} N `+
      `actúa inicialmente sobre un área de ${f(d.A1)} m². `+
      `Posteriormente, el área cambia a ${f(d.A2)} m². `+
      'Determine la variación de presión ΔP = P₂ − P₁.',

    solution:d=>[
      'P₁ = F / A₁',
      `P₁ = ${f(d.F)} / ${f(d.A1)}`,
      `P₁ ≈ ${C.intermediate(d.F/d.A1)} Pa`,
      'P₂ = F / A₂',
      `P₂ = ${f(d.F)} / ${f(d.A2)}`,
      `P₂ ≈ ${C.intermediate(d.F/d.A2)} Pa`,
      'ΔP = P₂ − P₁',
      `ΔP ≈ ${C.intermediate(d.F/d.A2)} − ${C.intermediate(d.F/d.A1)}`
    ].join('\n'),

    errors:d=>[
      d.F/d.A1-d.F/d.A2,
      d.F/d.A1+d.F/d.A2,
      d.F/d.A2
    ],

    figure:d=>({
      type:'compareContactAreas',
      data:{
        force:d.F,A1:d.A1,A2:d.A2
      }
    })

  });

  for(const surface of [true,false]){

    const id = surface
      ? 'oblique-surface-pressure'
      : 'oblique-normal-pressure';

    const reference = surface
      ? 'superficie'
      : 'normal a la superficie';

    const trig = surface
      ? 'sen'
      : 'cos';

    const component = d=>
      d.F*(surface?sin(d.angle):cos(d.angle));

    register(id,{

      question:d=>
        `Una fuerza de ${f(d.F)} N forma `+
        `un ángulo de ${f(d.angle)}° respecto a la ${reference}. `+
        `El área de contacto es de ${f(d.A)} m². `+
        'Determine la presión producida por la componente '+
        'perpendicular de la fuerza.',

      solution:d=>[
        `F⊥ = F ${trig}(θ)`,
        `F⊥ = ${f(d.F)} ${trig}(${f(d.angle)}°)`,
        `F⊥ ≈ ${C.intermediate(component(d))} N`,
        'P = F⊥ / A',
        `P ≈ ${C.intermediate(component(d))} / ${f(d.A)}`
      ].join('\n'),

      errors:d=>[
        d.F/d.A,
        d.F*(surface?cos(d.angle):sin(d.angle))/d.A,
        component(d)*d.A
      ],

      figure:d=>({
        type:'obliquePressure',
        data:{
          force:d.F,
          angle:d.angle,
          A:d.A,
          reference:surface?'surface':'normal'
        }
      })

    });

  }

  for(const down of [true,false]){

    const id = down
      ? 'oblique-down-pressure'
      : 'oblique-up-pressure';

    const direction = down
      ? 'hacia abajo'
      : 'hacia arriba';

    const sign = down ? '+' : '−';

    const normal = d=>
      Math.max(
        0,
        d.m*g+(down?1:-1)*d.F*sin(d.angle)
      );

    register(id,{

      question:d=>
        `Un cuerpo de ${f(d.m)} kg permanece `+
        'en contacto con una superficie horizontal, '+
        'sin aceleración vertical. '+
        `Se aplica una fuerza de ${f(d.F)} N, `+
        `inclinada ${f(d.angle)}° respecto a la horizontal, `+
        `${direction}. `+
        `El área de contacto es de ${f(d.A)} m². `+
        'Determine la presión ejercida sobre la superficie.'+
        H.gravity,

      solution:d=>[
        'W = mg',
        `W = (${f(d.m)})(9,8)`,
        `W ≈ ${C.intermediate(d.m*g)} N`,
        'Fᵧ = F sen(θ)',
        `Fᵧ = ${f(d.F)} sen(${f(d.angle)}°)`,
        `Fᵧ ≈ ${C.intermediate(d.F*sin(d.angle))} N`,
        'ΣFᵧ = 0',
        `N = W ${sign} Fᵧ`,
        `N ≈ ${C.intermediate(d.m*g)} ${sign} ${C.intermediate(d.F*sin(d.angle))}`,
        `N ≈ ${C.intermediate(normal(d))} N`,
        'P = N / A',
        `P ≈ ${C.intermediate(normal(d))} / ${f(d.A)}`
      ].join('\n'),

      errors:d=>[
        d.m*g/d.A,
        Math.abs(
          d.m*g-(down?1:-1)*d.F*sin(d.angle)
        )/d.A,
        normal(d)*d.A
      ],

      figure:d=>({
        type:'obliqueWeightPressure',
        data:{
          m:d.m,
          force:d.F,
          angle:d.angle,
          A:d.A,
          direction:down?'down':'up'
        }
      })

    });

  }

})();
