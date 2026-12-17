    const state = {
      scenario: 'normal',
      pumpModelName: 'Delfino WZB-150A',
      // Valves (true = OPEN, false = CLOSED)
      vSupply: true,
      vMain: true,
      yFilterClean: true, // true = 100% clean, false = partially clogged
      vHotIn: true,
      vPumpIn: true,
      vPumpOut: true,
      vBypassIso: true,   // Newly added isolation valve on upper Bypass branch
      pumpPower: true,

      // Fault simulation on Bypass Check Valve
      bypassCheckFault: false, // false = normal tight seal, true = stuck open / leaking flap

      // Special configurations
      ventMode: 'check_air', // 'check_air' | 'closed' | 'open'
      bypassValveType: 'swing', // 'swing' (0.10 bar) | 'spring' (0.45 bar)
      hotBooster: false,

      // Pump parameters (Default matched to Delfino WZB-150A nameplate: 150W, Hmax 25m (~2.0 bar working), Qmax 2.1 m3/h)
      pumpWatts: 150,
      pumpTech: 'relay',    // 'inverter' | 'relay'
      pumpTargetBar: 2.0,   // bar working pressure (Hmax = 25m)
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


// Pure calculation: no DOM access. Coefficients preserve the original illustrative model.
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
      const pumpRunning = pumpPathOpen && state.pumpPower && (activeFixtureCount > 0 || bypassBackflowLoop);
      const pumpStandbyPressurized = pumpPathOpen && state.pumpPower && activeFixtureCount === 0 && !bypassBackflowLoop;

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

        if (state.ventMode === 'open') {
          ventOverflowing = true;
          pAfterPumpNode = +(pAfterPumpNode * 0.52).toFixed(2);
        }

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
          if (state.ventMode === 'closed') {
            gravityFactor *= 0.38;
          }
          coldFlowLpm = +(nominalColdDemandLpm * gravityFactor).toFixed(1);
        } else {
          coldFlowLpm = 0;
        }
      }

      const wcColdBar = activeFixtureCount > 0
        ? Math.max(0, +(pAfterPumpNode - (coldFlowLpm / 40) * pipeLossFactor).toFixed(2))
        : pAfterPumpNode;

      // 4. Calculate Solar Hot Water Branch
      let hotOutBar = 0;
      let hotFlowLpm = 0;
      const hotFixturesActive = state.fixtures.shower || state.fixtures.lavabo;

      if (state.vMain && state.vHotIn) {
        hotOutBar = +(Math.max(0.1, staticBar - 0.03) * yFactor).toFixed(2);
        if (state.hotBooster) {
          hotOutBar = +(hotOutBar + state.pumpTargetBar * 0.92).toFixed(2);
        }
        if (hotFixturesActive) {
          const hotDemandBase = (state.fixtures.shower ? 6 : 0) + (state.fixtures.lavabo ? 3.5 : 0);
          const hotMult = Math.sqrt(Math.max(0.1, hotOutBar / 1.8));
          hotFlowLpm = +(hotDemandBase * hotMult).toFixed(1);
        }
      }


  return { staticBar, pAfterFilter, pAfterPumpNode, wcColdBar, coldFlowLpm, hotOutBar, hotFlowLpm, bypassCheckOpen, bypassBackflowLoop, pumpRunning, pumpStandbyPressurized, ventOverflowing, activeFixtureCount, maxLpm };
}
