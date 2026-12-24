#!/usr/bin/env python3
"""Scaffold a new version of a clone page and register it in the panel.

Usage (run from the dy-clone folder):
  python3 _tools/new-version.py <page-folder> <vN> "<label>" <figma-node-id>
Example:
  python3 _tools/new-version.py 01-homepage v1 "V1 Warm hero" 452:1234

What it does:
  1. copies <page-folder>/index.html to <page-folder>/<vN>.html (only if that file does not exist yet),
     so the new version starts as an exact copy of the clone with the panel script already included;
  2. adds or updates the entry in _tools/versions.json (the source of truth);
  3. regenerates panel/versions.js from it, which is what the panel and the index read.
The clone file index.html is never modified. After running it, edit <vN>.html to match the Figma frame.
"""
import json, os, shutil, sys, datetime

root = os.getcwd()
if len(sys.argv) < 5:
    sys.exit(__doc__)
page, vid, label, node = sys.argv[1:5]
src = os.path.join(root, page, 'index.html')
dst = os.path.join(root, page, vid + '.html')
if not os.path.isfile(src):
    sys.exit('Not found: ' + src)
if not os.path.exists(dst):
    shutil.copyfile(src, dst); print('created', os.path.relpath(dst, root))
else:
    print('kept existing', os.path.relpath(dst, root))

jpath = os.path.join(root, '_tools', 'versions.json')
data = json.load(open(jpath)) if os.path.isfile(jpath) else {}
lst = [v for v in data.get(page, []) if v['id'] != vid]
lst.append({'id': vid, 'label': label, 'file': vid + '.html', 'figma': node, 'built': datetime.date.today().isoformat()})
lst.sort(key=lambda v: v['id'])
data[page] = lst
json.dump(data, open(jpath, 'w'), indent=2)

head = open(os.path.join(root, 'panel', 'versions.js'), encoding='utf8').read().split('window.DY_VERSIONS')[0] if os.path.isfile(os.path.join(root, 'panel', 'versions.js')) else ''
open(os.path.join(root, 'panel', 'versions.js'), 'w', encoding='utf8').write(head + 'window.DY_VERSIONS = ' + json.dumps(data, indent=2) + ';\n')
print('registered', page, vid, '->', label)
