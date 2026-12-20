"""Loopback browser acceptance for the private Systems Lab experience."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--dist', default=root / 'dist', type=Path)
parser.add_argument('--chrome', default='/usr/bin/chromium')
args = parser.parse_args()

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(args.dist)))
Thread(target=server.serve_forever, daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}/"

def test_demos(page):
    failures = []
    page.on("pageerror", lambda e: failures.append(str(e)))
    page.goto(base, wait_until="load")
    lab=page.locator('#lab')
    lab.locator('[data-experiment]').first.scroll_into_view_if_needed()
    f = lab.frame_locator('iframe')
    for i in range(6):
        lab.locator('[data-experiment]').nth(i).click()
        live=lab.locator('[data-face-pane="0"]')
        expect(live).to_be_visible()
        if i==0:
            f.get_by_role('button',name='malloc(32)',exact=True).click()
            expect(f.locator('#allocated')).to_have_text('40')  # payload + allocator header
        elif i==1:
            f.locator('#plaintext').fill('abc')
            f.get_by_role('button',name='SHA-256 Hash').click()
            expect(f.locator('#output')).to_contain_text('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
            f.get_by_role('button',name='AES Encrypt').click()
            expect(f.locator('#output')).to_contain_text('authentication tag:')
            f.get_by_role('button',name='Decrypt last result').click()
            expect(f.locator('#output')).to_have_text('Decrypted: abc')
        elif i==2:
            f.get_by_role('button',name='Start Scheduler').click()
            expect(f.locator('#tickCounter')).not_to_have_text('0')
            f.get_by_role('button',name='Stop',exact=True).click()
        elif i==3:
            before=f.locator('#reg-IP').inner_text()
            f.locator('#stepBtn').click()
            expect(f.locator('#reg-IP')).not_to_have_text(before)
        elif i==4:
            field=f.locator('#userInput')
            field.fill('(+ 2 3)')
            field.press('Enter')
            expect(f.locator('#outputArea')).to_contain_text('5')
        elif i==5:
            f.get_by_role('button',name='FETCH INDEX').click()
            expect(f.locator('#logs')).to_contain_text('/index.html')
        side=lab.locator('[data-face-next]')
        expect(side).to_have_accessible_name('Next view: Source')
        side.click()
        expect(live).to_be_hidden()
        source=lab.locator(f'[data-lab-source="{i}"]')
        expect(source).to_be_visible()
        for detail in source.locator('details').all():
            path=detail.locator('summary').inner_text()
            content=detail.locator('pre code').text_content()
            assert content==(root/'src/lab-original'/(path+'.txt')).read_text(),path
        side.click()
        expect(lab.locator('[data-face-pane="1"]')).to_be_hidden()
        expect(lab.locator(f'[data-lab-notes="{i}"]')).to_contain_text('What the browser shows')
        lab.locator('[data-face-prev]').press('ArrowRight')
        expect(live).to_be_visible()
        expect(lab.locator('[data-face-pane="2"]')).to_be_hidden()
    assert not failures, failures

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=args.chrome,args=['--no-sandbox'])
    for width, reduced in [(1440,'no-preference'),(390,'reduce')]:
        ctx=browser.new_context(viewport={'width':width,'height':850},reduced_motion=reduced)
        page=ctx.new_page()
        test_demos(page)
        assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
        ctx.close()
        print(f'PASS {width}px ({reduced}): six original inputs/actions, actual outputs, source bytes, Notes, cylinder arrows and keyboard.')
    browser.close()
server.shutdown()
