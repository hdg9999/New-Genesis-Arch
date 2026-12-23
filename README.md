# New Genesis Architecture (NGA) v1.2

> **한국어** | **[English](./README.en.md)**

> **"저장한 건 언젠간 털린다 (`Axiom 0: Breach Certainty`)."**  
> 중앙 회원 DB, 신원 기반 인가(`ACL / OAuth / RBAC`), 평문 로그를 제거하고 **무기명 대수 증인(`Witness-Gated Transducer`) · 초단기 휘발 선형 아레나(`#[no_std]` Wasm / TEE) · 이기종 하드웨어 결속 백색소음 슬랩(`Entropic Sea`)**으로 재설계한 차세대 보안·비즈니스 시스템 아키텍처 연구 저장소입니다.

---

## 1. 핵심 문서 내비게이션

### A. 마스터 아키텍처 및 기초 공리
- **[통합 마스터 시스템 아키텍처 명세 `v1.2` (현행 정본)](./03_system_architecture/nga_master_architecture_v1.2.md)** — 1·2차 레드팀 감사 및 외부 피어 리뷰 보정이 완료된 5-Plane 아키텍처, 공격자 관측 계층별 3단 보장 모델, `AP/CP` 이중 일관성 쿼럼, 통합 증명 `4,096B NGA-UWE v1.2` 규격
- [제1원리 공리계 (`Axiom 0` & 4대 원칙)](./01_paradigm_and_principles/axiomatic_foundation.md)
- [선행 학술 논문 40선 심층 분석 매트릭스](./02_literature_review/paper_synthesis_matrix.md)
- 세부 계층 명세:
  - [Plane 3: `Entropic Sea` 백색소음 저장 엔진](./03_system_architecture/entropic_sea_storage_spec.md)
  - [Plane 1·2: 초단기 휘발 WIP 런타임 & 무로그 SRE](./03_system_architecture/zero_residue_wip_runtime.md)
  - [Plane 0·4: 무디스크 단말 복구 · `Sea-RLN` · `512B Sphinx-SURB` 물류](./04_business_architecture/zero_client_recovery_and_workflows.md)
  - [Plane 4: 전자상거래법·세무·특금법 AML 규제 매핑](./05_legal_compliance/zero_pii_regulatory_mapping.md)

### B. 레드팀 자가 해킹 감사 · 외부 피어 리뷰 · 2차 자기 회고 (`Paradox 1 ~ 44`)
- [1차 비판적 셀프 회고 및 레드팀 자가 해킹 감사 (`Paradox 28 ~ 36`)](./00_review_and_hardening/01_self_retrospective_audit.md)
- [외부 피어 리뷰어 제출용 요약 패키지 (`v1.1 Dossier`)](./00_review_and_hardening/02_peer_review_dossier.md)
- [외부 피어 리뷰 원문 (`01_peer_review_nga_gpt_luna_v1.1.md`)](./07_peer_review/01_peer_review_nga_gpt_luna_v1.1.md)
- **[피어 리뷰 기반 2차 심층 자기 회고 및 아키텍처 `v1.2` 보정 분석서 (`Paradox 37 ~ 44`)](./00_review_and_hardening/03_second_self_retrospective_and_calibration.md)**
- [전체 설계 결정 및 44대 역설 해결 로그](./_AGENT_MEMO/02_DECISION_AND_PARADOX_LOG.md)

### C. 실행 가능한 `v1.2` 프로토타입 & 무비용 WebAssembly 인터랙티브 데모
- **[`06_poc_prototype/` 안내 및 포렌식 벤치마크 요약](./06_poc_prototype/README.md)**
  - 순수 Wasm v1 어셈블 **`2,667 Bytes` `RFC 8439 ChaCha20-Poly1305` `#[no_std]` 선형 아레나 트랜스듀서** ([build_wasm_transducer.py](./06_poc_prototype/build_wasm_transducer.py))
  - `AP/CP` 이중 일관성 쿼럼 · `DLEQ Threshold VOPRF` · 다중 스트라이프 `DRC/Sea-RLN` · 비연결 `Platypus-Sea` 엔진 ([entropic_sea_engine.py](./06_poc_prototype/entropic_sea_engine.py))
  - Win32 실시간 프로세스 유저 메모리 카나리 스캐너 ([win32_ram_forensics.py](./06_poc_prototype/win32_ram_forensics.py)) 및 검증 리포트 ([forensic_verification_report.json](./06_poc_prototype/artifacts/forensic_verification_report.json))
- **[👻 일반인 체감용 데모 앱: 유령 메모장 `GhostPad` (`06_poc_prototype/web_demo/ghostpad/`)](./06_poc_prototype/web_demo/ghostpad/index.html)** — 회원가입·메모 목록·"틀린 비밀번호" 판정이 존재하지 않으며, `3,391 Bytes` `#[no_std]` `RFC 8439 ChaCha20-Poly1305` Wasm과 `1.00 MB` 고정 백색소음 슬랩(`Entropic Sea`) 및 해커 시점 X-Ray 비교 화면을 갖춘 실사용형 웹 메모장 데모
- **[🔬 개발자용 인터랙티브 WebAssembly 실습실 (`06_poc_prototype/web_demo/`)](./06_poc_prototype/web_demo/index.html)** — 백엔드 비용 `$0`, 외부 CDN `0개`, 쿠키/로컬스토리지 `0 Bytes`
- 단계별 개발자 눈높이 요약 브리핑: [1차](./briefings/BRIEFING_01_Foundations.md) · [2차](./briefings/BRIEFING_02_Entropic_Sea.md) · [3차](./briefings/BRIEFING_03_Zero_Residue_WIP.md) · [4차](./briefings/BRIEFING_04_Zero_Client_and_Workflows.md) · [5차](./briefings/BRIEFING_05_Legal_Compliance_and_AML.md) · [6차](./briefings/BRIEFING_06_Master_Architecture_and_Forensic_PoC.md) · [7차](./briefings/BRIEFING_07_Self_Retrospective_Audit.md) · [8차](./briefings/BRIEFING_08_Peer_Review_Guide.md) · [9차](./briefings/BRIEFING_09_Second_Retrospective_and_v1.2.md) · **[10차 (Stage 3 최종)](./briefings/BRIEFING_10_Stage3_Patched_PoC_and_Web_Demo.md)**

---

## 2. 빠른 실행 가이드

```powershell
# 전체 5-Plane v1.2 기능·적대적 공격·Win32 RAM 포렌식 검증 실행 (Windows + Python 3.12 + Node.js)
python 06_poc_prototype/run_all_verifications.py

# 인터랙티브 WebAssembly 데모 로컬 서버 실행 (또는 06_poc_prototype/web_demo/index.html 직접 열기)
python -m http.server 8080 --directory 06_poc_prototype/web_demo
```

**GitHub Pages 자동 배포 활성화**: GitHub 저장소의 `Settings → Pages → Build and deployment → Source`를 **`GitHub Actions`**로 설정하면 [`.github/workflows/pages.yml`](./.github/workflows/pages.yml)을 통해 `06_poc_prototype/web_demo/`가 자동 호스팅됩니다.
