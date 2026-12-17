const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('assets/js/model.js', 'utf8');
const cases = require('./fixtures/baseline.json');
for (const [index, { patch, expected }] of cases.entries()) {
  test(`preserves baseline calculation ${index + 1}: ${JSON.stringify(patch)}`, () => {
    const context = vm.createContext({ patch });
    vm.runInContext(source + '\nObject.assign(state, patch); globalThis.result = calculateMetrics(state);', context);
    assert.deepEqual(JSON.parse(JSON.stringify(context.result)), expected);
    for (const value of Object.values(context.result)) {
      if (typeof value === 'number') assert.ok(Number.isFinite(value));
    }
  });
}
