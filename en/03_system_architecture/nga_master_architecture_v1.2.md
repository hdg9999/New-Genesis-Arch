# New Genesis Architecture (NGA) Unified Master System Architecture Specification v1.2 (Calibrated Edition)
**Subtitle: Rigorous Adversary Model, Dual-Consistency Quorum, and Unified Zero-Knowledge Cell Reference Specification Incorporating 1st & 2nd Red-Team Self-Retrospectives and External Peer Review**

- **Revision History**:
  - `v0.1` (2026-12-03): Initial 4-principle conceptual draft ([amnesic_architecture_v0.1.md](./amnesic_architecture_v0.1.md))
  - `v1.0 / v1.1` (2026-12-07 ~ 12-08): 5-Plane integration and 1st self-audit (`Paradox 1 ~ 36`) ([nga_master_architecture_v1.0.md](./nga_master_architecture_v1.0.md))
  - **`v1.2` (2026-12-21, Current Canonical Edition)**: Full calibration of **8 tertiary paradoxes and premise errors (`Paradox 37 ~ 44`)** uncovered through the **2nd deep self-retrospective** ([03_second_self_retrospective_and_calibration.md](../00_review_and_hardening/03_second_self_retrospective_and_calibration.md)) grounded in external peer review ([01_peer_review_nga_gpt_luna_v1.1.md](../07_peer_review/01_peer_review_nga_gpt_luna_v1.1.md)).
- **Document Status Declaration (`Epistemic Honesty Notice`)**: This specification is not a commercially certified production security release, but a research reference architecture that rigorously separates the maturity of each component into **`[Theoretical Reduction Model]` · `[Single-Host Algebraic Emulation]` · `[User-Memory Regression Measurement]` · `[Regulatory/Institutional Co-Design Hypothesis]`**.

---

## 1. Calibrated Axiomatic System and Formal Threat & Leakage Model (`Axiomatic System v1.2`)

Correcting the error in `v1.0/v1.1` that over-generalized information-theoretic perfect secrecy ($I=0$), computational confidentiality ($\text{Adv} \le \text{negl}(\lambda)$), static storage dumps, and runtime/network observations into a single formula (`Paradox 37`), we rigorously reformulate the axiomatic system as follows.

### 1.1 Axiom 0 (Breach Certainty of Long-Lived Static State) and Auxiliary Axiom 0.5 (Bounded Concurrent Compromise within Proactive Window)
1. **Axiom 0 (`Breach Certainty of Static State`)**: For any static state $S_{\text{static}}$ persisting long-term in a single jurisdiction or single medium, the probability of leakage to an unauthorized party converges to $1$ as $t \to \infty$. Therefore, persistent storage of central user DBs, plaintext/reversible master-key backups, foreign-key schema tables, and plaintext access/error logs is prohibited.
2. **Auxiliary Axiom 0.5 (`Bounded Concurrent Compromise within Proactive Window`)**: Within a proactive secret re-randomization (`Verifiable MPSS`) window $\Delta T_{\text{refresh}}$, among $M$ quorum nodes separated across distinct silicon architectures and operational jurisdictions, the number of Byzantine nodes $f$ that an attacker can **simultaneously control in real time is bounded below threshold ($f < t$; in a 4-node cluster, $f \le 1$ Byzantine or $\le 2$ static storage thefts)**. *(If this auxiliary axiom is broken and $t$ or more live nodes collude or are compromised simultaneously, the residual risk is honestly attributed to the computational/entropy bounds of Section 1.2.)*

### 1.2 Three-Tier Security Guarantees by Adversary Observation Set and Explicit Leakage Function $\mathcal{L}$

NGA `v1.2` does not claim "unconditional zero leakage against every observation"; instead, it separates guarantee tiers according to the adversary's observation vector $V_{\mathcal{A}}$:

