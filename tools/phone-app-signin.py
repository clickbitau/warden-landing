import asyncio, sys, json
from playwright.async_api import async_playwright
SCHEME = sys.argv[1] if len(sys.argv)>1 else 'light'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=3, color_scheme=SCHEME, is_mobile=True, has_touch=True)
        await ctx.route(lambda u: '127.0.0.1:8090' not in u, lambda r: r.abort())
        pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8090/', wait_until='networkidle'); await pg.wait_for_timeout(2500)
        inp = pg.locator('input')
        print('inputs', await inp.count())
        await inp.first.fill('127.0.0.1:8090')
        await pg.get_by_text('Connect', exact=True).first.click()
        await pg.wait_for_timeout(3000)
        await pg.screenshot(path=f'/home/claude/mshots/{SCHEME}-01.png')
        print((await pg.inner_text('body'))[:600])
        inp = pg.locator('input')
        print('inputs', await inp.count())
        if await inp.count() >= 2:
            await inp.nth(0).fill('admin'); await inp.nth(1).fill('admin123')
            await pg.screenshot(path=f'/home/claude/mshots/{SCHEME}-login.png')
            await pg.get_by_text('Sign in', exact=True).last.click()
            await pg.wait_for_timeout(5000)
        await pg.screenshot(path=f'/home/claude/mshots/{SCHEME}-02.png')
        print('----'); print((await pg.inner_text('body'))[:1500])
        await ctx.storage_state(path=f'/home/claude/mshots/state-{SCHEME}.json')
        await b.close()
asyncio.run(main())
