# New Genesis Architecture (NGA) 통합 마스터 시스템 아키텍처 명세 v1.2 (Calibrated Edition)
**부제: 1·2차 레드팀 자기 회고 및 외부 피어 리뷰를 반영한 엄밀한 공격자 모델·이중 일관성 쿼럼·통합 영지식 셀 레퍼런스 규격**

- **개정 이력**:
  - `v0.1` (2026-12-03): 초기 4대 원칙 개념 초안 ([amnesic_architecture_v0.1.md](./amnesic_architecture_v0.1.md))
  - `v1.0 / v1.1` (2026-12-07 ~ 12-08): 5-Plane 통합 및 1차 자가감사(`Paradox 1 ~ 36`) 도출 ([nga_master_architecture_v1.0.md](./nga_master_architecture_v1.0.md))
  - **`v1.2` (2026-12-21, 현행 정본)**: 외부 피어 리뷰([01_peer_review_nga_gpt_luna_v1.1.md](../07_peer_review/01_peer_review_nga_gpt_luna_v1.1.md)) 기반 **2차 심층 자기 회고**([03_second_self_retrospective_and_calibration.md](../00_review_and_hardening/03_second_self_retrospective_and_calibration.md))를 통해 발굴한 **8대 3차 역설 및 전제 오류(`Paradox 37 ~ 44`)** 전면 보정.
- **문서 지위 선언 (`Epistemic Honesty Notice`)**: 본 명세서는 상용 프로덕션 보안 인증 완료본이 아니라, 각 구성요소의 성숙도를 **`[이론 환원 모델]` · `[단일 호스트 대수 에뮬레이션]` · `[유저 메모리 회귀 실측]` · `[규제·제도 공동설계 가설]`**로 엄밀히 분리 정의한 연구 레퍼런스 아키텍처이다.

---

## 1. 보정된 공리계 및 형식적 위협·누출 모델 (`Axiomatic System v1.2`)

`v1.0/v1.1`에서 정보이론적 완전 비밀성($I=0$)과 계산적 기밀성($\text{Adv} \le \text{negl}(\lambda)$), 정적 저장소 덤프와 런타임/네트워크 관측을 하나의 수식으로 과잉 일반화했던 오류(`Paradox 37`)를 바로잡아 공리계를 다음과 같이 엄밀히 재정식화한다.

### 1.1 공리 0 (장기 정적 상태 침해 필연성) 및 보조공리 0.5 (이동 시간창 동시 침해 상한)
1. **공리 0 (`Breach Certainty of Static State`)**: 단일 관할·단일 매체에 장기 존속하는 임의의 정적 상태 $S_{\text{static}}$가 시간 $t \to \infty$에 따라 비인가 주체에게 유출될 확률은 $1$에 수렴한다. 따라서 중앙 회원 DB, 평문/가역 마스터키 백업, 외래키 스키마 테이블, 평문 접속/에러 로그의 영속 보관을 금지한다.
2. **보조공리 0.5 (`Bounded Concurrent Compromise within Proactive Window`)**: 능동적 비밀 재무작위화(`Verifiable MPSS`) 주기 $\Delta T_{\text{refresh}}$ 내에, 서로 다른 실리콘 아키텍처·운영 관할로 분리된 $M$개의 쿼럼 노드 중 공격자가 **동시에 실시간 장악할 수 있는 비잔틴 노드 수 $f$는 임계치 미만($f < t$, 4-노드 클러스터에서 $f \le 1$ 비잔틴 또는 $\le 2$ 정적 스토리지 탈취)**으로 제한된다. *(이 보조공리가 깨져 $t$개 이상의 활성 노드가 동일 시점에 공모·장악될 경우의 잔존 위험은 1.2절의 계산적/엔트로피 경계로 정직하게 귀속된다.)*

### 1.2 공격자 관측 집합별 3계층 보안 보장 및 명시적 누출 함수 $\mathcal{L}$

NGA `v1.2`는 "모든 공격 관측에 대해 무조건 누출 0"을 주장하지 않으며, 공격자의 관측 벡터 $V_{\mathcal{A}}$에 따라 보장 수준을 3계층으로 분리한다:

