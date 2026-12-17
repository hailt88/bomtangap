
    // =========================================================================
    // SIMULATION STATE (DEFAULT: DELFINO WZB-150A)
    // =========================================================================
    // =========================================================================
    // SCENARIO PRESETS
    // =========================================================================
    function applyScenario(scen) {
      state.scenario = scen;
      document.querySelectorAll('.scenario-btn').forEach(btn => {
        btn.className = "scenario-btn px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition flex items-center gap-1.5 bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700";
      });
      const activeBtn = document.getElementById('btn-scen-' + scen);
      if (activeBtn) {
        activeBtn.className = "scenario-btn px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition flex items-center gap-1.5 bg-blue-600 text-white border-blue-500 shadow-sm";
      }

      if (scen === 'normal') {
        state.vSupply = true;
        state.vMain = true;
        state.yFilterClean = true;
        state.vHotIn = true;
        state.vPumpIn = true;
        state.vPumpOut = true;
        state.vBypassIso = true;
        state.bypassCheckFault = false;
        state.pumpPower = true;
      } else if (scen === 'power_outage') {
        state.vMain = true;
        state.vHotIn = true;
        state.vPumpIn = true;
        state.vPumpOut = true;
        state.vBypassIso = true;
        state.bypassCheckFault = false;
        state.pumpPower = false; // Mất điện -> Tự chảy qua Y-34
      } else if (scen === 'pump_maint') {
        // Cô lập hoàn toàn máy bơm bằng 2 van khóa trước rắc-co, nước vẫn đi qua Bypass Y-34
        state.vMain = true;
        state.vHotIn = true;
        state.vPumpIn = false;
        state.vPumpOut = false;
        state.vBypassIso = true;
        state.bypassCheckFault = false;
        state.pumpPower = false;
      } else if (scen === 'bypass_leak') {
        // Sự cố: Van 1 chiều Bypass bị kẹt rác/hở lá van trong khi Van khóa Bypass đang mở -> Bơm chạy quẩn!
        state.vMain = true;
        state.vHotIn = true;
        state.vPumpIn = true;
        state.vPumpOut = true;
        state.vBypassIso = true;
        state.bypassCheckFault = true;
        state.pumpPower = true;
      } else if (scen === 'bypass_maint') {
        // Giải pháp: Khóa Van Bypass để chặn dòng chạy quẩn và tháo 2 Rắc-co thay Van 1 chiều, Bơm ở dưới vẫn chạy cấp nước bình thường!
        state.vMain = true;
        state.vHotIn = true;
        state.vPumpIn = true;
        state.vPumpOut = true;
        state.vBypassIso = false; // Đóng van khóa Bypass
        state.bypassCheckFault = true;
        state.pumpPower = true;
      }

      runSimulation();
    }

    // =========================================================================
    // INTERACTIVE CONTROLS & TOGGLES
    // =========================================================================
    function toggleValve(key) {
      state[key] = !state[key];
      runSimulation();
    }

    function toggleBypassCheckFault() {
      state.bypassCheckFault = !state.bypassCheckFault;
      runSimulation();
    }

    function cycleVentMode() {
      const order = ['check_air', 'closed', 'open'];
      const idx = order.indexOf(state.ventMode);
      state.ventMode = order[(idx + 1) % order.length];
      document.getElementById('select-vent-mode').value = state.ventMode;
      runSimulation();
    }

    function onSelectVentChange() {
      state.ventMode = document.getElementById('select-vent-mode').value;
      runSimulation();
    }

    function toggleHotBooster() {
      state.hotBooster = !state.hotBooster;
      runSimulation();
    }

    function selectPumpPreset(watts, bar, qmax, tech, modelName) {
      state.pumpWatts = watts;
      state.pumpTargetBar = bar;
      state.pumpMaxFlowM3h = qmax;
      if (tech) state.pumpTech = tech;
      if (modelName) state.pumpModelName = modelName;

      document.getElementById('slider-pump-bar').value = bar;
      document.getElementById('slider-pump-qmax').value = qmax;

      document.querySelectorAll('.pump-preset-btn').forEach(b => {
        b.className = "pump-preset-btn py-2 px-2 rounded-lg text-xs font-bold border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 text-left";
      });
      const active = document.getElementById('preset-' + watts);
      if (active) {
        active.className = "pump-preset-btn py-2 px-2 rounded-lg text-xs font-bold border border-blue-500 bg-blue-600 text-white text-left";
      }
      runSimulation();
    }

    function toggleFixture(fixKey) {
      state.fixtures[fixKey] = !state.fixtures[fixKey];
      const el = document.getElementById('fix-' + fixKey);
      if (state.fixtures[fixKey]) {
        el.className = "px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-blue-500 bg-blue-600/20 text-blue-200 flex items-center justify-between";
      } else {
        el.className = "px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 bg-slate-800 text-slate-400 flex items-center justify-between";
      }
      runSimulation();
    }

    function updateFromSliders() {
      state.pumpTargetBar = parseFloat(document.getElementById('slider-pump-bar').value);
      state.pumpMaxFlowM3h = parseFloat(document.getElementById('slider-pump-qmax').value);
      state.tankHeightM = parseFloat(document.getElementById('slider-tank-height').value);
      state.pipeDiameterMm = parseInt(document.getElementById('select-pipe-size').value, 10);
      state.bypassValveType = document.getElementById('select-bypass-valve').value;

      const hydraulicPowerIndex = state.pumpTargetBar * state.pumpMaxFlowM3h;
      if (hydraulicPowerIndex <= 4.5) {
        state.pumpWatts = 150;
        state.pumpModelName = 'Delfino WZB-150A';
      } else if (hydraulicPowerIndex <= 8.2) {
        state.pumpWatts = 250;
        state.pumpModelName = 'Bơm Điện Tử 250W';
      } else {
        state.pumpWatts = 450;
        state.pumpModelName = 'Bơm Inverter 450W';
      }

      runSimulation();
    }

    // =========================================================================
    // CORE HYDRAULIC SIMULATION ENGINE
    // =========================================================================
    function runSimulation() {
      // 1. Update slider & nameplate text readouts
      document.getElementById('pump-power-label').textContent = state.pumpWatts + 'W';
      const hMaxEst = Math.round(state.pumpTargetBar * 12.5);
      document.getElementById('lbl-pump-bar').textContent = `${state.pumpTargetBar.toFixed(1)} bar (Hmax ~${hMaxEst}m)`;
      const maxLpm = Math.round((state.pumpMaxFlowM3h * 1000) / 60);
      document.getElementById('lbl-pump-qmax').textContent = `${state.pumpMaxFlowM3h.toFixed(1)} m³/h (${maxLpm} L/p)`;

      document.getElementById('plate-model').textContent = `${state.pumpModelName} (${state.pumpWatts}W)`;
      document.getElementById('plate-hq').textContent = `Hmax: ${hMaxEst}m | Q: ${state.pumpMaxFlowM3h.toFixed(1)}m³/h`;

      const metrics = calculateMetrics(state);
      document.getElementById('lbl-tank-height').textContent = `${state.tankHeightM.toFixed(1)} m (${metrics.staticBar.toFixed(2)} bar)`;
      updateVisuals(metrics);
      renderDiagnostics(metrics);
      renderBomTable();
    }

    // =========================================================================
    // UPDATE SVG & DOM VISUALS
    // =========================================================================
    function updateVisuals(metrics) {
      const {
        staticBar, pAfterFilter, pAfterPumpNode, wcColdBar, coldFlowLpm,
        hotOutBar, hotFlowLpm, bypassCheckOpen, bypassBackflowLoop, pumpRunning,
        pumpStandbyPressurized, ventOverflowing, activeFixtureCount
      } = metrics;

      // Top telemetry strip
      document.getElementById('tele-tank-head').textContent = state.tankHeightM.toFixed(1) + 'm';
      document.getElementById('tele-static-bar').textContent = staticBar.toFixed(2);
      document.getElementById('tele-tank-status').textContent = state.vMain
        ? (state.yFilterClean ? 'Van tổng mở • Y-lọc sạch' : 'Cảnh báo: Y-lọc đang bẩn!')
        : 'Đang khóa Van Tổng!';

      document.getElementById('tele-pump-bar').textContent = pAfterPumpNode.toFixed(2);
      const pumpBadge = document.getElementById('tele-pump-badge');
      if (bypassBackflowLoop) {
        pumpBadge.textContent = 'LỖI CHẠY QUẨN!';
        pumpBadge.className = 'text-[11px] font-semibold px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-300 animate-pulse';
      } else if (pumpRunning) {
        pumpBadge.textContent = 'BƠM ĐANG ĐẨY';
        pumpBadge.className = 'text-[11px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300';
      } else if (pumpStandbyPressurized) {
        pumpBadge.textContent = 'NGẮT ÁP CHỜ';
        pumpBadge.className = 'text-[11px] font-semibold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300';
      } else if (!state.vPumpIn && !state.vPumpOut) {
        pumpBadge.textContent = 'CÔ LẬP BẢO TRÌ';
        pumpBadge.className = 'text-[11px] font-semibold px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300';
      } else {
        pumpBadge.textContent = 'BƠM TẮT';
        pumpBadge.className = 'text-[11px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300';
      }

      if (bypassBackflowLoop) {
        document.getElementById('tele-bypass-status').textContent = 'Hở van 1 chiều -> Nước vòng ngược!';
      } else if (!state.vBypassIso) {
        document.getElementById('tele-bypass-status').textContent = 'Đã khóa Van Bypass (Cô lập)';
      } else {
        document.getElementById('tele-bypass-status').textContent = bypassCheckOpen
          ? 'Van 1 chiều Bypass: TỰ MỞ'
          : 'Van 1 chiều Bypass: ĐÓNG KÍN';
      }

      document.getElementById('tele-wc-cold-bar').textContent = wcColdBar.toFixed(2);
      document.getElementById('tele-cold-flow').textContent = coldFlowLpm.toFixed(1) + ' L/p';

      let wcQualityText = 'Đang khóa hết vòi WC';
      if (activeFixtureCount > 0) {
        if (wcColdBar >= 1.6) wcQualityText = 'Nước rất mạnh & căng tia';
        else if (wcColdBar >= 1.0) wcQualityText = 'Áp lực nước ổn định';
        else if (wcColdBar >= 0.25) wcQualityText = 'Chảy tự nhiên qua Y-34';
        else wcQualityText = 'Nước quá yếu / Đang khóa!';
      }
      document.getElementById('tele-wc-quality').textContent = wcQualityText;

      document.getElementById('tele-wc-hot-bar').textContent = hotOutBar.toFixed(2);
      document.getElementById('tele-hot-flow').textContent = hotFlowLpm.toFixed(1) + ' L/p';
      const pressureDiff = Math.abs(wcColdBar - hotOutBar);
      document.getElementById('tele-hot-balance').textContent = !state.vHotIn
        ? 'Đang khóa Van Nước Nóng'
        : (pressureDiff > 1.2 ? `Lệch áp (${pressureDiff.toFixed(1)} bar)` : 'Cân bằng áp nóng - lạnh');

      // SVG Labels & Manometers
      document.getElementById('svg-tank-info').textContent = `Độ cao: ${state.tankHeightM.toFixed(1)}m | Áp tĩnh: ${staticBar.toFixed(2)} bar`;
      document.getElementById('mano-in').textContent = pAfterFilter.toFixed(2) + ' bar';
      document.getElementById('mano-y34').textContent = `Y-34: ${pAfterPumpNode.toFixed(2)}b`;
      document.getElementById('mano-out').textContent = `T-34: ${pAfterPumpNode.toFixed(2)}b`;
      document.getElementById('svg-hot-out-bar').textContent = `Áp đầu ra: ${hotOutBar.toFixed(2)} bar`;
      document.getElementById('svg-wc-pressure').textContent = wcColdBar.toFixed(2) + ' bar';
      document.getElementById('svg-wc-flow').textContent = (coldFlowLpm + hotFlowLpm).toFixed(1) + ' L/phút';
      document.getElementById('wc-active-count-txt').textContent = `Mở: ${activeFixtureCount} thiết bị`;
      document.getElementById('svg-wc-mixer-msg').textContent = wcQualityText;

      document.getElementById('svg-pump-title').textContent = state.pumpModelName.toUpperCase();
      document.getElementById('svg-pump-sublabel').textContent = `CỤM BƠM ĐẶT DƯỚI (${state.pumpWatts}W • Qmax ${state.pumpMaxFlowM3h}m³/h • Ren 34)`;

      // Update Valve Badges on SVG
      setValveBadge('vSupply', state.vSupply);
      setValveBadge('vMain', state.vMain);
      setValveBadge('vHotIn', state.vHotIn);
      setValveBadge('vPumpIn', state.vPumpIn);
      setValveBadge('vPumpOut', state.vPumpOut);
      setValveBadge('vBypassIso', state.vBypassIso);

      // Y-Filter visual
      document.getElementById('y-filter-mesh').setAttribute('stroke', state.yFilterClean ? '#0284c7' : '#dc2626');
      document.getElementById('y-filter-status-txt').textContent = state.yFilterClean ? '(Sạch - 100%)' : '(Bẩn - Tắc 50%!)';
      document.getElementById('y-filter-status-txt').setAttribute('fill', state.yFilterClean ? '#059669' : '#dc2626');

      // Booster Pump visual on SVG
      const impeller = document.getElementById('pump-impeller-svg');
      const pumpLed = document.getElementById('pump-led');
      const pumpStatusBadge = document.getElementById('pump-status-badge');
      const pumpStatusText = document.getElementById('pump-status-text');
      const pumpCasing = document.getElementById('pump-casing-circle');

      if (!state.vPumpIn && !state.vPumpOut) {
        impeller.style.animationPlayState = 'paused';
        pumpLed.setAttribute('fill', '#a855f7');
        pumpStatusBadge.setAttribute('fill', '#7e22ce');
        pumpStatusText.textContent = 'ĐÃ CÔ LẬP RẮC-CO';
        pumpCasing.setAttribute('stroke-dasharray', '5 3');
      } else if (bypassBackflowLoop) {
        impeller.style.animationPlayState = 'running';
        impeller.style.setProperty('--spin-speed', '0.28s');
        pumpLed.setAttribute('fill', '#ef4444');
        pumpStatusBadge.setAttribute('fill', '#dc2626');
        pumpStatusText.textContent = `${state.pumpWatts}W • CHẠY QUẨN!`;
        pumpCasing.removeAttribute('stroke-dasharray');
      } else if (pumpRunning) {
        impeller.style.animationPlayState = 'running';
        const speedSec = Math.max(0.25, 1.1 - state.pumpTargetBar * 0.18);
        impeller.style.setProperty('--spin-speed', speedSec + 's');
        pumpLed.setAttribute('fill', '#10b981');
        pumpStatusBadge.setAttribute('fill', '#1d4ed8');
        pumpStatusText.textContent = `${state.pumpWatts}W • ĐANG ĐẨY`;
        pumpCasing.removeAttribute('stroke-dasharray');
      } else if (pumpStandbyPressurized) {
        impeller.style.animationPlayState = 'paused';
        pumpLed.setAttribute('fill', '#38bdf8');
        pumpStatusBadge.setAttribute('fill', '#0284c7');
        pumpStatusText.textContent = `${state.pumpWatts}W • NGẮT CHỜ`;
        pumpCasing.removeAttribute('stroke-dasharray');
      } else {
        impeller.style.animationPlayState = 'paused';
        pumpLed.setAttribute('fill', '#ef4444');
        pumpStatusBadge.setAttribute('fill', '#475569');
        pumpStatusText.textContent = `${state.pumpWatts}W • ĐANG TẮT`;
        pumpCasing.removeAttribute('stroke-dasharray');
      }

      // Bypass Check Valve Flap & Maintenance Visual
      const flapLine = document.getElementById('bypass-flap-line');
      const bypassSub = document.getElementById('bypass-valve-subtext');
      const checkBox = document.getElementById('bypass-check-box');
      const backflowAlert = document.getElementById('bypass-backflow-alert');
      const vTypeLabel = state.bypassValveType === 'swing' ? 'Van lá lật' : 'Van lò xo';

      backflowAlert.classList.toggle('hidden', !bypassBackflowLoop);

      if (!state.vBypassIso) {
        // Isolated via Van Khóa Bypass for replacement/maintenance
        flapLine.setAttribute('x2', '2');
        flapLine.setAttribute('y2', '4');
        flapLine.setAttribute('stroke', '#0284c7');
        checkBox.setAttribute('stroke-dasharray', '4 3');
        bypassSub.textContent = 'ĐÃ KHÓA VAN BYPASS: Tháo 2 Rắc-co thay Van 1 chiều an toàn (Bơm vẫn chạy)';
        bypassSub.setAttribute('fill', '#0369a1');
      } else if (bypassBackflowLoop) {
        // Stuck open while pump runs -> short-cycling loop!
        flapLine.setAttribute('x2', '-6');
        flapLine.setAttribute('y2', '-3');
        flapLine.setAttribute('stroke', '#dc2626');
        checkBox.removeAttribute('stroke-dasharray');
        bypassSub.textContent = 'SỰ CỐ: Kẹt/hở lá van 1 chiều! Hãy đóng VAN BYPASS bên trái để cắt dòng quẩn';
        bypassSub.setAttribute('fill', '#dc2626');
      } else if (bypassCheckOpen && coldFlowLpm > 0) {
        flapLine.setAttribute('x2', '-8');
        flapLine.setAttribute('y2', '-2');
        flapLine.setAttribute('stroke', '#10b981');
        checkBox.removeAttribute('stroke-dasharray');
        bypassSub.textContent = `${vTypeLabel}: ĐANG MỞ (Nước trượt thẳng qua Y-34 45° xuống WC)`;
        bypassSub.setAttribute('fill', '#059669');
      } else if (bypassCheckOpen && coldFlowLpm === 0) {
        flapLine.setAttribute('x2', '6');
        flapLine.setAttribute('y2', '8');
        flapLine.setAttribute('stroke', '#0284c7');
        checkBox.removeAttribute('stroke-dasharray');
        bypassSub.textContent = `${vTypeLabel}: Sẵn sàng mở qua Y-34 khi mở vòi WC`;
        bypassSub.setAttribute('fill', '#0284c7');
      } else {
        flapLine.setAttribute('x2', '13');
        flapLine.setAttribute('y2', '11');
        flapLine.setAttribute('stroke', '#dc2626');
        checkBox.removeAttribute('stroke-dasharray');
        bypassSub.textContent = (!state.pumpPower && pAfterFilter < 0.45 && state.bypassValveType === 'spring')
          ? 'LỖI: Áp bồn không thắng nổi lò xo van 1 chiều!'
          : `${vTypeLabel}: ĐÓNG KÍN (Áp bơm từ T-34 dâng lên khóa ngược Y-34)`;
        bypassSub.setAttribute('fill', '#dc2626');
      }

      // Sync Bypass Fault & Iso buttons in right panel & bottom bar
      const btnFault = document.getElementById('btn-sim-fault');
      const quickFault = document.getElementById('quick-checkFault');
      if (state.bypassCheckFault) {
        btnFault.textContent = 'Van 1 Chiều: Đang KẸT HỞ (Lỗi)';
        btnFault.className = 'py-1.5 px-2 rounded-lg text-xs font-semibold border border-rose-500 bg-rose-600/30 text-rose-200 transition';
        quickFault.textContent = 'Van 1 Chiều: KẸT HỞ (Lỗi)';
        quickFault.className = 'px-2.5 py-1 rounded text-xs font-semibold bg-rose-600 text-white';
      } else {
        btnFault.textContent = 'Van 1 Chiều: Đóng Kín Tốt';
        btnFault.className = 'py-1.5 px-2 rounded-lg text-xs font-semibold border border-emerald-500/40 bg-emerald-600/20 text-emerald-200 transition';
        quickFault.textContent = 'Van 1 Chiều: TỐT (Kín)';
        quickFault.className = 'px-2.5 py-1 rounded text-xs font-semibold bg-emerald-600/30 text-emerald-300 border border-emerald-500/40';
      }

      const btnBypassIso = document.getElementById('btn-sim-bypass-iso');
      if (state.vBypassIso) {
        btnBypassIso.textContent = 'Van Khóa Bypass: Đang MỞ';
        btnBypassIso.className = 'py-1.5 px-2 rounded-lg text-xs font-semibold border border-emerald-500/40 bg-emerald-600/20 text-emerald-200 transition';
      } else {
        btnBypassIso.textContent = 'Van Khóa Bypass: Đang ĐÓNG';
        btnBypassIso.className = 'py-1.5 px-2 rounded-lg text-xs font-semibold border border-amber-500/50 bg-amber-600/25 text-amber-200 transition';
      }

      // Vent Pipe Visuals
      const ventBadge = document.getElementById('vent-mode-badge');
      const ventText = document.getElementById('vent-mode-text');
      const ventOverflowSpray = document.getElementById('vent-overflow-spray');
      const ventAirIntake = document.getElementById('vent-air-intake');

      if (state.ventMode === 'check_air') {
        ventBadge.setAttribute('fill', '#0284c7');
        ventText.textContent = 'VAN 1 CHIỀU HÚT KHÍ';
      } else if (state.ventMode === 'closed') {
        ventBadge.setAttribute('fill', '#d97706');
        ventText.textContent = 'KHÓA TAY ĐÓNG KÍN';
      } else {
        ventBadge.setAttribute('fill', '#dc2626');
        ventText.textContent = 'MỞ HỞ HOÀN TOÀN';
      }

      ventOverflowSpray.classList.toggle('hidden', !ventOverflowing);
      const showAirIntake = !pumpRunning && !pumpStandbyPressurized && bypassCheckOpen && coldFlowLpm > 0 && state.ventMode !== 'closed';
      ventAirIntake.classList.toggle('hidden', !showAirIntake);

      // Optional Hot Water Booster visual
      const hotPumpSvg = document.getElementById('hot-pump-svg-group');
      const btnHotBooster = document.getElementById('btn-hot-booster');
      hotPumpSvg.classList.toggle('hidden', !state.hotBooster);
      if (state.hotBooster) {
        btnHotBooster.textContent = 'Đang BẬT Bơm Nóng Chịu Nhiệt';
        btnHotBooster.className = 'w-full py-1.5 px-2.5 rounded-lg text-xs font-semibold border border-orange-500 bg-orange-600/20 text-orange-300 truncate';
      } else {
        btnHotBooster.textContent = 'Tắt (Nước nóng tự chảy)';
        btnHotBooster.className = 'w-full py-1.5 px-2.5 rounded-lg text-xs font-semibold border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 truncate';
      }

      // Quick bottom buttons sync
      document.getElementById('quick-pump').textContent = `Nguồn Bơm: ${state.pumpPower ? 'BẬT' : 'TẮT'}`;
      document.getElementById('quick-pump').className = state.pumpPower
        ? 'px-2.5 py-1 rounded text-xs font-semibold bg-blue-600 text-white'
        : 'px-2.5 py-1 rounded text-xs font-semibold bg-slate-700 text-slate-300';

      syncQuickBtn('quick-vBypassIso', 'Van Khóa Bypass', state.vBypassIso);
      syncQuickBtn('quick-vPumpIn', 'Van Hút', state.vPumpIn);
      syncQuickBtn('quick-vPumpOut', 'Van Xả', state.vPumpOut);
      syncQuickBtn('quick-vHotIn', 'Van Nước Nóng', state.vHotIn);

      // Update Animated Water Streams speed & visibility
      setStreamState('stream-supply', state.vSupply ? 18 : 0, '#0284c7');
      const totalTankOutFlow = coldFlowLpm + hotFlowLpm + (ventOverflowing ? 20 : 0);
      setStreamState('stream-tank-out', state.vMain ? totalTankOutFlow : 0, '#0284c7');

      const pumpBranchFlow = (pumpRunning && state.vPumpIn && state.vPumpOut)
        ? (coldFlowLpm + (ventOverflowing ? 20 : 0) + (bypassBackflowLoop ? 28 : 0))
        : 0;
      setStreamState('stream-pump-in', pumpBranchFlow, '#0284c7');
      setStreamState('stream-pump-out', pumpBranchFlow, '#1d4ed8');

      // Forward gravity flow on Bypass vs Reverse Backflow loop when check valve leaks
      const bypassForwardFlow = (!pumpRunning && bypassCheckOpen && state.vBypassIso) ? coldFlowLpm : 0;
      setStreamState('stream-bypass', bypassForwardFlow, '#0284c7');
      setStreamState('stream-riser-mid', bypassForwardFlow, '#0284c7');

      setStreamState('stream-bypass-backflow', bypassBackflowLoop ? 28 : 0, '#ef4444');
      setStreamState('stream-riser-backflow', bypassBackflowLoop ? 28 : 0, '#ef4444');

      // Show static pressure lock column between T-34 and Y-34 when pump is pressurized & not looping back
      const lockBar = document.getElementById('riser-pressure-lock-bar');
      if (lockBar) {
        lockBar.classList.toggle('hidden', !((pumpRunning || pumpStandbyPressurized) && !bypassBackflowLoop));
      }

      const riserColor = pumpRunning ? '#1d4ed8' : '#0284c7';
      setStreamState('stream-to-wc', coldFlowLpm, riserColor);
      setStreamState('stream-vent-overflow', ventOverflowing ? 25 : 0, '#ef4444');

      setStreamState('stream-hot-in', (state.vMain && state.vHotIn) ? hotFlowLpm : 0, '#0284c7');
      setStreamState('stream-hot-out', hotFlowLpm, '#ea580c');

      const showerSpray = document.getElementById('wc-shower-spray');
      if (coldFlowLpm + hotFlowLpm > 0.5) {
        showerSpray.classList.remove('hidden');
        showerSpray.setAttribute('stroke-width', wcColdBar >= 1.6 ? '2.6' : '1.5');
      } else {
        showerSpray.classList.add('hidden');
      }
    }

    function setValveBadge(idPrefix, isOpen) {
      const poly = document.getElementById(idPrefix + '-poly');
      const badge = document.getElementById(idPrefix + '-badge');
      const text = document.getElementById(idPrefix + '-text');
      const circle = document.getElementById(idPrefix + '-circle');

      const color = isOpen ? '#10b981' : '#ef4444';
      if (poly) poly.setAttribute('fill', color);
      if (circle) circle.setAttribute('stroke', isOpen ? '#0f294a' : '#ef4444');
      if (badge) badge.setAttribute('fill', color);
      if (text) text.textContent = isOpen ? 'MỞ' : 'ĐÓNG';
    }

    function syncQuickBtn(btnId, label, isOpen) {
      const btn = document.getElementById(btnId);
      btn.textContent = `${label}: ${isOpen ? 'MỞ' : 'ĐÓNG'}`;
      btn.className = isOpen
        ? 'px-2.5 py-1 rounded text-xs font-semibold bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
        : 'px-2.5 py-1 rounded text-xs font-semibold bg-rose-600/30 text-rose-300 border border-rose-500/40';
    }

    function setStreamState(elementId, flowLpm, color) {
      const el = document.getElementById(elementId);
      if (!el) return;
      if (flowLpm <= 0.1) {
        el.classList.add('flow-stopped');
      } else {
        el.classList.remove('flow-stopped');
        el.setAttribute('stroke', color);
        // Faster animation for higher flow rate
        const duration = Math.max(0.22, 1.6 - Math.min(1.3, (flowLpm / 55) * 1.3));
        el.style.setProperty('--flow-duration', duration.toFixed(2) + 's');
      }
    }

    // =========================================================================
    // SMART ENGINEERING DIAGNOSTICS
    // =========================================================================
    function renderDiagnostics(m) {
      const cards = [];

      // 1. Check Bypass Check Valve Fault & Isolation Solution
      if (m.bypassBackflowLoop) {
        cards.push({
          type: 'danger',
          title: 'SỰ CỐ: Hở van 1 chiều Bypass làm máy bơm chạy quẩn liên tục!',
          desc: 'Nước từ đầu xả bơm (T-34) đang dâng lên Y-34 và chảy ngược qua Van 1 chiều bị kẹt về lại đầu hút bơm, làm tụt áp và khiến bơm không thể ngắt. HÃY NHẤP ĐÓNG "VAN BYPASS" (trên sơ đồ) để cắt dòng chạy quẩn ngay!'
        });
      } else if (state.bypassCheckFault && !state.vBypassIso) {
        cards.push({
          type: 'ok',
          title: 'ĐÃ XỬ LÝ: Đóng Van Khóa Bypass cô lập sự cố & tháo Rắc-co',
          desc: 'Nhờ có Van Khóa Bypass và 2 Rắc-co hai đầu Van 1 chiều, bạn đã khóa chặn hoàn toàn dòng chạy quẩn. Máy bơm Delfino 150W ở nhánh dưới vẫn cấp nước bình thường trong lúc bạn tháo Van 1 chiều ra vệ sinh/thay mới!'
        });
      } else if (!state.vBypassIso && !m.pumpRunning) {
        cards.push({
          type: 'warning',
          title: 'Đang khóa Van Bypass khi máy bơm tắt',
          desc: 'Khi mất điện hoặc tắt bơm, bạn nhớ mở lại "VAN BYPASS" để nước từ bồn tự chảy qua Y-34 xuống các phòng bên dưới.'
        });
      } else {
        cards.push({
          type: 'ok',
          title: 'Nhánh Bypass cải tiến (2 Rắc-co + 1 Van khóa + Y-34)',
          desc: 'Thiết kế bổ sung 2 Rắc-co và 1 Van khóa trên nhánh Bypass giúp bạn tháo rời hoặc cô lập Van 1 chiều trong 2 phút mà không cần cưa ống hay ngừng cấp nước.'
        });
      }

      // 2. Evaluate Delfino WZB-150A Suitability
      if (state.pumpWatts === 150 && m.activeFixtureCount >= 3) {
        cards.push({
          type: 'warning',
          title: `Delfino WZB-150A (Qmax 2.1m³/h) hơi đuối khi mở ${m.activeFixtureCount} vòi cùng lúc`,
          desc: 'Với công suất 150W (35 lít/phút), máy đáp ứng hoàn hảo cho 1–2 thiết bị đồng thời. Nếu gia đình thường xuyên mở 3–4 vòi cùng lúc, bạn nên chọn dòng 250W – 450W.'
        });
      } else {
        cards.push({
          type: 'ok',
          title: `${state.pumpModelName} (${state.pumpWatts}W) đáp ứng tốt nhu cầu`,
          desc: `Cột áp Hmax 25m, lưu lượng ${state.pumpMaxFlowM3h} m³/h và họng ra 25mm (chuẩn ren Ø34) khớp hoàn toàn với trục ống Ø34, cho áp lực tại vòi đạt ${m.wcColdBar} bar êm và an toàn.`
        });
      }

      // 3. Check Vent Pipe status
      if (m.ventOverflowing) {
        cards.push({
          type: 'danger',
          title: 'Trào nước lên mái qua Ống hơi!',
          desc: 'Ống hơi đang để hở tự do khi bơm tăng áp chạy. Áp lực bơm đẩy nước trào ngược lên đỉnh ống hơi. Hãy chuyển sang "Van 1 chiều hút khí".'
        });
      } else if (!m.pumpRunning && m.bypassCheckOpen && state.ventMode === 'closed') {
        cards.push({
          type: 'warning',
          title: 'Hiện tượng "E khí" (Chân không) làm giảm 62% tốc độ nước!',
          desc: 'Khi mất điện chảy qua Bypass, việc khóa kín ống hơi bằng van tay tạo áp suất âm ghì dòng nước lại. Nên lắp Van 1 chiều lá lật hướng xuống trên ống hơi để tự động hút khí bù áp.'
        });
      } else {
        cards.push({
          type: 'ok',
          title: 'Xử lý Ống hơi & Tự chảy khi mất điện chuẩn kỹ thuật',
          desc: 'Van 1 chiều hút khí trên ống hơi kết hợp ngã nối nghiêng Y-34 (45°) giúp nước tự chảy rất thoáng khi cúp điện và không bị trào mái khi bơm chạy.'
        });
      }

      // 4. Hot vs Cold Water Pressure Balance
      const diff = m.wcColdBar - m.hotOutBar;
      if (state.vHotIn && diff > 1.25 && !state.hotBooster) {
        cards.push({
          type: 'warning',
          title: `Chênh lệch áp suất Lạnh - Nóng (${m.wcColdBar} vs ${m.hotOutBar} bar)`,
          desc: 'Nhánh cấp vào bình NLMT tách trước bơm để bảo vệ bình bảo ôn. Nhớ lắp Van 1 chiều ở đầu ra nước nóng để chống nước lạnh đẩy ngược vào bình.'
        });
      } else {
        cards.push({
          type: 'ok',
          title: 'Bảo vệ an toàn Bình nước nóng NLMT',
          desc: 'Nhánh cấp nước vào bình NLMT tách trước bơm tăng áp giúp bình bảo ôn không chịu áp lực cao, không bị trào qua ống thông hơi.'
        });
      }

      const container = document.getElementById('diagnostics-container');
      container.innerHTML = cards.map(c => {
        const styles = {
          ok: 'bg-emerald-950/35 border-emerald-500/30 text-emerald-200',
          warning: 'bg-amber-950/40 border-amber-500/40 text-amber-200',
          danger: 'bg-rose-950/45 border-rose-500/50 text-rose-200',
          info: 'bg-sky-950/40 border-sky-500/40 text-sky-200'
        }[c.type];
        const badgeText = { ok: 'ĐẠT CHUẨN', warning: 'LƯU Ý', danger: 'SỰ CỐ', info: 'THÔNG TIN' }[c.type];
        return `
          <div class="p-3 rounded-xl border ${styles} flex flex-col gap-1">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-xs">${c.title}</span>
              <span class="text-[10px] font-mono-tech font-bold px-1.5 py-0.5 rounded bg-black/30 shrink-0">${badgeText}</span>
            </div>
            <p class="text-[11px] leading-relaxed opacity-90">${c.desc}</p>
          </div>
        `;
      }).join('');
    }

    // =========================================================================
    // DYNAMIC BOM & SPECIFICATION SELECTOR TABLE
    // =========================================================================
    function renderBomTable() {
      const dnMap = { 27: 'Ø27mm (Ren 3/4" - DN20)', 34: 'Ø34mm (Ren 1" - DN25)', 42: 'Ø42mm (Ren 1-1/4" - DN32)' };
      const pipeSpec = dnMap[state.pipeDiameterMm];

      const rows = [
        {
          item: '1. Máy bơm tăng áp (Nhánh dưới)',
          spec: `${state.pumpModelName} • Công suất: ${state.pumpWatts}W • Hmax: ${Math.round(state.pumpTargetBar * 12.5)}m • Qmax: ${state.pumpMaxFlowM3h} m³/h • Họng hút/xả: 25mm (Ren 34mm) • Nhiệt độ: ≤80°C`
        },
        {
          item: '2. Cụm bảo trì Nhánh Bypass (Đặt trên)',
          spec: `01 × Van 1 chiều lá lật ${pipeSpec} (loại có nắp vặn vệ sinh) + 02 × Rắc-co 34 (lắp 2 đầu van 1 chiều) + 01 × Van khóa Bypass 34 (cô lập khi van 1 chiều bị hở)`
        },
        {
          item: '3. Cụm bảo trì Nhánh Bơm (Đặt dưới)',
          spec: `02 × Van khóa 34 (Hút & Xả) + 02 × Rắc-co 34 lắp sát hai đầu máy bơm giúp tháo rời bơm không cần cắt ống`
        },
        {
          item: '4. Phụ kiện đấu trục (Y-34 & T-34)',
          spec: `01 × Chữ Y-34 (Lơi 45° đón nhánh Bypass vào trục đứng) + 02 × Chữ T-34 (01 chia nhánh sau Y-lọc + 01 đấu ngang đầu xả bơm vào trục đứng)`
        },
        {
          item: '5. Lọc cặn, Ống hơi & Nhánh NLMT',
          spec: `01 × Y-lọc 34 + 01 × Van tổng 34 + 01 × Van 1 chiều lá lật 27/34 (lắp ngược hút khí trên đỉnh ống hơi) + 01 × Van khóa cấp NLMT + 01 × Van 1 chiều nước nóng`
        }
      ];

      if (state.hotBooster) {
        rows.push({
          item: '6. Bơm phụ Nước Nóng',
          spec: `01 × Bơm tăng áp điện tử đầu Inox 304 chịu nhiệt 100°C (125W - 150W) lắp tại đầu ra bình NLMT`
        });
      }

      const tbody = document.getElementById('bom-table-body');
      tbody.innerHTML = rows.map(r => `
        <tr>
          <td class="py-2 pr-2 font-bold text-slate-300 whitespace-nowrap align-top">${r.item}</td>
          <td class="py-2 px-2 text-slate-300 leading-snug">${r.spec}</td>
        </tr>
      `).join('');
    }

    function copyBomToClipboard() {
      const rows = Array.from(document.querySelectorAll('#bom-table-body tr')).map(tr => {
        const tds = tr.querySelectorAll('td');
        return `${tds[0].innerText}: ${tds[1].innerText}`;
      }).join('\n');

      const textToCopy = `BẢNG THÔNG SỐ THIẾT BỊ HỆ THỐNG BƠM TĂNG ÁP & BYPASS:\n${rows}`;
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);

      const btnTxt = document.getElementById('copy-btn-text');
      btnTxt.textContent = 'Đã chép!';
      setTimeout(() => { btnTxt.textContent = 'Sao chép'; }, 2000);
    }

    // Initialize simulation on load
    window.onload = function () {
      runSimulation();
    };
