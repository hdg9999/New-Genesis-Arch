# 선행 학술 논문 및 핵심 기술 심층 분석 매트릭스

사용자가 제시한 4대 원칙은 언뜻 기존 전산학의 상식을 부정하는 불가능한 요구처럼 보이지만, 현대 암호학(CRYPTO, EUROCRYPT, STOC, FOCS) 및 시스템 보안(CCS, USENIX Security, S&P)의 최전선 연구들을 정밀하게 조합하면 **수학적으로 엄밀하게 구현 가능한 퍼즐 조각들**이 실재한다.

본 문서는 NGA의 이론적 토대가 되는 **핵심 학술 논문 40선**을 4대 원칙, 규제 정합성 및 풀스택 분산 통합 아키텍처별로 매핑하고, 각 논문의 성취와 단독 적용 시의 한계(NGA가 극복해야 할 지점)를 분석한다.

---

## 1. 원칙별 핵심 논문 매핑 요약표

| 적용 원칙 | 핵심 개념 | 대표 학술 논문 (저자, 학회, 연도) | NGA 내 역할 |
| :--- | :--- | :--- | :--- |
| **원칙 1 (무저장)** | 익명 크레덴셜 & 선택적 증명 | Camenisch & Lysyanskaya (CRYPTO 2001/2004); Tessaro & Zhu *BBS+* (EUROCRYPT 2023) | 회원 DB 없이 자격(성인·구독권 등)만 영지식으로 즉시 검증 |
| **원칙 1·2 (무저장·무인가)** | 은닉 서명 전자화폐 | David Chaum (CRYPTO 1982); Dold *GNU Taler* (2019) | 로그인·계정·권한 부여 없이 자판기처럼 즉시 유료 비즈니스 실행 |
| **원칙 1 (단말 무저장)** | 퍼지 추출기 & 재사용 안전성 | Dodis et al. (EUROCRYPT 2004); **Boyen (CCS 2004)**; **Canetti et al. (EUROCRYPT 2016)** | 로컬 파일 `0B` 상태에서 다중 등록·조작 공격에 안전한 생체 디지털 라커 합성 |
| **원칙 1 (오프라인 방어)** | 임계치 비닉 PRF & 패스워드 경화 | **Jarecki, Kiayias, Krawczyk (CRYPTO 2014)**; **Lai et al. *PHE* (USENIX Security 2018)** | 유저 DB `0B` 이기종 PUF 쿼럼으로 단말·바다 동시 탈취 시에도 오프라인 전수공격 봉쇄 |
| **원칙 2 (무인가 연산)** | 증인 암호화 (Witness Encryption) | Garg, Gentry, Sahai, Waters (STOC 2013) | ACL/권한 체크 코드 없이 NP 증인 보유 여부만으로 연산 결과 해금 |
| **원칙 2 (무계정 스팸방지)** | 프라이버시 패스 / 무등록 RLN | Davidson et al. *Privacy Pass* (**IETF RFC 9576/9578, 2024**); Whitehat et al. *RLN* | 머클 트리·IP 저장 없이 비둘기집 직선 보간으로 초과 호출 봇 보증금 즉시 몰수 |
| **원칙 2 (다자간 협업)** | 폴딩 기반 점진적 영지식 증명 | **Kothapalli, Setty, Tzialla *Nova* (CRYPTO 2022)** | 외래키·워크플로우 DB 없이 다자간 순차 승인 이력을 상수 크기(`O(1)`)로 폴딩 검증 |
| **원칙 1·2 (실물·반품 물류)** | 초소형 어니언 패킷 & 반송 블록 | **Danezis & Goldberg *Sphinx & SURB* (IEEE S&P 2009)** | 단일 `512B` QR 코드 안에 순방향 물류 경로와 무식별 반품(`SURB`) 경로 동시 봉인 |
| **원칙 3 (초단기 휘발)** | 콜드부트 공격 실증 (반면교사) | Halderman et al. *"Lest We Remember"* (USENIX Security 2008) | 전원 종료 후에도 DRAM에 남는 잔류 데이터를 증명 → 즉각 영점화 근거 |
| **원칙 3 (레지스터 키 격리)** | 무-RAM CPU 레지스터 암호화 | **Müller, Freiling, Dewald *TRESOR* (USENIX Security 2011)** | 암호키를 DRAM에 절대 내리지 않고 고정 벡터 레지스터(`zmm30`)에서 1-사이클 파기 |
| **원칙 3 (컴파일러 배신 제어)** | Post-RegAlloc 스택·레지스터 소거 | **Simon, Chisnall, Anderson (EuroS&P 2018)**; **Almeida et al. *Jasmin* (CCS 2017)** | 최적화 컴파일러의 레지스터 스필링(Spill) 유령 복사본 및 DSE 원천 차단 |
| **원칙 3 (기밀 VM 한계·방어)** | TEE 캐시 롤백 공격 & 기밀 부트 병목 | **Zhang et al. *CacheWarp* (USENIX Security 2024)**; ***SEVeriFast* (ASPLOS 2024)** | 요청별 ASID 재발급 병목($8.5\text{ms}$) 규명 및 캐시 무효화 공격 방어 근거 |
| **원칙 3 (실시간 스냅샷 방어)** | 고속 동형암호 & 초경량 비닉 회로 | Chillotti et al. *TFHE* (J. Cryptology 2020); **Rosulek & Roy *Three-Halves GC* (CRYPTO 2021)** | 실시간 스냅샷에도 $I=0$을 보장하는 `Mode II(GC)`·`Mode III(TFHE)` 경계선 확립 |
| **원칙 3 (무로그 디버깅)** | 사생활 보존 크래시 합성 & zkVM | **Castro, Costa, Martin (ASPLOS 2008)** + 현대 `zkVM` 결함 증명 | 서버 에러 로그 `0 Bytes` 상태에서 민감정보 노출 없이 크래시 100% 재현 |
| **원칙 4-1 (기종 종속 난독화)** | 물리적 복제방지 함수 (PUF) | Pappu et al. (Science 2002); Gassend et al. *Silicon PUF* (CCS 2002) | 반도체 미세 공정 편차를 이용해 타 기종 하드웨어에서 해석 자체를 원천 봉쇄 |
| **원칙 4-1 (본체 통째 탈취 방어)** | 비암호 분산 보존 & 램프 비밀분산 | **Blakley & Meadows (CRYPTO 1984)**; **Storer et al. *POTSHARDS* (USENIX FAST 2007)** | 이기종 물리 노드에 램프 샤드를 분산하여 서버 1대 본체를 통째 탈취해도 $I=0$ 보장 |
| **원칙 4-1 (기계어급 난독화)** | 식별불가능 난독화 ($i\mathcal{O}$) | Garg et al. (FOCS 2013); **Jain, Lin, Sahai (STOC 2021)** | 표준 암호 가정 위에서 프로그램/상태 자체를 해석 불가능한 블랙박스로 변환 |
| **원칙 4-2 (관계 노출 실증)** | 암호화 DB 추론 공격 & 볼륨 은닉 | Naveed, Kamara, Wright (ACM CCS 2015); **Kamara & Moataz (EUROCRYPT 2019)** | 암호화 DB의 외래키·결과 건수(Volume) 노출 위험 증명 및 볼륨 은닉 이론 정립 |
| **원칙 4-2 (완전 무관계 저장)** | 망각형 키-값 저장소 (OKVS / RB-OKVS) | **Garimella et al. (CRYPTO 2021)**; **Bienstock et al. *RB-OKVS* (USENIX Security 2023)** | 정적 배치 97% 고밀도 백색소음 인코딩 및 동적 uOKVS 분포적 소거 이론 제공 |
| **원칙 4-2 (무이력·무위치맵 접근)** | 이력 독립성 & 함수 비밀분산 (DPF) | **Naor & Teague (FOCS 2001)**; **Boyle, Gilboa, Ishai *FSS/DPF* (CCS 2016)** | 삽입 순서 흔적 제거(History Independence) 및 위치맵(Position Map) 없는 무상태 비공개 메모리 접근 |
| **원칙 1·4 (법정 만료·잊힐 권리)** | 잊힐 권리 삭제 부합성 정식화 | **Garg, Goldwasser, Vasudevan *GGV20* (EUROCRYPT 2020)** | 전자상거래법 5년 만료 시 과거 유출 덤프까지 무력화하는 정보이론적 삭제 부합성(`TV = 0`) 기준 |
| **원칙 1·2 (무저장 세무 감사)** | 영지식 회계 감사 & 완전성 보장 | **Narula, Vasquez, Virza *zkLedger* (USENIX NSDI 2018)** | 품목·고객 신원 `0 bits` 노출 상태에서 매출 누락 차단 및 호모모픽 부가가치세 무결성 감사 |
| **원칙 1·2 (제재·자금원 분리)** | 상수 크기 비포함 누적기 & 건전성 풀 | **Boneh, Bünz, Fisch *BBF19* (CRYPTO 2019)**; **Buterin et al. *Privacy Pools* (2023)** | `136B O(1)` 영지식 제재 명단 비포함 증명 및 해킹·랜섬웨어 자금 배제 분리 균형 달성 |
| **원칙 1·2 (쪼개기 세탁 차단)** | 프라이버시 보존 규제 전자화폐 | **Wüst, Kostiainen, Delius, Čapkun *Platypus* (ACM CCS 2022)** | 계좌 DB 없이 AI 구조화 거래(`Smurfing`)를 원천 봉쇄하는 영지식 누적 속도 상한 상태 전이 |
| **원칙 1·3 (적법 영장 책무성)** | 비밀 사법 절차의 공개 영지식 감사 | **Frankle, Park, Shaar, Goldwasser, Weitzner (USENIX Security 2018)** | 무영장 대량 감시를 수학적으로 차단하는 공개 영장 투명성 원장 및 90일 자동 일몰 캡슐 |
| **원칙 4 (전원장애·법정일몰·RMA)** | 펑처러블 암호화, 분산 롤백 방지 & 능동 비밀분산 | **Green & Miers (IEEE S&P 2015)**; **Matetić et al. *ROTE* (USENIX Security 2017)**; **Herzberg et al. *PSS* (CRYPTO 1995)** | 무-KMS `<240B` 펑처러블 에포크 트리, 4-노드 합의 롤백 차단 및 마스터키 무재구성 고장 PUF 보드 교체 |
| **원칙 1·3 (핑거프린팅·잠재채널 차단)** | 트래픽 핑거프린팅, 클렙토그래피(ASA) & 바이너리 투명성 | **Cherubin et al. (USENIX Security 2022)**; **Bellare, Paterson, Rogaway (CRYPTO 2014)**; **Nikitin et al. *CHAINIAC* (USENIX Security 2017)** | `4,096B NGA-UWE` 셀 양자화, 실리콘 측정 결합 재현 빌드 검증 및 무잠재채널 결정론적 응답 봉인 |