| 공격자 관측 계층 ($V_{\mathcal{A}}$) | 허용 침해 범위 | 달성 보장 등급 (수학적 정의) | 명시적 허용 누출 함수 $\mathcal{L}(V_{\mathcal{A}})$ |
| :--- | :--- | :--- | :--- |
| **Tier A: 부분 물리 탈취 및 법정 일몰 후 스냅샷** | ① 4대 중 단일 서버 본체(`9/36` 샤드) 물리 탈취, 또는 ② 만료 에포크(`GGV20` 펑처 + 백색소음 회전 완료 후) 과거 디스크 덤프 전체 | **무조건적 정보이론적 비누출**: $I(V_{\mathcal{A}};\; X_{\text{sensitive}}) = 0$ (샤논 자유도 $9 \le k_{\text{rand}}$ 및 키 엔트로피 소멸) | 슬랩 고정 할당 크기 $M_{\text{bytes}}$ (레코드 수 $N$ 노출 `0`) |
| **Tier B: 만료 전 전 노드(`36/36` 샤드) 정적 덤프** | 4대 디스크 이미지 전체 탈취 + PUF 쿼럼 $f \le 2$대 탈취 (단, 사용자 `128b` 기억 시드 미노출) | **계산적 식별불가능성(`IND-CPA / PRF`)**: $\text{Adv}_{\mathcal{A}}^{\text{RoR}}(\lambda) \le \text{negl}(\lambda)$ *(샤논 한계상 $|K| < |M|$이므로 정보이론적 $I=0$ 아님!)* | 고정 슬랩 크기 $M_{\text{bytes}}$ 및 에포크 경계 시각 |
| **Tier C: 런타임 실행·네트워크·물리 물류 접점** | OHTTP 릴레이/네트워크 수동 감청, WIP 실행 중 응답 판정, 캠프 분류기·배송기사 현장 인계 | **속성 격리 및 메타데이터 상한 통제** (신원 명부 `0B`, 단일 주체 다중 속성 결합 차단) | $\mathcal{L}_{\text{pred}}$: 중복 소비/한도 초과 `1 bit` 판정<br/>$\mathcal{L}_{\text{net}}$: 접속 시각·패킷 빈도(릴레이 비공모 전제)<br/>$\mathcal{L}_{\text{phys}}$: 캠프 섹터 코드, 상자 외형, 기사 현장 주소 인지 |

### 1.3 보정된 4대 설계 원칙 (`Principles 1 – 4 in v1.2`)
- **원칙 1 (`무평문 영속 · 무계정 스키마`)**: 단말 디스크와 서버 백엔드 어디에도 평문 PII, 사용자 계정 테이블, 접근/크래시 로그를 영속 저장하지 않는다. 불가피한 비동기 암호화 상태(`Plane 3`)는 유한 수명 지평(`H0~H3`) 내 백색소음 샤드로만 한시 존재한다.
- **원칙 2 (`신원 기반 인가 및 영속 권한 명부의 소거 — Zero Identity-Bound AuthZ`)**: 요청 허용 판정(`Validity Predicate`) 자체의 부재가 아니라, **주체 식별자(`User ID`)와 리소스 간의 영속 권한 관계(`ACL/RBAC/OAuth Grant DB`)를 완전히 제거**하고 모든 상태 전이와 가치 소비를 **무기명 대수 증인($w, \pi_{\text{zk}}, c_{\text{value}}$) 검증**으로 치환함을 뜻한다.
- **원칙 3 (`플랫폼 프로필 기반 WIP 휘발성`)**: 연산 중 평문/중간값은 고정 선형 아레나와 워터마크 스택 내부에만 머물며 응답 직후 영점화한다. 단, 하이퍼바이저 `#VMEXIT`(`VMSA`)와 펌웨어 `SMI`의 물리 한계를 반영하여 **클라우드 기밀 VM 프로필**과 **No-SMI 베어메탈 프로필**의 잔류 경계를 구분한다(`Paradox 40`).
- **원칙 4 (`이기종 하드웨어 결속 백색소음 및 정적 스냅샷 무관계성`)**: `Entropic Sea` 내 정적 덤프에서는 외래키·포인터·활성 레코드 수($N$)가 계산적으로 식별 불가능해야 하며, 런타임 상태 전이 시에는 오직 해당 널파이어의 기사용 여부(`1 bit`)만 판정 결과로 노출된다(`Paradox 37-B`).

