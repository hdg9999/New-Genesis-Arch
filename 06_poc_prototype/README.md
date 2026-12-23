# NGA Track F & Stage 3: `v1.2` 5-Plane 레퍼런스 프로토타입, 포렌식 스위트 & 무비용 WebAssembly 웹 데모

본 디렉터리(`06_poc_prototype/`)는 **[nga_master_architecture_v1.2.md](../03_system_architecture/nga_master_architecture_v1.2.md)** 및 1·2차 레드팀 회고([01_self_retrospective_audit.md](../00_review_and_hardening/01_self_retrospective_audit.md), [03_second_self_retrospective_and_calibration.md](../00_review_and_hardening/03_second_self_retrospective_and_calibration.md))에서 도출된 모든 보안·일관성 보정(`Paradox 28 ~ 44`)을 **실제 실행 코드와 바이너리로 구현·검증**한 레퍼런스 프로토타입이다.

---

## 1. 모듈 구성 (`v1.2` 패치 반영 완료)

| 경로 | 역할 및 `v1.2` 적용 규격 |
| :--- | :--- |
| [build_wasm_transducer.py](./build_wasm_transducer.py) / `bin/nga_wip_cell.wasm` | 외부 의존성 없이 순수 Wasm v1 바이트코드로 어셈블한 **`2,667 Bytes` `#[no_std]` 고정 `64 KB` 선형 아레나 트랜스듀서** (`SHA-256: 56eebd30...0f4187`). 비암호 `SplitMix64`를 완전히 폐기하고 **표준 `RFC 8439 ChaCha20-Poly1305` AEAD**(OpenSSL 상호호환 검증 완료, 복호화 전 상수 시간 MAC 검증 + 인플레이스 복호화 + 대수 검증 + 도메인 분리 재봉인 + `64KB` 아레나·레지스터 즉시 `0x00` 증발)를 구현했다 (`P28` 해결). |
| [live_workers.js](./live_workers.js) | 로컬 TCP 소켓 기반 실제 OS 서버 프로세스 3종: ① `baseline_standard_web`(Node OpenSSL `chacha20-poly1305` + 표준 Buffer/JSON 처리), ② `baseline_forced_gc`(매 요청 참조 해제 + `global.gc()` 강제 호출), ③ `nga_linear_wasm`(고정 키 전역 상주 제거 + `nga_wip_cell.wasm` 선형 아레나 제로 잔류 워커). |
| [win32_ram_forensics.py](./win32_ram_forensics.py) | **실시간 유저 메모리 카나리 회귀 스캐너 & 기지 평문 공격 검증기**. ① `Paradox 28` 기지 평문 역연산 공격 방어(`0 / 100` 유출) 및 `Poly1305` 위조 패킷 차단(`100 / 100`) 검증, ② `200건` 민감 거래 직후 Win32 `OpenProcess` + `VirtualQueryEx` + `ReadProcessMemory`로 살아있는 서버 프로세스의 커밋된 유저 가상 메모리(`~164 MB`, `420+` 영역) 내 평문 카나리 잔류를 검사한다 *(커널·CPU 레지스터·VMSA·스왑은 측정 범위 외임을 명시)*. |
| [entropic_sea_engine.py](./entropic_sea_engine.py) | **단일 호스트 5-Plane 대수·쿼럼 기능 에뮬레이터 (`v1.2`)**. 256비트 안전 소수 순환군 기반 **`Threshold VOPRF`(Chaum-Pedersen `DLEQ` 비잔틴 오염 노드 배제)** & **Feldman 검증 가능 `MPSS`**(`P39`), **`t+1 = 14` 다항식 교차 합의** 및 만료 TTL 좀비 코인 차단(`P30`), **불변 읽기(`2-of-4 AP`) vs 상태 소각(`3-of-4 CP` 1-RTT 쿼럼 시퀀서 + RFC 9458 독립 멱등 태그)**(`P38`), 다중 스트라이프 `DRC` & `Sea-RLN` + 배치 사전 병합(`P29`), 12어절(`128b`) 강제 시드 + `Horizon 3`(60개월) 보호자 복구(`P41`), **발급-소비 은닉 분리 `Platypus-Sea` AML**(`P43`)을 구현한다. |
| [run_all_verifications.py](./run_all_verifications.py) | 전체 기능·적대적 공격·인터리빙·유저 RAM 스캔·디스크 통계 검사를 일괄 실행하고 Clopper-Pearson 95% 신뢰상한이 병기된 [forensic_verification_report.json](./artifacts/forensic_verification_report.json)을 생성한다. |
| [`web_demo/`](./web_demo/index.html) | **서버 유지비 `$0` 순수 정적 `GitHub Pages` 인터랙티브 WebAssembly 실습실**. 브라우저 내부에서 실제 `nga_wip_cell.wasm`(`2,667 B`)을 로드하여 ① `Entropic Sea` & `AP/CP` 장애 스위치, ② `Sea-RLN` 6번째 스팸 보증금 즉시 처형 & FIU 여권 전수 대입 방어, ③ `512B Sphinx-SURB` 역할별 QR 스캐너, ④ `일반 JS 평문 잔류 vs NGA Wasm 64KB 0x00 증발` 및 브라우저 `<input>` 물리 한계(`P36`)를 실시간 체험할 수 있다. |
| [`build_ghostpad_wasm.py`](./build_ghostpad_wasm.py) / [`web_demo/ghostpad/`](./web_demo/ghostpad/index.html) | **일반인 체감용 백색소음 유령 메모장(`GhostPad`) 홍보 데모 앱**. `3,391 Bytes` 순수 `#[no_std]` Wasm 바이너리(`ghostpad_wip.wasm`, `SHA-256: 42bc95313bb3...`) 내부에서 2,048라운드 `ChaCha20` 스폰지 키·슬롯 파생과 `RFC 8439 ChaCha20-Poly1305` AEAD 검증 후 복호화 및 `64KB` 아레나 즉시 `0x00` 증발을 수행하며, 메모를 `1,048,576 Bytes`(`1.00 MB`) 고정 백색소음 바다 전역의 64개 조각으로 분산 용해해 **무로그인·무목록·다중 바닥 은닉**과 **해커 시점 실시간 X-Ray**를 체감할 수 있다. |

