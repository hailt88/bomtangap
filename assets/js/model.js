    const state = {
      scenario: 'normal',
      pumpModelName: 'Awashi ASm-150',
      // Valves (true = OPEN, false = CLOSED)
      vSupply: true,
      vMain: true,
      yFilterClean: true, // true = 100% clean, false = partially clogged
      vHotIn: true,
      vHotOut: true,
      vPumpIn: true,
      vPumpOut: true,
      vBypassIso: true,   // Newly added isolation valve on upper Bypass branch
      pumpPower: true,

      // Fault simulation on Bypass Check Valve
      bypassCheckFault: false, // false = normal tight seal, true = stuck open / leaking flap

      // Special configurations
      ventMode: 'open', // Separate NLMT vent, unchanged
      ventAboveTankM: 0.5, // illustrative mouth height above initial tank free surface
      ventCrackingBar: 0.005, // hypothetical Ø27 intake opening differential
      ventInnerDiameterMm: 26, ventMouthInnerMm: 20, // assumed bore, not nominal OD
      solarTankHeadM: 3.2, solarCheckCrackingBar: 0.01, solarInletInnerMm: 20,
      solarInletCheckMode: 'good', // good | stuck_open | reversed | blocked
      coldVentMode: 'check_air', // 'check_air' | 'closed' | 'open'
      bypassValveType: 'swing', // 'swing' (0.10 bar) | 'spring' (0.45 bar)
      hotBooster: false,

      // Illustrative inputs retained from the prototype, not verified Awashi nameplate data.
      pumpWatts: 150,
      pumpTech: 'relay',    // 'inverter' | 'relay'
      pumpTargetBar: 2.0,   // illustrative boost pressure, bar
      pumpMaxFlowM3h: 2.1,  // m3/h (35 L/min)

      // Geometry & Pipe
      tankHeightM: 3.5,     // meters
      pipeDiameterMm: 34,   // 27, 34, 42

      // Active fixtures in WC
      fixtures: {
        shower: true,   // 14 L/min
        lavabo: true,   // 9 L/min
        washer: false,  // 15 L/min
        toilet: false   // 10 L/min
      }
    };


