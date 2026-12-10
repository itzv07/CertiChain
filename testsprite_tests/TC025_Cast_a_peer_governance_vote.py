import asyncio
import re
from playwright import async_api
from playwright.async_api import expect

async def run_test():
    pw = None
    browser = None
    context = None

    try:
        # Start a Playwright session in asynchronous mode
        pw = await async_api.async_playwright().start()

        # Launch a Chromium browser in headless mode with custom arguments
        browser = await pw.chromium.launch(
            headless=True,
            args=[
                "--window-size=1280,720",
                "--disable-dev-shm-usage",
                "--ipc=host",
                "--single-process"
            ],
        )

        # Create a new browser context (like an incognito window)
        context = await browser.new_context()
        # Wider default timeout to match the agent's DOM-stability budget;
        # auto-waiting Playwright APIs (expect, locator.wait_for) inherit this.
        context.set_default_timeout(15000)

        # Open a new page in the browser context
        page = await context.new_page()

        # Interact with the page elements to simulate user flow
        # -> navigate
        await page.goto("http://localhost:3000/")
        try:
            await page.wait_for_load_state("domcontentloaded", timeout=5000)
        except Exception:
            pass
        
        # -> Open the signed-in account control and inspect the available account or role options.
        # Erla (STUDENT) button
        elem = page.get_by_role("button", name="Erla (STUDENT)", exact=True)
        await elem.click(timeout=10000)
        
        # -> Switch to the PBR Visvodaya Registrar institution account using the account list.
        # PBR Visvodaya Registrar INSTITUTION... button
        elem = page.get_by_role("button", name="PBR Visvodaya Registrar")
        await elem.click(timeout=10000)
        
        # -> Close the account portal and inspect the institution page for the peer governance workflow.
        # button
        elem = page.get_by_role("button").filter(has_text=re.compile(r"^$"))
        await elem.click(timeout=10000)
        
        # -> Open the “UNIVERSITY ISSUANCE” portal and inspect its available institution workflows.
        # [UNIVERSITY ISSUANCE] button
        elem = page.get_by_role("button", name="[UNIVERSITY ISSUANCE]")
        await elem.click(timeout=10000)
        
        # -> Open the “PEER VOTING (1)” workflow to inspect the pending institution vote.
        # [PEER VOTING ( 1 )] button
        elem = page.get_by_role("button", name="[PEER VOTING (1)]")
        await elem.click(timeout=10000)
        
        # -> Cast an approval vote for HyperVerge AI Academy and check whether the peer approval workflow records it.
        # [VOTE APPROVE (FOR)] button
        elem = page.get_by_role("button", name="[VOTE APPROVE (FOR)]")
        await elem.click(timeout=10000)
        
        # --> Assertions to verify final state
        
        # --> The approval vote was recorded, leaving no pending institution registration requests.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The governance workflow shows that no institution registration requests remain pending.
        await expect(page.locator("#root").nth(0)).to_contain_text("No pending university registration requests awaiting voting.", timeout=15000), "The governance workflow shows that no institution registration requests remain pending."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    