# Layer 3 상세 명세: Entropic Sea Engine v1.0
**부제: 무이력 동적 망각 링(BMD-ORing), 이기종 실리콘 PUF 램프 분산, 무상태 DPF 메트로놈을 결합한 원칙 4 완전 구현체**

---

## 1. 서론 및 근본 이론적 한계 정리 (The Blind Mutability Trilemma)

New Genesis Architecture (NGA)의 **원칙 1(무저장)**과 **원칙 3(초단기간 휘발)**에도 불구하고, 열역학적·물리적 비동시성 때문에 즉시 휘발시킬 수 없는 극소수 상태가 존재한다:
1. **유형 I — 일회성 소비 증명(Nullifier)**: 무기명 블라인드 코인이나 일회용 실행권의 이중지불·재전송 공격을 차단하기 위한 소비 흔적.
2. **유형 II — 기간 미정 비동기 슬롯(Asynchronous State Cell)**: 에스크로, 다자간 순차 승인, 장기 배송·반품 증인처럼 다음 주체가 언제 나타날지 예측할 수 없는 상태 전달체.

**원칙 4**는 이러한 예외적 영속 자원에 대해 두 가지 절대 조건을 부과한다:
- **원칙 4-1 (인간·타기종 판독불가)**: 저장 매체는 물론 시스템을 통째로 탈취하더라도 원래의 물리 하드웨어 맥락 밖에서는 데이터와 백색소음을 구별하거나 해석할 수 없어야 한다.
- **원칙 4-2 (완전 무관계성)**: 비즈니스적으로 연결된 두 자원 $A, B$라도 저장소 내부에는 외래키(Foreign Key), 포인터, 인덱스, 레코드 경계, 심지어 **총 저장 건수($N$)**조차 노출되어서는 안 된다.

### 1.1 정적 OKVS를 동적 저장소에 그대로 쓸 수 없는 이유 (Paradox 6)
Phase 1에서 채택한 **OKVS**(*Garimella et al., CRYPTO 2021*) 및 최신 **RB-OKVS**(*Bienstock et al., USENIX Security 2023*, 적재율 $n/m \approx 0.97$)는 $n$개의 키-값 집합 전체가 한꺼번에 주어졌을 때 연립선형방정식 $\mathbf{M}\mathbf{S} = \mathbf{v}$를 가우스 소거법으로 풀어 단일 난수 벡터 $\mathbf{S}$를 생성하는 **정적 일괄 인코더(Static Batch Encoder)**이다.

이를 실시간으로 건별 삽입이 일어나는 동적 환경에 그대로 적용하면 치명적인 모순에 직면한다:

> **정리 1 (무식별 서버 측 컴팩션 및 무충돌 제자리 갱신의 불가능성 — Blind Mutability Trilemma)**  
> 하드웨어 루트 키 $\omega_{\text{PUF}}$를 가진 상태에서도 활성 키 집합 $\mathcal{K}_{\text{active}}$와 총 레코드 수 $N = |\mathcal{K}_{\text{active}}|$에 대한 노출 정보량이 $I(\mathbf{S}; \mathcal{K}_{\text{active}}, N \mid \omega_{\text{PUF}}) = 0$인 고정 크기 저장소 $\mathbf{S}$를 가정하자.  
> 1. **제자리 선형 갱신 모순**: 서버가 과거 삽입된 키 목록 $\{k_1, \dots, k_{i-1}\}$이나 기저 행렬(Basis Matrix, $\text{rank} = i-1$ 노출!)을 별도 보관하지 않는 한, 신규 키 $k_i$에 대해 $\langle \mathbf{m}(k_i), \mathbf{S} \rangle = v_i$가 되도록 $\mathbf{S}$의 원소를 수정하면 지지집합(Support)이 겹치는 기존 키 $k_j$의 디코딩 값 $\langle \mathbf{m}(k_j), \mathbf{S} \rangle$이 평균 $w \cdot (N/m)$건 즉시 파괴된다.  
> 2. **무식별 컴팩션 불가능성**: 에포크 전환 시 서버 스스로 $\mathbf{S}$ 내부의 어느 좌표가 유효 데이터이고 어느 좌표가 백색소음인지 판별할 수 있다면, 서버를 장악한 공격자 역시 전수 스캔을 통해 총 저장 건수 $N$을 정확히 셀 수 있게 되어 Volume-Hiding 공리가 붕괴한다. 역으로 서버가 이를 판별할 수 없다면, 외부 증인 재투입 없는 서버 단독 LSM 컴팩션(유효 데이터만 추려 새 OKVS로 이주)은 암호학적으로 불가능하다.

