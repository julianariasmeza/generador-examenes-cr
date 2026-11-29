'use strict';

(() => {

  const U=window.STEMUndecimo;
  const {k,e,me}=U.constants;
  const {rand,pick,f,exact,numeric}=U;

  const K=' Considere k = 9 × 10⁹ N·m²/C².';

  const coulomb='Ley de Coulomb';
  const potential='Potencial, trabajo y energía eléctrica';

  function add(id,topic,defaults,build){

    U.register(id,{
      topic,
      defaults,
      kind:'numeric',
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

  // 1. Cargas de igual magnitud.

  add('coulomb-equal-charges',coulomb,

    ()=>({
      F:rand(2,30)/10,
      r:rand(10,80)
    }),

    d=>{

      const r=U.positive(d.r)/100;
      const F=U.positive(d.F);
      const q=Math.sqrt(F*r*r/k)*1e6;

      return num(
        `Dos cargas puntuales de igual magnitud, separadas ${exact(d.r)} cm en el vacío, ejercen una fuerza de magnitud ${exact(F)} N. Determine la magnitud de cada carga en µC.`+K,
        q,'µC',
        `F = kq²/r²\n|q| = √(Fr²/k)\n|q| = √[(${exact(F)})(${exact(r)})²/(9 × 10⁹)]\nConvierta de C a µC\n|q|`,
        [q*q,q/2,q*2]
      );

    }
  );

  // 2. Cargas con relación conocida.

  add('coulomb-related-charges',coulomb,

    ()=>({
      F:rand(2,30)/10,
      r:rand(10,80),
      n:rand(2,5)
    }),

    d=>{

      const r=U.positive(d.r)/100;
      const F=U.positive(d.F);
      const n=U.positive(d.n);
      const q=Math.sqrt(F*r*r/(k*n))*1e6;

      return num(
        `Dos cargas puntuales están separadas ${exact(d.r)} cm en el vacío. La magnitud de la segunda carga es ${exact(n)} veces la primera. Si la fuerza eléctrica tiene una magnitud de ${exact(F)} N, determine la magnitud de la primera carga en µC.`+K,
        q,'µC',
        `|q₂| = n|q₁|\nF = knq₁²/r²\n|q₁| = √(Fr²/kn)\n|q₁| = √[(${exact(F)})(${exact(r)})²/((9 × 10⁹)(${exact(n)}))]\nConvierta de C a µC\n|q₁|`,
        [q*n,q/n,q*q]
      );

    }
  );

  // 3. Cargas expresadas en unidades diferentes.

  add('coulomb-mixed-units',coulomb,

    ()=>({
      q1:pick([-1,1])*rand(2,20),
      q2:pick([-1,1])*rand(10,90),
      r:rand(5,40)
    }),

    d=>{

      const a=U.finite(d.q1)*1e-6;
      const b=U.finite(d.q2)*1e-9;
      const r=U.positive(d.r)/1000;

      const F=k*Math.abs(a*b)/r**2;

      return num(
        `Dos cargas puntuales de ${exact(d.q1)} µC y ${exact(d.q2)} nC están separadas ${exact(d.r)} mm en el vacío. Calcule la magnitud de la fuerza eléctrica.`+K,
        F,'N',
        `F = k|q₁q₂|/r²\nF = (9 × 10⁹)|(${f(a)})(${f(b)})|/(${exact(r)})²`,
        [F*1000,F/1000,F*r]
      );

    }
  );

  // 4. Fuerza entre protones.

  add('coulomb-protons',coulomb,

    ()=>({r:rand(2,20)}),

    d=>{

      const r=U.positive(d.r)*1e-15;
      const F=k*e**2/r**2;

      return num(
        `Dos protones se encuentran separados ${exact(d.r)} × 10⁻¹⁵ m en el vacío. Determine la magnitud de la fuerza eléctrica entre ellos. Considere e = 1,602 × 10⁻¹⁹ C.`+K,
        F,'N',
        `F = ke²/r²\nF = (9 × 10⁹)(1,602 × 10⁻¹⁹)²/(${f(r)})²`,
        [F*r,F*2,F/2]
      );

    }
  );

  // 5. Fuerza entre un electrón y un protón.

  add('coulomb-electron-proton',coulomb,

    ()=>({r:rand(2,20)*10}),

    d=>{

      const r=U.positive(d.r)*1e-12;
      const F=k*e**2/r**2;

      return num(
        `Un electrón y un protón están separados ${exact(d.r)} × 10⁻¹² m en el vacío. Determine la magnitud de la fuerza de atracción eléctrica. Considere e = 1,602 × 10⁻¹⁹ C.`+K,
        F,'N',
        `F = ke²/r²\nF = (9 × 10⁹)(1,602 × 10⁻¹⁹)²/(${f(r)})²`,
        [F*r,F/2,F*4]
      );

    }
  );

  // 6. Comparación entre fuerza eléctrica y peso.

  add('coulomb-force-weight-ratio',coulomb,

    ()=>({r:rand(2,20)*10}),

    d=>{

      const r=U.positive(d.r)*1e-12;
      const F=k*e**2/r**2;
      const W=me*9.8;
      const ratio=F/W;

      return num(
        `Un electrón y un protón están separados ${exact(d.r)} × 10⁻¹² m en el vacío. ¿Cuántas veces representa la magnitud de la fuerza eléctrica respecto del peso del electrón? Considere e = 1,602 × 10⁻¹⁹ C, mₑ = 9,109 × 10⁻³¹ kg y g = 9,8 m/s².`+K,
        ratio,'',
        `F = ke²/r²\nF ≈ ${f(F)} N\nW = mₑg\nW ≈ ${f(W)} N\nF/W`,
        [1/ratio,ratio*2,ratio/2]
      );

    }
  );

  // 7. Potencial eléctrico de una carga puntual.

  add('electric-potential-point',potential,

    ()=>({
      q:pick([-1,1])*rand(2,20),
      r:rand(10,80)
    }),

    d=>{

      const q=U.finite(d.q)*1e-6;
      const r=U.positive(d.r)/100;
      const V=k*q/r;

      return num(
        `Una carga puntual de ${exact(d.q)} µC se encuentra en el vacío. Determine el potencial eléctrico a ${exact(d.r)} cm de ella, tomando V = 0 en el infinito.`+K,
        V,'V',
        `V = kq/r\nV = (9 × 10⁹)(${f(q)})/${exact(r)}`,
        [-V,V/r,V*r],
        {signed:true}
      );

    }
  );

  // 8. Potencial resultante.

  add('electric-potential-net',potential,

    ()=>({
      q1:pick([-1,1])*rand(2,15),
      q2:pick([-1,1])*rand(2,15),
      r1:rand(2,8)/10,
      r2:rand(2,8)/10
    }),

    d=>{

      const a=k*U.finite(d.q1)*1e-6/U.positive(d.r1);
      const b=k*U.finite(d.q2)*1e-6/U.positive(d.r2);
      const V=a+b;

      return num(
        `Un punto P se encuentra a ${exact(d.r1)} m de una carga de ${exact(d.q1)} µC y a ${exact(d.r2)} m de otra carga de ${exact(d.q2)} µC. Determine el potencial eléctrico resultante en P, en el vacío y con referencia nula en el infinito.`+K,
        V,'V',
        `VR = kq₁/r₁ + kq₂/r₂\nV₁ ≈ ${f(a)} V\nV₂ ≈ ${f(b)} V\nVR = V₁ + V₂`,
        [a-b,Math.abs(a)+Math.abs(b),-V],
        {signed:true}
      );

    }
  );

  // 9. Diferencia de potencial.

  add('electric-potential-difference',potential,

    ()=>({
      q:pick([-1,1])*rand(2,20),
      W:pick([-1,1])*rand(2,80)/1000
    }),

    d=>{

      const q=U.finite(d.q)*1e-6;

      U.positive(Math.abs(q));

      const V=U.finite(d.W)/q;

      return num(
        `Un agente externo realiza un trabajo de ${exact(d.W)} J al trasladar lentamente una carga de ${exact(d.q)} µC entre dos puntos de un campo electrostático. Si no cambia su energía cinética y solo actúan el campo y el agente externo, determine la diferencia de potencial Vf − Vi.`,
        V,'V',
        `ΔV = Wext/q\nΔV = ${exact(d.W)}/${f(q)}`,
        [-V,V*1e6,V/2],
        {signed:true}
      );

    }
  );

  // 10. Trabajo del agente externo.

  add('electric-external-work',potential,

    ()=>({
      q:pick([-1,1])*rand(2,20),
      V:pick([-1,1])*rand(10,90)*10
    }),

    d=>{

      const q=U.finite(d.q)*1e-6;
      const V=U.finite(d.V);
      const W=q*V;

      return num(
        `Una carga de ${exact(d.q)} µC se traslada entre dos puntos cuya diferencia de potencial Vf − Vi es ${exact(V)} V. Si solo actúan el campo electrostático y un agente externo, y la energía cinética no cambia, determine el trabajo del agente externo.`,
        W,'J',
        `Wext = qΔV\nWext = (${f(q)})(${exact(V)})`,
        [-W,W*1e6,W/2],
        {signed:true}
      );

    }
  );

  // 11. Trabajo de la fuerza eléctrica.

  add('electric-field-work',potential,

    ()=>({
      q:pick([-1,1])*rand(2,20),
      Vi:rand(10,90)*10,
      Vf:rand(10,90)*10
    }),

    d=>{

      const q=U.finite(d.q)*1e-6;
      const Vi=U.finite(d.Vi);
      const Vf=U.finite(d.Vf);
      const W=q*(Vi-Vf);

      return num(
        `Una carga de ${exact(d.q)} µC se desplaza desde un punto de potencial ${exact(Vi)} V hasta otro de potencial ${exact(Vf)} V. Determine el trabajo realizado por la fuerza eléctrica.`,
        W,'J',
        `Wcampo = q(Vi − Vf)\nWcampo = (${f(q)})(${exact(Vi)} − ${exact(Vf)})`,
        [-W,q*(Vi+Vf),W*2],
        {signed:true,scale:1e-3}
      );

    }
  );

  // 12. Energía potencial de dos cargas.

  add('electric-potential-energy',potential,

    ()=>({
      q1:pick([-1,1])*rand(2,20),
      q2:pick([-1,1])*rand(2,20),
      r:rand(10,80)
    }),

    d=>{

      const a=U.finite(d.q1)*1e-6;
      const b=U.finite(d.q2)*1e-6;
      const r=U.positive(d.r)/100;

      const energy=k*a*b/r;

      return num(
        `Dos cargas puntuales de ${exact(d.q1)} µC y ${exact(d.q2)} µC están separadas ${exact(d.r)} cm en el vacío. Determine la energía potencial eléctrica del sistema, tomando como referencia una separación infinita.`+K,
        energy,'J',
        `U = kq₁q₂/r\nU = (9 × 10⁹)(${f(a)})(${f(b)})/${exact(r)}`,
        [-energy,energy/r,energy*r],
        {signed:true}
      );

    }
  );

  // 13. Cambio de energía cinética.

  add('electric-kinetic-energy-change',potential,

    ()=>({
      q:pick([-1,1])*rand(2,20),
      Vi:rand(10,90)*10,
      Vf:rand(10,90)*10
    }),

    d=>{

      const q=U.finite(d.q)*1e-6;
      const Vi=U.finite(d.Vi);
      const Vf=U.finite(d.Vf);
      const deltaK=q*(Vi-Vf);

      return num(
        `Una partícula de carga ${exact(d.q)} µC se desplaza desde un potencial de ${exact(Vi)} V hasta otro de ${exact(Vf)} V. Si la única fuerza que realiza trabajo es la eléctrica, determine la variación de su energía cinética.`,
        deltaK,'J',
        `ΔK = Wcampo\nΔK = q(Vi − Vf)\nΔK = (${f(q)})(${exact(Vi)} − ${exact(Vf)})`,
        [-deltaK,deltaK*2,q*(Vi+Vf)],
        {signed:true,scale:1e-3}
      );

    }
  );

})();
