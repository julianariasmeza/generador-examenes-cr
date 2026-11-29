'use strict';

(()=>{

  const P = window.STEMHydrostaticsParameters;
  const H = window.STEMHydrostaticsBank;
  const F = H.formulas;

  const field = P.field;
  const register = P.register;

  const boyle = 'Ley de Boyle';

  const bubble = 'Ley de Boyle aplicada a burbujas';

  const P1 = field(
    'P1','Presión inicial absoluta','kPa',100
  );

  const P2 = field(
    'P2','Presión final absoluta','kPa',200
  );

  const V1 = field(
    'V1','Volumen inicial','L',8
  );

  const V2 = field(
    'V2','Volumen final','L',4
  );

  const rho = field(
    'rho','Densidad del líquido','kg/m³',1000
  );

  const Patm = field(
    'Patm','Presión atmosférica','Pa',101325
  );

  const h1 = field(
    'h1','Profundidad inicial','m',20,
    {nonnegative:true}
  );

  const h2 = field(
    'h2','Profundidad final','m',5,
    {nonnegative:true}
  );

  const bubbleV1 = field(
    'V1','Volumen inicial','cm³',5
  );

  const bubbleV2 = field(
    'V2','Volumen final','cm³',8
  );

  const absolute = (rho,h,Patm)=>
    Patm+rho*H.g*h;

  function depthFromPressure(pressure,d){

    const difference = pressure-d.Patm;

    const tolerance =
      1e-10*Math.max(1,d.Patm);

    if(difference < -tolerance){

      throw new Error(
        'El volumen indicado requiere una presión inferior a la atmosférica.'
      );

    }

    return Math.max(0,difference)/
      (d.rho*H.g);

  }

  // ====================================
  // LEY DE BOYLE
  // ====================================

  register('boyle-final-pressure',{

    topic:boyle,
    label:'Calcular presión final',
    unit:'kPa',

    fields:[P1,V1,V2],

    calculate:d=>
      F.boylePressure(d.P1,d.V1,d.V2)

  });

  register('boyle-initial-pressure',{

    topic:boyle,
    label:'Calcular presión inicial',
    unit:'kPa',

    fields:[P2,V1,V2],

    calculate:d=>
      d.P2*d.V2/d.V1

  });

  register('boyle-final-volume',{

    topic:boyle,
    label:'Calcular volumen final',
    unit:'L',

    fields:[P1,P2,V1],

    calculate:d=>
      F.boyleVolume(d.P1,d.V1,d.P2)

  });

  register('boyle-initial-volume',{

    topic:boyle,
    label:'Calcular volumen inicial',
    unit:'L',

    fields:[P1,P2,V2],

    calculate:d=>
      d.P2*d.V2/d.P1

  });

  register('boyle-mixed-pressure',{

    topic:boyle,
    label:'Volumen con presiones en atm y kPa',
    unit:'L',

    fields:[

      field(
        'P1','Presión inicial absoluta','atm',2
      ),

      field(
        'P2','Presión final absoluta','kPa',150
      ),

      V1

    ],

    calculate:d=>
      d.P1*101325*d.V1/(d.P2*1000)

  });

  register('boyle-mixed-volume',{

    topic:boyle,
    label:'Conversión de volumen de cm³ a L',
    unit:'L',

    fields:[

      P1,P2,

      field(
        'V1','Volumen inicial','cm³',1500
      )

    ],

    calculate:d=>
      d.P1*d.V1*1e-3/d.P2

  });

  register('boyle-pressure-ratio',{

    topic:boyle,
    label:'Relación entre presiones',
    unit:'',

    fields:[V1,V2],

    calculate:d=>d.V1/d.V2

  });

  register('boyle-volume-ratio',{

    topic:boyle,
    label:'Relación entre volúmenes',
    unit:'',

    fields:[P1,P2],

    calculate:d=>d.P1/d.P2

  });

  // ====================================
  // BURBUJAS EN FLUIDOS
  // ====================================

  register('bubble-surface-volume',{

    topic:bubble,
    label:'Volumen de una burbuja en la superficie',
    unit:'cm³',

    fields:[bubbleV1,rho,h1,Patm],

    calculate:d=>
      d.V1*
      absolute(d.rho,d.h1,d.Patm)/
      d.Patm

  });

  register('bubble-depth-volume',{

    topic:bubble,
    label:'Volumen entre dos profundidades',
    unit:'cm³',

    fields:[bubbleV1,rho,h1,h2,Patm],

    calculate:d=>
      d.V1*
      absolute(d.rho,d.h1,d.Patm)/
      absolute(d.rho,d.h2,d.Patm)

  });

  register('bubble-initial-depth',{

    topic:bubble,
    label:'Calcular profundidad inicial',
    unit:'m',

    fields:[
      bubbleV1,bubbleV2,rho,h2,Patm
    ],

    calculate:d=>{

      const finalPressure =
        absolute(d.rho,d.h2,d.Patm);

      const initialPressure =
        finalPressure*d.V2/d.V1;

      return depthFromPressure(
        initialPressure,d
      );

    }

  });

  register('bubble-final-depth',{

    topic:bubble,
    label:'Calcular profundidad final',
    unit:'m',

    fields:[
      bubbleV1,bubbleV2,rho,h1,Patm
    ],

    calculate:d=>{

      const initialPressure =
        absolute(d.rho,d.h1,d.Patm);

      const finalPressure =
        initialPressure*d.V1/d.V2;

      return depthFromPressure(
        finalPressure,d
      );

    }

  });

})();