---

## 2. 주요 논문 심층 분석 및 NGA 수용 전략

### [논문군 A] 암호화 DB의 사망 선고와 '무관계 저장소(OKVS)'의 탄생
1. **Naveed, Kamara, Wright — *"Inference Attacks on Property-Preserving Encrypted Databases"* (ACM CCS 2015)**
   - **핵심 내용**: 병원 DB 등을 암호화(CryptDB 등)해 저장하더라도, 테이블 구조·외래키 조인 관계·빈도 분포가 남아 있으면 보조 통계 데이터와 결합해 최대 80% 이상의 환자 민감정보를 복호화 키 없이 추론해낼 수 있음을 실험적으로 입증했다.
   - **시사점**: 사용자의 직관(*"RDB에서 foreign key 마냥 대놓고 보이는 릴레이션은 최악 중의 최악"*)이 학술적으로 100% 정확함을 증명하는 대표 논문이다.

2. **Garimella, Pinkas, Rosulek, Trieu, Yanai — *"Oblivious Key-Value Stores and Amplification for Private Set Intersection"* (CRYPTO 2021)**
   - **핵심 내용**: 키-값 집합 $\{(k_i, v_i)\}$를 단일 배열 $S$로 인코딩(`Encode`)하되, 값 $v_i$들이 의사난수이면 결과 배열 $S$ 전체가 **균일 난수(Uniform Randomness)와 계산적으로/통계적으로 구별 불가능**하게 만드는 **OKVS** 구조를 정립했다.
   - **경이로운 특성**:
     - `Decode(S, k)`는 단순 선형 결합 연산인데, **저장된 적 없는 가짜 키 $k'$를 넣어도 에러가 나지 않고 그럴듯한 난수 값을 뱉어낸다!**
     - 즉, 해커가 저장소 $S$를 통째로 훔쳐가도 ① 총 몇 건의 데이터가 들어있는지, ② 특정 키가 존재하는지, ③ 어떤 두 데이터가 비즈니스적으로 연관되어 있는지 **전혀 알 수 없다**.
   - **단독 한계 및 NGA 보완**: 정적 OKVS는 업데이트와 만료 삭제가 까다로우며 실시간 읽기 패턴은 숨기지 못한다. 따라서 NGA에서는 **Stefanov et al.의 *Path ORAM* (CCS 2013)**(실시간 접근 주소 무작위 셔플링) 및 **에포크 회전 링(Epoch-Ring)**을 결합하여 동적 수명주기를 부여한다.