// Pure calculation, no DOM. Legacy cold demand model plus independent equilibrium solvers.
function calculateMetrics(state) {
  const maxLpm = Math.round(state.pumpMaxFlowM3h * 1000 / 60);
      const staticBar = +(state.tankHeightM * 0.0981).toFixed(2);

      // 2. Calculate WC Demand
      const fixtureDemands = {
        shower: 14,
        lavabo: 9,
        washer: 15,
        toilet: 10
      };
      let activeFixtureCount = 0;
      let nominalColdDemandLpm = 0;
      Object.keys(state.fixtures).forEach(k => {
        if (state.fixtures[k]) {
          activeFixtureCount++;
          nominalColdDemandLpm += fixtureDemands[k];
        }
      });

      const yFactor = state.yFilterClean ? 1.0 : 0.48;
      const pipeLossFactor = state.pipeDiameterMm === 27 ? 0.18 : (state.pipeDiameterMm === 34 ? 0.08 : 0.04);

      // 3. Determine Cold Water Pathway (Pump Branch vs Bypass Branch & Backflow Loop)
      let pAfterFilter = state.vMain ? +(staticBar * yFactor).toFixed(2) : 0;

      const pumpPathOpen = state.vMain && state.vPumpIn && state.vPumpOut;
      // Short-cycling backflow happens if pump is powered, pump valves are open, AND bypass check valve is leaking WHILE bypass isolation valve is still OPEN
      const bypassBackflowLoop = pumpPathOpen && state.pumpPower && state.bypassCheckFault && state.vBypassIso;

      // Notice: if bypassBackflowLoop is true, pump runs continuously even if 0 fixtures are open in WC!
      let pumpRunning = pumpPathOpen && state.pumpPower && (activeFixtureCount > 0 || bypassBackflowLoop);
      let pumpStandbyPressurized = pumpPathOpen && state.pumpPower && activeFixtureCount === 0 && !bypassBackflowLoop;

      let pAfterPumpNode = 0;
      let bypassCheckOpen = false;
      let coldFlowLpm = 0;
      let ventOverflowing = false;

      if (!state.vMain) {
        pAfterPumpNode = 0;
        bypassCheckOpen = false;
        coldFlowLpm = 0;
      } else if (pumpRunning || pumpStandbyPressurized) {
        const demandRatio = Math.min(1.35, nominalColdDemandLpm / maxLpm);
        const techDrop = state.pumpTech === 'inverter' ? (0.12 * demandRatio) : (0.38 * demandRatio);
        pAfterPumpNode = Math.max(pAfterFilter, +(pAfterFilter + state.pumpTargetBar - techDrop).toFixed(2));

        // If check valve is faulty AND vBypassIso is OPEN, 45% of pump pressure bleeds back into the suction loop!
        if (bypassBackflowLoop) {
          pAfterPumpNode = +(pAfterPumpNode * 0.55).toFixed(2);
          bypassCheckOpen = true; // Stuck open
        } else {
          bypassCheckOpen = false;
        }

        // NLMT vent is upstream of the booster: no pump overflow/pressure penalty.

        if (activeFixtureCount > 0) {
          const pressureBoostMultiplier = Math.sqrt(Math.max(0.2, pAfterPumpNode / 2.0));
          coldFlowLpm = Math.min(maxLpm, +(nominalColdDemandLpm * pressureBoostMultiplier * yFactor).toFixed(1));
        } else {
          coldFlowLpm = 0;
        }
      } else {
        // Pump is OFF or isolated -> Gravity flow via Upper Bypass (requires vBypassIso to be OPEN!)
        const crackingBar = state.bypassValveType === 'swing' ? 0.10 : 0.45;

        if (!state.vBypassIso) {
          // User closed the Bypass Isolation Valve while pump is off -> no gravity flow through Bypass
          bypassCheckOpen = false;
          pAfterPumpNode = 0;
        } else if (pAfterFilter >= crackingBar || state.bypassCheckFault) {
          bypassCheckOpen = true;
          pAfterPumpNode = +(pAfterFilter - (state.bypassValveType === 'swing' ? 0.01 : 0.22)).toFixed(2);
        } else {
          bypassCheckOpen = false;
          pAfterPumpNode = 0;
        }

        if (activeFixtureCount > 0 && bypassCheckOpen) {
          let gravityFactor = Math.sqrt(Math.max(0.05, pAfterPumpNode / 1.65)) * 1.12;
          // NLMT vent does not throttle the separate cold bypass branch.
          coldFlowLpm = +(nominalColdDemandLpm * gravityFactor).toFixed(1);
        } else {
          coldFlowLpm = 0;
        }
      }

      let wcColdBar = activeFixtureCount > 0
        ? Math.max(0, +(pAfterPumpNode - (coldFlowLpm / 40) * pipeLossFactor).toFixed(2))
        : pAfterPumpNode;

      const vent = solveColdVent(state, { pAfterPumpNode: Math.max(0, pAfterPumpNode), coldFlowLpm,
        pumpRunning, pumpStandbyPressurized, maxLpm });
      pAfterPumpNode = vent.pAfterPumpNode;
      coldFlowLpm = vent.coldFlowLpm;
      wcColdBar = vent.wcColdBar;
      ventOverflowing = vent.ventOverflowing;
      if (pumpStandbyPressurized && ventOverflowing) { pumpRunning = true; pumpStandbyPressurized = false; }
      const solar = evaluateSolarInlet(state, pAfterFilter);

      // 4. Calculate Solar Hot Water Branch
      let hotOutBar = +solar.solarTankBar.toFixed(2);
      let hotFlowLpm = 0;
      const hotFixturesActive = state.fixtures.shower || state.fixtures.lavabo;

      // Open solar reservoir can still supply stored hot water when its inlet is isolated.
      if (state.hotBooster) hotOutBar = +(hotOutBar + state.pumpTargetBar * 0.92).toFixed(2);
      if (hotFixturesActive && state.vHotOut) {
          const hotDemandBase = (state.fixtures.shower ? 6 : 0) + (state.fixtures.lavabo ? 3.5 : 0);
          const hotMult = Math.sqrt(Math.max(0, hotOutBar / 1.8));
          hotFlowLpm = +(hotDemandBase * hotMult).toFixed(1);
      }

  return { staticBar, pAfterFilter, pAfterPumpNode, wcColdBar, coldFlowLpm, hotOutBar, hotFlowLpm,
    hotOutCheckOpen: state.vHotOut && hotFlowLpm > 0.1, hotRouteOpen: state.vHotOut,
    bypassCheckOpen, bypassBackflowLoop, pumpRunning, pumpStandbyPressurized, ventOverflowing, activeFixtureCount, maxLpm, ...vent, ...solar };
}

