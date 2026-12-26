"""Extract binary blobs from official RT-AC87U 3.0.0.4.382.52545 firmware archive."""
import hashlib
import json
import lzma
import os
import struct
import zipfile
import zlib

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZIP_PATH = os.path.join(PROJECT_ROOT, "FW_RT_AC87U_300438252545.zip")
OUT_DIR = os.path.join(PROJECT_ROOT, "WORK", "stock_382_52545_blobs")

# Fail-closed provenance pins for official ASUS RT-AC87U 3.0.0.4.382.52545
EXPECTED_ZIP_SHA256 = "c9159b3dd7db59647194ca6c2416b6b6cc7f4292893d0773ae95ccaad8ad3892"
EXPECTED_TRX_SHA256 = "12c4bf626058fc96955d4c1088a7ef056d12fc3032979ebe117c06d2dfa1811f"
EXPECTED_TRX_CRC32 = 0x20B3DF47

BLOB_PATHS = [
    "/lib/modules/2.6.36.4brcmarm/kernel/drivers/net/wl.ko",
    "/lib/modules/2.6.36.4brcmarm/kernel/drivers/net/ctf.ko",
    "/lib/modules/2.6.36.4brcmarm/kernel/drivers/net/et.ko",
    "/lib/modules/2.6.36.4brcmarm/kernel/drivers/net/emf.ko",
    "/lib/modules/2.6.36.4brcmarm/kernel/drivers/net/igs.ko",
    "/lib/modules/2.6.36.4brcmarm/kernel/fs/tntfs.ko",
    "/lib/modules/2.6.36.4brcmarm/kernel/fs/tfat.ko",
    "/lib/modules/2.6.36.4brcmarm/kernel/fs/thfsplus.ko",
    "/rom/qtn/boot/topaz-linux.lzma.img",
    "/rom/qtn/boot/u-boot.bin",
    "/rom/qtn/start-stateless-slave",
    "/rom/qtn/router_command.sh",
    "/rom/qtn/tweak_qcomm",
    "/usr/bwdpi/tdts.ko",
    "/usr/bwdpi/tdts_udb.ko",
    "/usr/bwdpi/tdts_udbfw.ko",
    "/usr/bwdpi/rule.trf",
    "/usr/bwdpi/ntdasus2014.cert",
    "/usr/sbin/qcsapi_sockrpc",
    "/usr/sbin/qcsapi_sockraw",
    "/usr/lib/libqcsapi_client.so",
]


