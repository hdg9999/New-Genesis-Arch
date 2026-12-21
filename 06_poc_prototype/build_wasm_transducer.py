"""
NGA v1.2 Hardening Stage 3 — Hand-Assembled #[no_std] WebAssembly Binary Builder.

Eliminates Paradox 28 (`SplitMix64` reversible PRNG flaw) by assembling a pure, zero-dependency,
specification-compliant **RFC 8439 ChaCha20-Poly1305 AEAD** Wasm v1 module (`bin/nga_wip_cell.wasm`):
  - Fixed 1-page (64 KB) linear arena (`min=1, max=1`, zero dynamic heap allocator, zero GC)
  - Verify-then-Decrypt IND-CCA2 pipeline: constant-time 130-bit prime (`2^130 - 5`) Poly1305 MAC
    verification BEFORE any in-place ChaCha20 (20-round ARX) decryption
  - Algebraic witness-gated business transducer (`No Identity-Bound AuthZ` / `No User DB`)
  - Subliminal-free deterministic response sealing with domain-separated RFC 8439 ChaCha20-Poly1305
  - Atomic vaporization epilogue: wipes all scratch/key/state memory `[0x1000 .. 0x10000)` via
    `memory.fill(0)` and zeroes all Wasm register locals before returning; `nga_wipe_tx_ring()`
    wipes `[0x0000 .. 0x10000)` immediately after encrypted TX transmission.

Interoperable bit-for-bit with OpenSSL / Node.js `crypto.createCipheriv('chacha20-poly1305')`.
"""
import hmac
import os
import struct

# ==============================================================================
# Pure-Python RFC 8439 ChaCha20-Poly1305 Reference (Zero External Pip Deps)
# ==============================================================================
CHACHA_CONSTANTS = (0x61707865, 0x3320646E, 0x79622D32, 0x6B206574)
RESP_DOMAIN_XOR_K3 = 0x524553505F563132  # "RESP_V12" domain separation on key bits [192..256)
MAGIC_WIT_V12 = 0x4E47415F56313221       # "NGA_V12!" little-endian algebraic gate


def _rotl32(v: int, c: int) -> int:
    v &= 0xFFFFFFFF
    return ((v << c) | (v >> (32 - c))) & 0xFFFFFFFF


def _quarter_round(s: list[int], a: int, b: int, c: int, d: int) -> None:
    s[a] = (s[a] + s[b]) & 0xFFFFFFFF
    s[d] = _rotl32(s[d] ^ s[a], 16)
    s[c] = (s[c] + s[d]) & 0xFFFFFFFF
    s[b] = _rotl32(s[b] ^ s[c], 12)
    s[a] = (s[a] + s[b]) & 0xFFFFFFFF
    s[d] = _rotl32(s[d] ^ s[a], 8)
    s[c] = (s[c] + s[d]) & 0xFFFFFFFF
    s[b] = _rotl32(s[b] ^ s[c], 7)


def chacha20_block(key32: bytes, counter: int, nonce12: bytes) -> bytes:
    init = list(CHACHA_CONSTANTS) + list(struct.unpack("<8I", key32)) + [counter & 0xFFFFFFFF] + list(
        struct.unpack("<3I", nonce12)
    )
    w = list(init)
    for _ in range(10):
        _quarter_round(w, 0, 4, 8, 12)
        _quarter_round(w, 1, 5, 9, 13)
        _quarter_round(w, 2, 6, 10, 14)
        _quarter_round(w, 3, 7, 11, 15)
        _quarter_round(w, 0, 5, 10, 15)
        _quarter_round(w, 1, 6, 11, 12)
        _quarter_round(w, 2, 7, 8, 13)
        _quarter_round(w, 3, 4, 9, 14)
    return struct.pack("<16I", *(((w[i] + init[i]) & 0xFFFFFFFF) for i in range(16)))


