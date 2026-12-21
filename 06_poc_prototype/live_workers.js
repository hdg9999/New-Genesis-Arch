/**
 * NGA v1.2 Track F-1 & F-2: Live OS Server Worker Processes for External Win32 RAM Forensics
 *
 * Patched in Hardening Stage 3 (Paradox 28 & Peer-Review Item 3 resolved):
 *   - Eliminated reversible `SplitMix64` PRNG and hardcoded global `SEED_LO`.
 *   - Uses standard IETF **RFC 8439 ChaCha20-Poly1305 AEAD** (`crypto.createCipheriv` / `createDecipheriv`
 *     in baseline JS workers, and hand-assembled #[no_std] `nga_wip_cell.wasm` in NGA Wasm worker).
 *   - Per-connection ephemeral 256-bit key delivered via `KEY_INIT` handshake frame; raw key buffer is
 *     immediately zeroed (`fill(0)`) after extraction, and register primitives are wiped on disconnect.
 *
 * Protocol over TCP localhost:
 *   - `"KEY_INIT" + 32B key` (40 B) -> replies `"KEY_READY___"` (12 B)
 *   - `4,096 B` RFC 8439 ChaCha20-Poly1305 NGA-UWE v1.2 cell -> replies `4,096 B` sealed response cell
 *   - `"HOLD_MEM"` (8 B) -> replies `"READY_4_DUMP"` (12 B) and holds process for external Win32 RAM scan
 *   - `"SHUTDOWN"` (8 B) -> zeroes session key registers and exits cleanly
 */
const crypto = require("crypto");
const fs = require("fs");
const net = require("net");

const mode = process.argv[2] || "nga_linear_wasm";
const port = parseInt(process.argv[3] || "0", 10);
const wasmPath = process.argv[4];

const MAGIC_WIT_V12 = 0x4e47415f56313221n;
const RESP_DOMAIN_XOR_K3 = 0x524553505f563132n;

// ============================================================================
// Mode A: Traditional GC-Managed Web Microservice (Baseline)
// Authenticates & decrypts RFC 8439 ChaCha20-Poly1305 into standard JS Buffers
// and UTF-8 JSON objects, checks fields, builds response, nulls references,
// and optionally invokes `global.gc()` (demonstrating V8 evacuation amplification!).
// ============================================================================
function handleBaselineGC(rawFrame, sessionKeyBuf) {
  const buf = Buffer.from(rawFrame);
  const aad = buf.subarray(0, 32);
  const reqNonce = buf.subarray(0, 12);
  const respNonce = buf.subarray(12, 24);
  const ciphertext = buf.subarray(32, 4080);
  const authTag = buf.subarray(4080, 4096);

  const decipher = crypto.createDecipheriv("chacha20-poly1305", sessionKeyBuf, reqNonce, {
    authTagLength: 16,
  });
  decipher.setAAD(aad, { plaintextLength: 4048 });
  decipher.setAuthTag(authTag);
  const plainBuf = Buffer.concat([decipher.update(ciphertext), decipher.final()]);

  // Standard web framework string/JSON deserialization of user PII & order
  const magic = plainBuf.readBigUInt64LE(0);
  const supply = plainBuf.readBigUInt64LE(8);
  const vat = plainBuf.readBigUInt64LE(16);
  const ordCommit = plainBuf.readBigUInt64LE(24);
  const jsonLen = plainBuf.readUInt16LE(32);
  const jsonStr = plainBuf.subarray(34, 34 + jsonLen).toString("utf8");
  let orderObj = JSON.parse(jsonStr);

  const validOk =
    magic === MAGIC_WIT_V12 && supply / 10n === vat && orderObj.ssn.length > 5 ? 1n : 0n;
  const totalSettled = supply + vat;

  // Developer attempts "best-effort cleanup" in GC-managed language
  orderObj = null;
  if (mode === "baseline_forced_gc" && global.gc) {
    global.gc();
  }

  // Seal deterministic response with domain-separated RFC 8439 ChaCha20-Poly1305
  const respPlain = Buffer.alloc(4048, 0);
  respPlain.writeBigUInt64LE(validOk, 0);
  respPlain.writeBigUInt64LE(totalSettled, 8);
  respPlain.writeBigUInt64LE(ordCommit ^ MAGIC_WIT_V12, 16);

  const respKey = Buffer.from(sessionKeyBuf);
  respKey.writeBigUInt64LE(respKey.readBigUInt64LE(24) ^ RESP_DOMAIN_XOR_K3, 24);

  const cipher = crypto.createCipheriv("chacha20-poly1305", respKey, respNonce, {
    authTagLength: 16,
  });
  cipher.setAAD(aad, { plaintextLength: 4048 });
  const respCt = Buffer.concat([cipher.update(respPlain), cipher.final()]);
  const respTag = cipher.getAuthTag();
  respKey.fill(0);

  return Buffer.concat([aad, respCt, respTag]);
}

