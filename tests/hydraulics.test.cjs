const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = ['hydraulics', 'model'].map(name => fs.readFileSync('assets/js/' + name + '.js','utf8')).join('\n');
function run(patch) {
  const context = vm.createContext({ patch });
  vm.runInContext(source + '\nObject.assign(state, patch); globalThis.result = calculateMetrics(state);', context);
  return JSON.parse(JSON.stringify(context.result));
}
test('open mouth spills under pump head and coupled source loses pressure/flow to fixtures', () => {
  const good = run({coldVentMode:'check_air'}), sealed = run({coldVentMode:'closed'}), open = run({coldVentMode:'open'});
  assert.ok(good.ventGasBar > 0); assert.equal(good.ventAirIntake,false);
  assert.equal(sealed.wcColdBar,good.wcColdBar);
  assert.equal(good.ventOverflowLpm,0);
  assert.ok(open.ventOverflowLpm > 0); assert.ok(open.wcColdBar < good.wcColdBar);
  assert.ok(open.coldFlowLpm < good.coldFlowLpm);
  assert.ok(open.coldFlowLpm + open.ventOverflowLpm <= open.maxLpm + 1e-6);
});
test('bypass below elevated mouth does not overflow; sealed gas and intake use pressure differential', () => {
  const good=run({pumpPower:false}), closed=run({pumpPower:false,coldVentMode:'closed'}), open=run({pumpPower:false,coldVentMode:'open'});
  assert.equal(open.ventOverflowLpm,0);
  assert.ok(closed.ventGasBar < 0);
  assert.equal(good.ventAirIntake,true);
  assert.ok(good.ventGasBar >= -0.005 - 1e-9);
  assert.equal(closed.ventAirIntake,false);
  assert.equal(good.wcColdBar, closed.wcColdBar);
  assert.ok(closed.ventWaterM > good.ventWaterM);
});
test('raising mouth above available pump head prevents spill', () => {
  const low=run({coldVentMode:'open'});
  const high=run({coldVentMode:'open',ventAboveTankM:5,pumpTargetBar:0.3});
  assert.ok(low.ventOverflowLpm>0); assert.equal(high.ventOverflowLpm,0);
});
test('opening threshold changes air admission and sealed branch respects Boyle equilibrium', () => {
  const low=run({pumpPower:false,ventCrackingBar:0.001});
  const high=run({pumpPower:false,ventCrackingBar:0.2});
  assert.equal(low.ventAirIntake,true); assert.equal(high.ventAirIntake,false);
  const sealed=run({coldVentMode:'closed'});
  const area=Math.PI*0.026**2/4, initialV=area*0.5;
  const finalV=area*(sealed.ventHeightM-sealed.ventWaterM);
  assert.ok(Math.abs((1.01325+sealed.ventGasBar)*finalV-1.01325*initialV)<1e-9);
  assert.ok(Math.abs(sealed.ventGasBar+0.0981*sealed.ventWaterM-sealed.pAfterPumpNode)<1e-8);
});
test('open overflow is itself demand and starts standby pump; closed branch does not', () => {
  const fixtures={shower:false,lavabo:false,washer:false,toilet:false};
  const open=run({fixtures,coldVentMode:'open'}), closed=run({fixtures,coldVentMode:'closed'});
  assert.equal(open.pumpRunning,true); assert.equal(open.pumpStandbyPressurized,false);
  assert.equal(open.coldFlowLpm,0); assert.ok(open.ventOverflowLpm>0);
  assert.equal(closed.pumpStandbyPressurized,true);
});
test('isolation removes sustained cold flow; opening vent creates no water supply', () => {
  for(const coldVentMode of ['open','closed','check_air']) {
    const m=run({vMain:false,coldVentMode});
    assert.equal(m.coldFlowLpm,0); assert.equal(m.ventOverflowLpm,0);
    assert.equal(m.wcColdBar,0);
  }
  const exhausted=run({pumpPower:false,tankHeightM:1.5,yFilterClean:false,bypassCheckFault:true,bypassValveType:'spring'});
  assert.equal(exhausted.wcColdBar,0); assert.equal(exhausted.coldFlowLpm,0);
});
test('solar inlet forward, reverse blocked, faulty and reversed directions', () => {
  const forward=run({solarInletCheckMode:'good',solarTankHeadM:1});
  assert.ok(forward.solarInletFlowLpm>0);
  const good=run({solarTankHeadM:6}), faulty=run({solarTankHeadM:6,solarInletCheckMode:'stuck_open'});
  assert.equal(good.solarInletStatus,'blocked_reverse'); assert.equal(good.solarInletFlowLpm,0);
  assert.ok(faulty.solarInletFlowLpm<0);
  assert.equal(run({solarInletCheckMode:'reversed',solarTankHeadM:1}).solarInletFlowLpm,0);
  assert.ok(run({solarInletCheckMode:'reversed',solarTankHeadM:6}).solarInletFlowLpm<0);
  assert.equal(run({solarInletCheckMode:'blocked'}).solarInletFlowLpm,0);
});
test('solar inlet is before booster, not a reducer; isolation and stored hot reservoir remain separate', () => {
  const pump=run({pumpTargetBar:4}), off=run({pumpPower:false});
  assert.equal(pump.solarFeedBar,off.solarFeedBar);
  assert.equal(pump.solarInletFlowLpm,off.solarInletFlowLpm);
  const isolated=run({vHotIn:false,solarInletCheckMode:'stuck_open'});
  assert.equal(isolated.solarInletFlowLpm,0); assert.ok(isolated.hotFlowLpm>0);
  assert.equal(run({solarTankHeadM:0}).hotFlowLpm,0);
});
test('closing the main shutoff stops solar inlet flow and seats a healthy check flap', () => {
  const normal = run({});
  assert.ok(normal.solarInletFlowLpm > 0);
  assert.equal(normal.solarInletCheckOpen, true);
  for (const solarInletCheckMode of ['good', 'stuck_open', 'reversed', 'blocked']) {
    const isolated = run({ vMain: false, solarInletCheckMode });
    assert.equal(isolated.solarInletFlowLpm, 0, solarInletCheckMode);
    assert.equal(isolated.solarInletForward, false);
    assert.equal(isolated.solarInletReverse, false);
    assert.equal(isolated.hotFlowLpm, normal.hotFlowLpm);
    assert.equal(isolated.solarInletCheckOpen, solarInletCheckMode === 'stuck_open');
    assert.equal(isolated.solarInletStatus, solarInletCheckMode === 'good' ? 'blocked_reverse' : 'main_isolated');
  }
});
test('finite nonnegative cold metrics over pump/bypass/vent/fixtures matrix', () => {
  for(const pumpPower of [true,false]) for(const coldVentMode of ['open','closed','check_air'])
    for(const tankHeightM of [1.5,3.5,12]) for(const yFilterClean of [true,false]) {
      const m=run({pumpPower,coldVentMode,tankHeightM,yFilterClean});
      for(const [key,value] of Object.entries(m)) if(typeof value==='number') assert.ok(Number.isFinite(value),key);
      for(const key of ['wcColdBar','coldFlowLpm','ventOverflowLpm','ventWaterM']) assert.ok(m[key]>=0,key);
      assert.ok(m.ventWaterM < m.ventHeightM+1e-6);
    }
});

