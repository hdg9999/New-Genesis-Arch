"""
NGA v1.2 Track F-2: Live External OS Process User-RAM Canary Regression & Cryptanalysis Verifier.

Calibrated per Hardening Stage 2-B / Peer-Review Items 3 & 5 (`Paradox 28, 40, 44`):
  1. Uses standard **RFC 8439 ChaCha20-Poly1305 AEAD** across client, JS baseline workers, and
     `nga_wip_cell.wasm` (`SplitMix64` completely purged).
  2. Executes an explicit **Paradox 28 Known-Plaintext Cryptanalysis Regression Check** confirming
     that intercepting 100 encrypted frames knowing the first 8-byte plaintext header (`"NGA_V12!"`)
     yields `0 / 100` keystream recovery and `100 / 100` Poly1305 forgery rejections.
  3. Uses Win32 `OpenProcess` + `VirtualQueryEx` + `ReadProcessMemory` to scan all readable committed
     **user-space virtual memory regions** (`MEM_COMMIT`) of the live server OS process for specified
     ASCII & UTF-16LE PII/witness canary patterns (explicitly bounding observation scope to user-space
     process memory, excluding CPU registers, OS kernel buffers, hypervisor VMSA, and swap).
"""
import ctypes
from ctypes import wintypes
import hashlib
import json
import os
import socket
import struct
import subprocess
import time

from build_wasm_transducer import (
    MAGIC_WIT_V12,
    build_nga_wasm,
    chacha20_poly1305_open,
    chacha20_poly1305_seal,
    derive_response_key,
)

# ==============================================================================
# Win32 Process Memory Forensics Definitions
# ==============================================================================
PROCESS_QUERY_INFORMATION = 0x0400
PROCESS_VM_READ = 0x0010
MEM_COMMIT = 0x1000
PAGE_NOACCESS = 0x01
PAGE_GUARD = 0x100
READABLE_PROTECT_MASK = 0x02 | 0x04 | 0x08 | 0x20 | 0x40 | 0x80


class MEMORY_BASIC_INFORMATION(ctypes.Structure):
    _fields_ = [
        ("BaseAddress", ctypes.c_void_p),
        ("AllocationBase", ctypes.c_void_p),
        ("AllocationProtect", wintypes.DWORD),
        ("PartitionId", wintypes.WORD),
        ("RegionSize", ctypes.c_size_t),
        ("State", wintypes.DWORD),
        ("Protect", wintypes.DWORD),
        ("Type", wintypes.DWORD),
    ]


kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
kernel32.OpenProcess.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.DWORD]
kernel32.OpenProcess.restype = wintypes.HANDLE
kernel32.VirtualQueryEx.argtypes = [
    wintypes.HANDLE,
    ctypes.c_void_p,
    ctypes.POINTER(MEMORY_BASIC_INFORMATION),
    ctypes.c_size_t,
]
kernel32.VirtualQueryEx.restype = ctypes.c_size_t
kernel32.ReadProcessMemory.argtypes = [
    wintypes.HANDLE,
    ctypes.c_void_p,
    ctypes.c_void_p,
    ctypes.c_size_t,
    ctypes.POINTER(ctypes.c_size_t),
]
kernel32.ReadProcessMemory.restype = wintypes.BOOL
kernel32.CloseHandle.argtypes = [wintypes.HANDLE]
kernel32.CloseHandle.restype = wintypes.BOOL