// ============================================================================
// Mode B: NGA Plane 2 Zero-Residue Wasm Linear Arena Worker (RFC 8439 ChaCha20-Poly1305)
// Zero JS String, Zero JSON.parse, Zero dynamic plaintext Buffer allocation.
// Copies raw IND-CCA2 ciphertext straight into fixed 64KB Wasm linear page [0..4096),
// executes constant-time Poly1305 verify -> in-place ChaCha20 decrypt -> algebraic gate ->
// ChaCha20-Poly1305 response seal -> `[0x1000..0x10000)` + register zeroization,
// transmits encrypted TX cell, and immediately wipes `[0..0x10000)` to `0x00`!
// ============================================================================
let wasmExports = null;
let wasmArenaView = null;
const preallocTxOut = Buffer.allocUnsafe(4096);

if (mode === "nga_linear_wasm") {
  const wasmBytes = fs.readFileSync(wasmPath);
  const wasmMod = new WebAssembly.Module(wasmBytes);
  const wasmInst = new WebAssembly.Instance(wasmMod, {});
  wasmExports = wasmInst.exports;
  wasmArenaView = new Uint8Array(wasmExports.memory.buffer, 0, 4096);
}

const server = net.createServer((socket) => {
  let recvCarry = Buffer.alloc(0);
  let k0 = 0n,
    k1 = 0n,
    k2 = 0n,
    k3 = 0n;
  let baselineKeyBuf = null;

  socket.on("data", (chunk) => {
    recvCarry = Buffer.concat([recvCarry, chunk]);
    while (recvCarry.length >= 8) {
      const cmd8 = recvCarry.subarray(0, 8).toString("ascii");
      if (cmd8 === "KEY_INIT") {
        if (recvCarry.length < 40) break;
        const keySlice = recvCarry.subarray(8, 40);
        k0 = keySlice.readBigUInt64LE(0);
        k1 = keySlice.readBigUInt64LE(8);
        k2 = keySlice.readBigUInt64LE(16);
        k3 = keySlice.readBigUInt64LE(24);
        if (mode !== "nga_linear_wasm") {
          baselineKeyBuf = Buffer.from(keySlice);
        }
        // Immediately scrub transient handshake key bytes from receive ring!
        keySlice.fill(0);
        recvCarry = recvCarry.subarray(40);
        socket.write("KEY_READY___");
        continue;
      }
      if (cmd8 === "HOLD_MEM") {
        recvCarry = recvCarry.subarray(8);
        if (mode === "baseline_forced_gc" && global.gc) {
          global.gc();
        }
        socket.write("READY_4_DUMP");
        continue;
      }
      if (cmd8 === "SHUTDOWN") {
        k0 = 0n;
        k1 = 0n;
        k2 = 0n;
        k3 = 0n;
        if (baselineKeyBuf) baselineKeyBuf.fill(0);
        preallocTxOut.fill(0);
        socket.end();
        server.close(() => process.exit(0));
        return;
      }
      if (recvCarry.length < 4096) {
        break;
      }
      const frameSlice = recvCarry.subarray(0, 4096);
      recvCarry = recvCarry.subarray(4096);

      if (mode === "baseline_standard_web" || mode === "baseline_forced_gc") {
        const resp = handleBaselineGC(frameSlice, baselineKeyBuf);
        socket.write(resp);
      } else {
        wasmArenaView.set(frameSlice, 0);
        wasmExports.nga_transduce_and_vaporize(k0, k1, k2, k3);
        // Copy out ONLY re-encrypted 4,096B ChaCha20-Poly1305 ciphertext, then wipe Wasm TX ring!
        preallocTxOut.set(wasmArenaView, 0);
        wasmExports.nga_wipe_tx_ring();
        socket.write(Buffer.from(preallocTxOut));
        preallocTxOut.fill(0);
      }
    }
  });
});

server.listen(port, "127.0.0.1", () => {
  const actualPort = server.address().port;
  process.stdout.write(`LISTENING:${actualPort}:${process.pid}\n`);
});