class SquashFSReader:
    def __init__(self, sq_bytes):
        self.sq = sq_bytes
        (
            self.magic, self.inodes_cnt, self.mkfs_time, self.block_size,
            self.frag_cnt, self.comp_id, self.block_log, self.flags,
            self.id_cnt, self.ver_maj, self.ver_min, self.root_inode_ref,
            self.bytes_used, self.id_table_start, self.xattr_table_start,
            self.inode_table_start, self.dir_table_start, self.frag_table_start,
            self.export_table_start,
        ) = struct.unpack("<4sIIIIHHHHHHQQQQQQQQ", sq_bytes[:96])
        self.meta_cache = {}
        self.frag_entries = []
        if self.frag_cnt > 0 and self.frag_table_start != 0xFFFFFFFFFFFFFFFF:
            n_ptr = (self.frag_cnt + 511) // 512
            ptrs = struct.unpack(
                f"<{n_ptr}Q",
                sq_bytes[self.frag_table_start : self.frag_table_start + n_ptr * 8],
            )
            raw_frags = b"".join(self._read_meta(0, p)[0] for p in ptrs)
            for i in range(self.frag_cnt):
                start, sz, _ = struct.unpack("<QII", raw_frags[i * 16 : (i + 1) * 16])
                self.frag_entries.append((start, sz))
        self.files = {}
        self._walk(self.root_inode_ref, "/")

    def _read_meta(self, base, off):
        key = (base, off)
        if key in self.meta_cache:
            return self.meta_cache[key]
        pos = base + off
        hdr = struct.unpack("<H", self.sq[pos : pos + 2])[0]
        uncomp = bool(hdr & 0x8000)
        size = hdr & 0x7FFF
        raw = self.sq[pos + 2 : pos + 2 + size]
        data = raw if uncomp else lzma.decompress(raw)
        res = (data, off + 2 + size)
        self.meta_cache[key] = res
        return res

    def _meta_stream(self, base, blk_off, inner_off):
        buf, next_blk = self._read_meta(base, blk_off)
        state = [buf, next_blk, inner_off]

        def read(n):
            out = bytearray()
            while len(out) < n:
                avail = len(state[0]) - state[2]
                if avail <= 0:
                    state[0], state[1] = self._read_meta(base, state[1])
                    state[2] = 0
                    avail = len(state[0])
                take = min(n - len(out), avail)
                out.extend(state[0][state[2] : state[2] + take])
                state[2] += take
            return bytes(out)

        return read

    def _parse_inode(self, ref):
        r = self._meta_stream(self.inode_table_start, (ref >> 16) & 0xFFFFFFFF, ref & 0xFFFF)
        itype, mode, uid, gid, mtime, ino = struct.unpack("<HHHHII", r(16))
        info = {"type": itype, "mode": mode}
        if itype == 1:
            sb, nl, fs, bi, pa = struct.unpack("<IIHHI", r(16))
            info.update({"dir_blk": sb, "dir_off": bi, "dir_size": fs})
        elif itype == 8:
            nl, fs, sb, pa, ic, bi, xa = struct.unpack("<IIIIHHI", r(24))
            info.update({"dir_blk": sb, "dir_off": bi, "dir_size": fs})
        elif itype == 2:
            sb, fi, bo, fs = struct.unpack("<IIII", r(16))
            nb = fs // self.block_size if fi != 0xFFFFFFFF else (fs + self.block_size - 1) // self.block_size
            bs = struct.unpack(f"<{nb}I", r(4 * nb)) if nb else ()
            info.update({"start_blk": sb, "frag_idx": fi, "frag_off": bo, "size": fs, "blk_sizes": bs})
        elif itype == 9:
            sb, fs, sp, nl, fi, bo, xa = struct.unpack("<QQQIIII", r(40))
            nb = fs // self.block_size if fi != 0xFFFFFFFF else (fs + self.block_size - 1) // self.block_size
            bs = struct.unpack(f"<{nb}I", r(4 * nb)) if nb else ()
            info.update({"start_blk": sb, "frag_idx": fi, "frag_off": bo, "size": fs, "blk_sizes": bs})
        return info

    def _walk(self, ref, path):
        ino = self._parse_inode(ref)
        if ino["type"] not in (1, 8):
            return
        rem = ino["dir_size"] - 3
        if rem <= 0:
            return
        r = self._meta_stream(self.dir_table_start, ino["dir_blk"], ino["dir_off"])
        rb = 0
        while rb < rem:
            cnt, start_blk, _ = struct.unpack("<III", r(12))
            rb += 12
            for _ in range(cnt + 1):
                off, _, etype, nsz = struct.unpack("<HhHH", r(8))
                name = r(nsz + 1).decode("utf-8", errors="replace")
                rb += 8 + nsz + 1
                cref = (start_blk << 16) | off
                cpath = path.rstrip("/") + "/" + name
                if etype in (1, 8):
                    self._walk(cref, cpath)
                else:
                    ci = self._parse_inode(cref)
                    if ci["type"] in (2, 9):
                        self.files[cpath] = ci

    def read_file(self, path):
        info = self.files[path]
        out = bytearray()
        pos = info["start_blk"]
        for bsz in info["blk_sizes"]:
            uncomp = bool(bsz & (1 << 24))
            sz = bsz & 0x00FFFFFF
            if sz == 0:
                out.extend(b"\x00" * self.block_size)
            else:
                raw = self.sq[pos : pos + sz]
                pos += sz
                out.extend(raw if uncomp else lzma.decompress(raw))
        if info["frag_idx"] != 0xFFFFFFFF:
            fstart, fsz = self.frag_entries[info["frag_idx"]]
            uncomp = bool(fsz & (1 << 24))
            sz = fsz & 0x00FFFFFF
            raw = self.sq[fstart : fstart + sz]
            fdata = raw if uncomp else lzma.decompress(raw)
            rem = info["size"] - len(out)
            out.extend(fdata[info["frag_off"] : info["frag_off"] + rem])
        return bytes(out[: info["size"]])


