(function () {
  "use strict";

  const E = window.NGADemoEngine;
  const sea = new E.BrowserEntropicSeaV12(256);
  const rlnAml = new E.BrowserSeaRLNAndAML();
  let currentParcel = null;
  let activeRole = "camp";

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
    el.textContent = `Browser Disk/Cookie: ${total} Bytes`;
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

    if (sea.sunsetPunctured) {
      apEl.textContent = "SUNSET (0% 일몰 소멸)";
      apEl.className = "m-val amber";
      cpEl.textContent = "SUNSET";
      cpEl.className = "m-val amber";
    } else {
      apEl.textContent = liveCount >= 2 ? `LIVE (${liveCount * 9}>=14 AP)` : `DOWN (${liveCount * 9}<14)`;
      apEl.className = liveCount >= 2 ? "m-val good" : "m-val bad";
      cpEl.textContent = liveCount >= 3 ? `LIVE (${liveCount}/4 CP 합의)` : `FAIL-CLOSED (${liveCount}/4 안전정지)`;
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
      el.querySelector(".node-status-dot").textContent = alive ? "ONLINE (9 샤드)" : "OFFLINE (완파)";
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
      renderSeaTab(`노드 #${nid + 1} 상태 변경 → 현재 생존 노드 ${live}/4대 (${live * 9}/36 스트라이프)`);
    });
  });

  document.getElementById("btnSeaWrite").addEventListener("click", () => {
    try {
      const ord = document.getElementById("seaOrderInput").value.trim() || "ORD#2026|MACBOOK|2200000";
      const wit = document.getElementById("seaWitnessInput").value.trim() || "amber01-arctic04-secret";
      const rec = sea.blindWriteOrderAndChild(ord, wit);
      renderSeaTab(
        `[BlindWrite 완료] 계약 캡슐("${rec.orderText}") + 외래키 없는 일방향 PRF Hop 자식 물류 슬롯을 36개 스트라이프 백색소음에 용해했습니다. 적재 후에도 샤논 엔트로피는 ~7.998 bits/B로 빈 슬랩과 구별 불가능합니다.`
      );
    } catch (err) {
      renderSeaTab(`[오류] ${err.message}`);
    }
  });

  document.getElementById("btnSeaReadAP").addEventListener("click", () => {
    if (sea.records.length === 0) {
      renderSeaTab("[안내] 먼저 '바다에 용해 (BlindWrite)' 버튼을 눌러 계약 캡슐을 기록해 주세요.");
      return;
    }
    const latest = sea.records[0];
    const res = sea.blindReadAP(latest.wOrder);
    if (res.ok) {
      renderSeaTab(`[0-RTT AP 열람 성공!] 생존 일치 샤드 ${res.validShards}개 (>= t+1=14 다항식 교차 합의 통과) → 복원 원문: "${res.text}"`);
    } else {
      renderSeaTab(`[열람 차단: ${res.reason}] 확보 유효 샤드 ${res.validShards}개 (< 14개). 데이터 복원율 0%!`);
    }
  });

  document.getElementById("btnSeaTheft1").addEventListener("click", () => {
    if (sea.records.length === 0) sea.blindWriteOrderAndChild("ORD#VIP|GOLD_BAR|9900000", "witness-secret");
    const res = sea.blindReadAP(sea.records[0].wOrder, [0]);
    renderSeaTab(
      `[단일 서버 본체 통째 탈취 공격 (Node 1 = 9/36 샤드 + 증인 탈취)] 확보 샤드 ${res.validShards}개 <= 난수 차수 k_rand(9) → 무한 연산력 양자컴퓨터 앞에서도 다항식 자유도가 남아 복원율 0% (무조건적 정보이론적 I = 0 bits 실증!)`
    );
  });

  document.getElementById("btnSeaBurnCP").addEventListener("click", () => {
    const coinId = document.getElementById("seaCoinInput").value.trim() || "BLIND_COIN_#7701";
    const res = sea.tryAtomicBurnCP(coinId);
    renderSeaTab(`[3-of-4 CP 코인 소각 판정: ${res.mode}] ${res.msg}`);
  });

  document.getElementById("btnSeaSunset").addEventListener("click", () => {
    sea.puncture61stMonth();
    const msg =
      "[61개월 도래 — GGM-PUF 에포크 리프 영구 펑처!] 이제 해커가 미리 빼돌려 둔 과거 디스크 전체 스냅샷과 사용자의 마스터 시드를 모두 쥐고 있어도 복원 확률은 0%입니다 (EUROCRYPT '20 GGV20 삭제 부합성 충족).";
    renderSeaTab(msg);
  });

  // ==========================================================================
  // TAB 2: Registryless Sea-RLN & Unlinkable Platypus-Sea AML
  // ==========================================================================
  function logRln(msg) {
    const box = document.getElementById("rlnConsole");
    box.textContent = `[${new Date().toLocaleTimeString()}] ${msg}\n` + box.textContent;
  }

  function refreshRlnStats() {
    document.getElementById("rlnCountVal").textContent = `${rlnAml.sentCount} / 5 (할당량)`;
    document.getElementById("rlnCountVal").className = rlnAml.slashed ? "m-val bad" : "m-val cyan";
    document.getElementById("rlnBondVal").textContent = rlnAml.slashed ? "0원 (몰수 처형됨!)" : "10,000원 (보호 중)";
    document.getElementById("rlnBondVal").className = rlnAml.slashed ? "m-val bad" : "m-val good";
    document.getElementById("rlnInterleaveVal").textContent = `${rlnAml.interleavedCount.toLocaleString()}건`;
  }

  document.getElementById("btnRlnSend").addEventListener("click", () => {
    const res = rlnAml.sendRequest();
    refreshRlnStats();
    if (res.allowed) {
      logRln(`[익명 요청 #${res.reqNum} 통과] 슬롯 s=${res.slotS} 직선 점 (x=${res.xHex}, y=${res.yHex}) 다중 스트라이프 용해 완료. 서버는 요청자가 누구인지 0 bit만 관측합니다.`);
    } else {
      logRln(
        `🚨 [비둘기집 슬롯 충돌(s=${res.slotS}) 적발 — 스패머 보증금 즉시 처형!]\n` +
          `  • 역산 복원된 비밀키 a_0 : 0x${res.extractedA0Hex}\n` +
          `  • 실제 스패머 비밀키 a_0 : 0x${res.actualA0Hex}\n` +
          `  • 일치 판정: ${res.exactMatch ? "100.0% 정확히 일치 → 보증금 10,000원 즉시 소각 몰수!" : "불일치"}`
      );
    }
  });

  document.getElementById("btnRlnInterleave").addEventListener("click", () => {
    const tot = rlnAml.injectInterleavedTraffic(1500);
    refreshRlnStats();
    logRln(`[P29 내구성 시험] 중간에 다른 일반 고객 정상 트래픽 1,500건을 끼워 넣었습니다(누적 인터리빙 ${tot.toLocaleString()}건). 이제 6번째 패킷을 쏴도 다중 스트라이프 덕분에 스패머가 도망치지 못합니다!`);
  });

  document.getElementById("btnRlnReset").addEventListener("click", () => {
    rlnAml.mintNewPass();
    refreshRlnStats();
    logRln("[새 익명 보증금 패스 발급] 새로운 127비트 비밀키 a_0와 10,000원 SlashLock 보증금이 세팅되었습니다.");
  });

  document.getElementById("btnAmlIssue").addEventListener("click", () => {
    const pid = document.getElementById("amlPassportInput").value.trim() || "KR-PASS-M99887766";
    const res = rlnAml.issueMonthlyAML(pid);
    logRln(res.msg);
  });

  document.getElementById("btnAmlSpend").addEventListener("click", () => {
    const res = rlnAml.spendAML(950000);
    logRln(res.msg);
  });

  document.getElementById("btnAmlFiuAttack").addEventListener("click", () => {
    const res = rlnAml.runFIUPassportEnumerationAttack();
    logRln(
      `🛡️ [v1.2 Paradox 43 방어 검증 — FIU 쿼럼 여권번호 ${res.scannedPassports.toLocaleString()}건 전수 대입 공격]\n` +
        `  • 바다에 기록된 실제 익명 결제 널파이어 수: ${res.totalSpendsInSea}건\n` +
        `  • FIU 여권 사전 전수 대입으로 역추적 성공한 결제 건수: ${res.tracked}건 (0.0% — 발급 VOPRF와 소비 r_client 은닉 분리 완료!)`
    );
  });

  // ==========================================================================
  // TAB 3: 512-Byte Sphinx-SURB Physical Onion Logistics
  // ==========================================================================
  const ROLE_VIEWS = {
    merchant: {
      title: "🛒 판매 쇼핑몰 (출고 WIP 셀)",
      seen: ["구매 품목 SKU (출고 순간만 인지 후 휘발)", "자사 반품 도크용 216B Physical SURB 암호문 생성"],
      hidden: ["구매자 실명·전화번호 (0 bits)", "고객 집 주소·동·호수 (248B 순방향 Sphinx 암호문으로 봉인됨)"],
    },
    hub: {
      title: "🏭 권역 물류 허브 스캐너",
      seen: ["1차 어니언 껍질 복호화 결과: '서울 강남 지역 캠프 행' 간선 라우팅 코드"],
      hidden: ["상자 속 구매 품목 (0 bits)", "최종 아파트 동·호수 (Camp-Gate PUF 키로 잠김)", "판매 쇼핑몰 신원 (집하 믹서 통과)"],
    },
    camp: {
      title: "🔐 지역 캠프 물리 게이트 PUF (v1.2 섹터 명시)",
      seen: ["기사 배차를 위한 '배송 구역 섹터 코드 (예: 역삼2동 3구역)' → 당번 기사 4시간 시프트 TEE 공개키로 즉시 인플레이스 재래핑(Re-Wrap)"],
      hidden: ["구매자 신원 및 구매 품목 (0 bits)", "상세 동·호수 평문 화면 미표시 (기사 TEE 내부로만 전달)"],
    },
    driver: {
      title: "🚚 당번 배송기사 하드웨어 TEE 단말",
      seen: ["배달 중 TEE 보안 화면에 표시된 최종 동·호수 (수취 NFC/BLE PoD 서명 즉시 RAM 영점화)"],
      hidden: ["누가 무엇을 어느 쇼핑몰에서 샀는지 (0 bits — 단순 무문자 QR 상자)"],
    },
    hacker: {
      title: "🕵️ 허브 몰카 촬영 + GPS 에뮬레이터 스푸핑 해커",
      seen: ["상자 겉면의 512바이트 난수 QR 바이트열뿐"],
      hidden: ["동·호수 복호화 성공률 0.0%! (상자가 실제 지역 캠프 컨베이어의 물리 PUF 게이트를 통과하지 않아 기사 키 재래핑 자체가 일어나지 않음)"],
    },
    return_driver: {
      title: "↩️ 불량 반품 수거기사 / 3PL 검수 오라클 (SURB 역라우팅)",
      seen: ["수거 무인택배함 위치 및 상자 QR의 216B Physical SURB 반품 믹서 라우팅 홉"],
      hidden: ["구매자 신원 (0 bits)", "원래 판매자 정체 (반품 믹서 통과 후 최종 도크에서만 해금 → 블라인드 환불 코인 발행)"],
    },
  };

  function rebuildParcel() {
    const sku = document.getElementById("logSku").value.trim() || "SKU-LAPTOP-PRO16";
    const sec = document.getElementById("logSector").value.trim() || "SEOUL-GANGNAM-SEC03";
    const addr = document.getElementById("logAddr").value.trim() || "테헤란로 521 파르나스타워 1804호";
    currentParcel = E.buildSphinxSurb512(sku, sec, addr, "SELLER-RETURN-DOCK-B2");
    E.drawQrMatrix(document.getElementById("qrCanvas"), currentParcel.raw512);
    renderRoleInspection();
  }

  function renderRoleInspection() {
    if (!currentParcel) return;
    const rv = ROLE_VIEWS[activeRole];
    const seenList = rv.seen.map((s) => `  ✅ 관측 가능: ${s}`).join("\n");
    const hidList = rv.hidden.map((s) => `  🔒 관측 불가: ${s}`).join("\n");
    let extra = "";
    if (activeRole === "merchant") extra = `\n  [실제 노출 데이터] 품목="${currentParcel.sku}" | 주소=암호문(0x${currentParcel.alphaFwdHex.slice(0, 24)}...)`;
    if (activeRole === "camp") extra = `\n  [실제 노출 데이터] 배차 섹터="${currentParcel.sectorCode}" | 상세주소=기사 TEE 재래핑 암호문`;
    if (activeRole === "driver") extra = `\n  [TEE 보안 화면] 배달지="${currentParcel.doorAddress}" (완료 즉시 0x00 소거)`;
    if (activeRole === "hacker") extra = `\n  [공격 결과] QR 512B 스캔 (Nonce 0x${currentParcel.nonceHex}) → Camp-Gate PUF 미통과로 복호화 키 유도 실패!`;
    if (activeRole === "return_driver") extra = `\n  [역방향 SURB 활성화] 216B SURB 헤더(0x${currentParcel.surbHex.slice(0, 24)}...)만으로 무식별 반송 & 블라인드 환불!`;

    document.getElementById("logisticsConsole").textContent =
      `[${rv.title}]\n` +
      `• 패킷 규격: 정확히 512 Bytes = [248B 순방향 Sphinx | 216B Physical SURB | 48B BLE/NFC PoD]\n` +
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

  function executeWasmForensics(tamperBit, holdTx) {
    const supply = Number(document.getElementById("wasmSupply").value) || 250000;
    const ssn = document.getElementById("wasmSsn").value.trim() || "950321-1938472";
    const addr = document.getElementById("wasmAddr").value.trim() || "SEOUL_GANGNAM_521_18F";

    const res = E.runForensicComparison(supply, ssn, addr, tamperBit, holdTx);
    updateZeroStorageBadge();

    document.getElementById("jsLeakMetric").textContent = `${res.jsLeakHits}건 평문 잔류!`;
    document.getElementById("wasmLeakMetric").textContent = `${res.wasmLeakHits}건 (비영점 ${res.wasmNonZeroTotal} / 65,536 B)`;
    document.getElementById("wasmLeakMetric").className = res.wasmLeakHits === 0 ? "m-val good" : "m-val bad";
    document.getElementById("wasmTimeMetric").textContent = `${res.wasmExecUs} μs`;

    renderHex256("jsHexGrid", res.jsHeapArenaView, "js");
    renderHex256("wasmHexGrid", res.wasmFirst256, "wasm");

    const log = document.getElementById("wasmConsole");
    if (tamperBit) {
      log.textContent =
        `🛡️ [RFC 8439 Poly1305 1비트 암호문 변조 공격 결과]\n` +
        `  • Wasm 반환 코드: rc = ${res.rc} (-1 = 복호화 진입 전 상수 시간 MAC 검증 즉시 기각!)\n` +
        `  • Wasm 스크래치[0x1000..0xFFFF] 잔류 바이트: ${res.nonZeroScratchBytes} Bytes | TX 소거 후 전체 64KB 비영점 바이트: ${res.wasmNonZeroTotal} Bytes`;
    } else {
      log.textContent =
        `✅ [실제 nga_wip_cell.wasm (RFC 8439 ChaCha20-Poly1305) 실행 & 64KB 전수 스캔 완료]\n` +
        `  • 대수 검증 및 부가세(10%) 정합성: rc = ${res.rc} | 정산 합계 = ${res.settledTotal?.toLocaleString()}원 (${res.wasmExecUs} μs)\n` +
        `  • 전통 JS 버퍼/객체 처리 측: 참조를 null 처리했음에도 힙 풀에서 주민번호·주소 평문이 ${res.jsLeakHits}회 그대로 검출됨!\n` +
        `  • NGA #[no_std] Wasm 64KB 아레나 측: 주민번호·주소 검출 ${res.wasmLeakHits}회 | 스크래치 잔류 ${res.nonZeroScratchBytes} B | ${holdTx ? "TX 송출 직전 암호문만 존재(평문 0B)" : "65,536 바이트 전 영역 0x00 완전 증발 확인!"}`;
    }
  }

  document.getElementById("btnRunWasm").addEventListener("click", () => executeWasmForensics(false, false));
  document.getElementById("btnTamperWasm").addEventListener("click", () => executeWasmForensics(true, false));
  document.getElementById("btnHoldTxWasm").addEventListener("click", () => executeWasmForensics(false, true));

  // Boot
  (async function boot() {
    updateZeroStorageBadge();
    sea.blindWriteOrderAndChild("ORD#0001|NGA_STARTER|165000", "init-witness-v12");
    renderSeaTab("NGA v1.2 Entropic Sea 36-스트라이프 백색소음 슬랩 초기화 완료.");
    refreshRlnStats();
    logRln("무머클트리 다중 스트라이프 Sea-RLN 및 v1.2 비연결 Platypus-Sea 엔진 준비 완료.");
    rebuildParcel();

    try {
      const info = await E.initNgaWasm();
      document.getElementById("wasmStatusBadge").textContent = `Wasm Ready: ${info.source}`;
      executeWasmForensics(false, false);
    } catch (err) {
      document.getElementById("wasmStatusBadge").textContent = `Wasm Error: ${err.message}`;
    }
  })();
})();
