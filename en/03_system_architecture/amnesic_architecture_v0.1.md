# New Genesis Architecture (NGA) System Architecture Specification v0.1 (Initial Concept Draft — Superseded by v1.0)
**Subtitle: Zero-Residue Amnesic Compute and Zero-Relation Entropic Storage Architecture**

> **[Architecture Supersession Notice]**: This document is the initial Phase 1 (2026-12-03) hypothesis draft. For the unified final architecture that systematically resolved `Paradox 6 ~ 27`—overcoming the limitations of static OKVS, Path ORAM, per-request ASID re-issuance, and more—please refer to **[nga_master_architecture_v1.0.md](./nga_master_architecture_v1.0.md)**.

---

## 1. Overall System Topology Overview

Completely discarding the traditional 3-Tier architecture (`Web Server → Auth/App Server → RDBMS`), NGA restructures systems into **4 non-persistent, zero-authorization layers (Layer 0 ~ Layer 3)**.

```mermaid
flowchart TD
    subgraph L0["Layer 0: Zero-Storage Sovereign Edge"]
        U["User Physical Entropy + Memory Seed"] -->|"Fuzzy Extractor (On-the-Fly Synthesis at Execution)"| W["One-Time Witness Packet (Input x + ZK Witness π + Blind Coin c)"]
    end

    subgraph L1["Layer 1: Zero-Log Blind Ingress"]
        W -->|"OHTTP / Oblivious QUIC (IP & Metadata Stripping)"| GW["Kernel-Bypass Stream Router (No Access Log / No Disk Buffer)"]
    end

    subgraph L2["Layer 2: Ephemeral WIP Transducer (Ephemeral Compute Cell)"]
        GW -->|"Single-Request Isolated Instantiation"| CELL["One-Time Linear Memory Arena (SEV-SNP/TDX Register Ephemeral Key)"]
        CELL -->|"No AuthZ: Pure Algebraic Transform y = F(x, π, c)"| OUT["Response Packet y + Next-State Witness π'"]
        CELL -.->|"Immediate 1-Cycle Key Destruction & Forced Zeroize Post-Response"| ZERO["Complete Evaporation (0 Bytes Residue)"]
    end

    subgraph L3["Layer 3: Entropic Sea (Principle 4 Exceptional Persistence Layer)"]
        CELL <-->|"Path ORAM Access Only for Unavoidable Async / Double-Spend Prevention"| SEA["Silicon PUF-Bound Epoch-Ring OKVS (0 Foreign Keys, 0 Record Boundaries, Pure White-Noise Vector)"]
    end

    OUT --> L0
```

---

## 2. Core Engineering Design by Layer

### Layer 0: Zero-Storage Sovereign Edge — *Principle 1 Implementation*
Eliminating the DB on the server only to store the exact same data on a smartphone filesystem in plaintext or standard ciphertext is merely a half-measure toward the prime directive "Anything stored will eventually be breached."
- **On-the-Fly Witness Synthesis**:
  - The user device stores no raw data such as names, national ID numbers, or address books.
  - At the moment of sensitive computation, the user's biometric signal / physical device variation ($bio$) and passphrase ($pw$) are passed through a **Fuzzy Extractor ($\text{Rep}(bio, P) \to r$)** and a memory-hard function (**Argon2id**) to transiently reconstruct the master seed strictly in RAM.
- **Self-Contained Request Envelope**:
  - Every request $M$ sent to the server carries neither session cookies nor a `Bearer JWT`. Instead, it is a single atomic packet composed strictly of the following 3 elements:
    $$M = \langle x_{\text{payload}}, \pi_{\text{zk}}, c_{\text{value}} \rangle$$
    - $x_{\text{payload}}$: The working data to be transformed right now (in TFHE fully homomorphic ciphertext form if required)
    - $\pi_{\text{zk}}$: A zero-knowledge witness proving that prerequisite business steps were completed (Unlinkable BBS+ / zk-SNARK proof)
    - $c_{\text{value}}$: A blind-signed coin paying for compute cost or value (GNU Taler-style blind token) or a one-time anti-spam token (Privacy Pass / RLN)