---

## 2. `v1.1 → v1.2` 8대 핵심 아키텍처 보정 명세 (`Paradox 37 ~ 44` 해결)

```mermaid
flowchart TB
    subgraph P0["Plane 0: 무디스크 엣지 v1.2 (12어절 128b 주시드 + 단일 셀 통합 증명)"]
        E0["강제 생성 12어절 니모닉 (128b, Argon2id) + 보조 생체 퍼지 바인딩 (l=64 라커)<br/>→ (3,4) RFC 9497 Threshold VOPRF (DLEQ 검증)로 K_hard 복원<br/>→ 단일 통합 BLS12-381 SNARK (비제재+한도+RLN+TVE-TR, <=768B) 생성 후 RAM Zeroize"]
    end

    subgraph P1["Plane 1: 2단 DoS 게이트 & 무로그 OHTTP 인그레스 v1.2"]
        G1["독립 OHTTP 릴레이 (비공모 전제) → POST /.nga/v1/cell (고정 4,096B 앱 셀)<br/>Stage-0: 96B VOPRF 우표 30μs 컷오프 → Stage-1: 5분 회전 순수 TRNG X-Wing 복호화"]
    end

    subgraph P2["Plane 2: 프로필 분리형 WIP 트랜스듀서 플릿 v1.2"]
        W2["NGA-Linear ABI (#[no_std], Pin 제자리 생성, 스택 워터마크 영점화, 정적 ASM 검증)<br/>Profile A: SEV-SNP/CCA 암호화 RAM 경계 | Profile B: No-SMI 베어메탈 zmm30 격리<br/>단일 통합 SNARK 검증 (~1.2ms) | Mode II/III 비닉 커널"]
    end

    subgraph P3["Plane 3: AP/CP 이중 일관성 이기종 Entropic Sea v1.2"]
        S3A["불변 읽기 경로 (BlindRead: 계약열람·복구): 0-RTT, t+1=14 <= 18 (2-of-4 완파 생존 AP!)"]
        S3B["원자적 소각 경로 (AtomicBurn: 코인·RLN·AML): 1-RTT 인메모리 3-of-4 쿼럼 시퀀서 (CP / 2대 장애 시 안전 정지)"]
        S3C["4노드 = [CPU TEE + 전용 FPGA/HSM SRAM-PUF] × 9 스트라이프 + Verifiable MPSS & ROTE"]
    end

    subgraph P4["Plane 4: 비연결 규제·정산·물류 메시 v1.2"]
        B4["Platypus-Sea 발급(FIU VOPRF) ↔ 소비(256b 클라이언트 난수) 완전 분리 (여권 전수대입 면역)<br/>사업자→정산소 배치 Nova 세무 폴딩 | 5년 계약 약관 아카이브 | 섹터 명시 512B Sphinx-SURB"]
    end

    E0 ==>|"4,096B NGA-UWE v1.2"| G1 ==> W2
    W2 <==>|"0-RTT DPF Read"| S3A
    W2 <==>|"1-RTT 3-of-4 Quorum Burn"| S3B
    S3A & S3B --- S3C
    W2 <==>|"정산·규제 검증"| B4
```