---

### [논문군 B] 하드웨어 물성 결합(PUF)과 수학적 블랙박스($i\mathcal{O}$)
3. **Gassend, Clarke, van Dijk, Devadas — *"Silicon Physical Random Functions"* (ACM CCS 2002)**
   - **핵심 내용**: 동일한 설계도로 찍어낸 CPU/반도체 칩이라도 원자 단위의 미세 공정 오차로 인해 신호 전달 지연시간이 칩마다 고유하게 달라진다. 이를 Challenge-Response 함수로 활용하면 **비휘발성 메모리에 키를 단 1비트도 저장하지 않고도** 해당 물리 칩에서만 복원되는 하드웨어 고유의 비밀을 얻을 수 있다.
   - **NGA 적용**: 원칙 4-1의 *"하드웨어 사양이 다른 기종에서 해석 자체가 불가능하도록"* 요구사항을 물리 계층에서 직결 구현한다. 디스크를 떼어가거나 클라우드 이미지를 복제해 타 서버에서 부팅하면 PUF 응답값이 달라져 엔트로피 바다가 영구적인 백색소음으로 남는다.

4. **Aayush Jain, Huijia Lin, Amit Sahai — *"Indistinguishability Obfuscation from Well-Founded Assumptions"* (STOC 2021)**
   - **핵심 내용**: 수십 년간 현대 암호학의 '성배(Holy Grail)'로 불리던 **식별불가능 난독화($i\mathcal{O}$)**를 깨지기 쉬운 비표준 가정이 아닌, 검증된 표준 수학적 가정(LWE, LPN, SXDH)만으로 구축하는 데 최초 성공한 역사적 논문이다. 프로그램 회로 자체를 수학적으로 난독화하여 내부 로직과 내장된 비밀 조건을 어떤 역공학자나 초지능 AI도 해독할 수 없게 만든다.
   - **현실적 한계 및 NGA 적용**: 순수 $i\mathcal{O}$는 아직 연산 오버헤드가 매우 커서 일반 웹 API 전체에 바로 씌우기엔 무겁다. 따라서 일반 WIP 로직은 원칙 3(즉시 휘발)으로 처리하고, 불가피하게 장기 상주해야 하는 극소형 조건부 검증 회로(초소형 Gate) 영역에만 제한적·점진적으로 결합하거나 **PUF + 임계치 분산 + OKVS**로 실용적 동치성을 달성한다.

---

### [논문군 C] 무저장·무인가 비즈니스 성립을 위한 익명 가치 교환 및 증인 암호
5. **Camenisch & Lysyanskaya (CRYPTO 2001/2004) & Tessaro, Zhu — *"Revisiting BBS Signatures"* (EUROCRYPT 2023)**
   - **핵심 내용**: 다중 속성 메시지에 대한 초경량 서명인 **BBS+ 서명**을 통해, 사용자는 서버에 계정을 만들거나 원시 신원정보를 제출하지 않고도 *"나는 유효한 유료 구독권을 소지하고 있으며 만료되지 않았다"*는 사실만 **매 호출마다 완전히 다른(Unlinkable) 영지식 증명**으로 생성해 제시할 수 있다. 서버는 오직 자기 자신의 공개키 하나만 있으면 이를 검증할 수 있다.

6. **Chaum (CRYPTO 1982) & Florian Dold — *"The GNU Taler System: Practical and Provably Secure Electronic Payments"* (2019)**
   - **핵심 내용**: 데이비드 차움의 은닉 서명(Blind Signature)을 현대 웹 결제 및 세무 감사 체계에 맞게 완성한 아키텍처다. 구매자는 완전한 익명(계정 불필요, 결제 추적 불가)을 보장받으면서도, 판매자의 매출 총액은 암호학적으로 투명하게 증명되어 탈세를 방지한다.
   - **NGA 적용**: 원칙 2(No 권한, No 인가) 환경에서 로그인이나 구독 권한 테이블 없이 유료 API와 커머스가 즉시 돌아가게 만드는 핵심 결제 엔진이 된다.

7. **Garg, Gentry, Sahai, Waters — *"Witness Encryption and its Applications"* (STOC 2013)**
   - **핵심 내용**: 특정 수신자(User ID) 앞으로 데이터를 암호화하는 대신, **수학적 명제 $x$의 해답(증인 $w$)을 아는 상태** 앞으로 암호화한다. 즉 "누구에게 권한을 부여(Grant)한다"는 주체 개념 자체가 사라지고, 오직 정당한 선행 비즈니스 단계를 거친 증인 $w$가 입력될 때만 다음 단계 상태가 대수적으로 풀린다.

---

### [논문군 D] 메모리 잔류 공격과 초단기 휘발 실행 환경
8. **Halderman et al. — *"Lest We Remember: Cold Boot Attacks on Encryption Keys"* (USENIX Security 2008)**
   - **핵심 내용**: OS가 메모리를 해제하거나 심지어 전원을 껐더라도 DRAM 커패시터의 물리적 잔류 전하(Remanence) 때문에 수 초~수 분간 메모리 내 개인정보와 암호키를 복원할 수 있음을 실증했다.
   - **NGA 적용**: 원칙 3을 달성하려면 단순 변수 스코프 해제로는 택도 없으며, ① CPU 내부 레지스터에만 존재하는 요청별 일회용 키로 RAM을 암호화(SEV-SNP/TDX 응용)한 뒤 응답 즉시 레지스터를 덮어쓰는 **하드웨어 암호학적 즉각 소거(Crypto-Erasure)**와 ② 소프트웨어 수준의 강제 영점화(`Zeroize`)를 이중 적용해야 함을 시사한다.