---

### Layer 1: Zero-Log Blind Ingress — *Principles 1 & 3 Support*
In conventional web services, even if the application stores nothing, upstream CDNs, load balancers, and NGINX continuously spill client IPs, request URLs, timestamps, and TLS session tickets into disk logs.
- **Oblivious HTTP (IETF RFC 9458) / Oblivious Relay by Default**:
  - Network metadata (IP) and encrypted request payloads are physically separated and relayed so that not even the ingress gateway can simultaneously know *"who (IP) sent what request (Payload)."*
- **Zero-Buffer Kernel Bypass**:
  - To fundamentally block data spillover into OS kernel socket buffers or proxy temporary files (`/var/lib/nginx/body`, etc.), an `io_uring` / DPDK-based in-memory zero-copy pipeline connects directly to the Layer 2 sandbox.
  - The ingress runs from an immutable ROM image that does not even ship with access-logging daemons (`syslog`, `journald`).

---

### Layer 2: Zero-Authorization, Ultra-Short-Lived WIP Transducer (Ephemeral Compute Cell) — *Core of Principles 2 & 3*

#### 2-1. Complete Elimination of the `Authorization` Code Layer (Principle 2)
The traditional backend flow of `AuthMiddleware` → `UserRepository.findById()` → `RoleGuard.canActivate()` is completely excised.
- **Algebraic Gatekeeping**:
  - An NGA application contains neither a `User` object nor a `Permission` enum.
  - Every endpoint takes the form of a pure mathematical function $y = \mathcal{F}(x, \pi, c)$:
    1. Unless the cryptographic verifier `VerifyProof(vk_service, π, Hash(x))` returns true ($1$), neither decryption key derivation nor the solution to the state-transition equation can be computed (Witness Encryption principle).
    2. In other words, **Broken Access Control vulnerabilities**—where a developer accidentally omits a single line `if (!isAuthorized) return 403;` and exposes the system—**cannot structurally occur.**

#### 2-2. Microsecond-Scale Complete Volatilization Mechanism (Principle 3)
An **Ephemeral Cell** architecture that exists solely from request arrival until response departure ($\Delta t_{\text{WIP}}$, typically 1ms ~ 50ms):
1. **Non-GC Linear Bump Arena**:
   - Garbage-collected (GC) runtimes are excluded; each request is allocated a single fixed contiguous virtual memory region (Arena). Every variable and buffer created during request processing is allocated strictly inside this arena (with swap disabled via mandatory `mlock`).
2. **Dual-Layer Vaporization**: The instant the final byte of the HTTP/QUIC response leaves the NIC transmit queue, two destruction operations execute simultaneously:
   - **Software Zeroization**: Overwrites the entire arena and stack frame with `0x00` using hardware-barrier instructions (`memset_explicit` / Rust `zeroize` + `compiler_fence`) that compiler Dead-Store Elimination can never elide.
   - **Hardware Cryptographic Instant Destruction (CPU Register Key Destruction)**: Using AMD SEV-SNP / Intel TDX / memory encryption engines, each arena (or ultra-lightweight MicroVM slot) is encrypted in real time with a dedicated CPU-internal register key $K_{\text{req}}$. Overwriting $K_{\text{req}}$ in the register with random bits immediately after responding turns even physical remanence charges lingering in DRAM cells into permanently undecryptable thermal noise within **1 clock cycle**.
3. **Blind WIP Option for Ultra-Sensitive Computation**:
   - For ultra-high-risk computations (e.g., medical/financial adjudication) that must defend even against *"an extreme scenario where a full real-time memory snapshot is captured,"* input $x$ is accepted as a **TFHE (Fast Fully Homomorphic Encryption)** ciphertext so that not even the compute cell ever sees plaintext—evaluating logic gates directly over ciphertexts and returning a ciphertext response.

