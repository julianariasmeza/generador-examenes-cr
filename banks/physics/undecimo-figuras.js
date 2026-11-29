'use strict';

(() => {

  const U=window.STEMUndecimo;

  const renderers=new Map();

  const ink='#1E293B';
  const blue='#1D4ED8';
  const red='#DC2626';

  function line(c,x1,y1,x2,y2,color=ink,width=3){
    c.strokeStyle=color;
    c.lineWidth=width;
    c.beginPath();
    c.moveTo(x1,y1);
    c.lineTo(x2,y2);
    c.stroke();
  }

  function text(c,s,x,y,color=ink,size=22){
    c.fillStyle=color;
    c.font=`${size}px Arial`;
    c.textAlign='center';
    c.textBaseline='middle';
    c.fillText(String(s),x,y);
  }

  function circle(c,x,y,r,color=ink){
    c.strokeStyle=color;
    c.lineWidth=3;
    c.beginPath();
    c.arc(x,y,r,0,2*Math.PI);
    c.stroke();
  }

  function arrow(c,x1,y1,x2,y2,color=blue){

    line(c,x1,y1,x2,y2,color);

    const a=Math.atan2(y2-y1,x2-x1);

    for(const k of [-1,1]){
      line(
        c,x2,y2,
        x2-15*Math.cos(a+k*Math.PI/6),
        y2-15*Math.sin(a+k*Math.PI/6),
        color
      );
    }

  }

  function resistor(c,x1,x2,y,label){

    const mid=(x1+x2)/2;
    const w=84;

    line(c,x1,y,mid-w/2,y);
    line(c,mid+w/2,y,x2,y);

    c.fillStyle='#EFF6FF';
    c.fillRect(mid-w/2,y-13,w,26);

    c.strokeStyle=ink;
    c.lineWidth=3;
    c.strokeRect(mid-w/2,y-13,w,26);

    text(c,label,mid,y-34,ink,18);

  }

  renderers.set('resistor-network',(c,d)=>{

    const groups=d.layout;
    const start=100;
    const end=800;
    const step=(end-start)/groups.length;
    const center=220;
    const bottom=430;

    groups.forEach((group,j)=>{

      const x1=start+j*step;
      const x2=x1+step;

      const ys=group.map(
        (_,i)=>center+(i-(group.length-1)/2)*90
      );

      line(c,x1,Math.min(center,...ys),
        x1,Math.max(center,...ys));

      line(c,x2,Math.min(center,...ys),
        x2,Math.max(center,...ys));

      group.forEach((i,k)=>{

        resistor(
          c,x1,x2,ys[k],
          `R${i+1} = ${U.exact(d.R[i])} Ω`
        );

      });

    });

    line(c,start,center,start,bottom);
    line(c,end,center,end,bottom);

    line(c,start,bottom,440,bottom);
    line(c,460,bottom,end,bottom);

    line(c,440,bottom-24,440,bottom+24);
    line(c,460,bottom-13,460,bottom+13);

    text(c,'+',416,bottom-25,red);
    text(c,'−',484,bottom-25,ink);
    text(c,`${U.exact(d.V)} V`,450,475);

  });

  renderers.set('magnetic-wire',(c,d)=>{

    line(c,250,75,250,425,ink,8);

    const mid=250;

    circle(c,650,mid,7,blue);

    line(c,265,mid,635,mid,'#64748B',2);

    text(
      c,
      d.target==='distance'
        ?'r = ?'
        :`r = ${U.exact(d.r)} ${d.unit}`,
      450,mid-30
    );

    text(c,'P',680,mid);

    if(d.target!=='current'){
      text(c,`I = ${U.exact(d.I)} A`,155,150);
    }else{
      text(c,'I = ?',155,150);
    }

    text(c,'Conductor rectilíneo',250,465);

  });

  renderers.set('magnetic-loop',(c,d)=>{

    c.strokeStyle=ink;
    c.lineWidth=4;

    for(let i=0;i<4;i++){
      c.beginPath();
      c.ellipse(450+i*7,245,170,125,0,0,2*Math.PI);
      c.stroke();
    }

    circle(c,450,245,5);

    line(c,450,245,620,245,blue);

    text(c,'Centro',450,285);

    text(c,
      d.target==='radius'
        ?'r = ?'
        :d.target==='diameter'
          ?'D = '+U.exact(2*d.r)+' cm'
          :'r = '+U.exact(d.r)+' cm',
      540,220,blue
    );

    text(c,
      d.target==='turns'
        ?'N = ?'
        :`N = ${d.N} espiras`,
      450,55
    );

    text(c,
      d.target==='current'
        ?'I = ?'
        :`I = ${U.exact(d.I)} A`,
      450,440
    );

  });

  renderers.set('magnetic-solenoid',(c,d)=>{

    c.strokeStyle=ink;
    c.lineWidth=3;

    for(let i=0;i<15;i++){

      c.beginPath();
      c.ellipse(
        180+i*38,230,
        30,95,0,0,2*Math.PI
      );
      c.stroke();

    }

    line(c,150,230,750,230,'#94A3B8',1);

    line(c,180,370,712,370,blue,2);
    line(c,180,355,180,385,blue,2);
    line(c,712,355,712,385,blue,2);

    text(c,
      d.target==='length'
        ?'L = ?'
        :`L = ${U.exact(d.L)} cm`,
      450,400,blue
    );

    text(c,
      d.target==='turns'
        ?'N = ?'
        :`N = ${d.N} espiras`,
      450,60
    );

    text(c,
      d.target==='current'
        ?'I = ?'
        :`I = ${U.exact(d.I)} A`,
      450,95
    );

  });

  function direction(c,dir,x,y,color){

    const vectors={
      derecha:[90,0],
      izquierda:[-90,0],
      arriba:[0,-90],
      abajo:[0,90]
    };

    if(vectors[dir]){

      const [dx,dy]=vectors[dir];

      arrow(c,x,y,x+dx,y+dy,color);

    }else{

      circle(c,x,y,28,color);

      if(dir==='saliente'){

        c.fillStyle=color;
        c.beginPath();
        c.arc(x,y,7,0,2*Math.PI);
        c.fill();

      }else if(dir==='entrante'){

        line(c,x-13,y-13,x+13,y+13,color);
        line(c,x-13,y+13,x+13,y-13,color);

      }else{

        throw new Error('Dirección desconocida');

      }

    }

  }

  renderers.set('magnetic-directions',(c,d)=>{

    text(c,'Velocidad',250,75,blue);
    text(c,'Campo magnético',650,75,red);

    direction(c,d.velocity,250,235,blue);
    direction(c,d.field,650,235,red);

    text(c,
      d.charge>0?'Carga positiva':'Carga negativa',
      450,390
    );

    text(c,'Sentido de la fuerza: ?',450,445);

  });


  renderers.set('optics-reflection',(c,d)=>{

    line(c,100,300,800,300,ink,5);

    for(let x=110;x<800;x+=25){
      line(c,x,300,x-15,320,ink,1);
    }

    c.setLineDash([8,8]);
    line(c,450,55,450,300,ink,2);
    c.setLineDash([]);

    arrow(c,270,90,450,300,blue);
    arrow(c,450,300,630,90,red);

    text(c,'Normal',450,35);
    text(c,'Rayo incidente',190,65,blue);
    text(c,'Rayo reflejado',710,65,red);
    text(c,'Espejo plano',450,365);

    text(c,'Esquema no a escala',450,455,ink,17);

  });

  renderers.set('plane-mirror',(c,d)=>{

    line(c,450,60,450,420,ink,5);

    for(let y=70;y<420;y+=20){
      line(c,450,y,470,y+15,ink,1);
    }

    arrow(c,220,320,220,140,blue);

    c.setLineDash([7,7]);
    arrow(c,680,320,680,140,red);
    line(c,220,320,680,320,ink,1);
    c.setLineDash([]);

    text(c,'Objeto',220,100,blue);
    text(c,'Imagen virtual',680,100,red);
    text(c,'Espejo',450,35);

    text(c,'Esquema no a escala',450,455,ink,17);

  });

  renderers.set('optics-refraction',(c,d)=>{

    c.fillStyle='#DBEAFE';
    c.fillRect(0,250,900,250);

    line(c,40,250,860,250,ink,3);

    c.setLineDash([8,8]);
    line(c,450,35,450,465,ink,2);
    c.setLineDash([]);

    arrow(c,280,65,450,250,blue);
    arrow(c,450,250,570,435,red);

    text(c,'Medio 1',140,40);
    text(c,'Medio 2',140,290);

    text(c,'Rayo incidente',190,100,blue);
    text(c,'Rayo refractado',720,410,red);

    text(c,'Esquema no a escala',450,480,ink,17);

  });


  function charge(c,x,y,q,label,r=24){
    const color=q>0?red:blue;
    c.fillStyle=q>0?'#FEE2E2':'#DBEAFE';
    c.beginPath();
    c.arc(x,y,r,0,2*Math.PI);
    c.fill();
    circle(c,x,y,r,color);
    text(c,q>0?'+':q<0?'−':'0',x,y,color,22);
    text(c,label,x,y-r-17,ink,18);
  }

  function coordinates(c,d,withCharge){
    const points=[[0,0],[d.x1,d.y1],[d.x2,d.y2]];

    if(!points.flat().every(Number.isFinite)){
      throw new Error('Coordenadas inválidas');
    }

    const scale=155/Math.max(
      ...points.flat().map(Math.abs),0.01
    );

    const X=x=>450+x*scale;
    const Y=y=>250-y*scale;

    arrow(c,70,250,830,250,ink);
    arrow(c,450,445,450,45,ink);

    text(c,'x',850,250);
    text(c,'y',475,40);

    const distances=[
      Math.hypot(d.x1,d.y1),
      Math.hypot(d.x2,d.y2),
      Math.hypot(d.x1-d.x2,d.y1-d.y2)
    ];

    const r=Math.max(4,Math.min(
      22,Math.min(...distances)*scale/3
    ));

    if(withCharge){
      charge(c,450,250,d.q0,'q₀',r);
    }else{
      circle(c,450,250,5,ink);
      text(c,'P',450,275);
    }

    charge(c,X(d.x1),Y(d.y1),d.q1,'q₁',r);
    charge(c,X(d.x2),Y(d.y2),d.q2,'q₂',r);

    text(c,'Consulte las coordenadas del enunciado',
      450,480,ink,17);
  }

  renderers.set('electric-charges',
    (c,d)=>coordinates(c,d,true));

  renderers.set('electric-field-sources',
    (c,d)=>coordinates(c,d,false));

  renderers.set('point-electric-field',(c,d)=>{
    charge(c,220,250,d.q,'q');
    circle(c,680,250,7,ink);
    c.setLineDash([7,7]);
    line(c,250,250,670,250,ink,2);
    c.setLineDash([]);
    text(c,'P',680,210);
    text(c,'r',450,220);
    text(c,'Esquema no a escala',450,455,ink,17);
  });

  renderers.set('electric-field-zero',(c,d)=>{
    charge(c,200,240,d.q1,'q₁');
    charge(c,700,240,d.q2,'q₂');
    line(c,230,240,670,240,ink,2);
    line(c,200,340,700,340,ink,2);
    line(c,200,325,200,355);
    line(c,700,325,700,355);
    text(c,'L',450,375);
  });

  renderers.set('uniform-electric-field',(c,d)=>{
    const vectors={
      derecha:[80,0],
      izquierda:[-80,0],
      arriba:[0,-80],
      abajo:[0,80]
    };

    const v=vectors[d.direction];

    if(!v) throw new Error('Dirección inválida');

    for(let x=170;x<=730;x+=140){
      for(let y=100;y<=400;y+=100){
        arrow(c,x-v[0]/2,y-v[1]/2,
          x+v[0]/2,y+v[1]/2,blue);
      }
    }

    c.fillStyle='#FFFFFF';
    c.fillRect(390,190,120,120);
    charge(c,450,250,d.q,'q');
    text(c,'Campo eléctrico uniforme',450,465);
  });

  renderers.set('simple-resistor',(c,d)=>{
    const fmt=v=>String(v).replace('.',',');

    const label=(key,unit)=>
      d.target===key || d[key]===undefined
      ? key+' = ?'
      : key+' = '+fmt(d[key])+' '+(d[unit]||'');

    line(c,150,170,150,380);
    line(c,750,170,750,380);

    resistor(c,150,750,170,label('R','Ru'));

    line(c,150,380,435,380);
    line(c,465,380,750,380);

    line(c,435,345,435,415);
    line(c,465,360,465,400);

    text(c,'+',415,335);
    text(c,'−',485,335);

    arrow(c,200,120,330,120,blue);

    text(c,label('I','Iu'),265,85,blue,20);
    text(c,label('V','Vu'),450,450);
  });

  renderers.set('ohm-graph',(c,d)=>{
    arrow(c,130,410,790,410,ink);
    arrow(c,130,410,130,60,ink);

    text(c,'I (A)',805,440);
    text(c,'V (V)',85,45);
    text(c,'0',105,430);

    if(Number.isFinite(d.I)&&Number.isFinite(d.V)
      &&d.I>0&&d.V>0){

      line(c,130,410,730,90,blue,4);

      const x=530,y=410-320*400/600;

      circle(c,x,y,6,red);

      c.setLineDash([6,6]);
      line(c,x,y,x,410,ink,2);
      line(c,130,y,x,y,ink,2);
      c.setLineDash([]);

      text(c,String(d.I).replace('.',','),x,440);
      text(c,String(d.V).replace('.',','),95,y);
    }
  });


  function create(type,data){

    const renderer=renderers.get(type);

    if(!renderer){
      throw new Error('Figura no registrada: '+type);
    }

    const canvas=document.createElement('canvas');

    canvas.width=900;
    canvas.height=500;

    const c=canvas.getContext('2d');

    c.fillStyle='#FFFFFF';
    c.fillRect(0,0,900,500);

    c.lineCap='round';
    c.lineJoin='round';

    renderer(c,data);

    return canvas.toDataURL('image/png');

  }

  function attach(z){

    const meta=z.undecimoFigure;

    if(typeof document==='undefined'||!meta||!renderers.has(meta.type)){
      return z;
    }

    // Los modelos de proporcionalidad no requieren
    // una figura con datos internos adicionales.

    if(
      meta.type.startsWith('magnetic-') &&
      /ratio/.test(meta.data.target||'')
    ){
      return z;
    }

    if(meta.type==='optics-refraction') return z;

    if(meta.type==='magnetic-loop' &&
       meta.data.target==='diameter') return z;

    const src=create(meta.type,meta.data);

    return {
      ...z,
      undecimoFigureSrc:src,
      image:src,
      figures:[{
        src,
        width:65,
        align:'center',
        caption:''
      }]
    };

  }

  window.STEMUndecimoFigures=Object.freeze({

    create,
    attach,
    types:()=>[...renderers.keys()],
    has:type=>renderers.has(type)

  });

})();
