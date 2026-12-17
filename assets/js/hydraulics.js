// SI units internally; pressures returned as gauge bar. Illustrative equilibrium model.
const WATER_BAR_PER_M = 0.0981;
const ATM_BAR = 1.01325;
const bisect = (fn, low, high) => {
  for (let n = 0; n < 80; n++) {
    const mid = (low + high) / 2;
    if (fn(mid) > 0) high = mid; else low = mid;
  }
  return (low + high) / 2;
};

function solveColdVent(state, base) {
  const height = state.tankHeightM + state.ventAboveTankM;
  const area = Math.PI * (state.ventInnerDiameterMm / 1000) ** 2 / 4;
  const mouthArea = Math.PI * (state.ventMouthInnerMm / 1000) ** 2 / 4;
  const initialWaterM = state.tankHeightM;
  const initialGasVolumeM3 = area * (height - initialWaterM);
  let nodeBar = base.pAfterPumpNode;
  let coldFlowLpm = nodeBar > 0 ? base.coldFlowLpm : 0;
  let overflowLpm = 0;
  const spillAt = p => state.coldVentMode === 'open'
    ? 0.62 * mouthArea * Math.sqrt(2 * 9.81 * Math.max(0, p / WATER_BAR_PER_M - height)) * 60000
    : 0;
  // Anchor an illustrative source curve at the old operating point, with Qmax as capacity.
  // Opening a spill adds load; never creates pressure or flow from an isolated source.
  if (spillAt(nodeBar) > 0 && (base.pumpRunning || base.pumpStandbyPressurized)) {
    const resistance = (state.pumpTech === 'inverter' ? 0.12 : 0.38) / base.maxLpm;
    const demandAt = p => base.coldFlowLpm * Math.sqrt(Math.max(0, p / base.pAfterPumpNode));
    const supplyAt = p => Math.min(base.maxLpm, base.coldFlowLpm + (base.pAfterPumpNode - p) / resistance);
    nodeBar = bisect(p => demandAt(p) + spillAt(p) - supplyAt(p), 0, base.pAfterPumpNode);
    coldFlowLpm = demandAt(nodeBar);
    overflowLpm = spillAt(nodeBar);
  }
  let waterM, gasBar = 0, airAdmissionLitres = 0;
  if (state.coldVentMode === 'open') {
    waterM = Math.min(height, Math.max(0, nodeBar / WATER_BAR_PER_M));
    airAdmissionLitres = Math.max(0, area * (height - waterM) - initialGasVolumeM3) * 1000;
  } else {
    // Boyle: Pabs * V = constant, initially atmospheric above a static column.
    const sealedGasAt = h => ATM_BAR * initialGasVolumeM3 / (area * (height - h)) - ATM_BAR;
    waterM = bisect(h => sealedGasAt(h) + WATER_BAR_PER_M * h - nodeBar, 0, height * (1 - 1e-9));
    gasBar = sealedGasAt(waterM);
    if (state.coldVentMode === 'check_air' && gasBar < -state.ventCrackingBar) {
      gasBar = -state.ventCrackingBar;
      waterM = Math.max(0, Math.min(height, (nodeBar - gasBar) / WATER_BAR_PER_M));
      airAdmissionLitres = Math.max(0, (ATM_BAR + gasBar) / ATM_BAR * area * (height - waterM) - initialGasVolumeM3) * 1000;
    }
  }
  const airIntake = airAdmissionLitres > 1e-6;
  const status = state.coldVentMode === 'closed' ? 'sealed'
    : state.coldVentMode === 'open' ? (overflowLpm > 1e-6 ? 'overflow' : 'open_dry')
    : airIntake ? 'admitting_air' : 'check_closed';
  const pipeLossFactor = state.pipeDiameterMm === 27 ? 0.18 : state.pipeDiameterMm === 34 ? 0.08 : 0.04;
  return {
    pAfterPumpNode: nodeBar,
    wcColdBar: Math.max(0, nodeBar - coldFlowLpm / 40 * pipeLossFactor),
    coldFlowLpm, ventOverflowing: overflowLpm > 1e-6, ventOverflowLpm: overflowLpm,
    ventHeightM: height, ventWaterM: waterM, ventGasBar: gasBar,
    ventTipWetBar: nodeBar - WATER_BAR_PER_M * height,
    ventAirAdmissionLitres: airAdmissionLitres, ventAirIntake: airIntake, ventStatus: status
  };
}

function evaluateSolarInlet(state, feedBar) {
  const tankBar = state.solarTankHeadM * WATER_BAR_PER_M;
  const deltaBar = feedBar - tankBar;
  const connected = state.vMain && state.vHotIn;
  const check = state.solarInletCheckMode;
  const thresholdBar = check === 'stuck_open' ? 0 : state.solarCheckCrackingBar;
  // vMain closed leaves a downstream low-pressure feed stub: retained tank may backflow
  // into that stub, not through the closed main valve. No tank inventory is simulated.
  const inletConnected = state.vHotIn;
  const forward = connected && deltaBar > thresholdBar && (check === 'good' || check === 'stuck_open');
  const reverse = inletConnected && deltaBar < -thresholdBar && (check === 'stuck_open' || check === 'reversed');
  const coefficient = 0.62 * Math.PI * (state.solarInletInnerMm / 1000) ** 2 / 4 * Math.sqrt(2 * 100000 / 1000) * 60000;
  const flow = (forward ? 1 : reverse ? -1 : 0) * coefficient * Math.sqrt(Math.max(0, Math.abs(deltaBar) - thresholdBar));
  return { solarFeedBar: feedBar, solarTankBar: tankBar, solarInletDeltaBar: deltaBar,
    solarInletFlowLpm: flow, solarInletForward: forward, solarInletReverse: reverse,
    solarInletStatus: !inletConnected ? 'isolated' : forward ? 'forward' : reverse ? 'reverse'
      : deltaBar < 0 && check === 'good' ? 'blocked_reverse' : 'closed' };
}