| Adversary Observation Tier ($V_{\mathcal{A}}$) | Permitted Compromise Scope | Achieved Guarantee Tier (Mathematical Definition) | Explicit Permitted Leakage Function $\mathcal{L}(V_{\mathcal{A}})$ |
| :--- | :--- | :--- | :--- |
| **Tier A: Partial Physical Theft & Post-Sunset Snapshot** | (i) Physical theft of 1 of 4 server chassis (`9/36` shards), or (ii) Full historical disk dump after epoch expiry (`GGV20` puncture + white-noise rotation complete) | **Unconditional Information-Theoretic Non-Leakage**: $I(V_{\mathcal{A}};\; X_{\text{sensitive}}) = 0$ (Shannon degrees of freedom $9 \le k_{\text{rand}}$ & key entropy destroyed) | Fixed slab allocation size $M_{\text{bytes}}$ (`0` exposure of record count $N$) |
| **Tier B: Pre-Expiry All-Node (`36/36` Shards) Static Dump** | Theft of all 4 disk images + PUF quorum compromise of $f \le 2$ nodes (assuming user's `128b` memory seed is not exposed) | **Computational Indistinguishability (`IND-CPA / PRF`)**: $\text{Adv}_{\mathcal{A}}^{\text{RoR}}(\lambda) \le \text{negl}(\lambda)$ *(Not information-theoretic $I=0$, since $|K| < |M|$ by Shannon's bound!)* | Fixed slab size $M_{\text{bytes}}$ and epoch boundary timestamps |
| **Tier C: Runtime Execution, Network & Physical Logistics Touchpoints** | Passive OHTTP relay/network eavesdropping, WIP execution response verdict, camp sorter / courier physical handoff | **Attribute Isolation & Metadata Upper-Bound Control** (`0B` identity roster, blocking multi-attribute linkage by any single entity) | $\mathcal{L}_{\text{pred}}$: `1 bit` double-spend / limit-exceeded verdict<br/>$\mathcal{L}_{\text{net}}$: connection timing & packet frequency (assuming non-colluding relay)<br/>$\mathcal{L}_{\text{phys}}$: camp sector code, parcel exterior, courier field address awareness |

### 1.3 Calibrated Four Design Principles (`Principles 1 – 4 in v1.2`)
- **Principle 1 (`Zero Plaintext Persistence & Zero Account Schema`)**: No plaintext PII, user account tables, or access/crash logs are persistently stored anywhere on device disk or server backends. Unavoidable asynchronous encrypted state (`Plane 3`) exists only transiently as white-noise shards within finite lifetime horizons (`H0~H3`).
- **Principle 2 (`Zero Identity-Bound AuthZ`)**: Rather than the absence of a request validity predicate itself, this means **completely eliminating persistent permission relationships (`ACL/RBAC/OAuth Grant DB`) between subject identifiers (`User ID`) and resources**, substituting all state transitions and value consumption with **bearer algebraic witness ($w, \pi_{\text{zk}}, c_{\text{value}}$) verification**.
- **Principle 3 (`Platform-Profile-Aware WIP Volatility`)**: During computation, plaintext and intermediates reside strictly inside a fixed linear arena and watermark stack and are zeroized immediately after responding. However, reflecting the physical limits of hypervisor `#VMEXIT` (`VMSA`) and firmware `SMI`, residual boundaries are explicitly distinguished between the **Cloud Confidential VM Profile** and the **No-SMI Bare-Metal Profile** (`Paradox 40`).
- **Principle 4 (`Heterogeneous Hardware-Bound White-Noise & Static-Snapshot Zero-Relation`)**: Within static dumps of `Entropic Sea`, foreign keys, pointers, and active record count ($N$) must be computationally indistinguishable, while during runtime state transitions only the spent/unspent status (`1 bit`) of the presented nullifier is exposed as a decision outcome (`Paradox 37-B`).

---

## 2. `v1.1 → v1.2` Eight Core Architectural Calibrations (Resolving `Paradox 37 ~ 44`)

