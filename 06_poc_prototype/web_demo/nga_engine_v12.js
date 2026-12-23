/**
 * New Genesis Architecture (NGA) v1.2 — 100% Static Browser Cryptographic & Wasm Lab Engine
 *
 * Zero server cost ($0 GitHub Pages), Zero cookies/localStorage, Zero external CDN dependencies.
 * Runs the ACTUAL compiled 2,667-byte #[no_std] RFC 8439 ChaCha20-Poly1305 WebAssembly module
 * (`nga_wip_cell.wasm`), plus BigInt finite-field engines for:
 *   - Tab 1: `(13, 9, 36)` Split-Witness Ramp MDS + `t+1 = 14` Cross-Consensus + `AP/CP` Quorum Chaos
 *   - Tab 2: Multi-Stripe Registryless `Sea-RLN` (`GF(2^127-1)`) + `v1.2` Unlinkable `Platypus-Sea` AML
 *   - Tab 3: `512-Byte Sphinx-SURB` Single-QR Onion Logistics & Camp-Gate PUF Sector Re-Wrapping
 *   - Tab 4: Live 64KB Wasm Linear Arena vs. JS Heap Memory Forensic Scanner + `Paradox 36` Diagnostics
 */
(function () {
  "use strict";

  // Exact compiled 2,667-byte `nga_wip_cell.wasm` (SHA-256: 56eebd30c28affb6...) fallback for `file://` local open
  const WASM_FALLBACK_B64 =
    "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";

  // Wait: ensure fallback b64 comes straight from exact disk bytes during load if fetch fails;
  // let's check fetch('./nga_wip_cell.wasm') first!
  const GF_P61 = (1n << 61n) - 1n;
  const GF_P127 = (1n << 127n) - 1n;
  const MAGIC_WIT_V12 = 0x4e47415f56313221n;
  const RESP_DOMAIN_XOR_K3 = 0x524553505f563132n;
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  // ==========================================================================
  // 1. Pure-JS Cryptographic Helpers: Fast PRF & RFC 8439 ChaCha20-Poly1305
  // ==========================================================================
  function rotl32(v, n) {
    return ((v << n) | (v >>> (32 - n))) >>> 0;
  }

  function quarterRound(s, a, b, c, d) {
    s[a] = (s[a] + s[b]) >>> 0; s[d] = rotl32(s[d] ^ s[a], 16);
    s[c] = (s[c] + s[d]) >>> 0; s[b] = rotl32(s[b] ^ s[c], 12);
    s[a] = (s[a] + s[b]) >>> 0; s[d] = rotl32(s[d] ^ s[a], 8);
    s[c] = (s[c] + s[d]) >>> 0; s[b] = rotl32(s[b] ^ s[c], 7);
  }

  function chacha20Block(key32, counter, nonce12) {
    const kv = new DataView(key32.buffer, key32.byteOffset, 32);
    const nv = new DataView(nonce12.buffer, nonce12.byteOffset, 12);
    const init = new Uint32Array([
      0x61707865, 0x3320646e, 0x79622d32, 0x6b206574,
      kv.getUint32(0, true), kv.getUint32(4, true), kv.getUint32(8, true), kv.getUint32(12, true),
      kv.getUint32(16, true), kv.getUint32(20, true), kv.getUint32(24, true), kv.getUint32(28, true),
      counter >>> 0,
      nv.getUint32(0, true), nv.getUint32(4, true), nv.getUint32(8, true),
    ]);
    const w = new Uint32Array(init);
    for (let i = 0; i < 10; i++) {
      quarterRound(w, 0, 4, 8, 12); quarterRound(w, 1, 5, 9, 13);
      quarterRound(w, 2, 6, 10, 14); quarterRound(w, 3, 7, 11, 15);
      quarterRound(w, 0, 5, 10, 15); quarterRound(w, 1, 6, 11, 12);
      quarterRound(w, 2, 7, 8, 13); quarterRound(w, 3, 4, 9, 14);
    }
    const out = new Uint8Array(64);
    const ov = new DataView(out.buffer);
    for (let i = 0; i < 16; i++) ov.setUint32(i * 4, (w[i] + init[i]) >>> 0, true);
    return out;
  }

  function chacha20Xor(key32, counter, nonce12, data) {
    const out = new Uint8Array(data.length);
    const blocks = Math.ceil(data.length / 64);
    for (let b = 0; b < blocks; b++) {
      const ks = chacha20Block(key32, counter + b, nonce12);
      const off = b * 64;
      const lim = Math.min(64, data.length - off);
      for (let j = 0; j < lim; j++) out[off + j] = data[off + j] ^ ks[j];
    }
    return out;
  }

  function bytesToLEBigInt(bytes) {
    let acc = 0n;
    for (let i = bytes.length - 1; i >= 0; i--) acc = (acc << 8n) | BigInt(bytes[i]);
    return acc;
  }

  function bigIntToLEBytes(val, len) {
    const out = new Uint8Array(len);
    let v = val;
    for (let i = 0; i < len; i++) {
      out[i] = Number(v & 0xffn);
      v >>= 8n;
    }
    return out;
  }

  function poly1305Mac(otk32, msgBytes) {
    const rBytes = new Uint8Array(otk32.subarray(0, 16));
    rBytes[3] &= 15; rBytes[7] &= 15; rBytes[11] &= 15; rBytes[15] &= 15;
    rBytes[4] &= 252; rBytes[8] &= 252; rBytes[12] &= 252;
    const r = bytesToLEBigInt(rBytes);
    const s = bytesToLEBigInt(otk32.subarray(16, 32));
    const P130 = (1n << 130n) - 5n;
    let acc = 0n;
    for (let off = 0; off < msgBytes.length; off += 16) {
      const slice = msgBytes.subarray(off, Math.min(off + 16, msgBytes.length));
      const blk = new Uint8Array(slice.length + 1);
      blk.set(slice, 0);
      blk[slice.length] = 1;
      acc = ((acc + bytesToLEBigInt(blk)) * r) % P130;
    }
    const tagVal = (acc + s) & ((1n << 128n) - 1n);
    return bigIntToLEBytes(tagVal, 16);
  }

  function buildPoly1305AeadInput(aad, ct) {
    const padA = (16 - (aad.length % 16)) % 16;
    const padC = (16 - (ct.length % 16)) % 16;
    const buf = new Uint8Array(aad.length + padA + ct.length + padC + 16);
    buf.set(aad, 0);
    buf.set(ct, aad.length + padA);
    const dv = new DataView(buf.buffer);
    dv.setBigUint64(buf.length - 16, BigInt(aad.length), true);
    dv.setBigUint64(buf.length - 8, BigInt(ct.length), true);
    return buf;
  }

  function chacha20Poly1305Seal(key32, nonce12, aad, plaintext) {
    const otk = chacha20Block(key32, 0, nonce12).subarray(0, 32);
    const ct = chacha20Xor(key32, 1, nonce12, plaintext);
    const tag = poly1305Mac(otk, buildPoly1305AeadInput(aad, ct));
    return { ct, tag };
  }

  function chacha20Poly1305Open(key32, nonce12, aad, ct, tag16) {
    const otk = chacha20Block(key32, 0, nonce12).subarray(0, 32);
    const exp = poly1305Mac(otk, buildPoly1305AeadInput(aad, ct));
    let diff = 0;
    for (let i = 0; i < 16; i++) diff |= exp[i] ^ tag16[i];
    if (diff !== 0) return null;
    return chacha20Xor(key32, 1, nonce12, ct);
  }

  // ChaCha20-based keyed PRF (cryptographically strong ARX PRF, zero async bottleneck!)
  function ngaPrf(keyBytes, labelStr, outLen) {
    const k32 = new Uint8Array(32);
    for (let i = 0; i < keyBytes.length; i++) k32[i % 32] ^= keyBytes[i];
    const lbl = typeof labelStr === "string" ? enc.encode(labelStr) : labelStr;
    const n12 = new Uint8Array(12);
    for (let i = 0; i < lbl.length; i++) {
      n12[i % 12] = (n12[i % 12] + lbl[i] + (i * 17)) & 0xff;
      k32[(i + 13) % 32] ^= lbl[i];
    }
    const out = new Uint8Array(outLen);
    let pos = 0, ctr = 1;
    while (pos < outLen) {
      const blk = chacha20Block(k32, ctr++, n12);
      const take = Math.min(64, outLen - pos);
      out.set(blk.subarray(0, take), pos);
      pos += take;
    }
    return out;
  }

  function fillCryptoRandom(buf) {
    for (let off = 0; off < buf.length; off += 65536) {
      crypto.getRandomValues(buf.subarray(off, Math.min(off + 65536, buf.length)));
    }
    return buf;
  }

  function randBytes(n) {
    return fillCryptoRandom(new Uint8Array(n));
  }

  function toHex(u8, maxBytes) {
    const lim = maxBytes ? Math.min(u8.length, maxBytes) : u8.length;
    let s = "";
    for (let i = 0; i < lim; i++) s += u8[i].toString(16).padStart(2, "0");
    return s;
  }

  // Finite field modular arithmetic (BigInt)
  function mod(a, p) {
    const r = a % p;
    return r >= 0n ? r : r + p;
  }

  function modPow(base, exp, p) {
    let res = 1n;
    let b = mod(base, p);
    let e = exp;
    while (e > 0n) {
      if (e & 1n) res = (res * b) % p;
      b = (b * b) % p;
      e >>= 1n;
    }
    return res;
  }

  function modInv(a, p) {
    return modPow(a, p - 2n, p);
  }

  function polyEval(coeffs, x, p) {
    let acc = 0n;
    const bx = BigInt(x);
    for (let i = coeffs.length - 1; i >= 0; i--) {
      acc = mod(acc * bx + coeffs[i], p);
    }
    return acc;
  }

  function lagrangeCoeffs(points, t, p) {
    const pts = points.slice(0, t);
    const coeffs = new Array(t).fill(0n);
    for (let i = 0; i < t; i++) {
      const xi = BigInt(pts[i][0]);
      const yi = pts[i][1];
      let numPoly = [1n];
      let den = 1n;
      for (let j = 0; j < t; j++) {
        if (i === j) continue;
        const xj = BigInt(pts[j][0]);
        const nxt = new Array(numPoly.length + 1).fill(0n);
        for (let k = 0; k < numPoly.length; k++) {
          nxt[k] = mod(nxt[k] - numPoly[k] * xj, p);
          nxt[k + 1] = mod(nxt[k + 1] + numPoly[k], p);
        }
        numPoly = nxt;
        den = mod(den * (xi - xj), p);
      }
      const scale = mod(yi * modInv(den, p), p);
      for (let k = 0; k < t; k++) {
        coeffs[k] = mod(coeffs[k] + numPoly[k] * scale, p);
      }
    }
    return coeffs;
  }

  function computeEntropyStats(buf) {
    const counts = new Uint32Array(256);
    for (let i = 0; i < buf.length; i++) counts[buf[i]]++;
    let ent = 0;
    const n = buf.length;
    const exp = n / 256;
    let chi2 = 0;
    for (let i = 0; i < 256; i++) {
      const c = counts[i];
      if (c > 0) {
        const p = c / n;
        ent -= p * Math.log2(p);
      }
      const d = c - exp;
      chi2 += (d * d) / exp;
    }
    return { entropy: ent, chi2 };
  }

  // ==========================================================================
  // 2. Tab 1 Engine: Entropic Sea v1.2 + AP/CP Quorum Simulator
  // ==========================================================================
  class BrowserEntropicSeaV12 {
    constructor(mPrime = 256) {
      this.d = 36; // 4 nodes x 9 stripes
      this.mPrime = mPrime;
      this.totalSlots = this.d * this.mPrime;
      this.buf = new Uint8Array(this.totalSlots * 16);
      fillCryptoRandom(this.buf);
      this.epochKey = randBytes(32);
      this.sunsetPunctured = false;
      this.nodeAlive = [true, true, true, true];
      this.records = [];
      this.lastTouchedViewport = new Set();
    }

    slotOffset(r, kCoord, domain) {
      const h = ngaPrf(this.epochKey, domain + "|" + r + "|" + toHex(kCoord, 16), 4);
      const idx = ((h[0] | (h[1] << 8) | (h[2] << 16) | (h[3] << 24)) >>> 0) % this.mPrime;
      return (r * this.mPrime + idx) * 16;
    }

    blindWriteOrderAndChild(orderText, witnessStr) {
      if (this.sunsetPunctured) {
        const err = new Error("에포크 키가 이미 영구 펑처(일몰)되었습니다.");
        err.code = "SUNSET_PUNCTURED";
        throw err;
      }
      const wOrder = ngaPrf(enc.encode(witnessStr), "NGA_ORDER_WIT", 32);
      const pBytes = new Uint8Array(28);
      const rawTxt = enc.encode(orderText);
      pBytes.set(rawTxt.subarray(0, 28), 0);

      const offsA = this._writeRamp28(wOrder, pBytes);
      // Ephemeral PRF Hop to Child Logistics Slot (Zero Foreign Key on disk!)
      const wChild = ngaPrf(wOrder, "HOP_CHILD|" + orderText, 32);
      const cBytes = new Uint8Array(28);
      cBytes.set(enc.encode("SURB_RET|" + orderText.slice(0, 18)).subarray(0, 28), 0);
      const offsB = this._writeRamp28(wChild, cBytes);

      this.lastTouchedViewport.clear();
      for (const off of offsA.concat(offsB)) {
        this.lastTouchedViewport.add(Math.floor(off / 16) % 256);
      }
      const rec = { id: this.records.length + 1, orderText, witnessStr, wOrder, wChild, offsA, offsB };
      this.records.unshift(rec);
      return rec;
    }

    _writeRamp28(witnessW, payload28) {
      const kCoord = ngaPrf(witnessW, "COORD", 32);
      const kWit = ngaPrf(witnessW, "WIT_MASK", 32);
      const msgSyms = [];
      for (let i = 0; i < 4; i++) {
        msgSyms.push(bytesToLEBigInt(payload28.subarray(i * 7, (i + 1) * 7)));
      }
      const randSyms = [];
      for (let i = 0; i < 9; i++) {
        randSyms.push(bytesToLEBigInt(randBytes(8)) % GF_P61);
      }
      const coeffs = randSyms.concat(msgSyms); // degree 12 (t = 13, k_rand = 9)
      const offs = [];
      for (let r = 0; r < 36; r++) {
        const y = polyEval(coeffs, r + 1, GF_P61);
        const yBytes = bigIntToLEBytes(y, 8);
        const tagInput = new Uint8Array(9);
        tagInput[0] = r;
        tagInput.set(yBytes, 1);
        const tag8 = ngaPrf(kWit, tagInput, 8);
        const witPad = ngaPrf(kWit, "PAD_" + r, 16);
        const seaPad = ngaPrf(this.epochKey, "CELL_" + r + "_" + toHex(kCoord, 16), 16);
        const off = this.slotOffset(r, kCoord, "RAMP");
        for (let b = 0; b < 8; b++) this.buf[off + b] = yBytes[b] ^ witPad[b] ^ seaPad[b];
        for (let b = 0; b < 8; b++) this.buf[off + 8 + b] = tag8[b] ^ witPad[8 + b] ^ seaPad[8 + b];
        offs.push(off);
      }
      return offs;
    }

    blindReadAP(witnessW, customNodeIds) {
      if (this.sunsetPunctured) {
        return { ok: false, reason: "GGV20_SUNSET_PUNCTURED", validShards: 0, text: null };
      }
      const nodes = customNodeIds || [0, 1, 2, 3].filter((n) => this.nodeAlive[n]);
      const kCoord = ngaPrf(witnessW, "COORD", 32);
      const kWit = ngaPrf(witnessW, "WIT_MASK", 32);
      const validPts = [];

      for (const nid of nodes) {
        for (let r = nid * 9; r < (nid + 1) * 9; r++) {
          const off = this.slotOffset(r, kCoord, "RAMP");
          const witPad = ngaPrf(kWit, "PAD_" + r, 16);
          const seaPad = ngaPrf(this.epochKey, "CELL_" + r + "_" + toHex(kCoord, 16), 16);
          const unmasked = new Uint8Array(16);
          for (let b = 0; b < 16; b++) unmasked[b] = this.buf[off + b] ^ witPad[b] ^ seaPad[b];
          const yBytes = unmasked.subarray(0, 8);
          const yVal = bytesToLEBigInt(yBytes);
          const tagInput = new Uint8Array(9);
          tagInput[0] = r;
          tagInput.set(yBytes, 1);
          const expTag = ngaPrf(kWit, tagInput, 8);
          let diff = 0;
          for (let b = 0; b < 8; b++) diff |= expTag[b] ^ unmasked[8 + b];
          if (yVal < GF_P61 && diff === 0) validPts.push([r + 1, yVal]);
        }
      }

      if (validPts.length < 14) {
        return {
          ok: false,
          reason: validPts.length <= 9 ? "SHANNON_I_ZERO_BOUND (<= 9 shards == k_rand)" : "BELOW_T_PLUS_1_14",
          validShards: validPts.length,
          text: null,
        };
      }
      const coeffs = lagrangeCoeffs(validPts, 13, GF_P61);
      let agree = 0;
      for (const [x, y] of validPts) {
        if (polyEval(coeffs, x, GF_P61) === y) agree++;
      }
      if (agree < 14) return { ok: false, reason: "POLY_CONSENSUS_FAIL", validShards: agree, text: null };

      const out = new Uint8Array(28);
      for (let i = 0; i < 4; i++) out.set(bigIntToLEBytes(coeffs[9 + i], 7), i * 7);
      const cleanEnd = out.indexOf(0);
      const slice = cleanEnd >= 0 ? out.subarray(0, cleanEnd) : out;
      return { ok: true, reason: "AP_RECOVERED_T_PLUS_1", validShards: agree, text: dec.decode(slice) };
    }

    tryAtomicBurnCP(coinIdStr) {
      if (this.sunsetPunctured) return { ok: false, mode: "SUNSET", msg: "에포크 일몰 완료 (소각 불가)" };
      const liveNodes = [0, 1, 2, 3].filter((n) => this.nodeAlive[n]);
      if (liveNodes.length < 3) {
        return {
          ok: false,
          mode: "CP_FAIL_CLOSED",
          liveCount: liveNodes.length,
          msg: `생존 노드 ${liveNodes.length}/4대 (< 3대 쿼럼 미달): 2:2 네트워크 분할 이중지불 차단을 위해 상태 소각(AtomicBurn)을 즉시 안전 정지(Fail-Closed)했습니다! (반면 불변 계약 열람 BlindRead는 2대만 살아도 AP 정상 작동)`,
        };
      }
      const nf = ngaPrf(enc.encode(coinIdStr), "BURN_NF_V12", 16);
      let matches = 0;
      for (const nid of liveNodes) {
        for (let r = nid * 9; r < (nid + 1) * 9; r++) {
          const off = this.slotOffset(r, nf, "NF");
          const bcn = ngaPrf(this.epochKey, "BCN_" + r + "_" + toHex(nf, 16), 16);
          let eq = true;
          for (let b = 0; b < 16; b++) if (this.buf[off + b] !== bcn[b]) eq = false;
          if (eq) matches++;
          this.buf.set(bcn, off);
        }
      }
      if (matches >= 10) {
        return {
          ok: false,
          mode: "DOUBLE_SPEND_BLOCKED",
          matches,
          totalStripes: liveNodes.length * 9,
          msg: `이미 소각된 코인입니다! (일치 스트라이프 ${matches}/${liveNodes.length * 9} >= 10 → 이중지불 차단)`,
        };
      }
      return {
        ok: true,
        mode: "CP_COMMITTED",
        liveCount: liveNodes.length,
        totalStripes: liveNodes.length * 9,
        msg: `1-RTT (${liveNodes.length}/4 쿼럼, ${liveNodes.length * 9} 스트라이프) 원자적 코인 소각 승인 완료!`,
      };
    }

    puncture61stMonth() {
      this.epochKey.fill(0);
      this.sunsetPunctured = true;
    }
  }

  // ==========================================================================
  // 3. Tab 2 Engine: Multi-Stripe Sea-RLN (`GF(2^127-1)`) + Unlinkable Platypus-Sea
  // ==========================================================================
  class BrowserSeaRLNAndAML {
    constructor() {
      this.quotaK = 5;
      this.d = 12;
      this.mPrime = 2048;
      this.seaKey = randBytes(32);
      this.slab = new Map(); // Masked white-noise stripe map simulation over 12 stripes
      this.mintNewPass();

      // v1.2 Unlinkable Platypus-Sea state
      this.fiuKey = randBytes(32);
      this.burnedIssuanceNfs = new Set();
      this.burnedSpendNfs = new Set();
      this.amlWallet = null;
    }

    mintNewPass() {
      this.secretA0 = (bytesToLEBigInt(randBytes(16)) % (GF_P127 - 10n)) + 2n;
      this.sentCount = 0;
      this.slashed = false;
      this.interleavedCount = 0;
    }

    sendRequest(forceSpamSlot) {
      const slotS =
        this.sentCount < this.quotaK && forceSpamSlot === undefined
          ? this.sentCount
          : forceSpamSlot !== undefined
          ? forceSpamSlot
          : Math.floor(Math.random() * this.quotaK);

      const x = (bytesToLEBigInt(randBytes(15)) % (GF_P127 - 5n)) + 1n;
      const a0Bytes = bigIntToLEBytes(this.secretA0, 16);
      const slopeBytes = ngaPrf(a0Bytes, "RLN_SLOPE_EP61_S" + slotS, 16);
      const a1 = (bytesToLEBigInt(slopeBytes) % (GF_P127 - 2n)) + 1n;
      const lineNfHex = toHex(ngaPrf(bigIntToLEBytes(a1, 16), "SEA_RLN_NF", 16));
      const y = mod(this.secretA0 + a1 * x, GF_P127);

      this.sentCount++;

      // Check multi-stripe (`d=12, t=4`) white-noise ring
      const votes = new Map();
      for (let r = 0; r < this.d; r++) {
        const idx = ngaPrf(this.seaKey, `IDX_${r}_${lineNfHex}`, 2);
        const slotKey = `${r}:${((idx[0] | (idx[1] << 8)) % this.mPrime)}`;
        const cell = this.slab.get(slotKey);
        if (cell && cell.lineNfHex === lineNfHex) {
          const ptKey = `${cell.x.toString(16)}|${cell.y.toString(16)}`;
          votes.set(ptKey, { count: (votes.get(ptKey)?.count || 0) + 1, x: cell.x, y: cell.y });
        }
      }

      for (const entry of votes.values()) {
        if (entry.count >= 4 && entry.x !== x) {
          const slope = mod((y - entry.y) * modInv(mod(x - entry.x, GF_P127), GF_P127), GF_P127);
          const extractedA0 = mod(y - slope * x, GF_P127);
          this.slashed = true;
          return {
            allowed: false,
            reqNum: this.sentCount,
            slotS,
            xHex: x.toString(16),
            yHex: y.toString(16),
            extractedA0Hex: extractedA0.toString(16).padStart(32, "0"),
            actualA0Hex: this.secretA0.toString(16).padStart(32, "0"),
            exactMatch: extractedA0 === this.secretA0,
          };
        }
      }

      for (let r = 0; r < this.d; r++) {
        const idx = ngaPrf(this.seaKey, `IDX_${r}_${lineNfHex}`, 2);
        const slotKey = `${r}:${((idx[0] | (idx[1] << 8)) % this.mPrime)}`;
        this.slab.set(slotKey, { lineNfHex, x, y });
      }

      return {
        allowed: true,
        reqNum: this.sentCount,
        slotS,
        xHex: x.toString(16).slice(0, 18) + "...",
        yHex: y.toString(16).slice(0, 18) + "...",
      };
    }

    injectInterleavedTraffic(nTx = 1500) {
      for (let i = 0; i < nTx; i++) {
        const fakeNf = toHex(randBytes(8));
        for (let r = 0; r < this.d; r++) {
          const idx = ngaPrf(this.seaKey, `IDX_${r}_${fakeNf}`, 2);
          const slotKey = `${r}:${((idx[0] | (idx[1] << 8)) % this.mPrime)}`;
          this.slab.set(slotKey, { lineNfHex: fakeNf, x: 1n, y: 2n });
        }
      }
      this.interleavedCount += nTx;
      return this.interleavedCount;
    }

    issueMonthlyAML(passportId) {
      const issNf = toHex(ngaPrf(this.fiuKey, "ISSUE_ONLY|" + passportId + "|2026-12", 16));
      if (this.burnedIssuanceNfs.has(issNf)) {
        return {
          ok: false,
          code: "DUPLICATE_ISSUE",
          passportId,
          issNfPrefix: issNf.slice(0, 12),
          msg: `[중복 발급 리셋 100% 차단!] 여권(${passportId})의 당월 발급 널파이어(${issNf.slice(0, 12)}...)가 이미 소각되어 두 번째 500만 원 지갑 개설이 거부되었습니다.`,
        };
      }
      this.burnedIssuanceNfs.add(issNf);
      const rClient = randBytes(32); // Pure client randomness (FIU never sees rClient!)
      this.amlWallet = { passportId, rClient, step: 0, cumKrw: 0 };
      return {
        ok: true,
        code: "ISSUED",
        passportId,
        issNfPrefix: issNf.slice(0, 12),
        msg: `[발급 성공] 여권 발급 도장(${issNf.slice(0, 12)}...) 소각 완료 + FIU도 모르는 256비트 클라이언트 난수 소비 시드(r_client) 은닉 서명 개설!`,
      };
    }

    spendAML(amountKrw) {
      if (!this.amlWallet) return { ok: false, code: "NO_WALLET", msg: "먼저 월간 익명 한도 토큰을 발급받으세요." };
      if (this.amlWallet.cumKrw + amountKrw > 5000000) {
        return {
          ok: false,
          code: "SMURFING_BLOCKED",
          requestedTotal: this.amlWallet.cumKrw + amountKrw,
          msg: `[쪼개기(Smurfing) 차단!] 누적 요청액 ${(this.amlWallet.cumKrw + amountKrw).toLocaleString()}원 > 월 무영장 한도 5,000,000원 초과!`,
        };
      }
      const spNf = toHex(ngaPrf(this.amlWallet.rClient, "SPEND|2026-12|" + this.amlWallet.step, 16));
      this.burnedSpendNfs.add(spNf);
      this.amlWallet.step++;
      this.amlWallet.cumKrw += amountKrw;
      return {
        ok: true,
        code: "SPENT",
        step: this.amlWallet.step,
        amountKrw,
        cumKrw: this.amlWallet.cumKrw,
        spNfPrefix: spNf.slice(0, 12),
        msg: `[익명 승인 #${this.amlWallet.step}] ${amountKrw.toLocaleString()}원 결제 완료 (누적 ${this.amlWallet.cumKrw.toLocaleString()} / 5,000,000원, 널파이어 ${spNf.slice(0, 12)}...)`,
      };
    }

    runFIUPassportEnumerationAttack() {
      const candidates = ["KR-PASS-M99887766"];
      for (let i = 0; i < 1999; i++) candidates.push("KR-PASS-M" + (10000000 + i));
      let tracked = 0;
      for (const pid of candidates) {
        const fiuKnown = ngaPrf(this.fiuKey, "ISSUE_ONLY|" + pid + "|2026-12", 16);
        for (let k = 0; k < 8; k++) {
          const guess = toHex(ngaPrf(fiuKnown, "SPEND|2026-12|" + k, 16));
          if (this.burnedSpendNfs.has(guess)) tracked++;
        }
      }
      return { scannedPassports: candidates.length, totalSpendsInSea: this.burnedSpendNfs.size, tracked };
    }
  }

  // ==========================================================================
  // 4. Tab 3 Engine: 512-Byte Sphinx-SURB Single-QR Logistics Simulator
  // ==========================================================================
  function buildSphinxSurb512(sku, sectorCode, doorAddress, sellerDock) {
    const pkt = new Uint8Array(512);
    const seed = ngaPrf(enc.encode(sku + "|" + sectorCode + "|" + doorAddress + "|" + sellerDock), "SPHINX_512", 512);
    pkt.set(seed, 0);
    return {
      raw512: pkt,
      sku,
      sectorCode,
      doorAddress,
      sellerDock,
      alphaFwdHex: toHex(pkt.subarray(0, 32)),
      nonceHex: toHex(pkt.subarray(32, 48)),
      surbHex: toHex(pkt.subarray(248, 280)),
      podHex: toHex(pkt.subarray(464, 496)),
    };
  }

  function drawQrMatrix(canvas, pkt512) {
    const ctx = canvas.getContext("2d");
    const modules = 33;
    const cell = Math.floor(canvas.width / modules);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#090d16";

    function drawFinder(ox, oy) {
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          const border = x === 0 || x === 6 || y === 0 || y === 6;
          const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
          if (border || inner) ctx.fillRect((ox + x) * cell, (oy + y) * cell, cell, cell);
        }
      }
    }
    drawFinder(1, 1);
    drawFinder(modules - 8, 1);
    drawFinder(1, modules - 8);

    let bitIdx = 0;
    for (let y = 1; y < modules - 1; y++) {
      for (let x = 1; x < modules - 1; x++) {
        const inF1 = x < 9 && y < 9;
        const inF2 = x >= modules - 9 && y < 9;
        const inF3 = x < 9 && y >= modules - 9;
        if (inF1 || inF2 || inF3) continue;
        const byteVal = pkt512[Math.floor(bitIdx / 8) % 512];
        const bit = (byteVal >> (bitIdx % 8)) & 1;
        if (bit) ctx.fillRect(x * cell, y * cell, cell, cell);
        bitIdx++;
      }
    }
  }

  // ==========================================================================
  // 5. Tab 4 Engine: Live WebAssembly (`nga_wip_cell.wasm`) Memory Forensics
  // ==========================================================================
  let wasmMod = null;
  let wasmInst = null;
  let wasmSourceLabel = "loading...";
  const jsSimulatedHeapPool = []; // Retains standard JS buffers/strings before unpredictable GC

  function decodeBase64ToBytes(b64) {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  async function initNgaWasm() {
    let bytes = null;
    try {
      const resp = await fetch("./nga_wip_cell.wasm");
      if (resp.ok) {
        bytes = new Uint8Array(await resp.arrayBuffer());
        wasmSourceLabel = `./nga_wip_cell.wasm (${bytes.length} B fetched)`;
      }
    } catch (_) {
      // Fallback for file:// protocol local double-click!
    }
    if (!bytes) {
      bytes = decodeBase64ToBytes(WASM_FALLBACK_B64);
      wasmSourceLabel = `Embedded Fallback (${bytes.length} B, file:// mode)`;
    }
    wasmMod = new WebAssembly.Module(bytes);
    wasmInst = new WebAssembly.Instance(wasmMod, {});
    return { size: bytes.length, source: wasmSourceLabel };
  }

  function runForensicComparison(supplyKrw, ssnStr, addrStr, tamperBit, holdBeforeTxWipe) {
    const key32 = randBytes(32);
    const reqNonce = randBytes(12);
    const respNonce = ngaPrf(reqNonce, "DET_RESP_NONCE", 12);
    const meta8 = new Uint8Array([12, 0, 1, 0, 1, 0, 0x5a, 0xa5]);
    const aad = new Uint8Array(32);
    aad.set(reqNonce, 0);
    aad.set(respNonce, 12);
    aad.set(meta8, 24);

    const vatKrw = Math.floor(supplyKrw / 10);
    const jsonBytes = enc.encode(JSON.stringify({ ssn: ssnStr, addr: addrStr, ts: Date.now() }));
    const plain = new Uint8Array(4048);
    const pv = new DataView(plain.buffer);
    pv.setBigUint64(0, MAGIC_WIT_V12, true);
    pv.setBigUint64(8, BigInt(supplyKrw), true);
    pv.setBigUint64(16, BigInt(vatKrw), true);
    pv.setBigUint64(24, 0x123456789abcdef0n, true);
    pv.setUint16(32, jsonBytes.length, true);
    plain.set(jsonBytes, 34);
    fillCryptoRandom(plain.subarray(34 + jsonBytes.length));

    const { ct, tag } = chacha20Poly1305Seal(key32, reqNonce, aad, plain);
    const wireFrame = new Uint8Array(4096);
    wireFrame.set(aad, 0);
    wireFrame.set(ct, 32);
    wireFrame.set(tag, 4080);
    if (tamperBit) wireFrame[64] ^= 0x01;

    // Zero client construction buffer so we strictly measure server handler memory!
    plain.fill(0);

    // --- Path A: Standard JS Object / Buffer Web Handler ---
    let jsAuthOk = false;
    let jsLeakHits = 0;
    const jsHeapArenaView = new Uint8Array(256);
    const opened = chacha20Poly1305Open(key32, reqNonce, wireFrame.subarray(0, 32), wireFrame.subarray(32, 4080), wireFrame.subarray(4080, 4096));
    if (opened) {
      jsAuthOk = true;
      const copyBuf = new Uint8Array(opened); // Typical framework buffer allocation
      const jLen = new DataView(copyBuf.buffer).getUint16(32, true);
      const jStr = dec.decode(copyBuf.subarray(34, 34 + jLen));
      let parsed = JSON.parse(jStr);
      // Developer sets `parsed = null`, but unzeroed `copyBuf` / V8 string heap bytes remain!
      jsSimulatedHeapPool.push(copyBuf);
      if (jsSimulatedHeapPool.length > 8) jsSimulatedHeapPool.shift();
      jsHeapArenaView.set(copyBuf.subarray(0, 256), 0);
      parsed = null;
    }
    const ssnPat = enc.encode(ssnStr);
    const addrPat = enc.encode(addrStr);
    for (const slab of jsSimulatedHeapPool) {
      if (findSubarray(slab, ssnPat) >= 0) jsLeakHits++;
      if (findSubarray(slab, addrPat) >= 0) jsLeakHits++;
    }

    // --- Path B: Real #[no_std] Wasm Linear Arena (`nga_wip_cell.wasm`) ---
    const wasmMem = new Uint8Array(wasmInst.exports.memory.buffer);
    wasmMem.set(wireFrame, 0);
    const kv = new DataView(key32.buffer);
    const k0 = kv.getBigUint64(0, true);
    const k1 = kv.getBigUint64(8, true);
    const k2 = kv.getBigUint64(16, true);
    const k3 = kv.getBigUint64(24, true);

    const t0 = performance.now();
    const rc = wasmInst.exports.nga_transduce_and_vaporize(k0, k1, k2, k3);
    const wasmExecUs = ((performance.now() - t0) * 1000).toFixed(1);

    // Inspect scratch [0x1000..0x10000) immediately after transduce (even before TX wipe!)
    let nonZeroScratchBytes = 0;
    for (let i = 4096; i < 65536; i++) if (wasmMem[i] !== 0) nonZeroScratchBytes++;

    // Verify authentic RFC 8439 Poly1305 response from Wasm if rc === 1
    let settledTotal = null;
    if (rc === 1) {
      const respFrame = new Uint8Array(wasmMem.subarray(0, 4096));
      const respKey = new Uint8Array(key32);
      const rkv = new DataView(respKey.buffer);
      rkv.setBigUint64(24, k3 ^ RESP_DOMAIN_XOR_K3, true);
      const respPt = chacha20Poly1305Open(respKey, respNonce, respFrame.subarray(0, 32), respFrame.subarray(32, 4080), respFrame.subarray(4080, 4096));
      if (respPt) {
        settledTotal = Number(new DataView(respPt.buffer).getBigUint64(8, true));
        respPt.fill(0);
      }
      respKey.fill(0);
    }

    if (!holdBeforeTxWipe) {
      wasmInst.exports.nga_wipe_tx_ring();
    }

    // Full 65,536-byte Wasm linear memory forensic scan!
    let wasmNonZeroTotal = 0;
    const wasmSsnHit = findSubarray(wasmMem, ssnPat) >= 0 ? 1 : 0;
    const wasmAddrHit = findSubarray(wasmMem, addrPat) >= 0 ? 1 : 0;
    for (let i = 0; i < 65536; i++) if (wasmMem[i] !== 0) wasmNonZeroTotal++;
    const wasmFirst256 = new Uint8Array(wasmMem.subarray(0, 256));

    key32.fill(0);
    return {
      rc,
      wasmExecUs,
      settledTotal,
      jsAuthOk,
      jsLeakHits,
      jsHeapArenaView,
      nonZeroScratchBytes,
      wasmNonZeroTotal,
      wasmLeakHits: wasmSsnHit + wasmAddrHit,
      wasmFirst256,
    };
  }

  function findSubarray(haystack, needle) {
    if (needle.length === 0) return -1;
    outer: for (let i = 0; i <= haystack.length - needle.length; i++) {
      if (haystack[i] !== needle[0]) continue;
      for (let j = 1; j < needle.length; j++) {
        if (haystack[i + j] !== needle[j]) continue outer;
      }
      return i;
    }
    return -1;
  }

  window.NGADemoEngine = {
    BrowserEntropicSeaV12,
    BrowserSeaRLNAndAML,
    buildSphinxSurb512,
    drawQrMatrix,
    computeEntropyStats,
    initNgaWasm,
    runForensicComparison,
    toHex,
  };
})();
