"""Build the standalone editor with the embedded gift viewer. Python 3.9+."""
import argparse
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TOKEN = re.compile(r'\{\{(text|base64):([^}]+)\}\}|\{\{viewer\}\}|^// @include (shared/[\w.-]+)\n', re.M)


def encode(raw):
    return base64.b64encode(raw).decode('ascii')


def render(filename):
    def replace(match):
        kind, name, shared = match.groups()
        if shared:
            return render('src/' + shared)
        if not kind:
            viewer = render('src/viewer.html')
            if viewer.count('@@PAYLOAD@@') != 1:
                raise ValueError('观看页必须保留一个 @@PAYLOAD@@ 配置占位符')
            return encode(viewer.encode('utf-8'))
        if kind == 'base64':
            return encode((ROOT / name).read_bytes())
        return render(name)

    return TOKEN.sub(replace, (ROOT / filename).read_text(encoding='utf-8'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='核对现有 index.html，不写文件')
    args = parser.parse_args()
    path = ROOT / 'index.html'
    data = render('src/editor.html').encode('utf-8')
    if args.check:
        if not path.exists() or path.read_bytes() != data:
            raise SystemExit('index.html 与源码不一致，请执行 python3 build.py')
        print('OK: index.html 与源码重新构建的结果一致')
    else:
        tmp = path.with_suffix('.html.tmp')
        tmp.write_bytes(data)
        tmp.replace(path)
        print(f'已生成 {path.name} ({len(data):,} bytes)')


if __name__ == '__main__':
    main()