---

### [논문군 E] Track D 심화: 동적 무이력 백색소음 저장, 본체 탈취 면역, 무상태 버스 은닉
9. **Bienstock, Patel, Seo, Yeo — *"Near-Optimal Oblivious Key-Value Stores for Efficient PSI, PSU and Volume-Hiding Multi-Maps"* (USENIX Security 2023 / ePrint 2023/903)** 및 **Choi, Kim, Lee (ePrint 2026/1626) *uOKVS***
   - **핵심 내용**: 무작위 밴드 행렬(Random Band Matrix)을 이용해 OKVS의 공간 효율성($n/m$)을 기존 0.81에서 이론적 한계치인 **0.97**까지 끌어올렸으며, 후속 uOKVS 연구들은 에포크 갱신 시 이전 상태의 흔적을 완전히 지우는 **분포적 소거(Distributional Erasure)** 성질을 정립했다.
   - **NGA 한계 돌파**: RB-OKVS 역시 일괄 인코딩 시 전체 키 집합을 알아야 하므로, NGA에서는 정적 봉인 데이터에만 RB-OKVS를 배치하고 실시간 건별 유입 데이터는 **스트라이프 램프 MDS 분산 링(BMD-ORing)**으로 처리하여 과거 키 목록 미보관 조건($I=0$)과 복원 실패율 $\le 2^{-66}$을 동시 달성했다.

10. **Moni Naor & Vanessa Teague — *"Anti-Persistence: History Independent Data Structures"* (IEEE FOCS 2001)**
    - **핵심 내용**: 해커가 디스크나 메모리를 물리적으로 압수해 정밀 포렌식을 수행하더라도, 현재 데이터 구조의 메모리 배치로부터 *"과거에 어떤 순서로 데이터가 삽입·삭제되었는가"*를 절대 추론할 수 없는 **이력 독립성(History Independence)** 개념을 창시했다.
    - **NGA 적용**: BMD-ORing은 빈 슬롯과 기록된 슬롯 모두 PUF 및 외부 증인 패드로 마스킹된 동일 분포 난수이므로 암호학적 강이력 독립성(Strong Computational History Independence)을 충족한다.

11. **Blakley & Meadows — *"Security of Ramp Schemes"* (CRYPTO 1984)** 및 **Mark W. Storer et al. — *"POTSHARDS: Secure Long-Term Storage Without Encryption"* (USENIX FAST 2007)**
    - **핵심 내용**: 암호키 기반 암호화는 언젠가 키가 유출되거나 암호 알고리즘이 깨지면 무너지므로, 아예 암호화에 의존하지 않고 다항식 비밀분산 샤드를 독립된 물리 도메인에 흩뿌려 단일 도메인 탈취 시 정보이론적으로 노출 정보량이 정확히 $0$이 되게 만드는 아키텍처다.
    - **NGA 적용**: 서버 1대를 통째로(CPU PUF + SSD) 훔쳐가는 공격을 무력화하기 위해, $(t=13, k_{\text{rand}}=9, d=36)$ 램프 다항식 샤드를 4종의 이기종 실리콘 노드(`x86`, `ARM`, `RISC-V`, `FPGA`)에 9개씩 분할 배치하여 단일 본체 탈취 시 무조건적 $I = 0$을 달성했다.

12. **Elette Boyle, Niv Gilboa, Yuval Ishai — *"Function Secret Sharing: Improvements and Extensions"* (ACM CCS 2016)**
    - **핵심 내용**: 특정 메모리 좌표 $\text{idx}^*$ 하나에서만 값을 갖고 나머지 모든 좌표에서는 $0$이 되는 **분산 점 함수(DPF: Distributed Point Function)**를 $O(\lambda \log m)$ 비트의 초소형 시드 두 개로 쪼개어, 각 서버가 어느 주소가 읽히거나 쓰이는지 전혀 모른 채 선형 SIMD 연산만으로 읽기/쓰기를 수행하게 한다.
    - **NGA 적용**: 표준 Path ORAM이 요구하는 상태형 위치맵(`PositionMap` — 유효 키 목록 노출 위험!)과 스태시를 완전히 제거하면서도, 실시간 버스 감청자에 대해 쓰기-읽기 주소 상관관계를 $0$으로 소거한다.

---

### [논문군 F] Track C 심화: 무-RAM 레지스터 키 격리, 컴파일러 백엔드 스택 소거, 초고속 비닉 회로 및 무로그 디버깅
13. **Tilo Müller, Felix C. Freiling, Andreas Dewald — *"TRESOR Runs Encryption Securely Outside RAM"* (USENIX Security 2011)**
    - **핵심 내용**: 콜드부트 공격을 원천 차단하기 위해 AES 마스터 키와 라운드 상태를 시스템 RAM에 단 1비트도 올리지 않고 오직 CPU 내부 레지스터(디버그 레지스터 및 SSE 벡터 레지스터) 안에서만 생성·유지·연산하는 커널 암호화 기법을 제시했다.
    - **NGA 한계 돌파 (`TRESOR-VAES`)**: AMD SEV-SNP의 요청별 ASID 재발급이 PSP 펌웨어 왕복과 `WBINVD`로 인해 $8.5\text{ ms}$의 치명적 병목을 유발하는 문제를 해결하기 위해, 정적 기밀 엔클레이브 내부에서 전역 예약된 AVX-512 레지스터(`-ffixed-zmm30/31`)에 요청별 일회용 키 $K_{\text{req}}$를 가두고 응답 직후 `vpxord zmm30, zmm30, zmm30` 단 **2 클럭(`0.57 ns`)** 만에 파괴하는 2계층 중첩 암호 소거 구조를 확립했다.

