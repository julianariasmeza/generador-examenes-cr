'use strict';

window.STEMChemistryBank = (() => {

  const registry = new Map();

  const kinds = [
    'conceptual',
    'interpretation',
    'calculation',
    'problem'
  ];

  const difficulties = [
    'basic',
    'intermediate',
    'advanced'
  ];

  const rand = (a,b) => {
    if (!Number.isInteger(a) ||
        !Number.isInteger(b) || a > b) {
      throw new Error('Intervalo aleatorio inválido.');
    }
    return a + Math.floor(Math.random() * (b-a+1));
  };

  const pick = values => {
    if (!Array.isArray(values) || !values.length) {
      throw new Error('No hay elementos disponibles.');
    }
    return values[rand(0,values.length-1)];
  };

  const shuffle = values => {
    const a = [...values];
    for (let i=a.length-1;i>0;i--) {
      const j=rand(0,i);
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  };

  const normalize = value =>
    String(value ?? '').normalize('NFC').trim();

  function register(id, definition) {

    if (typeof id !== 'string' || !id.trim()) {
      throw new Error('Identificador inválido.');
    }

    if (registry.has(id)) {
      throw new Error('Modelo duplicado: '+id);
    }

    if (
      !normalize(definition.topic) ||
      !['10','11'].includes(definition.level) ||
      !difficulties.includes(definition.difficulty) ||
      !kinds.includes(definition.kind || 'calculation') ||
      typeof definition.generate !== 'function'
    ) {
      throw new Error('Modelo inválido: '+id);
    }

    registry.set(id,Object.freeze({
      kind:'calculation',...definition,id
    }));
  }

  function item(q,r,s,distractors) {

    q=normalize(q);
    r=normalize(r);
    s=normalize(s);

    const options=[...new Set([
      r,...distractors.map(normalize)
    ])];

    if (!q || !r || !s ||
        options.length!==4 ||
        options.some(v=>!v)) {
      throw new Error('Pregunta química inválida.');
    }

    return {
      q,r,s,
      options:shuffle(options)
    };
  }

  function generate(id,parameters) {

    const model=registry.get(id);

    if (!model) {
      throw new Error('Modelo inexistente: '+id);
    }

    const z=model.generate(parameters);

    if (
      !normalize(z.q) ||
      !normalize(z.r) ||
      !normalize(z.s) ||
      !Array.isArray(z.options) ||
      z.options.length!==4 ||
      new Set(z.options.map(normalize)).size!==4 ||
      z.options.some(v=>!normalize(v)) ||
      z.options.filter(v=>v===z.r).length!==1
    ) {
      throw new Error('Resultado inválido: '+id);
    }

    return {
      ...z,
      chemistryModel:id,
      chemistryTopic:model.topic,
      chemistryLevel:model.level,
      chemistryDifficulty:model.difficulty,
      chemistryKind:model.kind
    };
  }

  function models(filter={}) {

    return [...registry.values()].filter(m=>
      (!filter.topic || m.topic===filter.topic) &&
      (!filter.kind || filter.kind==='all' ||
        m.kind===filter.kind) &&
      (!filter.level || filter.level==='all' ||
        String(m.level)===String(filter.level)) &&
      (!filter.difficulty || filter.difficulty==='all' ||
        m.difficulty===filter.difficulty)
    );
  }

  function topics(filter={}) {
    return [...new Set(
      models(filter).map(m=>m.topic)
    )];
  }

  function question(topic,filter={}) {

    const candidates=models({...filter,topic});

    if (!candidates.length) {
      throw new Error(
        'No hay modelos disponibles para '+topic
      );
    }

    return generate(pick(candidates).id);
  }

  return Object.freeze({
    rand,pick,shuffle,item,register,
    generate,models,topics,question,
    get:id=>registry.get(id),
    has:topic=>topics().includes(topic),
    modelCount:()=>registry.size
  });

})();
