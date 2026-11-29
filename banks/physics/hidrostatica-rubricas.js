'use strict';

(() => {

  function normalize(value){

    return String(value??'')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g,'')
      .trim()
      .toLowerCase();

  }

  const topics = Object.freeze([

    'Densidad conceptual',
    'Densidad, masa y volumen',
    'Densidad y cuerpos geometricos',
    'Presion en solidos',
    'Presion y superficies de contacto',
    'Presion y fuerzas oblicuas',
    'Presion hidrostatica',
    'Presion atmosferica',
    'Presion absoluta y manometrica',
    'Principio de Pascal',
    'Principio de Arquimedes',
    'Flotacion de cuerpos',
    'Peso aparente',
    'Fuerza resultante en fluidos',
    'Ley de Boyle',
    'Ley de Boyle aplicada a burbujas'

  ]);

  const keys = new Set(
    topics.map(normalize)
  );

  const has = topic =>
    keys.has(normalize(topic));

  function numericAnswer(z={}){

    return /^[+\-−]?\s*\d/
      .test(String(z.r??'').trim());

  }

  function proportional(z={}){

    const q = normalize(z.q);
    const r = normalize(z.r);

    return (

      /\b(cuantas veces|por que factor|factor de cambio|determine la relacion|calcule la relacion)\b/
        .test(q) ||

      /\bveces\b/.test(r) ||

      /\bse multiplica por\b/.test(r)

    );

  }

  function conceptual(z={}){

    if(proportional(z)){

      return false;

    }

    return !numericAnswer(z);

  }

  // ==========================================
  // CRITERIOS COMUNES
  // ==========================================

  const DATA =
    'Identificación de los datos relevantes';

  const UNITS =
    'Conversión y compatibilidad de unidades cuando corresponda';

  const SOLVE =
    'Despeje de la incógnita cuando corresponda';

  const CALC =
    'Sustitución de valores y cálculo';

  const RESULT =
    'Resultado correcto con unidades cuando corresponda';

  const INTERPRET =
    'Interpretación física correcta del resultado';

  function conceptualCriteria(topic){

    const key = normalize(topic);

    const specific = {

      'densidad conceptual':
        'Identificación de la relación entre masa y volumen',

      'presion en solidos':
        'Identificación de la relación entre fuerza y área',

      'presion y superficies de contacto':
        'Análisis de la relación entre presión y área de contacto',

      'presion hidrostatica':
        'Identificación de los factores que determinan la presión hidrostática',

      'presion atmosferica':
        'Identificación del comportamiento de la presión atmosférica',

      'presion absoluta y manometrica':
        'Distinción entre presión absoluta, atmosférica y manométrica',

      'principio de pascal':
        'Identificación del principio de Pascal',

      'principio de arquimedes':
        'Identificación del principio de Arquímedes',

      'flotacion de cuerpos':
        'Análisis de las condiciones de flotación o hundimiento',

      'peso aparente':
        'Identificación del efecto del empuje sobre el peso aparente',

      'fuerza resultante en fluidos':
        'Comparación de las fuerzas verticales sobre el cuerpo',

      'ley de boyle':
        'Identificación de la relación inversa entre presión y volumen',

      'ley de boyle aplicada a burbujas':
        'Relación entre profundidad, presión y volumen de la burbuja'

    };

    return [

      specific[key]||
        'Identificación del principio físico correspondiente',

      'Justificación física de la respuesta'

    ];

  }

  function proportionalCriteria(){

    return [

      'Identificación de las magnitudes involucradas',

      'Planteamiento de la relación de proporcionalidad',

      'Aplicación de la relación y cálculo del factor',

      'Interpretación correcta de la relación obtenida'

    ];

  }

  // ==========================================
  // CRITERIOS ESPECIFICOS
  // ==========================================

  function criteria(topic,z={}){

    if(!has(topic)){

      return [];

    }

    if(proportional(z)){

      return proportionalCriteria();

    }

    if(conceptual(z)){

      return conceptualCriteria(topic);

    }

    switch(normalize(topic)){

      case 'densidad conceptual':

      case 'densidad, masa y volumen':

        return [

          DATA,

          'Planteamiento de la relación entre densidad, masa y volumen',

          UNITS,
          SOLVE,
          CALC,
          RESULT

        ];

      case 'densidad y cuerpos geometricos':

        return [

          DATA,

          'Selección de la fórmula geométrica correspondiente',

          'Determinación del volumen del cuerpo',

          'Aplicación de la relación entre densidad, masa y volumen',

          UNITS,
          SOLVE,
          CALC,
          RESULT

        ];

      case 'presion en solidos':

        return [

          DATA,

          'Planteamiento de la ecuación de presión',

          'Determinación de la fuerza perpendicular cuando corresponda',

          UNITS,
          SOLVE,
          CALC,
          RESULT

        ];

      case 'presion y superficies de contacto':

        return [

          DATA,

          'Identificación de las superficies de contacto',

          'Determinación de las áreas correspondientes',

          'Aplicación de la relación entre fuerza y presión',

          CALC,
          RESULT

        ];

      case 'presion y fuerzas oblicuas':

        return [

          DATA,

          'Identificación del ángulo de aplicación de la fuerza',

          'Determinación de la componente perpendicular de la fuerza',

          'Consideración del peso cuando corresponda',

          'Planteamiento de la ecuación de presión',

          SOLVE,
          CALC,
          RESULT

        ];

      case 'presion hidrostatica':

        return [

          DATA,

          'Identificación de la profundidad medida desde la superficie libre',

          'Planteamiento de la ecuación de presión hidrostática',

          SOLVE,

          'Determinación de las presiones o su diferencia cuando corresponda',

          CALC,
          RESULT

        ];

      case 'presion atmosferica':

        return [

          DATA,

          'Identificación de la equivalencia entre unidades de presión',

          'Planteamiento del factor de conversión',

          CALC,
          RESULT

        ];

      case 'presion absoluta y manometrica':

        return [

          DATA,

          'Distinción entre presión absoluta y manométrica',

          'Planteamiento de la relación entre las presiones',

          'Determinación de la presión hidrostática cuando corresponda',

          SOLVE,
          CALC,
          RESULT

        ];

      case 'principio de pascal':

        return [

          DATA,

          'Planteamiento del principio de Pascal',

          'Determinación de áreas, fuerzas o peso cuando corresponda',

          'Aplicación de la conservación del volumen cuando corresponda',

          UNITS,
          SOLVE,
          CALC,
          RESULT

        ];

      case 'principio de arquimedes':

        return [

          DATA,

          'Planteamiento del principio de Arquímedes',

          'Identificación del volumen de fluido desplazado',

          UNITS,
          SOLVE,
          CALC,
          RESULT

        ];

      case 'flotacion de cuerpos':

        return [

          DATA,

          'Planteamiento de la condición de equilibrio vertical',

          'Relación entre peso y empuje',

          'Determinación del volumen sumergido o de la relación de densidades cuando corresponda',

          'Manejo del porcentaje sumergido o emergido cuando corresponda',

          SOLVE,
          CALC,
          RESULT

        ];

      case 'peso aparente':

        return [

          DATA,

          'Identificación del peso real y del empuje',

          'Planteamiento de la ecuación del peso aparente',

          'Determinación del empuje cuando corresponda',

          SOLVE,
          CALC,
          RESULT

        ];

      case 'fuerza resultante en fluidos':

        return [

          DATA,

          'Identificación de las fuerzas verticales y sus sentidos',

          'Determinación del peso y del empuje',

          'Planteamiento de la fuerza resultante vertical',

          'Aplicación de la segunda ley de Newton cuando corresponda',

          CALC,
          RESULT,
          INTERPRET

        ];

      case 'ley de boyle':

        return [

          DATA,

          'Identificación de los estados inicial y final del gas',

          'Planteamiento de la ley de Boyle',

          'Compatibilidad de las unidades de presión y volumen',

          SOLVE,
          CALC,
          RESULT

        ];

      case 'ley de boyle aplicada a burbujas':

        return [

          DATA,

          'Identificación de las profundidades inicial y final',

          'Determinación de las presiones absolutas',

          'Planteamiento de la ley de Boyle',

          SOLVE,
          CALC,
          RESULT

        ];

      default:

        return [];

    }

  }

  // ==========================================
  // DISTRIBUCION DE PUNTOS
  // ==========================================

  function selectCriteria(all,p){

    if(p>=all.length){

      return [...all];

    }

    if(p===1){

      return [all[all.length-1]];

    }

    // Priorizar el planteamiento y el resultado.

    if(p===2){

      return [

        all[1]||all[0],

        all[all.length-1]

      ];

    }

    // Priorizar planteamiento, calculo y resultado.

    if(p===3){

      return [

        all[1],

        all[all.length-2],

        all[all.length-1]

      ];

    }

    // Distribuir los criterios intermedios
    // manteniendo el orden del procedimiento.

    const indices = new Set();

    for(let i=0;i<p;i++){

      indices.add(

        Math.round(
          i*(all.length-1)/(p-1)
        )

      );

    }

    return [...indices]
      .sort((a,b)=>a-b)
      .map(i=>all[i]);

  }

  function create(topic,points,z={}){

    const p = Number(points);

    if(

      !has(topic) ||

      !Number.isInteger(p) ||

      p<1 ||

      p>10

    ){

      return [];

    }

    if(p===1){

      return [{

        label:'Respuesta correcta',

        p:1

      }];

    }

    const all = criteria(topic,z);

    if(!all.length){

      return [];

    }

    const selected = selectCriteria(
      all,p
    );

    const count = selected.length;

    const base = Math.floor(
      p/count
    );

    const remainder = p%count;

    return selected.map((label,i)=>({

      label,

      p:base+(i<remainder?1:0)

    }));

  }

  window.STEMHydrostaticsRubrics = Object.freeze({

    topics,
    has,
    conceptual,
    proportional,
    criteria,
    create

  });

})();
