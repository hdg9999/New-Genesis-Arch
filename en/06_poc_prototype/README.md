# NGA Track F & Stage 3: `v1.2` 5-Plane Reference Prototype, Forensic Suite & Zero-Cost WebAssembly Web Demo

This directory (`06_poc_prototype/`) contains the reference prototype that implements and verifies, in **executable code and binaries**, all security and consistency remediations (`Paradox 28 ~ 44`) derived from **[nga_master_architecture_v1.2.md](../03_system_architecture/nga_master_architecture_v1.2.md)** and the first and second red-team retrospectives ([01_self_retrospective_audit.md](../00_review_and_hardening/01_self_retrospective_audit.md), [03_second_self_retrospective_and_calibration.md](../00_review_and_hardening/03_second_self_retrospective_and_calibration.md)).

---

## 1. Module Structure (`v1.2` Patches Applied)

| Path | Role and `v1.2` Specification Applied |
| :--- | :--- |
| [build_wasm_transducer.py](../../06_poc_prototype/build_wasm_transducer.py) / `bin/nga_wip_cell.wasm` | A **`2,667 Bytes` `#[no_std]` fixed `64 KB` linear arena transducer** (`SHA-256: 56eebd30...0f4187`) assembled directly into pure Wasm v1 bytecode with zero external dependencies. Completely deprecates non-cryptographic `SplitMix64` and implements **standard `RFC 8439 ChaCha20-Poly1305` AEAD** (OpenSSL interoperability verified, constant-time MAC verification before decryption + in-place decryption + algebraic verification + domain-separated resealing + immediate `0x00` zeroization of the `64KB` arena and registers) (resolves `P28`). |
| [live_workers.js](../../06_poc_prototype/live_workers.js) | Three real OS server processes over local TCP sockets: (1) `baseline_standard_web` (Node OpenSSL `chacha20-poly1305` + standard Buffer/JSON handling), (2) `baseline_forced_gc` (per-request reference release + forced `global.gc()` invocation), (3) `nga_linear_wasm` (eliminates globally resident fixed keys + `nga_wip_cell.wasm` linear arena zero-residue worker). |
| [win32_ram_forensics.py](../../06_poc_prototype/win32_ram_forensics.py) | **Live user-memory canary regression scanner & known-plaintext attack verifier**. (1) Verifies defense against `Paradox 28` known-plaintext inversion attacks (`0 / 100` leaked) and `Poly1305` forged-packet rejection (`100 / 100`); (2) immediately after `200` sensitive transactions, inspects committed user virtual memory (`~164 MB`, `420+` regions) of live server processes via Win32 `OpenProcess` + `VirtualQueryEx` + `ReadProcessMemory` for plaintext canary residue *(explicitly notes that kernel memory, CPU registers, VMSA, and swap are outside the measurement scope)*. |
| [entropic_sea_engine.py](../../06_poc_prototype/entropic_sea_engine.py) | **Single-host 5-Plane algebraic & quorum functional emulator (`v1.2`)**. Implements **`Threshold VOPRF`** over a 256-bit safe-prime cyclic group (Chaum-Pedersen `DLEQ` Byzantine corrupted-node exclusion) & **Feldman verifiable `MPSS`** (`P39`), **`t+1 = 14` polynomial cross-consensus** and expired-TTL zombie-coin rejection (`P30`), **immutable reads (`2-of-4 AP`) vs. state burns (`3-of-4 CP` 1-RTT quorum sequencer + RFC 9458 independent idempotency tag)** (`P38`), multi-stripe `DRC` & `Sea-RLN` + batch pre-aggregation (`P29`), mandatory 12-word (`128b`) seed + `Horizon 3` (60-month) guardian recovery (`P41`), and **issuance-spend unlinkable `Platypus-Sea` AML** (`P43`). |
| [run_all_verifications.py](../../06_poc_prototype/run_all_verifications.py) | Runs the entire suite of functional tests, adversarial attacks, interleaving tests, user RAM scans, and disk statistical tests in one pass, generating [forensic_verification_report.json](../../06_poc_prototype/artifacts/forensic_verification_report.json) annotated with Clopper-Pearson 95% upper confidence bounds. |
| [`web_demo/`](../../06_poc_prototype/web_demo/index.html) | **Zero-cost (`$0` server hosting) pure static `GitHub Pages` interactive WebAssembly lab**. Loads the actual `nga_wip_cell.wasm` (`2,667 B`) inside the browser so users can interactively experience: (1) `Entropic Sea` & `AP/CP` fault-injection switches, (2) `Sea-RLN` immediate bond slashing on the 6th spam message & FIU passport brute-force defense, (3) `512B Sphinx-SURB` role-separated QR scanner, and (4) `Standard JS plaintext residue vs. NGA Wasm 64KB 0x00 zeroization` alongside physical browser `<input>` limitations (`P36`). |
| [`build_ghostpad_wasm.py`](../../06_poc_prototype/build_ghostpad_wasm.py) / [`web_demo/ghostpad/`](../../06_poc_prototype/web_demo/ghostpad/index.html) | **Consumer-friendly Zero-Trace Notepad (`GhostPad`) showcase app**. Runs a dedicated `3,391-Byte` `#[no_std]` Wasm v1 module (`ghostpad_wip.wasm`, `SHA-256: 42bc95313bb3...`) performing in-Wasm 2,048-round `ChaCha20` sponge key/slot derivation, `RFC 8439 ChaCha20-Poly1305` verify-before-decrypt, and immediate `64KB` `0x00` vaporization, dissolving notes across 64 non-adjacent micro-cells in a fixed `1,048,576-Byte` (`1.00 MB`) white-noise slab with a live Hacker X-Ray comparison panel. |

