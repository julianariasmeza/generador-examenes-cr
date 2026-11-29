'use strict';

(() => {

  const B = window.STEMPhysicsBank;
  const H = window.STEMHydrostaticsBank;

  const {rand,pick} = B;
  const {numeric,g,convert} = H;

  const F = H.formulas;
  const G = H.geometry;

  const d = n => B.fmt(n);

  const ideal =
    ' Considere un sistema hidráulico ideal, con pistones a la misma altura.';

  function figure(z,data){

    return {
      ...z,
      hydrostaticsData:{
        type:'hydraulicPress',
        data
      }
    };

  }

  const models = [

    // ======================================
    // P01: PRINCIPIO DE PASCAL
    // ======================================

    ()=>{

      return B.item(

        'Según el principio de Pascal, ¿cómo se transmite un incremento de presión aplicado a un líquido confinado en equilibrio?',

        'Se transmite íntegramente en todas las direcciones.',

        'El incremento de presión aplicado al líquido confinado se transmite sin disminución a todos sus puntos.',

        [
          'Se transmite únicamente hacia abajo.',
          'Disminuye necesariamente al aumentar la distancia.',
          'Se transmite únicamente hacia el pistón de mayor área.'
        ]

      );

    },

    // ======================================
    // P02: VENTAJA MECANICA
    // ======================================

    ()=>{

      const n = rand(2,20);

      return figure(

        B.item(

          `En una prensa hidráulica ideal, el área del pistón grande es ${n} veces el área del pistón pequeño. ¿Cómo se relacionan las magnitudes de las fuerzas de salida y entrada en equilibrio?`,

          `La fuerza de salida es ${n} veces la fuerza de entrada.`,

          'F₁/A₁ = F₂/A₂. Por tanto, F₂/F₁ = A₂/A₁.',

          [
            'Las fuerzas son iguales.',
            `La fuerza de salida es 1/${n} de la fuerza de entrada.`,
            `La fuerza de salida es ${n*n} veces la fuerza de entrada.`
          ]

        ),

        {
          areaRatio:n
        }

      );

    },

    // ======================================
    // P03: FUERZA DE SALIDA
    // ======================================

    ()=>{

      const A1 = rand(1,5)/100;
      const ratio = rand(5,30);
      const A2 = A1*ratio;

      const F1 = rand(5,40)*10;

      const F2 = F.pascalForce(F1,A1,A2);

      return figure(

        numeric(

          `Una prensa hidráulica tiene un pistón pequeño de área ${d(A1)} m² y un pistón grande de área ${d(A2)} m². Se aplica una fuerza de ${F1} N sobre el pistón pequeño. Determine la fuerza de salida.`+ideal,

          F2,

          'N',

          `F₁/A₁ = F₂/A₂; F₂ = F₁A₂/A₁ = ${F1} × ${d(A2)}/${d(A1)}`,

          [
            F1*A1/A2,
            F1,
            F1*A2
          ]

        ),

        {
          A1,A2,F1,
          unknown:'F2'
        }

      );

    },

    // ======================================
    // P04: FUERZA DE ENTRADA
    // ======================================

    ()=>{

      const A1 = rand(1,5)/100;
      const ratio = rand(5,30);
      const A2 = A1*ratio;

      const F1 = rand(5,40)*10;
      const F2 = F1*ratio;

      return figure(

        numeric(

          `Una prensa hidráulica debe producir una fuerza de salida de ${F2} N. Las áreas de los pistones pequeño y grande son ${d(A1)} m² y ${d(A2)} m², respectivamente. Determine la fuerza de entrada.`+ideal,

          F.pascalForce(F2,A2,A1),

          'N',

          `F₁ = F₂A₁/A₂ = ${F2} × ${d(A1)}/${d(A2)}`,

          [
            F2*A2/A1,
            F2,
            F2*A1
          ]

        ),

        {
          A1,A2,F2,
          unknown:'F1'
        }

      );

    },

    // ======================================
    // P05: AREA DEL PISTON GRANDE
    // ======================================

    ()=>{

      const A1 = rand(1,5)/100;

      const F1 = rand(5,40)*10;
      const ratio = rand(5,30);
      const F2 = F1*ratio;

      return figure(

        numeric(

          `Una prensa hidráulica debe producir una fuerza de salida de ${F2} N. La fuerza de entrada es ${F1} N y el área del pistón pequeño es ${d(A1)} m². Determine el área del pistón grande.`+ideal,

          F.pascalArea(F1,A1,F2),

          'm²',

          `A₂ = F₂A₁/F₁ = ${F2} × ${d(A1)}/${F1}`,

          [
            F1*A1/F2,
            A1,
            F2/F1
          ]

        ),

        {
          A1,F1,F2,
          unknown:'A2'
        }

      );

    },

    // ======================================
    // P06: AREA DEL PISTON PEQUEÑO
    // ======================================

    ()=>{

      const A1 = rand(1,5)/100;
      const ratio = rand(5,30);
      const A2 = A1*ratio;

      const F1 = rand(5,40)*10;
      const F2 = F1*ratio;

      return figure(

        numeric(

          `Una prensa hidráulica produce una fuerza de salida de ${F2} N cuando se aplica una fuerza de entrada de ${F1} N. El pistón grande tiene un área de ${d(A2)} m². Determine el área del pistón pequeño.`+ideal,

          F.pascalArea(F2,A2,F1),

          'm²',

          `A₁ = F₁A₂/F₂ = ${F1} × ${d(A2)}/${F2}`,

          [
            F2*A2/F1,
            A2,
            F1/F2
          ]

        ),

        {
          A2,F1,F2,
          unknown:'A1'
        }

      );

    },

    // ======================================
    // P07: ELEVADOR HIDRAULICO
    // ======================================

    ()=>{

      const m = rand(10,25)*100;

      const A1 = rand(1,3)/100;
      const ratio = rand(20,50);
      const A2 = A1*ratio;

      const W = m*g;

      return figure(

        numeric(

          `Un elevador hidráulico sostiene un automóvil de ${m} kg. El pistón pequeño tiene un área de ${d(A1)} m² y el grande un área de ${d(A2)} m². Determine la fuerza mínima que debe aplicarse sobre el pistón pequeño para sostener el automóvil en equilibrio. Desprecie el peso de la plataforma.`+ideal+H.gravity,

          F.pascalForce(W,A2,A1),

          'N',

          `W = mg = ${m} × 9,8; F₁ = WA₁/A₂ = ${d(W)} × ${d(A1)}/${d(A2)}`,

          [
            m*A1/A2,
            W*A2/A1,
            W
          ]

        ),

        {
          A1,A2,m,
          vehicle:true,
          unknown:'F1'
        }

      );

    },

    // ======================================
    // P08: PISTONES CIRCULARES
    // ======================================

    ()=>{

      const r1 = rand(2,6);
      const ratio = rand(2,5);
      const r2 = r1*ratio;

      const F1 = rand(5,30)*10;

      const A1 = G.circle(r1);
      const A2 = G.circle(r2);

      return figure(

        numeric(

          `Una prensa hidráulica tiene pistones circulares de radios ${r1} cm y ${r2} cm. Sobre el pistón pequeño se aplica una fuerza de ${F1} N. Determine la fuerza de salida.`+ideal,

          F.pascalForce(F1,A1,A2),

          'N',

          `A₁ = πr₁²; A₂ = πr₂²; F₂ = F₁(r₂/r₁)² = ${F1} × (${r2}/${r1})²`,

          [
            F1*r2/r1,
            F1*(r1/r2)**2,
            F1
          ]

        ),

        {
          r1,r2,
          radiusUnit:'cm',
          F1,
          unknown:'F2'
        }

      );

    },

    // ======================================
    // P09: DESPLAZAMIENTO DE PISTONES
    // ======================================

    ()=>{

      const A1 = rand(10,50);
      const ratio = rand(4,20);
      const A2 = A1*ratio;

      const d1 = rand(20,100);

      return figure(

        numeric(

          `Un sistema hidráulico ideal contiene un líquido incompresible. Las áreas de los pistones pequeño y grande son ${A1} cm² y ${A2} cm², respectivamente. Si el pistón pequeño desciende ${d1} cm, determine cuánto asciende el pistón grande.`,

          F.hydraulicDisplacement(A1,d1,A2),

          'cm',

          `A₁d₁ = A₂d₂; d₂ = A₁d₁/A₂ = ${A1} × ${d1}/${A2}`,

          [
            d1*A2/A1,
            d1,
            d1/A2
          ]

        ),

        {
          A1:convert(A1,'area','cm²','m²'),
          A2:convert(A2,'area','cm²','m²'),
          displayA1:A1,
          displayA2:A2,
          areaUnit:'cm²',
          d1,
          displacementUnit:'cm',
          unknown:'d2'
        }

      );

    },

    // ======================================
    // P10: CONSERVACION DEL TRABAJO
    // ======================================

    ()=>{

      const F1 = rand(10,50)*10;
      const ratio = rand(4,12);
      const F2 = F1*ratio;

      const d1 = rand(4,20)/10;

      const W = F1*d1;

      return figure(

        numeric(

          `En un sistema hidráulico ideal sin pérdidas, una fuerza de entrada constante de ${F1} N desplaza el pistón pequeño ${d(d1)} m. El pistón grande ejerce una fuerza constante de ${F2} N. Determine el desplazamiento del pistón grande. Suponga que no hay cambios netos de energía almacenada en el sistema.`,

          W/F2,

          'm',

          `W₁ = W₂; F₁d₁ = F₂d₂; d₂ = ${F1} × ${d(d1)}/${F2}`,

          [
            F2*d1/F1,
            W,
            d1
          ]

        ),

        {
          F1,F2,d1,
          displacementUnit:'m',
          unknown:'d2'
        }

      );

    }

  ];

  const topic = 'Principio de Pascal';

  B.register(
    topic,
    ()=>pick(models)()
  );

  window.STEMPascalModels = Object.freeze({

    [topic]:Object.freeze([...models])

  });

})();
