(function () {
  "use strict";

  const E = window.NGADemoEngine;
  const I18N = window.NGA_I18N;
  const sea = new E.BrowserEntropicSeaV12(256);
  const rlnAml = new E.BrowserSeaRLNAndAML();
  let currentParcel = null;
  let activeRole = "camp";
  let lastWasmRun = null; // Stores last forensic result for non-destructive language re-render
  let wasmState = { status: "loading", detail: "" };

  // Pure RAM-only language state (Zero localStorage / sessionStorage / cookies!)
  function detectInitialLang() {
    try {
      const param = new URLSearchParams(window.location.search).get("lang");
      if (param === "en" || param === "ko") return param;
    } catch (_) {
      // Ignore on restricted file:// environments
    }
    return "ko";
  }

  let currentLang = detectInitialLang();
  function L() {
    return I18N[currentLang] || I18N.ko;
  }

  // Tab switching
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });

  // Live Zero-Storage Browser Audit Badge
  function updateZeroStorageBadge() {
    const lsBytes = Object.keys(localStorage || {}).length;
    const ssBytes = Object.keys(sessionStorage || {}).length;
    const ckBytes = (document.cookie || "").length;
    const total = lsBytes + ssBytes + ckBytes;
    const el = document.getElementById("browserStorageBadge");
    el.textContent = L().fn.storageBadge(total);
  }

  function updateWasmBadge() {
    const el = document.getElementById("wasmStatusBadge");
    if (wasmState.status === "ready") {
      el.textContent = L().fn.wasmReady(wasmState.detail);
    } else if (wasmState.status === "error") {
      el.textContent = L().fn.wasmError(wasmState.detail);
    } else {
      el.textContent = L().fn.wasmLoading();
    }
  }

  // ==========================================================================
  // TAB 1: Entropic Sea v1.2 & AP/CP Dual-Consistency Quorum
  // ==========================================================================
  function renderSeaTab(logMsg) {
    const stats = E.computeEntropyStats(sea.buf);
    document.getElementById("seaEntropyVal").textContent = `${stats.entropy.toFixed(5)} bits/B`;
    document.getElementById("seaChiVal").textContent = stats.chi2.toFixed(1);
    const liveCount = sea.nodeAlive.filter(Boolean).length;
    const apEl = document.getElementById("seaApState");
    const cpEl = document.getElementById("seaCpState");
    const fn = L().fn;

    if (sea.sunsetPunctured) {
      apEl.textContent = fn.apSunset();
      apEl.className = "m-val amber";
      cpEl.textContent = fn.cpSunset();
      cpEl.className = "m-val amber";
    } else {
      apEl.textContent = liveCount >= 2 ? fn.apLive(liveCount) : fn.apDown(liveCount);
      apEl.className = liveCount >= 2 ? "m-val good" : "m-val bad";
      cpEl.textContent = liveCount >= 3 ? fn.cpLive(liveCount) : fn.cpFailClosed(liveCount);
      cpEl.className = liveCount >= 3 ? "m-val good" : "m-val amber";
    }

    // Render 256-slot hex viewport
    const grid = document.getElementById("seaHexGrid");
    let html = "";
    for (let i = 0; i < 256; i++) {
      const b0 = sea.buf[i * 16].toString(16).padStart(2, "0");
      const b1 = sea.buf[i * 16 + 1].toString(16).padStart(2, "0");
      const cls = sea.lastTouchedViewport.has(i) ? "hex-cell touched" : "hex-cell";
      html += `<div class="${cls}" title="Slot #${i} (16B)">${b0}${b1}</div>`;
    }
    grid.innerHTML = html;

    // Node toggles
    document.querySelectorAll(".node-toggle").forEach((el) => {
      const nid = Number(el.dataset.node);
      const alive = sea.nodeAlive[nid];
      el.classList.toggle("offline", !alive);
      el.querySelector(".node-status-dot").textContent = alive ? fn.nodeOnline() : fn.nodeOffline();
    });

    if (logMsg) {
      const log = document.getElementById("seaConsole");
      log.textContent = `[${new Date().toLocaleTimeString()}] ${logMsg}\n` + log.textContent;
    }
  }

  document.querySelectorAll(".node-toggle").forEach((el) => {
    el.addEventListener("click", () => {
      const nid = Number(el.dataset.node);
      sea.nodeAlive[nid] = !sea.nodeAlive[nid];
      const live = sea.nodeAlive.filter(Boolean).length;
      renderSeaTab(L().fn.seaNodeToggle(nid, live));
    });
  });

  document.getElementById("btnSeaWrite").addEventListener("click", () => {
    try {
      const ord = document.getElementById("seaOrderInput").value.trim() || "ORD#2026|MACBOOK|2200000";
      const wit = document.getElementById("seaWitnessInput").value.trim() || "amber01-arctic04-secret";
      const rec = sea.blindWriteOrderAndChild(ord, wit);
      renderSeaTab(L().fn.seaWriteOk(rec.orderText));
    } catch (err) {
      renderSeaTab(err.code === "SUNSET_PUNCTURED" ? L().fn.seaWriteSunsetErr() : `[Error] ${err.message}`);
    }
  });

  document.getElementById("btnSeaReadAP").addEventListener("click", () => {
    if (sea.records.length === 0) {
      renderSeaTab(L().fn.seaReadEmpty());
      return;
    }
    const latest = sea.records[0];
    const res = sea.blindReadAP(latest.wOrder);
    if (res.ok) {
      renderSeaTab(L().fn.seaReadOk(res.validShards, res.text));
    } else {
      renderSeaTab(L().fn.seaReadFail(res.reason, res.validShards));
    }
  });

  document.getElementById("btnSeaTheft1").addEventListener("click", () => {
    if (sea.records.length === 0) sea.blindWriteOrderAndChild("ORD#VIP|GOLD_BAR|9900000", "witness-secret");
    const res = sea.blindReadAP(sea.records[0].wOrder, [0]);
    renderSeaTab(L().fn.seaTheft1(res.validShards));
  });

  document.getElementById("btnSeaBurnCP").addEventListener("click", () => {
    const coinId = document.getElementById("seaCoinInput").value.trim() || "BLIND_COIN_#7701";
    const res = sea.tryAtomicBurnCP(coinId);
    renderSeaTab(L().fn.seaBurnMsg(res));
  });

  document.getElementById("btnSeaSunset").addEventListener("click", () => {
    sea.puncture61stMonth();
    renderSeaTab(L().fn.seaSunset());
  });

  // ==========================================================================
  // TAB 2: Registryless Sea-RLN & Unlinkable Platypus-Sea AML
  // ==========================================================================
  function logRln(msg) {
    const box = document.getElementById("rlnConsole");
    box.textContent = `[${new Date().toLocaleTimeString()}] ${msg}\n` + box.textContent;
  }

  function refreshRlnStats() {
    const fn = L().fn;
    document.getElementById("rlnCountVal").textContent = fn.rlnCount(rlnAml.sentCount);
    document.getElementById("rlnCountVal").className = rlnAml.slashed ? "m-val bad" : "m-val cyan";
    document.getElementById("rlnBondVal").textContent = rlnAml.slashed ? fn.rlnBondSlashed() : fn.rlnBondOk();
    document.getElementById("rlnBondVal").className = rlnAml.slashed ? "m-val bad" : "m-val good";
    document.getElementById("rlnInterleaveVal").textContent = fn.rlnInterleaveVal(rlnAml.interleavedCount);
  }

  document.getElementById("btnRlnSend").addEventListener("click", () => {
    const res = rlnAml.sendRequest();
    refreshRlnStats();
    if (res.allowed) {
      logRln(L().fn.rlnAllowed(res));
    } else {
      logRln(L().fn.rlnSlashed(res));
    }
  });

  document.getElementById("btnRlnInterleave").addEventListener("click", () => {
    const tot = rlnAml.injectInterleavedTraffic(1500);
    refreshRlnStats();
    logRln(L().fn.rlnInterleaveLog(tot));
  });

  document.getElementById("btnRlnReset").addEventListener("click", () => {
    rlnAml.mintNewPass();
    refreshRlnStats();
    logRln(L().fn.rlnResetLog());
  });

  document.getElementById("btnAmlIssue").addEventListener("click", () => {
    const pid = document.getElementById("amlPassportInput").value.trim() || "KR-PASS-M99887766";
    const res = rlnAml.issueMonthlyAML(pid);
    logRln(L().fn.amlIssueMsg(res));
  });

  document.getElementById("btnAmlSpend").addEventListener("click", () => {
    const res = rlnAml.spendAML(950000);
    logRln(L().fn.amlSpendMsg(res));
  });

  document.getElementById("btnAmlFiuAttack").addEventListener("click", () => {
    const res = rlnAml.runFIUPassportEnumerationAttack();
    logRln(L().fn.amlFiuAttack(res));
  });

  // ==========================================================================
  // TAB 3: 512-Byte Sphinx-SURB Physical Onion Logistics
  // ==========================================================================
  function rebuildParcel() {
    const sku = document.getElementById("logSku").value.trim() || "SKU-LAPTOP-PRO16";
    const sec = document.getElementById("logSector").value.trim() || "SEOUL-GANGNAM-SEC03";
    const addr = document.getElementById("logAddr").value.trim() || L().defaultAddr;
    currentParcel = E.buildSphinxSurb512(sku, sec, addr, "SELLER-RETURN-DOCK-B2");
    E.drawQrMatrix(document.getElementById("qrCanvas"), currentParcel.raw512);
    renderRoleInspection();
  }

  function renderRoleInspection() {
    if (!currentParcel) return;
    const rv = L().roleViews[activeRole];
    const fn = L().fn;
    const seenList = rv.seen.map((s) => fn.logSeenPrefix(s)).join("\n");
    const hidList = rv.hidden.map((s) => fn.logHiddenPrefix(s)).join("\n");
    let extra = "";
    if (activeRole === "merchant") extra = fn.logExtraMerchant(currentParcel);
    if (activeRole === "camp") extra = fn.logExtraCamp(currentParcel);
    if (activeRole === "driver") extra = fn.logExtraDriver(currentParcel);
    if (activeRole === "hacker") extra = fn.logExtraHacker(currentParcel);
    if (activeRole === "return_driver") extra = fn.logExtraReturn(currentParcel);

    document.getElementById("logisticsConsole").textContent =
      `[${rv.title}]\n` +
      `${fn.logSpecLine()}\n` +
      `${seenList}\n${hidList}${extra}`;
  }

  document.getElementById("btnBuildQr").addEventListener("click", rebuildParcel);
  document.querySelectorAll(".role-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".role-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeRole = btn.dataset.role;
      renderRoleInspection();
    });
  });

  // ==========================================================================
  // TAB 4: Live WebAssembly (`nga_wip_cell.wasm`) 64KB Memory Forensics
  // ==========================================================================
  function renderHex256(containerId, bytes256, mode) {
    const el = document.getElementById(containerId);
    let html = "";
    for (let i = 0; i < 64; i++) {
      const slice = bytes256.subarray(i * 4, i * 4 + 4);
      const hx = E.toHex(slice);
      const allZero = slice[0] === 0 && slice[1] === 0 && slice[2] === 0 && slice[3] === 0;
      let cls = "hex-cell";
      if (mode === "js" && !allZero && i >= 8) cls += " leaked";
      if (mode === "wasm") cls += allZero ? " zeroed" : " touched";
      html += `<div class="${cls}">${hx}</div>`;
    }
    el.innerHTML = html;
  }

  function renderWasmResult(res, tamperBit, holdTx) {
    const fn = L().fn;
    document.getElementById("jsLeakMetric").textContent = fn.wasmJsLeakMetric(res.jsLeakHits);
    document.getElementById("wasmLeakMetric").textContent = fn.wasmArenaLeakMetric(res.wasmLeakHits, res.wasmNonZeroTotal);
    document.getElementById("wasmLeakMetric").className = res.wasmLeakHits === 0 ? "m-val good" : "m-val bad";
    document.getElementById("wasmTimeMetric").textContent = `${res.wasmExecUs} μs`;

    renderHex256("jsHexGrid", res.jsHeapArenaView, "js");
    renderHex256("wasmHexGrid", res.wasmFirst256, "wasm");

    const log = document.getElementById("wasmConsole");
    log.textContent = tamperBit ? fn.wasmTamperLog(res) : fn.wasmRunLog(res, holdTx);
  }

  function executeWasmForensics(tamperBit, holdTx) {
    const supply = Number(document.getElementById("wasmSupply").value) || 250000;
    const ssn = document.getElementById("wasmSsn").value.trim() || "950321-1938472";
    const addr = document.getElementById("wasmAddr").value.trim() || "SEOUL_GANGNAM_521_18F";

    const res = E.runForensicComparison(supply, ssn, addr, tamperBit, holdTx);
    lastWasmRun = { res, tamperBit, holdTx };
    updateZeroStorageBadge();
    renderWasmResult(res, tamperBit, holdTx);
  }

  document.getElementById("btnRunWasm").addEventListener("click", () => executeWasmForensics(false, false));
  document.getElementById("btnTamperWasm").addEventListener("click", () => executeWasmForensics(true, false));
  document.getElementById("btnHoldTxWasm").addEventListener("click", () => executeWasmForensics(false, true));

  // ==========================================================================
  // Non-Destructive In-Memory Language Switching (KO <-> EN)
  // ==========================================================================
  function applyLanguage(lang, isUserSwitch) {
    const prevLang = currentLang;
    currentLang = lang === "en" ? "en" : "ko";
    const dict = L();

    document.documentElement.lang = currentLang;
    document.title = dict.pageTitle;

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.dataset.lang === currentLang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict.text[key] !== undefined) el.textContent = dict.text[key];
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (dict.html[key] !== undefined) el.innerHTML = dict.html[key];
    });

    // Swap default delivery address only if user has not customized it
    if (isUserSwitch) {
      const addrInput = document.getElementById("logAddr");
      if (addrInput && addrInput.value.trim() === I18N[prevLang].defaultAddr) {
        addrInput.value = dict.defaultAddr;
        if (currentParcel) currentParcel.doorAddress = dict.defaultAddr;
      }
    }

    // Re-render all live views without mutating cryptographic or Wasm state
    updateZeroStorageBadge();
    updateWasmBadge();
    renderSeaTab();
    refreshRlnStats();
    renderRoleInspection();
    if (lastWasmRun) {
      renderWasmResult(lastWasmRun.res, lastWasmRun.tamperBit, lastWasmRun.holdTx);
    }
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.lang !== currentLang) {
        applyLanguage(btn.dataset.lang, true);
      }
    });
  });

  // Boot
  (async function boot() {
    applyLanguage(currentLang, false);
    sea.blindWriteOrderAndChild("ORD#0001|NGA_STARTER|165000", "init-witness-v12");
    renderSeaTab(L().fn.seaInit());
    refreshRlnStats();
    logRln(L().fn.rlnInit());
    rebuildParcel();

    try {
      const info = await E.initNgaWasm();
      wasmState = { status: "ready", detail: info.source };
      updateWasmBadge();
      executeWasmForensics(false, false);
    } catch (err) {
      wasmState = { status: "error", detail: err.message };
      updateWasmBadge();
    }
  })();
})();