```mermaid
flowchart TB
    subgraph P0["Plane 0: Diskless Edge v1.2 (12-Word 128b Primary Seed + Single-Cell Unified Proof)"]
        E0["Mandatory 12-Word Mnemonic (128b, Argon2id) + Auxiliary Biometric Fuzzy Binding (l=64 Lockers)<br/>→ Reconstruct K_hard via (3,4) RFC 9497 Threshold VOPRF (DLEQ Verified)<br/>→ Generate Single Unified BLS12-381 SNARK (Non-Sanctioned+Limit+RLN+TVE-TR, <=768B) then RAM Zeroize"]
    end

    subgraph P1["Plane 1: 2-Stage DoS Gate & Zero-Log OHTTP Ingress v1.2"]
        G1["Independent OHTTP Relay (Non-Colluding Premise) → POST /.nga/v1/cell (Fixed 4,096B App Cell)<br/>Stage-0: 96B VOPRF Stamp 30μs Cutoff → Stage-1: 5-Min Rotated Pure TRNG X-Wing Decryption"]
    end

    subgraph P2["Plane 2: Profile-Separated WIP Transducer Fleet v1.2"]
        W2["NGA-Linear ABI (#[no_std], Pin In-Place Init, Stack Watermark Zeroize, Static ASM Verifier)<br/>Profile A: SEV-SNP/CCA Encrypted RAM Boundary | Profile B: No-SMI Bare-Metal zmm30 Isolation<br/>Single Unified SNARK Verify (~1.2ms) | Mode II/III Blind Kernels"]
    end

    subgraph P3["Plane 3: AP/CP Dual-Consistency Heterogeneous Entropic Sea v1.2"]
        S3A["Immutable Read Path (BlindRead: Contract Access & Recovery): 0-RTT, t+1=14 <= 18 (Survives 2-of-4 Loss, AP!)"]
        S3B["Atomic Burn Path (AtomicBurn: Coin, RLN, AML): 1-RTT In-Memory 3-of-4 Quorum Sequencer (CP / Fail-Closed on 2 Failures)"]
        S3C["4 Nodes = [CPU TEE + Dedicated FPGA/HSM SRAM-PUF] × 9 Stripes + Verifiable MPSS & ROTE"]
    end

    subgraph P4["Plane 4: Unlinkable Regulatory, Settlement & Logistics Mesh v1.2"]
        B4["Complete Split of Platypus-Sea Issuance (FIU VOPRF) ↔ Spend (256b Client Randomness) (Passport Brute-Force Immune)<br/>Merchant→Clearinghouse Batch Nova Fiscal Folding | 5-Year Terms Archive | Explicit-Sector 512B Sphinx-SURB"]
    end

    E0 ==>|"4,096B NGA-UWE v1.2"| G1 ==> W2
    W2 <==>|"0-RTT DPF Read"| S3A
    W2 <==>|"1-RTT 3-of-4 Quorum Burn"| S3B
    S3A & S3B --- S3C
    W2 <==>|"Settlement & Regulatory Verification"| B4
```

### 2.1 Plane 0 Calibration: Upgrading to `128-bit` Memory Seed, `Threshold VOPRF (DLEQ)`, and Long-Term Guardian Recovery (`Paradox 39 · 41`)
1. **Retracting Biometric Entropy Overclaims and Upgrading Primary Seed to `128 bits`**:
   - We discard the `v1.0` assumption that 64 bits of independent entropy can be extracted from non-Gaussian real-world biometric embeddings. Primary security entropy is sourced from a **client CSPRNG-generated mandatory 12-word mnemonic ($H_\infty = 128\text{ bits}$; user-chosen phrases prohibited)**, bounding online `VOPRF` brute-force success probability to $q / 2^{128}$ even if an attacker uses device farms to bypass rate limiters.
   - Biometric scanning (`Top-256` with $k_{\text{sub}}=48, \ell=64$ digital lockers, `2.4 KB` total) is used solely for short-term convenience re-authentication and secondary fuzzy binding on device loss (acknowledging `~20 bits` of realistic empirical entropy), fetched in a single `4,096 B` cell round-trip to eliminate multi-cell traffic bursts (`Paradox 42-A`).