---

## 2. 실행 및 웹 데모 체험 방법

```powershell
# 1. 전체 5-Plane v1.2 검증 및 Win32 유저 메모리 포렌식 실행
python 06_poc_prototype/run_all_verifications.py

# 2. 정적 WebAssembly 인터랙티브 데모 로컬 실행 (또는 web_demo/index.html 직접 더블클릭 실행 가능!)
python -m http.server 8080 --directory 06_poc_prototype/web_demo
```

- **GitHub Pages 무료 배포**: 저장소의 [`.github/workflows/pages.yml`](../.github/workflows/pages.yml)이 구성되어 있으므로, GitHub 저장소의 `Settings → Pages → Build and deployment → Source`를 **`GitHub Actions`**로 선택하면 `main` 푸시 시 자동 배포된다.

---

## 3. `v1.2` 실측 및 기능 검증 결과 요약 (`2026-12-22` 실행 기준)

### 3.1 살아있는 서버 프로세스 유저 가상 메모리(`~164 MB`) 카나리 스캔 (`RFC 8439 ChaCha20-Poly1305`)

| 서버 런타임 모드 | AEAD 검증·응답 | 평균 왕복 지연 | 스캔된 유저 RAM 영역 / 크기 | 잔류 고유 주민번호 | 잔류 고유 주소 | 잔류 증인 키 / 12B 조각 | **유저 RAM 내 카나리 총 검출** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`baseline_standard_web`** | `200 / 200` | `94.9 μs` | `413개` / `165.25 MB` | `200건` | `200건` | `200건` / `200건` | **`1,584회 검출`** |
| **`baseline_forced_gc`** (`global.gc()`) | `200 / 200` | `1,106.2 μs` | `406개` / `161.72 MB` | `17건` | `17건` | `17건` / `17건` | **`93회 검출` (GC 후에도 잔류)** |
| **`nga_linear_wasm_arena`** (`2,667B` Wasm) | **`200 / 200`** | **`72.7 μs`** | `424개` / `163.93 MB` | **`0건`** | **`0건`** | **`0건` / `0건`** | **`0회 (지정 카나리 미검출)`** |

### 3.2 주요 적대적 공격 및 `v1.2` 보정 항목 검증 결과

- **`P28` 기지 평문 역산 및 위조 공격**: 비밀키 없이 8B 고정 헤더 기지 평문 복호화 **`0 / 100건`**, 1비트 변조 패킷 `Poly1305` 차단 **`100 / 100건`**.
- **`P29` 대규모 트래픽 인터리빙 내구성**: 타 유저 `1,500건` 인터리빙 + `RFC 9458` 재캡슐화 재시도 시 다중 스트라이프 `DRC` 무손실 복구 **`100 / 100건`**; 타 유저 `3,000건` 인터리빙 후 `Sea-RLN` 6번째 스팸 비밀키 $a_0$ 추출 **`100 / 100건`** (동일 틱 20연발 버스트 `15 / 15` 슬래싱).
- **`P38` `AP / CP` 쿼럼 분할 검증**: 4대 중 2대 완파 시 불변 법정 열람(`BlindRead`, `t+1=14 <= 18`) **`100 / 100` 무중단(`AP`)**; `2:2` 네트워크 분할 시 상태 소각(`AtomicBurn`) 이중지불 **`0 / 100건` (`100 / 100` `CP Fail-Closed` 안전 정지)**.
- **`P39` 비잔틴 노드 오염 방어**: Node 1 능동적 스칼라 오염 공격 하 `DLEQ Threshold VOPRF` 자동 배제·복구 **`100 / 100`**, 비잔틴 영점 위반 `Verifiable MPSS` 적발 **`True`**.
- **`P41 & P43` 복구·AML 프라이버시**: 단일 셀 RFE 번들 **`2,432 B` (`< 4,096 B`)**, `Horizon 3`(60개월) `(3,5)` 보호자 복구 **`True`**, 월간 한도 지갑 중복 발급 리셋 차단 **`10 / 10`**, FIU 여권번호 `2,001건` 전수 대입 시 추적된 익명 소비 **`0건`**.
