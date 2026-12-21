# [10차 연구 브리핑] Stage 3 완결: `v1.2` PoC 실제 코드 패치(`ChaCha20-Poly1305` Wasm) 완료 & 서버비 `0원` GitHub Pages 웹 데모 구축 보고

- **작성일**: 2026-12-22
- **연구 단계**: Hardening Stage 3 완료 — 피어 리뷰에서 지적된 문서-코드 불일치(`P28 ~ P44`) 100% 실제 코드 동기화, Win32 실시간 유저 RAM 포렌식 재검증, 무비용 정적 WebAssembly 인터랙티브 데모 완성
- **패치된 PoC 및 리포트**: [06_poc_prototype/README.md](../06_poc_prototype/README.md), [forensic_verification_report.json](../06_poc_prototype/artifacts/forensic_verification_report.json)
- **인터랙티브 웹 데모**: [06_poc_prototype/web_demo/index.html](../06_poc_prototype/web_demo/index.html), [GitHub Pages 자동 배포 워크플로우](../.github/workflows/pages.yml)

---

## 1. 피어 리뷰어 지적 사항 3번("문서엔 패치 완료라 적고 실제 코드는 구 버전") 100% 해결!

GitHub 첫 푸시 전에 `06_poc_prototype/` 내부의 구 코드를 단 한 줄도 남기지 않고 **`NGA v1.2` 정본 규격**으로 전면 교체한 뒤 실제 검증 스위트를 다시 돌려 통과시켰습니다.

1. **`SplitMix64` 완전 퇴출 → 표준 `RFC 8439 ChaCha20-Poly1305` `#[no_std]` Wasm 어셈블 (`Paradox 28` 종결)**
   - 외부 라이브러리 없이 순수 Wasm v1 바이트코드로 **`2,667 Bytes`** 크기의 정품 `RFC 8439 ChaCha20-Poly1305` AEAD 트랜스듀서(`nga_wip_cell.wasm`, `SHA-256: 56eebd30...`)를 직접 어셈블하여 **Node.js 내장 OpenSSL 암호 엔진과 `1,000 / 1,000` 완벽 호환**을 입증했습니다.
   - 복호화 전에 `Poly1305` 130비트 소수 MAC을 상수 시간에 먼저 검증하므로 1비트만 변조된 패킷도 복호화 진입 전 **`100 / 100` 즉시 차단(`-1`)**되며, 기지 평문 역연산 해킹 시도는 **`0 / 100 (0.0%)`**으로 완전히 막혔습니다.
   - **Win32 살아있는 서버 프로세스 유저 RAM(`163.93 MB`, `424개` 영역) 재실측**:
     - 일반 Node.js 서버(`baseline_standard_web`): 평균 `94.9 μs`, 주민번호·주소 카나리 **`1,584회` 유출**
     - 매 요청 강제 GC 서버(`baseline_forced_gc`): 평균 `1,106.2 μs`, GC 이후에도 **`93회` 잔류**
     - **NGA `ChaCha20-Poly1305` 선형 Wasm 워커**: 평균 **`72.7 μs`**(일반 서버보다 빠름!), 지정 카나리 잔류 **`0건 (0회)`**!
2. **분산 쿼럼·인터리빙·비잔틴·FIU 여권 역추적 방어 실제 코드 반영 (`Paradox 29, 30, 38, 39, 41, 43`)**
   - **`AP / CP` 쿼럼 이원화 (`P38`)**: 2대 완파 시 불변 5년 계약 열람(`BlindRead`, `t+1=14 <= 18`)은 **`100 / 100` 무중단(`AP`)** 생존하면서, `2:2` 네트워크 단절 시 코인 소각(`AtomicBurn`)은 `3-of-4` 쿼럼 미달을 감지해 **이중지불 `0 / 100` (`100 / 100` `CP Fail-Closed` 안전 정지)** 달성.
   - **대규모 인터리빙 내구성 (`P29`)**: 중간에 타 유저 거래 `1,500건`이 끼어들고 `RFC 9458` 새 OHTTP 암호문으로 재전송해도 다중 스트라이프 `DRC` 무손실 영수증 복구 **`100 / 100`**; 타 유저 `3,000건` 인터리빙 후에도 `Sea-RLN` 6번째 스팸 비밀키 $a_0$ 추출 **`100 / 100`**.
   - **비잔틴 오염 노드 배제 (`P39`)**: 256비트 안전 소수 순환군 위 Chaum-Pedersen **`DLEQ` 증명(`Threshold VOPRF`)**과 Feldman **`Verifiable MPSS`**로 해킹된 노드 1대의 가짜 스칼라 주입 **`100 / 100` 자동 적발·배제**.
   - **FIU 여권번호 전수 대입 방어 (`P43`)**: 월간 지갑 중복 발급 리셋 **`10 / 10` 차단**, 쪼개기 세탁 한도 초과 **`100 / 100` 차단**, FIU 쿼럼 여권번호 `2,001건` 전수 대입 시 추적된 익명 결제 **`0건 (0.0%)`**.