def chacha20_xor(key32: bytes, counter: int, nonce12: bytes, data: bytes) -> bytes:
    out = bytearray(len(data))
    for blk_idx in range((len(data) + 63) // 64):
        ks = chacha20_block(key32, counter + blk_idx, nonce12)
        base = blk_idx * 64
        chunk = data[base : base + 64]
        for j, b in enumerate(chunk):
            out[base + j] = b ^ ks[j]
    return bytes(out)


def poly1305_mac(otk32: bytes, msg: bytes) -> bytes:
    r_bytes = bytearray(otk32[:16])
    r_bytes[3] &= 15
    r_bytes[7] &= 15
    r_bytes[11] &= 15
    r_bytes[15] &= 15
    r_bytes[4] &= 252
    r_bytes[8] &= 252
    r_bytes[12] &= 252
    r = int.from_bytes(r_bytes, "little")
    s = int.from_bytes(otk32[16:32], "little")
    p = (1 << 130) - 5
    acc = 0
    for off in range(0, len(msg), 16):
        chunk = msg[off : off + 16]
        n = int.from_bytes(chunk + b"\x01", "little")
        acc = ((acc + n) * r) % p
    tag = (acc + s) & ((1 << 128) - 1)
    return tag.to_bytes(16, "little")


def _pad16(b: bytes) -> bytes:
    rem = len(b) % 16
    return b"" if rem == 0 else b"\x00" * (16 - rem)


def chacha20_poly1305_seal(key32: bytes, nonce12: bytes, aad: bytes, plaintext: bytes) -> tuple[bytes, bytes]:
    otk = chacha20_block(key32, 0, nonce12)[:32]
    ct = chacha20_xor(key32, 1, nonce12, plaintext)
    mac_input = aad + _pad16(aad) + ct + _pad16(ct) + struct.pack("<QQ", len(aad), len(ct))
    tag = poly1305_mac(otk, mac_input)
    return ct, tag


def chacha20_poly1305_open(key32: bytes, nonce12: bytes, aad: bytes, ciphertext: bytes, tag16: bytes) -> bytes | None:
    otk = chacha20_block(key32, 0, nonce12)[:32]
    mac_input = aad + _pad16(aad) + ciphertext + _pad16(ciphertext) + struct.pack("<QQ", len(aad), len(ciphertext))
    exp_tag = poly1305_mac(otk, mac_input)
    if not hmac.compare_digest(exp_tag, tag16):
        return None
    return chacha20_xor(key32, 1, nonce12, ciphertext)


def derive_response_key(req_key32: bytes) -> bytes:
    k0, k1, k2, k3 = struct.unpack("<4Q", req_key32)
    return struct.pack("<4Q", k0, k1, k2, k3 ^ RESP_DOMAIN_XOR_K3)


# ==============================================================================
# Wasm v1 Binary Encoding Primitives
# ==============================================================================
I32 = 0x7F
I64 = 0x7E


def uleb128(val: int) -> bytes:
    out = bytearray()
    while True:
        b = val & 0x7F
        val >>= 7
        if val == 0:
            out.append(b)
            break
        out.append(b | 0x80)
    return bytes(out)


def sleb128(val: int) -> bytes:
    out = bytearray()
    more = True
    while more:
        b = val & 0x7F
        val >>= 7
        if (val == 0 and (b & 0x40) == 0) or (val == -1 and (b & 0x40) != 0):
            more = False
        else:
            b |= 0x80
        out.append(b)
    return bytes(out)


def section(sec_id: int, payload: bytes) -> bytes:
    return bytes([sec_id]) + uleb128(len(payload)) + payload


def vec(items: list[bytes]) -> bytes:
    return uleb128(len(items)) + b"".join(items)


def export_entry(name: str, kind: int, idx: int) -> bytes:
    nb = name.encode("utf-8")
    return uleb128(len(nb)) + nb + bytes([kind]) + uleb128(idx)


class WasmFuncBuilder:
    def __init__(self, local_groups: list[tuple[int, int]]):
        self.b = bytearray()
        self.b.extend(vec([uleb128(cnt) + bytes([ty]) for cnt, ty in local_groups]))

    def get(self, idx: int): self.b.extend(b"\x20" + uleb128(idx)); return self
    def set(self, idx: int): self.b.extend(b"\x21" + uleb128(idx)); return self
    def tee(self, idx: int): self.b.extend(b"\x22" + uleb128(idx)); return self
    def i32_c(self, v: int):
        if v >= 0x80000000:
            v -= 0x100000000
        self.b.extend(b"\x41" + sleb128(v))
        return self
    def i64_c(self, v: int):
        v &= 0xFFFFFFFFFFFFFFFF
        if v >= 0x8000000000000000:
            v -= 0x10000000000000000
        self.b.extend(b"\x42" + sleb128(v))
        return self
    def i32_load(self, off: int = 0, align: int = 2):
        self.b.extend(b"\x28" + uleb128(align) + uleb128(off)); return self
    def i64_load(self, off: int = 0, align: int = 3):
        self.b.extend(b"\x29" + uleb128(align) + uleb128(off)); return self
    def i32_store(self, off: int = 0, align: int = 2):
        self.b.extend(b"\x36" + uleb128(align) + uleb128(off)); return self
    def i64_store(self, off: int = 0, align: int = 3):
        self.b.extend(b"\x37" + uleb128(align) + uleb128(off)); return self
    def op(self, *opcodes: int):
        self.b.extend(bytes(opcodes)); return self
    def call(self, fn_idx: int):
        self.b.extend(b"\x10" + uleb128(fn_idx)); return self
    def mem_fill(self):
        self.b.extend(b"\xFC\x0B\x00"); return self
    def finish(self) -> bytes:
        self.b.append(0x0B)
        return uleb128(len(self.b)) + bytes(self.b)


def build_nga_wasm(out_path: str) -> bytes:
    """
    Memory Layout (Fixed 1 Page = 65,536 B):
      [0x0000 .. 0x1000) : 4,096 B NGA-UWE v1.2 Frame
        - [0..12)        : 96-bit Request Nonce
        - [12..24)       : 96-bit Deterministic Response Nonce
        - [24..32)       : 64-bit Public Epoch/Stamp Header (Entire [0..32) = 32B AAD)
        - [32..4080)     : 4,048 B Encrypted Payload (253 x 16B blocks)
        - [4080..4096)   : 16 B RFC 8439 Poly1305 Auth Tag
      [0x1000 .. 0x1020) : 32 B Ephemeral Key Scratch
      [0x1020 .. 0x1060) : 64 B ChaCha20 Initial Matrix
      [0x1060 .. 0x10A0) : 64 B ChaCha20 Keystream Block
      [0x10A0 .. 0x10C0) : 32 B Poly1305 One-Time Key (r || s)
      [0x10C0 .. 0x10D0) : 16 B Poly1305 Length Trailer Block [32, 4048]
      [0x10D0 .. 0x10E0) : 16 B Poly1305 Computed Tag Scratch
      [0x1100 .. 0x2200) : WIP Business Scratch Region (zeroized before return!)

    Functions:
      func 0 (internal): $chacha20_block(key_ptr: i32, counter: i32, nonce_ptr: i32, out_ptr: i32) -> ()
      func 1 (internal): $chacha20_xor_body(key_ptr: i32, nonce_ptr: i32) -> ()  [XORs [32..4080) in-place, ctr=1..64]
      func 2 (internal): $poly1305_aead_tag(key_ptr: i32, nonce_ptr: i32, tag_out_ptr: i32) -> ()
                         [Computes RFC 8439 AEAD Poly1305 tag over AAD=[0..32) and CT=[32..4080)]
      func 3 (exported): `nga_transduce_and_vaporize(k0: i64, k1: i64, k2: i64, k3: i64) -> i32`
                         Returns:
                           1 = AEAD Authentic + Algebraic Witness Valid -> Sealed Response + Arena Zeroized
                           0 = AEAD Authentic + Algebraic Witness Failed -> Constant-time Fault Sealed + Zeroized
                          -1 = AEAD Poly1305 Tag Forged/Invalid -> Rejected before Decrypt + Arena Zeroized
      func 4 (exported): `nga_wipe_tx_ring() -> ()` [Wipes all 65,536 B to 0x00]
    """
    # Types
    t_cc_blk = bytes([0x60, 4, I32, I32, I32, I32, 0])          # type 0: (i32,i32,i32,i32)->()
    t_cc_xor = bytes([0x60, 2, I32, I32, 0])                    # type 1: (i32,i32)->()
    t_poly = bytes([0x60, 3, I32, I32, I32, 0])                 # type 2: (i32,i32,i32)->()
    t_trans = bytes([0x60, 4, I64, I64, I64, I64, 1, I32])      # type 3: (i64,i64,i64,i64)->(i32)
    t_wipe = bytes([0x60, 0, 0])                                # type 4: ()->()

    sec_type = section(1, vec([t_cc_blk, t_cc_xor, t_poly, t_trans, t_wipe]))
    sec_func = section(3, vec([uleb128(0), uleb128(1), uleb128(2), uleb128(3), uleb128(4)]))
    sec_mem = section(5, vec([bytes([0x01]) + uleb128(1) + uleb128(1)]))
    sec_export = section(
        7,
        vec([
            export_entry("memory", 0x02, 0),
            export_entry("nga_transduce_and_vaporize", 0x00, 3),
            export_entry("nga_wipe_tx_ring", 0x00, 4),
        ]),
    )

    # --------------------------------------------------------------------------
    # Func 0: $chacha20_block(key_ptr=0, counter=1, nonce_ptr=2, out_ptr=3)
    # Locals 4..19: s0..s15 (16 x i32), Local 20: round_idx (i32)
    # Initial matrix cached at 0x1020..0x1060
    # --------------------------------------------------------------------------
    f0 = WasmFuncBuilder([(17, I32)])  # locals 4..20
    # Load constants s0..s3
    for i, c in enumerate(CHACHA_CONSTANTS):
        f0.i32_c(0x1020).i32_c(c).tee(4 + i).i32_store(off=i * 4)
    # Load 8 key words s4..s11
    for i in range(8):
        f0.i32_c(0x1020).get(0).i32_load(off=i * 4).tee(8 + i).i32_store(off=(4 + i) * 4)
    # Counter s12
    f0.i32_c(0x1020).get(1).tee(16).i32_store(off=12 * 4)
    # Nonce s13..s15
    for i in range(3):
        f0.i32_c(0x1020).get(2).i32_load(off=i * 4).tee(17 + i).i32_store(off=(13 + i) * 4)

    def emit_qr(fb: WasmFuncBuilder, a: int, b: int, c: int, d: int):
        la, lb, lc, ld = 4 + a, 4 + b, 4 + c, 4 + d
        for rot in (16, 12, 8, 7):
            if rot in (16, 8):
                # a += b; d = rotl(d ^ a, rot)
                fb.get(la).get(lb).op(0x6A).tee(la)       # i32.add -> a
                fb.get(ld).op(0x73).i32_c(rot).op(0x77).set(ld)  # i32.xor, i32.rotl -> d
            else:
                # c += d; b = rotl(b ^ c, rot)
                fb.get(lc).get(ld).op(0x6A).tee(lc)       # i32.add -> c
                fb.get(lb).op(0x73).i32_c(rot).op(0x77).set(lb)  # i32.xor, i32.rotl -> b

    # 10 double-rounds loop (round_idx = local 20)
    f0.i32_c(0).set(20)
    f0.op(0x02, 0x40, 0x03, 0x40)  # block, loop
    f0.get(20).i32_c(10).op(0x4E, 0x0D, 0x01)  # if round_idx >=u 10: br 1
    for qa, qb, qc, qd in (
        (0, 4, 8, 12), (1, 5, 9, 13), (2, 6, 10, 14), (3, 7, 11, 15),
        (0, 5, 10, 15), (1, 6, 11, 12), (2, 7, 8, 13), (3, 4, 9, 14),
    ):
        emit_qr(f0, qa, qb, qc, qd)
    f0.get(20).i32_c(1).op(0x6A).set(20).op(0x0C, 0x00, 0x0B, 0x0B)

    # Feedforward & store to out_ptr + zeroize locals 4..19
    for i in range(16):
        f0.get(3).get(4 + i).i32_c(0x1020).i32_load(off=i * 4).op(0x6A).i32_store(off=i * 4)
        f0.i32_c(0).set(4 + i)
    body0 = f0.finish()

    # --------------------------------------------------------------------------
    # Func 1: $chacha20_xor_body(key_ptr=0, nonce_ptr=1)
    # XORs [32 .. 4080) (4,048 B = 63 * 64B + 16B) in-place using counters 1 .. 64
    # Locals: 2=blk_idx(i32), 3=mem_off(i32), 4=j(i32), 5=chunk_bytes(i32)
    # --------------------------------------------------------------------------
    f1 = WasmFuncBuilder([(4, I32)])
    f1.i32_c(0).set(2)
    f1.op(0x02, 0x40, 0x03, 0x40)  # outer block/loop over 64 blocks (0..63)
    f1.get(2).i32_c(64).op(0x4E, 0x0D, 0x01)
    # Call chacha20_block(key_ptr, counter = blk_idx + 1, nonce_ptr, out_ptr = 0x1060)
    f1.get(0).get(2).i32_c(1).op(0x6A).get(1).i32_c(0x1060).call(0)
    # mem_off = 32 + blk_idx * 64
    f1.i32_c(32).get(2).i32_c(6).op(0x74).op(0x6A).set(3)  # i32.shl 6, i32.add
    # chunk_bytes = 16 if blk_idx == 63 else 64
    f1.i32_c(16).i32_c(64).get(2).i32_c(63).op(0x46, 0x1B).set(5)  # i32.eq, select
    # Inner loop j = 0; while j < chunk_bytes: mem_i64[mem_off+j] ^= mem_i64[0x1060+j]; j += 8
    f1.i32_c(0).set(4)
    f1.op(0x02, 0x40, 0x03, 0x40)
    f1.get(4).get(5).op(0x4E, 0x0D, 0x01)
    f1.get(3).get(4).op(0x6A)  # store addr
    f1.get(3).get(4).op(0x6A).i64_load()
    f1.i32_c(0x1060).get(4).op(0x6A).i64_load()
    f1.op(0x85).i64_store()  # i64.xor, i64.store
    f1.get(4).i32_c(8).op(0x6A).set(4).op(0x0C, 0x00, 0x0B, 0x0B)
    f1.get(2).i32_c(1).op(0x6A).set(2).op(0x0C, 0x00, 0x0B, 0x0B)
    body1 = f1.finish()

    # --------------------------------------------------------------------------
    # Func 2: $poly1305_aead_tag(key_ptr=0, nonce_ptr=1, tag_out_ptr=2)
    # Computes RFC 8439 Poly1305 tag over [0..4080) (32B AAD + 4048B CT) + [32, 4048] lengths
    # Locals:
    #   i32 (3..5): 3=blk_idx, 4=ptr, 5=unused
    #   i64 (6..33):
    #     6..10  : r0..r4
    #     11..14 : s1..s4 (5*r1 .. 5*r4)
    #     15..19 : h0..h4
    #     20..24 : d0..d4 (also reused for g0..g4 in final reduction)
    #     25..26 : lo, hi (block words / s_lo, s_hi)
    #     27     : c (carry / mask)
    #     28..29 : h_lo, h_hi
    # --------------------------------------------------------------------------
    f2 = WasmFuncBuilder([(3, I32), (24, I64)])
    R0, R1, R2, R3, R4 = 6, 7, 8, 9, 10
    S1, S2, S3, S4 = 11, 12, 13, 14
    H0, H1, H2, H3, H4 = 15, 16, 17, 18, 19
    D0, D1, D2, D3, D4 = 20, 21, 22, 23, 24
    LO, HI, CARRY, HLO, HHI = 25, 26, 27, 28, 29
    MASK26 = 0x3FFFFFF

    # 1. Generate one-time Poly1305 key at 0x1060 using counter = 0
    f2.get(0).i32_c(0).get(1).i32_c(0x1060).call(0)
    # Clamp r_lo, r_hi
    f2.i32_c(0x1060).i64_load(off=0).i64_c(0x0FFFFFFC0FFFFFFF).op(0x83).set(LO)  # i64.and
    f2.i32_c(0x1060).i64_load(off=8).i64_c(0x0FFFFFFC0FFFFFFC).op(0x83).set(HI)
    # Unpack r0..r4 (5 x 26-bit limbs)
    f2.get(LO).i64_c(MASK26).op(0x83).set(R0)
    f2.get(LO).i64_c(26).op(0x88).i64_c(MASK26).op(0x83).set(R1)
    f2.get(LO).i64_c(52).op(0x88).get(HI).i64_c(12).op(0x86).op(0x84).i64_c(MASK26).op(0x83).set(R2)
    f2.get(HI).i64_c(14).op(0x88).i64_c(MASK26).op(0x83).set(R3)
    f2.get(HI).i64_c(40).op(0x88).set(R4)
    # Precompute s1..s4 = 5 * r1..r4
    for ri, si in ((R1, S1), (R2, S2), (R3, S3), (R4, S4)):
        f2.get(ri).i64_c(5).op(0x7E).set(si)
    # Prepare length block at 0x10C0: [u64(32), u64(4048)]
    f2.i32_c(0x10C0).i64_c(32).i64_store(off=0)
    f2.i32_c(0x10C0).i64_c(4048).i64_store(off=8)

    # Zero h0..h4
    for hi_reg in (H0, H1, H2, H3, H4):
        f2.i64_c(0).set(hi_reg)

    # Loop over 256 blocks: blocks 0..254 read from [blk_idx * 16], block 255 reads from 0x10C0!
    f2.i32_c(0).set(3)
    f2.op(0x02, 0x40, 0x03, 0x40)
    f2.get(3).i32_c(256).op(0x4E, 0x0D, 0x01)
    # ptr = 0x10C0 if blk_idx == 255 else (blk_idx << 4)
    f2.i32_c(0x10C0).get(3).i32_c(4).op(0x74).get(3).i32_c(255).op(0x46, 0x1B).set(4)
    f2.get(4).i64_load(off=0).set(LO)
    f2.get(4).i64_load(off=8).set(HI)

    # h += block limbs + (1 << 24) in h4
    f2.get(H0).get(LO).i64_c(MASK26).op(0x83).op(0x7C).set(H0)
    f2.get(H1).get(LO).i64_c(26).op(0x88).i64_c(MASK26).op(0x83).op(0x7C).set(H1)
    f2.get(H2).get(LO).i64_c(52).op(0x88).get(HI).i64_c(12).op(0x86).op(0x84).i64_c(MASK26).op(0x83).op(0x7C).set(H2)
    f2.get(H3).get(HI).i64_c(14).op(0x88).i64_c(MASK26).op(0x83).op(0x7C).set(H3)
    f2.get(H4).get(HI).i64_c(40).op(0x88).i64_c(1 << 24).op(0x84).op(0x7C).set(H4)

    # d0..d4 schoolbook mod (2^130 - 5)
    def emit_dot5(dst: int, pairs: list[tuple[int, int]]):
        first = True
        for a_reg, b_reg in pairs:
            f2.get(a_reg).get(b_reg).op(0x7E)  # i64.mul
            if not first:
                f2.op(0x7C)  # i64.add
            first = False
        f2.set(dst)

    emit_dot5(D0, [(H0, R0), (H1, S4), (H2, S3), (H3, S2), (H4, S1)])
    emit_dot5(D1, [(H0, R1), (H1, R0), (H2, S4), (H3, S3), (H4, S2)])
    emit_dot5(D2, [(H0, R2), (H1, R1), (H2, R0), (H3, S4), (H4, S3)])
    emit_dot5(D3, [(H0, R3), (H1, R2), (H2, R1), (H3, R0), (H4, S4)])
    emit_dot5(D4, [(H0, R4), (H1, R3), (H2, R2), (H3, R1), (H4, R0)])

    # Carry chain d0 -> d1 -> d2 -> d3 -> d4 -> h0 -> h1
    f2.get(D0).i64_c(26).op(0x88).set(CARRY)
    f2.get(D0).i64_c(MASK26).op(0x83).set(H0)
    for di, hi_dst in ((D1, H1), (D2, H2), (D3, H3), (D4, H4)):
        f2.get(di).get(CARRY).op(0x7C).tee(di)
        f2.i64_c(26).op(0x88).set(CARRY)
        f2.get(di).i64_c(MASK26).op(0x83).set(hi_dst)
    f2.get(H0).get(CARRY).i64_c(5).op(0x7E, 0x7C).tee(H0)
    f2.i64_c(26).op(0x88).set(CARRY)
    f2.get(H0).i64_c(MASK26).op(0x83).set(H0)
    f2.get(H1).get(CARRY).op(0x7C).set(H1)

    f2.get(3).i32_c(1).op(0x6A).set(3).op(0x0C, 0x00, 0x0B, 0x0B)  # end block loop

    # Final full reduction mod (2^130 - 5)
    for src_h, nxt_h in ((H1, H2), (H2, H3), (H3, H4)):
        f2.get(src_h).i64_c(26).op(0x88).set(CARRY)
        f2.get(src_h).i64_c(MASK26).op(0x83).set(src_h)
        f2.get(nxt_h).get(CARRY).op(0x7C).set(nxt_h)
    f2.get(H4).i64_c(26).op(0x88).set(CARRY)
    f2.get(H4).i64_c(MASK26).op(0x83).set(H4)
    f2.get(H0).get(CARRY).i64_c(5).op(0x7E, 0x7C).tee(H0)
    f2.i64_c(26).op(0x88).set(CARRY)
    f2.get(H0).i64_c(MASK26).op(0x83).set(H0)
    f2.get(H1).get(CARRY).op(0x7C).set(H1)

    # g = h + 5 (stored in D0..D4)
    f2.get(H0).i64_c(5).op(0x7C).tee(D0).i64_c(26).op(0x88).set(CARRY)
    f2.get(D0).i64_c(MASK26).op(0x83).set(D0)
    for hi_r, gi_r in ((H1, D1), (H2, D2), (H3, D3)):
        f2.get(hi_r).get(CARRY).op(0x7C).tee(gi_r).i64_c(26).op(0x88).set(CARRY)
        f2.get(gi_r).i64_c(MASK26).op(0x83).set(gi_r)
    f2.get(H4).get(CARRY).op(0x7C).i64_c(1 << 26).op(0x7D).set(D4)  # i64.sub (1<<26)

    # Constant-time mask = (g4 >>u 63) - 1
    f2.get(D4).i64_c(63).op(0x88).i64_c(1).op(0x7D).set(CARRY)
    for hi_r, gi_r in ((H0, D0), (H1, D1), (H2, D2), (H3, D3), (H4, D4)):
        # h_i = (h_i & (mask ^ -1)) | (g_i & mask)
        f2.get(hi_r).get(CARRY).i64_c(-1).op(0x85, 0x83)
        f2.get(gi_r).get(CARRY).op(0x83)
        f2.op(0x84).set(hi_r)

    # Pack 128-bit h into (HLO, HHI) and add pad s = mem_i64[0x1070..0x1080) mod 2^128
    f2.get(H0).get(H1).i64_c(26).op(0x86, 0x84).get(H2).i64_c(52).op(0x86, 0x84).set(HLO)
    f2.get(H2).i64_c(12).op(0x88).get(H3).i64_c(14).op(0x86, 0x84).get(H4).i64_c(40).op(0x86, 0x84).set(HHI)

    f2.i32_c(0x1060).i64_load(off=16).set(LO)  # s_lo
    f2.i32_c(0x1060).i64_load(off=24).set(HI)  # s_hi
    # tag_lo = HLO + s_lo; carry = (tag_lo <u HLO)
    f2.get(HLO).get(LO).op(0x7C).set(D0)
    f2.get(2).get(D0).i64_store(off=0)
    f2.get(D0).get(HLO).op(0x54).op(0xAD).set(CARRY)  # 0x54 = i64.lt_u -> i32, 0xAD = i64.extend_i32_u
    f2.get(2).get(HHI).get(HI).op(0x7C).get(CARRY).op(0x7C).i64_store(off=8)

    # Zeroize sensitive locals in Poly1305
    for reg in range(6, 30):
        f2.i64_c(0).set(reg)
    body2 = f2.finish()

    # --------------------------------------------------------------------------
    # Func 3 (Exported): `nga_transduce_and_vaporize(k0=0, k1=1, k2=2, k3=3) -> i32`
    # Locals:
    #   4 (i32): off
    #   5 (i32): auth_ok
    #   6 (i32): valid_ok
    #   7 (i64): supply
    #   8 (i64): vat
    #   9 (i64): digest_lo
    #  10 (i64): tmp64
    # --------------------------------------------------------------------------
    f3 = WasmFuncBuilder([(3, I32), (4, I64)])
    # Stage 0: Stage 256-bit ephemeral key into scratch [0x1000 .. 0x1020)
    for ki in range(4):
        f3.i32_c(0x1000).get(ki).i64_store(off=ki * 8)

    # Stage 1 (IND-CCA2 Verify-Before-Decrypt!): Compute RFC 8439 Poly1305 tag over [0..4080) -> [0x10D0]
    f3.i32_c(0x1000).i32_c(0).i32_c(0x10D0).call(2)
    # Constant-time 128-bit tag check: ((tag_calc_lo ^ tag_in_lo) | (tag_calc_hi ^ tag_in_hi)) == 0
    f3.i32_c(0x10D0).i64_load(off=0).i32_c(4080).i64_load(off=0).op(0x85)
    f3.i32_c(0x10D0).i64_load(off=8).i32_c(4080).i64_load(off=8).op(0x85)
    f3.op(0x84, 0x50).set(5)  # i64.or, i64.eqz -> auth_ok (1 or 0)

    # If auth_ok == 1: decrypt, process in-place, seal deterministic response
    f3.get(5).op(0x04, I32)  # if (result i32)
    # 1a. Decrypt [32 .. 4080) in-place with ChaCha20 (key=0x1000, nonce=0)
    f3.i32_c(0x1000).i32_c(0).call(1)

    # 1b. Copy decrypted frame into WIP scratch [0x1100 .. 0x20D0) to exercise realistic arena scratch wipe!
    f3.i32_c(0x1100).i32_c(32).i32_c(4048).op(0xFC, 0x0A, 0x00, 0x00)  # memory.copy dst=0x1100, src=32, n=4048

    # 1c. Constant-time Algebraic Witness & Fiscal Invariant Gate (Zero User/ACL Lookup!)
    f3.i32_c(32).i64_load().i64_c(MAGIC_WIT_V12).op(0x51)  # magic == "NGA_V12!"
    f3.i32_c(40).i64_load().tee(7).i64_c(10).op(0x80)      # supply /u 10
    f3.i32_c(48).i64_load().tee(8).op(0x51)                # == vat
    f3.op(0x71).set(6)                                     # valid_ok = (magic_ok & vat_ok)
    f3.i32_c(56).i64_load().set(9)                         # order commitment word

    # 1d. Immediately zeroize decrypted PII body [32 .. 4080) BEFORE constructing uniform response!
    f3.i32_c(32).i32_c(0).i32_c(4048).mem_fill()

    # 1e. Write deterministic response payload at [32 .. 64)
    f3.i32_c(32).get(6).op(0xAD).i64_store()               # [32]: status (1 or 0)
    f3.i32_c(40).get(7).get(8).op(0x7C).i64_store()        # [40]: supply + vat settled
    f3.i32_c(48).get(9).i64_c(MAGIC_WIT_V12).op(0x85).i64_store()  # [48]: bound receipt proof

    # 1f. Domain-separate response key: k3 ^= RESP_DOMAIN_XOR_K3, seal [32..4080) with resp_nonce=[12..24)
    f3.i32_c(0x1000).get(3).i64_c(RESP_DOMAIN_XOR_K3).op(0x85).i64_store(off=24)
    f3.i32_c(0x1000).i32_c(12).call(1)                     # ChaCha20 encrypt response body in-place!
    f3.i32_c(0x1000).i32_c(12).i32_c(4080).call(2)         # Write RFC 8439 Poly1305 tag to [4080..4096)!

    f3.get(6)
    f3.op(0x05)  # else (AEAD forgery rejected before any decrypt!)
    f3.i32_c(-1)
    f3.op(0x0B)  # end if -> leaves status (1, 0, or -1) on stack, store in local 6
    f3.set(6)

    # Stage 4: ATOMIC VAPORIZATION EPILOGUE (Principle 3)
    # 4a. Zeroize entire scratch, key, ChaCha matrix, Poly1305 state & watermark [0x1000 .. 0x10000) (61,440 B)!
    f3.i32_c(0x1000).i32_c(0).i32_c(0xF000).mem_fill()
    # 4b. Zeroize all 64-bit register parameters & locals (0,1,2,3, 7,8,9,10)
    for r64 in (0, 1, 2, 3, 7, 8, 9, 10):
        f3.i64_c(0).set(r64)
    f3.i32_c(0).set(4).i32_c(0).set(5)

    f3.get(6)
    body3 = f3.finish()

    # --------------------------------------------------------------------------
    # Func 4 (Exported): `nga_wipe_tx_ring() -> ()`
    # Wipes entire 64 KB linear page [0 .. 65536) after encrypted response leaves TX ring
    # --------------------------------------------------------------------------
    f4 = WasmFuncBuilder([])
    f4.i32_c(0).i32_c(0).i32_c(65536).mem_fill()
    body4 = f4.finish()

    sec_code = section(10, vec([body0, body1, body2, body3, body4]))
    wasm_bytes = b"\x00asm\x01\x00\x00\x00" + sec_type + sec_func + sec_mem + sec_export + sec_code

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "wb") as f:
        f.write(wasm_bytes)
    return wasm_bytes


