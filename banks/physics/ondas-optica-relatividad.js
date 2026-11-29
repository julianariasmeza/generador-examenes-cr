'use strict';

(() => {

  const U=window.STEMUndecimo;
  const {rand,pick,exact,f,numeric,conceptual}=U;

  const c=3e8;
  const h=6.626e-34;
  const vs=344;

  const positive=x=>U.positive(x);

  function add(id,topic,defaults,build){

    U.register(id,{
      topic,
      defaults,
      kind:'numeric',
      itemTypes:['sel','short','development'],

      generate(parameters){

        const d=parameters===undefined
          ?defaults()
          :{...parameters};

        const z=build(d);

        return {
          ...numeric(
            z.q,z.v,z.unit,z.s,
            z.w||[z.v*2,z.v/2,z.v*3],
            z.config||{}
          ),
          undecimoValue:z.v,
          undecimoParameters:d,
          ...(z.figure
            ?{undecimoFigure:z.figure}
            :{})
        };

      }

    });

  }

  function concept(id,topic,q,r,w,s){

    U.register(id,{
      topic,
      kind:'conceptual',
      itemTypes:['sel','short','development'],
      generate:()=>conceptual(q,r,w,s)
    });

  }

  // Generador de tres despejes de una relación.
  // Cada modelo muestra solamente los datos conocidos.

  function family(prefix,topic,context,variables,defaults,derive,rules){

    for(const [target,formula,calculate,substitute] of rules){

      add(
        prefix+'-'+target,
        topic,

        ()=>{

          const all=derive(defaults());

          return Object.fromEntries(
            Object.entries(all).filter(
              ([key])=>key!==target
            )
          );

        },

        d=>{

          const keys=Object.keys(variables)
            .filter(key=>key!==target);

          for(const key of keys){
            positive(d[key]);
          }

          const value=calculate(d);

          const given=keys.map(key=>

            `${variables[key][0]}: ${exact(d[key])} ${variables[key][1]}`

          ).join('; ');

          return {

            q:context+' Datos: '+given+
              '. Determine '+variables[target][0]+
              ' en '+variables[target][1]+'.',

            v:value,
            unit:variables[target][1],
            s:formula+'\n'+substitute(d)

          };

        }

      );

    }

  }

  // ==========================================
  // 330. ONDAS Y SONIDO: 30 MODELOS
  // ==========================================

  const waves='Características de las ondas';
  const sound='Ondas sonoras';
  const echo='Reflexión del sonido y eco';

  // 12 modelos de rapidez, frecuencia y longitud.

  for(const [id,topic,context] of [

    ['wave-general',waves,
      'Una onda periódica se propaga en un medio homogéneo.'],

    ['wave-water',waves,
      'Una onda periódica se propaga en la superficie del agua.'],

    ['wave-sound',sound,
      'Una onda sonora se propaga en un medio homogéneo.'],

    ['wave-rope',waves,
      'Una onda transversal se propaga por una cuerda.']

  ]){

    family(id,topic,context,

      {
        v:['la rapidez','m/s'],
        f:['la frecuencia','Hz'],
        L:['la longitud de onda','m']
      },

      ()=>({
        f:rand(2,20),
        L:rand(2,30)/10
      }),

      d=>({
        ...d,v:d.f*d.L
      }),

      [

        ['v','v = λf',
          d=>d.L*d.f,
          d=>`v = (${exact(d.L)})(${exact(d.f)})`],

        ['f','f = v/λ',
          d=>d.v/d.L,
          d=>`f = ${exact(d.v)}/${exact(d.L)}`],

        ['L','λ = v/f',
          d=>d.v/d.f,
          d=>`λ = ${exact(d.v)}/${exact(d.f)}`]

      ]

    );

  }

  // 3 modelos de frecuencia y cantidad de oscilaciones.

  family('wave-oscillations',waves,

    'Una fuente realiza oscilaciones periódicas.',

    {
      N:['la cantidad de oscilaciones','oscilaciones'],
      t:['el tiempo','s'],
      f:['la frecuencia','Hz']
    },

    ()=>({f:rand(2,20),t:rand(2,30)}),

    d=>({...d,N:d.f*d.t}),

    [

      ['N','N = ft',
        d=>d.f*d.t,
        d=>`N = (${exact(d.f)})(${exact(d.t)})`],

      ['t','t = N/f',
        d=>d.N/d.f,
        d=>`t = ${exact(d.N)}/${exact(d.f)}`],

      ['f','f = N/t',
        d=>d.N/d.t,
        d=>`f = ${exact(d.N)}/${exact(d.t)}`]

    ]

  );

  // 2 modelos de período y frecuencia.

  for(const target of ['period','frequency']){

    add('wave-'+target,waves,

      ()=>({x:rand(2,40)/10}),

      d=>({

        q:target==='period'
          ?`Una onda tiene frecuencia ${exact(d.x)} Hz. Determine su período.`
          :`Una onda tiene período ${exact(d.x)} s. Determine su frecuencia.`,

        v:1/positive(d.x),
        unit:target==='period'?'s':'Hz',

        s:target==='period'
          ?`T = 1/f\nT = 1/${exact(d.x)}`
          :`f = 1/T\nf = 1/${exact(d.x)}`

      })

    );

  }

  // 3 modelos de eco.

  family('wave-echo',echo,

    'Un pulso sonoro se refleja en una pared y regresa al punto de emisión.',

    {
      d:['la distancia a la pared','m'],
      t:['el tiempo total de ida y vuelta','s'],
      v:['la rapidez del sonido','m/s']
    },

    ()=>({
      v:vs,
      t:rand(2,30)/10
    }),

    d=>({...d,d:d.v*d.t/2}),

    [

      ['d','d = vt/2',
        d=>d.v*d.t/2,
        d=>`d = (${exact(d.v)})(${exact(d.t)})/2`],

      ['t','t = 2d/v',
        d=>2*d.d/d.v,
        d=>`t = 2(${exact(d.d)})/${exact(d.v)}`],

      ['v','v = 2d/t',
        d=>2*d.d/d.t,
        d=>`v = 2(${exact(d.d)})/${exact(d.t)}`]

    ]

  );

  // 2 modelos de longitud y cantidad de ondas.

  for(const target of ['distance','count']){

    add('wave-train-'+target,waves,

      ()=>({
        N:rand(2,20),
        L:rand(2,20)/10
      }),

      d=>({

        q:target==='distance'

          ?`Un tren contiene ${exact(d.N)} longitudes de onda completas, cada una de ${exact(d.L)} m. Determine su longitud total.`

          :`Un tren de ondas tiene longitud total ${exact(d.N*d.L)} m y longitud de onda ${exact(d.L)} m. Determine cuántas longitudes de onda completas contiene.`,

        v:target==='distance'
          ?positive(d.N)*positive(d.L)
          :positive(d.N),

        unit:target==='distance'?'m':'ondas',

        s:target==='distance'
          ?`d = Nλ\nd = (${exact(d.N)})(${exact(d.L)})`
          :`N = d/λ\nN = ${exact(d.N*d.L)}/${exact(d.L)}`

      })

    );

  }

  // 8 modelos conceptuales.

  const waveConcepts=[

    ['mechanical',
      '¿Qué necesita una onda mecánica para propagarse?',
      'Un medio material.',
      ['El vacío exclusivamente.',
       'Un campo eléctrico externo.',
       'Una fuente de luz.']],

    ['electromagnetic',
      '¿Cuál onda puede propagarse en el vacío?',
      'La luz visible.',
      ['El sonido.',
       'Una onda en una cuerda.',
       'Una onda sísmica S.']],

    ['longitudinal',
      'En una onda longitudinal, ¿cómo oscila el medio?',
      'Paralelamente a la propagación.',
      ['Perpendicularmente a la propagación.',
       'Sin desplazamiento de partículas.',
       'Siempre en círculos.']],

    ['transverse',
      'En una onda transversal, ¿cómo oscila el medio?',
      'Perpendicularmente a la propagación.',
      ['Paralelamente a la propagación.',
       'Sin oscilaciones.',
       'Siempre en la dirección del movimiento.']],

    ['amplitude',
      '¿Qué representa la amplitud de una onda?',
      'El máximo desplazamiento respecto del equilibrio.',
      ['La distancia entre dos crestas consecutivas.',
       'El número de oscilaciones por segundo.',
       'El tiempo de una oscilación.']],

    ['seismic-p',
      '¿Qué tipo de onda sísmica es la onda P?',
      'Longitudinal.',
      ['Transversal exclusivamente.',
       'Electromagnética.',
       'Luminosa.']],

    ['seismic-s',
      '¿Qué tipo de onda sísmica es la onda S?',
      'Transversal.',
      ['Longitudinal exclusivamente.',
       'Electromagnética.',
       'Luminosa.']],

    ['spectrum',
      '¿Cuál radiación tiene mayor frecuencia?',
      'Rayos gamma.',
      ['Ondas de radio.',
       'Microondas.',
       'Luz visible.']]

  ];

  for(const [id,q,r,w] of waveConcepts){

    concept(
      'wave-concept-'+id,
      'Clasificación y propiedades de las ondas',
      q,r,w,r
    );

  }

  // ==========================================
  // 331. OPTICA: 35 MODELOS
  // ==========================================

  const reflection='Reflexión de la luz';
  const mirror='Espejos planos';
  const refraction='Refracción de la luz';
  const snell='Ley de Snell';
  const critical='Reflexión interna total';

  // 5 modelos de reflexión.

  for(const target of [
    'reflected','incident','surface',
    'between','complement'
  ]){

    add('optics-reflection-'+target,reflection,

      ()=>({a:rand(10,80)}),

      d=>{

        const a=positive(d.a);

        if(a>=90){
          throw new Error('Ángulo inválido');
        }

        const cases={

          reflected:[
            `Un rayo incide sobre un espejo con un ángulo de ${exact(a)}° respecto de la normal. Determine el ángulo de reflexión.`,
            a,'θr = θi'
          ],

          incident:[
            `Un rayo se refleja formando ${exact(a)}° con la normal. Determine el ángulo de incidencia.`,
            a,'θi = θr'
          ],

          surface:[
            `Un rayo incidente forma ${exact(a)}° con la superficie del espejo. Determine el ángulo de reflexión respecto de la normal.`,
            90-a,`θr = 90° − ${exact(a)}°`
          ],

          between:[
            `Un rayo incide con ${exact(a)}° respecto de la normal. Determine el ángulo entre los rayos incidente y reflejado, medido desde el punto de incidencia.`,
            2*a,`θ = 2θi = 2(${exact(a)}°)`
          ],

          complement:[
            `El ángulo de incidencia es ${exact(a)}°. Determine el ángulo entre el rayo reflejado y la superficie del espejo.`,
            90-a,`α = 90° − ${exact(a)}°`
          ]

        };

        const [q,v,s]=cases[target];

        return {
          q,v,unit:'°',s,
          config:{
            min:0,
            max:target==='between'?180:90,
            scale:15
          },
          figure:{
            type:'optics-reflection',
            data:{a,target}
          }
        };

      }

    );

  }

  // 5 modelos de espejos planos.

  for(const target of [
    'image','object-image','observer-image',
    'object','movement'
  ]){

    add('optics-mirror-'+target,mirror,

      ()=>({
        d:rand(2,30)/10,
        observer:rand(2,30)/10,
        movement:rand(2,10)/10
      }),

      d=>{

        positive(d.d);
        positive(d.observer);
        positive(d.movement);

        const cases={

          image:[
            `Un objeto está a ${exact(d.d)} m delante de un espejo plano. Determine la distancia de su imagen al espejo.`,
            d.d,'|di| = do'
          ],

          'object-image':[
            `Un objeto está a ${exact(d.d)} m de un espejo plano. Determine la distancia entre el objeto y su imagen.`,
            2*d.d,`D = 2do = 2(${exact(d.d)})`
          ],

          'observer-image':[
            `Un objeto está a ${exact(d.d)} m de un espejo plano. Un observador está a ${exact(d.observer)} m delante del espejo, sobre la misma normal que pasa por el objeto. Determine la distancia del observador a la imagen.`,
            d.d+d.observer,
            `D = ${exact(d.d)} + ${exact(d.observer)}`
          ],

          object:[
            `La separación entre un objeto y su imagen en un espejo plano es ${exact(2*d.d)} m. Determine la distancia del objeto al espejo.`,
            d.d,`do = D/2 = ${exact(2*d.d)}/2`
          ],

          movement:[
            `Un objeto se aleja perpendicularmente ${exact(d.movement)} m de un espejo plano. ¿Cuánto aumenta la distancia entre el objeto y su imagen?`,
            2*d.movement,
            `ΔD = 2Δdo = 2(${exact(d.movement)})`
          ]

        };

        const [q,v,s]=cases[target];

        return {
          q,v,unit:'m',s,
          figure:{
            type:'plane-mirror',
            data:{...d,target}
          }
        };

      }

    );

  }

  // 6 modelos de índice de refracción y rapidez.

  for(const [id,medium] of [
    ['glass','un vidrio transparente'],
    ['liquid','un líquido transparente']
  ]){

    for(const target of ['speed','index','ratio']){

      add('optics-'+id+'-'+target,refraction,

        ()=>({n:rand(130,180)/100}),

        d=>{

          const n=positive(d.n);

          if(n<1){
            throw new Error('Índice fuera del modelo');
          }

          const v=c/n;

          const cases={

            speed:[
              `La luz se propaga por ${medium} de índice ${exact(n)}. Determine su rapidez.`,
              v,'m/s',
              `v = c/n\nv = (3 × 10⁸)/${exact(n)}`
            ],

            index:[
              `La rapidez de la luz en ${medium} es ${exact(v)} m/s. Determine su índice de refracción.`,
              n,'',
              `n = c/v\nn = (3 × 10⁸)/(${exact(v)})`
            ],

            ratio:[
              `El índice de refracción de ${medium} es ${exact(n)}. Determine cuántas veces es mayor la rapidez de la luz en el vacío que en ese medio.`,
              n,'','c/v = n'
            ]

          };

          const [q,value,unit,s]=cases[target];

          return {
            q:q+' Considere c = 3 × 10⁸ m/s.',
            v:value,unit,s
          };

        }

      );

    }

  }

  // 6 modelos de ley de Snell.

  const sin=a=>Math.sin(a*Math.PI/180);
  const asin=x=>Math.asin(x)*180/Math.PI;

  for(const layout of ['enter','exit']){

    for(const target of ['angle2','angle1','index2']){

      add('optics-snell-'+layout+'-'+target,snell,

        ()=>({

          n1:layout==='enter'?1:1.5,
          n2:layout==='enter'?1.5:1,
          a:rand(10,35)

        }),

        d=>{

          positive(d.n1);
          positive(d.n2);
          positive(d.a);

          if(d.a>=90){
            throw new Error('Ángulo inválido');
          }

          const ratio=d.n1*sin(d.a)/d.n2;

          if(ratio>=1){
            throw new Error('No hay refracción ordinaria');
          }

          const b=asin(ratio);

          const cases={

            angle2:[
              `Un rayo pasa de un medio de índice ${exact(d.n1)} a otro de índice ${exact(d.n2)}. El ángulo de incidencia es ${exact(d.a)}°. Determine el ángulo de refracción.`,
              b,'°',
              `θ₂ = arcsen(n₁ sen θ₁/n₂)\nθ₂ = arcsen[${exact(d.n1)} sen(${exact(d.a)}°)/${exact(d.n2)}]`
            ],

            angle1:[
              `Un rayo pasa de un medio de índice ${exact(d.n1)} a otro de índice ${exact(d.n2)}. El ángulo de refracción es ${exact(b)}°. Determine el ángulo de incidencia.`,
              d.a,'°',
              `θ₁ = arcsen(n₂ sen θ₂/n₁)\nθ₁ = arcsen[${exact(d.n2)} sen(${exact(b)}°)/${exact(d.n1)}]`
            ],

            index2:[
              `Un rayo pasa de un medio de índice ${exact(d.n1)} a otro de índice desconocido. Los ángulos de incidencia y refracción son ${exact(d.a)}° y ${exact(b)}°, respectivamente. Determine el segundo índice.`,
              d.n2,'',
              `n₂ = n₁ sen θ₁/sen θ₂\nn₂ = ${exact(d.n1)} sen(${exact(d.a)}°)/sen(${exact(b)}°)`
            ]

          };

          const [q,v,unit,s]=cases[target];

          return {
            q:q+' Los ángulos se miden respecto de la normal.',
            v,unit,
            s:'n₁ sen θ₁ = n₂ sen θ₂\n'+s,
            config:unit==='°'
              ?{min:0,max:90,scale:15}
              :{},
            figure:{
              type:'optics-refraction',
              data:{...d,b,target}
            }
          };

        }

      );

    }

  }

  // 3 modelos de ángulo crítico.

  for(const [id,n1,n2] of [
    ['glass-air',1.5,1],
    ['water-air',1.33,1],
    ['diamond-air',2.42,1]
  ]){

    add('optics-critical-'+id,critical,

      ()=>({n1,n2}),

      d=>{

        positive(d.n1);
        positive(d.n2);

        if(d.n1<=d.n2){
          throw new Error('No existe ángulo crítico');
        }

        return {

          q:`La luz pasa de un medio de índice ${exact(d.n1)} a otro de índice ${exact(d.n2)}. Determine el ángulo crítico.`,

          v:asin(d.n2/d.n1),
          unit:'°',

          s:`θc = arcsen(n₂/n₁)\nθc = arcsen(${exact(d.n2)}/${exact(d.n1)})`,

          config:{min:0,max:90,scale:15}

        };

      }

    );

  }

  // 3 modelos de longitud de onda.

  for(const target of ['medium','vacuum','index']){

    add('optics-wavelength-'+target,refraction,

      ()=>({
        L:rand(40,70)*10,
        n:rand(130,180)/100
      }),

      d=>{

        positive(d.L);
        positive(d.n);

        const L=d.L/d.n;

        const cases={

          medium:[
            `Una luz tiene longitud de onda ${exact(d.L)} nm en el vacío. Entra en un medio de índice ${exact(d.n)}. Determine su nueva longitud de onda.`,
            L,'nm',
            `λ = λ₀/n\nλ = ${exact(d.L)}/${exact(d.n)}`
          ],

          vacuum:[
            `Una luz tiene longitud de onda ${exact(L)} nm dentro de un medio de índice ${exact(d.n)}. Determine su longitud de onda en el vacío.`,
            d.L,'nm',
            `λ₀ = nλ\nλ₀ = (${exact(d.n)})(${exact(L)})`
          ],

          index:[
            `La longitud de onda de una luz en el vacío es ${exact(d.L)} nm y dentro de un medio es ${exact(L)} nm. Determine el índice del medio.`,
            d.n,'',
            `n = λ₀/λ\nn = ${exact(d.L)}/${exact(L)}`
          ]

        };

        const [q,v,unit,s]=cases[target];

        return {q,v,unit,s};

      }

    );

  }

  // 7 modelos conceptuales.

  const opticalConcepts=[

    ['virtual',
      '¿Cómo es la imagen de un objeto real en un espejo plano?',
      'Virtual, derecha y del mismo tamaño.',
      ['Real e invertida.',
       'Real y aumentada.',
       'Virtual e invertida.']],

    ['frequency',
      '¿Qué propiedad de la luz permanece constante al pasar entre dos medios transparentes estacionarios?',
      'La frecuencia.',
      ['La rapidez.',
       'La longitud de onda.',
       'El índice de refracción.']],

    ['normal',
      '¿Hacia dónde se desvía un rayo al entrar oblicuamente en un medio de mayor índice?',
      'Hacia la normal.',
      ['Se aleja de la normal.',
       'Siempre regresa al primer medio.',
       'Se vuelve perpendicular a la normal.']],

    ['away',
      'Si existe refracción al pasar a un medio de menor índice, ¿cómo se desvía un rayo oblicuo?',
      'Se aleja de la normal.',
      ['Se acerca a la normal.',
       'Siempre se refleja totalmente.',
       'No puede cambiar de dirección.']],

    ['total',
      '¿Cuándo ocurre reflexión interna total?',
      'Al pasar hacia un medio de menor índice con incidencia mayor que el ángulo crítico.',
      ['Al pasar hacia cualquier medio con incidencia normal.',
       'Al pasar siempre hacia un medio de mayor índice.',
       'Cuando ambos índices son iguales.']],

    ['dispersion',
      '¿Qué explica la separación de colores de la luz blanca en un prisma?',
      'La dispersión.',
      ['La gravitación.',
       'La electrización.',
       'La inducción magnética.']],

    ['normal-incidence',
      'Un rayo incide perpendicularmente sobre una superficie transparente. ¿Cómo se propaga el rayo transmitido?',
      'Sin desviación angular.',
      ['Paralelo a la superficie.',
       'Siempre en sentido contrario.',
       'Con frecuencia necesariamente doble.']]

  ];

  for(const [id,q,r,w] of opticalConcepts){

    concept(
      'optics-concept-'+id,
      'Propiedades de la luz',
      q,r,w,r
    );

  }

  // ==========================================
  // 332. RELATIVIDAD Y FISICA MODERNA: 25
  // ==========================================

  const relativity='Relatividad especial';
  const modern='Física cuántica y fotones';

  function gamma(b){

    if(!Number.isFinite(b)||b<0||b>=1){
      throw new Error('Rapidez relativista inválida');
    }

    return 1/Math.sqrt((1-b)*(1+b));

  }

  // 3 modelos de factor de Lorentz.

  for(const target of ['gamma','speed','ratio']){

    add('relativity-lorentz-'+target,relativity,

      ()=>({b:rand(30,95)/100}),

      d=>{

        const g=gamma(d.b);

        const cases={

          gamma:[
            `Una nave se mueve con rapidez ${exact(d.b)}c. Determine el factor de Lorentz.`,
            g,'',
            `γ = 1/√(1 − β²)\nγ = 1/√[1 − (${exact(d.b)})²]`
          ],

          speed:[
            `Una partícula tiene factor de Lorentz ${exact(g)}. Determine su rapidez.`,
            d.b*c,'m/s',
            `v = c√(1 − 1/γ²)\nv = (3 × 10⁸)√[1 − 1/(${exact(g)})²]`
          ],

          ratio:[
            `Una partícula se mueve con rapidez ${exact(d.b*c)} m/s. Determine la razón entre su rapidez y la rapidez de la luz.`,
            d.b,'',
            `β = v/c\nβ = ${exact(d.b*c)}/(3 × 10⁸)`
          ]

        };

        const [q,v,unit,s]=cases[target];

        return {
          q:q+' Considere c = 3 × 10⁸ m/s.',
          v,unit,s
        };

      }

    );

  }

  // 3 modelos de dilatación temporal.

  for(const target of ['observed','proper','speed']){

    add('relativity-time-'+target,
      'Dilatación del tiempo',

      ()=>({
        b:rand(30,95)/100,
        t0:rand(2,30)
      }),

      d=>{

        const g=gamma(d.b);
        const t0=positive(d.t0);
        const t=g*t0;

        const cases={

          observed:[
            `Un reloj viaja con rapidez ${exact(d.b)}c. Entre dos eventos registrados por el reloj transcurren ${exact(t0)} s de tiempo propio. Determine el intervalo medido en el sistema respecto del cual se mueve.`,
            t,'s',
            `Δt = γΔt₀\nΔt = ${exact(t0)}/√[1 − (${exact(d.b)})²]`
          ],

          proper:[
            `Un reloj se mueve con rapidez ${exact(d.b)}c. Un observador de otro sistema inercial mide ${exact(t)} s entre dos eventos ocurridos en el reloj. Determine el tiempo propio.`,
            t0,'s',
            `Δt₀ = Δt√(1 − β²)\nΔt₀ = (${exact(t)})√[1 − (${exact(d.b)})²]`
          ],

          speed:[
            `Un reloj registra un intervalo propio de ${exact(t0)} s, mientras otro sistema inercial mide ${exact(t)} s entre esos mismos eventos. Determine la rapidez relativa.`,
            d.b*c,'m/s',
            `v = c√[1 − (Δt₀/Δt)²]\nv = (3 × 10⁸)√[1 − (${exact(t0)}/${exact(t)})²]`
          ]

        };

        const [q,v,unit,s]=cases[target];

        return {q,v,unit,s};

      }

    );

  }

  // 3 modelos de contracción longitudinal.

  for(const target of ['observed','proper','speed']){

    add('relativity-length-'+target,
      'Contracción de la longitud',

      ()=>({
        b:rand(30,95)/100,
        L0:rand(10,100)*10
      }),

      d=>{

        const g=gamma(d.b);
        const L0=positive(d.L0);
        const L=L0/g;

        const cases={

          observed:[
            `Una nave tiene longitud propia ${exact(L0)} m y se mueve longitudinalmente con rapidez ${exact(d.b)}c. Determine su longitud medida desde el sistema externo.`,
            L,'m',
            `L = L₀√(1 − β²)\nL = (${exact(L0)})√[1 − (${exact(d.b)})²]`
          ],

          proper:[
            `Una nave se mueve longitudinalmente con rapidez ${exact(d.b)}c. Desde el sistema externo se mide una longitud de ${exact(L)} m. Determine su longitud propia.`,
            L0,'m',
            `L₀ = L/√(1 − β²)\nL₀ = ${exact(L)}/√[1 − (${exact(d.b)})²]`
          ],

          speed:[
            `Un objeto tiene longitud propia ${exact(L0)} m. Otro sistema inercial mide ${exact(L)} m en la dirección del movimiento. Determine la rapidez relativa.`,
            d.b*c,'m/s',
            `v = c√[1 − (L/L₀)²]\nv = (3 × 10⁸)√[1 − (${exact(L)}/${exact(L0)})²]`
          ]

        };

        const [q,v,unit,s]=cases[target];

        return {q,v,unit,s};

      }

    );

  }

  // 4 modelos de masa y energía.

  for(const target of ['rest','mass','total','kinetic']){

    add('relativity-energy-'+target,
      'Equivalencia entre masa y energía',

      ()=>({
        m:rand(2,30)/1000,
        b:rand(30,95)/100
      }),

      d=>{

        const m=positive(d.m);
        const g=gamma(d.b);
        const E0=m*c*c;

        const cases={

          rest:[
            `Un cuerpo tiene masa en reposo ${exact(m)} kg. Determine su energía en reposo.`,
            E0,'J',
            `E₀ = mc²\nE₀ = (${exact(m)})(3 × 10⁸)²`
          ],

          mass:[
            `Un cuerpo tiene energía en reposo ${exact(E0)} J. Determine su masa.`,
            m,'kg',
            `m = E₀/c²\nm = ${exact(E0)}/(3 × 10⁸)²`
          ],

          total:[
            `Una partícula de masa en reposo ${exact(m)} kg se mueve con rapidez ${exact(d.b)}c. Determine su energía relativista total.`,
            g*E0,'J',
            `E = γmc²\nE = (${exact(m)})(3 × 10⁸)²/√[1 − (${exact(d.b)})²]`
          ],

          kinetic:[
            `Una partícula de masa en reposo ${exact(m)} kg se mueve con rapidez ${exact(d.b)}c. Determine su energía cinética relativista.`,
            (g-1)*E0,'J',
            `K = (γ − 1)mc²\nK = [1/√(1 − (${exact(d.b)})²) − 1](${exact(m)})(3 × 10⁸)²`
          ]

        };

        const [q,v,unit,s]=cases[target];

        return {q,v,unit,s};

      }

    );

  }

  // 2 modelos de composición de velocidades.

  for(const direction of [1,-1]){

    add(
      'relativity-velocity-'+
        (direction===1?'same':'opposite'),

      'Composición relativista de velocidades',

      ()=>({
        a:rand(40,90)/100,
        b:rand(10,30)/100
      }),

      d=>{

        gamma(d.a);
        gamma(d.b);

        const b=direction*d.b;
        const v=(d.a+b)/(1+d.a*b)*c;

        return {

          q:`Una nave se mueve a ${exact(d.a)}c respecto de la Tierra. Desde ella se lanza una partícula con rapidez ${exact(d.b)}c respecto de la nave, en ${direction===1?'el mismo sentido':'sentido contrario'} al movimiento de la nave. Determine la componente de velocidad respecto de la Tierra, tomando positivo el movimiento de la nave.`,

          v,unit:'m/s',

          s:`u = (u′ + v)/(1 + u′v/c²)\nu = [((${exact(b)}) + (${exact(d.a)}))/(1 + (${exact(b)})(${exact(d.a)}))]c`,

          config:{signed:true,min:-c,max:c}

        };

      }

    );

  }

  // 3 modelos de energía de fotones.

  for(const target of ['energy','frequency','wavelength']){

    add('quantum-photon-'+target,modern,

      ()=>({L:rand(40,70)*10}),

      d=>{

        const L=positive(d.L)*1e-9;
        const frequency=c/L;
        const E=h*frequency;

        const cases={

          energy:[
            `Un fotón tiene longitud de onda ${exact(d.L)} nm en el vacío. Determine su energía.`,
            E,'J',
            `E = hc/λ\nE = (6,626 × 10⁻³⁴)(3 × 10⁸)/(${f(L)})`
          ],

          frequency:[
            `Un fotón tiene energía ${exact(E)} J. Determine su frecuencia.`,
            frequency,'Hz',
            `f = E/h\nf = (${exact(E)})/(6,626 × 10⁻³⁴)`
          ],

          wavelength:[
            `Un fotón tiene energía ${exact(E)} J. Determine su longitud de onda en el vacío.`,
            L,'m',
            `λ = hc/E\nλ = (6,626 × 10⁻³⁴)(3 × 10⁸)/(${exact(E)})`
          ]

        };

        const [q,v,unit,s]=cases[target];

        return {
          q:q+' Considere h = 6,626 × 10⁻³⁴ J·s y c = 3 × 10⁸ m/s.',
          v,unit,s
        };

      }

    );

  }

  // 3 modelos de De Broglie.

  for(const target of ['wavelength','momentum','speed']){

    add('quantum-debroglie-'+target,
      'Dualidad onda-partícula',

      ()=>({
        m:9.109e-31,
        v:rand(2,20)*10000
      }),

      d=>{

        const m=positive(d.m);
        const v=positive(d.v);

        if(v>=0.01*c){
          throw new Error('Rapidez fuera del modelo clásico');
        }

        const p=m*v;
        const L=h/p;

        const cases={

          wavelength:[
            `Una partícula de masa ${exact(m)} kg se mueve con rapidez ${exact(v)} m/s. Determine su longitud de onda de De Broglie.`,
            L,'m',
            `λ = h/(mv)\nλ = (6,626 × 10⁻³⁴)/[(${exact(m)})(${exact(v)})]`
          ],

          momentum:[
            `Una partícula tiene longitud de onda de De Broglie ${exact(L)} m. Determine la magnitud de su momento lineal.`,
            p,'kg·m/s',
            `p = h/λ\np = (6,626 × 10⁻³⁴)/(${exact(L)})`
          ],

          speed:[
            `Una partícula de masa ${exact(m)} kg tiene longitud de onda de De Broglie ${exact(L)} m. Determine su rapidez mediante la aproximación no relativista.`,
            v,'m/s',
            `v = h/(mλ)\nv = (6,626 × 10⁻³⁴)/[(${exact(m)})(${exact(L)})]`
          ]

        };

        const [q,value,unit,s]=cases[target];

        return {
          q:q+' Considere h = 6,626 × 10⁻³⁴ J·s.',
          v:value,unit,s
        };

      }

    );

  }

  // 4 modelos conceptuales.

  const modernConcepts=[

    ['light-speed',
      '¿Cómo es la rapidez de la luz en el vacío para observadores inerciales?',
      'Tiene el mismo valor para todos.',
      ['Depende de la rapidez de la fuente.',
       'Depende de la masa del observador.',
       'Siempre se suma clásicamente a la rapidez del observador.']],

    ['proper-time',
      '¿Qué es el tiempo propio entre dos eventos?',
      'El intervalo medido por un reloj presente en ambos eventos.',
      ['El intervalo medido exclusivamente desde la Tierra.',
       'El intervalo de mayor duración en cualquier sistema.',
       'Un intervalo independiente de los eventos.']],

    ['proper-length',
      '¿En qué sistema se mide la longitud propia de un objeto?',
      'En el sistema donde el objeto está en reposo.',
      ['En el sistema donde se mueve más rápidamente.',
       'Exclusivamente en la Tierra.',
       'En cualquier sistema con idéntico resultado.']],

    ['duality',
      '¿Qué expresa la dualidad onda-partícula?',
      'Que la materia y la radiación presentan propiedades ondulatorias y corpusculares.',
      ['Que solamente la luz presenta propiedades físicas.',
       'Que las partículas carecen de momento.',
       'Que todas las ondas necesitan un medio material.']]

  ];

  for(const [id,q,r,w] of modernConcepts){

    concept(
      'modern-concept-'+id,
      'Conceptos de física moderna',
      q,r,w,r
    );

  }

})();