def build_encrypted_uwe_request(tx_idx: int, session_key32: bytes) -> tuple[bytes, dict]:
    """Builds a 4,096-byte RFC 8439 ChaCha20-Poly1305 NGA-UWE v1.2 cell + canary metadata."""
    req_nonce = os.urandom(12)
    # Subliminal-free deterministic response nonce derived from transcript (RFC 9180 / Paradox 27)
    resp_nonce = hashlib.blake2b(req_nonce + struct.pack("<I", tx_idx), digest_size=12).digest()
    pub_meta = struct.pack("<HHHH", 12, 1, tx_idx & 0xFFFF, 0xA55A)
    aad = req_nonce + resp_nonce + pub_meta  # Exact 32-byte authenticated header

    ssn_canary = f"KRSSN_CANARY_{tx_idx:03d}_950321-1938472"
    addr_canary = f"ADDR_CANARY_{tx_idx:03d}_SEOUL_GANGNAM_TEHERANRO_521_18F"
    wkey_canary = f"WKEY_CANARY_{tx_idx:03d}_" + os.urandom(12).hex().upper()
    frag_12b = ssn_canary[13:25].encode("utf-8")

    supply = 150000 + tx_idx * 1000
    vat = supply // 10
    ord_commit = struct.unpack("<Q", hashlib.blake2b(ssn_canary.encode(), digest_size=8).digest())[0]

    order_json = json.dumps(
        {
            "ssn": ssn_canary,
            "addr": addr_canary,
            "witness_key": wkey_canary,
            "sku": f"NGA-SKU-{tx_idx:04d}",
        }
    ).encode("utf-8")

    plain = bytearray(4048)
    struct.pack_into("<QQQQH", plain, 0, MAGIC_WIT_V12, supply, vat, ord_commit, len(order_json))
    plain[34 : 34 + len(order_json)] = order_json
    plain[34 + len(order_json) :] = os.urandom(4048 - 34 - len(order_json))

    ct, tag = chacha20_poly1305_seal(session_key32, req_nonce, aad, bytes(plain))
    frame = aad + ct + tag
    assert len(frame) == 4096

    meta = {
        "aad": aad,
        "resp_nonce": resp_nonce,
        "expected_total": supply + vat,
        "expected_proof": ord_commit ^ MAGIC_WIT_V12,
        "ssn_bytes": ssn_canary.encode("utf-8"),
        "addr_bytes": addr_canary.encode("utf-8"),
        "wkey_bytes": wkey_canary.encode("utf-8"),
        "frag_12b": frag_12b,
    }
    return frame, meta


def verify_encrypted_uwe_response(resp: bytes, meta: dict, session_key32: bytes) -> bool:
    if len(resp) != 4096:
        return False
    resp_key = derive_response_key(session_key32)
    pt = chacha20_poly1305_open(resp_key, meta["resp_nonce"], resp[:32], resp[32:4080], resp[4080:4096])
    if pt is None:
        return False
    w0, w1, w2 = struct.unpack_from("<QQQ", pt, 0)
    return (w0 == 1) and (w1 == meta["expected_total"]) and (w2 == meta["expected_proof"])


def verify_paradox28_exploit_immunity(n_frames: int = 100) -> dict:
    """
    Runs the exact Stage 1 Paradox-28 Known-Plaintext inversion attack (`first 8B == MAGIC_WIT_V12`)
    against v1.2 ChaCha20-Poly1305 wire frames without server secret key knowledge:
      1. Attempts SplitMix64 bijective state inversion from known header XOR -> must recover 0/100 PII.
      2. Attempts 1-bit ciphertext tampering without Poly1305 key -> must reject 100/100 frames.
    """
    GAMMA = 0x9E3779B97F4A7C15
    M1_INV = pow(0xBF58476D1CE4E5B9, -1, 1 << 64)
    M2_INV = pow(0x94D049BB133111EB, -1, 1 << 64)
    MASK64 = 0xFFFFFFFFFFFFFFFF

    def invert_splitmix64_output(out_word: int) -> int:
        z = out_word ^ (out_word >> 31) ^ (out_word >> 62)
        z = (z * M2_INV) & MASK64
        z = z ^ (z >> 27) ^ (z >> 54)
        z = (z * M1_INV) & MASK64
        z = z ^ (z >> 30) ^ (z >> 60)
        return z

    secret_key = os.urandom(32)
    recovered_pii = 0
    tamper_rejected = 0

    for i in range(n_frames):
        frame, meta = build_encrypted_uwe_request(i, secret_key)
        # Attacker intercepts frame, knows plaintext[0..8] == MAGIC_WIT_V12, recovers first keystream word:
        ks0 = struct.unpack_from("<Q", frame, 32)[0] ^ MAGIC_WIT_V12
        guessed_state = invert_splitmix64_output(ks0)
        # Predict remaining 505 words assuming SplitMix64
        cand_plain = bytearray(4048)
        s = guessed_state
        struct.pack_into("<Q", cand_plain, 0, MAGIC_WIT_V12)
        for w_idx in range(1, 506):
            s = (s + GAMMA) & MASK64
            z = s
            z = ((z ^ (z >> 30)) * 0xBF58476D1CE4E5B9) & MASK64
            z = ((z ^ (z >> 27)) * 0x94D049BB133111EB) & MASK64
            ks_w = (z ^ (z >> 31)) & MASK64
            ct_w = struct.unpack_from("<Q", frame, 32 + w_idx * 8)[0]
            struct.pack_into("<Q", cand_plain, w_idx * 8, ct_w ^ ks_w)
        if meta["ssn_bytes"] in cand_plain or meta["addr_bytes"] in cand_plain:
            recovered_pii += 1

        # Active 1-bit tamper check against Poly1305 authenticator
        forged_ct = bytearray(frame[32:4080])
        forged_ct[i % len(forged_ct)] ^= 0x01
        if chacha20_poly1305_open(secret_key, frame[:12], frame[:32], bytes(forged_ct), frame[4080:4096]) is None:
            tamper_rejected += 1

    return {
        "frames_attacked": n_frames,
        "known_plaintext_pii_recovered_without_key": recovered_pii,
        "poly1305_active_tamper_rejected": tamper_rejected,
    }


