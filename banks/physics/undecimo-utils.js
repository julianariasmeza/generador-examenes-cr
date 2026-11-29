'use strict';

(() => {

  const B = window.STEMPhysicsBank;
  const H = window.STEMHydrostaticsBank;

  if (!B || !H) {
    throw new Error('Motor de Física no disponible');
  }

  const constants = Object.freeze({
    k: 9e9,
    e: 1.602e-19,
    mu0: 4 * Math.PI * 1e-7,
    epsilon0: 8.854e-12,
    c: 3e8,
    h: 6.626e-34,
    me: 9.109e-31,
    mp: 1.673e-27,
    sound: 344,
    g: 9.8
  });

  const {finite, positive, nonnegative, f} = H;

  const rad = degrees =>
    finite(degrees) * Math.PI / 180;

  const deg = radians =>
    finite(radians) * 180 / Math.PI;

  const sin = a => {
    const n = Math.sin(rad(a));
    return Math.abs(n) < 1e-15 ? 0 : n;
  };

  const cos = a => {
    const n = Math.cos(rad(a));
    return Math.abs(n) < 1e-15 ? 0 : n;
  };

  const exact = n =>
    String(finite(n)).replace('.', ',');

  const intermediate = n =>
    f(Number(finite(n).toPrecision(8)));

  const units = Object.freeze({

    charge: Object.freeze({
      C: 1,
      mC: 1e-3,
      'µC': 1e-6,
      nC: 1e-9,
      pC: 1e-12
    }),

    length: Object.freeze({
      m: 1,
      cm: 1e-2,
      mm: 1e-3,
      km: 1e3,
      nm: 1e-9,
      'µm': 1e-6
    }),

    current: Object.freeze({
      A: 1,
      mA: 1e-3,
      'µA': 1e-6
    }),

    resistance: Object.freeze({
      'Ω': 1,
      'kΩ': 1e3,
      'MΩ': 1e6
    }),

    voltage: Object.freeze({
      V: 1,
      mV: 1e-3,
      kV: 1e3
    }),

    time: Object.freeze({
      s: 1,
      ms: 1e-3,
      min: 60,
      h: 3600
    }),

    energy: Object.freeze({
      J: 1,
      kJ: 1e3,
      Wh: 3600,
      kWh: 3.6e6,
      eV: constants.e
    }),

    magnetic: Object.freeze({
      T: 1,
      mT: 1e-3,
      'µT': 1e-6
    }),

    frequency: Object.freeze({
      Hz: 1,
      kHz: 1e3,
      MHz: 1e6,
      GHz: 1e9
    })

  });

  function convert(value, category, from, to) {

    finite(value);

    const group = units[category];

    if (!group ||
        !Object.hasOwn(group, from) ||
        !Object.hasOwn(group, to)) {

      throw new Error('Conversión no válida');

    }

    return finite(value * group[from] / group[to]);

  }

  function vector(x, y) {

    finite(x);
    finite(y);

    const magnitude = Math.hypot(x, y);

    return {
      x,
      y,
      magnitude,
      angle: magnitude === 0
        ? null
        : (deg(Math.atan2(y, x)) + 360) % 360
    };

  }

  function polar(magnitude, angle) {

    nonnegative(magnitude);

    return vector(
      magnitude * cos(angle),
      magnitude * sin(angle)
    );

  }

  function sumVectors(...vectors) {

    return vector(
      vectors.reduce((s, v) => s + finite(v.x), 0),
      vectors.reduce((s, v) => s + finite(v.y), 0)
    );

  }

  function numeric(
    q, value, unit, solution, errors = [], config = {}
  ) {

    return H.numeric(
      q, value, unit, solution, errors, config
    );

  }

  function conceptual(q, correct, wrong, solution) {

    if (typeof q !== 'string' || !q.trim() ||
        typeof correct !== 'string' || !correct.trim() ||
        typeof solution !== 'string' || !solution.trim()) {

      throw new Error('Pregunta conceptual incompleta');

    }

    return B.item(q, correct, solution, wrong);

  }

  const registry = new Map();
  const groups = new Map();

  function register(id, definition) {

    if (typeof id !== 'string' || !id.trim() ||
        registry.has(id)) {

      throw new Error('Modelo duplicado o inválido: ' + id);

    }

    if (!definition ||
        typeof definition.topic !== 'string' ||
        !definition.topic.trim() ||
        typeof definition.generate !== 'function') {

      throw new Error('Definición inválida: ' + id);

    }

    const model = Object.freeze({
      ...definition,
      id
    });

    registry.set(id, model);

    if (!groups.has(model.topic)) {
      groups.set(model.topic, []);
    }

    groups.get(model.topic).push(model);

    return model;

  }

  function get(id) {

    if (!registry.has(id)) {
      throw new Error('Modelo no registrado: ' + id);
    }

    return registry.get(id);

  }

  function generate(id, parameters) {

    const model = get(id);
    const z = model.generate(parameters);

    if (!z || !z.q || !z.r || !z.s ||
        !Array.isArray(z.options) ||
        z.options.length !== 4 ||
        new Set(z.options).size !== 4 ||
        !z.options.includes(z.r)) {

      throw new Error('Pregunta inválida: ' + id);

    }

    return {
      ...z,
      undecimoModel: id,
      undecimoTopic: model.topic
    };

  }

  function question(topic) {

    const models = groups.get(topic);

    if (!models || !models.length) {
      throw new Error('Tema no registrado: ' + topic);
    }

    return generate(B.pick(models).id);

  }

  window.STEMUndecimo = Object.freeze({

    constants,
    units,
    convert,

    finite,
    positive,
    nonnegative,

    f,
    exact,
    intermediate,

    rad,
    deg,
    sin,
    cos,

    vector,
    polar,
    sumVectors,

    numeric,
    conceptual,

    rand: B.rand,
    pick: B.pick,

    register,
    get,
    generate,
    question,

    has: id => registry.has(id),

    models: () => [...registry.values()],

    topics: () => [...groups.keys()],

    modelsByTopic: topic =>
      [...(groups.get(topic) || [])]

  });

})();
