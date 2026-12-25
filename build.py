import pathlib
d=pathlib.Path(__file__).parent/'src'
js='\n'.join((d/f).read_text() for f in ['data.js','render.js','ai.js','logic.js','app.js'])
assert '</script' not in js
(d.parent/'index.html').write_text((d/'shell.html').read_text().replace('/*__JS__*/',js))
