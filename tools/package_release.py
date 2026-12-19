"""Assemble the downloadable distributions after building the IPK and the Windows launcher."""
import argparse
import hashlib
import io
import json
import tarfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / "app/appinfo.json").read_text(encoding="utf-8"))
version = manifest["version"]
bundle = "Herohero-LG-" + version
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("ipk", type=Path)
parser.add_argument("outdir", type=Path)
args = parser.parse_args()
ipk = args.ipk.read_bytes()
ipk_name = f"{manifest['id']}_{version}_all.ipk"
if args.ipk.name != ipk_name or not ipk.startswith(b"!<arch>\n"):
    parser.error("Expected the IPK produced by ares-package for this release")
out = args.outdir
out.mkdir(parents=True, exist_ok=True)
(out / ipk_name).write_bytes(ipk)
guides = {name: (root / "docs" / name).read_bytes() for name in ("INSTALL.md", "INSTALL.cs.md")}

def write_zip(path, files):
    with ZipFile(path, "w") as archive:
        for name, data in sorted(files.items()):
            info = ZipInfo(bundle + "/" + name, (2025, 1, 1, 0, 0, 0))
            archive.writestr(info, data, compress_type=ZIP_DEFLATED)

windows = out / (bundle + "-Windows.zip")
exe = (root / "installer/Herohero-LG-Setup.exe").read_bytes()
if not exe.startswith(b"MZ"):
    parser.error("Build the Windows launcher first")
write_zip(windows, {**guides, ipk_name: ipk, "Herohero-LG-Setup.exe": exe})

terminal = out / (bundle + "-macOS-Linux.tar.gz")
runner = (root / "installer/Herohero-LG-Setup.cjs").read_bytes()
with tarfile.open(terminal, "w:gz") as archive:
    for name, data in sorted({**guides, ipk_name: ipk, "Herohero-LG-Setup.cjs": runner}.items()):
        info = tarfile.TarInfo(bundle + "/" + name)
        info.size = len(data)
        info.mode = 0o755 if name.endswith(".cjs") else 0o644
        archive.addfile(info, io.BytesIO(data))

sim = out / (bundle + "-Simulator.zip")
sources = {file.relative_to(root).as_posix(): file.read_bytes()
           for folder in ("app", "service") for file in (root / folder).rglob("*") if file.is_file()}
for locale in ("", ".cs"):
    name = "SIMULATOR" + locale + ".md"
    sources[name] = (root / "docs" / name).read_bytes()
write_zip(sim, sources)

artifacts = sorted([out / ipk_name, windows, terminal, sim])
checksums = "".join(hashlib.sha256(file.read_bytes()).hexdigest() + "  " + file.name + "\n" for file in artifacts)
(out / "SHA256SUMS.txt").write_bytes(checksums.encode("ascii"))
