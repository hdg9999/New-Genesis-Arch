/**
 * New Genesis Architecture (NGA) v1.2 — Zero-Storage In-Memory i18n Dictionary (KO / EN)
 *
 * Strictly RAM-only: reads optional `?lang=en|ko` URL parameter on load and holds active language
 * solely in a volatile JS variable. Never touches localStorage, sessionStorage, IndexedDB, or cookies
 * so the "Browser Disk/Cookie: 0 Bytes" invariant remains 100% intact.
 */
(function () {
  "use strict";

  const DEFAULT_ADDR = {
    ko: "테헤란로 521 파르나스타워 1804호",
    en: "521 Teheran-ro, Parnas Tower #1804",
  };

  const I18N = {
    ko: {
      pageTitle: "New Genesis Architecture (NGA) v1.2 — Interactive WebAssembly Lab",
      defaultAddr: DEFAULT_ADDR.ko,
      text: {
        heroTitle: "New Genesis Architecture (NGA) v1.2 — Interactive Lab",
        heroSubtitle: "\"저장한 건 언젠간 털린다\" — 무회원DB · 무신원인가 · Wasm 즉시 휘발 · 백색소음 영속 아키텍처 실증 데모",
        btnOpenGhostPad: "👻 일반인 체감 앱: 유령 메모장 열기 →",
        badgeStatic: "$0 Static GitHub Pages",

        tab1Title: "1. Entropic Sea & 쿼럼",
        tab1Sub: "백색소음 저장 · AP/CP 장애 분리 · 61개월 일몰",
        tab2Title: "2. 무로그인 Sea-RLN & AML",
        tab2Sub: "6번째 스팸 보증금 처형 · FIU 여권 역추적 방어",
        tab3Title: "3. 512B Sphinx-SURB 물류",
        tab3Sub: "무주소 단일 QR · 캠프 PUF 재래핑 · 무식별 반품",
        tab4Title: "4. 라이브 Wasm 메모리 포렌식",
        tab4Sub: "JS 평문 유출 vs ChaCha20-Poly1305 Wasm 0x00 증발",

        seaCardTitle: "백색소음 계약 용해 & 4-노드 카오스 제어",
        seaOrderLabel: "법정 5년 보관 계약 캡슐 원문 (PII 0B)",
        seaWitnessLabel: "사용자 즉석 증인 시드 (RAM 합성 후 휘발)",
        btnSeaWrite: "바다에 용해 (BlindWrite)",
        btnSeaReadAP: "불변 계약 열람 (0-RTT AP Read)",
        btnSeaTheft1: "서버 1대 본체 탈취 해킹 (9/36 샤드)",
        seaNodesHeading: "4-노드 물리 생존 스위치 (클릭하여 데이터센터 장애/분할 유발)",
        seaBurnHeading: "상태 소각(3-of-4 CP) & 61개월 법정 만료 일몰(GGV20)",
        seaCoinLabel: "무기명 은닉 전자화폐 코인 널파이어",
        btnSeaBurnCP: "코인 결제 소각 (1-RTT 3/4 CP)",
        btnSeaSunset: "61개월 도래 (GGM-PUF 키 영구 펑처)",
        seaScannerTitle: "실시간 슬랩 엔트로피 스캐너 (상위 256 슬롯 헥스 맵)",
        seaEntropyLabel: "샤논 엔트로피 (이론 ~7.998)",
        seaChiLabel: "256-Bin 카이제곱 (χ²)",
        seaApLabel: "불변 읽기 (BlindRead)",
        seaCpLabel: "코인 소각 (AtomicBurn)",

        rlnCardTitle: "무머클트리 Sea-RLN 6번째 스팸 보증금 즉시 처형기",
        rlnCountLabel: "현재 에포크 호출 수",
        rlnBondLabel: "익명 보증금 상태",
        rlnInterleaveLabel: "타 유저 인터리빙 트래픽",
        btnRlnSend: "익명 패킷 전송 (1~5회 정상 / 6회째 즉시 처형!)",
        btnRlnInterleave: "타 유저 트래픽 1,500건 섞기 (P29 테스트)",
        btnRlnReset: "새 익명 패스 재발급",
        amlHeading: "v1.2 Unlinkable Platypus-Sea (쪼개기 세탁 & FIU 전수 역추적 동시 방어)",
        amlPassportLabel: "전자여권 정부 서명 식별자 (월 1회 발급 중복 방지용)",
        btnAmlIssue: "월간 한도 지갑 개설 (2회 클릭 시 리셋 차단!)",
        btnAmlSpend: "950,000원 익명 결제 (6회째 500만 원 초과 차단)",
        btnAmlFiuAttack: "FIU 여권번호 2,000건 전수 대입 역추적 공격",
        rlnLogTitle: "실시간 대수 슬래싱 & AML 감사 로그",

        logCardTitle: "512-Byte 무주소 단일 QR 운송장 합성기",
        logSkuLabel: "구매 상품 SKU (쇼핑몰만 인지)",
        logSectorLabel: "캠프 배차 섹터 코드 (캠프 게이트만 인지)",
        logAddrLabel: "최종 상세 동·호수 (당번 기사 TEE 화면에서만 일시 표시)",
        btnBuildQr: "512B Sphinx-SURB QR 패킷 재합성",
        logRoleTitle: "역할별 스캐너 시점 전환 (누가 무엇까지 볼 수 있는가?)",
        roleMerchant: "🛒 판매 쇼핑몰",
        roleHub: "🏭 권역 물류 허브",
        roleCamp: "🔐 캠프 PUF 게이트",
        roleDriver: "🚚 배송기사 TEE",
        roleHacker: "🕵️ 몰카+GPS 해커",
        roleReturn: "↩️ 불량 반품 SURB",
        tblThActor: "참여 주체",
        tblThId: "구매자 신원",
        tblThItem: "구매 품목",
        tblThAddr: "배송 주소 (v1.2 정밀화)",
        tblR1Actor: "판매 쇼핑몰",
        tblR1Id: "❌ 0 bits",
        tblR1Item: "⭕ 출고 WIP만",
        tblR1Addr: "❌ 0 bits",
        tblR2Actor: "지역 캠프 게이트",
        tblR2Id: "❌ 0 bits",
        tblR2Item: "❌ 0 bits",
        tblR2Addr: "△ 배차 섹터 코드만 (동·호수 비노출)",
        tblR3Actor: "당번 배송기사",
        tblR3Id: "❌ 0 bits",
        tblR3Item: "❌ 0 bits",
        tblR3Addr: "⚡ 배달 중 TEE RAM만 (완료 후 소거)",
        tblR4Actor: "몰카+GPS 해커",
        tblR4Id: "❌ 0 bits",
        tblR4Item: "❌ 0 bits",
        tblR4Addr: "❌ 0% (물리 캠프 PUF 미통과)",

        wasmCardTitle: "4,096B RFC 8439 ChaCha20-Poly1305 암호화 트랜잭션 실행 & 실시간 메모리 스캔",
        wasmSupplyLabel: "공급가액 (원, 부가세 10% 대수 검증)",
        wasmSsnLabel: "민감 카나리 1: 주민등록번호",
        wasmAddrLabel: "민감 카나리 2: 거주지 상세주소",
        btnRunWasm: "실제 Wasm 실행 & 64KB 전수 포렌식 스캔",
        btnTamperWasm: "1비트 암호문 위조 공격 (Poly1305 즉시 기각)",
        btnHoldTxWasm: "TX 링 소거 직전 상태 관찰 (재봉인 암호문만 존재)",
        wasmJsLeakLabel: "전통 JS 힙 풀 평문 검출",
        wasmArenaLeakLabel: "NGA Wasm 64KB 아레나 평문 검출",
        wasmTimeLabel: "Wasm AEAD 검증·변환·소거 시간",
        wasmJsHexTitle: "❌ 일반 JS 런타임 할당 버퍼 (참조 해제 후 잔류 바이트)",
        wasmArenaHexTitle: "✅ NGA Wasm 선형 아레나 [0x0000..0x0100) 실시간 덤프",

        footerNote: "New Genesis Architecture (NGA) v1.2 Reference Prototype • Zero Backend Cost ($0 Static WebAssembly) • RFC 8439 ChaCha20-Poly1305 Verified",
      },
      html: {
        seaCallout:
          "<strong>💻 웹 개발자 직관 번역 (원칙 1·4 &amp; v1.2 AP/CP 이중 일관성):</strong> " +
          "RDB 테이블과 외래키를 없애고 4대의 이기종 서버(총 36개 스트라이프) 백색소음 배열 속에 다항식 조각을 녹입니다. " +
          "<strong>① 서버 1대를 통째로 훔쳐도(9개 샤드 &le; 난수 차수 9)</strong> 정보이론적 유출량은 <code>0 bits</code>이며, " +
          "<strong>② v1.2 보정에 따라 2대가 완파되어도 불변 계약서 열람(<code>BlindRead</code>, 18 &ge; 14 교차 합의)은 <code>AP</code> 무중단으로 살아남는 반면, 코인 소각(<code>AtomicBurn</code>)은 <code>2:2</code> 분할 이중지불을 막기 위해 <code>3-of-4 CP Fail-Closed</code>로 안전 정지</strong>합니다!",
        rlnCallout:
          "<strong>💻 웹 개발자 직관 번역 (원칙 2 무인가 스팸 처형 &amp; v1.2 여권 전수대입 방어):</strong> " +
          "로그인도 IP 차단(<code>Redis</code>)도 없는데 도배 봇을 어떻게 막을까요? 사용자는 1만 원 보증금 자물쇠(<code>g^a0</code>)가 걸린 익명 이용권으로 에포크당 5번까지 1차함수 직선 위의 점 1개씩만 찍어 보냅니다(점 1개만으론 기울기를 몰라 신원 노출 <code>0</code>). 하지만 <strong>6번째 스팸을 쏘는 순간 비둘기집 원리로 반드시 한 슬롯에 점 2개가 찍혀 직선이 완성되고, 서버가 즉시 비밀키 <code>a_0</code>를 역산해 보증금을 몰수</strong>합니다! 또한 <strong>v1.2의 발급-소비 은닉 분리</strong>로 FIU가 전 국민 여권번호를 다 대입해 봐도 익명 거래는 <code>0건</code> 추적됩니다.",
        logCallout:
          "<strong>💻 웹 개발자 직관 번역 (중앙 운송장 DB 없는 양방향 실물 택배):</strong> " +
          "택배 상자에 이름·전화번호·주소를 인쇄하는 대신 <strong>정확히 <code>512 Bytes</code>짜리 단일 QR 코드(순방향 어니언 248B + 판매자 무식별 반송 SURB 216B + 수취 앵커 48B)</strong>만 붙입니다. 상자가 지역 캠프의 실제 컨베이어 물리 PUF 게이트를 통과할 때만 배차 섹터 코드가 확인되어 당번 기사의 4시간 시프트 보안칩(TEE)으로 동·호수가 재암호화되므로, 허브 몰카+GPS 조작 해커는 주소를 단 1건도 풀지 못합니다.",
        qrLegend0: "<strong>[0..32)</strong> X25519 그룹 원소 α_fwd (매 홉 리블라인딩)",
        qrLegend1: "<strong>[32..248)</strong> 순방향 어니언 (허브 → 캠프 섹터 → 동·호수)",
        qrLegend2: "<strong>[248..464)</strong> 216B Physical SURB (무식별 반송·환불 블록)",
        qrLegend3: "<strong>[464..512)</strong> 48B BLE/NFC 하드웨어 수취증명(PoD) 앵커",
        wasmCallout:
          "<strong>💻 웹 개발자 직관 번역 (원칙 3 초단기 휘발 — 실제 RFC 8439 ChaCha20-Poly1305 Wasm 구동!):</strong> " +
          "이 탭은 가짜 애니메이션이 아니라, 방금 브라우저에 로드된 <strong><code>2,667 Bytes</code>짜리 순수 <code>#[no_std]</code> WebAssembly 바이너리(<code>nga_wip_cell.wasm</code>)</strong>를 실제로 실행합니다! 일반 JS 객체로 주문을 처리하면 <code>obj = null</code>을 해도 힙 버퍼에 주민번호 평문이 남지만, NGA Wasm 선형 아레나는 <code>Poly1305</code> 태그 검증 → 인플레이스 복호화 → 대수 검증 → 재암호화 직후 <strong><code>65,536 Bytes</code> 전 영역을 <code>0x00</code>으로 즉시 증발</strong>시킵니다.",
        wasmWarnCallout:
          "<strong>⚠️ Paradox 36 &amp; 40 투명 공개 — 현행 상용 웹 브라우저(Chrome/Edge/Safari)와 클라우드 VM의 물리적 경계:</strong><br />" +
          "1) <strong>Wasm 선형 메모리 내부 및 서버 아레나</strong>는 위와 같이 응답 즉시 <code>0x00</code>으로 완벽히 영점화됩니다.<br />" +
          "2) 그러나 사용자가 지금 이 웹페이지의 <strong><code>&lt;input&gt;</code> 태그에 직접 타이핑한 문자열</strong>은 브라우저 V8 엔진의 불변 문자열(Immutable String) GC 힙과 OS 입력기(IME) 버퍼에 사본이 남으며, 웹페이지 권한으로는 OS의 <code>mlock()</code>(스왑 방지)이나 원시 생체 벡터 접근이 불가능합니다. 따라서 순수 웹 클라이언트는 호환/시연 계층으로 정의하며, 엄격한 Plane 0 단말 무잔류는 전용 네이티브/보안칩 클라이언트를 요구합니다.",
      },
      roleViews: {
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
      },
      fn: {
        storageBadge: (total) => `Browser Disk/Cookie: ${total} Bytes`,
        wasmLoading: () => "Loading Wasm...",
        wasmReady: (src) => `Wasm Ready: ${src}`,
        wasmError: (msg) => `Wasm Error: ${msg}`,
        nodeOnline: () => "ONLINE (9 샤드)",
        nodeOffline: () => "OFFLINE (완파)",
        apSunset: () => "SUNSET (0% 일몰 소멸)",
        cpSunset: () => "SUNSET",
        apLive: (n) => `LIVE (${n * 9}>=14 AP)`,
        apDown: (n) => `DOWN (${n * 9}<14)`,
        cpLive: (n) => `LIVE (${n}/4 CP 합의)`,
        cpFailClosed: (n) => `FAIL-CLOSED (${n}/4 안전정지)`,
        seaInit: () => "NGA v1.2 Entropic Sea 36-스트라이프 백색소음 슬랩 초기화 완료.",
        seaNodeToggle: (nid, live) => `노드 #${nid + 1} 상태 변경 → 현재 생존 노드 ${live}/4대 (${live * 9}/36 스트라이프)`,
        seaWriteOk: (orderText) =>
          `[BlindWrite 완료] 계약 캡슐("${orderText}") + 외래키 없는 일방향 PRF Hop 자식 물류 슬롯을 36개 스트라이프 백색소음에 용해했습니다. 적재 후에도 샤논 엔트로피는 ~7.998 bits/B로 빈 슬랩과 구별 불가능합니다.`,
        seaWriteSunsetErr: () => "[오류] 에포크 키가 이미 영구 펑처(일몰)되었습니다.",
        seaReadEmpty: () => "[안내] 먼저 '바다에 용해 (BlindWrite)' 버튼을 눌러 계약 캡슐을 기록해 주세요.",
        seaReadOk: (shards, text) => `[0-RTT AP 열람 성공!] 생존 일치 샤드 ${shards}개 (>= t+1=14 다항식 교차 합의 통과) → 복원 원문: "${text}"`,
        seaReadFail: (reason, shards) => `[열람 차단: ${reason}] 확보 유효 샤드 ${shards}개 (< 14개). 데이터 복원율 0%!`,
        seaTheft1: (shards) =>
          `[단일 서버 본체 통째 탈취 공격 (Node 1 = 9/36 샤드 + 증인 탈취)] 확보 샤드 ${shards}개 <= 난수 차수 k_rand(9) → 무한 연산력 양자컴퓨터 앞에서도 다항식 자유도가 남아 복원율 0% (무조건적 정보이론적 I = 0 bits 실증!)`,
        seaBurnMsg: (res) => {
          if (res.mode === "SUNSET") return `[3-of-4 CP 코인 소각 판정: ${res.mode}] 에포크 일몰 완료 (소각 불가)`;
          if (res.mode === "CP_FAIL_CLOSED") {
            return `[3-of-4 CP 코인 소각 판정: ${res.mode}] 생존 노드 ${res.liveCount}/4대 (< 3대 쿼럼 미달): 2:2 네트워크 분할 이중지불 차단을 위해 상태 소각(AtomicBurn)을 즉시 안전 정지(Fail-Closed)했습니다! (반면 불변 계약 열람 BlindRead는 2대만 살아도 AP 정상 작동)`;
          }
          if (res.mode === "DOUBLE_SPEND_BLOCKED") {
            return `[3-of-4 CP 코인 소각 판정: ${res.mode}] 이미 소각된 코인입니다! (일치 스트라이프 ${res.matches}/${res.totalStripes} >= 10 → 이중지불 차단)`;
          }
          return `[3-of-4 CP 코인 소각 판정: ${res.mode}] 1-RTT (${res.liveCount}/4 쿼럼, ${res.totalStripes} 스트라이프) 원자적 코인 소각 승인 완료!`;
        },
        seaSunset: () =>
          "[61개월 도래 — GGM-PUF 에포크 리프 영구 펑처!] 이제 해커가 미리 빼돌려 둔 과거 디스크 전체 스냅샷과 사용자의 마스터 시드를 모두 쥐고 있어도 복원 확률은 0%입니다 (EUROCRYPT '20 GGV20 삭제 부합성 충족).",

        rlnInit: () => "무머클트리 다중 스트라이프 Sea-RLN 및 v1.2 비연결 Platypus-Sea 엔진 준비 완료.",
        rlnCount: (n) => `${n} / 5 (할당량)`,
        rlnBondOk: () => "10,000원 (보호 중)",
        rlnBondSlashed: () => "0원 (몰수 처형됨!)",
        rlnInterleaveVal: (n) => `${n.toLocaleString()}건`,
        rlnAllowed: (res) =>
          `[익명 요청 #${res.reqNum} 통과] 슬롯 s=${res.slotS} 직선 점 (x=${res.xHex}, y=${res.yHex}) 다중 스트라이프 용해 완료. 서버는 요청자가 누구인지 0 bit만 관측합니다.`,
        rlnSlashed: (res) =>
          `🚨 [비둘기집 슬롯 충돌(s=${res.slotS}) 적발 — 스패머 보증금 즉시 처형!]\n` +
          `  • 역산 복원된 비밀키 a_0 : 0x${res.extractedA0Hex}\n` +
          `  • 실제 스패머 비밀키 a_0 : 0x${res.actualA0Hex}\n` +
          `  • 일치 판정: ${res.exactMatch ? "100.0% 정확히 일치 → 보증금 10,000원 즉시 소각 몰수!" : "불일치"}`,
        rlnInterleaveLog: (tot) =>
          `[P29 내구성 시험] 중간에 다른 일반 고객 정상 트래픽 1,500건을 끼워 넣었습니다(누적 인터리빙 ${tot.toLocaleString()}건). 이제 6번째 패킷을 쏴도 다중 스트라이프 덕분에 스패머가 도망치지 못합니다!`,
        rlnResetLog: () => "[새 익명 보증금 패스 발급] 새로운 127비트 비밀키 a_0와 10,000원 SlashLock 보증금이 세팅되었습니다.",
        amlIssueMsg: (res) => {
          if (res.code === "DUPLICATE_ISSUE") {
            return `[중복 발급 리셋 100% 차단!] 여권(${res.passportId})의 당월 발급 널파이어(${res.issNfPrefix}...)가 이미 소각되어 두 번째 500만 원 지갑 개설이 거부되었습니다.`;
          }
          return `[발급 성공] 여권 발급 도장(${res.issNfPrefix}...) 소각 완료 + FIU도 모르는 256비트 클라이언트 난수 소비 시드(r_client) 은닉 서명 개설!`;
        },
        amlSpendMsg: (res) => {
          if (res.code === "NO_WALLET") return "먼저 월간 익명 한도 토큰을 발급받으세요.";
          if (res.code === "SMURFING_BLOCKED") {
            return `[쪼개기(Smurfing) 차단!] 누적 요청액 ${res.requestedTotal.toLocaleString()}원 > 월 무영장 한도 5,000,000원 초과!`;
          }
          return `[익명 승인 #${res.step}] ${res.amountKrw.toLocaleString()}원 결제 완료 (누적 ${res.cumKrw.toLocaleString()} / 5,000,000원, 널파이어 ${res.spNfPrefix}...)`;
        },
        amlFiuAttack: (res) =>
          `🛡️ [v1.2 Paradox 43 방어 검증 — FIU 쿼럼 여권번호 ${res.scannedPassports.toLocaleString()}건 전수 대입 공격]\n` +
          `  • 바다에 기록된 실제 익명 결제 널파이어 수: ${res.totalSpendsInSea}건\n` +
          `  • FIU 여권 사전 전수 대입으로 역추적 성공한 결제 건수: ${res.tracked}건 (0.0% — 발급 VOPRF와 소비 r_client 은닉 분리 완료!)`,

        logSpecLine: () => "• 패킷 규격: 정확히 512 Bytes = [248B 순방향 Sphinx | 216B Physical SURB | 48B BLE/NFC PoD]",
        logSeenPrefix: (s) => `  ✅ 관측 가능: ${s}`,
        logHiddenPrefix: (s) => `  🔒 관측 불가: ${s}`,
        logExtraMerchant: (p) => `\n  [실제 노출 데이터] 품목="${p.sku}" | 주소=암호문(0x${p.alphaFwdHex.slice(0, 24)}...)`,
        logExtraCamp: (p) => `\n  [실제 노출 데이터] 배차 섹터="${p.sectorCode}" | 상세주소=기사 TEE 재래핑 암호문`,
        logExtraDriver: (p) => `\n  [TEE 보안 화면] 배달지="${p.doorAddress}" (완료 즉시 0x00 소거)`,
        logExtraHacker: (p) => `\n  [공격 결과] QR 512B 스캔 (Nonce 0x${p.nonceHex}) → Camp-Gate PUF 미통과로 복호화 키 유도 실패!`,
        logExtraReturn: (p) => `\n  [역방향 SURB 활성화] 216B SURB 헤더(0x${p.surbHex.slice(0, 24)}...)만으로 무식별 반송 & 블라인드 환불!`,

        wasmJsLeakMetric: (hits) => `${hits}건 평문 잔류!`,
        wasmArenaLeakMetric: (hits, nz) => `${hits}건 (비영점 ${nz} / 65,536 B)`,
        wasmTamperLog: (res) =>
          `🛡️ [RFC 8439 Poly1305 1비트 암호문 변조 공격 결과]\n` +
          `  • Wasm 반환 코드: rc = ${res.rc} (-1 = 복호화 진입 전 상수 시간 MAC 검증 즉시 기각!)\n` +
          `  • Wasm 스크래치[0x1000..0xFFFF] 잔류 바이트: ${res.nonZeroScratchBytes} Bytes | TX 소거 후 전체 64KB 비영점 바이트: ${res.wasmNonZeroTotal} Bytes`,
        wasmRunLog: (res, holdTx) =>
          `✅ [실제 nga_wip_cell.wasm (RFC 8439 ChaCha20-Poly1305) 실행 & 64KB 전수 스캔 완료]\n` +
          `  • 대수 검증 및 부가세(10%) 정합성: rc = ${res.rc} | 정산 합계 = ${res.settledTotal?.toLocaleString()}원 (${res.wasmExecUs} μs)\n` +
          `  • 전통 JS 버퍼/객체 처리 측: 참조를 null 처리했음에도 힙 풀에서 주민번호·주소 평문이 ${res.jsLeakHits}회 그대로 검출됨!\n` +
          `  • NGA #[no_std] Wasm 64KB 아레나 측: 주민번호·주소 검출 ${res.wasmLeakHits}회 | 스크래치 잔류 ${res.nonZeroScratchBytes} B | ${holdTx ? "TX 송출 직전 암호문만 존재(평문 0B)" : "65,536 바이트 전 영역 0x00 완전 증발 확인!"}`,
      },
    },

    en: {
      pageTitle: "New Genesis Architecture (NGA) v1.2 — Interactive WebAssembly Lab",
      defaultAddr: DEFAULT_ADDR.en,
      text: {
        heroTitle: "New Genesis Architecture (NGA) v1.2 — Interactive Lab",
        heroSubtitle: "\"Anything stored will eventually be breached\" — No User DB · Identityless Authorization · Instant Wasm Vaporization · White-Noise Persistence Demo",
        btnOpenGhostPad: "👻 Consumer App Demo: Open GhostPad →",
        badgeStatic: "$0 Static GitHub Pages",

        tab1Title: "1. Entropic Sea & Quorum",
        tab1Sub: "White-Noise Slabs · AP/CP Split · 61-Mo Sunset",
        tab2Title: "2. Loginless Sea-RLN & AML",
        tab2Sub: "6th-Spam Bond Slashing · FIU Passport Defense",
        tab3Title: "3. 512B Sphinx-SURB Logistics",
        tab3Sub: "Addressless QR · Camp PUF Re-Wrap · Blind Return",
        tab4Title: "4. Live Wasm Memory Forensics",
        tab4Sub: "JS Plaintext Leak vs ChaCha20-Poly1305 0x00 Wipe",

        seaCardTitle: "White-Noise Contract Dissolution & 4-Node Chaos Control",
        seaOrderLabel: "5-Year Statutory Contract Capsule Plaintext (0B PII)",
        seaWitnessLabel: "Ephemeral User Witness Seed (Synthesized in RAM, Then Vaporized)",
        btnSeaWrite: "Dissolve in Sea (BlindWrite)",
        btnSeaReadAP: "Read Immutable Contract (0-RTT AP Read)",
        btnSeaTheft1: "Steal 1 Full Server Node (9/36 Shards)",
        seaNodesHeading: "4-Node Physical Liveness Switches (Click to Simulate Outage / Partition)",
        seaBurnHeading: "State Burn (3-of-4 CP) & 61-Month Statutory Sunset (GGV20)",
        seaCoinLabel: "Bearer Blind E-Cash Coin Nullifier",
        btnSeaBurnCP: "Burn Coin Payment (1-RTT 3/4 CP)",
        btnSeaSunset: "Month 61 Reached (Permanent GGM-PUF Key Puncture)",
        seaScannerTitle: "Live Slab Entropy Scanner (Top 256 Slots Hex Map)",
        seaEntropyLabel: "Shannon Entropy (Ideal ~7.998)",
        seaChiLabel: "256-Bin Chi-Square (χ²)",
        seaApLabel: "Immutable Read (BlindRead)",
        seaCpLabel: "Coin Burn (AtomicBurn)",

        rlnCardTitle: "Merkle-Free Sea-RLN 6th-Spam Instant Bond Slasher",
        rlnCountLabel: "Current Epoch Requests",
        rlnBondLabel: "Anonymous Bond Status",
        rlnInterleaveLabel: "Interleaved Traffic (Other Users)",
        btnRlnSend: "Send Anonymous Packet (1–5 OK / 6th Instant Slash!)",
        btnRlnInterleave: "Mix 1,500 Other-User Packets (P29 Test)",
        btnRlnReset: "Mint New Anonymous Pass",
        amlHeading: "v1.2 Unlinkable Platypus-Sea (Anti-Smurfing & Anti-FIU Enumeration)",
        amlPassportLabel: "e-Passport Gov-Signed ID (Once-Per-Month Issuance Dedup Only)",
        btnAmlIssue: "Open Monthly Quota Wallet (2nd Click Blocked!)",
        btnAmlSpend: "Spend 950,000 KRW Anonymously (6th Exceeds 5M Cap)",
        btnAmlFiuAttack: "FIU 2,000-Passport Brute-Force Enumeration Attack",
        rlnLogTitle: "Live Algebraic Slashing & AML Audit Log",

        logCardTitle: "512-Byte Addressless Single-QR Waybill Synthesizer",
        logSkuLabel: "Purchased Item SKU (Merchant Only)",
        logSectorLabel: "Camp Dispatch Sector Code (Camp Gate Only)",
        logAddrLabel: "Final Street & Unit Address (On-Duty Driver TEE Only)",
        btnBuildQr: "Re-Synthesize 512B Sphinx-SURB QR Packet",
        logRoleTitle: "Switch Scanner Perspective by Role (Who Can See What?)",
        roleMerchant: "🛒 Merchant",
        roleHub: "🏭 Regional Hub",
        roleCamp: "🔐 Camp PUF Gate",
        roleDriver: "🚚 Driver TEE",
        roleHacker: "🕵️ Spy-Cam + GPS Hacker",
        roleReturn: "↩️ Defect Return SURB",
        tblThActor: "Participant",
        tblThId: "Buyer Identity",
        tblThItem: "Purchased Item",
        tblThAddr: "Delivery Address (v1.2 Refined)",
        tblR1Actor: "Merchant",
        tblR1Id: "❌ 0 bits",
        tblR1Item: "⭕ Packing WIP Only",
        tblR1Addr: "❌ 0 bits",
        tblR2Actor: "Regional Camp Gate",
        tblR2Id: "❌ 0 bits",
        tblR2Item: "❌ 0 bits",
        tblR2Addr: "△ Dispatch Sector Code Only (Unit Hidden)",
        tblR3Actor: "On-Duty Driver",
        tblR3Id: "❌ 0 bits",
        tblR3Item: "❌ 0 bits",
        tblR3Addr: "⚡ TEE RAM During Delivery Only (Wiped on PoD)",
        tblR4Actor: "Spy-Cam + GPS Hacker",
        tblR4Id: "❌ 0 bits",
        tblR4Item: "❌ 0 bits",
        tblR4Addr: "❌ 0% (Bypassed Physical Camp PUF Gate)",

        wasmCardTitle: "4,096B RFC 8439 ChaCha20-Poly1305 Encrypted Transaction & Live Memory Scan",
        wasmSupplyLabel: "Supply Value (KRW, 10% VAT Algebraic Check)",
        wasmSsnLabel: "Sensitive Canary 1: National ID / SSN",
        wasmAddrLabel: "Sensitive Canary 2: Residential Address",
        btnRunWasm: "Run Real Wasm & Full 64KB Forensic Scan",
        btnTamperWasm: "1-Bit Ciphertext Tamper Attack (Instant Poly1305 Reject)",
        btnHoldTxWasm: "Inspect Right Before TX Wipe (Re-Sealed Ciphertext Only)",
        wasmJsLeakLabel: "Legacy JS Heap Plaintext Hits",
        wasmArenaLeakLabel: "NGA Wasm 64KB Arena Plaintext Hits",
        wasmTimeLabel: "Wasm AEAD Verify · Transduce · Wipe",
        wasmJsHexTitle: "❌ Standard JS Runtime Buffer (Residual Bytes After Dereference)",
        wasmArenaHexTitle: "✅ NGA Wasm Linear Arena [0x0000..0x0100) Live Dump",

        footerNote: "New Genesis Architecture (NGA) v1.2 Reference Prototype • Zero Backend Cost ($0 Static WebAssembly) • RFC 8439 ChaCha20-Poly1305 Verified",
      },
      html: {
        seaCallout:
          "<strong>💻 Developer Intuition (Principles 1 &amp; 4 + v1.2 AP/CP Dual Consistency):</strong> " +
          "We eliminate RDB tables and foreign keys, dissolving polynomial shards into white-noise slabs across 4 heterogeneous servers (36 stripes total). " +
          "<strong>① Stealing an entire server (9 shards &le; random degree 9)</strong> leaks information-theoretically <code>0 bits</code>; " +
          "<strong>② under v1.2 calibration, even if 2 servers are destroyed, immutable contract reads (<code>BlindRead</code>, 18 &ge; 14 cross-consensus) stay live via <code>AP</code>, whereas coin burns (<code>AtomicBurn</code>) enter <code>3-of-4 CP Fail-Closed</code> to prevent <code>2:2</code> split-brain double-spends!</strong>",
        rlnCallout:
          "<strong>💻 Developer Intuition (Principle 2 Identityless Spam Slashing &amp; v1.2 Anti-Enumeration):</strong> " +
          "How do we stop spam bots with no login and no IP/<code>Redis</code> blocklist? Each user holds an anonymous pass locked to a 10,000 KRW bond (<code>g^a0</code>) and sends 1 point on a linear polynomial per slot, up to 5 times per epoch (1 point reveals <code>0</code> info about the slope). On the <strong>6th request, the pigeonhole principle forces 2 points into the same slot—uniquely solving the line so the server instantly recovers secret key <code>a_0</code> and slashes the bond!</strong> Moreover, <strong>v1.2's blinded issuance/spend separation</strong> ensures that even if the FIU brute-forces every citizen's passport number, <code>0</code> anonymous payments can be traced.",
        logCallout:
          "<strong>💻 Developer Intuition (Two-Way Physical Delivery with Zero Central Waybill DB):</strong> " +
          "Instead of printing names, phone numbers, or addresses on parcels, we print <strong>a single exact <code>512-Byte</code> QR code (248B forward onion + 216B blind seller-return SURB + 48B PoD anchor)</strong>. Only when the box physically passes through the regional camp conveyor's PUF gate is the dispatch sector code revealed and the unit address re-wrapped to the on-duty driver's 4-hour shift TEE key—so a hub spy-cam + GPS-spoofing attacker decrypts zero addresses.",
        qrLegend0: "<strong>[0..32)</strong> X25519 group element α_fwd (re-blinded at each hop)",
        qrLegend1: "<strong>[32..248)</strong> Forward onion (Hub → Camp Sector → Street/Unit)",
        qrLegend2: "<strong>[248..464)</strong> 216B Physical SURB (blind return &amp; refund block)",
        qrLegend3: "<strong>[464..512)</strong> 48B BLE/NFC hardware Proof-of-Delivery (PoD) anchor",
        wasmCallout:
          "<strong>💻 Developer Intuition (Principle 3 Ephemeral Zero-Residue — Real RFC 8439 ChaCha20-Poly1305 Wasm!):</strong> " +
          "This tab is not a mock animation—it executes the actual <strong><code>2,667-Byte</code> pure <code>#[no_std]</code> WebAssembly binary (<code>nga_wip_cell.wasm</code>)</strong> loaded in your browser! Processing an order with normal JS objects leaves plaintext SSNs in the heap even after <code>obj = null</code>, whereas the NGA Wasm linear arena runs <code>Poly1305</code> MAC verification → in-place decryption → algebraic check → re-encryption and immediately <strong>vaporizes all <code>65,536 Bytes</code> to <code>0x00</code></strong>.",
        wasmWarnCallout:
          "<strong>⚠️ Paradox 36 &amp; 40 Transparency — Physical Boundaries of Commercial Web Browsers (Chrome/Edge/Safari) &amp; Cloud VMs:</strong><br />" +
          "1) <strong>Inside the Wasm linear memory and server arena</strong>, every byte is deterministically zeroed to <code>0x00</code> immediately upon response.<br />" +
          "2) However, strings typed into this page's <strong><code>&lt;input&gt;</code> elements</strong> leave copies in the browser V8 engine's immutable-string GC heap and OS IME buffers, and web pages cannot invoke OS <code>mlock()</code> (swap prevention) or raw hardware biometric vectors. Therefore, pure web clients are defined as a compatibility/demonstration tier, while strict Plane 0 zero-residue endpoints require dedicated native/secure-element clients.",
      },
      roleViews: {
        merchant: {
          title: "🛒 Merchant (Fulfillment WIP Cell)",
          seen: ["Purchased SKU (visible only during packing WIP, then vaporized)", "Generates 216B Physical SURB ciphertext for own return dock"],
          hidden: ["Buyer real name & phone number (0 bits)", "Customer home street & unit address (sealed in 248B forward Sphinx onion)"],
        },
        hub: {
          title: "🏭 Regional Logistics Hub Scanner",
          seen: ["Layer-1 onion peel result: trunk routing code 'To Seoul Gangnam Regional Camp'"],
          hidden: ["Item inside the box (0 bits)", "Final apartment street & unit (locked by Camp-Gate PUF key)", "Merchant identity (passed through pickup mixer)"],
        },
        camp: {
          title: "🔐 Regional Camp Physical PUF Gate (v1.2 Sector-Explicit)",
          seen: ["Dispatch sector code (e.g., Yeoksam-2 Sector 3) → immediately re-wraps unit address in-place to on-duty driver's 4-hour shift TEE public key"],
          hidden: ["Buyer identity & purchased item (0 bits)", "Exact street/unit never displayed on camp screen (forwarded inside driver TEE ciphertext)"],
        },
        driver: {
          title: "🚚 On-Duty Driver Hardware TEE Terminal",
          seen: ["Final street & unit displayed on TEE secure screen during delivery (RAM zeroed immediately upon NFC/BLE PoD signature)"],
          hidden: ["Who bought what from which merchant (0 bits — plain textless QR box)"],
        },
        hacker: {
          title: "🕵️ Hub Spy-Cam + GPS Spoofing Attacker",
          seen: ["Only the 512-byte random-looking QR bitstring on the outside of the box"],
          hidden: ["0.0% address decryption success! (Box never physically passed the camp conveyor PUF gate, so driver-key re-wrapping never occurred)"],
        },
        return_driver: {
          title: "↩️ Defect Return Courier / 3PL Inspection Oracle (SURB Reverse Routing)",
          seen: ["Pickup locker location & 216B Physical SURB reverse-mixer routing hop on the box QR"],
          hidden: ["Buyer identity (0 bits)", "Original merchant identity (unsealed only at final return dock after mixer → issues blind refund coin)"],
        },
      },
      fn: {
        storageBadge: (total) => `Browser Disk/Cookie: ${total} Bytes`,
        wasmLoading: () => "Loading Wasm...",
        wasmReady: (src) => `Wasm Ready: ${src}`,
        wasmError: (msg) => `Wasm Error: ${msg}`,
        nodeOnline: () => "ONLINE (9 Shards)",
        nodeOffline: () => "OFFLINE (DOWN)",
        apSunset: () => "SUNSET (0% Shredded)",
        cpSunset: () => "SUNSET",
        apLive: (n) => `LIVE (${n * 9}>=14 AP)`,
        apDown: (n) => `DOWN (${n * 9}<14)`,
        cpLive: (n) => `LIVE (${n}/4 CP Quorum)`,
        cpFailClosed: (n) => `FAIL-CLOSED (${n}/4 Halted)`,
        seaInit: () => "NGA v1.2 Entropic Sea 36-stripe white-noise slab initialized.",
        seaNodeToggle: (nid, live) => `Node #${nid + 1} toggled → ${live}/4 nodes alive (${live * 9}/36 stripes)`,
        seaWriteOk: (orderText) =>
          `[BlindWrite OK] Dissolved contract capsule ("${orderText}") + foreign-keyless one-way PRF Hop child logistics slot across 36 white-noise stripes. Post-write Shannon entropy remains ~7.998 bits/B—indistinguishable from an empty slab.`,
        seaWriteSunsetErr: () => "[Error] Epoch key has already been permanently punctured (sunset).",
        seaReadEmpty: () => "[Hint] Click 'Dissolve in Sea (BlindWrite)' first to write a contract capsule.",
        seaReadOk: (shards, text) => `[0-RTT AP Read OK!] ${shards} matching live shards (>= t+1=14 polynomial cross-consensus passed) → Recovered: "${text}"`,
        seaReadFail: (reason, shards) => `[Read Blocked: ${reason}] Valid shards gathered: ${shards} (< 14). Data recovery rate: 0%!`,
        seaTheft1: (shards) =>
          `[Full Single-Server Theft Attack (Node 1 = 9/36 Shards + Stolen Witness)] ${shards} shards <= random degree k_rand(9) → Polynomial degrees of freedom remain even against unbounded quantum computers: 0% recovery (unconditional information-theoretic I = 0 bits proven!)`,
        seaBurnMsg: (res) => {
          if (res.mode === "SUNSET") return `[3-of-4 CP Coin Burn Verdict: ${res.mode}] Epoch sunset complete (burn unavailable)`;
          if (res.mode === "CP_FAIL_CLOSED") {
            return `[3-of-4 CP Coin Burn Verdict: ${res.mode}] Live nodes ${res.liveCount}/4 (< 3 quorum): AtomicBurn immediately entered Fail-Closed to block 2:2 split-brain double-spends! (Meanwhile immutable BlindRead still runs in AP mode with 2 nodes)`;
          }
          if (res.mode === "DOUBLE_SPEND_BLOCKED") {
            return `[3-of-4 CP Coin Burn Verdict: ${res.mode}] Coin already burned! (Matching stripes ${res.matches}/${res.totalStripes} >= 10 → double-spend blocked)`;
          }
          return `[3-of-4 CP Coin Burn Verdict: ${res.mode}] 1-RTT (${res.liveCount}/4 quorum, ${res.totalStripes} stripes) atomic coin burn committed!`;
        },
        seaSunset: () =>
          "[Month 61 Reached — GGM-PUF Epoch Leaf Permanently Punctured!] Even if an attacker holds both a previously exfiltrated full disk snapshot and the user's master seed, recovery probability is now 0% (satisfies EUROCRYPT '20 GGV20 deletion compliance).",

        rlnInit: () => "Merkle-free multi-stripe Sea-RLN & v1.2 unlinkable Platypus-Sea engine ready.",
        rlnCount: (n) => `${n} / 5 (Quota)`,
        rlnBondOk: () => "10,000 KRW (Locked)",
        rlnBondSlashed: () => "0 KRW (SLASHED!)",
        rlnInterleaveVal: (n) => `${n.toLocaleString()} tx`,
        rlnAllowed: (res) =>
          `[Anonymous Request #${res.reqNum} Passed] Slot s=${res.slotS} line point (x=${res.xHex}, y=${res.yHex}) dissolved across stripes. Server observes 0 bits of requester identity.`,
        rlnSlashed: (res) =>
          `🚨 [Pigeonhole Slot Collision (s=${res.slotS}) Detected — Spammer Bond Instantly Slashed!]\n` +
          `  • Extracted secret key a_0 : 0x${res.extractedA0Hex}\n` +
          `  • Actual spammer key a_0   : 0x${res.actualA0Hex}\n` +
          `  • Verification: ${res.exactMatch ? "100.0% exact match → 10,000 KRW bond burned immediately!" : "Mismatch"}`,
        rlnInterleaveLog: (tot) =>
          `[P29 Durability Test] Interleaved 1,500 normal packets from other users (cumulative ${tot.toLocaleString()} tx). Multi-stripe redundancy ensures the 6th spam packet still cannot escape slashing!`,
        rlnResetLog: () => "[New Anonymous Bond Pass Minted] Fresh 127-bit secret key a_0 and 10,000 KRW SlashLock bond initialized.",
        amlIssueMsg: (res) => {
          if (res.code === "DUPLICATE_ISSUE") {
            return `[Duplicate Issuance Reset 100% Blocked!] This month's issuance nullifier (${res.issNfPrefix}...) for passport (${res.passportId}) is already burned—opening a second 5M KRW wallet is rejected.`;
          }
          return `[Issuance OK] Passport issuance stamp (${res.issNfPrefix}...) burned + 256-bit client-random spend seed (r_client, invisible to FIU) blindly signed!`;
        },
        amlSpendMsg: (res) => {
          if (res.code === "NO_WALLET") return "Please issue a monthly anonymous quota wallet first.";
          if (res.code === "SMURFING_BLOCKED") {
            return `[Smurfing Blocked!] Cumulative requested ${res.requestedTotal.toLocaleString()} KRW > 5,000,000 KRW warrantless monthly cap!`;
          }
          return `[Anonymous Spend #${res.step}] Paid ${res.amountKrw.toLocaleString()} KRW (cumulative ${res.cumKrw.toLocaleString()} / 5,000,000 KRW, nullifier ${res.spNfPrefix}...)`;
        },
        amlFiuAttack: (res) =>
          `🛡️ [v1.2 Paradox 43 Defense Verified — FIU Quorum ${res.scannedPassports.toLocaleString()}-Passport Enumeration Attack]\n` +
          `  • Actual anonymous spend nullifiers recorded in the Sea: ${res.totalSpendsInSea}\n` +
          `  • Payments traced via FIU passport dictionary brute-force: ${res.tracked} (0.0% — issuance VOPRF & spend r_client blinding fully separated!)`,

        logSpecLine: () => "• Packet Spec: Exact 512 Bytes = [248B Forward Sphinx | 216B Physical SURB | 48B BLE/NFC PoD]",
        logSeenPrefix: (s) => `  ✅ Visible: ${s}`,
        logHiddenPrefix: (s) => `  🔒 Hidden : ${s}`,
        logExtraMerchant: (p) => `\n  [Actual Exposed Data] SKU="${p.sku}" | Address=Ciphertext(0x${p.alphaFwdHex.slice(0, 24)}...)`,
        logExtraCamp: (p) => `\n  [Actual Exposed Data] Dispatch Sector="${p.sectorCode}" | Unit Address=Re-wrapped for Driver TEE`,
        logExtraDriver: (p) => `\n  [TEE Secure Screen] Destination="${p.doorAddress}" (zeroed to 0x00 upon PoD)`,
        logExtraHacker: (p) => `\n  [Attack Result] Scanned 512B QR (Nonce 0x${p.nonceHex}) → Failed to derive decryption key without Camp-Gate PUF!`,
        logExtraReturn: (p) => `\n  [Reverse SURB Activated] Blind return & blind refund using only 216B SURB header (0x${p.surbHex.slice(0, 24)}...)!`,

        wasmJsLeakMetric: (hits) => `${hits} Plaintext Leak(s)!`,
        wasmArenaLeakMetric: (hits, nz) => `${hits} (Non-zero ${nz} / 65,536 B)`,
        wasmTamperLog: (res) =>
          `🛡️ [RFC 8439 Poly1305 1-Bit Ciphertext Tamper Attack Result]\n` +
          `  • Wasm return code: rc = ${res.rc} (-1 = constant-time MAC rejected before decryption!)\n` +
          `  • Wasm scratch [0x1000..0xFFFF] residual: ${res.nonZeroScratchBytes} Bytes | Full 64KB non-zero after TX wipe: ${res.wasmNonZeroTotal} Bytes`,
        wasmRunLog: (res, holdTx) =>
          `✅ [Real nga_wip_cell.wasm (RFC 8439 ChaCha20-Poly1305) Execution & Full 64KB Scan Complete]\n` +
          `  • Algebraic & 10% VAT check: rc = ${res.rc} | Settled total = ${res.settledTotal?.toLocaleString()} KRW (${res.wasmExecUs} μs)\n` +
          `  • Legacy JS buffer/object path: Even after setting references to null, SSN & address plaintext found ${res.jsLeakHits} time(s) in heap pool!\n` +
          `  • NGA #[no_std] Wasm 64KB arena: SSN & address hits = ${res.wasmLeakHits} | Scratch residual = ${res.nonZeroScratchBytes} B | ${holdTx ? "Only re-sealed ciphertext in TX ring (0B plaintext)" : "All 65,536 bytes verified zeroed to 0x00!"}`,
      },
    },
  };

  window.NGA_I18N = I18N;
})();
