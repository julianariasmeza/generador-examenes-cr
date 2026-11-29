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
        x,y,color,25
      );

    }else if(Number.isFinite(d[key])){

      P.datum(
        label,d[key],unit,
        x,y,color
      );

    }

  }

  // ==========================================
  // LEY DE BOYLE: PISTONES
  // ==========================================

  register('boylePistons',(P,d)=>{

    const bottom = 355;
    const top = 115;

    const width = 220;

    function piston(x,state){

      // Alturas esquematicas para evitar
      // revelar la relacion entre volumenes.

      const height = 170;

      const py = bottom-height;

      P.rect(
        x+2,py+16,
        width-4,height-18,
        C.water,null
      );

      P.line(
        x,top,x,bottom,
        C.border,4
      );

      P.line(
        x,bottom,x+width,bottom,
        C.border,4
      );

      P.line(
        x+width,bottom,
        x+width,top,
        C.border,4
      );

      P.rect(
        x,py,width,16,
        '#94a3b8'
      );

      P.line(
        x+width/2,95,
        x+width/2,py,
        C.border,12
      );

      P.rect(
        x+width/2-55,
        85,110,12,
        '#94a3b8'
      );

      // Igual numero de particulas
      // en los dos estados.

      for(let i=0;i<20;i++){

        const col = i%5;
        const row = Math.floor(i/5);

        const px =
          x+25+col*(width-50)/4;

        const yy =
          py+35+row*(height-55)/3;

        P.circle(
          px,yy,5,
          C.blue,null
        );

      }

      P.text(
        state===1
          ? 'Estado inicial'
          : 'Estado final',
        x+width/2,45,C.ink,26
      );

      known(
        P,d,'P'+state,
        state===1?'P₁':'P₂',
        d.pressureUnit||'Pa',
        x+width/2,390
      );

      known(
        P,d,'V'+state,
        state===1?'V₁':'V₂',
        d.volumeUnit||'L',
        x+width/2,430
      );

    }

    piston(100,1);
    piston(580,2);

    P.arrow(
      365,255,535,255,
      C.gray,4
    );

    P.text(
      'T constante',
      450,210,C.blue,22
    );

    P.note(
      'Cantidad fija de gas. Esquema no realizado a escala.'
    );

  });

  // ==========================================
  // EXPANSION DE BURBUJAS
  // ==========================================

  register('boyleBubble',(P,d)=>{

    const surface = 95;

    P.rect(
      60,surface,780,320,
      C.water,null
    );

    P.line(
      60,surface,840,surface,
      C.waterLine,4
    );

    P.text(
      'Superficie libre',
      450,45,C.ink,26
    );

    const x = 310;

    const radius = 25;

    const y1 = 365;

    // La burbuja superior queda completamente
    // dentro del liquido.

    const y2 =
      d.h2===0
        ? surface+radius+3
        : 200;

    P.circle(
      x,y1,radius,
      C.top,C.waterLine
    );

    P.circle(
      x,y2,radius,
      C.top,C.waterLine
    );

    P.arrow(
      x,y1-radius-10,
      x,y2+radius+10,
      C.blue,4
    );

    P.text(
      'Estado inicial',
      150,y1,C.ink,21
    );

    P.text(
      'Estado final',
      150,y2,C.ink,21
    );

    known(
      P,d,'V1','V₁',
      d.volumeUnit||'cm³',
      475,y1
    );

    known(
      P,d,'V2','V₂',
      d.volumeUnit||'cm³',
      475,y2
    );

    if(d.unknown==='h1'){

      P.dimension(
        720,y1,720,surface,
        'h₁ = ?',65
      );

    }else if(Number.isFinite(d.h1)){

      P.dimension(
        720,y1,720,surface,
        `h₁ = ${f(d.h1)} m`,
        65
      );

    }

    if(
      Number.isFinite(d.h2) &&
      d.h2>0
    ){

      P.dimension(
        620,y2,620,surface,
        `h₂ = ${f(d.h2)} m`,
        -65
      );

    }

    if(d.h2===0){

      P.text(
        'h₂ = 0 m',
        650,65,C.blue,23
      );

    }

    if(Number.isFinite(d.rhoFluid)){

      P.datum(
        'ρ',d.rhoFluid,'kg/m³',
        450,445
      );

    }

    if(d.conceptual){

      P.text(
        'P₂, V₂',
        475,y2,C.ink,25
      );

      P.text(
        'P₁, V₁',
        475,y1,C.ink,25
      );

    }

    P.note(
      'Radios y profundidades representados esquemáticamente.'
    );

  });

})();
