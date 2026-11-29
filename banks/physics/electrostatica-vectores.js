'use strict';

(() => {

  const U = window.STEMUndecimo;
  const {k} = U.constants;
  const {rand,pick,f,numeric,conceptual} = U;

  const K = ' Considere k = 9 × 10⁹ N·m²/C².';
  const sign = () => pick([-1,1]);

  const signedCharge = () => sign()*rand(2,15);

  function forceVector(q0,q,x,y){

    U.finite(q0);
    U.finite(q);

    const r = U.positive(Math.hypot(x,y));

    // Cargas en µC y coordenadas en metros.
    const factor = -k*q0*q*1e-12/r**3;

    return U.vector(
      factor*x,
      factor*y
    );

  }

  function resultant(d){

    return U.sumVectors(
      forceVector(d.q0,d.q1,d.x1,d.y1),
      forceVector(d.q0,d.q2,d.x2,d.y2)
    );

  }

  function direction(v){

    if(v.x===0 && v.y===0) return 'Fuerza nula';

    if(v.y===0){
      return v.x>0 ? 'Hacia la derecha' : 'Hacia la izquierda';
    }

    if(v.x===0){
      return v.y>0 ? 'Hacia arriba' : 'Hacia abajo';
    }

    if(v.x>0 && v.y>0) return 'Primer cuadrante';
    if(v.x<0 && v.y>0) return 'Segundo cuadrante';
    if(v.x<0 && v.y<0) return 'Tercer cuadrante';

    return 'Cuarto cuadrante';

  }

  function statement(d){

    return `Una carga q₀ = ${U.exact(d.q0)} µC se encuentra en el origen. `+
      `La carga q₁ = ${U.exact(d.q1)} µC está en (${U.exact(d.x1)}; ${U.exact(d.y1)}) m `+
      `y q₂ = ${U.exact(d.q2)} µC está en (${U.exact(d.x2)}; ${U.exact(d.y2)}) m. `+
      'Las tres cargas son puntuales y se encuentran en el vacío. ';

  }

  function procedure(d){

    const a=forceVector(d.q0,d.q1,d.x1,d.y1);
    const b=forceVector(d.q0,d.q2,d.x2,d.y2);

    const r1=Math.hypot(d.x1,d.y1);
    const r2=Math.hypot(d.x2,d.y2);

    return [
      'F⃗ᵢ = −kq₀qᵢr⃗ᵢ/|r⃗ᵢ|³',
      'Convierta las cargas de µC a C.',
      `r₁ = √[(${U.exact(d.x1)})² + (${U.exact(d.y1)})²] ≈ ${f(r1)} m`,
      `r₂ = √[(${U.exact(d.x2)})² + (${U.exact(d.y2)})²] ≈ ${f(r2)} m`,
      `F⃗₁ ≈ (${f(a.x)}; ${f(a.y)}) N`,
      `F⃗₂ ≈ (${f(b.x)}; ${f(b.y)}) N`,
      'F⃗R = F⃗₁ + F⃗₂',
      `Fx ≈ (${f(a.x)}) + (${f(b.x)})`,
      `Fy ≈ (${f(a.y)}) + (${f(b.y)})`
    ].join('\n');

  }

  function metadata(z,d){

    return {
      ...z,
      undecimoParameters:{...d},
      undecimoFigure:{
        type:'electric-charges',
        data:{...d}
      }
    };

  }

  function aligned(layout,polarity){

    const a=rand(2,8)/10;
    const b=rand(2,8)/10;

    const q0=signedCharge();

    let q1=signedCharge();
    let q2=signedCharge();

    if(polarity==='same'){
      q1=Math.sign(q0)*Math.abs(q1);
      q2=Math.sign(q0)*Math.abs(q2);
    }

    if(polarity==='opposite'){
      q1=-Math.sign(q0)*Math.abs(q1);
      q2=-Math.sign(q0)*Math.abs(q2);
    }

    return {
      q0,q1,q2,
      x1:layout==='between' ? -a : a,
      y1:0,
      x2:layout==='between' ? b : a+b,
      y2:0
    };

  }

  const lineModels=[
    ['between-repulsion','between','same','magnitude'],
    ['between-attraction','between','opposite','magnitude'],
    ['between-mixed','between','mixed','magnitude'],
    ['outside-repulsion','outside','same','magnitude'],
    ['outside-attraction','outside','opposite','magnitude'],
    ['outside-mixed','outside','mixed','magnitude'],
    ['between-component','between','mixed','component'],
    ['outside-component','outside','mixed','component'],
    ['between-direction','between','mixed','direction'],
    ['outside-direction','outside','mixed','direction']
  ];

  for(const [id,layout,polarity,target] of lineModels){

    const defaults=()=>aligned(layout,polarity);

    U.register('electric-line-'+id,{

      topic:'Fuerza eléctrica resultante en una dimensión',

      kind:target==='direction'?'conceptual':'numeric',

      defaults,

      itemTypes:['sel','short','development'],

      generate(parameters){

        const d=parameters===undefined
          ? defaults()
          : {...parameters};

        if(d.y1!==0 || d.y2!==0){
          throw new Error('Las cargas deben estar alineadas.');
        }

        if(d.x1===d.x2){
          throw new Error('Las cargas no pueden coincidir.');
        }

        const v=resultant(d);
        const q=statement(d);
        const s=procedure(d);

        if(target==='direction'){

          const answer=direction(v);

          const wrong=[
            'Hacia la derecha',
            'Hacia la izquierda',
            'Fuerza nula',
            'Perpendicular al eje horizontal'
          ].filter(x=>x!==answer);

          return metadata(
            conceptual(
              q+'Determine el sentido de la fuerza eléctrica resultante sobre q₀.',
              answer,wrong,
              s+'\nSentido: '+answer
            ),d
          );

        }

        const component=target==='component';

        const value=component?v.x:v.magnitude;

        const z=numeric(
          q+(component
            ? 'Calcule la componente horizontal de la fuerza resultante sobre q₀, tomando la derecha como positiva.'
            : 'Calcule la magnitud de la fuerza eléctrica resultante sobre q₀.')+K,
          value,'N',
          s+(component?'\nFx':'\nFR = |Fx|'),
          [
            forceVector(d.q0,d.q1,d.x1,0).magnitude,
            forceVector(d.q0,d.q2,d.x2,0).magnitude,
            -value
          ],
          {signed:component}
        );

        return metadata({
          ...z,
          undecimoValue:value
        },d);

      }

    });

  }

  function planar(layout){

    const a=rand(2,8)/10;
    const b=rand(2,8)/10;

    return {
      q0:signedCharge(),
      q1:signedCharge(),
      q2:signedCharge(),
      x1:a,
      y1:0,
      x2:layout==='orthogonal'?0:sign()*a,
      y2:sign()*b
    };

  }

  const planeModels=[
    ['orthogonal-magnitude','orthogonal','magnitude'],
    ['orthogonal-x','orthogonal','x'],
    ['orthogonal-y','orthogonal','y'],
    ['orthogonal-angle','orthogonal','angle'],
    ['oblique-magnitude','oblique','magnitude'],
    ['oblique-x','oblique','x'],
    ['oblique-y','oblique','y'],
    ['oblique-quadrant','oblique','quadrant']
  ];

  for(const [id,layout,target] of planeModels){

    const defaults=()=>planar(layout);

    U.register('electric-plane-'+id,{

      topic:'Fuerza eléctrica resultante en dos dimensiones',

      kind:target==='quadrant'?'conceptual':'numeric',

      defaults,

      itemTypes:['sel','short','development'],

      generate(parameters){

        const d=parameters===undefined
          ? defaults()
          : {...parameters};

        if(d.x1===d.x2 && d.y1===d.y2){
          throw new Error('Las cargas no pueden coincidir.');
        }

        const v=resultant(d);
        const q=statement(d);
        const s=procedure(d);

        if(target==='quadrant'){

          const answer=direction(v);

          const wrong=[
            'Primer cuadrante',
            'Segundo cuadrante',
            'Tercer cuadrante',
            'Cuarto cuadrante',
            'Hacia arriba',
            'Hacia abajo',
            'Hacia la derecha',
            'Hacia la izquierda',
            'Fuerza nula'
          ].filter(x=>x!==answer);

          return metadata(
            conceptual(
              q+'Determine la dirección de la fuerza resultante sobre q₀.',
              answer,wrong.slice(0,3),
              s+'\nDirección: '+answer
            ),d
          );

        }

        if(target==='angle' && v.angle===null){
          throw new Error('La fuerza nula no tiene dirección angular.');
        }

        const prompts={
          magnitude:'Calcule la magnitud de la fuerza resultante sobre q₀.',
          x:'Calcule la componente horizontal de la fuerza resultante sobre q₀.',
          y:'Calcule la componente vertical de la fuerza resultante sobre q₀.',
          angle:'Calcule el ángulo de la fuerza resultante sobre q₀, medido en sentido antihorario desde el eje +x.'
        };

        const expressions={
          magnitude:'FR = √(Fx² + Fy²)',
          x:'Fx',
          y:'Fy',
          angle:'θ = atan2(Fy,Fx), expresado entre 0° y 360°'
        };

        const value=v[target];

        const config=target==='angle'
          ? {min:0,max:359.99,scale:45}
          : {signed:target==='x'||target==='y'};

        const z=numeric(
          q+prompts[target]+K,
          value,
          target==='angle'?'°':'N',
          s+'\n'+expressions[target],
          target==='angle'
            ? [(value+90)%360,(value+180)%360,(value+270)%360]
            : [Math.abs(v.x)+Math.abs(v.y),v.x,v.y],
          config
        );

        return metadata({
          ...z,
          undecimoValue:value
        },d);

      }

    });

  }

})();
