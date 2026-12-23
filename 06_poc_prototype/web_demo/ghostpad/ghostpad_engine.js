/**
 * New Genesis Architecture (NGA) v1.2 — GhostPad (백색소음 유령 메모장) Core Engine
 *
 * - Runs the actual 3,391-byte #[no_std] WebAssembly v1 module (`ghostpad_wip.wasm`)
 *   implementing 2,048-round ChaCha20 ARX Sponge KDF + RFC 8439 ChaCha20-Poly1305 AEAD
 *   Verify-Before-Decrypt + 64 KB linear arena `0x00` vaporization.
 * - Maintains a fixed 1,048,576-byte (1.00 MB = 256 slots x 4,096 B = 16,384 x 64 B micro-cells)
 *   scattered white-noise slab (`Entropic Sea`) with zero directory, zero memo count, zero cookies,
 *   and zero "Wrong Password" authorization table.
 */
(function () {
  "use strict";

  const WASM_SHA256_PREFIX = "42bc95313bb3";
  const WASM_FALLBACK_B64 =
    "AGFzbQEAAAABIwZgBH9/f38AYAJ/fwBgA39/fwBgAX8Bf2AEf39/fwF/YAAAAwkIAAECAwMEAwUFBAEBAQEHRAUGbWVtb3J5AgAPZ3BfZGVyaXZlX3Nsb3RzAAQHZ3Bfc2VhbAAFB2dwX29wZW4ABhFncF92YXBvcml6ZV9hcmVuYQAHCrgZCO8HARF/QaAgQeXwwYsGIgQ2AgBBoCBB7siBmQMiBTYCBEGgIEGy2ojLByIGNgIIQaAgQfTKgdkGIgc2AgxBoCAgACgCACIINgIQQaAgIAAoAgQiCTYCFEGgICAAKAIIIgo2AhhBoCAgACgCDCILNgIcQaAgIAAoAhAiDDYCIEGgICAAKAIUIg02AiRBoCAgACgCGCIONgIoQaAgIAAoAhwiDzYCLEGgICABIhA2AjBBoCAgAigCACIRNgI0QaAgIAIoAgQiEjYCOEGgICACKAIIIhM2AjxBACEUAkADQCAUQQpODQEgBCAIaiIEIBBzQRB3IRAgDCAQaiIMIAhzQQx3IQggBCAIaiIEIBBzQQh3IRAgDCAQaiIMIAhzQQd3IQggBSAJaiIFIBFzQRB3IREgDSARaiINIAlzQQx3IQkgBSAJaiIFIBFzQQh3IREgDSARaiINIAlzQQd3IQkgBiAKaiIGIBJzQRB3IRIgDiASaiIOIApzQQx3IQogBiAKaiIGIBJzQQh3IRIgDiASaiIOIApzQQd3IQogByALaiIHIBNzQRB3IRMgDyATaiIPIAtzQQx3IQsgByALaiIHIBNzQQh3IRMgDyATaiIPIAtzQQd3IQsgBCAJaiIEIBNzQRB3IRMgDiATaiIOIAlzQQx3IQkgBCAJaiIEIBNzQQh3IRMgDiATaiIOIAlzQQd3IQkgBSAKaiIFIBBzQRB3IRAgDyAQaiIPIApzQQx3IQogBSAKaiIFIBBzQQh3IRAgDyAQaiIPIApzQQd3IQogBiALaiIGIBFzQRB3IREgDCARaiIMIAtzQQx3IQsgBiALaiIGIBFzQQh3IREgDCARaiIMIAtzQQd3IQsgByAIaiIHIBJzQRB3IRIgDSASaiINIAhzQQx3IQggByAIaiIHIBJzQQh3IRIgDSASaiINIAhzQQd3IQggFEEBaiEUDAALCyADIARBoCAoAgBqNgIAQQAhBCADIAVBoCAoAgRqNgIEQQAhBSADIAZBoCAoAghqNgIIQQAhBiADIAdBoCAoAgxqNgIMQQAhByADIAhBoCAoAhBqNgIQQQAhCCADIAlBoCAoAhRqNgIUQQAhCSADIApBoCAoAhhqNgIYQQAhCiADIAtBoCAoAhxqNgIcQQAhCyADIAxBoCAoAiBqNgIgQQAhDCADIA1BoCAoAiRqNgIkQQAhDSADIA5BoCAoAihqNgIoQQAhDiADIA9BoCAoAixqNgIsQQAhDyADIBBBoCAoAjBqNgIwQQAhECADIBFBoCAoAjRqNgI0QQAhESADIBJBoCAoAjhqNgI4QQAhEiADIBNBoCAoAjxqNgI8QQAhEwt4AQR/QQAhAgJAA0AgAkHAAE4NASAAIAJBAWogAUHgIBAAQSAgAkEGdGohA0EQQcAAIAJBP0YbIQVBACEEAkADQCAEIAVODQEgAyAEaiADIARqKQMAQeAgIARqKQMAhTcDACAEQQhqIQQMAAsLIAJBAWohAgwACwsL1QgCA38YfiAAQQAgAUHgIBAAQeAgKQMAQv/////A////D4MhGUHgICkDCEL8////wP///w+DIRogGUL///8fgyEGIBlCGohC////H4MhByAZQjSIIBpCDIaEQv///x+DIQggGkIOiEL///8fgyEJIBpCKIghCiAHQgV+IQsgCEIFfiEMIAlCBX4hDSAKQgV+IQ5BwCFCIDcDAEHAIULQHzcDCEIAIQ9CACEQQgAhEUIAIRJCACETQQAhAwJAA0AgA0GAAk4NAUHAISADQQR0IANB/wFGGyEEIAQpAwAhGSAEKQMIIRogDyAZQv///x+DfCEPIBAgGUIaiEL///8fg3whECARIBlCNIggGkIMhoRC////H4N8IREgEiAaQg6IQv///x+DfCESIBMgGkIoiEKAgIAIhHwhEyAPIAZ+IBAgDn58IBEgDX58IBIgDH58IBMgC358IRQgDyAHfiAQIAZ+fCARIA5+fCASIA1+fCATIAx+fCEVIA8gCH4gECAHfnwgESAGfnwgEiAOfnwgEyANfnwhFiAPIAl+IBAgCH58IBEgB358IBIgBn58IBMgDn58IRcgDyAKfiAQIAl+fCARIAh+fCASIAd+fCATIAZ+fCEYIBRCGoghGyAUQv///x+DIQ8gFSAbfCIVQhqIIRsgFUL///8fgyEQIBYgG3wiFkIaiCEbIBZC////H4MhESAXIBt8IhdCGoghGyAXQv///x+DIRIgGCAbfCIYQhqIIRsgGEL///8fgyETIA8gG0IFfnwiD0IaiCEbIA9C////H4MhDyAQIBt8IRAgA0EBaiEDDAALCyAQQhqIIRsgEEL///8fgyEQIBEgG3whESARQhqIIRsgEUL///8fgyERIBIgG3whEiASQhqIIRsgEkL///8fgyESIBMgG3whEyATQhqIIRsgE0L///8fgyETIA8gG0IFfnwiD0IaiCEbIA9C////H4MhDyAQIBt8IRAgD0IFfCIUQhqIIRsgFEL///8fgyEUIBAgG3wiFUIaiCEbIBVC////H4MhFSARIBt8IhZCGoghGyAWQv///x+DIRYgEiAbfCIXQhqIIRsgF0L///8fgyEXIBMgG3xCgICAIH0hGCAYQj+IQgF9IRsgDyAbQn+FgyAUIBuDhCEPIBAgG0J/hYMgFSAbg4QhECARIBtCf4WDIBYgG4OEIREgEiAbQn+FgyAXIBuDhCESIBMgG0J/hYMgGCAbg4QhEyAPIBBCGoaEIBFCNIaEIRwgEUIMiCASQg6GhCATQiiGhCEdQeAgKQMQIRlB4CApAxghGiAcIBl8IRQgAiAUNwMAIBQgHFStIRsgAiAdIBp8IBt8NwMIQgAhBkIAIQdCACEIQgAhCUIAIQpCACELQgAhDEIAIQ1CACEOQgAhD0IAIRBCACERQgAhEkIAIRNCACEUQgAhFUIAIRZCACEXQgAhGEIAIRlCACEaQgAhG0IAIRxCACEdC4oFAQR/QQAgACAAQQBIGyEAQYACIAAgAEGAAkobIQBBgCIgAGpBAEGAAiAAa/wLAEGAIEKxvsG69KvQo84AIACthTcDAEGAIELfsMmK9MvMmNYANwMIQYAgQsu+lbrk6ZOo0wA3AxBBgCBCoYiVqrTql6PEADcDGEHgIUHElsG6BDYCBEHgIUGw5MSxBTYCCEEAIQECQANAIAFBCE4NAUGAIiABQQV0aiEEQYAgQYAgKQMAIAQpAwCFNwMAQYAgQYAgKQMIIAQpAwiFNwMIQYAgQYAgKQMQIAQpAxCFNwMQQYAgQYAgKQMYIAQpAxiFNwMYQeAhIABBCHQgAXI2AgBBgCAgAUEBakHgIUHgIBAAQYAgQeAgKQMAQYAhKQMAhTcDAEGAIEHgICkDCEGAISkDCIU3AwhBgCBB4CApAxBBgCEpAxCFNwMQQYAgQeAgKQMYQYAhKQMYhTcDGCABQQFqIQEMAAsLQYAiQQBBgAL8CwBBACEBAkADQCABQYAQTg0BQYAgIAFB5ABqQeAhQeAgEABBgCBBgCApAwBB4CApAwCFQYAhKQMAhTcDAEGAIEGAICkDCEHgICkDCIVBgCEpAwiFNwMIQYAgQYAgKQMQQeAgKQMQhUGAISkDEIU3AxBBgCBBgCApAxhB4CApAxiFQYAhKQMYhTcDGCABQQFqIQEMAAsLQYAgQdSesZoFQeAhQeAgEABB4CAtAAAhAkHgIC0AASEDIAJB2gBzIAMgAyACRhshA0GAIEHEgpWKBEHgIUHgIBAAQYAgQeAgKQMANwMAQYAgQeAgKQMINwMIQYAgQeAgKQMQNwMQQYAgQeAgKQMYNwMYQaAgQQBB4AH8CwAgAiADQQh0cgsXAQF/IAAQAyEBQYAgQQBBgAT8CwAgAQuLAQEBf0EAIAEgAUEASBshAUHAHyABIAFBwB9KGyEBIAAQAyEEQSAgATYCAEEgQbGswboENgIEQSAgAjYCCEEgIAM2AgxBMEGAwAAgAfwKAABBgMAAQQBBgCD8CwBBgCBBABABQYAgQQBB8B8QAkGAIEEAQYDgA/wLAEEAIQBBACEBQQAhAkEAIQMgBAu1AQEDfyAAEAMaQYAgQQBB0CEQAkHQISkDAEHwHykDAIVB0CEpAwhB8B8pAwiFhFAhASABBH9BgCBBABABQSAoAgRBsazBugRGQSAoAgAiAkHAH0xxBH9B8D9BICgCCDYCAEHwP0EgKAIMNgIEQYDAAEEwIAL8CgAAQQBBAEHwP/wLACACQQFqBUEAQQBBgIAE/AsAQQALBUEAQQBBgIAE/AsAQQALIQNBACEAQQAhAUEAIQIgAwsNAEEAQQBBgIAE/AsACw==";

  const SEA_BYTES = 1048576; // Exact 1.00 MB white-noise slab
  const CELL_BYTES = 4096;   // Exact NGA v1.2 cell size
  const CHUNK_BYTES = 64;    // 64 B physical scatter micro-cell
  const CHUNKS_PER_CELL = 64;
  const TOTAL_SLOTS = 256;
  const MAX_MEMO_BYTES = 4032;
  const MULTICELL_SLICE_BYTES = 4020; // 4032 - 12B encrypted inner chunk header
  const MAX_CHAIN_CELLS = 240;        // Up to ~964,800 B (~964 KB) inside the 1.00 MB sea
  const MAX_TOTAL_MEMO_BYTES = MULTICELL_SLICE_BYTES * MAX_CHAIN_CELLS;
  const MAX_WITNESS_BYTES = 256;
  const MULTICELL_MAGIC = 0x4d474e00; // "\0NGM" little-endian u32 inside encrypted payload

  const LEGACY_IDB_NAME = "NGA_GhostPad_Sea_v12";
  const IDB_NAME = "NGA_GhostPad_Sea_v2";
  const IDB_STORE = "raw_slab";
  const IDB_KEY = 0;

  const enc = new TextEncoder();
  const dec = new TextDecoder();

  function fillRandomBytes(targetU8) {
    const MAX_CHUNK = 65536;
    for (let off = 0; off < targetU8.length; off += MAX_CHUNK) {
      const end = Math.min(off + MAX_CHUNK, targetU8.length);
      crypto.getRandomValues(targetU8.subarray(off, end));
    }
    return targetU8;
  }

  function decodeBase64Bytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  /**
   * Disjoint pseudo-diagonal physical bijection:
   * Maps `(slotIdx in 0..255, chunkJ in 0..63)` to a unique physical 64-byte cell in `0..16383`.
   */
  function physCellIndex(slotIdx, chunkJ) {
    return chunkJ * TOTAL_SLOTS + ((slotIdx + chunkJ * 73) & 0xff);
  }

  function findSubarrayHits(haystack, needle) {
    if (!needle || needle.length < 2 || haystack.length < needle.length) return 0;
    let hits = 0;
    const first = needle[0];
    const limit = haystack.length - needle.length;
    for (let i = 0; i <= limit; i++) {
      if (haystack[i] === first) {
        let match = true;
        for (let j = 1; j < needle.length; j++) {
          if (haystack[i + j] !== needle[j]) {
            match = false;
            break;
          }
        }
        if (match) hits++;
      }
    }
    return hits;
  }

  // Minimal raw binary IndexedDB wrapper (stores ONLY raw 1MB Uint8Array, zero metadata!)
  function openIdb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("IndexedDB open failed"));
    });
  }

  async function idbLoadRawSlab() {
    try {
      const db = await openIdb();
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, "readonly");
        const getReq = tx.objectStore(IDB_STORE).get(IDB_KEY);
        getReq.onsuccess = () => {
          db.close();
          const val = getReq.result;
          if (val instanceof Uint8Array && val.byteLength === SEA_BYTES) {
            resolve(new Uint8Array(val));
          } else if (val instanceof ArrayBuffer && val.byteLength === SEA_BYTES) {
            resolve(new Uint8Array(val));
          } else {
            resolve(null);
          }
        };
        getReq.onerror = () => {
          db.close();
          resolve(null);
        };
      });
    } catch (_) {
      return null;
    }
  }

  async function idbSaveRawSlab(seaBytes) {
    try {
      const db = await openIdb();
      await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(new Uint8Array(seaBytes), IDB_KEY);
        tx.oncomplete = () => {
          db.close();
          resolve(true);
        };
        tx.onerror = () => {
          db.close();
          resolve(false);
        };
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  async function idbPurgeRawSlab() {
    try {
      if (typeof indexedDB === "undefined") return;
      await new Promise((resolve) => {
        const req = indexedDB.deleteDatabase(IDB_NAME);
        req.onsuccess = () => resolve();
        req.onerror = () => resolve();
        req.onblocked = () => resolve();
      });
    } catch (_) {
      // Ignore
    }
  }

  const STARTER_PRESETS = [
    {
      witness: "장보기 메모",
      text:
        "퇴근길 마트 장보기\n\n" +
        "- 우유 1개, 계란 한 판\n" +
        "- 찌개용 두부 1모, 대파 1단\n" +
        "- 주말에 먹을 딸기 한 팩\n" +
        "- 키친타월 1묶음",
    },
    {
      witness: "깜짝 파티 계획",
      text:
        "토요일 저녁 깜짝 생일파티 메모 (비밀)\n\n" +
        "- 예약: 저녁 7시 합정역 레스토랑 창가석 완료\n" +
        "- 선물: 무선 노이즈캔슬링 헤드폰 옷장 위쪽에 숨겨둠\n" +
        "- 케이크 픽업: 토요일 오후 5시 반\n" +
        "- 당일 낮까지 절대 눈치채지 못하게 평소처럼 행동할 것!",
    },
    {
      witness: "Grocery List",
      text:
        "Evening Grocery Run\n\n" +
        "- Whole milk & 1 dozen eggs\n" +
        "- Sourdough bread & avocados\n" +
        "- Fresh strawberries\n" +
        "- Paper towels",
    },
    {
      witness: "Surprise Party Plan",
      text:
        "Saturday Surprise Birthday Plan (Secret)\n\n" +
        "- Venue: 7:00 PM window table reserved downtown\n" +
        "- Gift: Wireless headphones hidden on the top closet shelf\n" +
        "- Cake pickup: Saturday 5:30 PM\n" +
        "- Act completely normal until Saturday evening!",
    },
  ];

  class GhostPadAppEngine {
    constructor() {
      this.sea = new Uint8Array(SEA_BYTES);
      this.wasmExports = null;
      this.wasmMem = null;
      this.wasmDv = null;
      this.wasmByteLen = 0;
      this.wasmSource = "loading";
      this.persistEnabled = true;
      this.sessionTouchedSlots = new Set();
      this.lastTouchedPhysCells = [];
      this.lastOpMetrics = {
        op: "init",
        elapsedMs: 0,
        wasmNonZeroAfter: 0,
      };
    }

    async init() {
      await this._loadWasm();
      // Purge legacy v12 slab that auto-seeded starter memos on first load
      try {
        if (typeof indexedDB !== "undefined") {
          indexedDB.deleteDatabase(LEGACY_IDB_NAME);
        }
      } catch (_) {
        // Ignore
      }
      const existingSlab = await idbLoadRawSlab();
      if (existingSlab) {
        this.sea.set(existingSlab);
        this.persistEnabled = true;
      } else {
        fillRandomBytes(this.sea);
        if (this.persistEnabled) {
          await idbSaveRawSlab(this.sea);
        }
      }
      this.vaporizeArena();
      return {
        wasmByteLen: this.wasmByteLen,
        wasmSource: this.wasmSource,
        restoredFromIdb: Boolean(existingSlab),
      };
    }

    async _loadWasm() {
      let bytes = null;
      try {
        const res = await fetch("./ghostpad_wip.wasm");
        if (res.ok) {
          const ab = await res.arrayBuffer();
          const cand = new Uint8Array(ab);
          if (WebAssembly.validate(cand)) {
            bytes = cand;
            this.wasmSource = "fetch";
          }
        }
      } catch (_) {
        // Fallback to embedded binary for local file:// execution
      }
      if (!bytes) {
        bytes = decodeBase64Bytes(WASM_FALLBACK_B64);
        this.wasmSource = "embedded";
      }
      const { instance } = await WebAssembly.instantiate(bytes);
      this.wasmExports = instance.exports;
      this.wasmMem = new Uint8Array(this.wasmExports.memory.buffer);
      this.wasmDv = new DataView(this.wasmExports.memory.buffer);
      this.wasmByteLen = bytes.byteLength;
    }

    _seedStarterDemos() {
      for (const item of STARTER_PRESETS) {
        this.saveMemoSync(item.witness, item.text);
      }
      this.lastTouchedPhysCells = [];
      this.vaporizeArena();
    }

    _stageWitness(witnessStr) {
      const raw = enc.encode(witnessStr);
      const len = Math.min(raw.length, MAX_WITNESS_BYTES);
      this.wasmMem.fill(0, 0x1100, 0x1200);
      this.wasmMem.set(raw.subarray(0, len), 0x1100);
      raw.fill(0);
      return len;
    }

    _gatherSlotToWasm(slotIdx) {
      const touched = [];
      for (let j = 0; j < CHUNKS_PER_CELL; j++) {
        const pIdx = physCellIndex(slotIdx, j);
        const pOff = pIdx * CHUNK_BYTES;
        this.wasmMem.set(this.sea.subarray(pOff, pOff + CHUNK_BYTES), j * CHUNK_BYTES);
        touched.push(pIdx);
      }
      return touched;
    }

    _scatterWasmToSlot(slotIdx) {
      const touched = [];
      for (let j = 0; j < CHUNKS_PER_CELL; j++) {
        const pIdx = physCellIndex(slotIdx, j);
        const pOff = pIdx * CHUNK_BYTES;
        this.sea.set(this.wasmMem.subarray(j * CHUNK_BYTES, (j + 1) * CHUNK_BYTES), pOff);
        touched.push(pIdx);
      }
      return touched;
    }

    _deriveSlots(witnessStr) {
      const witLen = this._stageWitness(witnessStr);
      const packed = this.wasmExports.gp_derive_slots(witLen);
      return {
        slot1: packed & 0xff,
        slot2: (packed >>> 8) & 0xff,
      };
    }

    _tryOpenRawSlotBytes(witnessStr, slotIdx) {
      const touched = this._gatherSlotToWasm(slotIdx);
      const witLen = this._stageWitness(witnessStr);
      const ret = this.wasmExports.gp_open(witLen);
      if (ret <= 0) {
        return null;
      }
      const msgLen = ret - 1;
      const payload = new Uint8Array(msgLen);
      payload.set(this.wasmMem.subarray(0x2000, 0x2000 + msgLen));
      const tsLo = this.wasmDv.getUint32(0x1ff0, true);
      const tsHi = this.wasmDv.getUint32(0x1ff4, true);
      const savedAt = tsHi * 4294967296 + tsLo;
      this.wasmExports.gp_vaporize_arena();
      return { payload, savedAt, slotIdx, touched };
    }

    _resolveHopSlotAndWitness(baseWitness, chunkIdx, usedSlotsSet) {
      for (let probe = 0; probe < 512; probe++) {
        const hopWit = `${baseWitness}\x1f${chunkIdx}:${probe}`;
        const { slot1, slot2 } = this._deriveSlots(hopWit);
        if (!usedSlotsSet.has(slot1)) {
          return { slotIdx: slot1, hopWit };
        }
        if (!usedSlotsSet.has(slot2)) {
          return { slotIdx: slot2, hopWit };
        }
      }
      throw new Error("SEA_CAPACITY_FULL");
    }

    /**
     * Locates all slots currently occupied by `witnessStr` (1 cell or K chained cells)
     * so updates or deletions clean up every chained cell cleanly with white noise.
     */
    _inspectExistingChain(witnessStr) {
      const { slot1, slot2 } = this._deriveSlots(witnessStr);
      let head = this._tryOpenRawSlotBytes(witnessStr, slot1);
      if (!head) {
        head = this._tryOpenRawSlotBytes(witnessStr, slot2);
      }
      if (!head) return null;

      const slots = [head.slotIdx];
      const touched = [...head.touched];
      const p0 = head.payload;

      if (p0.byteLength >= 12) {
        const dv0 = new DataView(p0.buffer, p0.byteOffset, p0.byteLength);
        if (dv0.getUint32(0, true) === MULTICELL_MAGIC) {
          const totalChunks = dv0.getUint16(4, true);
          const totalBytes = dv0.getUint32(8, true);
          if (totalChunks >= 1 && totalChunks <= MAX_CHAIN_CELLS && totalBytes <= MAX_TOTAL_MEMO_BYTES) {
            const used = new Set([head.slotIdx]);
            const chunks = [p0];
            let complete = true;
            for (let c = 1; c < totalChunks; c++) {
              const { slotIdx, hopWit } = this._resolveHopSlotAndWitness(witnessStr, c, used);
              used.add(slotIdx);
              const part = this._tryOpenRawSlotBytes(hopWit, slotIdx);
              if (!part || part.payload.byteLength < 12) {
                complete = false;
                break;
              }
              const dvc = new DataView(part.payload.buffer, part.payload.byteOffset, part.payload.byteLength);
              if (
                dvc.getUint32(0, true) !== MULTICELL_MAGIC ||
                dvc.getUint16(4, true) !== totalChunks ||
                dvc.getUint16(6, true) !== c
              ) {
                complete = false;
                break;
              }
              slots.push(slotIdx);
              for (const t of part.touched) touched.push(t);
              chunks.push(part.payload);
            }
            if (complete) {
              const merged = new Uint8Array(totalBytes);
              let pos = 0;
              for (const ch of chunks) {
                const body = ch.subarray(12);
                const take = Math.min(body.byteLength, totalBytes - pos);
                merged.set(body.subarray(0, take), pos);
                pos += take;
                ch.fill(0);
              }
              const text = dec.decode(merged);
              merged.fill(0);
              return { text, savedAt: head.savedAt, slots, touched };
            }
          }
        }
      }

      const text = dec.decode(p0);
      p0.fill(0);
      return { text, savedAt: head.savedAt, slots, touched };
    }

    openMemo(witnessStr) {
      const t0 = performance.now();
      const chain = this._inspectExistingChain(witnessStr);
      this.wasmExports.gp_vaporize_arena();
      const elapsedMs = performance.now() - t0;
      const nonZero = this.countWasmNonZeroBytes();

      this.lastOpMetrics = {
        op: "open",
        elapsedMs,
        wasmNonZeroAfter: nonZero,
      };

      if (chain) {
        for (const s of chain.slots) this.sessionTouchedSlots.add(s);
        this.lastTouchedPhysCells = chain.touched;
        return {
          found: true,
          text: chain.text,
          savedAt: chain.savedAt,
          cellCount: chain.slots.length,
          elapsedMs,
          wasmNonZeroAfter: nonZero,
        };
      }

      const { slot1 } = this._deriveSlots(witnessStr);
      const emptyTouched = [];
      for (let j = 0; j < CHUNKS_PER_CELL; j++) emptyTouched.push(physCellIndex(slot1, j));
      this.lastTouchedPhysCells = emptyTouched;
      return {
        found: false,
        text: "",
        savedAt: null,
        cellCount: 0,
        elapsedMs,
        wasmNonZeroAfter: nonZero,
      };
    }

    _sealRawCell(witnessStr, slotIdx, payloadBytes, tsLo, tsHi) {
      fillRandomBytes(this.wasmMem.subarray(0, 4080));
      const witLen = this._stageWitness(witnessStr);
      this.wasmMem.set(payloadBytes, 0x2000);
      this.wasmExports.gp_seal(witLen, payloadBytes.byteLength, tsLo, tsHi);
      const touched = this._scatterWasmToSlot(slotIdx);
      this.wasmExports.gp_vaporize_arena();
      return touched;
    }

    saveMemoSync(witnessStr, memoText) {
      const t0 = performance.now();
      const rawBytes = enc.encode(memoText || "");
      const byteLen = rawBytes.byteLength;
      if (byteLen > MAX_TOTAL_MEMO_BYTES) {
        rawBytes.fill(0);
        const err = new Error("MEMO_TOO_LARGE");
        err.code = "MEMO_TOO_LARGE";
        throw err;
      }

      const prevChain = this._inspectExistingChain(witnessStr);
      const { slot1, slot2 } = this._deriveSlots(witnessStr);

      let headSlot = slot1;
      if (prevChain && prevChain.slots.length > 0) {
        headSlot = prevChain.slots[0];
      } else if (this.sessionTouchedSlots.has(slot1) && !this.sessionTouchedSlots.has(slot2)) {
        headSlot = slot2;
      }

      const now = Date.now();
      const tsLo = now >>> 0;
      const tsHi = Math.floor(now / 4294967296) >>> 0;

      const newSlots = [];
      const allTouched = [];

      // Single-cell fast path (when <= 4,020 B and cannot collide with "\0NGM" header)
      const startsWithMagic =
        byteLen >= 4 &&
        rawBytes[0] === 0x00 &&
        rawBytes[1] === 0x4e &&
        rawBytes[2] === 0x47 &&
        rawBytes[3] === 0x4d;

      if (byteLen <= MULTICELL_SLICE_BYTES && !startsWithMagic) {
        newSlots.push(headSlot);
        allTouched.push(...this._sealRawCell(witnessStr, headSlot, rawBytes, tsLo, tsHi));
      } else {
        const totalChunks = Math.max(1, Math.ceil(byteLen / MULTICELL_SLICE_BYTES));
        const usedByMemo = new Set([headSlot]);
        for (let c = 0; c < totalChunks; c++) {
          let targetSlot = headSlot;
          let targetWit = witnessStr;
          if (c > 0) {
            const hop = this._resolveHopSlotAndWitness(witnessStr, c, usedByMemo);
            targetSlot = hop.slotIdx;
            targetWit = hop.hopWit;
            usedByMemo.add(targetSlot);
          }
          const sliceStart = c * MULTICELL_SLICE_BYTES;
          const sliceEnd = Math.min(byteLen, sliceStart + MULTICELL_SLICE_BYTES);
          const sliceLen = sliceEnd - sliceStart;

          const cellPayload = new Uint8Array(12 + sliceLen);
          const dv = new DataView(cellPayload.buffer);
          dv.setUint32(0, MULTICELL_MAGIC, true);
          dv.setUint16(4, totalChunks, true);
          dv.setUint16(6, c, true);
          dv.setUint32(8, byteLen, true);
          cellPayload.set(rawBytes.subarray(sliceStart, sliceEnd), 12);

          newSlots.push(targetSlot);
          allTouched.push(...this._sealRawCell(targetWit, targetSlot, cellPayload, tsLo, tsHi));
          cellPayload.fill(0);
        }
      }

      rawBytes.fill(0);

      // Overwrite any leftover tail slots from a previously longer version of this memo with white noise
      if (prevChain) {
        const newSet = new Set(newSlots);
        const randChunk = new Uint8Array(CHUNK_BYTES);
        for (const oldSlot of prevChain.slots) {
          if (!newSet.has(oldSlot)) {
            this.sessionTouchedSlots.delete(oldSlot);
            for (let j = 0; j < CHUNKS_PER_CELL; j++) {
              crypto.getRandomValues(randChunk);
              this.sea.set(randChunk, physCellIndex(oldSlot, j) * CHUNK_BYTES);
            }
          }
        }
        randChunk.fill(0);
      }

      this.wasmExports.gp_vaporize_arena();
      for (const s of newSlots) this.sessionTouchedSlots.add(s);
      this.lastTouchedPhysCells = allTouched;

      const elapsedMs = performance.now() - t0;
      const nonZero = this.countWasmNonZeroBytes();
      this.lastOpMetrics = {
        op: "save",
        elapsedMs,
        wasmNonZeroAfter: nonZero,
      };

      return {
        ok: true,
        byteLen,
        cellCount: newSlots.length,
        savedAt: now,
        elapsedMs,
        wasmNonZeroAfter: nonZero,
      };
    }

    async saveMemo(witnessStr, memoText) {
      const res = this.saveMemoSync(witnessStr, memoText);
      if (this.persistEnabled) {
        await idbSaveRawSlab(this.sea);
      }
      return res;
    }

    async dissolveDeleteMemo(witnessStr) {
      const t0 = performance.now();
      const prevChain = this._inspectExistingChain(witnessStr);
      const { slot1 } = this._deriveSlots(witnessStr);
      const targetSlots = prevChain && prevChain.slots.length > 0 ? prevChain.slots : [slot1];

      const randChunk = new Uint8Array(CHUNK_BYTES);
      const touched = [];
      for (const sIdx of targetSlots) {
        this.sessionTouchedSlots.delete(sIdx);
        for (let j = 0; j < CHUNKS_PER_CELL; j++) {
          crypto.getRandomValues(randChunk);
          const pIdx = physCellIndex(sIdx, j);
          this.sea.set(randChunk, pIdx * CHUNK_BYTES);
          touched.push(pIdx);
        }
      }
      randChunk.fill(0);
      this.wasmExports.gp_vaporize_arena();
      if (this.persistEnabled) {
        await idbSaveRawSlab(this.sea);
      }
      this.lastTouchedPhysCells = touched;
      const elapsedMs = performance.now() - t0;
      this.lastOpMetrics = {
        op: "dissolve",
        elapsedMs,
        wasmNonZeroAfter: this.countWasmNonZeroBytes(),
      };
      return { ok: true, elapsedMs };
    }

    vaporizeArena() {
      if (this.wasmExports) {
        this.wasmExports.gp_vaporize_arena();
      }
      this.lastTouchedPhysCells = [];
      const nonZero = this.countWasmNonZeroBytes();
      this.lastOpMetrics = {
        op: "vaporize",
        elapsedMs: 0.02,
        wasmNonZeroAfter: nonZero,
      };
      return nonZero;
    }

    async setPersistenceMode(enabled) {
      this.persistEnabled = Boolean(enabled);
      if (this.persistEnabled) {
        await idbSaveRawSlab(this.sea);
      } else {
        await idbPurgeRawSlab();
      }
      return this.persistEnabled;
    }

    async seedTestMemos() {
      this._seedStarterDemos();
      if (this.persistEnabled) {
        await idbSaveRawSlab(this.sea);
      }
      return true;
    }

    async resetFreshSea(withStarterPresets) {
      fillRandomBytes(this.sea);
      this.sessionTouchedSlots.clear();
      if (withStarterPresets) {
        this._seedStarterDemos();
      } else {
        this.vaporizeArena();
      }
      if (this.persistEnabled) {
        await idbSaveRawSlab(this.sea);
      }
    }

    exportSeaBytes() {
      return new Uint8Array(this.sea);
    }

    async importSeaBytes(arrayBuffer) {
      if (!(arrayBuffer instanceof ArrayBuffer) || arrayBuffer.byteLength !== SEA_BYTES) {
        throw new Error("INVALID_SEA_SIZE");
      }
      this.sea.set(new Uint8Array(arrayBuffer));
      this.sessionTouchedSlots.clear();
      this.vaporizeArena();
      if (this.persistEnabled) {
        await idbSaveRawSlab(this.sea);
      }
      return true;
    }

    countWasmNonZeroBytes() {
      if (!this.wasmMem) return 0;
      let count = 0;
      for (let i = 0; i < this.wasmMem.length; i++) {
        if (this.wasmMem[i] !== 0) count++;
      }
      return count;
    }

    getWasmPreviewHex(byteCount) {
      const n = Math.min(byteCount || 64, this.wasmMem ? this.wasmMem.length : 0);
      const parts = [];
      for (let i = 0; i < n; i++) {
        parts.push(this.wasmMem[i].toString(16).padStart(2, "0"));
      }
      return parts;
    }

    computeForensicSnapshot(probePlaintext) {
      const counts = new Uint32Array(256);
      for (let i = 0; i < SEA_BYTES; i++) {
        counts[this.sea[i]]++;
      }
      let entropy = 0;
      for (let b = 0; b < 256; b++) {
        if (counts[b] > 0) {
          const p = counts[b] / SEA_BYTES;
          entropy -= p * Math.log2(p);
        }
      }

      let probeSeaHits = 0;
      let probeWasmHits = 0;
      const trimmed = (probePlaintext || "").trim();
      if (trimmed.length >= 2) {
        const needle = enc.encode(trimmed.slice(0, 24));
        if (needle.length >= 3) {
          probeSeaHits = findSubarrayHits(this.sea, needle);
          probeWasmHits = this.wasmMem ? findSubarrayHits(this.wasmMem, needle) : 0;
        }
        needle.fill(0);
      }

      let legacyStorageEntries = 0;
      try {
        legacyStorageEntries =
          Object.keys(localStorage || {}).length +
          Object.keys(sessionStorage || {}).length +
          (document.cookie || "").length;
      } catch (_) {
        legacyStorageEntries = 0;
      }

      return {
        seaByteLength: SEA_BYTES,
        entropyBitsPerByte: entropy,
        noisePurityPct: Math.min(100, (entropy / 8.0) * 100),
        wasmTotalBytes: this.wasmMem ? this.wasmMem.length : 65536,
        wasmNonZeroBytes: this.countWasmNonZeroBytes(),
        probeSeaHits,
        probeWasmHits,
        legacyStorageEntries,
        wasmShaPrefix: WASM_SHA256_PREFIX,
      };
    }

    /**
     * Runs an authentic 1-bit tampering + memory residue forensic comparison test
     * for the Hacker X-Ray lab button without mutating the user's sea.
     */
    runForensicAttackExperiment(samplePhrase) {
      const testWit = "__forensic_probe_witness__";
      const canary = (samplePhrase || "비밀메모_카나리_테스트").slice(0, 48);

      // 1. Conventional JS buffer allocation (dereferenced without zeroization)
      const jsPool = new Uint8Array(64);
      const canaryBytes = enc.encode(canary);
      jsPool.set(canaryBytes.subarray(0, Math.min(48, canaryBytes.length)), 8);
      const jsHits = findSubarrayHits(jsPool, canaryBytes.subarray(0, Math.min(16, canaryBytes.length)));
      const jsHex = Array.from(jsPool.subarray(0, 32), (b) => b.toString(16).padStart(2, "0"));

      // 2. Real Wasm ChaCha20-Poly1305 seal + 1-bit ciphertext forgery test + 0x00 vaporization
      const t0 = performance.now();
      fillRandomBytes(this.wasmMem.subarray(0, 4080));
      const wLen = this._stageWitness(testWit);
      const cLen = Math.min(canaryBytes.length, MAX_MEMO_BYTES);
      this.wasmMem.set(canaryBytes.subarray(0, cLen), 0x2000);
      this.wasmExports.gp_seal(wLen, cLen, 1000, 0);

      // Copy sealed frame, flip 1 bit at byte 256, and attempt `gp_open`
      const tamperedFrame = new Uint8Array(this.wasmMem.subarray(0, CELL_BYTES));
      tamperedFrame[256] ^= 0x01;
      this.wasmMem.set(tamperedFrame, 0);
      const wLen2 = this._stageWitness(testWit);
      const tamperRet = this.wasmExports.gp_open(wLen2); // Must return 0 (Poly1305 rejected!)
      this.wasmExports.gp_vaporize_arena();
      const elapsedMs = performance.now() - t0;

      const wasmHits = findSubarrayHits(this.wasmMem, canaryBytes.subarray(0, Math.min(16, canaryBytes.length)));
      const wasmNonZero = this.countWasmNonZeroBytes();
      const wasmHex = this.getWasmPreviewHex(32);

      // Clean up temporary probe buffers
      canaryBytes.fill(0);
      jsPool.fill(0);
      tamperedFrame.fill(0);

      return {
        jsHits,
        jsHex,
        wasmHits,
        wasmNonZero,
        wasmHex,
        tamperRejected: tamperRet === 0,
        elapsedMs,
      };
    }
  }

  window.GhostPadEngine = {
    SEA_BYTES,
    CELL_BYTES,
    MAX_MEMO_BYTES,
    MAX_TOTAL_MEMO_BYTES,
    GhostPadAppEngine,
  };
})();
