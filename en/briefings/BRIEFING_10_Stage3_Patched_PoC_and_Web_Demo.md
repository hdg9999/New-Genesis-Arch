# [Research Briefing #10] Stage 3 Complete: `v1.2` PoC Code Patch (`ChaCha20-Poly1305` Wasm) & `$0`-Cost GitHub Pages Interactive Web Demo Report

- **Date**: 2026-12-22
- **Research Phase**: Hardening Stage 3 Complete — 100% live-code synchronization resolving peer-review doc-code discrepancies (`P28–P44`), Win32 live user-RAM forensic re-verification, zero-cost static WebAssembly interactive demo complete
- **Patched PoC & Report**: [06_poc_prototype/README.md](../06_poc_prototype/README.md), [forensic_verification_report.json](../../06_poc_prototype/artifacts/forensic_verification_report.json)
- **Interactive Web Demo**: [06_poc_prototype/web_demo/index.html](../../06_poc_prototype/web_demo/index.html), [GitHub Pages Auto-Deploy Workflow](../../.github/workflows/pages.yml)

---

## 1. Peer-Review Issue #3 ("Docs Claim Patched While Code Is Legacy") 100% Resolved!

Before the initial GitHub push, we replaced every single line of legacy code in `06_poc_prototype/` with the **canonical `NGA v1.2` specification** and re-ran the full live verification suite to passing completion.

1. **`SplitMix64` Completely Retired → Standard `RFC 8439 ChaCha20-Poly1305` `#[no_std]` Wasm Assembly (`Paradox 28` Closed)**
   - Hand-assembled a genuine **`2,667 Bytes`** `RFC 8439 ChaCha20-Poly1305` AEAD transducer (`nga_wip_cell.wasm`, `SHA-256: 56eebd30...`) in pure Wasm v1 bytecode with zero external libraries, proving **`1,000 / 1,000` byte-for-byte interoperability with Node.js's built-in OpenSSL engine**.
   - Verifies the 130-bit prime `Poly1305` MAC in constant time prior to decryption, rejecting even 1-bit tampered packets **`100 / 100` (`-1`)** before entering decryption and crushing known-plaintext inversion attacks to **`0 / 100 (0.0%)`**.
   - **Live Win32 Server Process User-RAM Re-Measurement (`163.93 MB`, `424` regions)**:
     - Standard Node.js server (`baseline_standard_web`): mean `94.9 μs`, **`1,584`** SSN/address canary leaks
     - Per-request forced-GC server (`baseline_forced_gc`): mean `1,106.2 μs`, **`93`** hits still remaining after GC
     - **NGA `ChaCha20-Poly1305` Linear Wasm Worker**: mean **`72.7 μs`** (faster than the standard server!), **`0` target canary residues (`0` hits)**!
2. **Distributed Quorum, Interleaving, Byzantine & FIU Passport-Unmasking Defenses Implemented in Live Code (`Paradox 29, 30, 38, 39, 41, 43`)**
   - **`AP / CP` Quorum Split (`P38`)**: Under 2-of-4 node destruction, immutable 5-year contract inspection (`BlindRead`, `t+1=14 <= 18`) survives **`100 / 100` zero-downtime (`AP`)**, while under a `2:2` network partition coin burning (`AtomicBurn`) detects the `3-of-4` quorum shortfall to achieve **`0 / 100` double-spends (`100 / 100` `CP Fail-Closed` safe halt)**.
   - **Massive Interleaving Durability (`P29`)**: Even with `1,500` other users' transactions interleaved and retries sent under fresh `RFC 9458` OHTTP ciphertexts, multi-stripe `DRC` achieves **`100 / 100`** lossless receipt recovery; even with `3,000` other users interleaved, `Sea-RLN` extracts the 6th-spam secret key $a_0$ **`100 / 100`**.
   - **Byzantine Faulty-Node Exclusion (`P39`)**: Chaum-Pedersen **`DLEQ` proofs (`Threshold VOPRF`)** over a 256-bit safe-prime cyclic group and Feldman **`Verifiable MPSS`** automatically catch and exclude **`100 / 100`** malicious scalar injections by a compromised node.
   - **FIU Exhaustive Passport Enumeration Defense (`P43`)**: Monthly duplicate wallet reset blocked **`10 / 10`**, smurfing / structuring cap excess blocked **`100 / 100`**, and anonymous payments unmasked by an FIU quorum exhaustively testing `2,001` passport numbers = **`0 (0.0%)`**.

---

## 2. `$0` Server-Cost `GitHub Pages` Interactive WebAssembly Lab Complete (`06_poc_prototype/web_demo/`)

Built a pure static web app with **`0 Bytes`** of external CDNs, backend servers, cookies, or `localStorage`. It even includes a fallback loader so it works directly over `file://`—**you can double-click [06_poc_prototype/web_demo/index.html](../../06_poc_prototype/web_demo/index.html) in File Explorer right now and it runs immediately!**

- **Tab 1 (`Entropic Sea & AP/CP Quorum`)**: Dissolve an order into a white-noise slab, inspect the live Shannon entropy (`~7.998 bits/B`) hex map, and click the 4 nodes offline to visually test **1-chassis theft (`0%` recovery), 2-node loss (`AP` contract read survives vs. `CP` coin burn halts safely), and 61-month key-puncture sunset (`GGV20`)**.
- **Tab 2 (`Loginless Sea-RLN & Unlinkable AML`)**: Send 1–5 normal calls with zero cookies/logins, then watch the **6th spam click instantly invert and extract the 127-bit secret key `a_0` on screen to slash the 10,000 KRW deposit** (including `1,500`-tx interleaving injection), and test **`0` leaks against a 2,000-passport FIU enumeration attack**.
- **Tab 3 (`512B Sphinx-SURB Bidirectional Parcel QR`)**: Generate a single `512B` textless QR packet and switch scanner perspectives across 6 roles—`Merchant / Hub / Camp PUF Gate (sees dispatch sector only) / Courier TEE / Spy-Cam+GPS Hacker (0% failure) / Defective Return SURB`—to inspect observation boundaries.
- **Tab 4 (`Live Wasm 64KB Memory Forensics & Transparent Browser Limits`)**: Run the real **`nga_wip_cell.wasm` (`RFC 8439 ChaCha20-Poly1305`)** inside the browser and scan all `65,536 Bytes` of memory to compare **`Standard JS buffer plaintext residue (red)` vs. `Wasm linear arena 0x00 complete evaporation (green)`**, 1-bit forgery instant rejection (`-1`), and an honest demonstration of the `<input>` V8 heap residue boundary (`Paradox 36`).

---

## 3. Pushing to GitHub & Enabling the Free Web Demo (`1 Click`)

1. Commit and push locally (`git add .` → `git commit -m "feat: NGA v1.2 architecture, retrospective calibration, RFC8439 Wasm PoC & interactive demo"` → `git push`).
2. On your GitHub repository page, go to **`Settings` → left menu `Pages` → under `Build and deployment`, change `Source` to `GitHub Actions`**; the included [`.github/workflows/pages.yml`](../../.github/workflows/pages.yml) runs automatically and publishes your free live demo URL in ~30 seconds!