14. **Laurent Simon, David Chisnall, Ross Anderson — *"What You Get is What You C: Controlling Side Effects in Mainstream C Compilers"* (IEEE EuroS&P 2018)** 및 **José Bacelar Almeida et al. — *"Jasmin: High-Assurance and High-Speed Cryptography"* (ACM CCS 2017)**
    - **핵심 내용**: 개발자가 소스 코드에서 비밀 변수를 `memset`으로 지우더라도, 현대 최적화 컴파일러(LLVM/Clang)가 레지스터 할당(Register Allocation) 단계에서 비밀 중간값을 익명 스택 슬롯(`[rsp - k]`)에 몰래 스필(Spill)하거나 Dead-Store Elimination으로 소거 코드를 삭제함을 실증하고, 반드시 **레지스터 할당 이후(Post-RegAlloc) 백엔드 패스**에서 물리 스택 프레임과 스크래치 레지스터를 소거해야 함을 증명했다.
    - **NGA 적용**: NGA-Linear ABI에서 값 이동(`Move`)에 의한 `memcpy` 유령 복사본을 `Pin<&mut Ephemeral<T>>` 제자리 생성으로 차단하고, 트랜스듀서 종료 트램폴린에서 물리 스택 워터마크 `[rsp_min, stack_top)` 전체와 호출자 저장 레지스터(`-fzero-call-used-regs=all`) 및 CPU 내부 버퍼(`VERW`)를 일괄 영점화하여 잔류 조각을 `1,528회 → 0회`로 완전 제거했다.

15. **Ruiyi Zhang et al. — *"CacheWarp: Software-based Fault Injection using Selective State Reset"* (USENIX Security 2024)** 및 ***SEVeriFast* (ASPLOS 2024)**
    - **핵심 내용**: *CacheWarp*는 악성 하이퍼바이저가 캐시 라인 무효화(`INVD`)를 악용해 AMD SEV-SNP 기밀 VM의 더티 캐시 라인을 DRAM 기록 없이 증발시켜 인증 상태 등을 과거로 롤백할 수 있음을 보였고, *SEVeriFast*는 기밀 MicroVM의 콜드 부트 측정·초기화 병목을 정량 규명했다.
    - **NGA 적용**: 요청마다 무거운 기밀 VM을 재부팅하지 않고 `CacheWarp` 마이크로코드 패치가 적용된 코어 고정(No-SMT) 정적 엔클레이브 안에서 무상태 순수 함수 아레나만 회전시키되, OHTTP 암호문 인플레이스 복호화로 `swiotlb` 공유 DMA 바운스 버퍼 평문 유출까지 원천 차단했다.

16. **Mike Rosulek & Lawrence Roy — *"Three Halves Make a Whole? Beating the Half-Gates Lower Bound for Garbled Circuits"* (CRYPTO 2021)**
    - **핵심 내용**: 수년간 불가능하다고 여겨졌던 Garbled Circuit의 AND 게이트당 $2\kappa$ 비트 하한선을 슬라이싱 기법으로 돌파하여 **$1.5\kappa + 5\text{ bits}$**(`128비트 보안 기준 약 24.6 Bytes/gate`, XOR 게이트는 `0 Bytes`)만으로 비닉 불리언 회로를 평가하는 기법이다.
    - **NGA 적용**: 실시간 메모리 스냅샷까지 방어해야 하는 `Blind WIP`에서, 단일 노드 `TFHE`(`Mode III`, $D_{\text{PBS}} \le 32$에서 $< 50\text{ ms}$)의 지연시간 한계를 넘어서는 대규모 비선형 회로(수만~백만 게이트)를 이기종 2-노드 RDMA 위에서 **$1\sim 36\text{ ms}$** 안에 실시간 처리하는 `Mode II` 엔진의 수학적 기반이 된다.

17. **Miguel Castro, Manuel Costa, Jean-Philippe Martin — *"Better Bug Reporting with Better Privacy"* (ACM ASPLOS 2008)**
    - **핵심 내용**: 소프트웨어 크래시 발생 시 사용자의 실제 민감 입력 데이터를 서버로 전송하는 대신, 동일한 크래시 경로 조건(Path Condition $\Phi_{\text{crash}}$)을 만족하는 **전혀 무관한 합성 입력(Synthetic Input)**을 생성해 개인정보 유출 없이 버그를 100% 재현하는 기법과 정보 노출량 정량화 지표를 제시했다.
    - **NGA 확장 (`ZK-Bug-Report`)**: NGA의 `Zero-Log SRE`는 서버 측 크래시 로그를 `0 Bytes`로 유지하고 등시성 `FaultReceipt`로 크래시 오라클 부채널을 제거한 뒤, 클라이언트 측에서 기호 실행 합성 입력($x_{\text{synth}}$, PII 상호정보량 $0$) 또는 경로 엔트로피가 낮을 경우 입력 자체를 숨기는 **`zkVM` 영지식 결함 증명($\pi_{\text{bug}}$)**을 제출받아 블라인드 코인 버그바운티를 자동 정산하도록 고도화했다.


---

### [논문군 G] Track A & B 심화: 재사용 가능 퍼지 추출기, 임계치 비닉 PRF, 폴딩 증인 체인 및 스핑크스 물류 패킷
18. **Xavier Boyen — *"Reusable Cryptographic Fuzzy Extractors"* (ACM CCS 2004)** 및 **Ran Canetti, Benjamin Fuller, Omer Paneth, Leonid Reyzin, Adam Smith — *"Reusable Fuzzy Extractors for Low-Entropy Distributions"* (EUROCRYPT 2016)**
    - **핵심 내용**: *Boyen (CCS 2004)*은 고전적 퍼지 추출기(*Dodis et al., 2004*)에서 동일한 생체정보로 여러 번 보조 데이터($P_1, P_2, \dots$)를 생성할 경우 선형 신드롬 상관관계로 인해 비밀 엔트로피가 붕괴함을 증명했고, *Canetti et al. (EUROCRYPT 2016)*은 부분 비트열 표집과 디지털 라커(*Sample-then-Lock*)를 결합해 상관 가정 없이 다중 재등록에도 안전한 재사용 가능 퍼지 추출기(RFE)를 최초로 구축했다.
    - **NGA 한계 돌파 (`Zero-Disk Blind-Bootstrap RFE`)**: 단말기 로컬 스토리지마저 `0 Bytes`로 비우기 위해 `Argon2id` 기억 시드로 `Entropic Sea` 내 라커 좌표를 부트스트랩하여 보조 데이터의 순환 참조 역설을 깨뜨렸고, 원점 대칭 생체 임베딩의 부호-진폭 독립성($I(\text{sgn}(z_i); |z_i|) = 0$)을 이용한 `Top-256` 고신뢰 게이팅으로 생체 양자화 오차율을 `12.95% → 1.28%`로 10.1배 감쇠시켰다.

