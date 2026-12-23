"""
NGA v1.2 Showcase App — Hand-Assembled #[no_std] WebAssembly Engine for GhostPad (유령 메모장).

Assembles a zero-dependency, fixed 1-page (64 KB) linear-arena WebAssembly v1 binary
(`web_demo/ghostpad/ghostpad_wip.wasm`) implementing:
  1. In-Wasm 2,048-round ChaCha20 ARX Sponge Key & Dual-Slot Derivation (derived 256-bit key
     never enters the JavaScript garbage-collected heap!)
  2. Standard RFC 8439 ChaCha20-Poly1305 AEAD Verify-Before-Decrypt (`IND-CCA2`) over 4,096-byte
     uniform white-noise memo cells (zero plaintext magic header outside ciphertext)
  3. Zero-AuthZ Witness Coordinate semantics: unoccupied white-noise coordinates return `0`
     without decrypting or throwing "Wrong Password" judgments, while immediately zeroizing RAM
  4. Atomic memory vaporization (`memory.fill(0)` across scratch, keys, witness, and 64 KB page)
"""
from __future__ import annotations

import base64
import hashlib
import os
import struct

from build_wasm_transducer import (
    CHACHA_CONSTANTS,
    I32,
    I64,
    WasmFuncBuilder,
    chacha20_block,
    chacha20_poly1305_open,
    chacha20_poly1305_seal,
    export_entry,
    section,
    uleb128,
    vec,
)

KDF_INIT_WORDS = (
    0x4E47415F47505F31,  # "NGA_GP_1"
    0x5631325F4152585F,  # "V12_ARX_"
    0x53504F4E47455F4B,  # "SPONGE_K"
    0x44465F5345454421,  # "DF_SEED!"
)
INNER_MAGIC_GPV1 = 0x47505631  # "GPV1" inside encrypted & Poly1305-authenticated payload
KDF_ROUNDS = 2048


def py_derive_key_and_slots(witness: bytes) -> tuple[bytes, int, int]:
    """Bit-exact Python reference of Wasm `func 3: $derive_key_and_slots`."""
    wit = witness[:256]
    wit_len = len(wit)
    buf256 = wit + b"\x00" * (256 - wit_len)

    state = [
        KDF_INIT_WORDS[0] ^ wit_len,
        KDF_INIT_WORDS[1],
        KDF_INIT_WORDS[2],
        KDF_INIT_WORDS[3],
    ]

    for chunk in range(8):
        cw = struct.unpack("<4Q", buf256[chunk * 32 : (chunk + 1) * 32])
        state = [(state[i] ^ cw[i]) & 0xFFFFFFFFFFFFFFFF for i in range(4)]
        nonce12 = struct.pack("<3I", ((wit_len << 8) | chunk) & 0xFFFFFFFF, 0x47504B44, 0x56313230)
        blk = chacha20_block(struct.pack("<4Q", *state), chunk + 1, nonce12)
        lo = struct.unpack("<4Q", blk[:32])
        hi = struct.unpack("<4Q", blk[32:64])
        state = [(lo[i] ^ hi[i]) & 0xFFFFFFFFFFFFFFFF for i in range(4)]

    nonce12 = struct.pack("<3I", ((wit_len << 8) | 7) & 0xFFFFFFFF, 0x47504B44, 0x56313230)
    for it in range(KDF_ROUNDS):
        blk = chacha20_block(struct.pack("<4Q", *state), it + 100, nonce12)
        lo = struct.unpack("<4Q", blk[:32])
        hi = struct.unpack("<4Q", blk[32:64])
        state = [(state[i] ^ lo[i] ^ hi[i]) & 0xFFFFFFFFFFFFFFFF for i in range(4)]

    slot_blk = chacha20_block(struct.pack("<4Q", *state), 0x534C4F54, nonce12)
    slot1 = slot_blk[0]
    raw_s2 = slot_blk[1]
    slot2 = (slot1 ^ 0x5A) if raw_s2 == slot1 else raw_s2

    key_blk = chacha20_block(struct.pack("<4Q", *state), 0x41454144, nonce12)
    return key_blk[:32], slot1, slot2