### 1.2 NGA의 해법: 정적·동적 이중 영역 분리 (Dual-Regime Architecture)
정리 1에 입각하여, Entropic Sea Engine v1.0은 저장 대상을 두 영역으로 엄밀히 분리한다:
- **정적 봉인 영역 (Sealed Batch Zone — RB-OKVS)**: 에포크 시작 시점에 일괄 확정되는 공개 검증 상수·폐기 목록 등은 단일 WIP 배치 내에서 **RB-OKVS**($n/m = 0.97$, 오차 $0$)로 인코딩한 뒤 입력 목록을 즉시 영점화한다.
- **동적 스트리밍 영역 (Live Blind Zone — BMD-ORing)**: 실시간으로 1건씩 유입되는 널파이어와 비동기 슬롯은 과거 키 이력을 단 1비트도 기억하지 않는 **스트라이프 블라인드 MDS 분산 망각 링(Striped Blind MDS-Dispersed Oblivious Ring, BMD-ORing)**에 용해시켜, **점유율 은닉($I=0$)**과 **무시 가능한 복원 실패율($\epsilon_{\text{fail}} \le 2^{-66}$)**을 동시에 달성한다.

---

## 2. 핵심 데이터 플레인: Striped BMD-ORing 수학적 명세

### 2.1 단일 백색소음 슬랩 기하구조 (Uniform White-Noise Geometry)
하나의 에포크 슬랩 $\mathbf{S}$는 파일시스템도, 테이블 헤더도, 여유 공간 비트맵(Free-space Bitmap)도 없는 고정 길이 원시 배열이다:

$$\mathbf{S} \in \left(\{0,1\}^{128}\right)^m, \quad m = d \cdot m'$$

- 전체 $m$개의 슬롯(각 16바이트 = 128비트)은 논리적으로 길이 $m'$인 **$d$개의 연속 스트라이프(Stripe)** $\mathbf{S}_1, \mathbf{S}_2, \dots, \mathbf{S}_d$로 균등 분할된다.
- 슬랩 생성 시점($t=0$)에 모든 슬롯 $\mathbf{S}[0 \dots m-1]$은 하드웨어 진성 난수 생성기(`RDSEED` + PUF 시드 스트림)에서 추출한 순수 백색소음으로 초기화된다.
- 스트라이프 분할 덕분에 단일 키의 $d$개 샤드는 **자기 자신과 절대 충돌하지 않으며(Self-Collision $= 0$)**, 서로 다른 키 간 샤드 덮어쓰기 사건 $E_1, \dots, E_d$는 암호학적 PRF 가정하에 **완벽히 상호 독립(Mutually Independent)**이 된다.

### 2.2 유형 I (이중지불 방지 널파이어): `K-of-D` 무상태 비콘 프로토콜
블라인드 코인 또는 일회용 실행권의 널파이어 $nf \in \{0,1\}^{256}$이 영지식 증명 $\pi_{\text{zk}}$와 함께 WIP 셀에 유입되면, 다음 상수 시간(Constant-Time) 연산이 수행된다:

1. 각 스트라이프 $r \in \{1, \dots, d\}$에 대해 PUF 에포크 키 $\Omega_e$로 물리 좌표와 비콘 값을 파생한다:
   $$\text{idx}_r = (r - 1)m' + \left(\text{PRF}^{(1)}_{\Omega_e}(nf \parallel r) \bmod m'\right)$$
   $$\beta_r = \text{PRF}^{(2)}_{\Omega_e}(\text{"BEACON"} \parallel nf \parallel r) \in \{0,1\}^{128}$$
2. $d$개 슬롯을 모두 읽어 일치 개수를 분기문 없이(Bitwise Constant-Time) 합산한다:
   $$c = \sum_{r=1}^{d} \mathbb{I}\big(\mathbf{S}[\text{idx}_r] \stackrel{?}{=} \beta_r\big)$$
3. 판정 기준 임계치 $t$에 대해 `is_spent = (c >= t)`를 계산하고, **성공·실패 여부와 무관하게** 모든 $r \in \{1, \dots, d\}$에 대해 $\mathbf{S}[\text{idx}_r] \leftarrow \beta_r$를 덮어쓴다(멱등성 보장 및 읽기/쓰기 버스 패턴 단일화).

- **위양성(미사용 코인을 사용됨으로 오판할 확률)**: 미사용 $nf$에 대해 임의의 슬롯이 우연히 $\beta_r$와 일치할 확률은 $2^{-128}$이므로,
  $$\Pr[\text{FalsePositive}] = \sum_{u=t}^{d} \binom{d}{u} (2^{-128})^u (1 - 2^{-128})^{d-u} \le \binom{d}{t} 2^{-128t} \ll 2^{-500} \quad (t \ge 4)$$
- **위음성(사용된 코인이 후속 덮어쓰기로 지워질 확률)**: 후속 $(N-1)$개 키가 삽입된 뒤에도 최소 $t$개 이상의 비콘이 생존할 확률로 귀결되며, 아래 2.4절의 정리 2에 의해 $\le 2^{-66}$으로 억제된다.

