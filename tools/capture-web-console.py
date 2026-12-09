import sys, asyncio, json
from playwright.async_api import async_playwright
BASE='http://127.0.0.1:8080'
ROUTES=['/','/insights','/history','/sage','/networks','/wans','/routes','/wifi','/clients','/internal-names',
 '/firewall','/filtering','/intrusion-detection','/app-control','/vpn','/people','/equipment','/appliance','/topology','/ha','/system','/apps','/profile','/users']
async def main(out):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':1440,'height':900}, device_scale_factor=2, color_scheme='dark')
        pg = await ctx.new_page()
        await pg.goto(BASE+'/login', wait_until='networkidle'); await pg.wait_for_timeout(800)
        await pg.screenshot(path=f'{out}/login.png')
        ins = pg.locator('input')
        await ins.nth(0).fill('admin'); await ins.nth(1).fill('admin123')
        await pg.get_by_role('button', name='Sign in', exact=True).click()
        await pg.wait_for_timeout(2500)
        report={}
        for r in ROUTES:
            await pg.goto(BASE+r, wait_until='networkidle'); await pg.wait_for_timeout(2200)
            name = 'dashboard' if r=='/' else r.strip('/').replace('/','-')
            await pg.screenshot(path=f'{out}/{name}.png')
            txt = (await pg.inner_text('main') if await pg.locator('main').count() else await pg.inner_text('body'))
            report[name]=txt[:300].replace('\n',' | ')
        json.dump(report, open(f'{out}/report.json','w'), indent=1)
        await b.close()
asyncio.run(main(sys.argv[1]))
