'use strict';

(() => {

  const U=window.STEMUndecimo;
  const {mu0,e}=U.constants;
  const {rand,pick,f,exact,numeric,conceptual}=U;

  const constant=
    ' Considere µ₀ = 4π × 10⁻⁷ T·m/A.';

  function add(id,topic,defaults,build,kind='numeric'){

    U.register(id,{
      topic,
      defaults,
      kind,
      itemTypes:['sel','short','development'],

      generate(parameters){

        const d=parameters===undefined
          ?defaults()
          :{...parameters};

        return {
          ...build(d),
          undecimoParameters:d
        };

      }

    });

  }

  function num(q,v,unit,s,wrong=[],config={}){

    return {
      ...numeric(q,v,unit,s,wrong,config),
      undecimoValue:v
    };

  }

  function figure(z,type,data){

    return {
      ...z,
      undecimoFigure:{type,data:{...data}}
    };

  }

  function pos(d,...keys){

    keys.forEach(k=>U.positive(d[k],k));

  }

  // 5 modelos conceptuales.

  const concepts=[

    [
      'poles-like',
      '¿Qué ocurre entre dos polos magnéticos del mismo tipo?',
      'Se repelen.',
      ['Se atraen.','Se neutralizan.','No interactúan.'],
      'Los polos magnéticos iguales se repelen.'
    ],

    [
      'poles-opposite',
      '¿Qué ocurre entre un polo norte y un polo sur?',
      'Se atraen.',
      ['Se repelen.','No interactúan.','Desaparecen.'],
      'Los polos magnéticos opuestos se atraen.'
    ],

    [
      'magnet-cut',
      '¿Qué ocurre al dividir un imán permanente en dos partes?',
      'Cada parte conserva un polo norte y un polo sur.',
      [
        'Se obtiene un polo norte aislado.',
        'Se obtiene un polo sur aislado.',
        'Se elimina necesariamente todo magnetismo.'
      ],
      'Cada fragmento constituye un nuevo dipolo magnético.'
    ],

    [
      'field-lines',
      'Fuera de un imán permanente, ¿cuál es el sentido convencional de las líneas del campo magnético?',
      'Del polo norte al polo sur.',
      [
        'Del polo sur al polo norte.',
        'Siempre verticalmente hacia arriba.',
        'Siempre horizontalmente hacia la derecha.'
      ],
      'Las líneas salen del polo norte y entran en el polo sur.'
    ],

    [
      'current-field',
      '¿Qué produce una corriente eléctrica constante en un conductor?',
      'Un campo magnético alrededor del conductor.',
      [
        'La desaparición de todo campo magnético.',
        'Un campo gravitatorio como único efecto.',
        'Un campo magnético necesariamente uniforme.'
      ],
      'Las cargas en movimiento generan un campo magnético.'
    ]

  ];

  for(const [id,q,r,w,s] of concepts){

    add(
      'magnetic-'+id,
      'Conceptos de magnetismo',
      ()=>({}),
      ()=>conceptual(q,r,w,s),
      'conceptual'
    );

  }

  // 8 modelos de conductor rectilíneo.

  for(const [suffix,unit,scale] of [
    ['cm','cm',0.01],
    ['mm','mm',0.001]
  ]){

    for(const target of [
      'field','current','distance','ratio'
    ]){

      add(
        'magnetic-wire-'+suffix+'-'+target,
        'Campo magnético de un conductor rectilíneo',

        ()=>({
          I:rand(2,30),
          r:rand(2,20),
          factor:rand(2,5)
        }),

        d=>{

          pos(d,'I','r','factor');

          const r=d.r*scale;
          const B=mu0*d.I/(2*Math.PI*r);

          const base=
            'Un conductor rectilíneo ideal, muy largo, se encuentra en el vacío. ';

          let z;

          if(target==='field'){

            z=num(
              base+`Transporta ${exact(d.I)} A. Determine el campo magnético a ${exact(d.r)} ${unit}.`+constant,
              B,'T',
              `B = µ₀I/(2πr)\nB = (4π × 10⁻⁷)(${exact(d.I)})/(2π × ${exact(r)})`,
              [B*r,B*2,B/2]
            );

          }else if(target==='current'){

            z=num(
              base+`A ${exact(d.r)} ${unit}, el campo tiene magnitud ${exact(B)} T. Determine la corriente.`+constant,
              d.I,'A',
              `I = 2πrB/µ₀\nI = 2π(${exact(r)})(${exact(B)})/(4π × 10⁻⁷)`,
              [d.I*2,d.I/2,d.I*100]
            );

          }else if(target==='distance'){

            z=num(
              base+`Transporta ${exact(d.I)} A y produce un campo de ${exact(B)} T. Determine la distancia al conductor en metros.`+constant,
              r,'m',
              `r = µ₀I/(2πB)\nr = (4π × 10⁻⁷)(${exact(d.I)})/[2π(${exact(B)})]`,
              [r*100,r/2,r*2]
            );

          }else{

            z=num(
              `Un conductor rectilíneo muy largo produce un campo de ${exact(B)} T. Si la distancia al conductor se multiplica por ${exact(d.factor)} sin cambiar la corriente, determine el nuevo campo.`,
              B/d.factor,'T',
              `B₂ = B₁/n\nB₂ = ${exact(B)}/${exact(d.factor)}`,
              [B*d.factor,B/d.factor**2,B]
            );

          }

          return figure(z,'magnetic-wire',{
            ...d,unit,target
          });

        }

      );

    }

  }

  // 7 modelos de espiras y bobinas circulares.

  for(const target of [
    'field','current','radius','turns',
    'diameter','current-ratio','radius-ratio'
  ]){

    add(
      'magnetic-loop-'+target,
      'Campo magnético de espiras y bobinas',

      ()=>({
        N:rand(10,100),
        I:rand(2,15),
        r:rand(5,40),
        factor:rand(2,5)
      }),

      d=>{

        pos(d,'N','I','r','factor');

        if(!Number.isInteger(d.N)){
          throw new Error('Número de espiras inválido');
        }

        const r=d.r/100;
        const B=mu0*d.N*d.I/(2*r);

        const base=
          'Una bobina circular ideal de espiras muy próximas se encuentra en el vacío. ';

        let q,v,unit,s;

        if(target==='field'){

          q=`Tiene ${d.N} espiras, radio ${exact(d.r)} cm y corriente ${exact(d.I)} A. Determine el campo en su centro.`;
          v=B;
          unit='T';
          s=`B = µ₀NI/(2r)\nB = (4π × 10⁻⁷)(${d.N})(${exact(d.I)})/[2(${exact(r)})]`;

        }else if(target==='current'){

          q=`Tiene ${d.N} espiras y radio ${exact(d.r)} cm. Su campo central es ${exact(B)} T. Determine la corriente.`;
          v=d.I;
          unit='A';
          s=`I = 2rB/(µ₀N)\nI = 2(${exact(r)})(${exact(B)})/[(4π × 10⁻⁷)(${d.N})]`;

        }else if(target==='radius'){

          q=`Tiene ${d.N} espiras, corriente ${exact(d.I)} A y campo central ${exact(B)} T. Determine su radio en metros.`;
          v=r;
          unit='m';
          s=`r = µ₀NI/(2B)\nr = (4π × 10⁻⁷)(${d.N})(${exact(d.I)})/[2(${exact(B)})]`;

        }else if(target==='turns'){

          q=`Tiene radio ${exact(d.r)} cm, corriente ${exact(d.I)} A y campo central ${exact(B)} T. Determine aproximadamente su número de espiras.`;
          v=d.N;
          unit='espiras';
          s=`N = 2rB/(µ₀I)\nN = 2(${exact(r)})(${exact(B)})/[(4π × 10⁻⁷)(${exact(d.I)})]`;

        }else if(target==='diameter'){

          q=`Tiene ${d.N} espiras, diámetro ${exact(2*d.r)} cm y corriente ${exact(d.I)} A. Determine el campo central.`;
          v=B;
          unit='T';
          s=`B = µ₀NI/D\nB = (4π × 10⁻⁷)(${d.N})(${exact(d.I)})/${exact(2*r)}`;

        }else if(target==='current-ratio'){

          q=`Su campo central inicial es ${exact(B)} T. La corriente se multiplica por ${d.factor}, sin modificar su geometría. Determine el nuevo campo.`;
          v=B*d.factor;
          unit='T';
          s=`B₂ = nB₁\nB₂ = (${d.factor})(${exact(B)})`;

        }else{

          q=`Su campo central inicial es ${exact(B)} T. El radio se multiplica por ${d.factor}, manteniendo corriente y número de espiras. Determine el nuevo campo.`;
          v=B/d.factor;
          unit='T';
          s=`B₂ = B₁/n\nB₂ = ${exact(B)}/${d.factor}`;

        }

        return figure(
          num(base+q+constant,v,unit,s,[v*2,v/2,v*3]),
          'magnetic-loop',
          {...d,target}
        );

      }

    );

  }

  // 6 modelos de solenoides.

  for(const target of [
    'field','current','length','turns',
    'density','ratio'
  ]){

    add(
      'magnetic-solenoid-'+target,
      'Campo magnético de solenoides',

      ()=>({
        N:rand(5,30)*100,
        I:rand(2,10),
        L:rand(20,90),
        factor:rand(2,5)
      }),

      d=>{

        pos(d,'N','I','L','factor');

        if(!Number.isInteger(d.N)){
          throw new Error('Número de espiras inválido');
        }

        const L=d.L/100;
        const B=mu0*d.N*d.I/L;

        const base=
          'Un solenoide ideal muy largo tiene núcleo de aire. ';

        let q,v,unit,s;

        if(target==='field'){

          q=`Tiene ${d.N} espiras, longitud ${exact(d.L)} cm y corriente ${exact(d.I)} A. Determine su campo interior.`;
          v=B;
          unit='T';
          s=`B = µ₀NI/L\nB = (4π × 10⁻⁷)(${d.N})(${exact(d.I)})/${exact(L)}`;

        }else if(target==='current'){

          q=`Tiene ${d.N} espiras, longitud ${exact(d.L)} cm y campo interior ${exact(B)} T. Determine la corriente.`;
          v=d.I;
          unit='A';
          s=`I = BL/(µ₀N)\nI = (${exact(B)})(${exact(L)})/[(4π × 10⁻⁷)(${d.N})]`;

        }else if(target==='length'){

          q=`Tiene ${d.N} espiras, corriente ${exact(d.I)} A y campo interior ${exact(B)} T. Determine su longitud en metros.`;
          v=L;
          unit='m';
          s=`L = µ₀NI/B\nL = (4π × 10⁻⁷)(${d.N})(${exact(d.I)})/${exact(B)}`;

        }else if(target==='turns'){

          q=`Tiene longitud ${exact(d.L)} cm, corriente ${exact(d.I)} A y campo interior ${exact(B)} T. Determine aproximadamente su número de espiras.`;
          v=d.N;
          unit='espiras';
          s=`N = BL/(µ₀I)\nN = (${exact(B)})(${exact(L)})/[(4π × 10⁻⁷)(${exact(d.I)})]`;

        }else if(target==='density'){

          q=`Tiene ${d.N} espiras distribuidas en ${exact(d.L)} cm. Determine el número de espiras por metro.`;
          v=d.N/L;
          unit='m⁻¹';
          s=`n = N/L\nn = ${d.N}/${exact(L)}`;

        }else{

          q=`Su campo inicial es ${exact(B)} T. El número de espiras se multiplica por ${d.factor} sin modificar longitud ni corriente. Determine el nuevo campo.`;
          v=B*d.factor;
          unit='T';
          s=`B₂ = nB₁\nB₂ = (${d.factor})(${exact(B)})`;

        }

        return figure(
          num(base+q+constant,v,unit,s,[v*2,v/2,v*3]),
          'magnetic-solenoid',
          {...d,target}
        );

      }

    );

  }

  // 7 modelos de regla de la mano derecha.

  const axes={

    derecha:[1,0,0],
    izquierda:[-1,0,0],
    arriba:[0,1,0],
    abajo:[0,-1,0],
    saliente:[0,0,1],
    entrante:[0,0,-1]

  };

  const directions=Object.keys(axes);

  function cross(a,b){

    return [
      a[1]*b[2]-a[2]*b[1],
      a[2]*b[0]-a[0]*b[2],
      a[0]*b[1]-a[1]*b[0]
    ];

  }

  function direction(v){

    return directions.find(
      key=>axes[key].every((n,i)=>n===v[i])
    );

  }

  const directionCases=[

    ['derecha','arriba',1],
    ['arriba','derecha',1],
    ['derecha','entrante',1],
    ['arriba','saliente',1],
    ['izquierda','arriba',-1],
    ['abajo','entrante',-1],
    ['saliente','derecha',-1]

  ];

  directionCases.forEach(([velocity,field,charge],i)=>{

    add(
      'magnetic-right-hand-'+(i+1),
      'Regla de la mano derecha',

      ()=>({velocity,field,charge}),

      d=>{

        if(!axes[d.velocity]||!axes[d.field]){
          throw new Error('Dirección inválida');
        }

        if(![-1,1].includes(d.charge)){
          throw new Error('Signo inválido');
        }

        const v=cross(
          axes[d.velocity],
          axes[d.field]
        ).map(x=>x*d.charge);

        const answer=direction(v);

        if(!answer){
          throw new Error('Vectores no perpendiculares');
        }

        return figure(

          conceptual(
            `Una partícula de carga ${d.charge>0?'positiva':'negativa'} tiene velocidad en dirección ${d.velocity} y entra en un campo magnético en dirección ${d.field}. Determine el sentido de la fuerza magnética. Entrante significa hacia dentro de la página y saliente hacia fuera.`,
            answer,
            directions.filter(x=>x!==answer),
            'F⃗ = q(v⃗ × B⃗). '+
            (d.charge>0
              ?'Se aplica la regla de la mano derecha.'
              :'Se invierte el sentido obtenido con la mano derecha.')+
            ' Resultado: '+answer+'.'
          ),

          'magnetic-directions',d

        );

      },

      'conceptual'

    );

  });

  // 5 modelos de fuerza sobre cargas móviles.

  for(const target of [
    'force','charge','velocity','field','parallel'
  ]){

    add(
      'magnetic-particle-'+target,
      'Fuerza magnética sobre cargas móviles',

      ()=>({
        q:rand(2,20),
        v:rand(2,30)*1000,
        B:rand(2,20)/100,
        angle:pick([30,45,60,90])
      }),

      d=>{

        pos(d,'q','v','B');

        const q=d.q*1e-6;

        const sn=U.sin(d.angle);

        if(d.angle<=0||d.angle>=180){
          throw new Error('Ángulo inválido');
        }

        const F=q*d.v*d.B*sn;

        let question,value,unit,s;

        const base=
          `Una partícula se mueve en un campo magnético uniforme. `;

        if(target==='force'){

          question=`Su carga tiene magnitud ${exact(d.q)} µC, rapidez ${exact(d.v)} m/s y campo ${exact(d.B)} T. El ángulo entre velocidad y campo es ${exact(d.angle)}°. Determine la magnitud de la fuerza.`;
          value=F;
          unit='N';
          s=`F = |q|vB sen θ\nF = (${f(q)})(${exact(d.v)})(${exact(d.B)})sen(${exact(d.angle)}°)`;

        }else if(target==='charge'){

          question=`Su rapidez es ${exact(d.v)} m/s, campo ${exact(d.B)} T y ángulo ${exact(d.angle)}°. La fuerza tiene magnitud ${exact(F)} N. Determine la magnitud de la carga en µC.`;
          value=d.q;
          unit='µC';
          s=`|q| = F/(vB sen θ)\n|q| = ${exact(F)}/[(${exact(d.v)})(${exact(d.B)})sen(${exact(d.angle)}°)]\nConvierta a µC\n|q|`;

        }else if(target==='velocity'){

          question=`Su carga tiene magnitud ${exact(d.q)} µC, campo ${exact(d.B)} T y ángulo ${exact(d.angle)}°. La fuerza tiene magnitud ${exact(F)} N. Determine la rapidez.`;
          value=d.v;
          unit='m/s';
          s=`v = F/(|q|B sen θ)\nv = ${exact(F)}/[(${f(q)})(${exact(d.B)})sen(${exact(d.angle)}°)]`;

        }else if(target==='field'){

          question=`Su carga tiene magnitud ${exact(d.q)} µC, rapidez ${exact(d.v)} m/s y ángulo ${exact(d.angle)}°. La fuerza tiene magnitud ${exact(F)} N. Determine el campo.`;
          value=d.B;
          unit='T';
          s=`B = F/(|q|v sen θ)\nB = ${exact(F)}/[(${f(q)})(${exact(d.v)})sen(${exact(d.angle)}°)]`;

        }else{

          question=`Su carga tiene magnitud ${exact(d.q)} µC y rapidez ${exact(d.v)} m/s. Se mueve paralelamente al campo de ${exact(d.B)} T. Determine la magnitud de la fuerza magnética.`;
          value=0;
          unit='N';
          s='F = |q|vB sen 0°\nF';

        }

        return num(
          base+question,value,unit,s,
          [value*2,value/2,F],
          {scale:F}
        );

      }

    );

  }

  // 5 modelos de fuerza sobre conductores.

  for(const target of [
    'force','current','length','field','perpendicular'
  ]){

    add(
      'magnetic-conductor-'+target,
      'Fuerza magnética sobre conductores',

      ()=>({
        I:rand(2,20),
        L:rand(10,80),
        B:rand(2,20)/100,
        angle:pick([30,45,60,90])
      }),

      d=>{

        pos(d,'I','L','B');

        const L=d.L/100;

        const angle=target==='perpendicular'
          ?90:d.angle;

        if(angle<=0||angle>=180){
          throw new Error('Ángulo inválido');
        }

        const F=d.B*d.I*L*U.sin(angle);

        let q,v,unit,s;

        if(target==='force'||target==='perpendicular'){

          q=`Un conductor recto de ${exact(d.L)} cm transporta ${exact(d.I)} A en un campo uniforme de ${exact(d.B)} T. Forma un ángulo de ${exact(angle)}° con el campo. Determine la magnitud de la fuerza magnética.`;
          v=F;
          unit='N';
          s=`F = BIL sen θ\nF = (${exact(d.B)})(${exact(d.I)})(${exact(L)})sen(${exact(angle)}°)`;

        }else if(target==='current'){

          q=`Un conductor de ${exact(d.L)} cm forma ${exact(angle)}° con un campo uniforme de ${exact(d.B)} T y experimenta una fuerza de ${exact(F)} N. Determine la corriente.`;
          v=d.I;
          unit='A';
          s=`I = F/(BL sen θ)\nI = ${exact(F)}/[(${exact(d.B)})(${exact(L)})sen(${exact(angle)}°)]`;

        }else if(target==='length'){

          q=`Un conductor recto transporta ${exact(d.I)} A y forma ${exact(angle)}° con un campo uniforme de ${exact(d.B)} T. Experimenta una fuerza de ${exact(F)} N. Determine la longitud del conductor dentro del campo, en metros.`;
          v=L;
          unit='m';
          s=`L = F/(BI sen θ)\nL = ${exact(F)}/[(${exact(d.B)})(${exact(d.I)})sen(${exact(angle)}°)]`;

        }else{

          q=`Un conductor de ${exact(d.L)} cm transporta ${exact(d.I)} A. Forma ${exact(angle)}° con un campo magnético uniforme y experimenta una fuerza de ${exact(F)} N. Determine el campo.`;
          v=d.B;
          unit='T';
          s=`B = F/(IL sen θ)\nB = ${exact(F)}/[(${exact(d.I)})(${exact(L)})sen(${exact(angle)}°)]`;

        }

        return num(q,v,unit,s,[v*2,v/2,v*3]);

      }

    );

  }

  // 2 modelos de inducción electromagnética.

  add(
    'magnetic-induction-emf',
    'Inducción electromagnética',

    ()=>({
      N:rand(10,100),
      flux:rand(2,20)/1000,
      t:rand(2,20)/10
    }),

    d=>{

      pos(d,'N','flux','t');

      const emf=d.N*d.flux/d.t;

      return num(
        `Una bobina de ${d.N} espiras experimenta una variación de flujo magnético por espira de magnitud ${exact(d.flux)} Wb durante ${exact(d.t)} s. Determine la magnitud de la fuerza electromotriz media inducida.`,
        emf,'V',
        `|ε| = N|ΔΦ|/Δt\n|ε| = (${d.N})(${exact(d.flux)})/${exact(d.t)}`,
        [emf*d.t,emf/d.N,emf*2]
      );

    }

  );

  add(
    'magnetic-induction-lenz',
    'Inducción electromagnética',
    ()=>({}),

    ()=>conceptual(
      'Según la ley de Lenz, ¿cómo actúa el campo magnético asociado a una corriente inducida?',
      'Se opone a la variación de flujo que la produce.',
      [
        'Refuerza siempre la variación de flujo.',
        'Elimina necesariamente todo campo externo.',
        'Es independiente de la variación del flujo.'
      ],
      'La ley de Lenz establece el sentido de la inducción de acuerdo con la conservación de la energía.'
    ),

    'conceptual'
  );

})();