### 2.1 Plane 0 보정: `128-bit` 기억 시드 상향, `Threshold VOPRF(DLEQ)`, 장기 보호자 복구 (`Paradox 39 · 41`)
1. **생체 엔트로피 과장 철회 및 주 시드 `128 bits` 상향**:
   - 비가우시안 실제 생체 임베딩에서 64비트 독립 엔트로피가 도출된다는 `v1.0` 가정을 폐기한다. 주 보안 엔트로피는 **클라이언트가 CSPRNG로 강제 생성한 12어절 니모닉($H_\infty = 128\text{ bits}$, 사용자 자의적 문구 금지)**에서 확보하여, 설령 공격자가 단말 농장으로 레이트리미터를 우회해 온라인 `VOPRF` 대입을 시도하더라도 성공 확률을 $q / 2^{128}$로 원천 봉쇄한다.
   - 생체 스캔(`Top-256` 중 $k_{\text{sub}}=48, \ell=64$ 디지털 라커, 총 `2.4 KB`)은 단기 편의 재인증 및 단말 분실 시 2차 퍼지 바인딩(`~20 bits` 실측 엔트로피 인정)으로만 사용하며, 단일 `4,096 B` 셀 1회 왕복으로 인출해 멀티셀 트래픽 버스트(`Paradox 42-A`)를 제거한다.
2. **비잔틴 오염 면역 `Threshold VOPRF` (`RFC 9497 ristretto255`)**:
   - 각 노드는 CPU TEE와 물리적으로 분리된 **전용 SRAM/RO-PUF 보안 모듈**로부터 하드웨어 스칼라 샤드 $\omega_j$를 부트스트랩하고, 부분 평가 $Z_j = \omega_j B$ 반환 시 공개 검증점 $Y_j = \omega_j G$에 대한 **Chaum-Pedersen `DLEQ` 증명 $\pi_{\text{DLEQ}, j}$**를 동봉한다. 클라이언트는 잘못된 스칼라를 섞은 악성 노드를 즉시 식별·배제한다.
3. **보호자 복구 지평 버그 수정 및 좌표 결정론 확립**:
   - 보호자 `(3,5)` 복구 샤드의 저장 위치를 `H2`(90일 — 91일째 증발 버그!)에서 **`H3`(60개월 장기 링)**으로 이관한다.
   - 피해자가 기억 구문을 완전 상실한 상태에서도 인출 가능하도록 샤드 $i$의 좌표를 $k_{\text{coord}, i} = \text{PRF}_{S_{\text{guardian}, i}}(\text{"NGA\_GUARD\_V12"} \parallel \text{NFC\_Norm}(\text{EpisodicLocus}_i))$로 정의하고, 보호자 3인 악의적 공모 탈취 방어를 위해 자산 회수 스윕 전 **선택적 48시간 유예 비콘(`Veto Window`)**을 지원한다.

### 2.2 Plane 1 & 와이어 규격 보정: 2단 DoS 컷오프, 순수 휘발 `X-Wing` 키, 실원소 검증 `4,096B NGA-UWE v1.2` (`Paradox 42 · 44`)
1. **완전 순방향 비밀성(`PFS`)을 위한 PUF 파생 금지**: 5분 주기 회전 `X-Wing`(`ML-KEM-768 + X25519`) 인그레스 개인키는 PUF나 `GGM` 트리에서 절대 파생하지 않고 엔클레이브 `RDSEED` 진성 난수로 휘발성 메모리에서만 생성·파기한다.
2. **2단 검증 전 자원 고갈(`Pre-Verification DoS`) 방어 깔때기**:
   - 무거운 `ML-KEM-768` 역캡슐화와 `BLS12-381` 페어링 검증(`~1.2 ms`)을 실행하기 전, 셀 최전단 `[0..96)`의 **무상태 `VOPRF` 우표 토큰**을 먼저 검증(`~30 μs`)하여 가짜 홍수 패킷을 초당 수백만 건 수준에서 즉시 폐기한다.
3. **실제 암호 원소 크기가 1바이트 오차 없이 검증된 `NGA-UWE v1.2` `4,096-Byte` 애플리케이션 셀 레이아웃**:
   - `v1.1`에서 5종 증명을 개별 나열해 실제 `9,264 B`로 초과되던 오류를 수정하여, 클라이언트 로컬에서 **단일 통합 회로(`Poseidon 깊이-16 정렬 구간 비제재` + `Platypus 잔액 범위` + `Sea-RLN 직선` + `TVE-TR Ristretto255 조건부 암호화`, 약 `32,000` 제약)**를 증명한 **단 1개의 `BLS12-381 Groth16 (192B)` 또는 범용 `FFLONK (768B)` 증명**만 탑재하고, 무거운 *Nova* 세무 폴딩은 **판매자 → 정산소 배치 정산 단계**로 분리했다:

