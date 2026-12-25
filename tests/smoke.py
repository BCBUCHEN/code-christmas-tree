"""Optional end-to-end check with Python Playwright and Chromium."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    page.set_default_timeout(45000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.context.set_offline(True)
    page.goto((ROOT / "index.html").as_uri())
    page.wait_for_function("voices.length === 1")
    page.fill("#phrase", "冬雪")
    with page.expect_download() as download:
        page.click("#makeGift")
    gift = Path(tmp) / "gift.html"
    download.value.save_as(gift)
    page.goto(gift.as_uri())
    page.wait_for_function("voices.length === 1")
    assert page.locator("input, select, aside, #makeGift").count() == 0
    page.click("#sky")
    page.wait_for_function("mode === 1 && f > 0.9 && !secret")
    page.click("#reveal")
    page.wait_for_function("secret === '冬雪' && showStart >= 0 && audio.currentTime > 0")
    page.set_viewport_size({"width": 390, "height": 844})
    page.click("#tree")
    page.wait_for_function("mode === 0 && !secret")
    assert not errors, errors
    browser.close()
    print("OK: 离线打开、导出、观看页、星河、音乐、藏名、礼花、竖屏回树")
