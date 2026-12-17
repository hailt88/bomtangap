    let coldVentTransient = null;
    let coldVentAnimationFrame = null;
    let coldVentAnimationStartedAt = 0;
    let coldVentLastFrameAt = 0;
    let coldVentSavedState = null;

    // =========================================================================
    // SIMULATION STATE (DEFAULT: AWASHI ASm-150)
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

      applyScenarioState(state, scen);
      document.getElementById('select-vent-mode').value = state.coldVentMode;
      document.getElementById('select-solar-check').value = state.solarInletCheckMode;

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
      const idx = order.indexOf(state.coldVentMode);
      state.coldVentMode = order[(idx + 1) % order.length];
      document.getElementById('select-vent-mode').value = state.coldVentMode;
      runSimulation();
    }

    function onSelectVentChange() {
      state.coldVentMode = document.getElementById('select-vent-mode').value;
      runSimulation();
    }

    function updateHydraulicControls() {
      const read = (id, min, max, fallback) => {
        const input = document.getElementById(id);
        const raw = Number(input.value);
        const value = input.value.trim() !== '' && Number.isFinite(raw) ? Math.max(min, Math.min(max, raw)) : fallback;
        input.value = value;
        return value;
      };
      state.ventAboveTankM = read('input-vent-height', 0.1, 5, 0.5);
      state.ventCrackingBar = read('input-vent-cracking', 0, 0.2, 0.005);
      state.solarTankHeadM = read('input-solar-head', 0, 15, 3.2);
      state.solarInletCheckMode = document.getElementById('select-solar-check').value;
      runSimulation();
    }

    function renderColdVentColumn(metrics) {
      const height = Math.max(0.01, metrics.ventHeightM || (state.tankHeightM + state.ventAboveTankM));
      const water = Math.max(0, Math.min(height, metrics.ventWaterM || 0));
      const y = 310 - (water / height) * 274;
      const waterColumn = document.getElementById('cold-vent-water-column');
      const gasZone = document.getElementById('cold-vent-gas-zone');
      const level = document.getElementById('cold-vent-water-level');
      if (waterColumn) { waterColumn.setAttribute('y', y.toFixed(2)); waterColumn.setAttribute('height', Math.max(0, 310 - y).toFixed(2)); }
      if (gasZone) { gasZone.setAttribute('y', '36'); gasZone.setAttribute('height', Math.max(0, y - 36).toFixed(2)); }
      if (level) { level.setAttribute('y1', y.toFixed(2)); level.setAttribute('y2', y.toFixed(2)); }
    }

    function renderVentDynamicReadout(metrics, phaseText) {
      const el = document.getElementById('vent-dynamic-readout');
      if (!el) return;
      if (!coldVentTransient) {
        el.textContent = 'Mô phỏng động chưa chạy. Nhấn “Chạy chu kỳ” để xem mức nước và túi khí khi chuyển BẬT → BYPASS → BẬT.';
        return;
      }
      const phase = phaseText || (coldVentTransient.pumpPower ? 'BƠM BẬT' : 'BYPASS TỰ CHẢY');
      el.textContent = `${phase} · t=${coldVentTransient.elapsedS.toFixed(1)} s · mức nước ${coldVentTransient.waterM.toFixed(2)} m · áp túi khí ${coldVentTransient.gasBar.toFixed(3)} bar · áp vòi ${coldVentTransient.wcColdBar.toFixed(2)} bar · Q lạnh ${coldVentTransient.coldFlowLpm.toFixed(1)} L/phút · hút khí ${coldVentTransient.airAdmissionLpm.toFixed(1)} L/phút · tràn ${coldVentTransient.ventOverflowLpm.toFixed(1)} L/phút.`;
    }

    function resetVentDynamics() {
      if (coldVentAnimationFrame) cancelAnimationFrame(coldVentAnimationFrame);
      coldVentAnimationFrame = null;
      if (coldVentSavedState) Object.assign(state, coldVentSavedState);
      coldVentSavedState = null;
      coldVentTransient = null;
      runSimulation();
    }

    function startVentCycle() {
      if (coldVentAnimationFrame) return;
      coldVentSavedState = { pumpPower: state.pumpPower, vBypassIso: state.vBypassIso, scenario: state.scenario };
      coldVentTransient = createColdVentTransient(state);
      coldVentTransient.active = true;
      coldVentAnimationStartedAt = 0;
      coldVentLastFrameAt = 0;
      coldVentAnimationFrame = requestAnimationFrame(animateVentCycle);
    }

    function animateVentCycle(now) {
      if (!coldVentTransient) return;
      if (!coldVentAnimationStartedAt) coldVentAnimationStartedAt = now;
      const dt = coldVentLastFrameAt ? Math.min(0.1, Math.max(0.01, (now - coldVentLastFrameAt) / 1000)) : 0.016;
      coldVentLastFrameAt = now;
      coldVentTransient.elapsedS = (now - coldVentAnimationStartedAt) / 1000;
      const t = coldVentTransient.elapsedS;
      if (t >= 12) {
        coldVentTransient.active = false;
        coldVentAnimationFrame = null;
        const saved = coldVentSavedState;
        coldVentSavedState = null;
        coldVentTransient = null;
        if (saved) Object.assign(state, saved);
        runSimulation();
        return;
      }
      const phaseText = t < 4 ? 'BƠM BẬT' : t < 8 ? 'BYPASS TỰ CHẢY' : 'BƠM BẬT LẠI';
      state.pumpPower = t < 4 || t >= 8;
      state.vBypassIso = true;
      const simState = { ...state, bypassCheckFault: false };
      const base = calculateMetrics(simState);
      stepColdVentTransient(simState, coldVentTransient, base, dt);
      const metrics = { ...base,
        pAfterPumpNode: coldVentTransient.pNodeBar,
        wcColdBar: coldVentTransient.wcColdBar,
        coldFlowLpm: coldVentTransient.coldFlowLpm,
        ventWaterM: coldVentTransient.waterM,
        ventGasBar: coldVentTransient.gasBar,
        ventOverflowLpm: coldVentTransient.ventOverflowLpm,
        ventOverflowing: coldVentTransient.ventOverflowing,
        ventAirIntake: coldVentTransient.airAdmissionLpm > 1e-6,
        ventAirAdmissionLitres: coldVentTransient.airAdmissionLitres,
        ventCheckOpen: simState.coldVentMode === 'open' || coldVentTransient.ventStatus === 'admitting_air',
        ventStatus: coldVentTransient.ventStatus
      };
      updateVisuals(metrics);
      renderDiagnostics(metrics);
      renderBomTable();
      renderVentDynamicReadout(metrics, phaseText);
      coldVentAnimationFrame = requestAnimationFrame(animateVentCycle);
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
      setCustomPump(state, parseFloat(document.getElementById('slider-pump-bar').value), parseFloat(document.getElementById('slider-pump-qmax').value));
      state.tankHeightM = parseFloat(document.getElementById('slider-tank-height').value);
      state.pipeDiameterMm = parseInt(document.getElementById('select-pipe-size').value, 10);
      state.bypassValveType = document.getElementById('select-bypass-valve').value;

      runSimulation();
    }

    // =========================================================================
    // CORE HYDRAULIC SIMULATION ENGINE
    // =========================================================================
    function runSimulation() {
      document.querySelectorAll('.pump-preset-btn').forEach(button => {
        const selected = state.pumpModelName !== 'Bơm tùy chỉnh' && button.id === 'preset-' + state.pumpWatts;
        button.className = 'pump-preset-btn py-2 px-2 rounded-lg text-xs font-bold border text-left ' +
          (selected ? 'border-blue-500 bg-blue-600 text-white' : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700');
      });
      // 1. Update slider & nameplate text readouts
      document.getElementById('pump-power-label').textContent = state.pumpWatts + 'W (preset)';
      document.getElementById('lbl-pump-bar').textContent = `${state.pumpTargetBar.toFixed(1)} bar (mô phỏng)`;
      const maxLpm = Math.round((state.pumpMaxFlowM3h * 1000) / 60);
      document.getElementById('lbl-pump-qmax').textContent = `${state.pumpMaxFlowM3h.toFixed(1)} m³/h (${maxLpm} L/p)`;

      document.getElementById('plate-model').textContent = `${state.pumpModelName} (${state.pumpWatts}W)`;
      document.getElementById('plate-hq').textContent = `Mô phỏng: ${state.pumpTargetBar} bar | ${state.pumpMaxFlowM3h.toFixed(1)}m³/h`;

      const metrics = calculateMetrics(state);
      document.getElementById('lbl-tank-height').textContent = `${state.tankHeightM.toFixed(1)} m (${metrics.staticBar.toFixed(2)} bar)`;
      updateVisuals(metrics);
      renderDiagnostics(metrics);
      renderBomTable();
      const comparison = [];
      for (const pumpPower of [true, false]) for (const coldVentMode of ['check_air', 'closed', 'open']) {
        const trial = { ...state, pumpPower, coldVentMode, vPumpIn: true, vPumpOut: true, vBypassIso: true, bypassCheckFault: false };
        const result = calculateMetrics(trial);
        const name = (pumpPower ? 'Bơm' : 'Bypass') + ' · ' + ({ check_air: 'van hút khí', closed: 'khóa kín', open: 'hở' }[coldVentMode]);
        comparison.push(`<tr><td class="py-1">${name}</td><td>${result.wcColdBar.toFixed(2)}</td><td>${result.coldFlowLpm.toFixed(1)}</td><td>${result.ventOverflowLpm.toFixed(1)}</td></tr>`);
      }
      document.getElementById('vent-comparison-body').innerHTML = comparison.join('');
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
        : !state.vHotOut ? 'Đang khóa Van Nóng Ra'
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
      setValveBadge('vHotOut', state.vHotOut);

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
        bypassSub.textContent = 'ĐÃ CÔ LẬP BYPASS';
        bypassSub.setAttribute('fill', '#0369a1');
      } else if (bypassBackflowLoop) {
        // Stuck open while pump runs -> short-cycling loop!
        flapLine.setAttribute('x2', '-6');
        flapLine.setAttribute('y2', '-3');
        flapLine.setAttribute('stroke', '#dc2626');
        checkBox.removeAttribute('stroke-dasharray');
        bypassSub.textContent = 'SỰ CỐ: VAN 1 CHIỀU KẸT HỞ';
        bypassSub.setAttribute('fill', '#dc2626');
      } else if (bypassCheckOpen && coldFlowLpm > 0) {
        flapLine.setAttribute('x2', '-8');
        flapLine.setAttribute('y2', '-2');
        flapLine.setAttribute('stroke', '#10b981');
        checkBox.removeAttribute('stroke-dasharray');
        bypassSub.textContent = `${vTypeLabel}: MỞ TỰ CHẢY`;
        bypassSub.setAttribute('fill', '#059669');
      } else if (bypassCheckOpen && coldFlowLpm === 0) {
        flapLine.setAttribute('x2', '6');
        flapLine.setAttribute('y2', '8');
        flapLine.setAttribute('stroke', '#0284c7');
        checkBox.removeAttribute('stroke-dasharray');
        bypassSub.textContent = `${vTypeLabel}: SẴN SÀNG MỞ`;
        bypassSub.setAttribute('fill', '#0284c7');
      } else {
        flapLine.setAttribute('x2', '13');
        flapLine.setAttribute('y2', '11');
        flapLine.setAttribute('stroke', '#dc2626');
        checkBox.removeAttribute('stroke-dasharray');
        bypassSub.textContent = `${vTypeLabel}: ĐÓNG / CHẶN NGƯỢC`;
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

      // Cold vent control is independent of the permanently open NLMT vent.
      const ventBadge = document.getElementById('cold-vent-mode-badge');
      const ventText = document.getElementById('cold-vent-mode-text');
      const ventLabels = { check_air: 'HÚT KHÍ · CHẶN NƯỚC RA', closed: 'THỬ: MIỆNG LẠNH ĐÓNG', open: 'THỬ: MIỆNG LẠNH HỞ' };
      ventText.textContent = ventLabels[state.coldVentMode];
      ventBadge.setAttribute('fill', state.coldVentMode === 'check_air' ? '#0284c7' : '#d97706');
      document.getElementById('cold-vent-air-intake').classList.toggle('hidden', !metrics.ventAirIntake);
      document.getElementById('cold-vent-overflow').classList.toggle('hidden', !metrics.ventOverflowing);
      renderColdVentColumn(metrics);
      const statuses = { sealed: 'Miệng khóa kín', open_dry: 'Miệng hở, chưa tràn', overflow: 'Miệng hở đang tràn', admitting_air: 'Van hút khí khi cân bằng', check_closed: 'Van đóng theo chênh áp' };
      document.getElementById('vent-height-value').textContent = state.ventAboveTankM.toFixed(1);
      document.getElementById('vent-readout').textContent = statuses[metrics.ventStatus] + '. Cao độ miệng: ' + metrics.ventHeightM.toFixed(2) + ' m; cột nước: ' + metrics.ventWaterM.toFixed(2) + ' m; áp túi khí: ' + metrics.ventGasBar.toFixed(3) + ' bar; khí nạp thêm khi cân bằng: ' + metrics.ventAirAdmissionLitres.toFixed(3) + ' L; tràn: ' + metrics.ventOverflowLpm.toFixed(1) + ' L/phút.';
      if (!coldVentTransient) renderVentDynamicReadout(metrics);
      const solarStatuses = {
        isolated: 'Van khóa cấp NLMT đang đóng',
        main_isolated: 'Van tổng đang đóng, nhánh cấp NLMT đã cách ly khỏi bồn chính',
        forward: 'Nước vào bình',
        reverse: 'DÒNG NGƯỢC về bồn chính (chế độ thử lỗi)',
        blocked_reverse: 'Van một chiều đã đóng để chặn dòng ngược',
        closed: 'Van không mở / không đủ chênh áp'
      };
      document.getElementById('solar-inlet-check-title').textContent = solarStatuses[metrics.solarInletStatus];
      document.getElementById('solar-inlet-readout').textContent = solarStatuses[metrics.solarInletStatus] + '. Áp trước van: ' + metrics.solarFeedBar.toFixed(3) + ' bar; phía bình: ' + metrics.solarTankBar.toFixed(3) + ' bar; Q có dấu (+ vào / − ngược): ' + metrics.solarInletFlowLpm.toFixed(1) + ' L/phút (lưu lượng tức thời lý tưởng).';
      document.getElementById('solar-inlet-check-box').setAttribute('stroke', metrics.solarInletReverse ? '#dc2626' : '#0369a1');
      document.getElementById('solar-inlet-check-arrow').setAttribute('transform', state.solarInletCheckMode === 'reversed' ? 'rotate(180)' : 'rotate(0)');
      setCheckFlap('solar-inlet-flap-line', metrics.solarInletCheckOpen,
        metrics.solarInletReverse || state.solarInletCheckMode === 'reversed' ? 35 : -35);
      setCheckFlap('cold-vent-flap-line', metrics.ventCheckOpen, 35);
      setCheckFlap('hot-check-flap-line', metrics.hotOutCheckOpen, 35);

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
      syncQuickBtn('quick-vHotOut', 'Van Khóa Nóng Ra', state.vHotOut);

      // Update Animated Water Streams speed & visibility
      setStreamState('stream-supply', state.vSupply ? 18 : 0, '#0284c7');
      const totalTankOutFlow = coldFlowLpm + metrics.solarInletFlowLpm + metrics.ventOverflowLpm;
      setStreamState('stream-tank-out', state.vMain ? Math.abs(totalTankOutFlow) : 0, totalTankOutFlow < 0 ? '#dc2626' : '#0284c7');
      document.getElementById('stream-tank-out').style.animationDirection = totalTankOutFlow < 0 ? 'reverse' : 'normal';

      const pumpBranchFlow = (pumpRunning && state.vPumpIn && state.vPumpOut)
        ? (coldFlowLpm + metrics.ventOverflowLpm + (bypassBackflowLoop ? 28 : 0))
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

      setStreamState('stream-hot-in', Math.abs(metrics.solarInletFlowLpm), metrics.solarInletReverse ? '#dc2626' : '#0284c7');
      document.getElementById('stream-hot-in').style.animationDirection = metrics.solarInletReverse ? 'reverse' : 'normal';
      setStreamState('stream-hot-out', state.vHotOut ? hotFlowLpm : 0, '#ea580c');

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

    function setCheckFlap(id, isOpen, angle) {
      const flap = document.getElementById(id);
      if (!flap) return;
      const hingeX = Number(flap.getAttribute('x1'));
      const hingeY = Number(flap.getAttribute('y1'));
      flap.setAttribute('transform', `rotate(${isOpen ? angle : 0} ${hingeX} ${hingeY})`);
      flap.setAttribute('stroke', isOpen ? '#059669' : '#dc2626');
      flap.setAttribute('data-state', isOpen ? 'open' : 'closed');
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
      } else if (state.bypassCheckFault && !state.vBypassIso && m.pumpRunning) {
        cards.push({
          type: 'ok',
          title: 'ĐÃ XỬ LÝ: Đóng Van Khóa Bypass cô lập sự cố & tháo Rắc-co',
          desc: 'Trong mô hình, van khóa bypass chặn dòng chạy quẩn; nhánh bơm vẫn cấp nước. Việc tháo lắp thực tế cần xác định đủ các điểm cô lập và xả áp.'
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
          desc: 'Mô phỏng nhánh bypass Ø34 với van một chiều, hai rắc-co và van khóa.'
        });
      }

      cards.push({ type: 'info', title: state.pumpModelName + ' — kết quả minh họa',
        desc: 'Đầu vào: ' + state.pumpTargetBar + ' bar, ' + state.pumpMaxFlowM3h + ' m³/h. Áp lạnh mô phỏng tại vòi: ' + m.wcColdBar + ' bar. Chưa đối chiếu đường đặc tính bơm thực tế.' });
      cards.push({ type: m.ventOverflowing ? 'danger' : state.coldVentMode === 'check_air' ? 'info' : 'warning',
        title: 'Thông khí nhánh lạnh Ø34 → Ø27',
        desc: 'Mô hình cân bằng cột nước/túi khí. Áp vòi không bắt buộc đổi giữa van tốt và khóa kín; miệng hở chỉ tràn khi đủ cột áp. Lưu lượng tràn: ' + m.ventOverflowLpm.toFixed(1) + ' L/phút.' });
      cards.push({ type: 'info', title: 'Ống hơi NLMT: giữ hở riêng',
        desc: 'Nhánh NLMT lấy nước trước bơm; đường hơi bình nóng được giữ độc lập với thông khí nhánh lạnh.' });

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
          title: 'Cấu hình cấp bình NLMT trước bơm',
          desc: 'Van đầu vào chặn dòng bình → nguồn; van đầu ra chặn ngược qua đường nóng. Mô phỏng không thay thế việc đối chiếu giới hạn áp của bình.'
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
        const badgeText = { ok: 'MÔ PHỎNG', warning: 'LƯU Ý', danger: 'SỰ CỐ', info: 'THÔNG TIN' }[c.type];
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
      const rows = getBomRows(state);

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
