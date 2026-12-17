// Capture original calculation outputs before refactoring; run only when reviewing the baseline.
const { execFileSync } = require('node:child_process');
const vm = require('node:vm');
const fs = require('node:fs');
const html = execFileSync('git', ['show', 'baseline-original:bom-tang-ap-mo-phong.html'], { encoding: 'utf8' });
const script = html.match(/  <script>([\s\S]*?)  <\/script>/)[1];
const cases = [];
for (const patch of [
  {}, { pumpPower: false }, { pumpPower: false, vPumpIn: false, vPumpOut: false },
  { bypassCheckFault: true }, { bypassCheckFault: true, vBypassIso: false },
  { vMain: false }, { vHotIn: false }, { yFilterClean: false },
  { ventMode: 'closed', pumpPower: false }, { ventMode: 'open' },
  { pumpPower: false, vBypassIso: false }, { pumpPower: false, bypassValveType: 'spring' },
  { hotBooster: true }, { pipeDiameterMm: 27 }, { pipeDiameterMm: 42 },
  { fixtures: { shower: false, lavabo: false, washer: false, toilet: false } },
  { fixtures: { shower: true, lavabo: true, washer: true, toilet: true } },
  { pumpWatts: 450, pumpTargetBar: 3.2, pumpMaxFlowM3h: 4.2, pumpTech: 'inverter' }
]) {
  const context = vm.createContext({ document: { getElementById: () => ({}) }, window: {} });
  vm.runInContext(script, context);
  context.patch = patch;
  vm.runInContext('Object.assign(state, patch); updateVisuals = m => globalThis.metrics = m; renderDiagnostics = () => {}; renderBomTable = () => {}; runSimulation();', context);
  cases.push({ patch, expected: context.metrics });
}
fs.writeFileSync('tests/fixtures/baseline.json', JSON.stringify(cases, null, 2) + '\n');
