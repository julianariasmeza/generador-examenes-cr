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

  const graphicNumber = n =>
    String(Number(n.toFixed(6))).replace('.',',');

  const cardinal = a =>
    Math.abs(norm(a)%90)<1e-9;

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
        lx:(L+0.65)*Math.cos(t),
        ly:(L+0.65)*Math.sin(t)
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

    function text(s,x,y,size=32){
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

      const sub='₁₂₃₄₅'[v.i];
      const axial=cardinal(v.a);

      const lx=v.lx+
        (Math.abs(v.x)<1e-9?0.85:0);

      const ly=v.ly+
        (Math.abs(v.y)<1e-9?0.28:0);

      text(
        `F${sub} = ${graphicNumber(v.F)} N`,
        lx,ly+(axial?0:0.20),35
      );

      if(!axial){
        text(
          `${graphicNumber(v.a)}°`,
          lx,ly-0.25,32
        );
      }
    });

    ctx.beginPath();
    ctx.arc(X(0),Y(0),5,0,2*Math.PI);
    ctx.fill();

    text('Ángulos medidos desde +x en sentido antihorario',
      0,-4.35,28);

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
      const axial=cardinal(v.a);

      const lx=v.lx+
        (Math.abs(v.x)<1e-9?0.85:0);

      const ly=v.ly+
        (Math.abs(v.y)<1e-9?0.28:0);

      const magnitude=graphicNumber(v.F)
        .replace(',','{,}');

      const angle=graphicNumber(v.a)
        .replace(',','{,}');

      const label=
        `$F_{${v.i+1}}=${magnitude}\\,\\mathrm{N}$`+
        (axial?'':`\\\\$${angle}^\\circ$`);

      out.push(
        `\\draw[->,very thick] (0,0)--(${v.x.toFixed(5)},${v.y.toFixed(5)});`,
        `\\node[align=center,font=\\large] at (${lx.toFixed(5)},${ly.toFixed(5)}) {${label}};`
      );
    });

    out.push(
      '\\fill (0,0) circle (1.5pt);',
      '\\end{tikzpicture}',
      '\\par\\small Ángulos medidos desde $+x$ en sentido antihorario.',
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
