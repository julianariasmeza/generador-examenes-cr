'use strict';

(() => {

  const U = window.STEMUndecimo;
  const {k} = U.constants;
  const {rand,pick,numeric,conceptual,f,exact} = U;

  const K = ' Considere k = 9 × 10⁹ N·m²/C².';
  const sign = () => pick([-1,1]);
  const charge = () => sign()*rand(2,20);

  function add(id,topic,defaults,build,kind='numeric'){

    U.register(id,{
      topic,
      defaults,
      kind,
      itemTypes:['sel','short','development'],

      generate(parameters){

        const d = parameters === undefined
          ? defaults()
          : {...parameters};

        return {
          ...build(d),
          undecimoParameters:{...d}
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
      undecimoFigure:{
        type,
        data:{...data}
      }
    };

  }

  function field(q,r){

    return k*Math.abs(U.finite(q))/
      U.positive(r)**2;

  }

  function fieldVector(q,x,y){

    const r=U.positive(Math.hypot(x,y));
    const a=-k*U.finite(q)*1e-6/r**3;

    return U.vector(a*x,a*y);

  }

  const point='Campo eléctrico de una carga puntual';
  const net='Campo eléctrico resultante';
  const force='Fuerza eléctrica en un campo eléctrico';

  // 6 modelos de magnitud y despejes.

  for(const [suffix,unit,scale] of [
    ['micro','µC',1e-6],
    ['nano','nC',1e-9]
  ]){

    add('field-magnitude-'+suffix,point,

      ()=>({q:charge(),r:rand(10,90)}),

      d=>{

        const r=U.positive(d.r)/100;
        const q=U.finite(d.q)*scale;
        const E=field(q,r);

        return figure(num(
          `Una carga puntual de ${exact(d.q)} ${unit} se encuentra en el vacío. Determine la magnitud del campo eléctrico a ${exact(d.r)} cm de ella.`+K,
          E,'N/C',
          `E = k|q|/r²\nE = (9 × 10⁹)(${f(Math.abs(q))})/(${exact(r)})²`,
          [E*r,E*r**2,E/10000]
        ),'point-electric-field',{
          q:d.q,unit,r
        });

      }
    );

    add('field-charge-'+suffix,point,

      ()=>({
        E:rand(10,90)*100,
        r:rand(10,80)
      }),

      d=>{

        const r=U.positive(d.r)/100;
        const E=U.positive(d.E);
        const q=E*r*r/k/scale;

        return num(
          `A ${exact(d.r)} cm de una carga puntual en el vacío, el campo eléctrico tiene una magnitud de ${exact(E)} N/C. Determine la magnitud de la carga en ${unit}.`+K,
          q,unit,
          `|q| = Er²/k\n|q| = (${exact(E)})(${exact(r)})²/(9 × 10⁹)\nConvierta de C a ${unit}\n|q|`,
          [q*r,q/r,q*scale]
        );

      }
    );

    add('field-distance-'+suffix,point,

      ()=>({
        q:rand(2,20),
        E:rand(10,90)*100
      }),

      d=>{

        const q=U.positive(d.q)*scale;
        const E=U.positive(d.E);
        const r=Math.sqrt(k*q/E);

        return num(
          `Una carga puntual de magnitud ${exact(d.q)} ${unit} produce un campo eléctrico de ${exact(E)} N/C en el vacío. ¿A qué distancia se encuentra el punto considerado?`+K,
          r,'m',
          `r = √(k|q|/E)\nr = √[(9 × 10⁹)(${f(q)})/${exact(E)}]`,
          [r*r,r*100,r/2]
        );

      }
    );

  }

  // 2 modelos de dirección del campo.

  for(const polarity of [1,-1]){

    add(
      'field-direction-'+(polarity>0?'positive':'negative'),
      point,

      ()=>({
        q:polarity*rand(2,20)
      }),

      d=>{

        if(!d.q) throw new Error('Carga nula');

        const answer=d.q>0
          ? 'Se aleja de la carga.'
          : 'Se dirige hacia la carga.';

        return conceptual(
          `Una carga puntual de ${exact(d.q)} µC genera un campo eléctrico. ¿Cuál es el sentido del campo respecto de la carga?`,
          answer,
          [
            'Se aleja de la carga.',
            'Se dirige hacia la carga.',
            'Es tangente a una circunferencia.',
            'El campo es nulo en todos los puntos.'
          ].filter(x=>x!==answer),
          'El campo eléctrico sale de las cargas positivas y entra en las negativas.'
        );

      },'conceptual'
    );

  }

  // 2 modelos de proporcionalidad.

  add('field-distance-ratio',point,

    ()=>({E:rand(2,20)*100,m:pick([2,3,4])}),

    d=>num(
      `El campo eléctrico inicial de una carga puntual es ${exact(d.E)} N/C. Si la distancia se multiplica por ${exact(d.m)}, ¿cuál es la nueva magnitud del campo?`,
      U.positive(d.E)/U.positive(d.m)**2,
      'N/C',
      `E₂ = E₁/m²\nE₂ = ${exact(d.E)}/${exact(d.m)}²`,
      [d.E/d.m,d.E*d.m,d.E*d.m*d.m]
    )
  );

  add('field-charge-ratio',point,

    ()=>({E:rand(2,20)*100,m:pick([2,3,4])}),

    d=>num(
      `Un campo eléctrico tiene una magnitud inicial de ${exact(d.E)} N/C. Si la magnitud de la carga fuente se multiplica por ${exact(d.m)} sin cambiar la distancia, determine el nuevo campo.`,
      U.positive(d.E)*U.positive(d.m),
      'N/C',
      `E₂ = mE₁\nE₂ = (${exact(d.m)})(${exact(d.E)})`,
      [d.E/d.m,d.E*d.m*d.m,d.E]
    )
  );

  // 8 modelos de campo eléctrico resultante.

  function defaults(layout){

    const a=rand(2,8)/10;
    const b=rand(2,8)/10;

    return {
      q1:charge(),
      q2:charge(),
      x1:layout==='between'?-a:a,
      y1:0,
      x2:layout==='between'?b:
        layout==='outside'?a+b:
        layout==='orthogonal'?0:-a,
      y2:layout==='orthogonal'||layout==='oblique'
        ?sign()*b:0
    };

  }

  function netData(d){

    if(d.x1===d.x2 && d.y1===d.y2){
      throw new Error('Cargas coincidentes');
    }

    const a=fieldVector(d.q1,d.x1,d.y1);
    const b=fieldVector(d.q2,d.x2,d.y2);
    const v=U.sumVectors(a,b);

    const q=
      `En el vacío, una carga q₁ = ${exact(d.q1)} µC está en (${exact(d.x1)}; ${exact(d.y1)}) m y otra carga q₂ = ${exact(d.q2)} µC está en (${exact(d.x2)}; ${exact(d.y2)}) m. Considere el punto P en el origen. `;

    const s=[
      'E⃗ᵢ = −kqᵢr⃗ᵢ/|r⃗ᵢ|³',
      'Convierta las cargas a C.',
      `E⃗₁ ≈ (${f(a.x)}; ${f(a.y)}) N/C`,
      `E⃗₂ ≈ (${f(b.x)}; ${f(b.y)}) N/C`,
      'E⃗R = E⃗₁ + E⃗₂',
      `Ex ≈ ${f(v.x)} N/C`,
      `Ey ≈ ${f(v.y)} N/C`
    ].join('\n');

    return {q,s,v,a,b};

  }

  for(const [id,layout,target] of [

    ['between-magnitude','between','magnitude'],
    ['between-x','between','x'],
    ['outside-magnitude','outside','magnitude'],
    ['outside-x','outside','x'],
    ['orthogonal-magnitude','orthogonal','magnitude'],
    ['orthogonal-x','orthogonal','x'],
    ['orthogonal-y','orthogonal','y'],
    ['oblique-magnitude','oblique','magnitude']

  ]){

    add('field-net-'+id,net,

      ()=>defaults(layout),

      d=>{

        const {q,s,v,a,b}=netData(d);

        const value=v[target];

        const prompts={
          magnitude:'Determine la magnitud del campo eléctrico resultante en P.',
          x:'Determine la componente horizontal del campo eléctrico resultante en P.',
          y:'Determine la componente vertical del campo eléctrico resultante en P.'
        };

        const expressions={
          magnitude:'ER = √(Ex² + Ey²)',
          x:'Ex',
          y:'Ey'
        };

        return figure(num(
          q+prompts[target]+K,
          value,'N/C',
          s+'\n'+expressions[target],
          [
            a.magnitude+b.magnitude,
            Math.abs(a.magnitude-b.magnitude),
            a.magnitude,
            b.magnitude
          ],
          {signed:target!=='magnitude'}
        ),'electric-field-sources',d);

      }
    );

  }

  // 2 modelos de campo nulo entre cargas.

  for(const target of ['left','right']){

    add('field-zero-'+target,net,

      ()=>({
        q1:rand(2,15),
        q2:rand(2,15),
        L:rand(20,90)/100
      }),

      d=>{

        const a=Math.sqrt(U.positive(d.q1));
        const b=Math.sqrt(U.positive(d.q2));
        const L=U.positive(d.L);

        const x=L*a/(a+b);
        const value=target==='left'?x:L-x;

        return figure(num(
          `Dos cargas puntuales positivas de ${exact(d.q1)} µC y ${exact(d.q2)} µC están separadas ${exact(L)} m. Determine la distancia desde la ${target==='left'?'primera':'segunda'} carga hasta el punto situado entre ambas donde el campo eléctrico resultante es nulo.`,
          value,'m',
          [
            'E₁ = E₂',
            'kq₁/x² = kq₂/(L − x)²',
            'x = L√q₁/(√q₁ + √q₂)',
            `x ≈ ${f(x)} m`,
            target==='left'?'d = x':'d = L − x'
          ].join('\n'),
          [L/2,L-value,value/2],
          {min:0,max:L}
        ),'electric-field-zero',d);

      }
    );

  }

  // 5 modelos de fuerza sobre una carga.

  add('field-force-magnitude',force,

    ()=>({q:charge(),E:rand(10,90)*100}),

    d=>{

      const E=U.positive(d.E);
      const q=Math.abs(U.finite(d.q))*1e-6;
      const F=q*E;

      return num(
        `Una carga de ${exact(d.q)} µC se coloca en un campo eléctrico uniforme de magnitud ${exact(E)} N/C. Calcule la magnitud de la fuerza eléctrica.`,
        F,'N',
        `F = |q|E\nF = (${f(q)})(${exact(E)})`,
        [F*1e6,q/E,E/q]
      );

    }
  );

  add('field-force-charge',force,

    ()=>({
      F:rand(2,90)/1000,
      E:rand(10,90)*100
    }),

    d=>{

      const q=U.positive(d.F)/
        U.positive(d.E)*1e6;

      return num(
        `Una partícula experimenta una fuerza eléctrica de magnitud ${exact(d.F)} N en un campo uniforme de ${exact(d.E)} N/C. Determine la magnitud de su carga en µC.`,
        q,'µC',
        `|q| = F/E\n|q| = ${exact(d.F)}/${exact(d.E)}\nConvierta de C a µC\n|q|`,
        [q*1e-6,q*2,q/2]
      );

    }
  );

  add('field-force-intensity',force,

    ()=>({
      F:rand(2,90)/1000,
      q:rand(2,20)
    }),

    d=>{

      const q=U.positive(d.q)*1e-6;
      const E=U.positive(d.F)/q;

      return num(
        `Una carga de magnitud ${exact(d.q)} µC experimenta una fuerza eléctrica de ${exact(d.F)} N. Determine la magnitud del campo eléctrico.`,
        E,'N/C',
        `E = F/|q|\nE = ${exact(d.F)}/${f(q)}`,
        [E/1e6,E*2,E/2]
      );

    }
  );

  for(const polarity of [1,-1]){

    add(
      'field-force-direction-'+
        (polarity>0?'positive':'negative'),
      force,

      ()=>({
        q:polarity*rand(2,20),
        direction:pick([
          'derecha','izquierda','arriba','abajo'
        ])
      }),

      d=>{

        if(!d.q) throw new Error('Carga nula');

        const opposite={
          derecha:'izquierda',
          izquierda:'derecha',
          arriba:'abajo',
          abajo:'arriba'
        };

        if(!Object.hasOwn(opposite,d.direction)){
          throw new Error('Dirección inválida');
        }

        const answer=d.q>0
          ?d.direction
          :opposite[d.direction];

        return figure(conceptual(
          `Una carga de ${exact(d.q)} µC se encuentra en un campo eléctrico uniforme dirigido hacia ${d.direction==='derecha'||d.direction==='izquierda'?'la ':''}${d.direction}. ¿Hacia dónde actúa la fuerza eléctrica?`,
          answer,
          Object.keys(opposite).filter(x=>x!==answer),
          d.q>0
            ?'La fuerza sobre una carga positiva tiene el mismo sentido que el campo.'
            :'La fuerza sobre una carga negativa tiene sentido opuesto al campo.'
        ),'uniform-electric-field',d);

      },'conceptual'
    );

  }

})();