def build_ghostpad_wasm(out_path: str) -> bytes:
    """
    Assemble `ghostpad_wip.wasm` (Fixed 1-page = 65,536 B linear memory, #[no_std]):
      func 0: $chacha20_block(key_ptr, counter, nonce_ptr, out_ptr)
      func 1: $chacha20_xor_body(key_ptr, nonce_ptr)
      func 2: $poly1305_aead_tag(key_ptr, nonce_ptr, tag_out_ptr)
      func 3: $derive_key_and_slots(wit_len) -> i32 (slot1 | (slot2 << 8), leaves K_aead at 0x1000)
      func 4 (export `gp_derive_slots`): (wit_len: i32) -> i32 (derives slots & wipes 0x1000..0x1200)
      func 5 (export `gp_seal`): (wit_len: i32, msg_len: i32, ts_lo: i32, ts_hi: i32) -> i32
      func 6 (export `gp_open`): (wit_len: i32) -> i32 (0 = empty/unauth, >=1 = 1 + msg_len)
      func 7 (export `gp_vaporize_arena`): () -> () (wipes [0..65536) to 0x00)
    """
    t_cc_blk = bytes([0x60, 4, I32, I32, I32, I32, 0])          # type 0
    t_cc_xor = bytes([0x60, 2, I32, I32, 0])                    # type 1
    t_poly = bytes([0x60, 3, I32, I32, I32, 0])                 # type 2
    t_i32_i32 = bytes([0x60, 1, I32, 1, I32])                   # type 3: (i32)->(i32)
    t_seal = bytes([0x60, 4, I32, I32, I32, I32, 1, I32])       # type 4: (i32,i32,i32,i32)->(i32)
    t_wipe = bytes([0x60, 0, 0])                                # type 5: ()->()

    sec_type = section(1, vec([t_cc_blk, t_cc_xor, t_poly, t_i32_i32, t_seal, t_wipe]))
    sec_func = section(
        3,
        vec([
            uleb128(0),  # func 0: chacha20_block
            uleb128(1),  # func 1: chacha20_xor_body
            uleb128(2),  # func 2: poly1305_aead_tag
            uleb128(3),  # func 3: derive_key_and_slots
            uleb128(3),  # func 4: gp_derive_slots
            uleb128(4),  # func 5: gp_seal
            uleb128(3),  # func 6: gp_open
            uleb128(5),  # func 7: gp_vaporize_arena
        ]),
    )
    sec_mem = section(5, vec([bytes([0x01]) + uleb128(1) + uleb128(1)]))
    sec_export = section(
        7,
        vec([
            export_entry("memory", 0x02, 0),
            export_entry("gp_derive_slots", 0x00, 4),
            export_entry("gp_seal", 0x00, 5),
            export_entry("gp_open", 0x00, 6),
            export_entry("gp_vaporize_arena", 0x00, 7),
        ]),
    )

    # --------------------------------------------------------------------------
    # Func 0: $chacha20_block(key_ptr=0, counter=1, nonce_ptr=2, out_ptr=3)
    # --------------------------------------------------------------------------
    f0 = WasmFuncBuilder([(17, I32)])
    for i, c in enumerate(CHACHA_CONSTANTS):
        f0.i32_c(0x1020).i32_c(c).tee(4 + i).i32_store(off=i * 4)
    for i in range(8):
        f0.i32_c(0x1020).get(0).i32_load(off=i * 4).tee(8 + i).i32_store(off=(4 + i) * 4)
    f0.i32_c(0x1020).get(1).tee(16).i32_store(off=12 * 4)
    for i in range(3):
        f0.i32_c(0x1020).get(2).i32_load(off=i * 4).tee(17 + i).i32_store(off=(13 + i) * 4)

    def emit_qr(fb: WasmFuncBuilder, a: int, b: int, c: int, d: int):
        la, lb, lc, ld = 4 + a, 4 + b, 4 + c, 4 + d
        for rot in (16, 12, 8, 7):
            if rot in (16, 8):
                fb.get(la).get(lb).op(0x6A).tee(la)
                fb.get(ld).op(0x73).i32_c(rot).op(0x77).set(ld)
            else:
                fb.get(lc).get(ld).op(0x6A).tee(lc)
                fb.get(lb).op(0x73).i32_c(rot).op(0x77).set(lb)

    f0.i32_c(0).set(20)
    f0.op(0x02, 0x40, 0x03, 0x40)
    f0.get(20).i32_c(10).op(0x4E, 0x0D, 0x01)
    for qa, qb, qc, qd in (
        (0, 4, 8, 12), (1, 5, 9, 13), (2, 6, 10, 14), (3, 7, 11, 15),
        (0, 5, 10, 15), (1, 6, 11, 12), (2, 7, 8, 13), (3, 4, 9, 14),
    ):
        emit_qr(f0, qa, qb, qc, qd)
    f0.get(20).i32_c(1).op(0x6A).set(20).op(0x0C, 0x00, 0x0B, 0x0B)

    for i in range(16):
        f0.get(3).get(4 + i).i32_c(0x1020).i32_load(off=i * 4).op(0x6A).i32_store(off=i * 4)
        f0.i32_c(0).set(4 + i)
    body0 = f0.finish()

    # --------------------------------------------------------------------------
    # Func 1: $chacha20_xor_body(key_ptr=0, nonce_ptr=1) — [32..4080)
    # --------------------------------------------------------------------------
    f1 = WasmFuncBuilder([(4, I32)])
    f1.i32_c(0).set(2)
    f1.op(0x02, 0x40, 0x03, 0x40)
    f1.get(2).i32_c(64).op(0x4E, 0x0D, 0x01)
    f1.get(0).get(2).i32_c(1).op(0x6A).get(1).i32_c(0x1060).call(0)
    f1.i32_c(32).get(2).i32_c(6).op(0x74).op(0x6A).set(3)
    f1.i32_c(16).i32_c(64).get(2).i32_c(63).op(0x46, 0x1B).set(5)
    f1.i32_c(0).set(4)
    f1.op(0x02, 0x40, 0x03, 0x40)
    f1.get(4).get(5).op(0x4E, 0x0D, 0x01)
    f1.get(3).get(4).op(0x6A)
    f1.get(3).get(4).op(0x6A).i64_load()
    f1.i32_c(0x1060).get(4).op(0x6A).i64_load()
    f1.op(0x85).i64_store()
    f1.get(4).i32_c(8).op(0x6A).set(4).op(0x0C, 0x00, 0x0B, 0x0B)
    f1.get(2).i32_c(1).op(0x6A).set(2).op(0x0C, 0x00, 0x0B, 0x0B)
    body1 = f1.finish()

    # --------------------------------------------------------------------------
    # Func 2: $poly1305_aead_tag(key_ptr=0, nonce_ptr=1, tag_out_ptr=2)
    # --------------------------------------------------------------------------
    f2 = WasmFuncBuilder([(3, I32), (24, I64)])
    R0, R1, R2, R3, R4 = 6, 7, 8, 9, 10
    S1, S2, S3, S4 = 11, 12, 13, 14
    H0, H1, H2, H3, H4 = 15, 16, 17, 18, 19
    D0, D1, D2, D3, D4 = 20, 21, 22, 23, 24
    LO, HI, CARRY, HLO, HHI = 25, 26, 27, 28, 29
    MASK26 = 0x3FFFFFF

    f2.get(0).i32_c(0).get(1).i32_c(0x1060).call(0)
    f2.i32_c(0x1060).i64_load(off=0).i64_c(0x0FFFFFFC0FFFFFFF).op(0x83).set(LO)
    f2.i32_c(0x1060).i64_load(off=8).i64_c(0x0FFFFFFC0FFFFFFC).op(0x83).set(HI)
    f2.get(LO).i64_c(MASK26).op(0x83).set(R0)
    f2.get(LO).i64_c(26).op(0x88).i64_c(MASK26).op(0x83).set(R1)
    f2.get(LO).i64_c(52).op(0x88).get(HI).i64_c(12).op(0x86).op(0x84).i64_c(MASK26).op(0x83).set(R2)
    f2.get(HI).i64_c(14).op(0x88).i64_c(MASK26).op(0x83).set(R3)
    f2.get(HI).i64_c(40).op(0x88).set(R4)
    for ri, si in ((R1, S1), (R2, S2), (R3, S3), (R4, S4)):
        f2.get(ri).i64_c(5).op(0x7E).set(si)
    f2.i32_c(0x10C0).i64_c(32).i64_store(off=0)
    f2.i32_c(0x10C0).i64_c(4048).i64_store(off=8)

    for hi_reg in (H0, H1, H2, H3, H4):
        f2.i64_c(0).set(hi_reg)

    f2.i32_c(0).set(3)
    f2.op(0x02, 0x40, 0x03, 0x40)
    f2.get(3).i32_c(256).op(0x4E, 0x0D, 0x01)
    f2.i32_c(0x10C0).get(3).i32_c(4).op(0x74).get(3).i32_c(255).op(0x46, 0x1B).set(4)
    f2.get(4).i64_load(off=0).set(LO)
    f2.get(4).i64_load(off=8).set(HI)

    f2.get(H0).get(LO).i64_c(MASK26).op(0x83).op(0x7C).set(H0)
    f2.get(H1).get(LO).i64_c(26).op(0x88).i64_c(MASK26).op(0x83).op(0x7C).set(H1)
    f2.get(H2).get(LO).i64_c(52).op(0x88).get(HI).i64_c(12).op(0x86).op(0x84).i64_c(MASK26).op(0x83).op(0x7C).set(H2)
    f2.get(H3).get(HI).i64_c(14).op(0x88).i64_c(MASK26).op(0x83).op(0x7C).set(H3)
    f2.get(H4).get(HI).i64_c(40).op(0x88).i64_c(1 << 24).op(0x84).op(0x7C).set(H4)

    def emit_dot5(dst: int, pairs: list[tuple[int, int]]):
        first = True
        for a_reg, b_reg in pairs:
            f2.get(a_reg).get(b_reg).op(0x7E)
            if not first:
                f2.op(0x7C)
            first = False
        f2.set(dst)

    emit_dot5(D0, [(H0, R0), (H1, S4), (H2, S3), (H3, S2), (H4, S1)])
    emit_dot5(D1, [(H0, R1), (H1, R0), (H2, S4), (H3, S3), (H4, S2)])
    emit_dot5(D2, [(H0, R2), (H1, R1), (H2, R0), (H3, S4), (H4, S3)])
    emit_dot5(D3, [(H0, R3), (H1, R2), (H2, R1), (H3, R0), (H4, S4)])
    emit_dot5(D4, [(H0, R4), (H1, R3), (H2, R2), (H3, R1), (H4, R0)])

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

    f2.get(3).i32_c(1).op(0x6A).set(3).op(0x0C, 0x00, 0x0B, 0x0B)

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

    f2.get(H0).i64_c(5).op(0x7C).tee(D0).i64_c(26).op(0x88).set(CARRY)
    f2.get(D0).i64_c(MASK26).op(0x83).set(D0)
    for hi_r, gi_r in ((H1, D1), (H2, D2), (H3, D3)):
        f2.get(hi_r).get(CARRY).op(0x7C).tee(gi_r).i64_c(26).op(0x88).set(CARRY)
        f2.get(gi_r).i64_c(MASK26).op(0x83).set(gi_r)
    f2.get(H4).get(CARRY).op(0x7C).i64_c(1 << 26).op(0x7D).set(D4)

    f2.get(D4).i64_c(63).op(0x88).i64_c(1).op(0x7D).set(CARRY)
    for hi_r, gi_r in ((H0, D0), (H1, D1), (H2, D2), (H3, D3), (H4, D4)):
        f2.get(hi_r).get(CARRY).i64_c(-1).op(0x85, 0x83)
        f2.get(gi_r).get(CARRY).op(0x83)
        f2.op(0x84).set(hi_r)

    f2.get(H0).get(H1).i64_c(26).op(0x86, 0x84).get(H2).i64_c(52).op(0x86, 0x84).set(HLO)
    f2.get(H2).i64_c(12).op(0x88).get(H3).i64_c(14).op(0x86, 0x84).get(H4).i64_c(40).op(0x86, 0x84).set(HHI)

    f2.i32_c(0x1060).i64_load(off=16).set(LO)
    f2.i32_c(0x1060).i64_load(off=24).set(HI)
    f2.get(HLO).get(LO).op(0x7C).set(D0)
    f2.get(2).get(D0).i64_store(off=0)
    f2.get(D0).get(HLO).op(0x54).op(0xAD).set(CARRY)
    f2.get(2).get(HHI).get(HI).op(0x7C).get(CARRY).op(0x7C).i64_store(off=8)

    for reg in range(6, 30):
        f2.i64_c(0).set(reg)
    body2 = f2.finish()

    # --------------------------------------------------------------------------
    # Func 3: $derive_key_and_slots(wit_len=0) -> i32 (slot1 | (slot2 << 8))
    # Locals: 1=idx(i32), 2=slot1(i32), 3=slot2(i32), 4=addr(i32)
    # --------------------------------------------------------------------------
    f3 = WasmFuncBuilder([(4, I32)])
    # Clamp wit_len into [0, 256]
    f3.i32_c(0).get(0).get(0).i32_c(0).op(0x48, 0x1B).set(0)     # if wit_len <s 0: 0
    f3.i32_c(256).get(0).get(0).i32_c(256).op(0x4A, 0x1B).set(0) # if wit_len >s 256: 256
    # Zeroize trailing witness buffer [0x1100 + wit_len .. 0x1200)
    f3.i32_c(0x1100).get(0).op(0x6A).i32_c(0).i32_c(256).get(0).op(0x6B).mem_fill()

    # Initialize 32B state at 0x1000
    f3.i32_c(0x1000).i64_c(KDF_INIT_WORDS[0]).get(0).op(0xAD, 0x85).i64_store(off=0)
    f3.i32_c(0x1000).i64_c(KDF_INIT_WORDS[1]).i64_store(off=8)
    f3.i32_c(0x1000).i64_c(KDF_INIT_WORDS[2]).i64_store(off=16)
    f3.i32_c(0x1000).i64_c(KDF_INIT_WORDS[3]).i64_store(off=24)

    # Nonce words at 0x10E0..0x10EC
    f3.i32_c(0x10E0).i32_c(0x47504B44).i32_store(off=4)
    f3.i32_c(0x10E0).i32_c(0x56313230).i32_store(off=8)

    # Absorb 8 x 32B chunks of [0x1100 .. 0x1200)
    f3.i32_c(0).set(1)
    f3.op(0x02, 0x40, 0x03, 0x40)
    f3.get(1).i32_c(8).op(0x4E, 0x0D, 0x01)
    f3.i32_c(0x1100).get(1).i32_c(5).op(0x74).op(0x6A).set(4)  # addr = 0x1100 + (chunk << 5)
    for w in range(4):
        off = w * 8
        f3.i32_c(0x1000).i32_c(0x1000).i64_load(off=off).get(4).i64_load(off=off).op(0x85).i64_store(off=off)
    f3.i32_c(0x10E0).get(0).i32_c(8).op(0x74).get(1).op(0x72).i32_store(off=0)  # (wit_len << 8) | chunk
    f3.i32_c(0x1000).get(1).i32_c(1).op(0x6A).i32_c(0x10E0).i32_c(0x1060).call(0)
    for w in range(4):
        off = w * 8
        f3.i32_c(0x1000).i32_c(0x1060).i64_load(off=off).i32_c(0x1080).i64_load(off=off).op(0x85).i64_store(off=off)
    f3.get(1).i32_c(1).op(0x6A).set(1).op(0x0C, 0x00, 0x0B, 0x0B)

    # Immediately wipe witness input buffer [0x1100 .. 0x1200)
    f3.i32_c(0x1100).i32_c(0).i32_c(256).mem_fill()

    # 2,048 ARX hardening rounds
    f3.i32_c(0).set(1)
    f3.op(0x02, 0x40, 0x03, 0x40)
    f3.get(1).i32_c(KDF_ROUNDS).op(0x4E, 0x0D, 0x01)
    f3.i32_c(0x1000).get(1).i32_c(100).op(0x6A).i32_c(0x10E0).i32_c(0x1060).call(0)
    for w in range(4):
        off = w * 8
        f3.i32_c(0x1000)
        f3.i32_c(0x1000).i64_load(off=off)
        f3.i32_c(0x1060).i64_load(off=off).op(0x85)
        f3.i32_c(0x1080).i64_load(off=off).op(0x85)
        f3.i64_store(off=off)
    f3.get(1).i32_c(1).op(0x6A).set(1).op(0x0C, 0x00, 0x0B, 0x0B)

    # Squeeze slot1 & slot2
    f3.i32_c(0x1000).i32_c(0x534C4F54).i32_c(0x10E0).i32_c(0x1060).call(0)
    f3.i32_c(0x1060).op(0x2D, 0x00, 0x00).set(2)  # i32.load8_u off=0 -> slot1
    f3.i32_c(0x1060).op(0x2D, 0x00, 0x01).set(3)  # i32.load8_u off=1 -> raw_s2
    f3.get(2).i32_c(0x5A).op(0x73).get(3).get(3).get(2).op(0x46, 0x1B).set(3)  # distinct slot2

    # Squeeze K_aead into [0x1000..0x1020)
    f3.i32_c(0x1000).i32_c(0x41454144).i32_c(0x10E0).i32_c(0x1060).call(0)
    for w in range(4):
        off = w * 8
        f3.i32_c(0x1000).i32_c(0x1060).i64_load(off=off).i64_store(off=off)

    # Wipe sponge scratch [0x1020 .. 0x1100)
    f3.i32_c(0x1020).i32_c(0).i32_c(0xE0).mem_fill()
    f3.get(2).get(3).i32_c(8).op(0x74).op(0x72)  # slot1 | (slot2 << 8)
    body3 = f3.finish()

    # --------------------------------------------------------------------------
    # Func 4 (Export `gp_derive_slots`): (wit_len=0) -> i32
    # --------------------------------------------------------------------------
    f4 = WasmFuncBuilder([(1, I32)])
    f4.get(0).call(3).set(1)
    f4.i32_c(0x1000).i32_c(0).i32_c(0x200).mem_fill()
    f4.get(1)
    body4 = f4.finish()

    # --------------------------------------------------------------------------
    # Func 5 (Export `gp_seal`): (wit_len=0, msg_len=1, ts_lo=2, ts_hi=3) -> i32
    # --------------------------------------------------------------------------
    f5 = WasmFuncBuilder([(1, I32)])
    f5.i32_c(0).get(1).get(1).i32_c(0).op(0x48, 0x1B).set(1)
    f5.i32_c(4032).get(1).get(1).i32_c(4032).op(0x4A, 0x1B).set(1)
    f5.get(0).call(3).set(4)

    # Write authenticated inner header at [32..48)
    f5.i32_c(32).get(1).i32_store(off=0)
    f5.i32_c(32).i32_c(INNER_MAGIC_GPV1).i32_store(off=4)
    f5.i32_c(32).get(2).i32_store(off=8)
    f5.i32_c(32).get(3).i32_store(off=12)

    # Copy plaintext [0x2000 .. 0x2000+msg_len) -> [48 .. 48+msg_len) & wipe [0x2000..0x3000)
    f5.i32_c(48).i32_c(0x2000).get(1).op(0xFC, 0x0A, 0x00, 0x00)
    f5.i32_c(0x2000).i32_c(0).i32_c(0x1000).mem_fill()

    # Encrypt [32..4080) with ChaCha20 & seal [4080..4096) with Poly1305
    f5.i32_c(0x1000).i32_c(0).call(1)
    f5.i32_c(0x1000).i32_c(0).i32_c(4080).call(2)

    # Atomic vaporization of [0x1000 .. 0x10000)
    f5.i32_c(0x1000).i32_c(0).i32_c(0xF000).mem_fill()
    f5.i32_c(0).set(0).i32_c(0).set(1).i32_c(0).set(2).i32_c(0).set(3)
    f5.get(4)
    body5 = f5.finish()

    # --------------------------------------------------------------------------
    # Func 6 (Export `gp_open`): (wit_len=0) -> i32
    # Returns 0 if unoccupied/unauthenticated (without decrypting!), or (1 + msg_len)
    # --------------------------------------------------------------------------
    f6 = WasmFuncBuilder([(3, I32)])  # 1=auth_ok, 2=msg_len, 3=ret
    f6.get(0).call(3).op(0x1A)        # derive K_aead at 0x1000, drop packed_slots

    # IND-CCA2 Verify-Before-Decrypt: compute Poly1305 tag -> [0x10D0..0x10E0)
    f6.i32_c(0x1000).i32_c(0).i32_c(0x10D0).call(2)
    f6.i32_c(0x10D0).i64_load(off=0).i32_c(4080).i64_load(off=0).op(0x85)
    f6.i32_c(0x10D0).i64_load(off=8).i32_c(4080).i64_load(off=8).op(0x85)
    f6.op(0x84, 0x50).set(1)  # auth_ok (1 or 0)

    f6.get(1).op(0x04, I32)   # if auth_ok == 1 -> (result i32)
    f6.i32_c(0x1000).i32_c(0).call(1)  # decrypt [32..4080)
    # Verify inner magic == INNER_MAGIC_GPV1 and msg_len <=u 4032
    f6.i32_c(32).i32_load(off=4).i32_c(INNER_MAGIC_GPV1).op(0x46)
    f6.i32_c(32).i32_load(off=0).tee(2).i32_c(4032).op(0x4C)  # i32.le_u
    f6.op(0x71)               # i32.and
    f6.op(0x04, I32)          # if header valid
    f6.i32_c(0x1FF0).i32_c(32).i32_load(off=8).i32_store(off=0)
    f6.i32_c(0x1FF0).i32_c(32).i32_load(off=12).i32_store(off=4)
    f6.i32_c(0x2000).i32_c(48).get(2).op(0xFC, 0x0A, 0x00, 0x00)
    f6.i32_c(0).i32_c(0).i32_c(0x1FF0).mem_fill()  # wipe cell, decrypted frame, keys, scratch!
    f6.get(2).i32_c(1).op(0x6A)
    f6.op(0x05)               # else (malformed header)
    f6.i32_c(0).i32_c(0).i32_c(65536).mem_fill()
    f6.i32_c(0)
    f6.op(0x0B)
    f6.op(0x05)               # else (unoccupied noise coordinate / Poly1305 mismatch)
    f6.i32_c(0).i32_c(0).i32_c(65536).mem_fill()
    f6.i32_c(0)
    f6.op(0x0B)
    f6.set(3)
    f6.i32_c(0).set(0).i32_c(0).set(1).i32_c(0).set(2)
    f6.get(3)
    body6 = f6.finish()

    # --------------------------------------------------------------------------
    # Func 7 (Export `gp_vaporize_arena`): () -> ()
    # --------------------------------------------------------------------------
    f7 = WasmFuncBuilder([])
    f7.i32_c(0).i32_c(0).i32_c(65536).mem_fill()
    body7 = f7.finish()

    sec_code = section(10, vec([body0, body1, body2, body3, body4, body5, body6, body7]))
    wasm_bytes = b"\x00asm\x01\x00\x00\x00" + sec_type + sec_func + sec_mem + sec_export + sec_code

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "wb") as f:
        f.write(wasm_bytes)
    return wasm_bytes


