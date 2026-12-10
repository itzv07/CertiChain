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
        
        # -> Open the role portal and inspect the available institution or admin options.
        # [STUDENT WALLET] button
        elem = page.get_by_role("button", name="[STUDENT WALLET]")
        await elem.click(timeout=10000)
        
        # -> Inspect the signed-in account menu for an institution or admin role option.
        # Erla (STUDENT) button
        elem = page.get_by_role("button", name="Erla (STUDENT)")
        await elem.click(timeout=10000)
        
        # -> Switch to the visible PBR Visvodaya Registrar account and inspect its institution portal.
        # PBR Visvodaya Registrar INSTITUTION... button
        elem = page.get_by_role("button", name="PBR Visvodaya Registrar")
        await elem.click(timeout=10000)
        
        # -> Close the authentication portal and inspect the institution dashboard for credential issuance controls.
        # button
        elem = page.get_by_role("button").filter(has_text=re.compile(r"^$"))
        await elem.click(timeout=10000)
        
        # -> Scroll the institution dashboard to locate the credential issuance form.
        await page.mouse.wheel(0, 300)
        
        # -> Reopen the “UNIVERSITY ISSUANCE” portal and inspect the institution issuance options.
        # [UNIVERSITY ISSUANCE] button
        elem = page.get_by_role("button", name="[UNIVERSITY ISSUANCE]")
        await elem.click(timeout=10000)
        
        # -> Open the “MINT CREDENTIAL” flow and inspect the visible certificate fields.
        # [MINT CREDENTIAL] button
        elem = page.get_by_role("button", name="[MINT CREDENTIAL]")
        await elem.click(timeout=10000)
        
        # -> Inspect the lower portion of the issuance form for a certificate reference field and submission details.
        await page.mouse.wheel(0, 300)
        
        # -> Enter a unique student name, credential title, and unique reference in the issuance form’s matching fields.
        # text field
        elem = page.locator("div").filter(has_text=re.compile(r"^Student Full Name \*$")).get_by_role("textbox")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("QA Mint Test Student 20261210")
        
        # -> Enter a unique student name, credential title, and unique reference in the issuance form’s matching fields.
        # text field
        elem = page.locator("div").filter(has_text=re.compile(r"^Register Roll Number \*$")).get_by_role("textbox")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("QA-REF-20261210-01")
        
        # -> Enter a unique student name, credential title, and unique reference in the issuance form’s matching fields.
        # text field
        elem = page.locator("div").filter(has_text=re.compile(r"^Degree Title \*$")).get_by_role("textbox")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("QA Test Credential 20261210")
        
        # -> Submit “GENERATE HASH & MINT CREDENTIAL” and inspect the result for successful issuance.
        # GENERATE HASH & MINT CREDENTIAL button
        elem = page.get_by_role("button", name="GENERATE HASH & MINT")
        await elem.click(timeout=10000)
        
        # -> Open the “REGISTRY” view and verify the newly minted credential is listed.
        # [REGISTRY ( 4 )] button
        elem = page.get_by_role("button", name="[REGISTRY (4)]")
        await elem.click(timeout=10000)
        
        # --> Assertions to verify final state
        
        # --> The newly minted credential appears in the issued registry.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The issued registry lists the newly minted credential.
        await expect(page.locator("tbody").nth(0)).to_contain_text("QA Mint Test Student 20261210", timeout=15000), "The issued registry lists the newly minted credential."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    