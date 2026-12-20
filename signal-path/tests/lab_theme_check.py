"""Ensure all six iframes receive the agreed palette without a stylesheet request."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
css=(root/'public/lab-demos/theme.css').read_text().strip()
for name in ('allocator','digest','rt-kernel','stack-vm','lisp','c-web'):
    page=(root/'dist/lab-demos'/f'{name}.html').read_text()
    assert f'data-signal-demo="{name}"' in page
    masks=re.findall(r'<style id="signal-lab-theme">([\s\S]*?)</style>',page)
    assert len(masks)==1 and masks[0].strip()==css
    assert page.rindex('<style') == page.index('<style id="signal-lab-theme">')
    assert 'rel="stylesheet"' not in page
    assert "style-src 'unsafe-inline'" in page
    assert "default-src 'none'" in page
print('PASS: all six built demos have the self-contained Signal Path skin, after legacy CSS.')