```text
[0 .. 96)      (  96 B) Stage-0 Pre-Verify DoS Stamp (RFC 9497 VOPRF Token + MAC, ~30μs 검증)
[96 .. 1216)   (1120 B) X-Wing PQ-HPKE Encapsulation (ML-KEM-768 1088B + X25519 32B, 5분 TRNG 회전)
[1216 .. 1220) (   4 B) Attested Binary Epoch ID (2B) + Consistency/Lane Profile (2B)
================ IN-PLACE AUTHENTICATED CIPHERTEXT [1220 .. 4064) = 2,844 Bytes ================
[1220 .. 1224) (   4 B) Inner OpCode (2B) + Payload Schema Version (2B)
[1224 .. 1288) (  64 B) OHTTP-Independent Idempotency Tag (32B) + Primary Spend Nullifier (32B)
[1288 .. 1320) (  32 B) Multi-Stripe DRC Binding Commitment τ_bind
[1320 .. 1384) (  64 B) Sea-RLN Public Line Inputs (slot_tag 32B + x 16B + y 16B)
[1384 .. 1416) (  32 B) Unlinkable Client-Random Platypus-Sea Nullifier nf_aml^(k)
[1416 .. 1544) ( 128 B) Uniform (3,5) TVE-TR Ristretto255 ElGamal Slot (Orig 64B + Benef 64B)
[1544 .. 1576) (  32 B) Public Epoch Roots Digest (SanctionsRoot || CleanPoolRoot || PolicyRoot)
[1576 .. 2344) ( 768 B) Unified Client ZK-SNARK Proof (BLS12-381 FFLONK 768B / Groth16 192B+pad)
[2344 .. 2408) (  64 B) Merchant Fiscal Pedersen Commitment cm_tx (32B) + Receipt Blind Commit (32B)
[2408 .. 4064) (1656 B) Business Payload (256B Statutory + 512B Sphinx-SURB + 888B App/Det.Pad)
================================================================================================
[4064 .. 4096) (  32 B) Subliminal-Free Deterministic ChaCha20-Poly1305 Tag (16B) + Bind MAC (16B)
                        >>> EXACT APPLICATION CELL SIZE = 4,096 BYTES <<<
```
*(주의: `4,096 B`는 애플리케이션 셀 크기이며, 외부 OHTTP Binary HTTP 프레이밍·TLS 1.3·TCP/IP 헤더가 결합된 실제 네트워크 전송량은 약 `4.3 ~ 4.6 KB`, 3~4 TCP 세그먼트임을 명시한다.)*

### 2.3 Plane 2 보정: 배포 하드웨어 프로필 이원화 및 전 바이너리 기계어 정적 검증 (`Paradox 40`)
1. **Profile A (`Cloud Confidential VM` — AMD SEV-SNP / ARM CCA)**:
   - 게스트 내부에서 `NGA-Linear ABI`(`#[no_std]`, `Pin<&mut Ephemeral<T>>`, `[rsp_min, stack_top)` 워터마크 영점화)를 집행해 **게스트 가상메모리 내 응답 후 평문 잔류 `0`**을 달성하되, 호스트 하이퍼바이저의 강제 `#VMEXIT` 시 CPU가 레지스터를 암호화된 `VMSA`(DRAM)에 저장함을 정직하게 인정한다(물리 DRAM 기밀성은 SEV-SNP 하드웨어 AES 메모리 암호화 경계에 귀속).