def scan_live_process_memory(pid: int, metas: list[dict]) -> dict:
    """
    Scans readable committed user-space virtual memory pages (`MEM_COMMIT`) of external process `pid`
    via Win32 `OpenProcess` + `VirtualQueryEx` + `ReadProcessMemory` for specified ASCII/UTF-16LE canaries.
    """
    h_proc = kernel32.OpenProcess(PROCESS_QUERY_INFORMATION | PROCESS_VM_READ, False, pid)
    if not h_proc:
        raise OSError(f"OpenProcess failed for PID {pid}: err={ctypes.get_last_error()}")

    mbi = MEMORY_BASIC_INFORMATION()
    mbi_size = ctypes.sizeof(mbi)
    addr = 0
    max_user_addr = 0x7FFFFFFFFFFF

    committed_regions = 0
    total_scanned_bytes = 0

    ssn_set = {m["ssn_bytes"] for m in metas}
    addr_set = {m["addr_bytes"] for m in metas}
    wkey_set = {m["wkey_bytes"] for m in metas}
    frag_set = {m["frag_12b"] for m in metas}

    found_ssn = set()
    found_addr = set()
    found_wkey = set()
    found_frag = set()
    total_raw_occurrences = 0

    try:
        while addr < max_user_addr:
            res = kernel32.VirtualQueryEx(h_proc, ctypes.c_void_p(addr), ctypes.byref(mbi), mbi_size)
            if not res:
                break
            base = mbi.BaseAddress or 0
            size = mbi.RegionSize
            if (
                mbi.State == MEM_COMMIT
                and (mbi.Protect & READABLE_PROTECT_MASK)
                and not (mbi.Protect & (PAGE_GUARD | PAGE_NOACCESS))
                and size > 0
            ):
                committed_regions += 1
                chunk_limit = 4 * 1024 * 1024
                off = 0
                prev_tail = b""
                while off < size:
                    to_read = min(chunk_limit, size - off)
                    buf = (ctypes.c_char * to_read)()
                    bytes_read = ctypes.c_size_t(0)
                    ok = kernel32.ReadProcessMemory(
                        h_proc,
                        ctypes.c_void_p(base + off),
                        buf,
                        to_read,
                        ctypes.byref(bytes_read),
                    )
                    if ok and bytes_read.value > 0:
                        raw = prev_tail + buf.raw[: bytes_read.value]
                        total_scanned_bytes += bytes_read.value

                        if b"KRSSN_CANARY_" in raw:
                            for pat in ssn_set:
                                c = raw.count(pat)
                                if c:
                                    found_ssn.add(pat)
                                    total_raw_occurrences += c
                        if b"K\x00R\x00S\x00S\x00N\x00" in raw:
                            for pat in ssn_set:
                                pat16 = pat.decode("ascii").encode("utf-16le")
                                c = raw.count(pat16)
                                if c:
                                    found_ssn.add(pat)
                                    total_raw_occurrences += c
                        if b"ADDR_CANARY_" in raw:
                            for pat in addr_set:
                                c = raw.count(pat)
                                if c:
                                    found_addr.add(pat)
                                    total_raw_occurrences += c
                        if b"WKEY_CANARY_" in raw:
                            for pat in wkey_set:
                                c = raw.count(pat)
                                if c:
                                    found_wkey.add(pat)
                                    total_raw_occurrences += c
                        if b"_950321-" in raw:
                            for pat in frag_set:
                                if pat in raw:
                                    found_frag.add(pat)

                        prev_tail = buf.raw[max(0, bytes_read.value - 96) : bytes_read.value]
                    off += to_read
            addr = base + size
            if size == 0:
                break
    finally:
        kernel32.CloseHandle(h_proc)

    return {
        "measurement_scope": "win32_committed_user_virtual_memory_ascii_utf16_canary_scan",
        "excluded_scopes": ["cpu_registers", "kernel_space", "hypervisor_vmsa", "pagefile_swap"],
        "pid": pid,
        "committed_regions_scanned": committed_regions,
        "scanned_ram_mb": round(total_scanned_bytes / (1024 * 1024), 2),
        "scanned_ram_bytes": total_scanned_bytes,
        "leaked_unique_ssns": len(found_ssn),
        "leaked_unique_addrs": len(found_addr),
        "leaked_unique_witness_keys": len(found_wkey),
        "leaked_12b_spill_fragments": len(found_frag),
        "total_sensitive_occurrences_in_ram": total_raw_occurrences,
    }


