"""Build deterministic module ZIPs and repository.json. --check verifies committed output."""
import hashlib, io, json, pathlib, sys, zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
REPO = "riddle450/synthetiq-player-sources"
modules, outputs = [], {}
for source in sorted((ROOT / "sources").iterdir()):
    meta = json.loads((source / "module.json").read_text(encoding="utf-8"))
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        for name in ("module.json", "index.js"):
            info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.external_attr = 0o644 << 16
            archive.writestr(info, (source / name).read_bytes())
    data = buffer.getvalue()
    path = f"modules/{source.name}-{meta['moduleVersion']}.zip"
    outputs[path] = data
    keys = ("moduleFamilyId", "moduleIdentity", "moduleIdentityNumber", "contentType", "presentation")
    modules.append({
        "moduleId": meta["id"], **{k: meta[k] for k in keys}, "name": meta["name"],
        "version": meta["moduleVersion"], "minAppVersion": "9.0.112",
        "packageUrl": f"https://raw.githubusercontent.com/{REPO}/main/{path}",
        "packagePath": f"/{REPO}/main/{path}",
        "sha256": hashlib.sha256(data).hexdigest(), "signature": "",
        "publishedAtMs": 1797811200000,
        "changelog": [f"{meta['moduleVersion']}: first beta."],
    })
# Player expects a repository bundle: one ZIP holding every module ZIP.
BUNDLE_VERSION = 1
buffer = io.BytesIO()
with zipfile.ZipFile(buffer, "w") as archive:
    for path in sorted(outputs):
        info = zipfile.ZipInfo(path.split("/")[-1], (2026, 1, 1, 0, 0, 0))
        info.external_attr = 0o644 << 16
        archive.writestr(info, outputs[path])
bundle_path = f"bundles/Bundle-{BUNDLE_VERSION}.zip"
outputs[bundle_path] = buffer.getvalue()
bundle = {"version": BUNDLE_VERSION, "minAppVersion": "9.0.112",
          "packageUrl": f"https://raw.githubusercontent.com/{REPO}/main/{bundle_path}",
          "packagePath": f"/{REPO}/main/{bundle_path}",
          "sha256": hashlib.sha256(outputs[bundle_path]).hexdigest(), "signature": ""}
index = {"bundle": bundle, "schemaVersion": 1, "repositoryId": "riddle450-player-sources", "name": "riddle450 Player Sources",
         "enabled": True, "publishedAtMs": 1797811200000, "signature": "", "modules": modules}
outputs["repository.json"] = (json.dumps(index, indent=2) + "\n").encode()
for path, data in outputs.items():
    target = ROOT / path
    target.parent.mkdir(exist_ok=True)
    if "--check" in sys.argv:
        if not target.exists() or target.read_bytes() != data:
            sys.exit(f"{path} is out of date; run python3 scripts/build.py")
    else:
        target.write_bytes(data)
print(f"{len(modules)} module(s) OK")
