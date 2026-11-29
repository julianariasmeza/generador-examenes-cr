'use strict';

(() => {

  const B=window.STEMPhysicsBank;
  const U=window.STEMUndecimoBank;

  function level(topic){

    const key=B.canonical(topic);

    if(U.has(key)) return '11';
    if(B.has(key)) return '10';

    return null;

  }

  function topics(filter='all'){

    if(!['10','11','all'].includes(filter)){
      throw new Error('Nivel desconocido');
    }

    return B.topics().filter(
      topic=>filter==='all'||level(topic)===filter
    );

  }

  window.STEMPhysicsLevels=Object.freeze({
    level,
    topics
  });

})();
