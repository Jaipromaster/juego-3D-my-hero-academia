#!/usr/bin/env python3
"""Genera index.html (mundo) y entrenamiento.html. Uso: npm install && npm run build"""
import base64, json, re, struct, subprocess, sys
from pathlib import Path

F = Path(__file__).resolve().parent
ROOT, OUT = F.parent, F / '.build'
OUT.mkdir(exist_ok=True)
read = lambda p: (F / p).read_text(encoding='utf-8')
tag = lambda js: '<script>' + js.replace('</script', '<\\/script') + '</script>\n'
HEAD = ('<!doctype html><html lang="es"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        '<style>[hidden]{display:none!important}</style></head><body>')

# 1. Modelo: convierte los materiales y lo incrusta en base64
b = (F / 'deku.glb').read_bytes()
n = struct.unpack('<I', b[12:16])[0]
j, rest = json.loads(b[20:20 + n]), b[20 + n:]
for m in j['materials']:
    s = m.pop('extensions')['KHR_materials_pbrSpecularGlossiness']
    p = {'metallicFactor': 0, 'roughnessFactor': 1, 'baseColorFactor': s['diffuseFactor']}
    if 'diffuseTexture' in s:
        p['baseColorTexture'] = s['diffuseTexture']
    m['pbrMetallicRoughness'] = p
j.pop('extensionsUsed', 0)
j.pop('extensionsRequired', 0)
s = json.dumps(j, separators=(',', ':')).encode()
s += b' ' * ((4 - len(s) % 4) % 4)
glb = (struct.pack('<III', 0x46546C67, 2, 20 + len(s) + len(rest))
       + struct.pack('<II', len(s), 0x4E4F534A) + s + rest)
model = base64.b64encode(glb).decode()
(F / 'simulador/model.js').write_text('export default "%s";' % model)

# 2. Sala de entrenamiento
esbuild = F / 'node_modules/.bin' / ('esbuild.cmd' if sys.platform == 'win32' else 'esbuild')
subprocess.run([str(esbuild), str(F / 'simulador/main.js'), '--bundle', '--minify', '--format=iife',
                '--log-level=warning', '--outfile=' + str(OUT / 'sim.js')], check=True)
(ROOT / 'entrenamiento.html').write_text(
    HEAD + read('simulador/page.html') + tag(read('.build/sim.js')) + '</body></html>', encoding='utf-8')

# 3. Mundo: mundo/gemini.html + los cambios de patch.py
subprocess.run([sys.executable, str(F / 'mundo/patch.py')], cwd=F / 'mundo', check=True)
s = (F / 'mundo/patched.html').read_text(encoding='utf-8')
cdn = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
assert cdn in s
libs = (tag(read('node_modules/three128/build/three.min.js'))
        + tag(read('node_modules/three128/examples/js/loaders/GLTFLoader.js'))
        + tag('window.DEKU_MODEL="%s";' % model)
        + tag(read('mundo/deku.js')))
(ROOT / 'index.html').write_text(s.replace(cdn, libs), encoding='utf-8')
(F / 'mundo/patched.html').unlink()
print('Listo: index.html y entrenamiento.html')