2. **Byzantine-Pollution-Immune `Threshold VOPRF` (`RFC 9497 ristretto255`)**:
   - Each node bootstraps its hardware scalar shard $\omega_j$ from a **dedicated SRAM/RO-PUF security module** physically separated from the CPU TEE, and attaches a **Chaum-Pedersen `DLEQ` proof $\pi_{\text{DLEQ}, j}$** against public verification point $Y_j = \omega_j G$ whenever returning a partial evaluation $Z_j = \omega_j B$. The client immediately identifies and excludes any malicious node injecting a corrupted scalar.
3. **Fixing Guardian Recovery Horizon Bug and Establishing Coordinate Determinism**:
   - Guardian `(3,5)` recovery shards are migrated from `H2` (90 days — a bug causing evaporation on day 91!) to **`H3` (60-month long-term ring)**.
   - To enable retrieval even if the victim completely loses their memorized passphrase, shard $i$'s coordinate is defined as $k_{\text{coord}, i} = \text{PRF}_{S_{\text{guardian}, i}}(\text{"NGA\_GUARD\_V12"} \parallel \text{NFC\_Norm}(\text{EpisodicLocus}_i))$, with an **optional 48-hour grace beacon (`Veto Window`)** prior to asset recovery sweep to defend against malicious collusion by 3 guardians.

### 2.2 Plane 1 & Wire Calibration: 2-Stage DoS Cutoff, Pure Volatile `X-Wing` Keys, and Exact-Element-Verified `4,096B NGA-UWE v1.2` (`Paradox 42 · 44`)
1. **Prohibiting PUF Derivation for Perfect Forward Secrecy (`PFS`)**: The 5-minute rotated `X-Wing` (`ML-KEM-768 + X25519`) ingress private key is never derived from a PUF or `GGM` tree; it is generated and destroyed strictly in volatile memory from enclave `RDSEED` true randomness.
2. **2-Stage Pre-Verification DoS Defense Funnel**:
   - Before executing heavy `ML-KEM-768` decapsulation and `BLS12-381` pairing verification (`~1.2 ms`), the front `[0..96)` **stateless `VOPRF` stamp token** is verified first (`~30 μs`), discarding forged flood packets at millions of requests per second.
3. **Byte-Exact Verified `NGA-UWE v1.2` `4,096-Byte` Application Cell Layout**:
   - Fixing the `v1.1` error where listing 5 separate proofs actually overflowed to `9,264 B`, the client proves a **single unified circuit (`Poseidon depth-16 sorted-interval non-sanctioned` + `Platypus balance range` + `Sea-RLN line` + `TVE-TR Ristretto255 conditional encryption`, ~`32,000` constraints)** locally into **one `BLS12-381 Groth16 (192B)` or universal `FFLONK (768B)` proof**, while offloading heavy *Nova* fiscal folding to the **merchant → clearinghouse batch settlement stage**:

