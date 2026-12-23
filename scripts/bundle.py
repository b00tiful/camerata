"""Assemble local release files from a fixed list. Never include work/ or local configuration."""
from pathlib import Path
import hashlib
import json
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def archive(path, files):
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for source in sorted(files):
            if source.is_symlink() or not source.is_file() or ROOT not in source.resolve().parents:
                raise ValueError(source)
            entry = zipfile.ZipInfo(source.relative_to(ROOT).as_posix())
            entry.create_system = 3
            entry.external_attr = (0o100755 if source.name == 'launch.py' else 0o100644) << 16
            z.writestr(entry, source.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(path) as z:
        if z.testzip() is not None:
            raise ValueError('Invalid archive')


if __name__ == '__main__':
    subprocess.run(['node', 'scripts/pack.cjs'], cwd=ROOT, check=True)
    version = json.loads((ROOT / 'plugin/orca-plugin.json').read_text('utf-8'))['version']
    out = ROOT / 'work' / ('release-' + version)
    out.mkdir(parents=True, exist_ok=True)
    plugin = [ROOT / 'plugin' / name for name in ['.gitattributes', '.gitignore', 'LICENSE', 'README.md', 'README.ru.md', 'README.fr.md', 'orca-plugin.json']]
    for pattern in ['plugin/*.ts', 'plugin/panel/*.js', 'plugin/panel/*.ts', 'plugin/panel/*.css',
                    'plugin/panel/*.html', 'plugin/panel/*LICENSE.txt']:
        plugin.extend(ROOT.glob(pattern))
    src = plugin + [ROOT / name for name in [
        '.gitignore', '.gitattributes', '.github/workflows/checks.yml', '.nojekyll', 'LICENSE', 'SECURITY.md',
        'README.md', 'README.ru.md', 'README.fr.md', 'CHANGELOG.md', 'CHANGELOG.ru.md',
        'camerata.html', 'room.camerata', 'launch.py', 'camerata_web.py', 'camerata.mp4']]
    for pattern in ['scripts/*.cjs', 'scripts/*.js', 'scripts/*.py', 'tests/*.cjs', 'tests/test_*.py',
                    'docs/*.gif', 'docs/*.svg']:
        src.extend(ROOT.glob(pattern))
    src.extend(ROOT / (name + '.png') for name in
               'board cave directory forest guide kitchen lab library night north panorama preview shift south trophies vesper world'.split())
    targets = [out / 'camerata.html', out / 'camerata-plugin.zip', out / 'camerata-source.zip']
    targets[0].write_bytes((ROOT / 'camerata.html').read_bytes())
    archive(targets[1], plugin + [ROOT / 'room.camerata'])
    archive(targets[2], src)
    checks = [hashlib.sha256(p.read_bytes()).hexdigest() + '  ' + p.name for p in targets]
    (out / 'SHA256SUMS').write_bytes(('\n'.join(checks) + '\n').encode())
    print(out)
