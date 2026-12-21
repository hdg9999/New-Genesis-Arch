# New Genesis Architecture (NGA) 시스템 아키텍처 명세 v0.1 (초기 개념본 — v1.0으로 승격 완료)
**부제: 무잔류 기억상실형 연산(Zero-Residue Amnesic Compute) 및 무관계 엔트로피 저장 아키텍처**

> **[아키텍처 승격 안내]**: 본 문서는 Phase 1(2026-12-03) 초기 가설 초안입니다. 이후 `Paradox 6 ~ 27` 해결을 통해 정적 OKVS·Path ORAM·요청별 ASID 재발급 등의 한계를 전면 돌파한 최종 통합 아키텍처는 **[nga_master_architecture_v1.0.md](./nga_master_architecture_v1.0.md)**를 참조하십시오.

---

## 1. 전체 시스템 토폴로지 개요

전통적인 3-Tier 아키텍처(`Web Server → Auth/App Server → RDBMS`)를 전면 폐기하고, NGA는 **4개의 비영속·무인가 계층(Layer 0 ~ Layer 3)**으로 시스템을 재구성한다.

```mermaid
flowchart TD
    subgraph L0["Layer 0: 무저장 주권 엣지 (Zero-Storage Sovereign Edge)"]
        U["사용자 물리 엔트로피 + 기억 시드"] -->|"Fuzzy Extractor (실행 시점 즉석 합성)"| W["일회용 증인 패킷 (Input x + ZK Witness π + Blind Coin c)"]
    end

    subgraph L1["Layer 1: 무로그 블라인드 인그레스 (Zero-Log Blind Ingress)"]
        W -->|"OHTTP / Oblivious QUIC (IP·메타데이터 박리)"| GW["커널 바이패스 스트림 라우터 (No Access Log / No Disk Buffer)"]
    end

    subgraph L2["Layer 2: 초단기 휘발 WIP 트랜스듀서 (Ephemeral Compute Cell)"]
        GW -->|"단일 요청 격리 생성"| CELL["1회용 선형 메모리 아레나 (SEV-SNP/TDX 레지스터 일회용 키)"]
        CELL -->|"No AuthZ: 순수 대수적 변환 y = F(x, π, c)"| OUT["응답 패킷 y + 차기 상태 증인 π'"]
        CELL -.->|"응답 직후 1-Cycle 키 파기 & 강제 Zeroize"| ZERO["완전 소멸 (0 Bytes Residue)"]
    end

    subgraph L3["Layer 3: 엔트로피의 바다 (Entropic Sea — 원칙 4 예외적 영속 계층)"]
        CELL <-->|"불가피한 비동기/이중지불 방지 시에만 Path ORAM 접근"| SEA["Silicon PUF 결속 Epoch-Ring OKVS (외래키 0, 레코드 경계 0, 순수 백색소음 벡터)"]
    end

    OUT --> L0
```

---

## 2. 계층별 핵심 엔지니어링 설계

### Layer 0: 무저장 주권 엣지 (Zero-Storage Sovereign Edge) — *원칙 1 구현*
서버에서 DB를 없앤 뒤 그 데이터를 고스란히 스마트폰 파일에 평문/일반 암호문으로 저장해 두면 "저장한 건 언젠간 털린다"는 대원칙의 반쪽짜리 이행에 불과하다.
- **즉석 증인 합성(On-the-Fly Witness Synthesis)**:
  - 단말기는 이름·주민번호·주소록 같은 원시 데이터를 보관하지 않는다.
  - 민감 연산 시점에 사용자의 생체 신호/기기 물리 편차($bio$)와 패스프레이즈($pw$)를 **퍼지 추출기(Fuzzy Extractor: $\text{Rep}(bio, P) \to r$)** 및 메모리 하드 함수(**Argon2id**)에 통과시켜 마스터 시드를 RAM 위에서만 일시 복원한다.
- **요청 패킷의 자기완결성(Self-Contained Request Envelope)**:
  - 서버로 전송되는 모든 요청 $M$은 세션 쿠키나 `Bearer JWT`를 갖지 않는다. 대신 다음 3요소만으로 구성된 단일 원자 패킷이다:
    $$M = \langle x_{\text{payload}}, \pi_{\text{zk}}, c_{\text{value}} \rangle$$
    - $x_{\text{payload}}$: 지금 당장 변환 처리할 작업 데이터 (필요 시 TFHE 동형암호화 상태)
    - $\pi_{\text{zk}}$: 선행 비즈니스 단계를 거쳤음을 증명하는 영지식 증인 (Unlinkable BBS+ / zk-SNARK 증명)
    - $c_{\text{value}}$: 연산 비용 또는 가치를 지불하는 은닉 서명 코인 (GNU Taler형 블라인드 토큰) 또는 스팸 방지 일회용 토큰 (Privacy Pass / RLN)