test('transient pump on raises the cold column, then bypass lowers it and admits air', () => {
  const context = vm.createContext({});
  vm.runInContext(source + '\nObject.assign(globalThis, { state, calculateMetrics, createColdVentTransient, stepColdVentTransient });', context);
  const state = context.state;
  const transient = context.createColdVentTransient(state);
  const pumpBase = context.calculateMetrics(state);
  for (let i = 0; i < 30; i++) context.stepColdVentTransient(state, transient, pumpBase, 0.1);
  const pumpWater = transient.waterM;
  assert.ok(pumpWater > state.tankHeightM, 'pump should lift water into the vent riser');
  Object.assign(state, { pumpPower: false });
  const bypassBase = context.calculateMetrics(state);
  for (let i = 0; i < 50; i++) context.stepColdVentTransient(state, transient, bypassBase, 0.1);
  assert.ok(transient.waterM < pumpWater, 'bypass should lower the water column');
  assert.ok(transient.airAdmissionLitres > 0, 'check-air branch should admit air while the column falls');
  assert.ok(transient.gasBar >= -state.ventCrackingBar - 1e-9);
});

test('transient open vent reports overflow without non-finite values', () => {
  const context = vm.createContext({});
  vm.runInContext(source + '\nObject.assign(globalThis, { state, calculateMetrics, createColdVentTransient, stepColdVentTransient });', context);
  const state = context.state;
  state.coldVentMode = 'open';
  const transient = context.createColdVentTransient(state);
  const base = context.calculateMetrics(state);
  for (let i = 0; i < 40; i++) context.stepColdVentTransient(state, transient, base, 0.1);
  assert.ok(transient.ventOverflowLpm > 0);
  for (const value of Object.values(transient)) if (typeof value === 'number') assert.ok(Number.isFinite(value));
});

test('one-way flap states follow forward, reverse, and cold-air conditions', () => {
  assert.equal(run({ solarTankHeadM: 1 }).solarInletCheckOpen, true);
  assert.equal(run({ solarTankHeadM: 6, solarInletCheckMode: 'good' }).solarInletCheckOpen, false);
  assert.equal(run({ solarTankHeadM: 6, solarInletCheckMode: 'stuck_open' }).solarInletCheckOpen, true);
  assert.equal(run({ solarTankHeadM: 6, solarInletCheckMode: 'reversed' }).solarInletCheckOpen, true);
  assert.equal(run({ solarTankHeadM: 1, solarInletCheckMode: 'reversed' }).solarInletCheckOpen, false);
  assert.equal(run({ coldVentMode: 'check_air' }).ventCheckOpen, false);
  assert.equal(run({ pumpPower: false, coldVentMode: 'check_air' }).ventCheckOpen, true);
  assert.equal(run({ coldVentMode: 'closed' }).ventCheckOpen, false);
  assert.equal(run({ coldVentMode: 'open' }).ventCheckOpen, true);
});

test('hot outlet lock closes delivery while retaining the solar tank head', () => {
  const open = run({ vHotOut: true });
  const locked = run({ vHotOut: false });
  assert.ok(open.hotFlowLpm > 0);
  assert.equal(open.hotOutCheckOpen, true);
  assert.equal(locked.hotFlowLpm, 0);
  assert.equal(locked.hotOutCheckOpen, false);
  assert.equal(locked.hotOutBar, open.hotOutBar);
});
