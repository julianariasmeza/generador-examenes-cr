'use strict';

(() => {

  const M = window.STEMHydrostaticsFigures;

  const C = M.colors;
  const f = M.fmt;

  const register = M.register;

  // ==========================================
  // DENSIDAD
  // ==========================================

  function bodyData(P,d,y=420){

    if(d.m!==undefined){

      P.datum('m',d.m,'kg',300,y);

    }

    if(d.rho!==undefined){

      P.datum('ρ',d.rho,'kg/m³',600,y);

    }

  }

  register('cube',(P,d)=>{

    P.prism(300,130,240,240,95,65);

    P.dimension(
      300,390,540,390,
      d.a!==undefined
        ? `a = ${f(d.a)} m`
        : 'a'
    );

    bodyData(P,d,445);

  });

  register('prism',(P,d)=>{

    P.prism(250,150,320,190,100,70);

    P.dimension(
      250,365,570,365,
      d.a!==undefined
        ? `${f(d.a)} m`
        : 'a'
    );

    P.dimension(
      220,340,220,150,
      d.h!==undefined
        ? `${f(d.h)} m`
        : 'h',
      -45
    );

    P.dimension(
      590,140,690,70,
      d.b!==undefined
        ? `${f(d.b)} m`
        : 'b',
      35
    );

    bodyData(P,d,445);

    P.note('Esquema no realizado a escala.');

  });

  register('sphere',(P,d)=>{

    P.sphere(450,220,155);

    P.circle(450,220,5,C.ink,null);

    P.line(
      450,220,605,220,
      C.blue,3
    );

    P.text(
      d.r!==undefined
        ? `r = ${f(d.r)} m`
        : 'r',
      527,195,C.blue,23
    );

    bodyData(P,d,430);

  });

  register('cylinder',(P,d)=>{

    P.cylinder(320,100,260,250);

    P.dimension(
      630,350,630,100,
      d.h!==undefined
        ? `h = ${f(d.h)} m`
        : 'h',
      65
    );

    P.line(
      450,100,580,100,
      C.blue,3
    );

    P.circle(450,100,4,C.ink,null);

    P.text(
      d.r!==undefined
        ? `r = ${f(d.r)} m`
        : 'r',
      515,65,C.blue,23
    );

    bodyData(P,d,430);

  });

  register('compareSpheres',(P,d)=>{

    const larger = d.larger||'A';

    const rA = larger==='A'?125:85;
    const rB = larger==='B'?125:85;

    P.sphere(240,230,rA);
    P.sphere(660,230,rB);

    P.text('A',240,230,C.ink,35);
    P.text('B',660,230,C.ink,35);

    P.datum(
      'mA',d.mA??d.m,'kg',
      240,410
    );

    P.datum(
      'mB',d.mB??d.m,'kg',
      660,410
    );

  });

  register('compareCubes',(P,d)=>{

    P.prism(120,155,200,200,70,45);
    P.prism(540,155,200,200,70,45);

    P.text('A',220,250,C.ink,35);
    P.text('B',640,250,C.ink,35);

    P.datum('mA',d.mA,'kg',240,415);
    P.datum('mB',d.mB,'kg',660,415);

  });

  register('compareLiquids',(P,d)=>{

    const fraction =
      Number.isFinite(d.fraction)
        ? Math.min(1,Math.max(0,d.fraction))
        : 0.25;

    P.tank(120,100,260,280,1);
    P.tank(520,100,260,280,fraction);

    P.text('A',250,65,C.ink,30);
    P.text('B',650,65,C.ink,30);

    P.text(
      'Mismo líquido',
      450,440,C.blue,26
    );

  });

  // ==========================================
  // PRESION EN SOLIDOS
  // ==========================================

  register('normalPressure',(P,d)=>{

    P.prism(280,190,340,150,80,45);

    P.floor(100,800,340);

    P.arrow(
      450,65,450,180,
      C.red,6
    );

    P.datum(
      'F',d.force,'N',
      600,100,C.red
    );

    P.datum(
      'A',
      d.displayArea??d.A,
      d.areaUnit||'m²',
      450,270
    );

  });

  register('weightPressure',(P,d)=>{

    P.prism(280,150,340,190,75,45);

    P.floor(100,800,340);

    P.datum(
      'm',d.m,'kg',
      450,245
    );

    P.datum(
      'A',d.A,'m²',
      450,415
    );

  });

  register('pressureOrientations',(P,d)=>{

    const positions = [

      {
        x:65,w:210,h:70,
        dx:80,dy:45,label:'A',
        base:[d.a,d.b]
      },

      {
        x:355,w:210,h:130,
        dx:35,dy:25,label:'B',
        base:[d.a,d.h]
      },

      {
        x:690,w:115,h:210,
        dx:35,dy:25,label:'C',
        base:[d.b,d.h]
      }

    ];

    for(const z of positions){

      P.prism(
        z.x,350-z.h,
        z.w,z.h,z.dx,z.dy
      );

      P.text(
        z.label,
        z.x+z.w/2,
        390,C.ink,28
      );

      if(
        z.base.every(Number.isFinite)
      ){

        P.text(
          `${f(z.base[0])} × ${f(z.base[1])} m²`,
          z.x+z.w/2,
          425,C.ink,18
        );

      }

    }

    P.floor(25,875,350);

    if(d.m!==undefined){

      P.datum('m',d.m,'kg',450,55);

    }

    P.note('Tres orientaciones del mismo bloque. Esquema no a escala.');

  });

  register('compareContactAreas',(P,d)=>{

    const a1 = d.A1||1;
    const a2 = d.A2||0.5;

    const largest = Math.max(a1,a2);

    const w1 = 110+190*a1/largest;
    const w2 = 110+190*a2/largest;

    P.prism(
      240-w1/2,230,
      w1,110,45,35
    );

    P.prism(
      660-w2/2,160,
      w2,180,45,35
    );

    P.floor(45,855,340);

    P.datum('A₁',d.A1,'m²',240,405);
    P.datum('A₂',d.A2,'m²',660,405);

    if(d.force!==undefined){

      P.arrow(240,90,240,195,C.red,5);
      P.arrow(660,45,660,125,C.red,5);

      P.datum(
        'F',d.force,'N',
        240,55,C.red
      );

      P.datum(
        'F',d.force,'N',
        660,25,C.red
      );

    }

    P.note('Superficies de contacto. Esquema no a escala.');

  });

  function oblique(P,d,withWeight=false){

    const x = 450;
    const y = 235;

    const upward = d.direction==='up';

    const angle =
      Number.isFinite(d.angle)
        ? d.angle
        : 30;

    const surfaceAngle =
      d.reference==='normal'
        ? 90-angle
        : angle;

    const rad =
      surfaceAngle*Math.PI/180;

    const length = 180;

    const ex = x+length*Math.cos(rad);
    const ey = y-length*Math.sin(rad);

    P.rect(
      270,y,360,120,
      C.body
    );

    P.floor(90,810,355);

    P.line(
      x,y,x+235,y,
      C.gray,2,[8,6]
    );

    P.line(
      x,y,x,y-205,
      C.gray,2,[8,6]
    );

    if(upward){

      P.arrow(x,y,ex,ey,C.red,6);

    }else{

      P.arrow(ex,ey,x,y,C.red,6);

    }

    if(d.force!==undefined){

      P.datum(
        'F',d.force,'N',
        700,65,C.red
      );

    }else{

      P.text('F = ?',700,65,C.red,26);

    }

    const start =
      d.reference==='normal'
        ? -Math.PI/2
        : -rad;

    const end =
      d.reference==='normal'
        ? -rad
        : 0;

    const radius = 70;

    const ctxPoints = [];

    for(let i=0;i<=24;i++){

      const t =
        start+(end-start)*i/24;

      ctxPoints.push([

        x+radius*Math.cos(t),
        y+radius*Math.sin(t)

      ]);

    }

    for(let i=1;i<ctxPoints.length;i++){

      P.line(
        ...ctxPoints[i-1],
        ...ctxPoints[i],
        C.blue,2
      );

    }

    const mid = (start+end)/2;

    P.text(
      `${f(angle)}°`,
      x+105*Math.cos(mid),
      y+105*Math.sin(mid),
      C.blue,23
    );

    if(withWeight){

      P.datum('m',d.m,'kg',450,300);

    }

    P.datum('A',d.A,'m²',450,415);

    if(d.P!==undefined){

      P.datum('P',d.P,'Pa',160,75);

    }

  }

  register(
    'obliquePressure',
    (P,d)=>oblique(P,d,false)
  );

  register(
    'obliqueWeightPressure',
    (P,d)=>oblique(P,d,true)
  );

  // ==========================================
  // PRESION HIDROSTATICA
  // ==========================================

  register('hydrostaticTank',(P,d)=>{

    const surface =
      P.tank(160,65,550,340,0.78);

    P.circle(430,385,7,C.blue,null);

    P.dimension(
      740,385,740,surface,
      d.h!==undefined && d.unknown!=='h'
        ? `h = ${f(d.h)} m`
        : 'h = ?',
      65
    );

    if(d.rho!==undefined && d.unknown!=='rho'){

      P.datum(
        'ρ',d.rho,'kg/m³',
        430,240,C.blue
      );

    }else if(d.unknown==='rho'){

      P.text('ρ = ?',430,240,C.blue,27);

    }

    if(d.P!==undefined){

      P.datum(
        'P',d.P,'Pa',
        430,345
      );

    }

    if(d.Patm!==undefined){

      P.datum(
        'Patm',d.Patm,'Pa',
        430,55
      );

    }

    P.note('Profundidad medida desde la superficie libre.');

  });

  register('hydrostaticPoints',(P,d)=>{

    const surface =
      P.tank(100,60,650,350,0.85);

    const available = 265;

    const maxDepth =
      Math.max(d.hA||1,d.hB||2);

    const yA =
      surface+available*(d.hA||1)/maxDepth;

    const yB =
      surface+available*(d.hB||2)/maxDepth;

    P.circle(280,yA,7,C.blue,null);
    P.circle(280,yB,7,C.blue,null);

    P.text('A',250,yA,C.ink,24);
    P.text('B',250,yB,C.ink,24);

    P.dimension(
      440,yA,440,surface,
      `hA = ${f(d.hA)} m`,
      65
    );

    P.dimension(
      650,yB,650,surface,
      `hB = ${f(d.hB)} m`,
      65
    );

    P.datum(
      'ρ',d.rho,'kg/m³',
      450,450
    );

  });

  register('compareFluidPressure',(P,d)=>{

    const y = 85;
    const h = 290;

    const surface =
      P.tank(75,y,290,h,0.8,'#fde68a');

    P.tank(
      535,y,290,h,0.8,
      C.water
    );

    P.datum(
      'ρA',d.rhoA,'kg/m³',
      220,250
    );

    P.datum(
      'ρB',d.rhoB,'kg/m³',
      680,250
    );

    P.dimension(
      440,375,440,surface,
      `h = ${f(d.h)} m`,
      0
    );

    P.text('A',220,420,C.ink,28);
    P.text('B',680,420,C.ink,28);

  });

  register('communicatingPressure',(P,d)=>{

    const surface = 150;
    const bottom = 365;

    P.polygon([

      [80,surface],
      [280,surface],
      [245,bottom],
      [115,bottom]

    ],C.water,null);

    P.line(60,80,115,bottom);
    P.line(115,bottom,245,bottom);
    P.line(245,bottom,300,80);

    P.rect(
      360,surface,180,bottom-surface,
      C.water,null
    );

    P.line(360,80,360,bottom);
    P.line(360,bottom,540,bottom);
    P.line(540,bottom,540,80);

    P.polygon([

      [660,surface],
      [780,surface],
      [835,bottom],
      [605,bottom]

    ],C.water,null);

    P.line(680,80,605,bottom);
    P.line(605,bottom,835,bottom);
    P.line(835,bottom,760,80);

    P.line(80,surface,280,surface,C.waterLine);
    P.line(360,surface,540,surface,C.waterLine);
    P.line(660,surface,780,surface,C.waterLine);

    for(const [x,label] of [

      [180,'A'],
      [450,'B'],
      [720,'C']

    ]){

      P.circle(x,285,7,C.blue,null);
      P.text(label,x,320,C.ink,26);

    }

    P.line(
      100,285,800,285,
      C.gray,2,[8,7]
    );

    P.note('Puntos situados a igual profundidad.');

  });

  // ==========================================
  // BUZO
  // ==========================================

  register('diver',(P,d)=>{

    const surface =
      P.tank(60,70,780,345,0.85);

    P.circle(310,260,30,'#fde68a');

    P.rect(
      285,248,48,20,
      '#60a5fa'
    );

    P.ellipse(
      410,285,75,30,
      C.border
    );

    P.rect(
      365,240,90,30,
      '#fbbf24'
    );

    P.line(
      380,295,325,340,
      C.border,13
    );

    P.line(
      470,280,535,310,
      C.border,15
    );

    P.line(
      470,295,530,340,
      C.border,15
    );

    P.line(
      535,310,565,290,
      C.blue,14
    );

    P.line(
      530,340,560,350,
      C.blue,14
    );

    P.circle(290,215,7,C.white,C.waterLine);
    P.circle(275,190,10,C.white,C.waterLine);
    P.circle(260,155,12,C.white,C.waterLine);

    P.dimension(
      690,285,690,surface,
      `h = ${f(d.h)} m`,
      65
    );

    P.datum(
      'ρ',d.rho,'kg/m³',
      450,455
    );

    if(d.Patm!==undefined){

      P.datum(
        'Patm',d.Patm,'Pa',
        450,45
      );

    }

  });

  // ==========================================
  // SUBMARINO
  // ==========================================

  register('submarine',(P,d)=>{

    const surface =
      P.tank(60,70,780,345,0.85);

    P.ellipse(
      400,285,180,55,
      '#94a3b8'
    );

    P.rect(
      350,205,90,45,
      '#94a3b8'
    );

    P.line(395,205,395,175,C.border,8);
    P.line(395,175,425,175,C.border,8);

    P.polygon([

      [230,285],
      [185,250],
      [185,320]

    ],'#94a3b8');

    for(let i=0;i<4;i++){

      P.circle(
        310+i*60,285,15,
        '#dbeafe'
      );

    }

    P.dimension(
      700,285,700,surface,
      `h = ${f(d.h)} m`,
      65
    );

    P.datum(
      'ρ',d.rho,'kg/m³',
      450,455
    );

  });

})();