// Confirmed site topology. Pump performance remains illustrative.
const siteConfig = Object.freeze({ pumpName: 'Awashi ASm-150', mainMm: 34, bypassMm: 34, hotMm: 27, ventMode: 'open', coldVentMode: 'check_air', coldVentMainMm: 34, coldVentMouthMm: 27, coldVentAboveTank: true });
function applyScenarioState(state, scenario) {
  const scenarios = {
    normal: {}, power_outage: { pumpPower: false },
    pump_maint: { pumpPower: false, vPumpIn: false, vPumpOut: false },
    bypass_leak: { bypassCheckFault: true },
    bypass_maint: { bypassCheckFault: true, vBypassIso: false }
  };
  if (!Object.hasOwn(scenarios, scenario)) throw new Error('Unknown scenario: ' + scenario);
  Object.assign(state, { scenario, vSupply: true, vMain: true, yFilterClean: true, vHotIn: true, vHotOut: true,
    vPumpIn: true, vPumpOut: true, vBypassIso: true, bypassCheckFault: false,
    pumpPower: true, ventMode: siteConfig.ventMode, coldVentMode: siteConfig.coldVentMode, solarInletCheckMode: 'good' }, scenarios[scenario]);
}
function setCustomPump(state, pressure, flow) {
  if (pressure === state.pumpTargetBar && flow === state.pumpMaxFlowM3h) return;
  state.pumpTargetBar = pressure;
  state.pumpMaxFlowM3h = flow;
  state.pumpModelName = 'Bơm tùy chỉnh';
}
function getBomRows(state) {
  const size = state.pipeDiameterMm;
  const vent = { open: 'Ống hơi NLMT để hở (hiện trạng)', closed: 'Ống hơi NLMT đóng (tình huống thử)', check_air: 'Van hút khí NLMT (tình huống thử)' }[state.ventMode];
  const rows = [
    { item: '1. Bơm nhánh dưới', spec: state.pumpModelName + ' • ' + state.pumpWatts + 'W • Đầu vào mô phỏng: ' + state.pumpTargetBar + ' bar, ' + state.pumpMaxFlowM3h + ' m³/h; kiểm tra nhãn máy trước khi mua phụ kiện' },
    { item: '2. Nhánh bypass', spec: 'Van 1 chiều ' + (state.bypassValveType === 'swing' ? 'lá lật' : 'lò xo') + ' Ø34 + 02 rắc-co Ø34 + van khóa Ø34' },
    { item: '3. Nhánh bơm', spec: '02 van khóa Ø34 + 02 rắc-co Ø34; đầu nối vào bơm theo kích thước thực tế' },
    { item: '4. Trục cấp lạnh', spec: 'Trục mô phỏng Ø' + size + '; nhánh bơm/bypass Ø34' + (size === 34 ? '' : '; cần chuyển cỡ Ø34 ↔ Ø' + size) },
    { item: '5. Nhánh NLMT', spec: 'Lấy nước trước bơm; giảm Ø34 → Ø27 ở đầu cấp vào; đường nóng xuống Ø27; van một chiều đầu vào Ø27 (chiều vào bình), van một chiều đầu ra, van khóa đường nóng ra và phụ kiện Ø27. ' + vent }
  ];
  const coldVent = { check_air: 'Van 1 chiều Ø27 nằm ngang; chiều khí từ ngoài vào ống, chặn nước ra', closed: 'Miệng thông khí lạnh đóng (tình huống thử)', open: 'Miệng thông khí lạnh hở, tháo van (tình huống thử)' }[state.coldVentMode];
  rows.push({ item: '6. Thông khí nhánh lạnh', spec: 'Giữ ống đứng Ø34 và co ngang Ø34; giảm Ø34 → Ø27 ngay trước van Ø27; đầu trên cao hơn đỉnh bồn chính. ' + coldVent });
  rows.push({ item: '7. Van một chiều cấp NLMT', spec: 'Ø27 sau giảm 34 → 27, chiều nguồn → bình; chế độ ' + state.solarInletCheckMode + '. Chặn bình chảy ngược về nguồn; không giảm áp cấp vào hoặc chặn ngược qua đường nóng ra.' });
  if (state.hotBooster) rows.push({ item: '8. Bơm nóng tùy chọn', spec: 'Phương án mô phỏng; thông số và khả năng dùng với bình cần xác minh riêng' });
  return rows;
}