### 2.3 유형 II (비동기 상태 슬롯): 증인 분리형 램프 MDS 분산 (`Split-Witness Ramp MDS`)
비동기 상태 페이로드 $v \in \{0,1\}^{256}$($k_{\text{msg}} = 4$개의 64비트 심볼)을 저장할 때는 **서버와 PUF조차 데이터의 진위나 내용을 알 수 없도록** 외부 증인 $w \in \{0,1\}^{256}$을 두 개의 직교 서브키로 분리한다:

$$k_{\text{coord}} = \text{PRF}_w(\text{"COORD"}), \qquad k_{\text{wit}} = \text{PRF}_w(\text{"MASK"})$$

1. **Blakley-Meadows / Yamamoto $(t, k_{\text{rand}}, d)$ 램프 비밀분산 인코딩**:
   - 단일 노드 탈취 시 정보이론적 완전 보안($I=0$)을 달성하기 위해, $k_{\text{rand}}$개의 순수 난수 심볼 $(u_1, \dots, u_{k_{\text{rand}}}) \stackrel{\$}{\leftarrow} (\mathbb{F}_{2^{64}})^{k_{\text{rand}}}$를 생성하고 메시지 심볼 $(v_1, \dots, v_{k_{\text{msg}}})$와 결합하여 차수 $t - 1 = k_{\text{rand}} + k_{\text{msg}} - 1$인 유한체 다항식 $P(X) \in \mathbb{F}_{2^{64}}[X]$를 구성한다.
   - 서로 다른 평가점 $\alpha_1, \dots, \alpha_d \in \mathbb{F}_{2^{64}} \setminus \{0\}$에서 코드워드 샤드 $y_r = P(\alpha_r) \in \{0,1\}^{64}$ ($r = 1, \dots, d$)를 계산한다.
2. **이중 마스킹 및 블라인드 기록 (`BlindWrite`)**:
   - 호출자(클라이언트 Layer 0 또는 Blind WIP)는 각 샤드에 증인 전용 무결성 태그 $\tau_r = \text{PRF}_{k_{\text{wit}}}(\text{"TAG"} \parallel r \parallel y_r) \in \{0,1\}^{64}$를 붙이고 증인 패드를 씌운다:
     $$z_r = (y_r \parallel \tau_r) \oplus \text{PRF}_{k_{\text{wit}}}(\text{"PAD"} \parallel r) \in \{0,1\}^{128}$$
   - Layer 3 엔진은 오직 $(k_{\text{coord}}, \{z_r\}_{r=1}^d)$만 전달받아 PUF 에포크 패드를 한 겹 더 씌워 덮어쓴다:
     $$\mathbf{S}[\text{idx}_r(k_{\text{coord}})] \leftarrow z_r \oplus \text{PRF}^{(2)}_{\Omega_e}(\text{"CELL"} \parallel k_{\text{coord}} \parallel r)$$