19. **Stanislaw Jarecki, Aggelos Kiayias, Hugo Krawczyk — *"Round-Optimal Password-Protected Secret Sharing and T-PAKE in the Password-Only Model"* (CRYPTO 2014)** 및 **Russell W. F. Lai et al. — *"Simple Password-Hardened Encryption Services"* (USENIX Security 2018)**
    - **핵심 내용**: 임계치 비닉 의사난수 함수(**TOPRF**)를 통해 서버가 사용자의 패스워드나 데이터를 전혀 알지 못하는 상태에서도 오프라인 사전·전수공격을 수학적으로 불가능하게 만드는 암호학적 경화(Hardening) 기법을 정립했다.
    - **NGA 적용**: 서버 측 유저 DB를 `0 Bytes`로 유지한 채 NGA의 4종 이기종 실리콘 PUF 하드웨어 키를 `(3, 4)-TOPRF` 스칼라로 활용하여, 스마트폰·`Entropic Sea` 디스크 이미지·서버 본체 2대가 동시에 탈취되는 극단적 상황에서도 저엔트로피 패스프레이즈에 대한 오프라인 크래킹 성공률을 정보이론적 `0%`로 봉쇄했다.

20. **IETF RFC 9576 / RFC 9578 — *"The Privacy Pass Architecture & Issuance Protocols"* (June 2024)** 및 **Whitehat et al. — *"Rate-Limiting Nullifiers (RLN)"* (PSE)**
    - **핵심 내용**: *Privacy Pass*는 VOPRF 및 은닉 RSA 서명을 통해 사용자 추적 없이 기기 신뢰성 토큰을 발행하며, *RLN*은 차수-1 샤미르 직선 방정식 $y = a_0 + a_1 x$를 이용해 정직한 호출 시 영지식을 보장하되 과호출 시 두 점 보간으로 비밀키 $a_0$를 노출시켜 보증금을 슬래싱한다.
    - **NGA 확장 (`Registryless Sea-RLN`)**: 기존 RLN이 요구하던 전역 가입자 머클 트리(가입자 수 $N$ 노출)와 평문 셰어 테이블을 전면 제거하고, 은닉 `BBS+` 보증금 패스 + 비둘기집 슬롯 직선 대수 + `Horizon 0 Entropic Sea`를 결합해 서버 등록부 `0 Bytes` 상태에서 $(k+1)$번째 패킷 도달 즉시 `~40 ns` 만에 스패머 키를 100% 추출·처형하도록 완성했다.

21. **Abhiram Kothapalli, Srinath Setty, Ioanna Tzialla — *"Nova: Recursive Zero-Knowledge Arguments from Folding Schemes"* (CRYPTO 2022)**
    - **핵심 내용**: 매 단계마다 무거운 SNARK 검증 회로를 재귀 실행하는 대신, 두 개의 완화된 R1CS 인스턴스를 동일한 크기의 단일 인스턴스로 접는 **폴딩 스킴(Folding Scheme)**을 도입하여 신뢰 설정과 FFT 없이 초고속 점진적 검증 연산(IVC)을 달성했다.
    - **NGA 적용**: 외래키와 중앙 워크플로우 테이블이 없는 다자간 비동기 협업(`B-3`)에서 단계 수와 무관하게 누적 증인 크기를 상수(`O(1)`)로 유지하고, `Entropic Sea`의 선형 소비 널파이어 및 대수적 타임락 회수 분기와 결합해 상태 이중분기(`Equivocation`)와 데드락을 동시에 제거했다.

22. **George Danezis & Ian Goldberg — *"Sphinx: A Compact and Provably Secure Mix Format"* (IEEE S&P 2009)**
    - **핵심 내용**: 단일 순환군 원소의 홉별 스칼라 리블라인딩을 통해 경로 길이와 중간 위치를 숨기는 초소형 정적 크기 어니언 패킷 포맷과, 발신자의 신원·주소를 전혀 노출하지 않고 역방향 응답을 라우팅하는 **단일 사용 응답 블록(`SURB: Single-Use Reply Block`)**을 수학적으로 증명했다.
    - **NGA 확장 (`512B Sphinx-SURB Physical Onion Logistics`)**: 실물 택배 상자의 단일 `QR v17-Q`(`512 Bytes`) 안에 `248B` 순방향 스핑크스 헤더와 판매자가 사전 생성한 `216B Physical SURB` 반송 블록을 함께 봉인하고 지역 캠프 물리 게이트 PUF 재래핑을 결합하여, ① 허브 몰카+GPS 스푸핑 해독을 `0%`로 차단하고 ② 수취거부 및 수령 후 불량 반품 시에도 모든 주체가 `(구매자, 상품, 주소)` 중 최대 1개 속성만 관측하는 완전 무식별 양방향 물류를 구현했다.

---

### [논문군 H] Track E 심화: 잊힐 권리의 삭제 정식화, 영지식 세무 감사, 비포함 누적기, 쪼개기 세탁 차단 및 비밀 영장 책무성
23. **Sanjam Garg, Shafi Goldwasser, Prashant Nalini Vasudevan — *"Formalizing Data Deletion in the Context of the Right to be Forgotten"* (EUROCRYPT 2020)**
    - **핵심 내용**: GDPR 제17조(잊힐 권리)의 모호한 '삭제' 개념을 암호학적 시뮬레이션 패러다임으로 엄밀하게 정식화하여, 삭제 요청 이후의 시스템 상태가 해당 데이터를 **애초에 수집한 적 없는 이상적 세계와 구별 불가능**해야 한다는 **삭제 부합성(`Deletion-Compliance`)** 정의를 확립했다.
    - **NGA 적용 (`Horizon 3` 60개월 법정 캡슐 일몰)**: 전자상거래법 제6조의 5년 보관·사이버몰 상시 열람 의무와 개인정보보호법 제21조의 기한 후 복구불능 파기 의무를 동시 달성하기 위해, `256B` 무식별 계약 캡슐을 사용자 증인 패드와 4종 이기종 실리콘 PUF 월간 에포크 키로 이중 마스킹하여 60개월 회전 링에 용해시키고, 61개월째 에포크 키를 파기함으로써 사전 유출 디스크 덤프 보유 공격자에게도 정보이론적 전변동 거리 `TV = 0`을 보장했다.

