const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

global.window = global;

const html = fs.readFileSync('index.html','utf8');

const scripts = [...html.matchAll(
  /<script src="(banks\/physics\/[^"?]+)(?:\?[^"]*)?"/g
)].map(m => m[1]);

for (const file of scripts) {

  vm.runInThisContext(
    fs.readFileSync(file,'utf8'),
    {filename:file}
  );

}

const B = window.STEMPhysicsBank;
const U = window.STEMUndecimoBank;

assert.ok(U);
assert.equal(U.modelCount(),301);

let count = 0;

for (const topic of U.topics()) {

  assert.ok(B.has(topic),topic);

  for (let i=0;i<100;i++) {

    const z = B.question(topic);

    assert.ok(z.q && z.r && z.s,topic);
    assert.ok(z.undecimoModel,topic);
    assert.equal(z.options.length,4,topic);
    assert.equal(new Set(z.options).size,4,topic);
    assert.ok(z.options.includes(z.r),topic);

    count++;

  }

  console.log(
    'OK |',topic,
    '| Modelos:',U.modelsByTopic(topic).length
  );

}

assert.equal(
  new Set(B.topics()).size,
  B.topics().length
);

console.log('Temas nuevos:',U.topics().length);
console.log('Temas totales:',B.topics().length);
console.log('Modelos de undécimo:',U.modelCount());
console.log('Generaciones integradas:',count);

console.log('===== INTEGRACION COMPLETADA =====');
