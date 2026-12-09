import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for S in ['light','dark']:
            ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=3, color_scheme=S, is_mobile=True, has_touch=True, storage_state='/home/claude/mshots/state-light.json')
            await ctx.route(lambda u: '127.0.0.1:8090' not in u, lambda r: r.abort())
            pg = await ctx.new_page()
            await pg.goto('http://127.0.0.1:8090/', wait_until='networkidle'); await pg.wait_for_timeout(4000)
            await pg.get_by_text('Pause', exact=True).first.click(); await pg.wait_for_timeout(2000)
            await pg.screenshot(path=f'/home/claude/mshots/{S}-pause.png')
            await pg.goto('http://127.0.0.1:8090/', wait_until='networkidle'); await pg.wait_for_timeout(3500)
            await pg.get_by_text('Devices', exact=True).last.click(); await pg.wait_for_timeout(3000)
            await pg.get_by_text('Sam', exact=True).first.click(); await pg.wait_for_timeout(3000)
            await pg.screenshot(path=f'/home/claude/mshots/{S}-person.png')
            await ctx.close()
        await b.close()
asyncio.run(main())