if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    out_wasm = os.path.join(base_dir, "web_demo", "ghostpad", "ghostpad_wip.wasm")
    w = build_ghostpad_wasm(out_wasm)
    sha = hashlib.sha256(w).hexdigest()
    b64 = base64.b64encode(w).decode("ascii")

    # Verify sample witness slots are 100% distinct in both Korean & English
    samples_ko = ["장보기 메모", "깜짝 파티 계획", "나만의 비밀일기"]
    samples_en = ["Grocery List", "Surprise Party Plan", "Private Journal"]
    for group_name, phrases in (("KO", samples_ko), ("EN", samples_en)):
        slots = []
        for p in phrases:
            k32, s1, s2 = py_derive_key_and_slots(p.encode("utf-8"))
            assert len(k32) == 32 and s1 != s2
            slots.append((p, s1, s2))
        primary_set = {s[1] for s in slots}
        assert len(primary_set) == len(phrases), f"Collision in {group_name} sample presets: {slots}"
        print(f"[OK] {group_name} preset slots distinct: {[(p, s1, s2) for p, s1, s2 in slots]}")

    # Verify Python seal/open compatibility
    test_k, ts1, ts2 = py_derive_key_and_slots("장보기 메모".encode("utf-8"))
    aad32 = os.urandom(32)
    msg = "우유, 계란, 두부".encode("utf-8")
    pt = struct.pack("<IIII", len(msg), INNER_MAGIC_GPV1, 123456, 0) + msg + os.urandom(4032 - len(msg))
    ct, tag = chacha20_poly1305_seal(test_k, aad32[:12], aad32, pt)
    dec_pt = chacha20_poly1305_open(test_k, aad32[:12], aad32, ct, tag)
    assert dec_pt == pt

    print(f"[OK] Built GhostPad Wasm: {len(w)} bytes | SHA-256: {sha[:16]}... -> {out_wasm}")
    print(f"B64_LEN={len(b64)}")