---

## 2. How to Run and Try the Web Demo

```powershell
# 1. Run the full 5-Plane v1.2 verification suite and Win32 user-memory forensics
python 06_poc_prototype/run_all_verifications.py

# 2. Run the static WebAssembly interactive demo locally (or simply double-click web_demo/index.html directly!)
python -m http.server 8080 --directory 06_poc_prototype/web_demo
```

- **Free GitHub Pages Deployment**: The repository already includes [`.github/workflows/pages.yml`](../../.github/workflows/pages.yml), so selecting **`GitHub Actions`** under `Settings → Pages → Build and deployment → Source` in the GitHub repository automatically deploys the demo on push to `main`.

---

## 3. Summary of `v1.2` Empirical & Functional Verification Results (Run Date: `2026-12-22`)

### 3.1 Live Server Process User Virtual Memory (`~164 MB`) Canary Scan (`RFC 8439 ChaCha20-Poly1305`)

| Server Runtime Mode | AEAD Verify & Respond | Mean Round-Trip Latency | Scanned User RAM Regions / Size | Residual Unique Resident IDs | Residual Unique Addresses | Residual Witness Keys / 12B Fragments | **Total Canary Hits in User RAM** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`baseline_standard_web`** | `200 / 200` | `94.9 μs` | `413` / `165.25 MB` | `200` | `200` | `200` / `200` | **`1,584 hits detected`** |
| **`baseline_forced_gc`** (`global.gc()`) | `200 / 200` | `1,106.2 μs` | `406` / `161.72 MB` | `17` | `17` | `17` / `17` | **`93 hits detected` (persists even after GC)** |
| **`nga_linear_wasm_arena`** (`2,667B` Wasm) | **`200 / 200`** | **`72.7 μs`** | `424` / `163.93 MB` | **`0`** | **`0`** | **`0` / `0`** | **`0 hits (designated canaries undetected)`** |

### 3.2 Key Adversarial Attack & `v1.2` Remediation Verification Results

- **`P28` Known-Plaintext Inversion & Forgery Attacks**: Known-plaintext decryption of the 8B fixed header without the secret key **`0 / 100`**, 1-bit tampered packet `Poly1305` rejection **`100 / 100`**.
- **`P29` Large-Scale Traffic Interleaving Durability**: Lossless multi-stripe `DRC` recovery under `1,500` interleaved requests from other users + `RFC 9458` re-encapsulation retries **`100 / 100`**; `Sea-RLN` 6th-spam secret key $a_0$ extraction after `3,000` interleaved requests from other users **`100 / 100`** (`15 / 15` slashed in a same-tick 20-request burst).
- **`P38` `AP / CP` Quorum Partition Verification**: Immutable statutory read (`BlindRead`, `t+1=14 <= 18`) with 2 of 4 nodes completely destroyed **`100 / 100` zero-downtime (`AP`)**; state burn (`AtomicBurn`) double-spend under a `2:2` network partition **`0 / 100` (`100 / 100` `CP Fail-Closed` safe halt)**.
- **`P39` Byzantine Node Corruption Defense**: Automatic exclusion and recovery in `DLEQ Threshold VOPRF` under active scalar corruption by Node 1 **`100 / 100`**, Byzantine zero-point violation detected by `Verifiable MPSS` **`True`**.
- **`P41 & P43` Recovery & AML Privacy**: Single-cell RFE bundle **`2,432 B` (`< 4,096 B`)**, `Horizon 3` (60-month) `(3,5)` guardian recovery **`True`**, duplicate monthly limit wallet issuance reset blocked **`10 / 10`**, anonymous spends traced under exhaustive FIU brute-force of `2,001` passport numbers **`0`**.
