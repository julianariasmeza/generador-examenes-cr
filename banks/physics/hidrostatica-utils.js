'use strict';

(() => {

  const B = window.STEMPhysicsBank;

  const g = 9.8;
  const water = 1000;
  const atmosphere = 101325;

  const gravity = ' Considere g = 9,8 m/s².';

  const constants = Object.freeze({
    g,
    water,
    atmosphere
  });

  // Validacion de magnitudes fisicas.

  function finite(n, name = 'Magnitud') {

    if (typeof n !== 'number' || !Number.isFinite(n)) {
      throw new Error(name + ': valor no valido');
    }

    return n;

  }

  function positive(n, name = 'Magnitud') {

    finite(n, name);

    if (n <= 0) {
      throw new Error(name + ': debe ser positiva');
    }

    return n;

  }

  function nonnegative(n, name = 'Magnitud') {

    finite(n, name);

    if (n < 0) {
      throw new Error(name + ': no puede ser negativa');
    }

    return n;

  }

  // Formato numerico con coma decimal.

  const superscript = n =>
    String(n).split('').map(c =>
      ({
        '-':'⁻',
        '0':'⁰',
        '1':'¹',
        '2':'²',
        '3':'³',
        '4':'⁴',
        '5':'⁵',
        '6':'⁶',
        '7':'⁷',
        '8':'⁸',
        '9':'⁹'
      })[c]
    ).join('');

  // Redondeo decimal estable mediante desplazamiento
  // del exponente, evitando multiplicaciones directas.

  function roundDecimal(n,places=2){

    const sign = Math.sign(n);
    const magnitude = Math.abs(n);

    const [coefficient,exponent='0'] =
      String(magnitude).split('e');

    const shifted = Number(
      coefficient+'e'+(Number(exponent)+places)
    );

    const rounded = Math.round(shifted);

    const [c,e='0'] =
      String(rounded).split('e');

    return sign*Number(
      c+'e'+(Number(e)-places)
    );

  }

  function scientific(n){

    const [mantissa,exponent] =
      n.toExponential(5).split('e');

    const superscript = {

      '0':'⁰',
      '1':'¹',
      '2':'²',
      '3':'³',
      '4':'⁴',
      '5':'⁵',
      '6':'⁶',
      '7':'⁷',
      '8':'⁸',
      '9':'⁹',
      '-':'⁻',
      '+':'⁺'

    };

    const exp = String(Number(exponent))
      .split('')
      .map(c=>superscript[c])
      .join('');

    return B.fmt(Number(mantissa))+
      ' × 10'+exp;

  }

  function f(n){

    finite(n);

    if(n===0){
      return '0';
    }

    const magnitude = Math.abs(n);

    if(magnitude<0.01 || magnitude>=1e6){

      return scientific(n);

    }

    const rounded = roundDecimal(n,2);

    const relativeError =
      Math.abs(rounded-n)/magnitude;

    const result =
      relativeError<=0.01+Number.EPSILON
        ? rounded
        : Number(n.toPrecision(4));

    if(Math.abs(result)>=1e6){

      return scientific(result);

    }

    return B.fmt(result);

  }

  // Conversiones al Sistema Internacional.

  const conversions = Object.freeze({

    mass: Object.freeze({
      kg: 1,
      g: 0.001,
      mg: 0.000001,
      t: 1000
    }),

    length: Object.freeze({
      m: 1,
      cm: 0.01,
      mm: 0.001,
      km: 1000
    }),

    area: Object.freeze({
      'm²': 1,
      'cm²': 0.0001,
      'mm²': 0.000001
    }),

    volume: Object.freeze({
      'm³': 1,
      'cm³': 0.000001,
      'mm³': 0.000000001,
      L: 0.001,
      mL: 0.000001
    }),

    density: Object.freeze({
      'kg/m³': 1,
      'g/cm³': 1000,
      'kg/L': 1000,
      'g/mL': 1000
    }),

    pressure: Object.freeze({
      Pa: 1,
      kPa: 1000,
      MPa: 1000000,
      atm: atmosphere,
      bar: 100000,
      'N/m²': 1,
      'N/cm²': 10000
    })

  });

  function convert(value, category, from, to) {

    finite(value);

    const units = conversions[category];

    if (
      !units ||
      !Object.hasOwn(units, from) ||
      !Object.hasOwn(units, to)
    ) {
      throw new Error('Conversion no valida');
    }

    return finite(
      value * units[from] / units[to]
    );

  }

  // Geometria.

  const geometry = Object.freeze({

    square: a =>
      positive(a) ** 2,

    rectangle: (a,b) =>
      positive(a) * positive(b),

    circle: r =>
      Math.PI * positive(r) ** 2,

    cube: a =>
      positive(a) ** 3,

    prism: (a,b,h) =>
      positive(a) *
      positive(b) *
      positive(h),

    sphere: r =>
      4 * Math.PI * positive(r) ** 3 / 3,

    cylinder: (r,h) =>
      Math.PI *
      positive(r) ** 2 *
      positive(h)

  });

  // Formulas de hidrostática.

  const formulas = Object.freeze({

    density: (m,V) =>
      positive(m) / positive(V),

    mass: (rho,V) =>
      positive(rho) * positive(V),

    volume: (m,rho) =>
      positive(m) / positive(rho),

    weight: m =>
      positive(m) * g,

    pressure: (F,A) =>
      nonnegative(F) / positive(A),

    force: (P,A) =>
      nonnegative(P) * positive(A),

    area: (F,P) =>
      positive(F) / positive(P),

    perpendicularForce: (F,angle) => {

      nonnegative(F);
      nonnegative(angle);

      if (angle > 90) {
        throw new Error('Angulo fuera de rango');
      }

      return F * Math.sin(angle*Math.PI/180);

    },

    hydrostatic: (rho,h) =>
      positive(rho) * g * nonnegative(h),

    depth: (P,rho) =>
      nonnegative(P) / (positive(rho)*g),

    fluidDensity: (P,h) =>
      positive(P) / (g*positive(h)),

    absolutePressure: (rho,h,Patm=atmosphere) =>
      positive(Patm) +
      positive(rho)*g*nonnegative(h),

    gaugePressure: (Pabs,Patm=atmosphere) =>
      positive(Pabs) - positive(Patm),

    absoluteDepth: (Pabs,rho,Patm=atmosphere) =>
      nonnegative(
        positive(Pabs)-positive(Patm)
      ) / (positive(rho)*g),

    pascalForce: (F1,A1,A2) =>
      nonnegative(F1) *
      positive(A2) / positive(A1),

    pascalArea: (F1,A1,F2) =>
      positive(F2) *
      positive(A1) / positive(F1),

    hydraulicDisplacement: (A1,d1,A2) =>
      positive(A1) *
      nonnegative(d1) / positive(A2),

    buoyancy: (rho,V) =>
      positive(rho)*g*nonnegative(V),

    displacedVolume: (E,rho) =>
      nonnegative(E)/(positive(rho)*g),

    buoyancyDensity: (E,V) =>
      positive(E)/(g*positive(V)),

    apparentWeight: (m,rho,V) => {

      const difference =
        g*(positive(m)-positive(rho)*nonnegative(V));

      if (difference < -1e-10) {
        throw new Error(
          'El equilibrio requiere una fuerza hacia abajo'
        );
      }

      return Math.max(0,difference);

    },

    floatingVolume: (m,rho) =>
      positive(m)/positive(rho),

    submergedFraction: (rhoBody,rhoFluid) => {

      const fraction =
        positive(rhoBody)/positive(rhoFluid);

      if (fraction > 1) {
        throw new Error('El cuerpo no puede flotar libremente');
      }

      return fraction;

    },

    netVerticalForce: (m,rho,V) =>
      g*(positive(rho)*nonnegative(V)-positive(m)),

    boylePressure: (P1,V1,V2) =>
      positive(P1)*positive(V1)/positive(V2),

    boyleVolume: (P1,V1,P2) =>
      positive(P1)*positive(V1)/positive(P2),

    bubbleVolume: (V,rho,h,Patm=atmosphere) =>
      positive(V) *
      (
        positive(Patm) +
        positive(rho)*g*nonnegative(h)
      ) / Patm

  });

  // Construccion de preguntas numericas.

  function numeric(
    q,value,unit,solution,errors=[],config={}
  ) {

    finite(value,'Resultado');

    const min = config.min ??
      (config.signed ? -Infinity : 0);

    const max = config.max ??
      (unit === '%' ? 100 : Infinity);

    if (value < min || value > max) {
      throw new Error('Resultado fuera de rango');
    }

    const render = n =>
      `${f(n)} ${unit}`.trim();

    const r = render(value);

    const scale =
      Math.abs(value) || config.scale || 1;

    const candidates = [
      ...errors,
      value*2,
      value/2,
      value*3,
      value/3,
      value*1.5,
      value+scale,
      value-scale,
      value+2*scale,
      value+3*scale,
      value-2*scale,
      value-3*scale,
      value+scale/4,
      value-scale/4,
      0,
      min,
      max
    ];

    if (unit === '%') {
      candidates.push(0,25,50,75,100);
    }

    const superscripts = {
      '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4',
      '⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9',
      '⁻':'-','⁺':'+'
    };

    const numericKey = n => {

      const normalized = f(n)
        .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g,
          c=>superscripts[c])
        .replace(/,/g,'.')
        .replace(/\s*×\s*10([+-]?\d+)$/,'e$1');

      const parsed = Number(normalized);

      if (!Number.isFinite(parsed)) {
        throw new Error('Alternativa numerica invalida');
      }

      return parsed;

    };

    const seen = new Set([numericKey(value)]);
    const wrong = [];

    for (const candidate of candidates) {

      if (!Number.isFinite(candidate) ||
          candidate < min ||
          candidate > max) continue;

      const key = numericKey(candidate);

      if (key < min || key > max ||
          seen.has(key)) continue;

      seen.add(key);
      wrong.push(render(candidate));

    }

    if (wrong.length < 3) {
      throw new Error(
        'Distractores insuficientes: '+q
      );
    }

    return B.item(
      q +
      ' Utilice dos decimales cuando sea suficiente; conserve hasta cuatro cifras significativas si necesita mayor precisión. ' +
      'En notación científica utilice hasta seis cifras significativas.',
      r,
      solution+' = '+r,
      wrong.slice(0,3)
    );

  }

  window.STEMHydrostaticsBank = Object.freeze({

    constants,
    g,
    water,
    atmosphere,
    gravity,

    finite,
    positive,
    nonnegative,

    f,
    conversions,
    convert,
    geometry,
    formulas,
    numeric

  });

})();
