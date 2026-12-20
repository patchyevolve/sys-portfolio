"""Post-build structural checks for the owner-private Signal Path revision."""
from html.parser import HTMLParser
from pathlib import Path
import os

root = Path(__file__).resolve().parents[1]
dist = root / "dist"

class Document(HTMLParser):
    def __init__(self,path):
        super().__init__(convert_charrefs=True)
        self.nodes=[]
        self.raw=path.read_text(encoding="utf-8")
        self.feed(self.raw)
    def handle_starttag(self, tag, attrs):
        self.nodes.append((tag,dict(attrs)))
    def by_attr(self,k):
        return [a for _,a in self.nodes if k in a]

home=Document(dist/'index.html')
assert len(home.by_attr('data-project-card')) == 12
assert len(home.by_attr('data-experiment')) == 6
assert len(home.by_attr('data-face-pane')) == 3
assert len(home.by_attr('data-skill')) == 8
assert len(home.by_attr('data-process-step')) == 4
assert len(home.by_attr('data-section-seam')) == 1
assert len(home.by_attr('data-scroll-engulf')) == 1
assert len(home.by_attr('data-arrival-scene')) == 1
assert len(home.by_attr('data-arrival-method')) == 1
assert home.raw.index('id="lab"') < home.raw.index('id="skills"') < home.raw.index('id="about"')
assert all('Selected work' not in page.read_text() for page in dist.glob('**/*.html'))
for route in home.by_attr('data-project-card'):
    case=Document(dist/route['href'].strip('/')/'index.html')
    assert len(case.by_attr('data-all-projects')) == 1
    assert len(case.by_attr('data-case-demo-panel')) >= 2
    assert len(case.by_attr('data-demo-play')) == 1
    assert any(tag == 'svg' for tag,_ in case.nodes)
    assert 'Read connections' in case.raw
    assert 'name="color-scheme" content="only light"' in case.raw
    assert 'data-theme="light"' in case.raw
    assert 'Illust' in case.raw
    assert not any(tag=='video' for tag,_ in case.nodes)
assert len(list((dist/'lab-demos').glob('*.html'))) == 6
assert len(list((root/'src/lab-original').rglob('*.txt'))) == 11
css=''.join(p.read_text() for p in (dist/'_astro').glob('*.css'))
assert all(s in css for s in ('route-out-project','route-in-project','route-out-catalog','route-in-catalog'))
assert 'clip-path:polygon' in css and 'steps(1,end)' not in css
assert 'html[data-theme=dark]{--bg:#161716' in css
assert 'html[data-theme=light] main{color:#182b22;background:#f4f0e5}' in css
for path in [dist/'index.html',*dist.glob('work/*/index.html')]:
    assert ('noindex,nofollow,noarchive' in path.read_text()) == (os.environ.get('PUBLIC_SIGNAL_RELEASE') != '1')
print('PASS: 12 connected case pages, 12 step-throughs, six original Lab routes, 11 native source files, skills, method and reciprocal transition styles.')