---

### Layer 1: 무로그 블라인드 인그레스 (Zero-Log Blind Ingress) — *원칙 1·3 보조*
일반 웹서비스는 애플리케이션이 아무것도 안 저장해도 앞단의 CDN, 로드밸런서, NGINX가 클라이언트 IP, 요청 URL, 타임스탬프, TLS 세션 티켓을 디스크 로그에 줄줄이 남긴다.
- **Oblivious HTTP (IETF RFC 9458) / Oblivious Relay 기본 적용**:
  - 인그레스 게이트웨이조차 *"누가(IP) 무슨 요청(Payload)을 보냈는지"* 동시에 알 수 없도록 네트워크 메타데이터(IP)와 암호화된 요청 본문을 물리적으로 분리 중계한다.
- **Zero-Buffer Kernel Bypass**:
  - OS 커널의 소켓 버퍼나 프록시 임시 파일(`/var/lib/nginx/body` 등)에 데이터가 스필오버(Spillover)되는 현상을 원천 차단하기 위해 `io_uring` / DPDK 기반 인메모리 제로카피 파이프라인으로 Layer 2 샌드박스에 직결한다.
  - 액세스 로그 데몬(`syslog`, `journald`)을 아예 탑재하지 않은 불변(Immutable) 롬 이미지로 구동한다.

---

### Layer 2: 무인가·초단기 휘발 WIP 트랜스듀서 (Ephemeral Compute Cell) — *원칙 2·3 핵심*

#### 2-1. `Authorization` 코드 계층의 완전한 소멸 (원칙 2)
기존 백엔드의 `AuthMiddleware` → `UserRepository.findById()` → `RoleGuard.canActivate()` 흐름을 완전히 제거한다.
- **대수적 게이트키핑(Algebraic Gatekeeping)**:
  - NGA 애플리케이션에는 `User` 객체도 없고 `Permission` 열거형도 없다.
  - 모든 엔드포인트는 순수 수학 함수 $y = \mathcal{F}(x, \pi, c)$ 형태를 띤다:
    1. 암호학적 검증기 `VerifyProof(vk_service, π, Hash(x))`가 참($1$)을 반환하지 않으면, 아예 복호화 키 파생이나 상태 전이 방정식의 해가 도출되지 않는다(Witness Encryption 원리).
    2. 즉 개발자가 실수로 `if (!isAuthorized) return 403;` 한 줄을 빼먹어서 뚫리는 **Broken Access Control 취약점이 구조적으로 발생할 수 없다.**

#### 2-2. 마이크로초 단위의 완전 휘발 메커니즘 (원칙 3)
요청이 들어와 응답이 나갈 때까지($\Delta t_{\text{WIP}}$, 통상 1ms ~ 50ms)만 존재하는 **일회용 실행 셀(Ephemeral Cell)** 구조다:
1. **비(非)GC 선형 메모리 아레나(Linear Bump Arena)**:
   - 가비지 컬렉터(GC)가 있는 런타임을 배제하고, 요청 하나당 고정된 연속 가상 메모리 영역(Arena) 하나를 할당한다. 요청 처리 중 발생하는 모든 변수·버퍼는 오직 이 아레나 내부에만 배정된다(스왑 비활성화 `mlock` 강제).
2. **이중 소멸(Dual-Layer Vaporization)**: HTTP/QUIC 응답의 마지막 바이트가 NIC 송신 큐를 떠나는 즉시 두 가지 파괴 작업이 동시에 실행된다:
   - **소프트웨어 영점화**: 컴파일러 최적화(Dead-Store Elimination)가 절대 생략할 수 없는 하드웨어 배리어 명령(`memset_explicit` / Rust `zeroize` + `compiler_fence`)으로 아레나 전체와 스택 프레임을 `0x00`으로 덮어쓴다.
   - **하드웨어 암호학적 즉각 파기(CPU Register Key Destruction)**: AMD SEV-SNP / Intel TDX / 메모리 암호화 엔진을 활용해 각 아레나(또는 초경량 MicroVM 슬롯)를 CPU 내부 전용 레지스터 키 $K_{\text{req}}$로 실시간 암호화한다. 응답 직후 레지스터의 $K_{\text{req}}$를 난수로 덮어쓰면, 단 **1 클럭 사이클** 만에 DRAM 소자에 남아있는 물리적 잔류 전하마저 영원히 복호화 불가능한 열잡음으로 변한다.
3. **고민감 연산을 위한 Blind WIP 옵션**:
   - *"완전 실시간으로 메모리 스냅샷을 통째로 따이는 극단적 상황"*마저 방어해야 하는 초고위험 연산(예: 의료/금융 판정)의 경우, 입력 $x$를 **TFHE(고속 완전동형암호)** 암호문 상태로 받아 연산 셀조차 평문을 전혀 보지 못한 채 암호문 위에서 논리 게이트를 평가하고 암호문 응답을 반환한다.

