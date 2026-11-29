'use strict';

(()=>{

  const P = window.STEMHydrostaticsParameters;
  const H = window.STEMHydrostaticsBank;

  const field = P.field;
  const register = P.register;

  const floating = 'Flotación de cuerpos';
  const apparent = 'Peso aparente';
  const resultant = 'Fuerza resultante en fluidos';

  const g = H.g;

  const m = field(
    'm','Masa del cuerpo','kg',20
  );

  const rhoFluid = field(
    'rhoFluid','Densidad del líquido','kg/m³',1000
  );

  const rhoBody = field(
    'rhoBody','Densidad del cuerpo','kg/m³',600
  );

  const V = field(
    'V','Volumen del cuerpo','m³',0.025
  );

  const W = field(
    'W','Peso real','N',300
  );

  const Wap = field(
    'Wap','Peso aparente','N',100,
    {nonnegative:true}
  );

  const E = field(
    'E','Empuje','N',200
  );

  function validateFloating(d){

    if(d.rhoBody>d.rhoFluid){

      throw new Error(
        'El cuerpo no puede flotar libremente.'
      );

    }

  }

  function validateWeights(d){

    if(d.Wap>=d.W){

      throw new Error(
        'El peso aparente debe ser menor que el peso real.'
      );

    }

  }

  // ====================================
  // FLOTACION
  // ====================================

  register('floating-buoyancy',{

    topic:floating,
    label:'Empuje de un cuerpo flotante',
    unit:'N',

    fields:[m],

    calculate:d=>d.m*g

  });

  register('floating-volume-mass',{

    topic:floating,
    label:'Volumen sumergido mediante masa',
    unit:'m³',

    fields:[m,rhoFluid],

    calculate:d=>d.m/d.rhoFluid

  });

  register('floating-submerged-percent',{

    topic:floating,
    label:'Porcentaje sumergido',
    unit:'%',

    fields:[rhoBody,rhoFluid],

    validate:validateFloating,

    calculate:d=>100*d.rhoBody/d.rhoFluid

  });

  register('floating-emerged-percent',{

    topic:floating,
    label:'Porcentaje emergido',
    unit:'%',

    fields:[rhoBody,rhoFluid],

    validate:validateFloating,

    calculate:d=>
      100*(1-d.rhoBody/d.rhoFluid)

  });

  register('floating-body-density',{

    topic:floating,
    label:'Densidad del cuerpo flotante',
    unit:'kg/m³',

    fields:[

      rhoFluid,

      field(
        'percent',
        'Porcentaje sumergido',
        '%',
        60,
        {max:100}
      )

    ],

    calculate:d=>
      d.rhoFluid*d.percent/100

  });

  register('floating-volume-density',{

    topic:floating,
    label:'Volumen sumergido mediante densidades',
    unit:'m³',

    fields:[rhoBody,rhoFluid,V],

    validate:validateFloating,

    calculate:d=>
      d.rhoBody*d.V/d.rhoFluid

  });

  // ====================================
  // PESO APARENTE
  // ====================================

  register('apparent-weight',{

    topic:apparent,
    label:'Calcular peso aparente',
    unit:'N',

    fields:[W,E],

    validate:d=>{

      if(d.E>d.W){

        throw new Error(
          'El cuerpo requiere una fuerza externa hacia abajo.'
        );

      }

    },

    calculate:d=>d.W-d.E

  });

  register('apparent-buoyancy',{

    topic:apparent,
    label:'Empuje mediante pesos',
    unit:'N',

    fields:[W,Wap],

    validate:validateWeights,

    calculate:d=>d.W-d.Wap

  });

  register('apparent-real-weight',{

    topic:apparent,
    label:'Calcular peso real',
    unit:'N',

    fields:[Wap,E],

    calculate:d=>d.Wap+d.E

  });

  register('apparent-volume',{

    topic:apparent,
    label:'Volumen mediante peso aparente',
    unit:'m³',

    fields:[W,Wap,rhoFluid],

    validate:validateWeights,

    calculate:d=>
      (d.W-d.Wap)/(d.rhoFluid*g)

  });

  register('apparent-fluid-density',{

    topic:apparent,
    label:'Densidad mediante peso aparente',
    unit:'kg/m³',

    fields:[W,Wap,V],

    validate:validateWeights,

    calculate:d=>
      (d.W-d.Wap)/(g*d.V)

  });

  // ====================================
  // FUERZA RESULTANTE
  // ====================================

  register('fluid-net-force',{

    topic:resultant,
    label:'Fuerza vertical resultante',
    unit:'N',
    signed:true,

    fields:[m,rhoFluid,V],

    calculate:d=>
      g*(d.rhoFluid*d.V-d.m)

  });

  register('fluid-acceleration',{

    topic:resultant,
    label:'Aceleración vertical',
    unit:'m/s²',
    signed:true,

    fields:[m,rhoFluid,V],

    calculate:d=>
      g*(d.rhoFluid*d.V-d.m)/d.m

  });

  register('fluid-net-force-density',{

    topic:resultant,
    label:'Fuerza resultante mediante densidades',
    unit:'N',
    signed:true,

    fields:[rhoBody,rhoFluid,V],

    calculate:d=>
      (d.rhoFluid-d.rhoBody)*g*d.V

  });

  register('fluid-acceleration-density',{

    topic:resultant,
    label:'Aceleración mediante densidades',
    unit:'m/s²',
    signed:true,

    fields:[rhoBody,rhoFluid],

    calculate:d=>
      g*(d.rhoFluid-d.rhoBody)/d.rhoBody

  });

})();
