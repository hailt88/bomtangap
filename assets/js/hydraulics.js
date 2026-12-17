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
  const ventCheckOpen = state.coldVentMode === 'open' || (state.coldVentMode === 'check_air' && airIntake);
  const status = state.coldVentMode === 'closed' ? 'sealed'
    : state.coldVentMode === 'open' ? (overflowLpm > 1e-6 ? 'overflow' : 'open_dry')
    : airIntake ? 'admitting_air' : 'check_closed';
  const pipeLossFactor = state.pipeDiameterMm === 27 ? 0.18 : state.pipeDiameterMm === 34 ? 0.08 : 0.04;
  return {
    pAfterPumpNode: nodeBar, ventDriveBar: base.pAfterPumpNode,
    wcColdBar: Math.max(0, nodeBar - coldFlowLpm / 40 * pipeLossFactor),
    coldFlowLpm, ventOverflowing: overflowLpm > 1e-6, ventOverflowLpm: overflowLpm,
    ventHeightM: height, ventWaterM: waterM, ventGasBar: gasBar,
    ventTipWetBar: nodeBar - WATER_BAR_PER_M * height,
    ventAirAdmissionLitres: airAdmissionLitres, ventAirIntake: airIntake,
    ventCheckOpen, ventStatus: status
  };
}

// First-order transient approximation used by the browser demo. It intentionally
// keeps the source pressure/flow from calculateMetrics and only advances the
// water/air column inside the cold vent branch.
function createColdVentTransient(state) {
  const height = state.tankHeightM + state.ventAboveTankM;
  const area = Math.PI * (state.ventInnerDiameterMm / 1000) ** 2 / 4;
  const initialGasVolumeM3 = area * state.ventAboveTankM;
  return {
    active: false, elapsedS: 0, waterM: state.tankHeightM, gasBar: 0,
    ventHeightM: height, initialGasVolumeM3, airAdmissionLitres: 0,
    airAdmissionLpm: 0, ventOverflowLpm: 0, ventOverflowing: false,
    pNodeBar: 0, wcColdBar: 0, coldFlowLpm: 0,
    ventStatus: state.coldVentMode === 'open' ? 'open_dry' : 'check_closed',
    phase: 'pump_on', pumpPower: state.pumpPower
  };
}

function stepColdVentTransient(state, transient, base, dtSeconds) {
  const dt = Math.max(0, Math.min(0.25, Number(dtSeconds) || 0));
  const height = state.tankHeightM + state.ventAboveTankM;
  const area = Math.PI * (state.ventInnerDiameterMm / 1000) ** 2 / 4;
  const mouthArea = Math.PI * (state.ventMouthInnerMm / 1000) ** 2 / 4;
  const initialGasVolumeM3 = area * state.ventAboveTankM;
  const driveBar = Math.max(0, Number(base.ventDriveBar ?? base.pAfterPumpNode) || 0);
  const sealedGasAt = h => ATM_BAR * initialGasVolumeM3 / Math.max(area * (height - h), 1e-12) - ATM_BAR;
  let targetWaterM = Math.min(height, Math.max(0, driveBar / WATER_BAR_PER_M));
  let targetGasBar = 0;
  let targetOverflowLpm = 0;
  let targetStatus = state.coldVentMode === 'open' ? 'open_dry' : 'check_closed';

  if (state.coldVentMode === 'open') {
    targetOverflowLpm = 0.62 * mouthArea * Math.sqrt(2 * 9.81 * Math.max(0, driveBar / WATER_BAR_PER_M - height)) * 60000;
    targetStatus = targetOverflowLpm > 1e-6 ? 'overflow' : 'open_dry';
  } else {
    targetWaterM = bisect(h => sealedGasAt(h) + WATER_BAR_PER_M * h - driveBar, 0, height * (1 - 1e-9));
    targetGasBar = sealedGasAt(targetWaterM);
    if (state.coldVentMode === 'check_air' && targetGasBar < -state.ventCrackingBar) {
      targetGasBar = -state.ventCrackingBar;
      targetWaterM = Math.max(0, Math.min(height, (driveBar - targetGasBar) / WATER_BAR_PER_M));
      targetStatus = 'admitting_air';
    } else if (state.coldVentMode === 'closed') {
      targetStatus = 'sealed';
    }
  }

  const tau = (base.pumpRunning || base.pumpStandbyPressurized) ? 0.55 : 0.95;
  const alpha = dt === 0 ? 0 : 1 - Math.exp(-dt / tau);
  const previousWaterM = Math.max(0, Math.min(height, transient.waterM));
  transient.waterM = previousWaterM + (targetWaterM - previousWaterM) * alpha;
  transient.gasBar = state.coldVentMode === 'open'
    ? 0
    : (targetGasBar + (transient.gasBar - targetGasBar) * (1 - alpha));
  if (state.coldVentMode === 'check_air' && transient.gasBar < -state.ventCrackingBar) transient.gasBar = -state.ventCrackingBar;
  const fallenM = Math.max(0, previousWaterM - transient.waterM);
  const airLitres = state.coldVentMode === 'check_air' ? fallenM * area * 1000 : 0;
  transient.airAdmissionLitres += airLitres;
  transient.airAdmissionLpm = dt > 0 ? airLitres * 60 / dt : 0;
  const pressureBar = state.coldVentMode === 'open' ? WATER_BAR_PER_M * transient.waterM : transient.gasBar + WATER_BAR_PER_M * transient.waterM;
  const referenceBar = Math.max(driveBar, 1e-6);
  const flowScale = Math.sqrt(Math.max(0, pressureBar) / referenceBar);
  transient.coldFlowLpm = Math.min(base.maxLpm, Math.max(0, (base.coldFlowLpm || 0) * flowScale));
  transient.ventOverflowLpm = state.coldVentMode === 'open'
    ? targetOverflowLpm * Math.min(1, transient.waterM / Math.max(targetWaterM, 1e-6))
    : 0;
  transient.ventOverflowing = transient.ventOverflowLpm > 1e-6;
  transient.pNodeBar = pressureBar;
  const pipeLossFactor = state.pipeDiameterMm === 27 ? 0.18 : state.pipeDiameterMm === 34 ? 0.08 : 0.04;
  transient.wcColdBar = Math.max(0, pressureBar - transient.coldFlowLpm / 40 * pipeLossFactor);
  transient.ventHeightM = height;
  transient.initialGasVolumeM3 = initialGasVolumeM3;
  transient.ventStatus = transient.ventOverflowing ? 'overflow' : (state.coldVentMode === 'open' ? 'open_dry' : targetStatus);
  transient.pumpPower = state.pumpPower;
  transient.airAdmissionLpm = Math.max(0, transient.airAdmissionLpm);
  return transient;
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
    solarInletCheckOpen: forward || reverse,
    solarInletStatus: !inletConnected ? 'isolated' : forward ? 'forward' : reverse ? 'reverse'
      : deltaBar < 0 && check === 'good' ? 'blocked_reverse' : 'closed' };
}