2. **Profile B (`Bare-Metal Sovereign Appliance` — No-SMI Locked Firmware)**:
   - UEFI/BIOS 수준에서 `SMI` 비활성화가 잠금(`SMM_LOCK`) 검증되고 `NMI/#MC` 진입 즉시 `vpxord zmm30/31` 소거 핸들러가 작동하는 베어메탈 전용 폴링 코어에서만 `TRESOR-VAES` 비-DRAM 레지스터 격리를 주장한다.
   - 모든 외부 암호 크레이트/라이브러리는 동일 `-ffixed-zmm30/31` 플래그로 소스 재빌드하며, CI 게이트에서 디스어셈블리 정적 분석기(`nga-objdump-verifier`)가 금지 레지스터 접근 및 비관리 스택 프레임을 전수 차단한다.

### 2.4 Plane 3 보정: `AP / CP` 이중 일관성 쿼럼 분리와 `RFC 9458` 독립 멱등성 (`Paradox 38 · 39`)

`v1.1`의 `Tick-Canonical` 무합의(`0 RTT`) 정렬이 가진 틱 경계 코인 파괴(`20.5%`) 및 `2:2` 파티션 이중지불(`100%`) 모순을 제거하기 위해, Plane 3 I/O를 연산의 대수적 성질에 따라 두 경로로 완전히 분리한다:

| 연산 분류 | 대상 프로토콜 | 쿼럼 조건 ($M=4, d=36$) | 네트워크 라운드 | 노드 장애·파티션 시 동작 (`CAP` 선택) |
| :--- | :--- | :---: | :---: | :--- |
| **경로 A: 불변 조회 (`Immutable BlindRead`)** | 5년 계약 캡슐 열람, 지갑 체인 복구, 보호자 샤드 인출 | **`2-of-4` 노드** ($t+1 = 14 \le 18$ 샤드 교차 합의) | **`0 RTT`** (노드 간 조율 불필요) | **`AP (고가용성)`**: 데이터센터 **2대 동시 완파 시에도 `100%` 무중단 열람·복구** |
| **경로 B: 상태 소각·전이 (`Linearizable AtomicBurn`)** | 블라인드 코인 소비, `Sea-RLN` 슬래싱, `Platypus-Sea`, 협업 스텝 소각 | **`3-of-4` 노드 합의** ($Q_w = 27$ 스트라이프, $2 Q_w = 54 > 36$ 엄밀 교차!) | **`1 RTT`** (`~0.15 ms` 인메모리 RDMA 배치 시퀀싱, 디스크 WAL `0B`) | **`CP (선형화 안전성 / Fail-Closed)`**: 1대 장애 시 무중단(`3/4`), **2대 이상 단절/분할 시 이중지불 차단을 위해 쓰기 즉시 안전 정지** |

- **인메모리 배치 시퀀싱 및 RFC 9458 호환**:
  - 에포크 뷰 리더가 $500\,\mu\text{s}$ 틱 내 유입된 내부 블라인드 널파이어 해시 집합을 묶어 `TickProposal(view, τ, batch_digest)`에 대한 `3-of-4` 서명 합의를 획득한 뒤, 3개 이상의 노드가 **100% 동일한 배치 집합과 정준 순서**로 `AtomicBurn` 및 다중 스트라이프 `DRC`(`d=36, t=13+1`) 기록을 집행한다.
  - 클라이언트가 패킷 유실로 재전송할 때는 `RFC 9458` §6.1에 따라 **완전히 새로운 OHTTP HPKE 암호문**을 생성하며, 서버는 외부 암호문 해시가 아닌 복호화된 내부 `req_idempotency_tag`와 `DRC`로 멱등 응답을 복원한다.

