const assert = require('node:assert/strict');

global.window = {};

require('../exam-validation.js');

const V = window.STEMValidation;

const cases = [
  [['25','10','15'], ['10','15','25']],
  [['-2','-10','0'], ['-10','-2','0']],
  [['2,5','0,5','1,5'], ['0,5','1,5','2,5']],
  [['3/4','1/2','1/4'], ['1/4','1/2','3/4']],
  [['30%','10%','20%'], ['10%','20%','30%']],
  [['2 m','50 cm','1 m'], ['50 cm','1 m','2 m']],
  [['72 km/h','5 m/s','10 m/s'],
   ['5 m/s','10 m/s','72 km/h']],
  [['3 × 10⁻⁶ C','1 × 10⁻⁶ C','2 × 10⁻⁶ C'],
   ['1 × 10⁻⁶ C','2 × 10⁻⁶ C','3 × 10⁻⁶ C']],
  [['Sólido','Gas','Líquido'], ['Sólido','Gas','Líquido']],
  [['2, 1, 2','1, 2, 1','3, 2, 1'],
   ['2, 1, 2','1, 2, 1','3, 2, 1']],
  [['2 kg','1 m','3 s'], ['2 kg','1 m','3 s']]
];

for (const [input, expected] of cases) {
  assert.deepEqual(V.ordered(input), expected);
}

assert.equal(V.simplify('12,50 m/s'), '12,5 m/s');
assert.equal(V.simplify('15,00 N'), '15 N');

const question = {
  k:'sel',
  topic:'MRU',
  r:'12,50 m/s',
  options:['25,00 m/s','12,50 m/s','10,00 m/s']
};

V.normalizeQuestion(question);

assert.equal(question.r, '12,5 m/s');

assert.deepEqual(question.options, [
  '10 m/s','12,5 m/s','25 m/s'
]);

global.config = {};
global.validateTopicBlocks = () => [];

global.items = [{
  k:'sel',
  q:'Determine la distancia.',
  r:'2 m',
  s:'d = vt',
  p:1,
  options:['1 m','2 m','3 m']
}];

assert.equal(V.validate().errors.length, 0);

items[0].options = ['1 m','2 m','200 cm'];

assert.ok(V.validate().errors.length > 0);

items[0].options = ['1 m','2 m','3 m'];

items[0].r = '5 m';

assert.ok(V.validate().errors.length > 0);

console.log('PRUEBAS UNITARIAS APROBADAS');