def run_worker_forensic_trial(mode: str, wasm_path: str, n_requests: int = 200) -> dict:
    here = os.path.dirname(os.path.abspath(__file__))
    worker_js = os.path.join(here, "live_workers.js")

    proc = subprocess.Popen(
        ["node", "--expose-gc", worker_js, mode, "0", wasm_path],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    try:
        line = proc.stdout.readline().strip()
        if not line.startswith("LISTENING:"):
            err = proc.stderr.read()
            raise RuntimeError(f"Worker failed to start: {line} / {err}")
        _, port_str, pid_str = line.split(":")
        port, worker_pid = int(port_str), int(pid_str)

        session_key = os.urandom(32)
        requests_and_metas = [build_encrypted_uwe_request(i, session_key) for i in range(n_requests)]

        with socket.create_connection(("127.0.0.1", port), timeout=15.0) as sock:
            # 1. Per-session ephemeral key handshake (no hardcoded SEED_LO in worker!)
            sock.sendall(b"KEY_INIT" + session_key)
            k_ack = sock.recv(12)
            assert k_ack == b"KEY_READY___"

            t0 = time.perf_counter()
            raw_responses = []
            for frame, _ in requests_and_metas:
                sock.sendall(frame)
                resp = bytearray()
                while len(resp) < 4096:
                    chunk = sock.recv(4096 - len(resp))
                    if not chunk:
                        raise RuntimeError("Unexpected EOF from worker")
                    resp.extend(chunk)
                raw_responses.append(bytes(resp))

            tx_elapsed_ms = (time.perf_counter() - t0) * 1000.0
            verified_ok = sum(
                1
                for resp_b, (_, meta) in zip(raw_responses, requests_and_metas)
                if verify_encrypted_uwe_response(resp_b, meta, session_key)
            )

            sock.sendall(b"HOLD_MEM")
            ack = sock.recv(12)
            assert ack == b"READY_4_DUMP"

            forensic_scan = scan_live_process_memory(worker_pid, [m for _, m in requests_and_metas])
            sock.sendall(b"SHUTDOWN")
        proc.wait(timeout=5.0)

        return {
            "mode": mode,
            "aead_cipher": "RFC8439_ChaCha20_Poly1305",
            "transactions_sent": n_requests,
            "valid_algebraic_responses": verified_ok,
            "total_tx_time_ms": round(tx_elapsed_ms, 2),
            "avg_latency_us": round((tx_elapsed_ms * 1000.0) / n_requests, 1),
            **forensic_scan,
        }
    finally:
        if proc.poll() is None:
            proc.kill()


def run_ram_forensics_comparison(n_requests: int = 200) -> dict:
    here = os.path.dirname(os.path.abspath(__file__))
    wasm_path = os.path.join(here, "bin", "nga_wip_cell.wasm")
    wasm_bytes = build_nga_wasm(wasm_path)
    wasm_sha256 = hashlib.sha256(wasm_bytes).hexdigest()

    p28_audit = verify_paradox28_exploit_immunity(100)
    baseline_std = run_worker_forensic_trial("baseline_standard_web", wasm_path, n_requests=n_requests)
    baseline_gc = run_worker_forensic_trial("baseline_forced_gc", wasm_path, n_requests=n_requests)
    nga_wasm = run_worker_forensic_trial("nga_linear_wasm", wasm_path, n_requests=n_requests)

    return {
        "wasm_binary_bytes": len(wasm_bytes),
        "wasm_binary_sha256": wasm_sha256,
        "paradox28_chacha20_poly1305_cryptanalysis_audit": p28_audit,
        "baseline_standard_web": baseline_std,
        "baseline_forced_gc": baseline_gc,
        "nga_linear_wasm_arena": nga_wasm,
    }


if __name__ == "__main__":
    res = run_ram_forensics_comparison(200)
    print(json.dumps(res, indent=2))
