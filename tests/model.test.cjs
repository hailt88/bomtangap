const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('assets/js/hydraulics.js', 'utf8') + '\n' + fs.readFileSync('assets/js/model.js', 'utf8');
const cases = require('./fixtures/baseline.json');
for (const [index, { patch, expected }] of cases.entries()) {
  // Legacy vent penalties described a downstream cold riser. NLMT is upstream.
  if (patch.ventMode) continue;
  test(`preserves baseline calculation ${index + 1}: ${JSON.stringify(patch)}`, () => {
    const context = vm.createContext({ patch });
    vm.runInContext(source + '\nObject.assign(state, { ventMode: "check_air" }, patch); globalThis.result = calculateMetrics(state);', context);
    // Preserve legacy cold circuit behavior at a sealed/healthy vent; solar reservoir
    // now has its own head and may supply retained hot water when inlet is isolated.
    for (const [key, value] of Object.entries(expected)) {
      if (['hotOutBar', 'hotFlowLpm'].includes(key)) continue;
      if (typeof value === 'number') assert.ok(Math.abs(context.result[key] - value) < 0.006, key);
      else assert.equal(context.result[key], value, key);
    }
    for (const value of Object.values(context.result)) {
      if (typeof value === 'number') assert.ok(Number.isFinite(value));
    }
  });
}

test('confirmed NLMT vent does not reduce cold booster pressure or bypass flow', () => {
  const context = vm.createContext({});
  vm.runInContext(source + `
    globalThis.results = [];
    for (const pumpPower of [true, false]) {
      state.pumpPower = pumpPower;
      for (const ventMode of ['open', 'closed', 'check_air']) {
        state.ventMode = ventMode;
        results.push(calculateMetrics(state));
      }
    }`, context);
  const results = JSON.parse(JSON.stringify(context.results));
  for (const offset of [0, 3]) {
    assert.deepEqual(results[offset], results[offset + 1]);
    assert.deepEqual(results[offset], results[offset + 2]);
    assert.equal(results[offset].ventOverflowing, false);
  }
});

test('scenarios reset valves and faults but retain selected equipment and demand', () => {
  const context = vm.createContext({});
  vm.runInContext(source + `
    state.pumpModelName = 'Bơm tùy chỉnh'; state.pumpTargetBar = 3;
    state.fixtures.washer = true;
    globalThis.snapshots = [];
    for (const name of ['normal', 'power_outage', 'pump_maint', 'bypass_leak', 'bypass_maint']) {
      Object.assign(state, { vSupply: false, yFilterClean: false, ventMode: 'closed', coldVentMode: 'closed' });
      applyScenarioState(state, name); snapshots.push(JSON.parse(JSON.stringify(state)));
    }`, context);
  for (const s of context.snapshots) {
    assert.equal(s.vSupply, true); assert.equal(s.yFilterClean, true);
    assert.equal(s.ventMode, 'open'); assert.equal(s.pumpTargetBar, 3);
    assert.equal(s.coldVentMode, 'check_air');
    assert.equal(s.pumpModelName, 'Bơm tùy chỉnh'); assert.equal(s.fixtures.washer, true);
  }
  assert.equal(context.snapshots[1].pumpPower, false);
  assert.equal(context.snapshots[2].vPumpIn, false);
  assert.equal(context.snapshots[3].bypassCheckFault, true);
  assert.equal(context.snapshots[4].vBypassIso, false);
});

test('custom pressure/flow retains pump technology; geometry-only changes keep identity', () => {
  const context = vm.createContext({});
  vm.runInContext(source + `
    setCustomPump(state, 2, 2.1); globalThis.initialName = state.pumpModelName;
    state.pumpTech = 'inverter'; setCustomPump(state, 3, 4);
    globalThis.result = JSON.parse(JSON.stringify(state));`, context);
  assert.equal(context.initialName, 'Awashi ASm-150');
  assert.equal(context.result.pumpModelName, 'Bơm tùy chỉnh');
  assert.equal(context.result.pumpTech, 'inverter');
});

test('BOM preserves confirmed branches and includes transitions for alternate risers', () => {
  const context = vm.createContext({});
  vm.runInContext(source + `
    state.pipeDiameterMm = 42; state.bypassValveType = 'spring';
    globalThis.rows = getBomRows(state);`, context);
  const text = JSON.stringify(context.rows);
  assert.match(text, /lò xo/); assert.match(text, /Ø34 ↔ Ø42/);
  assert.match(text, /Ø34 → Ø27/); assert.match(text, /Ống hơi NLMT để hở/);
  assert.doesNotMatch(text, /80°C|Hmax|Delfino/);
});

test('cold vent retains Ø34 to reducer and independent Ø27 intake above tank', () => {
  const context = vm.createContext({});
  vm.runInContext(source + `
    globalThis.config = siteConfig;
    globalThis.rows = getBomRows(state);
    globalThis.defaults = JSON.parse(JSON.stringify(state));
    state.coldVentMode = 'closed';
    globalThis.trialRows = getBomRows(state);`, context);
  assert.equal(context.config.coldVentMainMm, 34);
  assert.equal(context.config.coldVentMouthMm, 27);
  assert.equal(context.config.coldVentAboveTank, true);
  assert.equal(context.defaults.ventMode, 'open');
  assert.equal(context.defaults.coldVentMode, 'check_air');
  const coldRow = context.rows.find(row => row.item.startsWith('6.'));
  assert.match(coldRow.spec, /ống đứng Ø34 và co ngang Ø34/);
  assert.match(coldRow.spec, /giảm Ø34 → Ø27 ngay trước van Ø27/);
  assert.match(coldRow.spec, /từ ngoài vào ống, chặn nước ra/);
  assert.match(coldRow.spec, /cao hơn đỉnh bồn chính/);
  assert.match(context.trialRows.find(row => row.item.startsWith('5.')).spec, /Ống hơi NLMT để hở/);
});
