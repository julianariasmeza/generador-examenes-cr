'use strict';

(() => {

  const U=window.STEMUndecimo;
  const {e}=U.constants;
  const {rand,pick,f,exact,numeric,conceptual}=U;

  function add(id,topic,defaults,build,kind='numeric'){
    U.register(id,{
      topic,
      defaults,
      kind,
      itemTypes:['sel','short','development'],

      generate(parameters){

        const d=parameters===undefined
          ?defaults()
          :{...parameters};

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
      undecimoFigure:{type,data:{...data}}
    };
  }

  function pos(d,...keys){
    for(const key of keys){
      U.positive(d[key],key);
    }
  }

  const current='Corriente eléctrica';
  const ohm='Ley de Ohm';
  const graphs='Gráficas de voltaje y corriente';
  const resistivity='Resistividad eléctrica';
  const power='Potencia eléctrica';
  const energy='Energía y consumo eléctrico';
  const safety='Instalaciones y seguridad eléctrica';

  // =====================================
  // 8 MODELOS DE CORRIENTE ELECTRICA
  // =====================================

  for(const [suffix,unit,scale] of [
    ['seconds','s',1],
    ['minutes','min',60]
  ]){

    add('current-intensity-'+suffix,current,

      ()=>({Q:rand(10,90),t:rand(2,20)}),

      d=>{
        pos(d,'Q','t');

        const t=d.t*scale;
        const I=d.Q/t;

        return num(
          `Por un conductor pasan ${exact(d.Q)} C de carga en ${exact(d.t)} ${unit}. Determine la intensidad media de corriente.`,
          I,'A',
          `I = Q/t\nI = ${exact(d.Q)}/${exact(t)}`,
          [d.Q*t,t/d.Q,I*60]
        );
      }
    );

    add('current-charge-'+suffix,current,

      ()=>({I:rand(2,30)/10,t:rand(2,20)}),

      d=>{
        pos(d,'I','t');

        const t=d.t*scale;
        const Q=d.I*t;

        return num(
          `Por un conductor circula una corriente constante de ${exact(d.I)} A durante ${exact(d.t)} ${unit}. Determine la cantidad de carga que atraviesa una sección transversal.`,
          Q,'C',
          `Q = It\nQ = (${exact(d.I)})(${exact(t)})`,
          [d.I/t,t/d.I,Q/60]
        );
      }
    );

    add('current-time-'+suffix,current,

      ()=>({Q:rand(10,90),I:rand(2,30)/10}),

      d=>{
        pos(d,'Q','I');

        const t=d.Q/d.I/scale;

        return num(
          `Una corriente constante de ${exact(d.I)} A transporta ${exact(d.Q)} C. Determine el tiempo en ${unit}.`,
          t,unit,
          `t = Q/I\nTiempo en ${unit} = ${exact(d.Q)}/[(${exact(d.I)})(${scale})]`,
          [d.Q*d.I/scale,d.I/d.Q/scale,t*60]
        );
      }
    );

  }

  add('current-electron-count',current,

    ()=>({I:rand(2,20)/10,t:rand(2,60)}),

    d=>{
      pos(d,'I','t');

      const N=d.I*d.t/e;

      return num(
        `Una corriente constante de ${exact(d.I)} A circula durante ${exact(d.t)} s. Determine aproximadamente cuántos electrones atraviesan una sección del conductor. Considere e = 1,602 × 10⁻¹⁹ C.`,
        N,'electrones',
        `Q = It\nN = Q/e\nN = (${exact(d.I)})(${exact(d.t)})/(1,602 × 10⁻¹⁹)`,
        [N/d.t,N*d.t,N*e]
      );
    }
  );

  add('current-from-electrons',current,

    ()=>({N:rand(2,90),t:rand(2,20)}),

    d=>{
      pos(d,'N','t');

      const Q=d.N*1e18*e;
      const I=Q/d.t;

      return num(
        `Durante ${exact(d.t)} s atraviesan un conductor ${exact(d.N)} × 10¹⁸ electrones. Determine la magnitud de la corriente media. Considere e = 1,602 × 10⁻¹⁹ C.`,
        I,'A',
        `Q = Ne\nI = Ne/t\nI = (${exact(d.N)} × 10¹⁸)(1,602 × 10⁻¹⁹)/${exact(d.t)}`,
        [Q*d.t,Q,I*1000]
      );
    }
  );

  // =====================================
  // 12 MODELOS DE LEY DE OHM
  // =====================================

  const scales=[
    ['standard','A',1,'Ω',1,'V',1],
    ['milli','mA',1e-3,'Ω',1,'V',1],
    ['kilo','mA',1e-3,'kΩ',1e3,'V',1],
    ['micro','µA',1e-6,'MΩ',1e6,'V',1]
  ];

  for(const [id,Iu,Is,Ru,Rs,Vu,Vs] of scales){

    add('ohm-current-'+id,ohm,

      ()=>({
        V:rand(2,48),
        R:rand(2,30)
      }),

      d=>{
        pos(d,'V','R');

        const V=d.V*Vs;
        const R=d.R*Rs;
        const I=V/R/Is;

        return figure(num(
          `Una resistencia óhmica de ${exact(d.R)} ${Ru} está sometida a una diferencia de potencial de ${exact(d.V)} ${Vu}. Determine la corriente en ${Iu}.`,
          I,Iu,
          `I = V/R\nI = ${f(V)}/${f(R)}\nConvierta a ${Iu}\nI`,
          [V*R/Is,R/V/Is,I*1000]
        ),'simple-resistor',{
          V:d.V,Vu,R:d.R,Ru,target:'I'
        });
      }
    );

    add('ohm-voltage-'+id,ohm,

      ()=>({
        I:rand(2,30),
        R:rand(2,30)
      }),

      d=>{
        pos(d,'I','R');

        const I=d.I*Is;
        const R=d.R*Rs;
        const V=I*R/Vs;

        return figure(num(
          `Por una resistencia óhmica de ${exact(d.R)} ${Ru} circula una corriente de ${exact(d.I)} ${Iu}. Determine la diferencia de potencial entre sus extremos.`,
          V,Vu,
          `V = IR\nV = (${f(I)})(${f(R)})`,
          [I/R,R/I,V*1000]
        ),'simple-resistor',{
          I:d.I,Iu,R:d.R,Ru,target:'V'
        });
      }
    );

    add('ohm-resistance-'+id,ohm,

      ()=>({
        V:rand(2,48),
        I:rand(2,30)
      }),

      d=>{
        pos(d,'V','I');

        const V=d.V*Vs;
        const I=d.I*Is;
        const R=V/I/Rs;

        return figure(num(
          `Una resistencia óhmica conduce ${exact(d.I)} ${Iu} cuando se aplica un voltaje de ${exact(d.V)} ${Vu}. Determine su resistencia en ${Ru}.`,
          R,Ru,
          `R = V/I\nR = ${f(V)}/${f(I)}\nConvierta a ${Ru}\nR`,
          [V*I/Rs,I/V/Rs,R*1000]
        ),'simple-resistor',{
          V:d.V,Vu,I:d.I,Iu,target:'R'
        });
      }
    );

  }

  // =====================================
  // 5 MODELOS DE GRAFICAS
  // =====================================

  for(const target of [
    'resistance','voltage','current',
    'conductance','comparison'
  ]){

    add('ohm-graph-'+target,graphs,

      ()=>({
        R:rand(2,12),
        I:rand(2,5)
      }),

      d=>{
        pos(d,'R','I');

        const V=d.R*d.I;

        const data={
          R:d.R,
          I:d.I,
          V,
          target,
          xAxis:'I (A)',
          yAxis:'V (V)'
        };

        const base=
          `La gráfica V contra I de un conductor óhmico pasa por el origen y por el punto (${exact(d.I)} A; ${exact(V)} V). `;

        let z;

        if(target==='resistance'){

          z=num(
            base+'Determine la resistencia.',
            d.R,'Ω',
            `R = ΔV/ΔI\nR = ${exact(V)}/${exact(d.I)}`,
            [1/d.R,V*d.I,V]
          );

        }else if(target==='voltage'){

          z=num(
            base+`Determine el voltaje para una corriente de ${exact(2*d.I)} A.`,
            2*V,'V',
            `R = ${exact(V)}/${exact(d.I)}\nV₂ = R I₂\nV₂ = (${exact(d.R)})(${exact(2*d.I)})`,
            [V,V/2,4*V]
          );

        }else if(target==='current'){

          z=num(
            base+`Determine la corriente cuando el voltaje es ${exact(3*V)} V.`,
            3*d.I,'A',
            `R = ${exact(V)}/${exact(d.I)}\nI₂ = V₂/R\nI₂ = ${exact(3*V)}/${exact(d.R)}`,
            [d.I,2*d.I,4*d.I]
          );

        }else if(target==='conductance'){

          z=num(
            base+'Determine la conductancia del conductor.',
            1/d.R,'S',
            `G = I/V\nG = ${exact(d.I)}/${exact(V)}`,
            [d.R,V*d.I,1/V]
          );

        }else{

          z=conceptual(
            base+'¿Qué representa la pendiente de esta gráfica?',
            'La resistencia eléctrica.',
            [
              'La potencia eléctrica.',
              'La carga eléctrica.',
              'La energía eléctrica.'
            ],
            'En una gráfica V contra I, la pendiente es ΔV/ΔI = R.'
          );

        }

        return figure(z,'ohm-graph',data);

      },
      target==='comparison'?'conceptual':'numeric'
    );

  }

  // =====================================
  // 5 MODELOS DE RESISTIVIDAD
  // =====================================

  for(const target of [
    'resistance','length','area','rho','ratio'
  ]){

    add('resistivity-'+target,resistivity,

      ()=>({
        rho:rand(2,8)*1e-8,
        L:rand(2,30),
        A:rand(1,8)
      }),

      d=>{
        pos(d,'rho','L','A');

        const A=d.A*1e-6;
        const R=d.rho*d.L/A;

        const base='Un alambre uniforme, a temperatura constante, ';

        if(target==='resistance'){

          return num(
            base+`tiene longitud ${exact(d.L)} m, sección transversal ${exact(d.A)} mm² y resistividad ${f(d.rho)} Ω·m. Determine su resistencia.`,
            R,'Ω',
            `R = ρL/A\nR = (${f(d.rho)})(${exact(d.L)})/${f(A)}`,
            [R*1e-6,R*d.L,R/2]
          );

        }

        if(target==='length'){

          return num(
            base+`tiene resistencia ${exact(R)} Ω, sección transversal ${exact(d.A)} mm² y resistividad ${f(d.rho)} Ω·m. Determine su longitud.`,
            d.L,'m',
            `L = RA/ρ\nL = (${exact(R)})(${f(A)})/${f(d.rho)}`,
            [d.L*1e6,d.L/2,d.L*2]
          );

        }

        if(target==='area'){

          return num(
            base+`tiene resistencia ${exact(R)} Ω, longitud ${exact(d.L)} m y resistividad ${f(d.rho)} Ω·m. Determine su área transversal en mm².`,
            d.A,'mm²',
            `A = ρL/R\nA = (${f(d.rho)})(${exact(d.L)})/${exact(R)}\nConvierta a mm²\nA`,
            [A,d.A/2,d.A*2]
          );

        }

        if(target==='rho'){

          return num(
            base+`tiene resistencia ${exact(R)} Ω, longitud ${exact(d.L)} m y sección transversal ${exact(d.A)} mm². Determine su resistividad.`,
            d.rho,'Ω·m',
            `ρ = RA/L\nρ = (${exact(R)})(${f(A)})/${exact(d.L)}`,
            [d.rho*1e6,d.rho*2,d.rho/2]
          );

        }

        return num(
          `Un alambre de resistencia inicial ${exact(R)} Ω se sustituye por otro del mismo material y temperatura, con el doble de longitud y la mitad del área transversal. Determine la nueva resistencia.`,
          4*R,'Ω',
          `R₂/R₁ = (L₂/L₁)/(A₂/A₁)\nR₂ = (${exact(R)})(2)/(0,5)`,
          [R,2*R,R/2]
        );

      }
    );

  }

  // =====================================
  // 8 MODELOS DE POTENCIA
  // =====================================

  const powerModels=[
    ['VI','V','I','P'],
    ['IR','I','R','P'],
    ['VR','V','R','P'],
    ['PV','P','V','I'],
    ['PI','P','I','V'],
    ['PR','P','R','I'],
    ['IP','I','P','R'],
    ['VP','V','P','R']
  ];

  const names={
    V:'voltaje',
    I:'corriente',
    R:'resistencia',
    P:'potencia'
  };

  const unit={
    V:'V',
    I:'A',
    R:'Ω',
    P:'W'
  };

  const equations={
    VI:['P = VI',d=>d.V*d.I,
        d=>`(${exact(d.V)})(${exact(d.I)})`],

    IR:['P = I²R',d=>d.I**2*d.R,
        d=>`(${exact(d.I)})²(${exact(d.R)})`],

    VR:['P = V²/R',d=>d.V**2/d.R,
        d=>`(${exact(d.V)})²/${exact(d.R)}`],

    PV:['I = P/V',d=>d.P/d.V,
        d=>`${exact(d.P)}/${exact(d.V)}`],

    PI:['V = P/I',d=>d.P/d.I,
        d=>`${exact(d.P)}/${exact(d.I)}`],

    PR:['I = √(P/R)',d=>Math.sqrt(d.P/d.R),
        d=>`√(${exact(d.P)}/${exact(d.R)})`],

    IP:['R = P/I²',d=>d.P/d.I**2,
        d=>`${exact(d.P)}/(${exact(d.I)})²`],

    VP:['R = V²/P',d=>d.V**2/d.P,
        d=>`(${exact(d.V)})²/${exact(d.P)}`]
  };

  for(const [id,a,b,target] of powerModels){

    add('electric-power-'+id.toLowerCase(),power,

      ()=>{
        const I=rand(1,10);
        const R=rand(2,20);
        const values={I,R,V:I*R,P:I*I*R};

        return {
          [a]:values[a],
          [b]:values[b]
        };
      },

      d=>{
        pos(d,a,b);

        const [formula,calculate,substitute]=equations[id];

        const value=calculate(d);

        return num(
          `Un resistor óhmico funciona con ${names[a]} de ${exact(d[a])} ${unit[a]} y ${names[b]} de ${exact(d[b])} ${unit[b]}. Determine el valor de ${names[target]}.`,
          value,unit[target],
          formula+'\n'+target+' = '+substitute(d),
          [value*2,value/2,d[a]*d[b]]
        );
      }
    );

  }

  // =====================================
  // 7 MODELOS DE ENERGIA Y CONSUMO
  // =====================================

  add('electric-energy-joules',energy,

    ()=>({P:rand(2,20)*100,t:rand(2,30)}),

    d=>{
      pos(d,'P','t');

      return num(
        `Un aparato de potencia constante ${exact(d.P)} W funciona durante ${exact(d.t)} min. Determine la energía consumida en joules.`,
        d.P*d.t*60,'J',
        `E = Pt\nE = (${exact(d.P)})(${exact(d.t)} × 60)`,
        [d.P*d.t,d.P*d.t/60,d.P/d.t]
      );
    }
  );

  add('electric-energy-kwh',energy,

    ()=>({P:rand(2,20)*100,t:rand(2,10)}),

    d=>{
      pos(d,'P','t');

      return num(
        `Un electrodoméstico de ${exact(d.P)} W funciona durante ${exact(d.t)} h a potencia constante. Determine su consumo en kWh.`,
        d.P*d.t/1000,'kWh',
        `E = Pt\nE = (${exact(d.P)}/1000)(${exact(d.t)})`,
        [d.P*d.t,d.P*d.t/3600,d.P/d.t/1000]
      );
    }
  );

  add('electric-energy-month',energy,

    ()=>({
      P:rand(2,20)*100,
      h:rand(1,8),
      days:rand(20,30)
    }),

    d=>{
      pos(d,'P','h','days');

      return num(
        `Un aparato de ${exact(d.P)} W funciona ${exact(d.h)} horas diarias durante ${exact(d.days)} días. Determine su consumo total en kWh.`,
        d.P*d.h*d.days/1000,'kWh',
        `E = Pt\nE = (${exact(d.P)}/1000)(${exact(d.h)})(${exact(d.days)})`,
        [d.P*d.h/1000,d.P*d.days/1000,d.P*d.h*d.days]
      );
    }
  );

  add('electric-energy-cost',energy,

    ()=>({
      E:rand(20,200),
      tariff:rand(7,15)*10
    }),

    d=>{
      pos(d,'E','tariff');

      return num(
        `Una vivienda consume ${exact(d.E)} kWh. Si la tarifa variable es de ₡${exact(d.tariff)} por kWh, determine el costo por consumo, sin impuestos ni cargos fijos.`,
        d.E*d.tariff,'CRC',
        `Costo = consumo × tarifa\nCosto = (${exact(d.E)})(${exact(d.tariff)})`,
        [d.E+d.tariff,d.E*d.tariff/1000,d.E*d.tariff*2]
      );
    }
  );

  add('electric-energy-time',energy,

    ()=>({
      E:rand(2,20),
      P:rand(2,20)*100
    }),

    d=>{
      pos(d,'E','P');

      return num(
        `Un aparato de ${exact(d.P)} W consume ${exact(d.E)} kWh. Si su potencia permanece constante, determine el tiempo de funcionamiento en horas.`,
        d.E*1000/d.P,'h',
        `t = E/P\nt = ${exact(d.E)}/(${exact(d.P)}/1000)`,
        [d.E/d.P,d.E*d.P/1000,d.E*1000/d.P/60]
      );
    }
  );

  add('electric-energy-power',energy,

    ()=>({E:rand(2,20),t:rand(2,10)}),

    d=>{
      pos(d,'E','t');

      return num(
        `Un aparato consume ${exact(d.E)} kWh durante ${exact(d.t)} h. Determine su potencia media en watts.`,
        d.E*1000/d.t,'W',
        `P = E/t\nP = (${exact(d.E)} × 1000)/${exact(d.t)}`,
        [d.E/d.t,d.E*d.t*1000,d.E*1000]
      );
    }
  );

  add('electric-energy-conversion',energy,

    ()=>({E:rand(2,30)}),

    d=>{
      pos(d,'E');

      return num(
        `Convierta un consumo eléctrico de ${exact(d.E)} kWh a joules.`,
        d.E*3.6e6,'J',
        `1 kWh = 3,6 × 10⁶ J\nE = (${exact(d.E)})(3,6 × 10⁶)`,
        [d.E*3600,d.E*1000,d.E*60]
      );
    }
  );

  // =====================================
  // 5 MODELOS DE INSTALACIONES Y SEGURIDAD
  // =====================================

  const concepts=[
    [
      'parallel-home',
      '¿Cómo se conectan normalmente los aparatos eléctricos de una vivienda?',
      'En paralelo.',
      ['En serie.','En un circuito abierto.','Sin diferencia de potencial.'],
      'La conexión en paralelo permite aplicar el mismo voltaje a cada aparato.'
    ],
    [
      'breaker',
      '¿Cuál es la función principal de un interruptor termomagnético?',
      'Interrumpir el circuito ante una sobrecorriente.',
      ['Aumentar el voltaje.','Almacenar energía.','Disminuir el consumo de todos los aparatos.'],
      'El interruptor protege el circuito frente a sobrecargas y cortocircuitos.'
    ],
    [
      'short-circuit',
      '¿Qué caracteriza a un cortocircuito eléctrico?',
      'Una trayectoria accidental de muy baja resistencia.',
      ['Una resistencia infinita.','Una corriente necesariamente nula.','Una desconexión normal de la fuente.'],
      'Una trayectoria de baja resistencia puede producir una corriente excesiva.'
    ]
  ];

  for(const [id,q,r,w,s] of concepts){

    U.register('electric-safety-'+id,{
      topic:safety,
      kind:'conceptual',
      itemTypes:['sel','short','development'],
      generate:()=>conceptual(q,r,w,s)
    });

  }

  add('electric-safety-total-current',safety,

    ()=>({
      V:120,
      P1:rand(2,8)*100,
      P2:rand(2,8)*100,
      P3:rand(2,8)*100
    }),

    d=>{
      pos(d,'V','P1','P2','P3');

      const P=d.P1+d.P2+d.P3;
      const I=P/d.V;

      return num(
        `Tres aparatos resistivos de ${exact(d.P1)} W, ${exact(d.P2)} W y ${exact(d.P3)} W funcionan simultáneamente en paralelo a ${exact(d.V)} V. Determine la corriente total.`,
        I,'A',
        `PT = P₁ + P₂ + P₃\nIT = PT/V\nIT = (${exact(d.P1)} + ${exact(d.P2)} + ${exact(d.P3)})/${exact(d.V)}`,
        [P*d.V,d.P1/d.V,I/3]
      );
    }
  );

  add('electric-safety-ideal-lamps',safety,

    ()=>({
      V:120,
      limit:pick([10,15,20]),
      P:pick([40,60,75,100])
    }),

    d=>{
      pos(d,'V','limit','P');

      const N=Math.floor(d.V*d.limit/d.P);

      return num(
        `En un modelo ideal, una fuente de ${exact(d.V)} V admite una corriente total máxima de ${exact(d.limit)} A. ¿Cuántas lámparas resistivas de ${exact(d.P)} W pueden conectarse en paralelo sin superar ese límite? Ignore márgenes de seguridad y corrientes de arranque. Este cálculo no constituye un criterio de instalación real.`,
        N,'lámparas',
        `Pmax = VImax\nN = parte entera de Pmax/P\nN = ⌊(${exact(d.V)})(${exact(d.limit)})/${exact(d.P)}⌋`,
        [N+1,N+2,Math.max(0,N-1)]
      );
    }
  );

})();