### 2.5 Plane 4 보정: `Platypus-Sea` 발급-소비 완전 비연결 분리, 5년 약관 보존 및 물류 누출 명세 (`Paradox 42-B · 43`)
1. **FIU 여권번호 전수 대입 역추적을 원천 차단한 `Issuance-Spend Unlinkability Split`**:
   - **월 1회 발급 단계**: 전자여권 정부 서명 증명에 대해 FIU 쿼럼이 $I_{u, e} = \text{Threshold-VOPRF}_{\text{FIU}}(\text{"ISSUE\_ONLY"} \parallel \text{ePassport\_ID} \parallel e)$를 평가하여 발급 전용 널파이어로 소각한다(동일 월 2회 이상 신규 발급 리셋 `100%` 차단).
   - **일상 소비 단계**: 실제 지갑 상태 토큰 $\tau_{\text{aml}}^{(0)}$에 각인되는 소비 체인 시드는 $I_{u,e}$가 아니라 **클라이언트가 생성한 순수 256비트 난수 $r_{\text{client}} \stackrel{\$}{\leftarrow} \{0,1\}^{256}$의 은닉 페더슨 커밋먼트**이다(`BBS+ Blind Issuance`). 따라서 FIU 쿼럼 5개 기관 전원이 담합해 전 국민 여권번호($\approx 5 \times 10^7$개)를 전수 대입하더라도 상거래 소비 널파이어 $nf_{\text{aml}}^{(k)} = \text{PRF}_{r_{\text{client}}}(e \parallel k)$는 **단 1건도 역추적할 수 없다(`0%`)**.
2. **전자상거래법 보존 정합성 보완 및 규제 샌드박스 경계**:
   - 거래가 성립된 상품·약관 스냅샷(`CID_ad` 원문, 비개인정보 공개 문서)은 **5년(`60개월`)간 공개 정적 아카이브에 유지**하여 언제든 완전한 계약서 원문으로 재조립·다운로드되게 하며, 분쟁처리 기록(`3년`)은 가변 길이 다중 캡슐 체인(`K × 256B`)을 허용한다.
   - 사업 주체(통신판매업자 / 전자화폐 정산 금융사·VASP / 독립 OHTTP 릴레이)별 법적 의무를 분리하고, `(3,5)` 사법 쿼럼 위탁 봉인 및 소액 누적 한도(`예: 월 500만 원` 정책 파라미터)는 **감독당국 규제 샌드박스·유권해석 검증이 필요한 기술·제도 제안**으로 명확히 위치시킨다.
3. **실물 물류 단계별 관측 속성 및 물리 오라클 투명화**:
   - 지역 캠프 게이트가 기사 배정을 위해 **`배송 섹터 코드`**를 복호화 관측함을 명시하고, 출고 시각 상관 분석 방지를 위한 집하 최소 배치 크기($K_{\text{mix}}$) 조건과 고가품 수취(`BLE/NFC PoD`)·반품(`3PL 검수 게이트`)의 **외부 물리 오라클 신뢰 전제**를 아키텍처 경계로 명문화한다.

---

## 3. 현실화된 종단간 지연시간 예산 및 검증 성숙도 매트릭스 (`Honest Verification Matrix v1.2`)

### 3.1 클라이언트(모바일/웹) 및 서버 현실 지연시간 예산 (`Analytical & Literature Benchmark Baseline`)

| 실행 경로 | 클라이언트(Plane 0) 소요 시간 | 서버(Plane 1–3) 소요 시간 | 병목 원인 및 아키텍처 설계 근거 |
| :--- | :---: | :---: | :--- |
| **콜드 부트스트랩 (`새 기기 첫 시드 합성`)** | **`350 ~ 900 ms`** *(네이티브 모바일)*<br/>`600 ~ 1,500 ms` *(웹 Wasm)* | `~2.5 ms` (`VOPRF` + `0-RTT DPF`) | `Argon2id(64MB, 3-iter)` 로컬 해싱(`120~300ms`) + `1-RTT` 네트워크 왕복(`30~80ms`). `v1.1`의 `12ms`는 시드 복원 직후 대칭 파생/소거 국소 시간으로 정정함 |
| **표준 무인가 결제 (`통합 SNARK 1개 생성·검증`)** | **`180 ~ 480 ms`** *(모바일 네이티브)*<br/>`450 ~ 1,200 ms` *(웹 Wasm SIMD)* | **`~3.2 ms`** (`30μs` 우표 + `1.2ms` SNARK + `0.65ms` `1-RTT` 3/4 쿼럼 소각) | 약 `32,000` 제약 단일 통합 회로(`BLS12-381`) 증명 생성 비용 반영; 터치 결제 UX 임계치(`<= 1.0s`) 내 동작 |
| **불변 계약 열람 / 리콜 대조 (`BlindRead`)** | **`15 ~ 45 ms`** (대칭 PRF + 복호화) | **`~1.1 ms`** (`0-RTT` `2-of-4` DPF 스윕) | 영지식 증명 불필요, 2대 데이터센터 장애 중에도 무중단 응답 |
| **판매자 → 정산소 일괄 세무 정산 (*Nova* IVC)** | 구매자 단말 비용 **`0 ms`** (`64B cm_tx`만 전송) | 배치 건당 평균 **`~8 ~ 25 ms`** (판매자 백엔드 폴딩) | 무거운 *Nova* 폴딩을 구매자 휴대폰에서 제거하고 판매자 서버 정산 배치로 이관 |