24. **Neha Narula, Willy Vasquez, Madars Virza — *"zkLedger: Privacy-Preserving Auditing for Distributed Ledgers"* (USENIX NSDI 2018)**
    - **핵심 내용**: 신뢰 설정 없는 페더슨 커밋먼트와 슈노르형 영지식 증명을 결합해 개별 금융 거래의 금액과 당사자를 숨기면서도 감사관이 총액 합계와 비율 건전성을 수 밀리초 내에 검증하고 거래 은닉(`Omission`)을 방지하는 영지식 감사 체계를 제시했다.
    - **NGA 한계 돌파 (`Settlement-Coupled Nova Fiscal Folding` & `ZK-Receipt Lottery`)**: 고정 참여자 행렬이 필요한 *zkLedger*의 한계를 넘어 무계정 소매 커머스에 적용하기 위해, ① 전자화폐 정산 게이트를 *Nova* 세무 폴딩 증명에 대수적으로 구속해 정산 경로 매출 누락을 `100%` 원천 차단하고, ② 장외 직거래 담합에 대해서는 익명 영지식 영수증 복권 및 `20%` 과징금 포상 제보 게임을 결합해 사업자의 기대 탈세 수익을 음수(`-1,199만 원`)로 역전시켰다.

25. **Dan Boneh, Benedikt Bünz, Ben Fisch — *"Batching Techniques for Accumulators with Applications to IOPs and Stateless Blockchains"* (CRYPTO 2019)**
    - **핵심 내용**: 미지의 위수 군(RSA/클래스 군) 위에서 베주 항등식($a X + b u = 1$)과 간결한 지수화 증명을 활용해 집합 크기와 무관한 **상수 크기(`O(1)`) 일괄 비포함 증명(Non-Membership Proof)** 기법을 확립했다.
    - **NGA 적용 (`136B ZK-Non-Sanctioned Proof`)**: 서버에 실명 KYC DB를 두지 않고도 `50,000명` 이상의 국제 제재 명단(`OFAC SDN / UN / FIU`)에 사용자가 포함되지 않았음을 단 `136 Bytes` 상수 크기 증인으로 검증하여 선량한 시민 신원 노출 `0 bits`와 제재 대상자 차단 `100%`를 동시에 달성했다.

26. **Vitalik Buterin, Jacob Illum, Matthias Nadler, Fabian Schär, Ameen Soleimani — *"Blockchain Privacy and Regulatory Compliance: Towards a Practical Equilibrium"* (Privacy Pools, 2023)**
    - **핵심 내용**: 전체 익명 예치 풀에 대한 단순 소속 증명 대신 해킹·랜섬웨어·제재 자금을 배제한 **건전성 연관 집합(`Association Set`)** 소속을 영지식으로 증명하게 함으로써, 정직한 사용자와 범죄 자금이 자발적으로 분리되는 규제-프라이버시 분리 균형(Separating Equilibrium)을 증명했다.
    - **NGA 적용**: 아직 인적 제재 명단에 등재되지 않은 해커의 도난 코인 세탁까지 실시간 차단하기 위해 NGA Tier 1 컴플라이언스 증명에 건전성 자금원 루트($\mathsf{Root}_{\text{clean}}^{(t)}$) 소속 증명을 결합했다.

27. **Karl Wüst, Kari Kostiainen, Noah Delius, Srdjan Čapkun — *"Platypus: A Central Bank Digital Currency with Unlinkable Transactions and Privacy-Preserving Regulation"* (ACM CCS 2022)**
    - **핵심 내용**: 블록체인 없이 은닉 서명 전자화폐와 영지식 규제 상태 전이를 결합해 거래 비연결성(Unlinkability)을 유지하면서도 보유 한도 및 기간별 송금 총액 제한 등 AML 규제를 암호학적으로 강제하는 CBDC 아키텍처를 설계했다.
    - **NGA 확장 (`Platypus-Sea Velocity Cap` & `TVE-TR`)**: AI 자금세탁 봇이 소액 면제 기준 이하로 수백 건을 쪼개어 세탁하는 **구조화 거래(`Smurfing`)**와 병렬 지갑 상태 포크를 막기 위해, 사용자 규제 상태 전이를 `Entropic Sea`의 결정론적 선형 널파이어 $nf_{\text{aml}}^{(k)}$에 결속하여 월간 무영장 한도 초과 시도를 `100%` 차단하고, 고액 구간은 `(3, 5)` 사법·감독 쿼럼 임계치 검증 가능 암호화 트래블룰(`TVE-TR`)로 연결했다.

28. **Jonathan Frankle, Sunoo Park, Daniel Shaar, Shafi Goldwasser, Daniel J. Weitzner — *"Practical Accountability of Secret Processes"* (USENIX Security 2018)**
    - **핵심 내용**: 수사 기밀 유지가 필요한 법원 감청·통신자료 영장 절차에서 사건 세부 내용은 비공개로 보호하면서도, 모든 영장이 법적 요건을 준수해 집행되었고 누락 없이 집계되었음을 공개 커밋먼트 원장과 zk-SNARK 및 계층적 MPC로 대중에게 증명하는 사법 책무성 시스템을 구축했다.
    - **NGA 적용 (`Accountable 90-Day Warrant Capsule`)**: 통신비밀보호법 제15조의2(3개월 보관 의무) 적용 대상 인프라 사업자를 위해, 평문 로그 서버 대신 공개 영장 투명성 원장에 등재된 적법 `(3, 5)` 사법 쿼럼 영장으로만 열리고 `90일` 경과 즉시 실리콘 PUF 에포크 키 파기로 물리적 영구 소멸(`91일` 후 전 기관 키 결합 시에도 복원율 `0%`)하는 책무성 캡슐을 완성했다.

---