---

### Layer 3: The Entropic Sea — *Core of Principle 4*

A specialized storage layer accommodating only the tiny minority of resources—such as double-spend prevention nullifiers or asynchronous delivery slots—that must unavoidably persist because their timing is unpredictable.

#### 3-1. Why the 'Entropic Sea (OKVS)' Instead of RDB/NoSQL?
Conventional DBs (even fully encrypted DBs) expose record boundaries, table separations, record counts, and foreign key pointers. By contrast, the **Entropic Sea** consists of nothing from start to finish on disk except a single fixed-size (e.g., 16GB) array $\mathbf{S} \in \mathbb{F}_{2^{128}}^m$.
- **Garimella et al. (CRYPTO 2021) OKVS Encoding**:
  - When storing valid key-value pairs $(k_i, v_i)$, instead of writing $v_i$ to a specific address slot, the elements of the entire vector $\mathbf{S}$ are solved via a system of linear equations $\langle \mathbf{M}(k_i), \mathbf{S} \rangle = v_i$ over a sparse band matrix $\mathbf{M}(k_i)$ determined by hash functions, while all free variables are filled with pure random numbers (CSPRNG)!
  - **Result 1 (Existence Hiding)**: Whether the store contains 1 record or 1,000,000 records, the disk footprint and entropy distribution remain identically pure white-noise.
  - **Result 2 (Indistinguishability of Fake Lookups)**: If a hacker computes $\langle \mathbf{M}(k_{\text{guess}}), \mathbf{S} \rangle$ with any guessed key $k_{\text{guess}}$, a 128-bit random chunk always pops out. Mathematically, there is no way to distinguish whether that output is real data or empty void!

#### 3-2. Physical Hardware Binding (Silicon PUF Entanglement — Principle 4-1)
To make interpretation impossible even if the entire disk image $\mathbf{S}$ is stolen and mounted on another computer or an attacker's cloud, a **Silicon Physical Unclonable Function (Silicon PUF)** is bound to the store:
- The OKVS matrix generation seed and value masking pads are never stored on disk or in a KMS file; they are combined with the unique PUF response $\omega_{\text{PUF}} = \text{PUF}(C)$ generated in real time only when an electrical stimulus (Challenge) is applied to the microscopic manufacturing variations of that specific server motherboard/CPU silicon chip:
  $$k_{\text{internal}} = \text{HMAC}(\omega_{\text{PUF}}, k_{\text{logical}}), \quad v_{\text{masked}} = v \oplus \text{PRF}_{\omega_{\text{PUF}}}(k_{\text{logical}})$$
- Because $\omega_{\text{PUF}}$ cannot be physically reproduced on a different hardware machine or a cloned VM, the stolen $\mathbf{S}$ remains a meaningless random bitstream on any supercomputer.

#### 3-3. Total Abolition of Foreign Keys: Ephemeral PRF Hop — *Principle 4-2*
When resource $A$ (e.g., an escrow ledger entry) and resource $B$ (e.g., an asynchronous settlement slot) have a parent-child relationship in business logic, **the address or ID of $B$ is NEVER written inside $A$.**
- Instead, the coordinate key $k_B$ of $B$ is computed momentarily only during the WIP instant by combining the one-time witness $w$ presented by the external requester with the reconstructed state of $A$:
  $$k_B = \text{PRF}_{w}(\text{Unmask}(v_A) \parallel \text{"NEXT\_HOP"})$$
- The moment WIP finishes and $w$ is zeroized from memory (Principle 3), the bridge connecting $A$ and $B$ inside storage vanishes from the universe. On a stolen disk, there are no foreign keys, no graph edges, and no indexes—and because **Path ORAM** randomly relocates blocks on every real-time disk access, even live correlation tracking is completely impossible.
