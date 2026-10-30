const test = require('node:test');
const assert = require('node:assert/strict');
const { gameMaps, getGameGate } = require('@kid-elearning/types');

function integer(value) { return Number(value.replaceAll('.', '')); }
function expression(text) {
  const match = text.match(/^([\d.]+) ([+−]) ([\d.]+)$/);
  assert.ok(match, `Biểu thức không hợp lệ: ${text}`);
  return match[2] === '+' ? integer(match[1]) + integer(match[3]) : integer(match[1]) - integer(match[3]);
}

test('grade-four challenges across all three difficulty levels have valid answers and matching arithmetic', () => {
  assert.equal(gameMaps.length, 6);
  let total = 0;
  for (const map of gameMaps) {
    assert.equal(map.gates.length, 5);
    for (const difficulty of ['BASIC', 'APPLIED', 'ADVANCED']) for (const baseGate of map.gates) {
      const gate = getGameGate(map.id, baseGate.id, difficulty);
      assert.equal(gate.questions.length, 3);
      for (const q of gate.questions) {
        total++;
        assert.ok(q.hint && q.explanation);
        if (map.mechanic !== 'input' && map.mechanic !== 'sequence') {
          assert.equal(new Set(q.options).size, 3);
          assert.ok(q.options.includes(q.answer));
        }
        if (map.id === 'addition' || map.id === 'subtraction') {
          assert.equal(expression(q.prompt.replace(' = ?', '')), integer(q.answer));
        } else if (map.id === 'properties') {
          assert.equal(expression(q.prompt), expression(q.answer));
        } else if (map.id === 'missing-addend') {
          const match = q.prompt.match(/^□ \+ ([\d.]+) = ([\d.]+)$/);
          assert.ok(match);
          assert.equal(Number(q.answer) + integer(match[1]), integer(match[2]));
        } else if (map.id === 'mixed') {
          const steps = q.answer.split('|');
          assert.equal(steps.length, 2);
          for (const step of steps) { const [calculation, result] = step.split(' = '); assert.equal(expression(calculation), integer(result)); assert.ok(q.options.includes(step)); }
        } else if (map.id === 'review') {
          const values = q.prompt.match(/[\d.]+/g).map(integer);
          const expected = q.prompt.includes('thư viện') ? values[0] + values[1] : q.prompt.includes('kho có') ? values[0] - values[1] : values[0] + values[1] - values[2];
          assert.equal(integer(q.answer), expected);
        }
      }
    }
  }
  assert.equal(total, 270);
});
