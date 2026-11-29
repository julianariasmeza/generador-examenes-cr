'use strict';

(() => {

  const M = window.STEMHydrostaticsFigures;
  const C = M.colors;
  const f = M.fmt;
  const register = M.register;

  function known(P,d,key,label,unit,x,y,color=C.ink){

    if(d.unknown===key){

      P.text(
        label+' = ?',
        x,y,color,24
      );

    }else if(Number.isFinite(d[key])){

      P.datum(
        label,d[key],unit,
        x,y,color
      );

    }

  }

  // ==========================================
  // PRENSA HIDRAULICA
  // ==========================================

  register('hydraulicPress',(P,d)=>{

    const left = 110;
    const right = 510;

    const w1 = 155;
    const w2 = 280;

    const top = 190;
    const bottom = 380;
    const connection = 310;

    P.polygon([

      [left,top],
      [left+w1,top],
      [left+w1,connection],
      [right,connection],
      [right,top],
      [right+w2,top],
      [right+w2,bottom],
      [left,bottom]

    ],C.water);

    P.rect(
      left,top-18,w1,18,
      '#94a3b8'
    );

    P.rect(
      right,top-18,w2,18,
      '#94a3b8'
    );

    const x1 = left+w1/2;
    const x2 = right+w2/2;

    P.arrow(
      x1,75,x1,top-23,
      C.red,6
    );

    known(
      P,d,'F1','F₁','N',
      x1,48,C.red
    );

    if(d.vehicle){

      // Carro sobre el piston grande.

      P.polygon([

        [530,125],
        [560,115],
        [600,75],
        [690,75],
        [730,115],
        [770,125],
        [770,155],
        [530,155]

      ],'#60a5fa');

      P.polygon([

        [610,85],
        [680,85],
        [710,115],
        [580,115]

      ],C.top);

      P.circle(580,155,17,C.border);
      P.circle(720,155,17,C.border);

      P.circle(580,155,7,'#cbd5e1');
      P.circle(720,155,7,'#cbd5e1');

      P.datum(
        'm',d.m,'kg',
        x2,45
      );

    }else{

      P.arrow(
        x2,top-23,x2,75,
        C.green,6
      );

      known(
        P,d,'F2','F₂','N',
        x2,48,C.green
      );

    }

    const areaUnit =
      d.areaUnit||'m²';

    const A1 =
      d.displayA1??d.A1;

    const A2 =
      d.displayA2??d.A2;

    if(d.unknown==='A1'){

      P.text(
        'A₁ = ?',x1,235
      );

    }else if(Number.isFinite(A1)){

      P.datum(
        'A₁',A1,areaUnit,
        x1,235
      );

    }

    if(d.unknown==='A2'){

      P.text(
        'A₂ = ?',x2,235
      );

    }else if(Number.isFinite(A2)){

      P.datum(
        'A₂',A2,areaUnit,
        x2,235
      );

    }

    known(
      P,d,'r1','r₁',
      d.radiusUnit||'m',
      x1,270
    );

    known(
      P,d,'r2','r₂',
      d.radiusUnit||'m',
      x2,270
    );

    if(Number.isFinite(d.areaRatio)){

      P.text(
        `A₂ = ${f(d.areaRatio)} A₁`,
        450,425,C.blue,25
      );

    }

    if(Number.isFinite(d.d1)){

      P.datum(
        'd₁',d.d1,
        d.displacementUnit||'m',
        x1,425
      );

    }

    if(d.unknown==='d2'){

      P.text(
        'd₂ = ?',
        x2,425,C.blue,25
      );

    }

    P.text(
      'Líquido incompresible',
      450,350,C.blue,24
    );

    P.note(
      'Sistema hidráulico ideal. Esquema no a escala.'
    );

  });

  // ==========================================
  // CUERPO SUMERGIDO
  // ==========================================

  register('submergedBody',(P,d)=>{

    P.tank(
      150,65,600,345,0.85
    );

    P.prism(
      330,225,220,125,55,35
    );

    P.arrow(
      440,250,440,135,
      C.green,6
    );

    P.text(
      'E',470,145,C.green,30
    );

    known(
      P,d,'V','V','m³',
      440,300
    );

    known(
      P,d,'rhoFluid','ρ','kg/m³',
      450,445
    );

  });

  // ==========================================
  // CUBO SUMERGIDO
  // ==========================================

  register('submergedCube',(P,d)=>{

    P.tank(
      130,60,640,355,0.85
    );

    P.prism(
      330,205,165,165,75,45
    );

    P.dimension(
      330,390,495,390,
      `a = ${f(d.a)} m`,
      22
    );

    P.arrow(
      412,205,412,125,
      C.green,6
    );

    P.text(
      'E',445,140,C.green,28
    );

    known(
      P,d,'rhoFluid','ρ','kg/m³',
      450,455
    );

  });

  // ==========================================
  // ESFERA SUMERGIDA
  // ==========================================

  register('submergedSphere',(P,d)=>{

    P.tank(
      130,60,640,355,0.85
    );

    P.sphere(
      450,275,100
    );

    P.circle(
      450,275,4,C.ink,null
    );

    P.line(
      450,275,550,275,
      C.blue,3
    );

    P.text(
      `r = ${f(d.r)} m`,
      500,245,C.blue,23
    );

    P.arrow(
      450,175,450,120,
      C.green,6
    );

    P.text(
      'E',480,135,C.green,28
    );

    known(
      P,d,'rhoFluid','ρ','kg/m³',
      450,455
    );

  });

  // ==========================================
  // COMPARACION DE EMPUJES
  // ==========================================

  register('compareBuoyancy',(P,d)=>{

    P.tank(
      65,85,330,300,0.85,
      '#fde68a'
    );

    P.tank(
      505,85,330,300,0.85,
      C.water
    );

    P.rect(
      170,220,120,110,
      C.body
    );

    P.rect(
      610,220,120,110,
      C.body
    );

    P.text(
      'A',230,275,C.ink,32
    );

    P.text(
      'B',670,275,C.ink,32
    );

    known(
      P,d,'rhoA','ρA','kg/m³',
      230,420
    );

    known(
      P,d,'rhoB','ρB','kg/m³',
      670,420
    );

    P.note(
      'Cuerpos de igual volumen completamente sumergidos.'
    );

  });

})();
