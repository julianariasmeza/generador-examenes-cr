'use strict';

(() => {
  const U = window.STEMUndecimo;
  const {k,e} = U.constants;
  const {rand,pick,numeric,conceptual,f} = U;

  const topic = 'Ley de Coulomb';
  const K = ' Considere k = 9 × 10⁹ N·m²/C².';
  const sign = () => pick([-1,1]);

  const chargeUnits = {
    'µC':1e-6,
    'nC':1e-9,
    'mC':1e-3
  };

  function force(q1,q2,r){
    U.finite(q1);
    U.finite(q2);
    return k*Math.abs(q1*q2)/U.positive(r)**2;
  }

  function registerNumeric(id,topic,defaults,calculate,build){

    U.register(id,{
      topic,
      defaults,
      calculate,
      kind:'numeric',
      itemTypes:['sel','short','development'],

      generate(parameters){

        const d = parameters === undefined
          ? defaults()
          : {...parameters};

        const value = calculate(d);
        const z = build(d,value);

        return {
          ...z,
          undecimoParameters:{...d},
          undecimoValue:value
        };
      }
    });
  }

  // 5 modelos conceptuales.

  const concepts = [
    {
      id:'charge-like',
      q:'¿Qué ocurre entre dos cargas eléctricas puntuales del mismo signo?',
      r:'Se repelen.',
      w:['Se atraen.','Se neutralizan a distancia.',
         'No ejercen fuerzas entre sí.'],
      s:'Las cargas eléctricas del mismo signo se repelen.'
    },
    {
      id:'charge-opposite',
      q:'¿Qué ocurre entre dos cargas eléctricas puntuales de signos contrarios?',
      r:'Se atraen.',
      w:['Se repelen.','No interactúan.',
         'Pierden automáticamente su carga.'],
      s:'Las cargas eléctricas de signos contrarios se atraen.'
    },
    {
      id:'charge-electrons-gain',
      q:'Un cuerpo inicialmente neutro gana electrones. ¿Cuál es su carga final?',
      r:'Negativa.',
      w:['Positiva.','Nula.','Necesariamente alterna.'],
      s:'Los electrones poseen carga negativa.'
    },
    {
      id:'charge-electrons-loss',
      q:'Un cuerpo inicialmente neutro pierde electrones. ¿Cuál es su carga final?',
      r:'Positiva.',
      w:['Negativa.','Nula.','Indeterminada.'],
      s:'Al perder electrones queda un exceso de carga positiva.'
    },
    {
      id:'charge-action-reaction',
      q:'Dos cargas puntuales de diferente magnitud interactúan eléctricamente. ¿Cómo son las fuerzas mutuas?',
      r:'De igual magnitud y sentidos opuestos.',
      w:['Mayor sobre la carga de menor magnitud.',
         'Mayor sobre la carga de mayor magnitud.',
         'De igual magnitud y sentido.'],
      s:'Por la tercera ley de Newton, las fuerzas mutuas tienen igual magnitud y sentidos opuestos.'
    }
  ];

  for(const c of concepts){
    U.register(c.id,{
      topic:'Cargas eléctricas y electrización',
      kind:'conceptual',
      itemTypes:['sel','short','development'],
      generate:()=>conceptual(c.q,c.r,c.w,c.s)
    });
  }

  // 9 modelos: fuerza, carga y distancia.
  // Tres escalas de carga para cada incógnita.

  for(const unit of ['µC','nC','mC']){

    const scale = chargeUnits[unit];
    const suffix = {
      'µC':'micro',
      'nC':'nano',
      'mC':'mili'
    }[unit];

    const defaults = ()=>({
      q1:sign()*rand(2,15),
      q2:sign()*rand(2,15),
      r:rand(10,80)
    });

    function values(d){
      U.positive(Math.abs(d.q1));
      U.positive(Math.abs(d.q2));
      U.positive(d.r);
      return {
        a:d.q1*scale,
        b:d.q2*scale,
        r:d.r/100
      };
    }

    registerNumeric(
      'coulomb-force-'+suffix,
      topic,
      defaults,
      d=>{
        const v=values(d);
        return force(v.a,v.b,v.r);
      },
      (d,result)=>{
        const v=values(d);

        return numeric(
          `Dos cargas puntuales de ${f(d.q1)} ${unit} y ${f(d.q2)} ${unit} están separadas ${f(d.r)} cm en el vacío. Calcule la magnitud de la fuerza eléctrica.`+K,
          result,'N',
          `F = k|q₁q₂|/r²\nF = (9 × 10⁹)|(${f(v.a)})(${f(v.b)})|/(${f(v.r)})²`,
          [
            k*Math.abs(v.a*v.b)/v.r,
            k*Math.abs(v.a*v.b)*v.r**2,
            force(v.a,v.b,d.r)
          ]
        );
      }
    );

    registerNumeric(
      'coulomb-charge-'+suffix,
      topic,
      ()=>({
        q1:rand(2,15),
        F:rand(2,20)*k*scale**2,
        r:rand(10,80)
      }),
      d=>U.positive(d.F)*(U.positive(d.r)/100)**2/
        (k*U.positive(d.q1)*scale**2),

      (d,result)=>numeric(
        `Una carga puntual de ${f(d.q1)} ${unit} experimenta una fuerza eléctrica de ${U.exact(d.F)} N debido a otra carga situada a ${f(d.r)} cm en el vacío. Determine la magnitud de la segunda carga en ${unit}.`+K,
        result,unit,
        `|q₂| = Fr²/(k|q₁|)\n|q₂| = (${U.exact(d.F)})(${f(d.r/100)})²/[(9 × 10⁹)(${f(d.q1*scale)})]\nConvierta de C a ${unit}\n|q₂|`,
        [
          result/(d.r/100),
          result/scale,
          result*(d.r/100)**2
        ]
      )
    );

    registerNumeric(
      'coulomb-distance-'+suffix,
      topic,
      ()=>({
        q1:rand(2,15),
        q2:rand(2,15),
        F:rand(2,20)*k*scale**2
      }),
      d=>Math.sqrt(
        k*U.positive(d.q1)*U.positive(d.q2)*scale**2/
        U.positive(d.F)
      ),

      (d,result)=>numeric(
        `Dos cargas puntuales de magnitudes ${f(d.q1)} ${unit} y ${f(d.q2)} ${unit} ejercen entre sí una fuerza de ${U.exact(d.F)} N en el vacío. Determine su separación en metros.`+K,
        result,'m',
        `r = √(k|q₁q₂|/F)\nr = √[(9 × 10⁹)(${f(d.q1*scale)})(${f(d.q2*scale)})/(${U.exact(d.F)})]`,
        [
          result**2,
          result*100,
          result/2
        ]
      )
    );
  }

  // 6 modelos de proporcionalidad.

  const variations = [
    ['distance-double',1,1,2],
    ['distance-triple',1,1,3],
    ['distance-half',1,1,0.5],
    ['charge-double',2,1,1],
    ['both-charges',2,3,1],
    ['combined',2,3,2]
  ];

  for(const [id,a,b,c] of variations){

    registerNumeric(
      'coulomb-ratio-'+id,
      'Proporcionalidad de la fuerza eléctrica',
      ()=>({F:rand(3,30)}),
      d=>U.positive(d.F)*a*b/c**2,

      (d,result)=>numeric(
        `Dos cargas puntuales ejercen una fuerza eléctrica inicial de ${f(d.F)} N. La primera carga cambia a ${f(a)} veces su magnitud inicial, la segunda a ${f(b)} veces y la separación a ${f(c)} veces la inicial. Determine la nueva magnitud de la fuerza.`,
        result,'N',
        `F₂ = F₁(a·b)/c²\nF₂ = (${f(d.F)})(${f(a)})(${f(b)})/(${f(c)})²`,
        [
          d.F*a*b/c,
          d.F*a*b*c**2,
          d.F*c**2/(a*b)
        ]
      )
    );
  }

})();
