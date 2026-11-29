'use strict';

(() => {

  const B = window.STEMPhysicsBank;
  const H = window.STEMHydrostaticsBank;

  const {rand,pick} = B;
  const {numeric,g,convert} = H;
  const F = H.formulas;
  const G = H.geometry;

  const d = n => B.fmt(n);

  const liquids = [
    {name:'agua',rho:1000},
    {name:'agua de mar',rho:1030},
    {name:'aceite',rho:850},
    {name:'glicerina',rho:1260}
  ];

  function figure(z,type,data){

    return {
      ...z,
      hydrostaticsData:{type,data}
    };

  }

  const models = [

    // A01: Principio de Arquimedes.

    ()=>B.item(

      'Según el principio de Arquímedes, ¿a qué equivale la magnitud del empuje sobre un cuerpo sumergido en un fluido en reposo?',

      'Al peso del fluido desplazado.',

      'E = ρ fluido × g × V desplazado.',

      [
        'A la masa del cuerpo sumergido.',
        'Al volumen total del recipiente.',
        'Siempre al peso del cuerpo sumergido.'
      ]

    ),

    // A02: Empuje en agua.

    ()=>{

      const V = rand(2,50)/1000;

      return figure(
        numeric(
          `Un cuerpo completamente sumergido en agua desplaza ${d(V)} m³. La densidad del agua es 1000 kg/m³. Determine el empuje.`+H.gravity,
          F.buoyancy(1000,V),
          'N',
          `E = ρgV = 1000 × 9,8 × ${d(V)}`,
          [1000*V,1000*g/V,1000*V/g]
        ),
        'submergedBody',
        {rhoFluid:1000,V}
      );

    },

    // A03: Empuje en otros liquidos.

    ()=>{

      const liquid = pick(liquids);
      const V = rand(5,80)/1000;

      return figure(
        numeric(
          `Un cuerpo completamente sumergido en ${liquid.name} desplaza ${d(V)} m³ de líquido. La densidad del líquido es ${liquid.rho} kg/m³. Determine el empuje.`+H.gravity,
          F.buoyancy(liquid.rho,V),
          'N',
          `E = ${liquid.rho} × 9,8 × ${d(V)}`,
          [
            liquid.rho*V,
            liquid.rho*g/V,
            1000*g*V
          ]
        ),
        'submergedBody',
        {rhoFluid:liquid.rho,V}
      );

    },

    // A04: Volumen desplazado.

    ()=>{

      const rho = pick([850,920,1000,1030]);
      const V = rand(5,50)/1000;
      const E = rho*g*V;

      return numeric(
        `Un cuerpo experimenta un empuje de ${d(E)} N dentro de un líquido de densidad ${rho} kg/m³. Determine el volumen desplazado.`+H.gravity,
        V,
        'm³',
        `V = E/(ρg) = ${d(E)}/(${rho} × 9,8)`,
        [E/rho,E*g/rho,E/(1000*g)]
      );

    },

    // A05: Densidad del liquido.

    ()=>{

      const rho = rand(7,15)*100;
      const V = rand(5,50)/1000;
      const E = rho*g*V;

      return numeric(
        `Un cuerpo desplaza ${d(V)} m³ de un líquido y experimenta un empuje de ${d(E)} N. Determine la densidad del líquido.`+H.gravity,
        rho,
        'kg/m³',
        `ρ = E/(gV) = ${d(E)}/(9,8 × ${d(V)})`,
        [E/V,E*g/V,E/(g+V)]
      );

    },

    // A06: Conversion de volumen.

    ()=>{

      const Vcm = rand(10,90)*10;
      const V = convert(Vcm,'volume','cm³','m³');

      return numeric(
        `Un objeto completamente sumergido en agua desplaza ${Vcm} cm³. La densidad del agua es 1000 kg/m³. Determine el empuje.`+H.gravity,
        F.buoyancy(1000,V),
        'N',
        `V = ${Vcm} × 10⁻⁶ m³; E = 1000 × 9,8 × ${d(V)}`,
        [1000*g*Vcm,1000*g*Vcm/1000,1000*V]
      );

    },

    // A07: Cubo sumergido.

    ()=>{

      const a = rand(10,50)/100;
      const rho = pick([850,1000,1030]);

      const V = G.cube(a);

      return figure(
        numeric(
          `Un cubo de arista ${d(a)} m está completamente sumergido en un líquido de densidad ${rho} kg/m³. Determine el empuje.`+H.gravity,
          rho*g*V,
          'N',
          `V = a³ = (${d(a)})³; E = ${rho} × 9,8 × (${d(a)})³`,
          [rho*g*a*a,rho*g*a,rho*V]
        ),
        'submergedCube',
        {a,rhoFluid:rho}
      );

    },

    // A08: Esfera sumergida.

    ()=>{

      const r = rand(5,30)/100;
      const rho = pick([850,1000,1030]);

      const V = G.sphere(r);

      return figure(
        numeric(
          `Una esfera de radio ${d(r)} m está completamente sumergida en un líquido de densidad ${rho} kg/m³. Determine el empuje.`+H.gravity,
          rho*g*V,
          'N',
          `V = (4/3)π(${d(r)})³; E = ρgV`,
          [
            rho*g*Math.PI*r*r,
            rho*g*r**3,
            rho*V
          ]
        ),
        'submergedSphere',
        {r,rhoFluid:rho}
      );

    },

    // A09: Comparacion de empujes.

    ()=>{

      const rhoA = rand(7,10)*100;
      const rhoB = rhoA+rand(2,5)*100;

      return figure(
        B.item(
          `Dos cuerpos de igual volumen están completamente sumergidos en líquidos diferentes. El líquido A tiene densidad ${rhoA} kg/m³ y el líquido B tiene densidad ${rhoB} kg/m³. ¿Cuál cuerpo experimenta mayor empuje?`,
          'El cuerpo sumergido en el líquido B.',
          'Para un mismo volumen desplazado, el empuje es directamente proporcional a la densidad del líquido.',
          [
            'El cuerpo sumergido en el líquido A.',
            'Ambos experimentan el mismo empuje.',
            'El empuje depende únicamente de la masa del cuerpo.'
          ]
        ),
        'compareBuoyancy',
        {rhoA,rhoB}
      );

    },

    // A10: Empuje y profundidad.

    ()=>B.item(

      'Un cuerpo rígido e incompresible permanece completamente sumergido en un líquido homogéneo e incompresible. Si aumenta su profundidad, ¿qué ocurre con el empuje?',

      'Permanece constante.',

      'El volumen desplazado y la densidad del líquido permanecen constantes; por tanto, E = ρgV no cambia.',

      [
        'Aumenta proporcionalmente a la profundidad.',
        'Disminuye proporcionalmente a la profundidad.',
        'Se vuelve igual a cero.'
      ]

    )

  ];

  const topic = 'Principio de Arquimedes';

  B.register(topic,()=>pick(models)());

  window.STEMArchimedesModels = Object.freeze({
    [topic]:Object.freeze([...models])
  });

})();
