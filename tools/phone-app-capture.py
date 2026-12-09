import asyncio, sys
from playwright.async_api import async_playwright
SCHEME = sys.argv[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=3, color_scheme=SCHEME, is_mobile=True, has_touch=True, storage_state=f'/home/claude/mshots/state-light.json')
        await ctx.route(lambda u: '127.0.0.1:8090' not in u, lambda r: r.abort())
        pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8090/', wait_until='networkidle'); await pg.wait_for_timeout(4000)
        o = f'/home/claude/mshots/{SCHEME}'
        await pg.screenshot(path=f'{o}-home.png')
        async def tab(name):
            await pg.get_by_role('tab', name=name).or_(pg.get_by_text(name, exact=True).last).first.click()
            await pg.wait_for_timeout(3500)
        for t in ['Insights','Devices','Apps','Settings']:
            try:
                await tab(t); await pg.screenshot(path=f'{o}-{t.lower()}.png')
                print('==',t, (await pg.inner_text('body'))[:400].replace('\n',' | '))
            except Exception as e: print('fail', t, e)
        await b.close()
asyncio.run(main())
