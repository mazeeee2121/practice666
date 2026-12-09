"""Download the user-supplied photos into Vite's public folder."""
import json
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
DEST = ROOT / 'public' / 'images'


def is_jpeg(data):
    return len(data) > 100 and data.startswith(b'\xff\xd8') and data.rstrip().endswith(b'\xff\xd9')


def main():
    sources = json.loads((ROOT / 'src' / 'photoSources.json').read_text(encoding='utf-8'))
    DEST.mkdir(parents=True, exist_ok=True)
    failed = []
    for source in sources.values():
        target = DEST / source['file']
        if target.is_file() and is_jpeg(target.read_bytes()):
            print(f'OK (already saved): {target.name}')
            continue
        try:
            request = Request(source['url'], headers={
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
                'Accept': 'image/jpeg,image/*;q=0.9,*/*;q=0.5',
            })
            with urlopen(request, timeout=15) as response:
                data = response.read(20 * 1024 * 1024 + 1)
            if len(data) > 20 * 1024 * 1024 or not is_jpeg(data):
                raise ValueError('Response is not a valid JPEG or is too large')
            target.write_bytes(data)
            print(f'OK: {target.name}')
        except (OSError, ValueError) as error:
            failed.append(target.name)
            print(f'FAILED: {target.name}: {error}\n  {source["url"]}')
    print(f'\nSaved: {len(sources) - len(failed)}/{len(sources)}')
    if failed:
        print('Open the failed URLs in your browser and save the JPGs to public/images with the listed names.')
    return 1 if failed else 0


if __name__ == '__main__':
    raise SystemExit(main())