```text
[0 .. 96)      (  96 B) Stage-0 Pre-Verify DoS Stamp (RFC 9497 VOPRF Token + MAC, ~30μs verify)
[96 .. 1216)   (1120 B) X-Wing PQ-HPKE Encapsulation (ML-KEM-768 1088B + X25519 32B, 5-min TRNG rotation)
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
*(Note: `4,096 B` is the application cell size; combined with outer OHTTP Binary HTTP framing, TLS 1.3, and TCP/IP headers, actual wire transmission size is approximately `4.3 ~ 4.6 KB`, i.e., 3~4 TCP segments.)*

### 2.3 Plane 2 Calibration: Bifurcated Deployment Hardware Profiles and Full-Binary Machine-Code Static Verification (`Paradox 40`)
1. **Profile A (`Cloud Confidential VM` — AMD SEV-SNP / ARM CCA)**:
   - Enforces `NGA-Linear ABI` (`#[no_std]`, `Pin<&mut Ephemeral<T>>`, `[rsp_min, stack_top)` watermark zeroization) inside the guest to achieve **`0` post-response plaintext residue in guest virtual memory**, while honestly acknowledging that on a host-hypervisor-forced `#VMEXIT` the CPU saves registers into the encrypted `VMSA` (DRAM) (physical DRAM confidentiality rests on the SEV-SNP hardware AES memory encryption boundary).
2. **Profile B (`Bare-Metal Sovereign Appliance` — No-SMI Locked Firmware)**:
   - Claims `TRESOR-VAES` non-DRAM register isolation exclusively on bare-metal dedicated polling cores where UEFI/BIOS-level `SMI` disabling is lock-verified (`SMM_LOCK`) and `NMI/#MC` entry immediately invokes a `vpxord zmm30/31` wipe handler.
   - All external cryptographic crates and libraries are rebuilt from source with identical `-ffixed-zmm30/31` flags, and a CI-gate disassembly static analyzer (`nga-objdump-verifier`) exhaustively blocks forbidden register accesses and unmanaged stack frames.

### 2.4 Plane 3 Calibration: `AP / CP` Dual-Consistency Quorum Separation and `RFC 9458`-Independent Idempotency (`Paradox 38 · 39`)

To eliminate the tick-boundary coin destruction (`20.5%`) and `2:2` partition double-spend (`100%`) contradictions of `v1.1`'s consensus-free (`0 RTT`) `Tick-Canonical` sorting, Plane 3 I/O is completely separated into two paths according to the algebraic nature of the operation:

| Operation Class | Target Protocols | Quorum Condition ($M=4, d=36$) | Network Rounds | Behavior Under Node Failure / Partition (`CAP` Choice) |
| :--- | :--- | :---: | :---: | :--- |
| **Path A: Immutable Lookup (`Immutable BlindRead`)** | 5-year contract capsule access, wallet chain recovery, guardian shard retrieval | **`2-of-4` Nodes** ($t+1 = 14 \le 18$ shard cross-agreement) | **`0 RTT`** (no inter-node coordination needed) | **`AP (High Availability)`**: **`100%` uninterrupted read & recovery even under 2 simultaneous datacenter losses** |
| **Path B: State Burn / Transition (`Linearizable AtomicBurn`)** | Blind coin spend, `Sea-RLN` slashing, `Platypus-Sea`, collaborative step burn | **`3-of-4` Node Consensus** ($Q_w = 27$ stripes, $2 Q_w = 54 > 36$ strict intersection!) | **`1 RTT`** (`~0.15 ms` in-memory RDMA batch sequencing, `0B` disk WAL) | **`CP (Linearizable Safety / Fail-Closed)`**: Uninterrupted on 1 failure (`3/4`); **immediately halts writes on ≥2 failures/partitions to prevent double-spend** |

- **In-Memory Batch Sequencing and RFC 9458 Compatibility**:
  - The epoch view leader bundles internal blind nullifier hashes arriving within a $500\,\mu\text{s}$ tick, obtains `3-of-4` signed agreement on `TickProposal(view, τ, batch_digest)`, and then ≥3 nodes execute `AtomicBurn` and multi-stripe `DRC` (`d=36, t=13+1`) writes over the **100% identical batch set and canonical order**.
  - When a client retransmits due to packet loss, per `RFC 9458` §6.1 it generates a **completely fresh OHTTP HPKE ciphertext**, and the server recovers the idempotent response using the decrypted internal `req_idempotency_tag` and `DRC` rather than the outer ciphertext hash.

