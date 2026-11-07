"""Run with python3 tests/browser/reliability.py against the running preview."""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright


async def main():
    output = Path('/tmp/browser/reliability')
    output.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={"width": 1280, "height": 1800})
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda message: errors.append(message.text) if message.type == 'error' else None)
        for width in [375, 768, 1024, 1440]:
            await page.set_viewport_size({"width": width, "height": 1800})
            for route in ['/', '/materials', '/lab', '/notebook', '/settings', '/about']:
                await page.goto('http://localhost:8080' + route)
                await page.wait_for_function('document.documentElement.dataset.density !== undefined')
                await page.evaluate('document.fonts.ready')
                assert await page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, route)
                assert await page.get_by_role('navigation', name='Primary', exact=True).is_visible() == (width >= 1024)
                if width < 1024:
                    await page.get_by_role('button', name='Open menu', exact=True).click()
                    menu = page.get_by_role('navigation', name='Mobile', exact=True)
                    await menu.wait_for(state='visible')
                    assert await menu.get_by_role('link').count() == 6
                    await page.get_by_role('button', name='Close menu', exact=True).click()
                print('PASS layout', width, route)
            await page.screenshot(path=str(output / f'layout-{width}.png'))
        await page.goto('http://localhost:8080/notebook')
        await page.wait_for_function('document.documentElement.dataset.density !== undefined')
        for name in ['A', 'B', 'C']:
            await page.get_by_role('button', name='New entry', exact=True).first.click()
            await page.get_by_role('textbox', name='Title', exact=True).fill(name)
        await page.get_by_role('textbox', name='Tags', exact=True).fill('x, y')
        await page.reload()
        third = page.get_by_role('button').filter(has_text='NB-0003')
        await third.click()
        assert await page.get_by_role('textbox', name='Tags', exact=True).input_value() == 'x, y'
        await page.get_by_role('button').filter(has_text='NB-0001').click()
        await page.get_by_role('button', name='Delete entry', exact=True).click()
        await page.get_by_role('button', name='Confirm delete', exact=True).click()
        await page.reload()
        await page.get_by_role('button').filter(has_text='NB-0002').wait_for()
        stored = await page.evaluate('JSON.parse(localStorage.getItem("infinite.notes.v1"))')
        assert [n['code'] for n in stored['notes']] == ['NB-0002', 'NB-0003']
        await page.get_by_role('button', name='New entry', exact=True).first.click()
        await page.get_by_role('textbox', name='Title', exact=True).wait_for()
        stored = await page.evaluate('JSON.parse(localStorage.getItem("infinite.notes.v1"))')
        assert stored['notes'][-1]['code'] == 'NB-0004'
        await page.screenshot(path=str(output / 'notebook.png'))
        await page.goto('http://localhost:8080/settings')
        await page.wait_for_function('document.documentElement.dataset.density !== undefined')
        await page.get_by_role('textbox', name='Display name', exact=True).fill('Test researcher')
        await page.reload()
        await page.wait_for_function('document.documentElement.dataset.density !== undefined')
        assert await page.get_by_role('textbox', name='Display name', exact=True).input_value() == 'Test researcher'
        await page.goto('http://localhost:8080/notebook')
        await page.wait_for_function('document.documentElement.dataset.density !== undefined')
        await page.evaluate('localStorage.setItem("infinite.notes.v1", "{damaged")')
        await page.reload()
        await page.get_by_role('status').wait_for(state='visible')
        assert await page.evaluate('localStorage.getItem("infinite.notes.v1.damaged-backup")') == '{damaged'
        await page.screenshot(path=str(output / 'recovery.png'))
        assert not errors, errors
        print('PASS notebook flow, immediate tags, settings reload and backup warning; no console or runtime errors')
        await browser.close()


asyncio.run(main())