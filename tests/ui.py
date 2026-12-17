from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for width,height in [(360,800),(1440,960),(768,1024),(1051,850)]:
        page=browser.new_page(viewport=dict(width=width,height=height),has_touch=width==360)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        assert not errors,errors
        def content(id):
            return page.locator('#'+id).inner_text()
        def check():
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
            assert not errors,errors
        def select(text):
            btn=page.get_by_role('button',name=text,exact=True)
            btn.tap() if width==360 else btn.click()
            check()
        check()
        if width in (360,1440):
            page.screenshot(path=str(root/f'docs/{width}.png'),full_page=True)
        assert page.locator('section').count()==6
        for section in ('summary', 'decision'):
            assert '10 менеджеров + 1 РОП' in content(section)
            assert '12–13' in content(section)
        assert page.locator('#peaks .track').count()==3
        assert '86' in page.locator('.hot-peak').inner_text()
        assert page.locator('.hot-peak .track').count()==0
        def coverage(need, capacity):
            covered=min(need,capacity)
            labels=page.locator('.coverage small').all_text_contents()
            for value,label in zip([covered,need-covered],labels,strict=True):
                assert f'{value:.1f}'.replace('.',',')+' чел.-ч' in label
            stack=page.locator('.stack')
            widths=stack.locator('div').evaluate_all('(els)=>els.map(e=>e.getBoundingClientRect().width)')
            total=stack.bounding_box()['width']
            assert abs(sum(widths)-total)<0.1
            assert abs(widths[0]-total*covered/need)<0.1
        coverage(24+24*420/176,49)
        plan=content('plan')
        for m,v in [('Июнь','92'),('Июль','127'),('Август','176')]:
            select(m)
            assert content('trend').splitlines()[1].startswith(v)
            assert page.locator('.plot .active').all_inner_texts()==[m,m] and content('plan')==plan
            assert page.locator('.plot b').all_inner_texts()==['92','127','176','9','14','18']
            assert page.locator('.tick small').all_inner_texts()==['200','150','100','50','0','20','15','10','5','0']
        select('Горячие заявки')
        assert '43%' in content('funnel')
        select('Тёплые контакты')
        assert '7%' in content('funnel')
        for title,v in [('Обычный день','48,0'),('Запуск','81,3'),('Максимум','118,1')]:
            select(title)
            assert v in content('plan')
            coverage(24+24*{'Обычный день':176,'Запуск':420,'Максимум':690}[title]/176,49)
        page.locator('#size').press('End')
        coverage(24+24*690/176,105)
        assert '45,7%' in content('team') and '105 чел.-ч' in content('plan')
        page.locator('#share').press('Home')
        coverage(48,105)
        assert '48,0' in content('plan') and '45,7%' in content('team')
        page.locator('#share').press('End')
        assert '188,2' in content('plan')
        page.locator('#size').press('Home')
        coverage(48*690/176,21)
        assert 'Дефицит' in content('team') and '21 чел.-ч' in content('plan')
        page.locator('.cta').click()
        assert page.locator('#decision').bounding_box()['y']<height
        check()
        print(width,'OK')
        page.close()
    browser.close()
