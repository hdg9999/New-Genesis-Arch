# New Genesis Architecture (NGA) v1.2

> **[한국어](./README.md)** | **English**

> **"Anything stored will eventually be breached (`Axiom 0: Breach Certainty`)."**  
> A next-generation security & business system architecture research repository that eliminates central user databases, identity-based authorization (`ACL / OAuth / RBAC`), and plaintext logs—redesigning applications around **bearer algebraic witnesses (`Witness-Gated Transducer`), ultra-short-lived zero-residue linear arenas (`#[no_std]` Wasm / TEE), and heterogeneous hardware-bound white-noise slabs (`Entropic Sea`)**.

---

## 1. Core Documentation Navigation

### A. Master Architecture & Axiomatic Foundation
- **[Unified Master System Architecture Specification `v1.2` (Current Canonical)](./en/03_system_architecture/nga_master_architecture_v1.2.md)** — 5-Plane architecture hardened by 1st & 2nd red-team audits and external peer review, 3-tier guarantee model by adversary observation layer, `AP/CP` dual-consistency quorum, and unified `4,096B NGA-UWE v1.2` proof specification
- [First-Principles Axiomatic System (`Axiom 0` & 4 Core Principles)](./en/01_paradigm_and_principles/axiomatic_foundation.md)
- [In-Depth Synthesis Matrix of 40 Foundational Academic Papers](./en/02_literature_review/paper_synthesis_matrix.md)
- Layer-by-Layer Specifications:
  - [Plane 3: `Entropic Sea` White-Noise Storage Engine](./en/03_system_architecture/entropic_sea_storage_spec.md)
  - [Plane 1–2: Ultra-Short-Lived Zero-Residue WIP Runtime & Logless SRE](./en/03_system_architecture/zero_residue_wip_runtime.md)
  - [Plane 0 & 4: Diskless Client Recovery · `Sea-RLN` · `512B Sphinx-SURB` Logistics](./en/04_business_architecture/zero_client_recovery_and_workflows.md)
  - [Plane 4: E-Commerce, Tax, and Special Financial Information Act (AML) Regulatory Mapping](./en/05_legal_compliance/zero_pii_regulatory_mapping.md)
- [Post-Storage Business Models & Structural Redesign](./en/04_business_architecture/post_storage_business_models.md)
- [Origin Manifesto (`users_fury.txt`)](./en/99_etc/users_fury.txt)

### B. Red-Team Self-Hacking Audit · External Peer Review · 2nd Self-Retrospective (`Paradox 1 ~ 44`)
- [1st Critical Self-Retrospective & Red-Team Self-Hacking Audit (`Paradox 28 ~ 36`)](./en/00_review_and_hardening/01_self_retrospective_audit.md)
- [External Peer Reviewer Submission Package (`v1.1 Dossier`)](./en/00_review_and_hardening/02_peer_review_dossier.md)
- [External Peer Review Report (`01_peer_review_nga_gpt_luna_v1.1.md`)](./en/07_peer_review/01_peer_review_nga_gpt_luna_v1.1.md)
- **[2nd Deep Self-Retrospective & `v1.2` Architecture Calibration (`Paradox 37 ~ 44`)](./en/00_review_and_hardening/03_second_self_retrospective_and_calibration.md)**
- [Complete Design Decision & 44-Paradox Resolution Log](./en/_AGENT_MEMO/02_DECISION_AND_PARADOX_LOG.md)

### C. Executable `v1.2` Prototype & Zero-Cost WebAssembly Interactive Demo
- **[`06_poc_prototype/` Guide & Forensic Benchmark Summary](./en/06_poc_prototype/README.md)**
  - Pure Wasm v1 assembled **`2,667 Bytes` `RFC 8439 ChaCha20-Poly1305` `#[no_std]` Linear Arena Transducer** ([build_wasm_transducer.py](./06_poc_prototype/build_wasm_transducer.py))
  - `AP/CP` dual-consistency quorum · `DLEQ Threshold VOPRF` · multi-stripe `DRC/Sea-RLN` · unlinkable `Platypus-Sea` engine ([entropic_sea_engine.py](./06_poc_prototype/entropic_sea_engine.py))
  - Win32 live process user-memory canary scanner ([win32_ram_forensics.py](./06_poc_prototype/win32_ram_forensics.py)) and verification report ([forensic_verification_report.json](./06_poc_prototype/artifacts/forensic_verification_report.json))
- **[👻 Consumer Showcase App: `GhostPad` Zero-Trace Notepad (`06_poc_prototype/web_demo/ghostpad/`)](./06_poc_prototype/web_demo/ghostpad/index.html)** — A genuinely usable notepad demo with no sign-up, no note list, and no "Wrong Password" oracle, powered by a `3,391-Byte` `#[no_std]` `RFC 8439 ChaCha20-Poly1305` Wasm module, a fixed `1.00 MB` scattered white-noise slab (`Entropic Sea`), and a live Hacker X-Ray comparison view
- **[🔬 Developer Interactive WebAssembly Lab (`06_poc_prototype/web_demo/`)](./06_poc_prototype/web_demo/index.html)** — `$0` backend cost, `0` external CDNs, `0 Bytes` cookies/localStorage, with built-in **Korean / English** toggle
- Stage-by-Stage Developer-Friendly Briefings: [01](./en/briefings/BRIEFING_01_Foundations.md) · [02](./en/briefings/BRIEFING_02_Entropic_Sea.md) · [03](./en/briefings/BRIEFING_03_Zero_Residue_WIP.md) · [04](./en/briefings/BRIEFING_04_Zero_Client_and_Workflows.md) · [05](./en/briefings/BRIEFING_05_Legal_Compliance_and_AML.md) · [06](./en/briefings/BRIEFING_06_Master_Architecture_and_Forensic_PoC.md) · [07](./en/briefings/BRIEFING_07_Self_Retrospective_Audit.md) · [08](./en/briefings/BRIEFING_08_Peer_Review_Guide.md) · [09](./en/briefings/BRIEFING_09_Second_Retrospective_and_v1.2.md) · **[10 (Stage 3 Final)](./en/briefings/BRIEFING_10_Stage3_Patched_PoC_and_Web_Demo.md)**

---

## 2. Quick Start Guide

```powershell
# Run full 5-Plane v1.2 functional, adversarial, and Win32 RAM forensic verification (Windows + Python 3.12 + Node.js)
python 06_poc_prototype/run_all_verifications.py

# Serve the interactive WebAssembly demo locally (or open 06_poc_prototype/web_demo/index.html directly)
python -m http.server 8080 --directory 06_poc_prototype/web_demo
```

**Enable Automatic GitHub Pages Deployment**: In your GitHub repository under `Settings → Pages → Build and deployment → Source`, select **`GitHub Actions`** to automatically host `06_poc_prototype/web_demo/` via [`.github/workflows/pages.yml`](./.github/workflows/pages.yml).