### 3.2 검증 등급 및 현재 코드 추적성 정직 공개표 (`2026-12-21` 기준)

| 검증 항목 | 현재 실제 검증 등급 | 관찰·검산된 정확한 사실 (95% 신뢰상한 포함) | 미입증 한계 및 Stage 3 후속 과제 |
| :--- | :---: | :--- | :--- |
| **유저스페이스 RAM 카나리 회귀 검사 (`Plane 2`)** | **단일 호스트(`Win11`) 프로세스 유저 메모리 스캔 [Stage 3 코드 패치 완료]** | `2,667 B` 표준 **`RFC 8439 ChaCha20-Poly1305`** `#[no_std]` Wasm 워커(`SHA-256: 56eebd30...`) 기준 `200건` 처리 후 Node 기본 `1,584회` / 강제 GC `93회` 대비 지정 카나리 **`0건` 미검출** (`72.7 μs/tx`, 기지 평문 해독 `0/100`, 위조 거부 `100/100`) | 측정 범위는 커밋된 유저 가상메모리 내 카나리 패턴에 한정됨(커널·CPU 레지스터·`VMSA`·스왑 제외, 2.3절 프로필 참조) |
| **백색소음 슬랩·쿼럼·AML 대수 모형 (`Plane 0·3·4`)** | **단일 프로세스 파이썬 모형 & `6.75MB` 파일 통계 [Stage 3 코드 패치 완료]** | [entropic_sea_engine.py](../06_poc_prototype/entropic_sea_engine.py)에 `t+1=14` 교차 합의, 다중 스트라이프 `DRC/Sea-RLN`(`3,000건` 인터리빙 `100/100`), `3-of-4 CP` 시퀀서(`2:2` 분할 이중지불 `0/100`) vs `2-of-4 AP` 조회(`100/100`), `DLEQ VOPRF` 비잔틴 배제(`100/100`), FIU 여권 전수대입 추적 `0건` 실제 반영 완료 | 단일 호스트 기능 에뮬레이션이며, 실제 4노드 물리 RDMA 클러스터 및 `BLS12-381` 통합 회로 컴파일 벤치마크는 후속 엔지니어링 과제 |
| **쿼럼 분할·바이트 예산·FIU 비연결성 (`v1.2 신규`)** | **수리 모델 및 파이썬 반례·교정 검산 완료** | `v1.1` `2:2` 분할 이중지불(`100%`)·틱 지터 코인 파괴(`20.5%`) → **`v1.2` `3-of-4` 쿼럼 `0.0%`**; 통합 증명 셀 **`4,096 B` 정확 일치**; FIU 전수 대입 추적 **`3건 → 0건`** 실증 | 실제 4노드 물리 네트워크(RDMA/TCP) 및 실제 `BLS12-381` 회로 컴파일 벤치마크는 후속 엔지니어링 단계 과제 |
| **하드웨어 클럭·실리콘 PUF·실정법 수용성** | **문헌 기반 수식 모델 & 규제 샌드박스 설계 가설** | `zmm30` 소거(`0.57ns`), `TFHE-GPU`(`4.3~40ms`), 전자상거래법·특금법 대체 프로토콜 구조 도출 | 실물 FPGA PUF 칩 환경 시험 및 금융위·개인정보위 유권해석/샌드박스 심의 전까지는 확정 보증으로 사용 금지 |
