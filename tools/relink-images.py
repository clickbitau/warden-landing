"""Make copies of the design pages that load images from ../images/site/ instead of /_blob/ ids.

Usage:  python3 tools/relink-images.py
Writes: design-local/  (next to design/)
"""
import json, os, re

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
ids = json.load(open(os.path.join(root, 'images', 'image-ids.json')))
by_id = {v: k for k, v in ids.items()}
site = os.path.join(root, 'images', 'site')
files = {os.path.splitext(f)[0]: f for f in os.listdir(site)}

out = os.path.join(root, 'design-local')
os.makedirs(out, exist_ok=True)
for name in os.listdir(os.path.join(root, 'design')):
    text = open(os.path.join(root, 'design', name), encoding='utf-8').read()
    def swap(m):
        key = by_id.get(m.group(1))
        return '../images/site/' + files[key] if key in files else m.group(0)
    text = re.sub(r"/_blob/([0-9a-f]{32})", swap, text)
    # the phone-app section builds its urls as '/_blob/' + id
    text = text.replace("const B = '/_blob/';", "const B = '';")
    for k, v in ids.items():
        if k.startswith('m-'):
            text = text.replace("'" + v + "'", "'../images/site/" + files[k] + "'")
    open(os.path.join(out, name), 'w', encoding='utf-8').write(text)
print('wrote', out)
