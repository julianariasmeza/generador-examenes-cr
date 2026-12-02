'use strict';

(() => {
  const B = window.STEMPhysicsBank;
  const original = B.generator('Vectores');
  const rad = a => a*Math.PI/180;
  const norm = a => ((a%360)+360)%360;
  const fmt = n => (Math.abs(n)<0.005?0:n)
    .toFixed(2).replace('.',',');
  const ang = a => fmt(norm(Math.round(a*100)/100));
  const clean = n => Math.abs(n)<1e-9?0:n;

  const models = [
    {angles:[0,50,150],target:'both',level:1},
    {angles:[90,180,320,230],target:'both',level:2},
    {angles:[25,125,180,270,315],target:'both',level:3},
    {angles:[0,215,290],target:'both',level:2},
    {angles:[90,155,205,335,0],target:'both',level:3},
    {angles:[30,140,250],target:'x',level:1},
    {angles:[40,160,300],target:'y',level:1},
    {angles:[45,150,240,330],target:'angle',level:2},
    {angles:[30,120,210,300],target:'equilibrium',level:3},
    {angles:[20,110,190,270,330],target:'magnitude',level:3}
  ];

  function calculate(vectors){
    if(!Array.isArray(vectors) ||
       vectors.length<3 || vectors.length>5){
      throw new Error('Utilice entre 3 y 5 fuerzas.');
    }

    const rows = vectors.map(v=>{
      const F = Number(v.F);
      const a = Number(v.a);

      if(!Number.isFinite(F) || F<1 || F>100000 ||
         !Number.isFinite(a) || a<0 || a>=360){
        throw new Error('Magnitud o ángulo inválido.');
      }

      return {
        F,a,
        x:clean(F*Math.cos(rad(a))),
        y:clean(F*Math.sin(rad(a)))
      };
    });

    const x = clean(rows.reduce((s,v)=>s+v.x,0));
    const y = clean(rows.reduce((s,v)=>s+v.y,0));
    const R = Math.hypot(x,y);
    const theta = R<1e-8?null:
      norm(Math.atan2(y,x)*180/Math.PI);

    return {rows,x,y,R,theta};
  }

  function geometry(vectors){
    const max = Math.max(...vectors.map(v=>v.F));

    return vectors.map((v,i)=>{
      const t = rad(v.a);
      const L = 3*v.F/max;

      return {
        ...v,
        i,
        x:L*Math.cos(t),
        y:L*Math.sin(t),
        lx:3.65*Math.cos(t),
        ly:3.65*Math.sin(t)
      };
    });
  }

  function figure(vectors){
    const c = document.createElement('canvas');
    c.width=1200;
    c.height=1000;

    const ctx=c.getContext('2d');
    const X=x=>600+110*x;
    const Y=y=>480-110*y;

    ctx.fillStyle='#ffffff';
    ctx.fillRect(0,0,c.width,c.height);
    ctx.lineCap='round';

    function line(x,y,u,v,color,width){
      ctx.beginPath();
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.moveTo(X(x),Y(y));
      ctx.lineTo(X(u),Y(v));
      ctx.stroke();
    }

    function arrow(x,y,u,v,color,width){
      line(x,y,u,v,color,width);

      const t=Math.atan2(v-y,u-x);
      const h=Math.min(0.16,Math.hypot(u-x,v-y)*0.35);

      for(const d of [-0.48,0.48]){
        line(u,v,u-h*Math.cos(t+d),
          v-h*Math.sin(t+d),color,width);
      }
    }

    function text(s,x,y,size=26){
      ctx.font=`600 ${size}px Arial`;
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillStyle='#111827';
      ctx.fillText(s,X(x),Y(y));
    }

    arrow(-4.3,0,4.3,0,'#94a3b8',2);
    arrow(0,-4,0,4, '#94a3b8',2);

    text('x',4.5,0.15);
    text('y',0.2,4.05);

    geometry(vectors).forEach(v=>{
      arrow(0,0,v.x,v.y,'#111827',5);

      // Angulo de referencia respecto al eje horizontal.
      const a=v.a;
      const reference=a<=90?a:
        a<=180?180-a:
        a<=270?a-180:360-a;

      if(reference>0 && reference<90){
        const base=a<90||a>270?0:180;
        const radius=0.48+v.i*0.17;

        ctx.beginPath();
        ctx.strokeStyle='#475569';
        ctx.lineWidth=2;

        ctx.arc(
          X(0),Y(0),110*radius,
          -rad(Math.max(base,a>270?a-360:a)),
          -rad(Math.min(base,a>270?a-360:a))
        );

        ctx.stroke();

        const mid=rad(
          (base+(a>270?a-360:a))/2
        );

        text(
          fmt(reference)+'°',
          (radius+0.19)*Math.cos(mid),
          (radius+0.19)*Math.sin(mid),
          19
        );
      }

      text(`F${v.i+1} = ${fmt(v.F)} N`,
        v.lx,v.ly+0.14,25);

      text(`${fmt(v.a)}°`,
        v.lx,v.ly-0.18,23);
    });

    ctx.beginPath();
    ctx.arc(X(0),Y(0),5,0,2*Math.PI);
    ctx.fill();

    text('Ángulos medidos desde +x en sentido antihorario',
      0,-4.35,23);

    return c.toDataURL('image/png');
  }

  function tikz(vectors){
    const out=[
      '\\begin{center}',
      '\\begin{tikzpicture}[scale=0.85]',
      '\\draw[->,gray] (-4.3,0)--(4.3,0) node[right] {$x$};',
      '\\draw[->,gray] (0,-4)--(0,4) node[above] {$y$};'
    ];

    geometry(vectors).forEach(v=>{
      const a=v.a;
      const reference=a<=90?a:
        a<=180?180-a:
        a<=270?a-180:360-a;

      if(reference>0 && reference<90){
        const base=a<90||a>270?0:180;
        const end=a>270?a-360:a;
        const radius=0.48+v.i*0.17;
        const mid=rad((base+end)/2);

        out.push(
          `\\draw[gray] (${base}:${radius}) arc[start angle=${base},end angle=${end},radius=${radius}];`,
          `\\node[font=\\scriptsize] at (${((radius+0.19)*Math.cos(mid)).toFixed(4)},${((radius+0.19)*Math.sin(mid)).toFixed(4)}) {$${fmt(reference).replace(',','{,}')}^\\circ$};`
        );
      }

      out.push(
        `\\draw[->,very thick] (0,0)--(${v.x.toFixed(5)},${v.y.toFixed(5)});`,
        `\\node[align=center,font=\\small] at (${v.lx.toFixed(5)},${v.ly.toFixed(5)}) {$F_{${v.i+1}}=${fmt(v.F).replace(',','{,}')}\\,\\mathrm{N}$\\\\$${fmt(v.a).replace(',','{,}')}^\\circ$};`
      );
    });

    out.push(
      '\\fill (0,0) circle (1.5pt);',
      '\\end{tikzpicture}',
      '\\end{center}'
    );

    return out.join('\n');
  }

  const prompts={
    both:'Determine la magnitud y dirección de la fuerza resultante.',
    magnitude:'Determine la magnitud de la fuerza resultante.',
    x:'Determine la componente horizontal de la fuerza resultante.',
    y:'Determine la componente vertical de la fuerza resultante.',
    angle:'Determine la dirección angular de la fuerza resultante.',
    equilibrium:'Determine la magnitud y dirección de la fuerza equilibrante.'
  };

  function create(data){
    const vectors=data.vectors.map(v=>({
      F:Number(v.F),a:Number(v.a)
    }));

    const target=data.target;
    const z=calculate(vectors);

    if(!Object.hasOwn(prompts,target)){
      throw new Error('Incógnita inválida.');
    }

    if(z.theta===null &&
       ['both','angle','equilibrium'].includes(target)){
      throw new Error('La resultante nula no tiene dirección angular.');
    }

    const q=[
      'Sobre un cuerpo actúan las siguientes fuerzas concurrentes:',
      vectors.map((v,i)=>
        `F${i+1} = ${fmt(v.F)} N a ${fmt(v.a)}°`
      ).join('; ')+'.',
      'Los ángulos se miden desde el eje x positivo en sentido antihorario.',
      prompts[target]
    ].join(' ');

    function answer(x,y,R,t){
      if(target==='x') return `${fmt(x)} N`;
      if(target==='y') return `${fmt(y)} N`;
      if(target==='magnitude') return `${fmt(R)} N`;
      if(target==='angle') return `${ang(t)}°`;
      if(target==='equilibrium'){
        return `${fmt(R)} N; ${ang(t+180)}°`;
      }
      return `${fmt(R)} N; ${ang(t)}°`;
    }

    const r=answer(z.x,z.y,z.R,z.theta);
    const s=[
      'Componentes rectangulares:',
      'Fx = F cos θ; Fy = F sen θ',
      ...z.rows.flatMap((v,i)=>[
        `F${i+1}x = ${fmt(v.F)} cos(${fmt(v.a)}°) = ${fmt(v.x)} N`,
        `F${i+1}y = ${fmt(v.F)} sen(${fmt(v.a)}°) = ${fmt(v.y)} N`
      ]),
      `Rx = ΣFx = ${fmt(z.x)} N`,
      `Ry = ΣFy = ${fmt(z.y)} N`,
      `R = √[(${fmt(z.x)})² + (${fmt(z.y)})²] ≈ ${fmt(z.R)} N`,
      z.theta===null
        ? 'La resultante no tiene dirección definida.'
        : `θ = ${ang(z.theta)}° (según el cuadrante de la resultante).`,
      ...(target==='equilibrium'
        ? [`E = R = ${fmt(z.R)} N`,
           `θE = ${ang(z.theta+180)}°`]
        : []),
      `Respuesta: ${r}`
    ].join('\n');

    const wrong=[
      answer(-z.x,-z.y,z.R,(z.theta||0)+180),
      answer(z.y,z.x,z.R,(z.theta||0)+90),
      answer(Math.abs(z.x),Math.abs(z.y),
        Math.abs(z.x)+Math.abs(z.y),(z.theta||0)+270)
    ];

    for(let i=1;i<=6;i++){
      wrong.push(answer(
        z.x+i*5,z.y+i*5,z.R+i*5,
        (z.theta||0)+i*15
      ));
    }

    const item=B.item(q,r,s,wrong);
    const src=figure(vectors);

    return {
      ...item,
      topic:'Vectores',
      vectorParameters:{
        vectors,target,
        level:data.level||2
      },
      image:src,
      figures:[{
        src,
        width:65,
        align:'center',
        caption:'',
        vectorData:vectors,
        vectorParameters:{
          vectors,target,
          level:data.level||2
        }
      }]
    };
  }

  function generate(index){
    const m=models[index];

    for(let attempt=0;attempt<100;attempt++){
      const vectors=m.angles.map(a=>({
        F:B.rand(6,30)*5,
        a:a%90===0?a:norm(a+B.rand(-2,2)*5)
      }));

      const z=calculate(vectors);

      if(z.R>0.05){
        return create({
          vectors,
          target:m.target,
          level:m.level
        });
      }
    }

    throw new Error('No se pudo generar el sistema vectorial.');
  }

  B.register('Vectores',()=>{
    if(B.rand(1,21)<=11) return original();
    return generate(B.rand(0,models.length-1));
  });

  window.STEMVectors=Object.freeze({
    models,calculate,create,generate,figure,tikz
  });

})();
