'use strict';

(() => {

  const U = window.STEMUndecimo;
  const B = window.STEMPhysicsBank;

  if (!U || !B) {
    throw new Error('Motor de Física no disponible');
  }

  const topics = U.topics();

  if (U.models().length !== 301) {
    throw new Error('Inventario incompleto de undécimo');
  }

  for (const topic of topics) {

    if (B.has(topic)) {
      throw new Error('Tema duplicado: ' + topic);
    }

  }

  function generate(id, parameters) {

    const z = U.generate(id, parameters);

    const F = window.STEMUndecimoFigures;

    return F ? F.attach(z) : z;

  }

  function question(topic) {

    const models = U.modelsByTopic(topic);

    if (!models.length) {
      throw new Error('Tema desconocido: ' + topic);
    }

    return generate(B.pick(models).id);

  }

  for (const topic of topics) {

    B.register(topic, () => question(topic));

  }

  window.STEMUndecimoBank = Object.freeze({

    topics: () => [...topics],

    models: U.models,

    modelCount: () => U.models().length,

    has: topic => topics.includes(topic),

    modelsByTopic: U.modelsByTopic,

    generate,

    question

  });

})();