### 2.5 Plane 4 Calibration: `Platypus-Sea` Issuance–Spend Complete Unlinkability Split, 5-Year Terms Preservation, and Logistics Leakage Specification (`Paradox 42-B · 43`)
1. **`Issuance-Spend Unlinkability Split` Eliminating FIU Passport Brute-Force Deanonymization**:
   - **Once-per-Month Issuance Phase**: Against an ePassport government-signature proof, the FIU quorum evaluates $I_{u, e} = \text{Threshold-VOPRF}_{\text{FIU}}(\text{"ISSUE\_ONLY"} \parallel \text{ePassport\_ID} \parallel e)$ and burns it as an issuance-only nullifier (`100%` blocking ≥2 fresh issuance resets in the same month).
   - **Daily Spend Phase**: The spend-chain seed embedded into the actual wallet state token $\tau_{\text{aml}}^{(0)}$ is not $I_{u,e}$, but a **blinded Pedersen commitment to pure 256-bit client-generated randomness $r_{\text{client}} \stackrel{\$}{\leftarrow} \{0,1\}^{256}$** (`BBS+ Blind Issuance`). Therefore, even if all 5 FIU quorum institutions collude and brute-force every national passport number ($\approx 5 \times 10^7$), **not a single commercial spend nullifier** $nf_{\text{aml}}^{(k)} = \text{PRF}_{r_{\text{client}}}(e \parallel k)$ can be traced (`0%`).
2. **E-Commerce Consumer Protection Act Retention Alignment & Regulatory Sandbox Boundary**:
   - Product/terms snapshots for completed transactions (`CID_ad` source text, public non-PII documents) are **maintained for 5 years (`60 months`) in a public static archive** so the full contract text can always be reassembled and downloaded, while dispute-handling records (`3 years`) allow variable-length multi-capsule chains (`K × 256B`).
   - Legal obligations are separated by business entity (mail-order merchant / e-money clearing institution & VASP / independent OHTTP relay), and `(3,5)` judicial quorum escrowed sealing and small-value cumulative caps (e.g., `5M KRW/month` policy parameter) are explicitly positioned as **technical-institutional proposals requiring regulatory sandbox and authoritative legal interpretation**.
3. **Transparency of Physical Logistics Observable Attributes and Physical Oracles**:
   - We explicitly document that the regional camp gate decrypts and observes the **`delivery sector code`** for courier dispatch, and codify the minimum pickup batch size ($K_{\text{mix}}$) against dispatch-timing correlation as well as the **external physical oracle trust assumptions** for high-value proof of delivery (`BLE/NFC PoD`) and returns (`3PL inspection gate`).

---

## 3. Realistic End-to-End Latency Budget and Honest Verification Maturity Matrix (`Honest Verification Matrix v1.2`)

### 3.1 Realistic Client (Mobile/Web) and Server Latency Budget (`Analytical & Literature Benchmark Baseline`)

| Execution Path | Client (Plane 0) Latency | Server (Plane 1–3) Latency | Bottleneck Cause & Architectural Rationale |
| :--- | :---: | :---: | :--- |
| **Cold Bootstrap (`First Seed Synthesis on New Device`)** | **`350 ~ 900 ms`** *(Native Mobile)*<br/>`600 ~ 1,500 ms` *(Web Wasm)* | `~2.5 ms` (`VOPRF` + `0-RTT DPF`) | Local `Argon2id(64MB, 3-iter)` hashing (`120~300ms`) + `1-RTT` network round-trip (`30~80ms`). Corrected `v1.1`'s `12ms`, which was only post-recovery local symmetric derivation/wipe time |
| **Standard Zero-AuthZ Payment (`1 Unified SNARK Gen & Verify`)** | **`180 ~ 480 ms`** *(Mobile Native)*<br/>`450 ~ 1,200 ms` *(Web Wasm SIMD)* | **`~3.2 ms`** (`30μs` stamp + `1.2ms` SNARK + `0.65ms` `1-RTT` 3/4 quorum burn) | Reflects proving cost of ~`32,000`-constraint unified circuit (`BLS12-381`); operates within tap-to-pay UX threshold (`<= 1.0s`) |
| **Immutable Contract Access / Recall Match (`BlindRead`)** | **`15 ~ 45 ms`** (Symmetric PRF + Decrypt) | **`~1.1 ms`** (`0-RTT` `2-of-4` DPF sweep) | No ZK proof required; uninterrupted response even during 2 datacenter outages |
| **Merchant → Clearinghouse Batch Fiscal Settlement (*Nova* IVC)** | Buyer device cost **`0 ms`** (sends only `64B cm_tx`) | Batch average **`~8 ~ 25 ms/tx`** (Merchant backend folding) | Removes heavy *Nova* folding from buyer's phone and relocates it to merchant server settlement batches |

