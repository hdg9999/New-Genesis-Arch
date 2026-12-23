/**
 * GhostPad (유령 메모장) — Clean Notepad UI + Side Menu & Help Modal Localization
 */
(function () {
  "use strict";

  window.GHOSTPAD_I18N = {
    ko: {
      pageTitle: "유령 메모장 (GhostPad)",
      brandTitle: "유령 메모장",
      btnMenuTitle: "메뉴 열기",
      btnHelpTitle: "도움말 및 해커의 시선 보기",

      // Exact warning message requested for the main screen
      demoNotice:
        "서버·회원DB 없이 GitHub Pages만으로 실제 동작하는 아키텍처 홍보용 프로토타입입니다. 정식 상용 보관 서비스가 아니므로 실제 민감 개인정보나 중요 자산 입력은 삼가주세요.",

      // Main Notepad Panel
      witnessLabel: "기억 열쇠",
      witnessPlaceholder: "메모를 꺼내거나 저장할 나만의 문구 입력 (예: 오늘의 일기)",
      btnUnlockOpen: "열기",
      btnMaskWitnessTitle: "열쇠 문구 가리기 / 보이기",

      lockedCurtainTitle: "잠금됨 (화면·작업 메모리 증발 완료)",
      lockedCurtainDesc: "기억 열쇠를 입력하고 [열기]를 누르거나, 아래 버튼을 눌러 새 메모를 작성하세요.",
      btnNewBlankNote: "빈 메모장 열기",

      editorPlaceholder: "메모를 입력하세요...",

      btnSaveSea: "저장",
      btnVaporizeLock: "잠금",
      btnDissolveDelete: "삭제",

      autoLockLabel: "자동 증발",
      autoLock30: "30초 미입력",
      autoLock60: "1분 미입력",
      autoLock180: "3분 미입력",
      autoLockOff: "끄기",
      tabBlurLockLabel: "탭 전환 시 즉시 증발",

      persistToggleLabel: "브라우저에 바다(.sea) 유지",
      btnExportSea: ".sea 내보내기",
      btnImportSea: ".sea 불러오기",
      btnResetSea: "초기화",

      // Side Menu (Drawer)
      sideMenuTitle: "메뉴",
      sideSectionTest: "데모 데이터",
      btnSetupTestMemos: "🧪 테스트 메모 세팅",
      sideTestDesc: "예시 메모 2개('장보기 메모', '깜짝 파티 계획')를 백색소음 바다에 심고 불러옵니다.",
      sideTestListTitle: "세팅된 테스트 메모 바로 열기",
      preset1Btn: "🛒 장보기 메모 (겉메모)",
      preset2Btn: "🎂 깜짝 파티 계획 (숨긴 메모)",
      preset3Btn: "✨ 새 문구 (빈 좌표 체험)",
      preset1Phrase: "장보기 메모",
      preset2Phrase: "깜짝 파티 계획",
      randomPhrases: ["주말 영화 리스트", "제주도 맛집 메모", "새벽 아이디어 노트", "독서 밑줄 기록"],

      sideSectionInspect: "원리 & 보안 검증",
      sideBtnOpenGuide: "❓ 소름 돋는 체감 코스 · 도움말",
      sideBtnOpenXray: "🕵️ 해커의 시선 (실시간 X-Ray)",
      sideLinkTechLab: "🔬 개발자용 NGA v1.2 실습실 이동",

      // Help & Hacker X-Ray Popup Modal
      modalTitle: "유령 메모장 원리 & 해커의 시선",
      modalTabGuide: "✨ 체감 코스 & 도움말",
      modalTabXray: "🕵️ 해커의 시선 (X-Ray)",
      modalTabCompare: "😱 일반 메모장과 비교",

      guideIntroTitle: "왜 회원가입도, 메모 목록도, '틀린 비밀번호'도 없나요?",
      guideIntroDesc:
        "기존 메모장은 서버나 파일 안에 '누가 몇 개의 메모를 저장했는지'와 '비밀번호가 맞는지 틀리는지'를 기록해 둡니다. 그래서 해킹당하면 메모 개수와 구조가 전부 노출되고 무차별 대입 공격의 표적이 됩니다.\n\n유령 메모장(NGA v1.2)은 고정 크기(1.00 MB) 백색소음 바다 속에 메모를 64개 조각으로 흩뿌려 녹이고, 작업 직후 메모리(64KB Wasm)를 0x00으로 즉시 증발시킵니다.",

      guideCourseTitle: "⚡ 15초 만에 체감하는 3단계 코스",
      guideStep1:
        "<b>1단계 (겉메모 열기):</b> 좌측 메뉴(☰)의 <b>[테스트 메모 세팅]</b>을 누르면 평범한 <code>장보기 메모</code>가 열립니다. 누군가 강제로 메모장을 열라고 해도 이것만 보여주면 됩니다.",
      guideStep2:
        "<b>2단계 (숨긴 메모 열기):</b> 기억 열쇠에 <code>깜짝 파티 계획</code>을 입력해 열어보세요. 똑같은 1MB 소음 파일 속에 두 번째 비밀 메모가 숨어 있었다는 사실은 그 누구도 증명할 수 없습니다.",
      guideStep3:
        "<b>3단계 (틀린 비밀번호가 없는 세계 & 즉시 증발):</b> 아무 새 문구나 입력해 보세요. '비밀번호 오류' 대신 새 빈 종이가 열립니다. 작성 후 <b>[잠금]</b>을 누르면 화면과 작업 메모리가 흔적 없이 소각됩니다.",
      btnRunTestFromModal: "🧪 지금 테스트 메모 세팅하고 바로 체험하기",

      // Modal Tab 2: Hacker X-Ray
      xraySubtitle: "지금 당장 해커가 이 앱의 저장소와 작업 메모리를 통째로 훔쳤을 때 보이는 실제 데이터입니다.",
      canvasTitle: "실시간 1.00 MB 백색소음 바다 (실제 저장 바이트)",
      canvasBadgeFixed: "1,048,576 Bytes 고정",
      canvasCaptionIdle:
        "TV 노이즈처럼 보이는 이 정사각형이 실제 저장소의 진짜 바이트입니다. 빈 공간과 암호화된 메모가 수학적으로 구분되지 않습니다.",
      canvasCaptionScatter:
        "⚡ 방금 다룬 메모가 한곳에 뭉치지 않고 1.00 MB 바다 전역의 64개 미세 조각(청록색 점)으로 흩어져 녹아들었습니다!",

      mSizeLabel: "해커가 훔친 파일 크기",
      mSizeSub: "메모를 추가·삭제해도 단 1바이트도 안 변함",
      mCountLabel: "해커가 알아낸 메모 개수",
      mCountVal: "❓ 판별 불가",
      mCountSub: "0개인지 100개인지 증명 자체가 불가능",
      mPlainLabel: "저장소 내 평문 글자 노출",
      mPurityLabel: "백색소음 순도 (엔트로피)",

      wasmBoxTitle: "⚡ 초단기 휘발 작업 메모리 (64 KB Wasm 아레나)",
      btnRunAttack: "🔬 해커 메모리 스캔 & 1비트 위조 해킹 실험하기",
      wasmHexCaption: "실제 Wasm 선형 메모리 [0x0000..0x0020) 실시간 바이트:",

      // Modal Tab 3: Comparison & Honesty
      normalCompareTitle: "일반 클라우드·암호화 메모장이 해킹당했을 때 노출되는 것들",
      normalLeak1Title: "1. 계정 및 비밀번호 검증표 노출",
      normalLeak1Desc:
        "'비밀번호가 맞다/틀리다'를 판정하는 정보가 저장되어 있어, 해커가 훔친 파일을 오프라인에서 무한 대입해 뚫을 수 있습니다.",
      normalLeak2Title: "2. 메모 총개수·용량·작성시각·폴더 관계 100% 노출",
      normalLeak2Desc:
        "강압자가 '비밀 폴더에 메모 7개 숨겨둔 거 다 보이니 당장 다 열어!'라고 추궁할 수 있습니다. 유령 메모장은 개수 자체가 안 보입니다.",
      normalLeak3Title: "3. 닫은 뒤에도 메모리(RAM)에 평문 잔류",
      normalLeak3Desc:
        "일반 웹/앱(JS·Java·Python)은 창을 닫아도 가비지 컬렉터가 회수하기 전까지 방금 쓴 문장이 RAM에 그대로 남아 있습니다.",

      honestyTitle: "ℹ️ 적용된 기술 및 브라우저 물리 경계 투명 공개",
      honestyBody:
        "• <strong>실제 구동 엔진:</strong> 외부 라이브러리 없는 <code>3,391 Bytes</code> 순수 <code>#[no_std]</code> WebAssembly 모듈(<code>ghostpad_wip.wasm</code>)이 2,048라운드 <code>ChaCha20</code> 스폰지 키 파생과 <code>RFC 8439 ChaCha20-Poly1305</code> 인증 암호화 직후 <code>65,536 Bytes</code> 메모리를 즉시 <code>0x00</code>으로 소각합니다.<br/>" +
        "• <strong>브라우저 환경 경계(Paradox 36):</strong> Wasm 아레나와 1MB 백색소음 슬랩에는 평문이 <code>0 Bytes</code>도 남지 않으나, 웹 브라우저의 <code>&lt;textarea&gt;</code> 입력창 자체는 브라우저 엔진(V8)과 OS 입력기 버퍼를 거칩니다.",

      fn: {
        statusReady: "기억 열쇠를 입력해 메모를 열거나 바로 작성 후 저장하세요.",
        statusFound: (timeStr) => `저장된 메모 불러옴 (마지막 저장: ${timeStr})`,
        statusBlank: "새 메모 좌표 (저장하면 현재 기억 열쇠에 녹아듭니다)",
        statusLocked: "잠금 상태 (작업 메모리 0x00 증발됨)",
        savedToast: "메모가 백색소음 바다에 저장되었습니다.",
        dissolvedToast: "메모를 백색소음 난수로 덮어써 삭제했습니다.",
        vaporizedToast: (reason) => `${reason} — 화면과 작업 메모리가 증발했습니다.`,
        testSeededToast: "테스트 메모('장보기 메모', '깜짝 파티 계획')가 세팅되었습니다.",
        reasonManual: "잠금 완료",
        reasonTimer: "미입력 자동 증발",
        reasonTabBlur: "탭 전환 자동 증발",
        byteGauge: (cur, dirty) =>
          `${cur.toLocaleString()} B${dirty ? " • 수정됨" : ""}`,
        tooLargeErr: "단일 백색소음 바다(1.00 MB) 용량을 초과하여 저장할 수 없습니다.",
        countdownBadge: (sec) => `${sec}초 후 자동 잠금`,
        plainHitsVal: (hits) => (hits === 0 ? "0건 (완전 은닉)" : `${hits}건`),
        purityVal: (pct, ent) => `${pct.toFixed(3)}% (${ent.toFixed(4)} b/B)`,
        wasmCleanStatus: (total) => `🟢 Wasm ${total.toLocaleString()} B 전수 스캔: 잔류 데이터 0건 (100% 0x00)`,
        attackReport: (r) =>
          `[실시간 포렌식 실험 완료 — ${r.elapsedMs.toFixed(2)}ms]\n` +
          `• ❌ 일반 웹(JS) 버퍼 참조 해제 후: 평문 카나리 ${r.jsHits}건 그대로 노출! (${r.jsHex.slice(8, 16).join(" ")})\n` +
          `• ✅ 유령 메모장 Wasm 64KB 아레나: 평문 ${r.wasmHits}건 · 비영점 바이트 ${r.wasmNonZero} / 65,536 B\n` +
          `• 🛡️ 해커 1비트 백색소음 변조 공격: ${r.tamperRejected ? "복호화 진입 전 Poly1305 즉시 차단 성공!" : "실패"}`,
        importOk: "백색소음(.sea) 파일을 불러왔습니다. 기억 열쇠를 입력해 열람하세요.",
        importErr: "올바른 1,048,576 Bytes (.sea) 파일이 아닙니다.",
        resetConfirm: "백색소음 바다를 초기화하시겠습니까? (저장된 모든 메모가 사라집니다.)",
        resetDone: "새로운 빈 1.00 MB 백색소음 바다로 초기화되었습니다.",
        needWitness: "기억 열쇠 문구를 먼저 입력해주세요.",
        normalSimDump: (hasOpen, phraseLen, textBytes) =>
          `// ❌ 일반 메모장 DB / 스토리지 해킹 시 노출 데이터 예시\n` +
          `{\n` +
          `  "user_account": "user_9482@example.com",\n` +
          `  "password_verifier": "$argon2id$v=19$...",\n` +
          `  "total_memo_count": 3,\n` +
          `  "memos": [\n` +
          `    { "id": 1, "folder": "일상", "size": 118 },\n` +
          `    { "id": 2, "folder": "비밀", "size": 214 }${
            hasOpen
              ? `,\n    { "id": 3, "key_length": ${phraseLen}, "plaintext_size": ${textBytes}, "ram_leaked": true }`
              : ""
          }\n` +
          `  ]\n` +
          `}`,
      },
    },

    en: {
      pageTitle: "GhostPad",
      brandTitle: "GhostPad",
      btnMenuTitle: "Open Menu",
      btnHelpTitle: "Help & Hacker's X-Ray",

      demoNotice:
        "This is an architecture showcase prototype running entirely on GitHub Pages with no server or user DB. It is not a commercial storage service—please avoid entering sensitive personal data or critical assets.",

      witnessLabel: "Memory Key",
      witnessPlaceholder: "Enter your phrase to open or save a note (e.g., Daily Journal)",
      btnUnlockOpen: "Open",
      btnMaskWitnessTitle: "Hide / Show memory key",

      lockedCurtainTitle: "Locked (Screen & Working RAM Vaporized)",
      lockedCurtainDesc: "Enter a Memory Key above and click [Open], or start a blank note below.",
      btnNewBlankNote: "Open Blank Note",

      editorPlaceholder: "Write your note...",

      btnSaveSea: "Save",
      btnVaporizeLock: "Lock",
      btnDissolveDelete: "Delete",

      autoLockLabel: "Auto-Vaporize",
      autoLock30: "30s idle",
      autoLock60: "1m idle",
      autoLock180: "3m idle",
      autoLockOff: "Off",
      tabBlurLockLabel: "Vaporize on tab switch",

      persistToggleLabel: "Keep slab (.sea) in browser",
      btnExportSea: "Export .sea",
      btnImportSea: "Import .sea",
      btnResetSea: "Reset",

      sideMenuTitle: "Menu",
      sideSectionTest: "Demo Data",
      btnSetupTestMemos: "🧪 Set Up Test Memos",
      sideTestDesc: "Seeds 2 sample notes ('Grocery List', 'Surprise Party Plan') into the white-noise sea and loads one.",
      sideTestListTitle: "Quick-Open Seeded Test Memos",
      preset1Btn: "🛒 Grocery List (Decoy)",
      preset2Btn: "🎂 Surprise Party Plan (Hidden)",
      preset3Btn: "✨ Random Phrase (Blank Coordinate)",
      preset1Phrase: "Grocery List",
      preset2Phrase: "Surprise Party Plan",
      randomPhrases: ["Weekend Movie List", "Cafe Ideas", "Midnight Sketchpad", "Book Quotes"],

      sideSectionInspect: "How It Works & Security",
      sideBtnOpenGuide: "❓ 15-Second Tour & Help",
      sideBtnOpenXray: "🕵️ Hacker's View (Live X-Ray)",
      sideLinkTechLab: "🔬 Open Developer NGA v1.2 Lab",

      modalTitle: "How GhostPad Works & Hacker's X-Ray",
      modalTabGuide: "✨ Tour & Help",
      modalTabXray: "🕵️ Hacker's X-Ray",
      modalTabCompare: "😱 vs. Normal Notepad",

      guideIntroTitle: "Why is there no sign-up, no note list, and no 'Wrong Password'?",
      guideIntroDesc:
        "Conventional note apps record how many notes exist and store a password verifier—exposing your note count, metadata, and an offline brute-force target whenever breached.\n\nGhostPad (NGA v1.2) scatters each note into 64 micro-shards across a fixed 1.00 MB white-noise sea and immediately wipes its 64KB Wasm working memory to 0x00.",

      guideCourseTitle: "⚡ 15-Second 3-Step Experience",
      guideStep1:
        "<b>Step 1 (Decoy Note):</b> Open the side menu (☰) and click <b>[Set Up Test Memos]</b> to load an ordinary <code>Grocery List</code> you could safely show anyone.",
      guideStep2:
        "<b>Step 2 (Hidden Note):</b> Enter <code>Surprise Party Plan</code> as the Memory Key. A second secret note appears from the exact same 1MB noise slab—whose existence nobody can prove.",
      guideStep3:
        "<b>Step 3 (No Wrong Password & Instant Vaporize):</b> Type any new phrase—instead of an error, a blank sheet opens. Click <b>[Lock]</b> to vaporize both screen and working RAM.",
      btnRunTestFromModal: "🧪 Set Up Test Memos & Try Now",

      xraySubtitle: "Live view of what an attacker actually gets if they steal your storage and RAM right now.",
      canvasTitle: "Live 1.00 MB White-Noise Sea (Actual Stored Bytes)",
      canvasBadgeFixed: "1,048,576 Bytes Fixed",
      canvasCaptionIdle:
        "This TV-static square renders actual bytes of your storage. Empty ocean and encrypted notes are mathematically indistinguishable.",
      canvasCaptionScatter:
        "⚡ Your note was split across 64 non-adjacent micro-cells (cyan pulses) spanning the entire 1.00 MB white-noise slab!",

      mSizeLabel: "Stolen File Size",
      mSizeSub: "Changes by 0 bytes when adding or deleting notes",
      mCountLabel: "Notes Found by Hacker",
      mCountVal: "❓ Undetectable",
      mCountSub: "Impossible to tell whether 0 or 100 notes exist",
      mPlainLabel: "Plaintext Hits in Storage",
      mPurityLabel: "White-Noise Purity (Entropy)",

      wasmBoxTitle: "⚡ Ephemeral Working RAM (64 KB Wasm Arena)",
      btnRunAttack: "🔬 Run Hacker RAM Scan & 1-Bit Tamper Attack",
      wasmHexCaption: "Live Wasm linear memory [0x0000..0x0020) bytes:",

      normalCompareTitle: "What Leaks When a Conventional Notepad Is Breached",
      normalLeak1Title: "1. Account & Password Verifier Exposed",
      normalLeak1Desc:
        "Stored password verifiers let attackers run offline brute-force attacks until your password cracks.",
      normalLeak2Title: "2. Exact Note Count, Sizes & Folder Structure Exposed",
      normalLeak2Desc:
        "An attacker sees 'You have 7 locked notes in Secret Folder—unlock all 7!' GhostPad hides existence itself.",
      normalLeak3Title: "3. Plaintext Lingers in Garbage-Collected RAM",
      normalLeak3Desc:
        "Standard JS/Python/Java apps leave unzeroed plaintext string copies in memory even after closing a note.",

      honestyTitle: "ℹ️ Under the Hood & Physical Browser Boundary",
      honestyBody:
        "• <strong>Engine:</strong> A zero-dependency <code>3,391-Byte</code> <code>#[no_std]</code> Wasm binary (<code>ghostpad_wip.wasm</code>) runs 2,048-round <code>ChaCha20</code> sponge key derivation and <code>RFC 8439 ChaCha20-Poly1305</code> AEAD, then wipes all <code>65,536 Bytes</code> of Wasm RAM to <code>0x00</code>.<br/>" +
        "• <strong>Browser Boundary (Paradox 36):</strong> While <code>0 Bytes</code> of plaintext remain in Wasm RAM or the 1MB slab, text typed into a web browser's <code>&lt;textarea&gt;</code> passes through browser DOM/V8 and OS IME buffers.",

      fn: {
        statusReady: "Enter a Memory Key to open a note, or write and click Save.",
        statusFound: (timeStr) => `Note loaded (Last saved: ${timeStr})`,
        statusBlank: "New blank coordinate (Saving will dissolve into this Memory Key)",
        statusLocked: "Locked (Working RAM zeroized to 0x00)",
        savedToast: "Saved into the white-noise sea.",
        dissolvedToast: "Overwritten with fresh white noise and deleted.",
        vaporizedToast: (reason) => `${reason} — Screen and working memory vaporized.`,
        testSeededToast: "Test memos ('Grocery List', 'Surprise Party Plan') are ready.",
        reasonManual: "Locked",
        reasonTimer: "Idle Auto-Vaporize",
        reasonTabBlur: "Tab-Switch Auto-Vaporize",
        byteGauge: (cur, dirty) =>
          `${cur.toLocaleString()} B${dirty ? " • Edited" : ""}`,
        tooLargeErr: "Memo exceeds the capacity of a single 1.00 MB white-noise slab.",
        countdownBadge: (sec) => `Auto-lock in ${sec}s`,
        plainHitsVal: (hits) => (hits === 0 ? "0 hits (Hidden)" : `${hits} hits`),
        purityVal: (pct, ent) => `${pct.toFixed(3)}% (${ent.toFixed(4)} b/B)`,
        wasmCleanStatus: (total) => `🟢 Wasm ${total.toLocaleString()} B Full Scan: 0 Residual Bytes (100% 0x00)`,
        attackReport: (r) =>
          `[Live Forensic Test — ${r.elapsedMs.toFixed(2)}ms]\n` +
          `• ❌ Standard Web (JS) Buffer after release: ${r.jsHits} plaintext canary hit leaked! (${r.jsHex.slice(8, 16).join(" ")})\n` +
          `• ✅ GhostPad Wasm 64KB Arena: ${r.wasmHits} hits · ${r.wasmNonZero} / 65,536 non-zero bytes\n` +
          `• 🛡️ 1-Bit Ciphertext Tamper Attack: ${r.tamperRejected ? "Blocked by Poly1305 BEFORE decryption!" : "Failed"}`,
        importOk: "Loaded .sea white-noise file. Enter your Memory Key to open notes.",
        importErr: "Invalid file: must be an exact 1,048,576-Byte (.sea) file.",
        resetConfirm: "Reset the white-noise sea? (All notes in this slab will be erased.)",
        resetDone: "Reset to a fresh 1.00 MB white-noise sea.",
        needWitness: "Please enter a Memory Key first.",
        normalSimDump: (hasOpen, phraseLen, textBytes) =>
          `// ❌ Typical Cloud / Encrypted Notepad Breached Dump\n` +
          `{\n` +
          `  "user_account": "user_9482@example.com",\n` +
          `  "password_verifier": "$argon2id$v=19$...",\n` +
          `  "total_memo_count": 3,\n` +
          `  "memos": [\n` +
          `    { "id": 1, "folder": "Daily", "size": 102 },\n` +
          `    { "id": 2, "folder": "Secret", "size": 208 }${
            hasOpen
              ? `,\n    { "id": 3, "key_length": ${phraseLen}, "plaintext_size": ${textBytes}, "ram_leaked": true }`
              : ""
          }\n` +
          `  ]\n` +
          `}`,
      },
    },
  };
})();
