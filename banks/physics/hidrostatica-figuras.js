'use strict';

(() => {

  const B = window.STEMPhysicsBank;

  const W = 900;
  const H = 500;

  const colors = Object.freeze({

    ink:'#1e293b',
    border:'#334155',
    blue:'#1e40af',
    body:'#dbeafe',
    top:'#eff6ff',
    side:'#93c5fd',
    water:'#bae6fd',
    waterLine:'#0284c7',
    red:'#dc2626',
    green:'#15803d',
    purple:'#7c3aed',
    gray:'#64748b',
    wood:'#d6b78b',
    white:'#ffffff'

  });

  const renderers = new Map();

  const fmt = n => B.fmt(n);

  function createCanvas(){

    const canvas = document.createElement('canvas');

    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext('2d');

    if(!ctx){

      throw new Error('Canvas no disponible');

    }

    ctx.fillStyle = colors.white;
    ctx.fillRect(0,0,W,H);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    return {canvas,ctx};

  }

  function primitives(ctx){

    function line(
      x1,y1,x2,y2,
      color=colors.border,
      width=3,
      dash=[]
    ){

      ctx.save();

      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);

      ctx.beginPath();
      ctx.moveTo(x1,y1);
      ctx.lineTo(x2,y2);
      ctx.stroke();

      ctx.restore();

    }

    function text(
      value,x,y,
      color=colors.ink,
      size=25,
      align='center'
    ){

      if(value===undefined || value===null){

        return;

      }

      ctx.save();

      ctx.font = `600 ${size}px Arial, sans-serif`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;

      ctx.fillText(String(value),x,y);

      ctx.restore();

    }

    function rect(
      x,y,w,h,
      fill=colors.body,
      stroke=colors.border,
      width=3
    ){

      ctx.save();

      if(fill){

        ctx.fillStyle = fill;
        ctx.fillRect(x,y,w,h);

      }

      if(stroke){

        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.strokeRect(x,y,w,h);

      }

      ctx.restore();

    }

    function polygon(
      points,
      fill=colors.body,
      stroke=colors.border,
      width=3
    ){

      ctx.save();

      ctx.beginPath();

      points.forEach(([x,y],i)=>{

        if(i===0){

          ctx.moveTo(x,y);

        }else{

          ctx.lineTo(x,y);

        }

      });

      ctx.closePath();

      if(fill){

        ctx.fillStyle = fill;
        ctx.fill();

      }

      if(stroke){

        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke();

      }

      ctx.restore();

    }

    function ellipse(
      x,y,rx,ry,
      fill=colors.body,
      stroke=colors.border,
      width=3
    ){

      ctx.save();

      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);

      if(fill){

        ctx.fillStyle = fill;
        ctx.fill();

      }

      if(stroke){

        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke();

      }

      ctx.restore();

    }

    function circle(
      x,y,r,
      fill=colors.body,
      stroke=colors.border
    ){

      ellipse(x,y,r,r,fill,stroke);

    }

    function arrow(
      x1,y1,x2,y2,
      color=colors.red,
      width=5,
      head=17
    ){

      const angle = Math.atan2(y2-y1,x2-x1);

      line(x1,y1,x2,y2,color,width);

      polygon([

        [x2,y2],

        [
          x2-head*Math.cos(angle-Math.PI/6),
          y2-head*Math.sin(angle-Math.PI/6)
        ],

        [
          x2-head*Math.cos(angle+Math.PI/6),
          y2-head*Math.sin(angle+Math.PI/6)
        ]

      ],color,null);

    }

    function dimension(
      x1,y1,x2,y2,
      label,
      offset=24
    ){

      const angle = Math.atan2(y2-y1,x2-x1);

      const nx = -Math.sin(angle);
      const ny = Math.cos(angle);

      line(x1,y1,x2,y2,colors.gray,2);

      line(
        x1-8*nx,y1-8*ny,
        x1+8*nx,y1+8*ny,
        colors.gray,2
      );

      line(
        x2-8*nx,y2-8*ny,
        x2+8*nx,y2+8*ny,
        colors.gray,2
      );

      text(
        label,
        (x1+x2)/2+nx*offset,
        (y1+y2)/2+ny*offset,
        colors.ink,
        22
      );

    }

    function floor(x1,x2,y){

      line(x1,y,x2,y,colors.border,4);

      for(let x=x1+14;x<x2;x+=20){

        line(
          x,y,
          x-12,y+15,
          colors.gray,2
        );

      }

    }

    function prism(
      x,y,w,h,
      dx=65,dy=45
    ){

      polygon([

        [x,y],
        [x+dx,y-dy],
        [x+w+dx,y-dy],
        [x+w,y]

      ],colors.top);

      polygon([

        [x+w,y],
        [x+w+dx,y-dy],
        [x+w+dx,y+h-dy],
        [x+w,y+h]

      ],colors.side);

      rect(x,y,w,h,colors.body);

    }

    function sphere(x,y,r){

      ctx.save();

      const gradient =
        ctx.createRadialGradient(
          x-r*0.3,y-r*0.3,r*0.08,
          x,y,r
        );

      gradient.addColorStop(0,'#ffffff');
      gradient.addColorStop(0.5,'#bfdbfe');
      gradient.addColorStop(1,'#60a5fa');

      circle(x,y,r,gradient);

      ctx.restore();

    }

    function cylinder(x,y,w,h){

      const ry = Math.min(30,w/5);

      ellipse(
        x+w/2,y+h,w/2,ry,
        colors.side
      );

      rect(
        x,y,w,h,
        colors.body,null
      );

      line(x,y,x,y+h);
      line(x+w,y,x+w,y+h);

      ellipse(
        x+w/2,y,w/2,ry,
        colors.top
      );

    }

    function tank(
      x,y,w,h,
      fraction=0.75,
      liquidColor=colors.water
    ){

      const surface = y+h*(1-fraction);

      rect(
        x+2,surface,
        w-4,y+h-surface-2,
        liquidColor,null
      );

      line(
        x+2,surface,
        x+w-2,surface,
        colors.waterLine,3
      );

      line(x,y,x,y+h);
      line(x,y+h,x+w,y+h);
      line(x+w,y+h,x+w,y);

      return surface;

    }

    function title(value){

      text(value,W/2,35,colors.ink,27);

    }

    function note(value){

      text(value,W/2,470,colors.gray,18);

    }

    function datum(
      label,value,unit,x,y,
      color=colors.ink
    ){

      if(value===undefined || value===null){

        return;

      }

      text(
        `${label} = ${fmt(value)} ${unit}`.trim(),
        x,y,color,24
      );

    }

    return {

      line,text,rect,polygon,
      ellipse,circle,arrow,
      dimension,floor,prism,
      sphere,cylinder,tank,
      title,note,datum

    };

  }

  function register(type,renderer){

    if(typeof type!=='string' || !type){

      throw new Error('Tipo de figura no valido');

    }

    if(typeof renderer!=='function'){

      throw new Error('Renderizador no valido');

    }

    if(renderers.has(type)){

      throw new Error('Figura duplicada: '+type);

    }

    renderers.set(type,renderer);

  }

  function create(type,data={}){

    const renderer = renderers.get(type);

    if(!renderer){

      throw new Error(
        'Figura de hidrostática no registrada: '+type
      );

    }

    const {canvas,ctx} = createCanvas();

    const P = primitives(ctx);

    renderer(P,data,ctx);

    return canvas.toDataURL('image/png');

  }

  function attach(z,type,data){

    const metadata =
      type
        ? {type,data:data||{}}
        : z.hydrostaticsData;

    if(!metadata){

      return z;

    }

    const src = create(
      metadata.type,
      metadata.data
    );

    return {

      ...z,

      image:src,

      figures:[{

        src,
        width:65,
        align:'center',
        caption:''

      }],

      hydrostaticsData:{

        type:metadata.type,
        data:{...metadata.data}

      }

    };

  }

  window.STEMHydrostaticsFigures = Object.freeze({

    create,
    attach,
    register,
    colors,
    fmt,
    has:type=>renderers.has(type),
    types:()=>[...renderers.keys()],
    width:W,
    height:H

  });

})();