### 3.2 Honest Verification Tier and Current Code Traceability Table (`as of 2026-12-21`)

| Verification Item | Current Actual Verification Tier | Exact Observed & Checked Facts (incl. 95% Upper Confidence Bounds) | Unproven Limits & Stage 3 Follow-up Tasks |
| :--- | :---: | :--- | :--- |
| **Userspace RAM Canary Regression Test (`Plane 2`)** | **Single-Host (`Win11`) Process User-Memory Scan [Stage 3 Code Patched]** | Using `2,667 B` standard **`RFC 8439 ChaCha20-Poly1305`** `#[no_std]` Wasm worker (`SHA-256: 56eebd30...`), after `200` txns: **`0` target canaries detected** vs. `1,584` (Node default) / `93` (forced GC) (`72.7 μs/tx`, known-plaintext decryption `0/100`, forgery rejection `100/100`) | Measurement scope is limited to canary patterns in committed user virtual memory (excludes kernel, CPU registers, `VMSA`, swap; see Section 2.3 profiles) |
| **White-Noise Slab, Quorum & AML Algebraic Model (`Plane 0·3·4`)** | **Single-Process Python Model & `6.75MB` File Statistics [Stage 3 Code Patched]** | [entropic_sea_engine.py](../../06_poc_prototype/entropic_sea_engine.py) updated with `t+1=14` cross-agreement, multi-stripe `DRC/Sea-RLN` (`3,000` interleaved `100/100`), `3-of-4 CP` sequencer (`2:2` split double-spend `0/100`) vs. `2-of-4 AP` read (`100/100`), `DLEQ VOPRF` Byzantine exclusion (`100/100`), FIU passport brute-force trace `0` | Single-host functional emulation; real 4-node physical RDMA cluster and `BLS12-381` unified circuit compilation benchmarks remain follow-up engineering tasks |
| **Quorum Split, Byte Budget & FIU Unlinkability (`New in v1.2`)** | **Mathematical Model & Python Counterexample/Correction Verification Complete** | `v1.1` `2:2` split double-spend (`100%`) & tick-jitter coin destruction (`20.5%`) → **`v1.2` `3-of-4` quorum `0.0%`**; unified proof cell **exact `4,096 B` match**; FIU brute-force tracing **`3 → 0`** verified | Real 4-node physical network (RDMA/TCP) and real `BLS12-381` circuit compilation benchmarks remain follow-up engineering tasks |
| **Hardware Clocks, Silicon PUF & Statutory Acceptance** | **Literature-Based Formula Models & Regulatory Sandbox Design Hypotheses** | Derived `zmm30` wipe (`0.57ns`), `TFHE-GPU` (`4.3~40ms`), E-Commerce Consumer Protection Act / Special Financial Information Act (KoFIU AML) replacement protocols | Must not be used as certified guarantees prior to physical FPGA PUF silicon testing and FSC / PIPC authoritative interpretation or sandbox review |
