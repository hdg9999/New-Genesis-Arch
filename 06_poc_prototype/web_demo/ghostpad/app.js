/**
 * GhostPad (유령 메모장) — Clean Notepad Controller + Side Menu & ? Help Modal
 */
(function () {
  "use strict";

  const { GhostPadAppEngine } = window.GhostPadEngine;
  const I18N = window.GHOSTPAD_I18N;
  const enc = new TextEncoder();

  const engine = new GhostPadAppEngine();

  function detectInitialLang() {
    try {
      const p = new URLSearchParams(window.location.search).get("lang");
      if (p === "en" || p === "ko") return p;
    } catch (_) {
      // Ignore on file://
    }
    return "ko";
  }

  let currentLang = detectInitialLang();
  let isLocked = false;
  let isDirty = false;
  let activeWitness = "";
  let statusState = { kind: "ready", savedAt: null };
  let lastAttackResult = null;
  let scatterHighlightUntil = 0;
  let idleRemainingSec = 0;
  let randomIdx = 0;
  let testMemosSeeded = false;

  function L() {
    return I18N[currentLang] || I18N.ko;
  }

  // Main Notepad DOM
  const btnOpenMenu = document.getElementById("btnOpenMenu");
  const btnOpenHelp = document.getElementById("btnOpenHelp");
  const witnessInput = document.getElementById("witnessInput");
  const btnMaskWitness = document.getElementById("btnMaskWitness");
  const btnOpenCoord = document.getElementById("btnOpenCoord");
  const coordStatusText = document.getElementById("coordStatusText");
  const countdownPill = document.getElementById("countdownPill");
  const memoEditor = document.getElementById("memoEditor");
  const byteGaugeText = document.getElementById("byteGaugeText");
  const vaporizedCurtain = document.getElementById("vaporizedCurtain");
  const btnNewBlankNote = document.getElementById("btnNewBlankNote");
  const btnSaveSea = document.getElementById("btnSaveSea");
  const btnVaporizeLock = document.getElementById("btnVaporizeLock");
  const btnDissolveDelete = document.getElementById("btnDissolveDelete");
  const toastMsg = document.getElementById("toastMsg");
  const autoLockSelect = document.getElementById("autoLockSelect");
  const chkTabBlurLock = document.getElementById("chkTabBlurLock");
  const chkPersistSea = document.getElementById("chkPersistSea");
  const btnExportSea = document.getElementById("btnExportSea");
  const btnImportSea = document.getElementById("btnImportSea");
  const btnResetSea = document.getElementById("btnResetSea");
  const seaFileInput = document.getElementById("seaFileInput");

  // Side Drawer DOM
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const btnCloseMenu = document.getElementById("btnCloseMenu");
  const btnSetupTestMemos = document.getElementById("btnSetupTestMemos");
  const testPresetsBox = document.getElementById("testPresetsBox");
  const btnPreset1 = document.getElementById("btnPreset1");
  const btnPreset2 = document.getElementById("btnPreset2");
  const btnPresetRandom = document.getElementById("btnPresetRandom");
  const sideBtnOpenGuide = document.getElementById("sideBtnOpenGuide");
  const sideBtnOpenXray = document.getElementById("sideBtnOpenXray");

  // Help & Hacker X-Ray Modal DOM
  const helpModalBackdrop = document.getElementById("helpModalBackdrop");
  const btnCloseHelp = document.getElementById("btnCloseHelp");
  const btnRunTestFromModal = document.getElementById("btnRunTestFromModal");
  const seaNoiseCanvas = document.getElementById("seaNoiseCanvas");
  const noiseCtx = seaNoiseCanvas.getContext("2d");
  const noiseCaption = document.getElementById("noiseCaption");
  const xmSizeVal = document.getElementById("xmSizeVal");
  const xmPlainVal = document.getElementById("xmPlainVal");
  const xmPurityVal = document.getElementById("xmPurityVal");
  const wasmCleanStatus = document.getElementById("wasmCleanStatus");
  const wasmHexStrip = document.getElementById("wasmHexStrip");
  const btnRunAttack = document.getElementById("btnRunAttack");
  const attackLogBox = document.getElementById("attackLogBox");
  const normalSimDump = document.getElementById("normalSimDump");

  let toastTimer = null;
  function showToast(text) {
    toastMsg.textContent = text;
    toastMsg.classList.add("visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastMsg.classList.remove("visible");
    }, 4500);
  }

  function isDrawerOpen() {
    return !drawerBackdrop.classList.contains("hidden");
  }

  function isModalOpen() {
    return !helpModalBackdrop.classList.contains("hidden");
  }

  function openDrawer() {
    drawerBackdrop.classList.remove("hidden");
  }

  function closeDrawer() {
    drawerBackdrop.classList.add("hidden");
  }

  function switchModalTab(tabKey) {
    document.querySelectorAll(".modal-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mtab === tabKey);
    });
    document.getElementById("modalPaneGuide").classList.toggle("active", tabKey === "guide");
    document.getElementById("modalPaneXray").classList.toggle("active", tabKey === "xray");
    document.getElementById("modalPaneCompare").classList.toggle("active", tabKey === "compare");
    if (tabKey === "xray" || tabKey === "compare") {
      refreshXrayTelemetry();
    }
  }

  function openHelpModal(initialTab) {
    closeDrawer();
    switchModalTab(initialTab || "guide");
    helpModalBackdrop.classList.remove("hidden");
    refreshXrayTelemetry();
  }

  function closeHelpModal() {
    helpModalBackdrop.classList.add("hidden");
  }

  function hasActiveContent() {
    return !isLocked && (activeWitness.length > 0 || memoEditor.value.length > 0 || witnessInput.value.length > 0);
  }

  function resetIdleTimer() {
    const sec = Number(autoLockSelect.value) || 0;
    idleRemainingSec = sec;
    renderCountdown();
  }

  function renderCountdown() {
    const sec = Number(autoLockSelect.value) || 0;
    if (!hasActiveContent() || sec <= 0) {
      countdownPill.style.display = "none";
      return;
    }
    countdownPill.style.display = "inline-flex";
    countdownPill.textContent = L().fn.countdownBadge(idleRemainingSec);
  }

  function renderStatusLine() {
    const fn = L().fn;
    if (isLocked) {
      coordStatusText.textContent = fn.statusLocked;
      countdownPill.style.display = "none";
      return;
    }
    if (statusState.kind === "found") {
      const tStr = statusState.savedAt ? new Date(statusState.savedAt).toLocaleTimeString() : "-";
      coordStatusText.textContent = fn.statusFound(tStr);
    } else if (statusState.kind === "blank") {
      coordStatusText.textContent = fn.statusBlank;
    } else {
      coordStatusText.textContent = fn.statusReady;
    }
    renderCountdown();
  }

  function updateByteGauge() {
    const curBytes = enc.encode(memoEditor.value || "").length;
    byteGaugeText.textContent = L().fn.byteGauge(curBytes, isDirty);
  }

  // Render live 1.00 MB white-noise slab bytes inside the Help Modal's X-Ray canvas
  function renderSeaCanvas() {
    const img = noiseCtx.createImageData(128, 128);
    const data = img.data;
    const sea = engine.sea;
    const highlightActive = Date.now() < scatterHighlightUntil;
    const touchedSet = highlightActive ? new Set(engine.lastTouchedPhysCells) : null;

    for (let cellIdx = 0; cellIdx < 16384; cellIdx++) {
      const off = cellIdx * 64;
      const p = cellIdx * 4;
      if (touchedSet && touchedSet.has(cellIdx)) {
        data[p] = 34;
        data[p + 1] = 230;
        data[p + 2] = 255;
        data[p + 3] = 255;
      } else {
        const lum = sea[off];
        data[p] = Math.max(14, lum * 0.78);
        data[p + 1] = Math.max(18, lum * 0.84);
        data[p + 2] = Math.max(26, lum * 0.96);
        data[p + 3] = 255;
      }
    }
    noiseCtx.putImageData(img, 0, 0);

    if (highlightActive) {
      noiseCaption.textContent = L().canvasCaptionScatter;
      noiseCaption.classList.add("scatter-active");
    } else {
      noiseCaption.textContent = L().canvasCaptionIdle;
      noiseCaption.classList.remove("scatter-active");
    }
  }

  function refreshXrayTelemetry() {
    if (!isModalOpen()) return;
    const probe = !isLocked ? memoEditor.value : "";
    const snap = engine.computeForensicSnapshot(probe);
    xmSizeVal.textContent = `${snap.seaByteLength.toLocaleString()} B`;
    xmPlainVal.textContent = L().fn.plainHitsVal(snap.probeSeaHits);
    xmPurityVal.textContent = L().fn.purityVal(snap.noisePurityPct, snap.entropyBitsPerByte);
    wasmCleanStatus.textContent = L().fn.wasmCleanStatus(snap.wasmTotalBytes);
    wasmHexStrip.textContent = engine.getWasmPreviewHex(32).join(" ");

    const textBytes = enc.encode(memoEditor.value || "").length;
    normalSimDump.textContent = L().fn.normalSimDump(
      !isLocked && activeWitness.length > 0,
      activeWitness.length,
      textBytes
    );
    renderSeaCanvas();
  }

  function unlockBlankSheet() {
    isLocked = false;
    isDirty = false;
    activeWitness = "";
    witnessInput.value = "";
    memoEditor.value = "";
    vaporizedCurtain.classList.add("hidden");
    statusState = { kind: "ready", savedAt: null };
    renderStatusLine();
    updateByteGauge();
    witnessInput.focus();
  }

  function openByWitness(rawWitness) {
    const phrase = (rawWitness || "").trim();
    if (!phrase) {
      showToast(L().fn.needWitness);
      witnessInput.focus();
      return;
    }
    activeWitness = phrase;
    witnessInput.value = phrase;

    const res = engine.openMemo(phrase);
    isLocked = false;
    isDirty = false;
    vaporizedCurtain.classList.add("hidden");
    memoEditor.value = res.text;

    statusState = {
      kind: res.found ? "found" : "blank",
      savedAt: res.savedAt,
    };

    scatterHighlightUntil = Date.now() + 2400;
    resetIdleTimer();
    renderStatusLine();
    updateByteGauge();
    refreshXrayTelemetry();
    memoEditor.focus();
  }

  async function saveCurrentMemo() {
    const phrase = (witnessInput.value || activeWitness || "").trim();
    if (!phrase) {
      showToast(L().fn.needWitness);
      witnessInput.focus();
      return;
    }
    activeWitness = phrase;
    isLocked = false;
    vaporizedCurtain.classList.add("hidden");

    let res;
    try {
      res = await engine.saveMemo(phrase, memoEditor.value);
    } catch (err) {
      if (err && err.code === "MEMO_TOO_LARGE") {
        showToast(L().fn.tooLargeErr);
        return;
      }
      throw err;
    }
    isDirty = false;
    statusState = {
      kind: "found",
      savedAt: res.savedAt,
    };

    scatterHighlightUntil = Date.now() + 2600;
    resetIdleTimer();
    renderStatusLine();
    updateByteGauge();
    refreshXrayTelemetry();
    showToast(L().fn.savedToast);
  }

  function vaporizeAndLock(reasonText) {
    memoEditor.value = "";
    witnessInput.value = "";
    activeWitness = "";
    isLocked = true;
    isDirty = false;
    scatterHighlightUntil = 0;
    engine.vaporizeArena();

    vaporizedCurtain.classList.remove("hidden");
    statusState = { kind: "locked", savedAt: null };
    renderStatusLine();
    updateByteGauge();
    refreshXrayTelemetry();
    if (reasonText) {
      showToast(L().fn.vaporizedToast(reasonText));
    }
  }

  async function dissolveCurrentMemo() {
    const phrase = (witnessInput.value || activeWitness || "").trim();
    if (!phrase) {
      showToast(L().fn.needWitness);
      witnessInput.focus();
      return;
    }
    await engine.dissolveDeleteMemo(phrase);
    memoEditor.value = "";
    isDirty = false;
    statusState = { kind: "blank", savedAt: null };
    scatterHighlightUntil = Date.now() + 2200;

    resetIdleTimer();
    renderStatusLine();
    updateByteGauge();
    refreshXrayTelemetry();
    showToast(L().fn.dissolvedToast);
  }

  async function setupAndLoadTestMemos() {
    await engine.seedTestMemos();
    testMemosSeeded = true;
    testPresetsBox.classList.remove("hidden");
    closeDrawer();
    openByWitness(L().preset1Phrase);
    showToast(L().fn.testSeededToast);
  }

  function applyLanguage(lang) {
    currentLang = lang === "en" ? "en" : "ko";
    document.documentElement.lang = currentLang;
    document.title = L().pageTitle;

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === currentLang);
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (L()[key] !== undefined) el.textContent = L()[key];
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (L()[key] !== undefined) el.innerHTML = L()[key];
    });

    btnOpenMenu.title = L().btnMenuTitle;
    btnOpenHelp.title = L().btnHelpTitle;
    witnessInput.placeholder = L().witnessPlaceholder;
    memoEditor.placeholder = L().editorPlaceholder;
    btnMaskWitness.title = L().btnMaskWitnessTitle;

    if (lastAttackResult) {
      attackLogBox.textContent = L().fn.attackReport(lastAttackResult);
    }

    if (testMemosSeeded && !isLocked && !isDirty) {
      const presetMap = {
        "장보기 메모": "Grocery List",
        "깜짝 파티 계획": "Surprise Party Plan",
        "Grocery List": "장보기 메모",
        "Surprise Party Plan": "깜짝 파티 계획",
      };
      const mapped = presetMap[activeWitness];
      if (
        mapped &&
        ((currentLang === "en" && mapped.charCodeAt(0) < 128) ||
          (currentLang === "ko" && mapped.charCodeAt(0) > 128))
      ) {
        openByWitness(mapped);
        return;
      }
    }

    renderStatusLine();
    updateByteGauge();
    refreshXrayTelemetry();
  }

  // Event Wiring: Topbar, Side Drawer & Help Modal
  btnOpenMenu.addEventListener("click", openDrawer);
  btnCloseMenu.addEventListener("click", closeDrawer);
  drawerBackdrop.addEventListener("click", (e) => {
    if (e.target === drawerBackdrop) closeDrawer();
  });

  btnOpenHelp.addEventListener("click", () => openHelpModal("guide"));
  btnCloseHelp.addEventListener("click", closeHelpModal);
  helpModalBackdrop.addEventListener("click", (e) => {
    if (e.target === helpModalBackdrop) closeHelpModal();
  });

  document.querySelectorAll(".modal-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchModalTab(tab.dataset.mtab));
  });

  sideBtnOpenGuide.addEventListener("click", () => openHelpModal("guide"));
  sideBtnOpenXray.addEventListener("click", () => openHelpModal("xray"));

  // Side Menu: Set Up Test Memos
  btnSetupTestMemos.addEventListener("click", async () => {
    await setupAndLoadTestMemos();
  });

  btnRunTestFromModal.addEventListener("click", async () => {
    closeHelpModal();
    await setupAndLoadTestMemos();
  });

  btnPreset1.addEventListener("click", () => {
    closeDrawer();
    openByWitness(L().preset1Phrase);
  });

  btnPreset2.addEventListener("click", () => {
    closeDrawer();
    openByWitness(L().preset2Phrase);
  });

  btnPresetRandom.addEventListener("click", () => {
    closeDrawer();
    const pool = L().randomPhrases;
    const pick = pool[randomIdx % pool.length];
    randomIdx++;
    openByWitness(pick);
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  // Main Notepad Events
  btnMaskWitness.addEventListener("click", () => {
    const isPw = witnessInput.type === "password";
    witnessInput.type = isPw ? "text" : "password";
    btnMaskWitness.textContent = isPw ? "👁️" : "🙈";
  });

  btnOpenCoord.addEventListener("click", () => openByWitness(witnessInput.value));
  witnessInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      openByWitness(witnessInput.value);
    }
  });
  witnessInput.addEventListener("input", () => resetIdleTimer());

  btnNewBlankNote.addEventListener("click", unlockBlankSheet);

  memoEditor.addEventListener("input", () => {
    isDirty = true;
    resetIdleTimer();
    updateByteGauge();
  });

  btnSaveSea.addEventListener("click", () => saveCurrentMemo());
  btnVaporizeLock.addEventListener("click", () => vaporizeAndLock(L().fn.reasonManual));
  btnDissolveDelete.addEventListener("click", () => dissolveCurrentMemo());

  // Keyboard shortcuts: Esc closes modal/drawer first, otherwise locks notepad; Ctrl+S saves
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      if (!isModalOpen() && !isDrawerOpen()) {
        saveCurrentMemo();
      }
    } else if (e.key === "Escape") {
      if (isModalOpen()) {
        e.preventDefault();
        closeHelpModal();
      } else if (isDrawerOpen()) {
        e.preventDefault();
        closeDrawer();
      } else if (!isLocked) {
        e.preventDefault();
        vaporizeAndLock(L().fn.reasonManual);
      }
    }
  });

  autoLockSelect.addEventListener("change", () => resetIdleTimer());

  setInterval(() => {
    const cfg = Number(autoLockSelect.value) || 0;
    if (!hasActiveContent() || cfg <= 0) return;
    idleRemainingSec = Math.max(0, idleRemainingSec - 1);
    renderCountdown();
    if (idleRemainingSec === 0) {
      vaporizeAndLock(L().fn.reasonTimer);
    }
  }, 1000);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && chkTabBlurLock.checked && !isLocked) {
      vaporizeAndLock(L().fn.reasonTabBlur);
    }
  });

  chkPersistSea.addEventListener("change", async () => {
    await engine.setPersistenceMode(chkPersistSea.checked);
  });

  btnExportSea.addEventListener("click", () => {
    const bytes = engine.exportSeaBytes();
    const blob = new Blob([bytes], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ghostpad_entropic_sea_1mb.sea";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  });

  btnImportSea.addEventListener("click", () => seaFileInput.click());
  seaFileInput.addEventListener("change", async () => {
    const file = seaFileInput.files && seaFileInput.files[0];
    if (!file) return;
    try {
      const ab = await file.arrayBuffer();
      await engine.importSeaBytes(ab);
      vaporizeAndLock("");
      showToast(L().fn.importOk);
    } catch (_) {
      showToast(L().fn.importErr);
    }
    seaFileInput.value = "";
  });

  btnResetSea.addEventListener("click", async () => {
    if (!window.confirm(L().fn.resetConfirm)) return;
    await engine.resetFreshSea(false);
    testMemosSeeded = false;
    testPresetsBox.classList.add("hidden");
    unlockBlankSheet();
    showToast(L().fn.resetDone);
  });

  btnRunAttack.addEventListener("click", () => {
    const sample = memoEditor.value.trim() || "테스트_비밀_메모_카나리";
    lastAttackResult = engine.runForensicAttackExperiment(sample);
    attackLogBox.textContent = L().fn.attackReport(lastAttackResult);
    attackLogBox.classList.add("visible");
    refreshXrayTelemetry();
  });

  // Boot cleanly as an authentic empty notepad (zero pre-seeded test memos!)
  (async () => {
    await engine.init();
    // Only show quick-open box if user had explicitly clicked 'Set Up Test Memos' in a saved slab
    const hasSeeded = engine.openMemo("장보기 메모").found && engine.openMemo("깜짝 파티 계획").found;
    engine.vaporizeArena();
    testMemosSeeded = hasSeeded;
    testPresetsBox.classList.toggle("hidden", !hasSeeded);
    applyLanguage(currentLang);
    unlockBlankSheet();
  })();
})();
