'use strict';

(() => {

  const M = window.STEMHydrostaticsFigures;
  const C = M.colors;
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
  // CUERPO FLOTANTE
  // ==========================================

  register('floatingBody',(P,d,ctx)=>{

    const surface =
      P.tank(100,75,700,325,0.65);

    const w = 230;
    const h = 175;

    const x = 335;

    // Esquema deliberadamente no proporcional
    // para no revelar porcentajes o volumen.

    const fraction = 0.55;

    const y =
      surface-h*(1-fraction);

    P.rect(
      x,y,w,h,
      C.wood,'#92400e'
    );

    ctx.save();

    ctx.globalAlpha = 0.28;

    P.rect(
      x+2,surface,
      w-4,y+h-surface-2,
      C.waterLine,null
    );

    ctx.restore();

    P.line(
      102,surface,798,surface,
      C.waterLine,2,[8,6]
    );

    P.text(
      'Cuerpo',
      450,y+45,C.ink,25
    );

    P.text(
      'Líquido',
      220,350,C.blue,24
    );

    known(
      P,d,'rhoBody','ρc','kg/m³',
      450,45
    );

    known(
      P,d,'rhoFluid','ρl','kg/m³',
      450,440
    );

    known(
      P,d,'m','m','kg',
      690,105
    );

    known(
      P,d,'V','V','m³',
      690,145
    );

    if(d.unknown==='E'){

      P.text(
        'E = ?',
        450,120,C.green,27
      );

    }

    if(d.unknown==='Vs'){

      P.text(
        'Vs = ?',
        450,surface+45,C.blue,25
      );

    }

    if(d.unknown==='percent'){

      P.text(
        '% sumergido = ?',
        450,surface+45,C.blue,22
      );

    }

    if(d.unknown==='emergedPercent'){

      P.text(
        '% emergido = ?',
        450,y+15,C.blue,22
      );

    }

    P.note(
      'Flotación libre. Esquema no realizado a escala.'
    );

  });

  // ==========================================
  // DINAMOMETRO Y PESO APARENTE
  // ==========================================

  register('apparentWeight',(P,d)=>{

    P.tank(
      120,190,660,230,0.82
    );

    // Soporte superior.

    P.line(
      310,30,590,30,
      C.border,5
    );

    for(let x=320;x<590;x+=20){

      P.line(
        x,30,x+12,15,
        C.gray,2
      );

    }

    P.line(
      450,30,450,65,
      C.border,4
    );

    // Cuerpo del dinamometro.

    P.rect(
      405,65,90,130,
      '#e2e8f0'
    );

    P.rect(
      420,80,60,100,
      C.white,C.gray,2
    );

    // Resorte.

    let lastX = 450;
    let lastY = 90;

    for(let i=0;i<10;i++){

      const x =
        i%2===0?435:465;

      const y =
        95+i*7;

      P.line(
        lastX,lastY,x,y,
        C.gray,3
      );

      lastX = x;
      lastY = y;

    }

    P.line(
      lastX,lastY,450,170,
      C.gray,3
    );

    P.line(
      450,170,450,290,
      C.border,3
    );

    // Objeto suspendido.

    P.rect(
      365,290,170,90,
      C.body
    );

    P.text(
      'Dinamómetro',
      650,95,C.ink,24
    );

    P.line(
      500,95,550,95,
      C.gray,2
    );

    known(
      P,d,'Wap','Wap','N',
      650,145,C.blue
    );

    known(
      P,d,'W','W','N',
      220,100
    );

    known(
      P,d,'m','m','kg',
      450,335
    );

    known(
      P,d,'V','V','m³',
      230,350
    );

    known(
      P,d,'rhoFluid','ρ','kg/m³',
      450,455
    );

    if(d.unknown==='E'){

      P.text(
        'E = ?',
        650,340,C.green,27
      );

    }

  });

  // ==========================================
  // FUERZAS SOBRE CUERPO SUMERGIDO
  // ==========================================

  register('buoyancyForces',(P,d)=>{

    P.tank(
      120,65,660,350,0.88
    );

    P.rect(
      350,230,200,105,
      C.body
    );

    // Flechas simbolicas de igual longitud.
    // No indican igualdad de magnitudes.

    P.arrow(
      410,230,410,130,
      C.green,6
    );

    P.arrow(
      490,335,490,435,
      C.red,6
    );

    P.text(
      'E',380,140,C.green,30
    );

    P.text(
      'W',525,425,C.red,30
    );

    known(
      P,d,'m','m','kg',
      450,280
    );

    known(
      P,d,'V','V','m³',
      220,325
    );

    known(
      P,d,'rhoFluid','ρ','kg/m³',
      650,190
    );

    P.text(
      d.unknown==='a'
        ? 'a = ?'
        : 'FR = ?',
      670,340,C.purple,28
    );

    P.note(
      'Flechas simbólicas: sus longitudes no representan magnitudes.'
    );

  });

})();