---

## 2. 서버비 `0원` `GitHub Pages` 인터랙티브 WebAssembly 실습실 완성 (`06_poc_prototype/web_demo/`)

외부 CDN·백엔드 서버·쿠키·`localStorage`가 모두 **`0 Bytes`**인 순수 정적 웹앱을 구축했습니다. 특히 로컬 파일(`file://`)에서도 바로 돌아가도록 폴백 로더까지 내장하여 **지금 당장 탐색기에서 [06_poc_prototype/web_demo/index.html](../06_poc_prototype/web_demo/index.html)을 더블클릭하셔도 즉시 작동**합니다!

- **탭 1 (`Entropic Sea & AP/CP 쿼럼`)**: 주문서를 백색소음 슬랩에 녹인 뒤 실시간 샤논 엔트로피(`~7.998 bits/B`) 헥스 맵을 확인하고, 4대 노드를 직접 클릭해 끄면서 **1대 본체 탈취(`복원 0%`), 2대 완파(`계약 열람 AP 생존 vs 코인 소각 CP 안전 정지`), 61개월 만료 키 펑처 일몰(`GGV20`)**을 눈으로 실험합니다.
- **탭 2 (`무로그인 Sea-RLN & 비연결 AML`)**: 쿠키/로그인 없이 1~5회 정상 호출 후 **6번째 스팸 클릭 즉시 127비트 비밀키 `a_0`가 화면에 역산 추출되어 보증금 1만 원이 처형**되는 과정(`1,500건` 인터리빙 주입 포함)과 **FIU 여권번호 2,000건 전수 대입 공격 `0건` 방어**를 체험합니다.
- **탭 3 (`512B Sphinx-SURB 양방향 택배 QR`)**: 단일 `512B` 무문자 QR 패킷을 생성하고 스캐너 시점을 `쇼핑몰 / 허브 / 캠프 PUF 게이트(배차 섹터만 관측) / 배송기사 TEE / 몰카+GPS 해커(0% 실패) / 불량 반품 SURB` 6가지 역할로 바꿔가며 관측 경계를 확인합니다.
- **탭 4 (`라이브 Wasm 64KB 메모리 포렌식 & 브라우저 한계 투명 공개`)**: 브라우저 안에서 실제 **`nga_wip_cell.wasm` (`RFC 8439 ChaCha20-Poly1305`)**을 돌리고 `65,536 Bytes` 메모리를 전수 스캔하여, **`일반 JS 버퍼 평문 잔류(적색)` 대 `Wasm 선형 아레나 0x00 완전 증발(녹색)`** 및 1비트 위조 즉시 기각(`-1`), 그리고 `<input>` V8 힙 잔류(`Paradox 36`) 물리 경계를 정직하게 비교 시연합니다.

---

## 3. GitHub 푸시 및 무료 웹 데모 켜는 법 (`클릭 1번`)

1. 로컬에서 그대로 커밋 & 푸시합니다 (`git add .` → `git commit -m "feat: NGA v1.2 architecture, retrospective calibration, RFC8439 Wasm PoC & interactive demo"` → `git push`).
2. GitHub 저장소 웹페이지 상단의 **`Settings` → 왼쪽 메뉴 `Pages` → `Build and deployment`의 `Source`를 `GitHub Actions`로 변경**하면, 이미 넣어둔 [`.github/workflows/pages.yml`](../.github/workflows/pages.yml)이 자동 실행되어 약 30초 만에 무료 공개 데모 URL이 열립니다!