---

### Layer 3: 엔트로피의 바다 (The Entropic Sea) — *원칙 4 핵심*

이중지불 방지용 널파이어(Nullifier)나 비동기 전달 슬롯처럼 **시간 예측이 불가능해 부득이하게 영속해야 하는 극소수 자원**만을 수용하는 특수 저장 계층이다.

#### 3-1. 왜 RDB/NoSQL이 아닌 '엔트로피의 바다(OKVS)'인가?
일반 DB(심지어 전체 암호화된 DB)는 레코드 경계, 테이블 구분, 레코드 개수, 외래키(Foreign Key) 포인터가 존재한다. 반면 **Entropic Sea**는 디스크 전체가 시작부터 끝까지 고정 크기(예: 16GB)의 단일 배열 $\mathbf{S} \in \mathbb{F}_{2^{128}}^m$ 하나뿐이다.
- **Garimella et al. (CRYPTO 2021) OKVS 인코딩**:
  - 유효한 키-값 쌍 $(k_i, v_i)$들을 저장할 때 특정 주소 칸에 $v_i$를 적는 것이 아니라, 해시 함수들이 지정하는 희소 밴드 행렬(Sparse Band Matrix) $\mathbf{M}(k_i)$에 대해 선형 방정식 $\langle \mathbf{M}(k_i), \mathbf{S} \rangle = v_i$를 만족하도록 전체 벡터 $\mathbf{S}$의 원소들을 연립방정식으로 풀어 배치하고 자유 변수는 순수 난수(CSPRNG)로 채운다!
  - **결과 1 (존재 은닉)**: 저장소에 데이터가 1건 들어있든 100만 건 들어있든 디스크 용량과 엔트로피 분포는 완벽히 동일한 백색소음이다.
  - **결과 2 (가짜 조회 구별 불가)**: 해커가 임의의 키 $k_{\text{guess}}$로 $\langle \mathbf{M}(k_{\text{guess}}), \mathbf{S} \rangle$를 계산하면 언제나 128비트 난수 조각이 튀어나온다. 그것이 진짜 데이터인지 빈 허공을 읽은 것인지 판별할 방법이 수학적으로 존재하지 않는다!

#### 3-2. 물리 하드웨어 결속 (Silicon PUF Entanglement — 원칙 4-1)
디스크 이미지 $\mathbf{S}$를 통째로 탈취해 다른 컴퓨터나 해커의 클라우드에 마운트하더라도 해석 자체가 불가능하도록 **반도체 물리 복제방지 함수(Silicon PUF)**를 결합한다:
- OKVS의 행렬 생성 시드와 값 마스킹 패드는 디스크나 KMS 파일에 저장되지 않고, 오직 해당 서버 메인보드/CPU 실리콘 칩의 미세 공정 편차에 전기적 자극(Challenge)을 가했을 때만 실시간 출력되는 PUF 고유 응답값 $\omega_{\text{PUF}} = \text{PUF}(C)$와 결합된다:
  $$k_{\text{internal}} = \text{HMAC}(\omega_{\text{PUF}}, k_{\text{logical}}), \quad v_{\text{masked}} = v \oplus \text{PRF}_{\omega_{\text{PUF}}}(k_{\text{logical}})$$
- 다른 하드웨어 기종이나 복제된 가상머신에서는 $\omega_{\text{PUF}}$가 물리적으로 재현될 수 없으므로, 탈취된 $\mathbf{S}$는 그 어떤 슈퍼컴퓨터에서도 의미 없는 무작위 비트열에 불과하다.

#### 3-3. 외래키 완전 철폐: 일시적 증인 도약 (Ephemeral PRF Hop — 원칙 4-2)
비즈니스적으로 자원 $A$(예: 에스크로 원장 항목)와 자원 $B$(예: 비동기 정산 슬롯)가 부모-자식 관계를 가질 때, **절대로 $A$ 안에 $B$의 주소나 ID를 적지 않는다.**
- 대신 $B$의 좌표 키 $k_B$는 오직 WIP 순간에 외부 요청자가 제시한 일회성 증인 $w$와 $A$의 복원 상태를 합성해야만 순간적으로 계산된다:
  $$k_B = \text{PRF}_{w}(\text{Unmask}(v_A) \parallel \text{"NEXT\_HOP"})$$
- 작업(WIP)이 끝나 $w$가 메모리에서 영점화(원칙 3)되는 순간, 저장소 내의 $A$와 $B$를 잇는 다리는 우주상에서 소멸한다. 탈취된 디스크에는 외래키도, 그래프 간선도, 인덱스도 없으며, 실시간 디스크 접근 패턴마저 **Path ORAM**이 매 접근마다 무작위로 재배치하므로 연관 추적이 완전히 불가능하다.