if __name__ == "__main__":
    # 1. Self-test RFC 8439 Section 2.8.2 official AEAD test vector!
    rfc_key = bytes(range(0x80, 0xA0))
    rfc_nonce = bytes([0x07, 0x00, 0x00, 0x00, 0x40, 0x41, 0x42, 0x43, 0x44, 0x45, 0x46, 0x47])
    rfc_aad = bytes([0x50, 0x51, 0x52, 0x53, 0xC0, 0xC1, 0xC2, 0xC3, 0xC4, 0xC5, 0xC6, 0xC7])
    rfc_pt = b"Ladies and Gentlemen of the class of '99: If I could offer you only one tip for the future, sunscreen would be it."
    ct, tag = chacha20_poly1305_seal(rfc_key, rfc_nonce, rfc_aad, rfc_pt)
    assert tag.hex() == "1ae10b594f09e26a7e902ecbd0600691", f"RFC 8439 tag mismatch: {tag.hex()}"
    assert chacha20_poly1305_open(rfc_key, rfc_nonce, rfc_aad, ct, tag) == rfc_pt

    target = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bin", "nga_wip_cell.wasm")
    w = build_nga_wasm(target)
    print(f"[OK] RFC 8439 vector verified & built {len(w)} bytes ChaCha20-Poly1305 #[no_std] Wasm -> {target}")