3. **무식별 조회 및 라그랑주 복원 (`BlindRead`)**:
   - 조회 시 Layer 3는 $k_{\text{coord}}$가 가리키는 $d$개 슬롯에서 PUF 패드만 벗겨낸 $\{z'_r\}_{r=1}^d$를 반환한다. **Layer 3 서버는 $k_{\text{wit}}$를 모르므로 방금 읽은 슬롯이 실제 비즈니스 데이터인지, 이미 만료된 슬롯인지, 한 번도 쓰인 적 없는 빈 허공(가짜 키 조회)인지 수학적으로 판별할 수 없다!**
   - 오직 정당한 외부 증인 $w$를 가진 주체만이 $k_{\text{wit}}$로 패드를 벗기고 $\hat{\tau}_r$가 일치하는 정상 샤드 집합 $\mathcal{V} = \{(r, \hat{y}_r)\}$를 추려, $|\mathcal{V}| \ge t$일 때 유한체 반데르몬드/라그랑주 보간(Lagrange Interpolation)으로 원본 $v$를 오차 없이 복원한다.

### 2.4 엄밀한 복원 실패 확률 상한 (Exact Binomial Tail Bound)

> **정리 2 (BMD-ORing 무이력 덮어쓰기 생존 정리)**  
> 크기 $m = d \cdot m'$인 슬랩에 최대 $N$개의 서로 다른 키가 과거 이력 참조 없이 순차 기록될 때, 가장 먼저 기록된 최악 조건 키 $k_1$의 개별 샤드 $r \in \{1, \dots, d\}$가 후속 $(N-1)$개 키에 의해 덮어쓰일 확률은 정확히 다음과 같다:
> $$p_{\text{hit}} = 1 - \left(1 - \frac{d}{m}\right)^{N-1} \le 1 - e^{-\frac{Nd}{m}}$$
> 스트라이프 분리에 의해 $d$개 샤드의 피격 여부는 서로 독립이므로, $t$개 미만의 샤드만 생존하여 복원에 실패할 정확한 확률 $P_{\text{fail}}$은 다음과 같다:
> $$P_{\text{fail}}(N, m, d, t) = \sum_{u = d - t + 1}^{d} \binom{d}{u} p_{\text{hit}}^{u} (1 - p_{\text{hit}})^{d - u}$$

아래 표는 활성 키 $N = 1{,}000{,}000$건 기준 설계 파라미터별 정확한 복원 실패 확률과 메모리 비용을 수치 계산한 결과이다:

| 운용 프로파일 | 슬롯 배수 ($m/N$) | 샤드 수 ($d$) | 복원 임계치 ($t$) | 샤드 피격률 ($p_{\text{hit}}$) | 복원 실패 확률 ($P_{\text{fail}}$) | 키당 총 용량 | 비고 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **경량 캐시형** | $128$ | $24$ | $4$ | $0.1710$ | $9.24 \times 10^{-14}$ ($2^{-43.30}$) | $2.00\text{ KB}$ | 단기 스팸 방지 널파이어 적합 |
| **표준 무결성형** | $192$ | $32$ | $4$ | $0.1535$ | $\mathbf{7.67 \times 10^{-21}}$ ($\mathbf{2^{-66.82}}$) | $3.00\text{ KB}$ | ECC RAM 하드웨어 오류율 미만 |
| **초고신뢰 단일계층** | $256$ | $36$ | $4$ | $0.1312$ | $\mathbf{3.69 \times 10^{-26}}$ ($\mathbf{2^{-84.49}}$) | $4.00\text{ KB}$ | OS 단일 페이지(4KB) 크기와 동일 |
| **4-노드 본체탈취 면역형** | $504$ | $36$ | $13$ ($k_{\text{rand}}=9$) | $0.0689$ | $\mathbf{7.31 \times 10^{-20}}$ ($\mathbf{2^{-63.57}}$) | $7.88\text{ KB}$ | 서버 1대 통째 탈취 시 $I = 0$ 보장 |

> **핵심 시사점**: 활성 비동기 상태 **100만 건**을 완벽한 백색소음 속에 은닉하는 데 필요한 전체 용량은 표준형 기준 **단 3.0 GB**, 4-노드 본체탈취 면역형 기준 4대 합산 **7.88 GB(노드당 1.97 GB)**에 불과하여, 디스크 스왑 없이 **전량 암호화 DRAM 상주 운용**이 가능하다!

---

## 3. 무식별 가비지 컬렉션 (`D-2`): 다중 지평 에포크 링과 암호학적 임대료

저장소 스스로 어느 비트가 살아있는 데이터인지 전혀 모르는 상태에서 용량 포화($N/m$ 임계치 초과)를 막고 만료 자원을 회수하기 위해 **다중 지평 에포크 회전 링(Multi-Horizon Epoch-Rotated Ring)**을 도입한다.

```mermaid
flowchart LR
    subgraph RING["다중 지평 에포크 회전 링 (Multi-Horizon Epoch Ring)"]
        direction TB
        H0["Horizon 0 (초단기 링: ΔT = 1시간 × 4 슬랩)<br/>용도: API 재전송·RLN 널파이어"]
        H1["Horizon 1 (표준 링: ΔT = 7일 × 4 슬랩)<br/>용도: 일반 택배·비동기 결제 슬롯"]
        H2["Horizon 2 (심층 링: ΔT = 90일 × 4 슬랩)<br/>용도: 장기 에스크로·환불 보증 슬롯"]
    end

    WIP["WIP 변환 셀"] -->|"신규 기록: 항상 현재 활성 슬랩 S^(e)에만 투입"| RING
    WIP -->|"조회: 최근 R개 슬랩 병렬 상수시간 스캔"| RING
    RING -->|"에포크 만료 시: CPU 레지스터 에포크 솔트 s_e 파기<br/>+ 전 슬롯 하드웨어 CSPRNG 백색소음 재덮어쓰기"| GC["완전 무식별 소멸 (스캔 비용 0)"]
```

### 3.1 무스캔 원자적 증발 (Zero-Scan Atomic Epoch Evaporation)
각 지평 $h \in \{0, 1, 2\}$는 $R = 4$개의 고정 크기 슬랩 $\mathbf{S}_h^{(0)}, \dots, \mathbf{S}_h^{(3)}$을 순환 운용한다:
- **쓰기**: 현재 시각 $t$에 해당하는 활성 에포크 $e = \lfloor t / \Delta T_h \rfloor \bmod R$의 슬랩 $\mathbf{S}_h^{(e)}$에만 기록한다.
- **읽기**: 최근 $R - 1 = 3$개 유효 슬랩을 상수 시간에 병렬 조회한다(최소 보장 수명 $(R-2)\Delta T_h \sim (R-1)\Delta T_h$).
- **가비지 컬렉션**: 에포크 시계가 한 칸 전진할 때 가장 오래된 슬랩 $\mathbf{S}_h^{(e+1 \bmod R)}$에 대해 **어떠한 조건 검사나 유효 레코드 스캔도 수행하지 않고**:
  1. CPU 내부 전용 레지스터에만 보관 중이던 해당 슬랩의 에포크 솔트 $s_{h, e_{\text{old}}}$를 즉시 파기(`1-Cycle Crypto-Erasure`)하고,
  2. 백그라운드 DMA 스트림으로 슬랩 전체를 신선한 하드웨어 난수(`RDSEED`)로 덮어쓴다.
- **분포적 소거(Distributional Erasure)**: 회전 직전($N$건 적재 상태)과 회전 직후($0$건 초기 상태) 모두 슬랩의 바이트 분포는 $\mathcal{U}(\{0,1\}^{128})^m$으로 동일하므로, 외부 감청자는 청소 전후의 용량 변화조차 관측할 수 없다.

### 3.2 기간 예측 불가 작업을 위한 '무관계 재염장 도약 (`Consume-and-Hop` Renewal)'
원칙 4의 핵심 전제인 *"세관 통관 지연이나 장기 분쟁처럼 종료 시점을 미리 예측할 수 없는 작업"*이 지평 수명 $(R-1)\Delta T_h$를 초과할 경우 어떻게 보존되는가?
1. **암호학적 저장 임대료(Cryptographic Storage Postage)**: 장기 지평($H_1, H_2$)에 슬롯을 생성하려면 요청 패킷의 블라인드 코인 $c_{\text{value}}$에서 지평 길이에 비례하는 미세 수수료가 연료로 소각된다. 이는 계정이나 IP 차단 없이도 악성 봇의 슬랩 고갈 공격(Storage Exhaustion DoS)을 경제학적으로 원천 차단한다.
2. **외부 증인 주도 무관계 도약 갱신(Zero-Linkage Lease Hop)**: 만료가 임박했으나 아직 후속 단계가 완료되지 않은 경우, 증인(또는 갱신 전용 부분 증인 $w_{\text{renew}}$)을 보유한 대기 주체가 만료 전 `Consume-and-Hop` 요청을 전송한다:
   - 이전 에포크 슬랩의 $k_{\text{coord}}^{(j)} = \text{PRF}_w(\text{"HOP"} \parallel j)$에서 상태를 읽는 즉시 해당 슬롯들을 난수로 덮어써 조기 파기하고,
   - 현재 최신 에포크 슬랩의 **완전히 새로운 무관계 좌표** $k_{\text{coord}}^{(j+1)} = \text{PRF}_w(\text{"HOP"} \parallel j+1)$에 새로운 난수 다항식 $P'(X)$로 재인코딩해 기록한다.
   - 결과적으로 서버 개입 없이도 필요한 기간만큼 무한 연장이 가능하면서, 구 좌표 $k^{(j)}$와 신 좌표 $k^{(j+1)}$ 사이에는 **어떠한 온디스크 연결고리도 남지 않으며**, 방치된 유령 작업은 추가 비용 없이 자동 증발한다!

---

## 4. 3중 실리콘 물리 결속 (`D-3`): 디스크 복제·콜드부트·서버 본체 통째 탈취 방어

단순히 키를 KMS나 TPM 비휘발성 메모리에 저장하면 칩 디캡핑(Decapping)이나 버스 프루빙에 뚫리며, 단일 서버 PUF에만 의존하면 **공격자가 서버 본체(CPU + 메인보드 + 디스크)를 통째로 훔쳐가 전원을 켜는 물리 탈취 공격**에 노출된다. Entropic Sea는 **3중 실리콘 결속(Tri-Anchor Silicon Entanglement)**으로 이를 원천 봉쇄한다.

```mermaid
flowchart TD
    subgraph N1["Node 1: x86_64 (AMD SEV-SNP)"]
        P1["SRAM/Arbiter PUF 1 + 무누출 퍼지 추출기"] -->|"9개 스트라이프 (r=1..9)"| S1["로컬 백색소음 슬랩 S_1"]
    end
    subgraph N2["Node 2: ARM64 (CCA Realm)"]
        P2["Silicon PUF 2 + ARM SVE2 치환 회로"] -->|"9개 스트라이프 (r=10..18)"| S2["로컬 백색소음 슬랩 S_2"]
    end
    subgraph N3["Node 3: RISC-V (Keystone TEE)"]
        P3["Ring-Oscillator PUF 3"] -->|"9개 스트라이프 (r=19..27)"| S3["로컬 백색소음 슬랩 S_3"]
    end
    subgraph N4["Node 4: FPGA 보안 가속기"]
        P4["LUT Arbiter PUF 4"] -->|"9개 스트라이프 (r=28..36)"| S4["로컬 백색소음 슬랩 S_4"]
    end

    WIP["Layer 2 WIP 셀"] -->|"Ramp MDS (d=36, t=13, k_rand=9)<br/>샤드 분산 전송"| N1 & N2 & N3 & N4
```

### 4.1 1차 앵커: 로컬 실리콘 PUF + 영지식 신드롬 퍼지 추출기
각 물리 노드 $j \in \{1, \dots, M\}$는 비휘발성 디스크/플래시에 루트 키를 **단 1비트도 기록하지 않는다**.
- 부팅 시 반도체 미세 공정 편차에서 기인한 초기화되지 않은 온칩 SRAM 패턴 또는 Arbiter 지연 응답 $\tilde{\omega}_j$를 측정한다.
- 온도·전압 미세 흔들림($\text{BER}_{\text{intra}} \le 3\%$)을 보정하기 위해 코드-오프셋 퍼지 추출기(*Dodis et al., SICOMP 2008*; *Bösch et al., CHES 2008*)를 사용한다:
  $$R_{\text{PUF}}^{(j)} = \text{Ext}\big(\tilde{\omega}_j \oplus \text{BCH.Decode}(\text{Syn}(\tilde{\omega}_j) \oplus P_j),\; \text{seed}_j\big)$$
- Leftover Hash Lemma에 의해 보조 데이터 $P_j$가 노출되더라도 추출된 256비트 실리콘 시드 $R_{\text{PUF}}^{(j)}$는 균일 분포와 통계적 거리 $2^{-128}$ 이내이며, 타 기종·타 물리 칩에서는 해밍 거리가 $\approx 50\%$로 벌어져 복원이 물리적으로 불가능하다.

### 4.2 2차 앵커: 전원 차단 즉시 증발하는 휘발성 쿼럼 에포크 솔트 (`Volatile Quorum Salt`)
각 노드의 실제 에포크 마스킹 키 $\Omega_{e}^{(j)}$는 로컬 PUF 단독으로 결정되지 않고, 원격 이기종 노드들과의 원격 증명(Remote Attestation) 합의 하에 생성되어 **오직 CPU 내부 휘발성 레지스터/암호화 페이지에만 상주하는 에포크 솔트 $s_e$**와 결합된다:
$$\Omega_{e}^{(j)} = \text{HKDF}\big(R_{\text{PUF}}^{(j)},\; s_e \parallel \text{ISA\_Arch\_Tag}_j\big)$$
- **콜드 탈취(Cold Chassis Theft) 완전 무력화**: 공격자가 데이터센터에 침입해 서버 전원선을 뽑아 본체를 훔쳐 나가는 순간, $s_e$가 소멸한다. 공격자 실험실에서 동일 본체를 다시 부팅하더라도 나머지 $M-1$개 원격 이기종 노드의 쿼럼 서명 없이는 과거 $s_e$가 절대 재합성되지 않으므로 로컬 슬랩은 영구적인 열잡음으로 남는다.

### 4.3 3차 앵커: 이기종 아키텍처 간 `POTSHARDS` 램프 비밀분산 (무조건적 $I = 0$ 증명)
공격자가 무정전 전원장치(Hot-UPS)를 연결한 채 살아있는 서버 1대를 통째로 탈취하거나 특정 CPU 벤더(예: x86 마이크로코드)의 제로데이를 뚫는 최악의 시나리오마저 방어하기 위해, *POTSHARDS*(*Storer et al., USENIX FAST 2007*) 철학과 2.3절의 **$(13, 9, 36)$ 램프 비밀분산**을 결합한다:
- 총 $d = 36$개 스트라이프를 서로 다른 명령어 집합(ISA)과 실리콘 공정으로 제작된 $M = 4$종의 물리 노드(`x86 SEV-SNP`, `ARM64 CCA`, `RISC-V Keystone`, `FPGA LUT PUF`)에 **노드당 정확히 $9$개 스트라이프씩** 배분한다.
- 다항식 생성 시 $k_{\text{rand}} = 9$개의 순수 난수 계수를 포함하여 복원 임계치를 $t = 9 + 4 = 13$으로 설정한다.

> **정리 3 (단일 서버 본체 탈취 시 정보이론적 완전 무누출 정리)**  
> $(t=13, k_{\text{rand}}=9, d=36)$ 램프 MDS 스킴에서 임의의 단일 물리 노드가 보유한 샤드 수는 최대 $9 = k_{\text{rand}}$개이다. 임의의 후보 평문 $\tilde{v} \in (\mathbb{F}_{2^{64}})^4$와 관측된 9개 샤드 값에 대해, 이를 정확히 만족시키는 난수 벡터 $(u_1, \dots, u_9) \in (\mathbb{F}_{2^{64}})^9$가 정확히 유일하게(1-to-1 Bijection) 존재한다. 따라서 공격자가 서버 1대를 살아있는 채로 탈취하고 PUF와 증인 패드까지 모두 무력화하며 무한한 양자 연산 능력을 보유하더라도:
> $$I\big(\mathbf{S}_{\text{stolen\_node}};\; v_{\text{payload}}\big) = 0 \text{ bits (Unconditionally)}$$
> 동시에 $4$대 중 **최대 $2$대의 데이터센터가 동시에 완파(18개 샤드 소실)**되더라도 남은 $2$대의 $18 > 13$개 샤드로 무중단 복원이 보장된다.

---

## 5. 실시간 I/O 버스 및 동시 접근 상관분석 방어 (`D-4`)

정적 디스크 덤프가 완벽한 백색소음이더라도, 실시간으로 메모리/스토리지 버스를 도청하는 공격자가 *"요청 처리 중 좌표 $\text{idx}(A)$ 직후에 좌표 $\text{idx}(B)$가 읽혔다"*거나 *"오전 10시에 쓰인 물리 주소가 오후 3시에 다시 읽혔다"*는 **접근 패턴(Access Pattern)**을 관측하면 원칙 4-2(무관계성)가 훼손될 수 있다.

### 5.1 표준 Path ORAM의 무상태 위치맵 역설 (Paradox 7) 해결
고전적인 **Path ORAM**(*Stefanov et al., CCS 2013*)은 블록을 읽을 때마다 새로운 무작위 리프 경로 $\ell'$로 재암호화·이주시키므로, 다음 조회자가 $\ell'$를 찾으려면 반드시 **`PositionMap[key] -> leaf`** 상태를 어딘가에 영속 저장해야 한다!
- 그러나 NGA에는 상태를 영구 기억하는 클라이언트도 없고, 서버가 유효 키들의 `PositionMap` 사전을 들고 있으면 그 사전 자체가 활성 키 목록과 총건수 $N$을 폭로하는 모순이 발생한다.

Entropic Sea는 **위치맵과 스태시(Stash)가 아예 필요 없는 2단계 망각 I/O 계층**으로 이 역설을 돌파한다:

### 5.2 1단계: 등시성 메트로놈 더미 배처 (`Isochronous Metronome I/O Batcher`)
Layer 2(WIP 셀)에서 발생하는 모든 샤드 읽기/쓰기 요청은 즉시 스토리지 버스로 내려가지 않고, 고정 주기 $\Delta \tau_{\text{tick}} = 500\,\mu\text{s}$마다 정확히 $B_{\text{batch}} = 256$개의 연산을 집행하는 **메트로놈 큐**에 적재된다:
- 현재 틱에 실제 WIP 샤드 요청이 $q < B_{\text{batch}}$개뿐이라면, 컨트롤러는 나머지 $B_{\text{batch}} - q$개를 무작위 인덱스에 대한 **멱등 재마스킹 더미 연산**으로 채운 뒤 $B_{\text{batch}}$개 전체의 순서를 무작위 순열 $\pi_{\text{tick}}$으로 섞어 일괄 실행한다.
- 비즈니스 로직상 자원 $A$에서 파생된 자원 $B$로 도약(`A -> Hop -> B`)하더라도 $A$는 틱 $t$의 256개 무작위 스트림 속에, $B$는 틱 $t+1$의 256개 무작위 스트림 속에 파묻히므로 **동시 접근(Co-Access) 시간 상관관계가 완전히 소거**된다. 새벽 3시(유저 0명)와 정오(유저 폭주)의 버스 I/O 대역폭·타이밍 파형은 완벽히 일직선으로 동일하다.

### 5.3 2단계: 무상태 분산 점 함수 (`FSS / DPF`, *Boyle-Gilboa-Ishai CCS 2016*) + `Consume-and-Hop`
쓰기 시점의 물리 주소와 읽기 시점의 물리 주소가 일치하는 현상 자체를 제거하기 위해 **함수 비밀분산(Function Secret Sharing — Distributed Point Function, DPF)**을 적용한다:
- 활성 핫 슬랩(또는 $16\text{ MB}$ 단위 서브 버킷)에서 특정 인덱스 $\text{idx}^*$를 읽거나 갱신할 때, WIP 셀은 $\text{idx}^*$를 평문 주소로 보내는 대신 점 함수 $f_{\text{idx}^*, \Delta}(x) = \Delta \cdot \mathbb{I}(x = \text{idx}^*)$를 두 개의 간결한 DPF 시드 $(\kappa_1, \kappa_2)$ (크기 $O(\lambda \log m') \approx 300\text{ Bytes}$)로 분할하여 복제 쌍 노드에 전송한다.
- 각 스토리지 노드는 `AVX-512 VAES` / `ARM SVE2` SIMD 명령어로 서브 버킷 전체를 선형 스캔하며 내적/누산($\approx 1.2\text{ ms}$)을 수행한다.
- **달성 효과**:
  1. **Position Map 0바이트, Stash 0바이트**: 송신자 Alice와 수신자 Bob이 사전에 상태를 동기화할 필요가 전혀 없다.
  2. **물리 주소 노출 0비트**: 버스 감청자가 관측하는 것은 매 틱마다 동일한 순차 SIMD 메모리 스윕뿐이므로, 쓰기 트랜잭션과 수일 뒤의 읽기 트랜잭션 사이의 물리 주소 상호정보량 $I(\text{Trace}_{\text{write}}; \text{Trace}_{\text{read}}) = 0$이 성립한다.
  3. **1회용 좌표 래칫(`Consume-and-Hop`)**: 다단계 상태 전이($S_0 \to S_1 \to S_2$) 시 제자리 수정 대신 $k^{(j+1)} = \text{PRF}_w(k^{(j)} \parallel \text{Nonce})$로 매번 좌표를 도약시키고 이전 좌표를 즉각 백색소음화하여 논리 좌표 재사용마저 원천 금지한다.

---

## 6. 외래키 완전 철폐: 동적 증인 도약 (`Ephemeral PRF Hop`) 정식화

전통적 RDB에서 부모 엔티티 $A$(예: 대표 계약/주문)와 $K$개의 자식 엔티티 $B_1, \dots, B_K$(예: 분할 정산 슬롯, 부분 환불권, 순차 결재선)를 연결하려면 `B.parent_id = A.id` 형태의 외래키나 조인 테이블이 필수였다. NGA에서는 임의의 복합 비즈니스 그래프 $G = (V, E)$를 **온디스크 간선 0개**로 표현한다:

$$k_{\text{coord}}(B_i) = \text{PRF}_{w_{\text{edge}}}\big(\text{Commit}(v_A) \parallel \text{RoleTag}_i \parallel i\big), \qquad k_{\text{wit}}(B_i) = \text{PRF}_{w_{\text{edge}}}\big(\text{"CHILD\_MASK"} \parallel i\big)$$

- **선택적 위임(Selective Edge Delegation)**: 부모 증인 $w_{\text{root}}$ 보유자는 제3자(예: 회계 감사인 또는 물류 파트너)에게 전체 그래프가 아닌 특정 자식 간선 하나만 열 수 있는 파생 증인 $w_{\text{edge}, i} = \text{PRF}_{w_{\text{root}}}(\text{"DELEGATE"} \parallel i)$만 떼어 줄 수 있다.
- **위상 은닉 증명**: WIP 연산이 종료되어 $w_{\text{root}}$와 $w_{\text{edge}, i}$가 Layer 2 아레나에서 영점화되는 순간, 저장소 $\mathbf{S}$ 내의 샤드 집합 $\{\text{idx}(A)\}$와 $\{\text{idx}(B_i)\}$는 서로 독립인 의사난수 출력이므로, 전지전능한 공격자가 디스크 전체를 덤프해 그래프 클러스터링·빈도 추론 공격(*Naveed et al., CCS 2015*)을 수행하더라도 관측 가능한 간선 수는 정확히 $0$이다.

---

## 7. 시뮬레이션 및 포렌식 수치 검증 결과 요약

본 명세의 수식과 데이터 구조를 실제 유한체 $\mathbb{F}_{2^8}$ 다항식 보간 및 HMAC-SHA256 PUF 에뮬레이터로 구현하여 수행한 정량 검증 결과는 다음과 같다 ($m = 128{,}000$ 슬롯 $= 2.048\text{ MB}$ 단일 슬랩, 비동기 페이로드 500건 + 널파이어 500건 = 총 $24{,}000$개 샤드 무이력 덮어쓰기 혼합 적재):

1. **디스크 이미지 통계적 식별불가능성 (백색소음 일치도)**:
   - 초기 빈 슬랩($n = 0$): 샤논 엔트로피 **$7.999919\text{ bits/byte}$**, 카이제곱 검정치 **$\chi^2(\text{df}=255) = 230.49$** (순수 난수 정상 범위).
   - 1,000건 혼합 적재 후($n = 1{,}000$): 샤논 엔트로피 **$7.999919\text{ bits/byte}$** (소수점 6자리까지 변화 $0.000000$!), 카이제곱 검정치 **$\chi^2(\text{df}=255) = 231.02$**.
   - 결론: 적재 전후 디스크 덤프 간 통계적 분포 차이가 전무하여 데이터 유무 및 저장 건수 추정이 불가능함.
2. **무이력 덮어쓰기 환경에서의 무결성**:
   - 과거 키 목록을 전혀 참조하지 않고 $24{,}000$회 블라인드 덮어쓰기를 수행한 후에도 500건의 비동기 페이로드 **전량(`500/500 = 100.0%`) 무오차 복원** 성공.
   - 기사용 널파이어 재전송 공격 차단율 **`500/500 = 100.0%`**, 미사용 널파이어 오차단 **`0/500 = 0.0%`**.
3. **타 기종 하드웨어 이식 차단 실증**:
   - 적재된 슬랩 바이트 전체를 그대로 복제하여 상이한 PUF 시드를 가진 타 기종 인스턴스에 마운트한 뒤 정상 증인 500개로 조회를 시도한 결과, 복원 성공 건수 **`0/500 = 0.0%`** 달성.