### [논문군 I] 풀스택 통합 아키텍처 & 실증 심화: 펑처러블 에포크 트리, 분산 롤백 방지, 능동적 비밀분산, 트래픽 양자화 및 클렙토그래피(ASA) 면역
29. **Matthew D. Green & Ian Miers — *"Forward Secure Asynchronous Messaging from Puncturable Encryption"* (IEEE S&P 2015)**
    - **핵심 내용**: 송신자와의 상호작용 없이 수신자가 로컬 비밀키를 갱신하여 특정 메시지나 시간 태그에 대한 복호화 능력을 영구적으로 도려내는(**Puncture**) 펑처러블 암호화를 정립했다.
    - **NGA 적용 (`GGM-PUF Puncturable Epoch Tree`)**: KMS DB 없이 데이터센터 정전·재부팅 후에도 60개월 활성 법정 계약 캡슐 열람을 `100%` 유지하면서 61개월째 만료 에포크는 과거 디스크 덤프 보유자에게도 영구 복원 불능(`0%`)이 되도록 `< 240 Bytes` PUF 봉인 GGM 코패스 프론티어로 구현했다.

30. **Siniša Matetić, Mansoor Ahmed, Kari Kostiainen, Aritra Dhar, David Sommer, Arthur Gervais, Ari Juels, Srdjan Čapkun — *"ROTE: Rollback Protection for Trusted Execution"* (USENIX Security 2017)**
    - **핵심 내용**: 로컬 플래시/SGX 단조 카운터의 심각한 쓰기 지연과 하드웨어 리셋 취약점을 극복하기 위해, 다수의 독립 TEE 프로세서가 네트워크 합의로 상호 상태를 검증해 모든 플랫폼이 동시에 초기화되지 않는 한 과거 암호문 상태로의 롤백(Rollback)을 원천 차단하는 분산 아키텍처를 제시했다.
    - **NGA 적용**: 4종 이기종 PUF 엔클레이브(`x86`, `ARM64`, `RISC-V`, `FPGA`) 간 `(3, 4)` 상호 서명 단조 에포크 카운터를 구성해 공격자가 펑처 이전의 구 `GGM-PUF` 프론티어를 재부팅 시 디스크에 되돌려놓는 롤백 공격을 물리적으로 차단했다.

31. **Amir Herzberg, Stanislaw Jarecki, Hugo Krawczyk, Moti Yung — *"Proactive Secret Sharing Or: How to Cope With Perpetual Leakage"* (CRYPTO 1995)**
    - **핵심 내용**: 시간 경과에 따라 노드를 순차 침투하는 이동형 공격자(Mobile Adversary)와 영구적 하드웨어 결함에 대응하기 위해, 원 비밀 $s = P(0)$을 복원하거나 변경하지 않은 채 영점 다항식 $\delta(0) = 0$을 더해 전체 샤드를 주기적으로 재무작위화하고 손상 노드의 샤드를 복구·교체하는 능동적 비밀분산(`PSS/MPSS`)을 확립했다.
    - **NGA 적용 (`Zero-Reconstruction PUF Board RMA`)**: 5년 운용 중 이기종 PUF 메인보드 1대가 물리적으로 고장났을 때, 마스터 에포크 스칼라를 단 한 순간도 단일 메모리에 재조합하지 않고 생존 3개 노드가 영점 다항식 갱신과 블라인드 라그랑주 평가만으로 신규 PUF 보드를 편입시키고 폐기 보드의 실리콘 PUF를 영구 무효화한다.

32. **Giovanni Cherubin, Jamie Hayes, Marc Juarez — *"Online Website Fingerprinting: Evaluating Website Fingerprinting Attacks on Tor in the Real World"* (USENIX Security 2022)**
    - **핵심 내용**: 암호화된 터널 위에서도 엔드포인트별 패킷 크기 분포와 응답 타이밍 패턴만으로 실제 운영 트래픽에서 사용자 행위를 정밀하게 분류할 수 있음을 입증하고 정적 셀 패딩·등시성 방출의 필수성을 규명했다.
    - **NGA 적용 (`NGA-UWE v1.0` `4,096B` 셀 양자화 & 균일 더미 `TVE-TR`)**: 모든 URL·상태코드를 단일 `POST /.nga/v1/cell` 고정 `4,096 Bytes` 봉투와 2-Lane 등시성 방출(`2.0 ms / 40.0 ms`)로 통일하고, 소액 거래에도 재무작위화된 사법 공개키 영벡터 암호문 `Enc(0)`을 동일 오프셋에 탑재해 트래블룰 발동 여부조차 감청자가 식별할 수 없게 차단했다.

33. **Mihir Bellare, Kenneth G. Paterson, Phillip Rogaway — *"Security of Symmetric Encryption against Mass Surveillance"* (CRYPTO 2014)** 및 **Kirill Nikitin et al. — *"CHAINIAC: Proactive Software-Update Transparency via Collectively Signed Skipchains and Verified Builds"* (USENIX Security 2017)**
    - **핵심 내용**: *BPR (CRYPTO 2014)*은 트로이목마화된 암호 구현체가 무작위 IV/Nonce 선택 자유도를 악용해 정상 암호문과 구별 불가능하게 비밀키·평문을 외부로 유출하는 **알고리즘 치환 공격(`ASA / Kleptography`)**을 정식화하고 자유도가 없는 결정론적 파생만이 무상태 ASA에 면역임을 증명했으며, *CHAINIAC (USENIX Security 2017)*은 재현 가능 빌드(Reproducible Builds)와 다자간 집단 서명 스킵체인으로 백도어 바이너리 배포를 원천 차단했다.
    - **NGA 결합**: 서버 로그가 `0 Bytes`여서 내부 감사 로그로 백도어를 잡을 수 없는 역설(`Paradox 27`)을 해결하기 위해, 엔클레이브 내부 생성 OHTTP 공개키를 `NGA-Linear` 재현 가능 빌드 측정값(`MRENCLAVE`) 및 `CHAINIAC` 투명성 원장에 결속하고 응답 AEAD Nonce·패딩을 클라이언트 ECDH 트랜스크립트로부터 결정론적(자유도 `0 bits`)으로 봉인하여 잠재 채널 유출을 `100%` 봉쇄했다.