def main():
    if not os.path.isfile(ZIP_PATH):
        raise FileNotFoundError(f"Missing stock firmware archive: {ZIP_PATH}")
    with open(ZIP_PATH, "rb") as zf:
        zip_sha = hashlib.sha256(zf.read()).hexdigest()
    if zip_sha != EXPECTED_ZIP_SHA256:
        raise RuntimeError(f"Stock ZIP SHA-256 mismatch: got={zip_sha} expected={EXPECTED_ZIP_SHA256}")

    os.makedirs(OUT_DIR, exist_ok=True)
    with zipfile.ZipFile(ZIP_PATH) as z:
        trx_names = [n for n in z.namelist() if n.endswith(".trx")]
        if not trx_names:
            raise RuntimeError(f"No .trx file inside {ZIP_PATH}")
        trx_name = trx_names[0]
        trx = z.read(trx_name)

    trx_sha = hashlib.sha256(trx).hexdigest()
    if trx_sha != EXPECTED_TRX_SHA256:
        raise RuntimeError(f"Stock TRX SHA-256 mismatch: got={trx_sha} expected={EXPECTED_TRX_SHA256}")
    magic, length, crc32, _, off0, off1, _ = struct.unpack("<4sIIIIII", trx[:28])
    calc_crc = (~zlib.crc32(trx[12:length])) & 0xFFFFFFFF
    if magic != b"HDR0" or length != len(trx) or crc32 != calc_crc or crc32 != EXPECTED_TRX_CRC32:
        raise RuntimeError(f"Stock TRX integrity failed: magic={magic!r} len={length}/{len(trx)} crc=0x{crc32:08x}/0x{calc_crc:08x}")

    sq = SquashFSReader(trx[off1:])
    manifest = {
        "source_zip": os.path.basename(ZIP_PATH),
        "source_zip_sha256": zip_sha,
        "source_trx": trx_name,
        "source_trx_sha256": trx_sha,
        "trx_size": len(trx),
        "trx_crc32": f"0x{crc32:08x}",
        "blobs": {},
    }
    for p in BLOB_PATHS:
        if p not in sq.files:
            print(f"SKIP (not found): {p}")
            continue
        blob = sq.read_file(p)
        rel = p.lstrip("/")
        dst = os.path.join(OUT_DIR, rel.replace("/", os.sep))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst, "wb") as f:
            f.write(blob)
        sha = hashlib.sha256(blob).hexdigest()
        manifest["blobs"][p] = {"size": len(blob), "sha256": sha}
        print(f"OK {p:58s} {len(blob):10,d} B  {sha[:16]}")

    # Also save all /rom/qtn/* files if any extra exist
    for p in sorted(sq.files):
        if p.startswith("/rom/qtn/") and p not in manifest["blobs"]:
            blob = sq.read_file(p)
            rel = p.lstrip("/")
            dst = os.path.join(OUT_DIR, rel.replace("/", os.sep))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            with open(dst, "wb") as f:
                f.write(blob)
            sha = hashlib.sha256(blob).hexdigest()
            manifest["blobs"][p] = {"size": len(blob), "sha256": sha}
            print(f"OK {p:58s} {len(blob):10,d} B  {sha[:16]}")

    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"\nExtracted {len(manifest['blobs'])} blobs to {OUT_DIR}")


if __name__ == "__main__":
    main()
