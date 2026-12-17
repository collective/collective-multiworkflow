# /// script
# requires-python = ">=3.12"
# dependencies = [
#     "pillow",
#     "playwright",
# ]
# ///
"""Capture the screenshots of the documentation, in Volto.

Start the backend and the Volto frontend first (``make backend-create-site``,
``make backend-start``, ``make volto-start``), then run
``make docs-screenshots`` from the repository root.

The script prepares its content through the REST API: a Profile, ``Erica
Ortegas``, whose membership and publication workflows both went through a few
transitions. The browser only opens screens and photographs them, at a 1180
pixel wide window. Each image is a crop of the toolbar, or of the history
table, so it stays under the 740 pixels the Plone documentation style guide
asks for.
"""

from pathlib import Path
from PIL import Image
from playwright.sync_api import Locator
from playwright.sync_api import Page
from playwright.sync_api import sync_playwright

import json
import os
import subprocess
import sys
import urllib.error
import urllib.request


BACKEND = os.environ.get("BACKEND_URL", "http://localhost:8080/Plone")
VOLTO = os.environ.get("VOLTO_URL", "http://localhost:3000")
USERNAME = os.environ.get("PLONE_USERNAME", "admin")
PASSWORD = os.environ.get("PLONE_PASSWORD", "admin")

CONTENT_ID = "erica-ortegas"
MEMBERSHIP = "foundation_member_workflow"
VIEWPORT = {"width": 1180, "height": 820}
WIDTH = 740
TIMEOUT = 60_000
OUTPUT = Path(__file__).parents[1] / "docs" / "_static" / "tutorials"
#: The part of the window that shows the toolbar and its open menu.
TOOLBAR = {"x": 0, "y": 0, "width": 420, "height": 375}

#: Turns off transitions, animations and the blinking caret, so two runs give
#: the same images.
STABILIZE = """
*, *::before, *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    caret-color: transparent !important;
}
"""


def api(method: str, path: str, token: str, body: dict | None = None) -> dict:
    """Call the REST API of the site.

    :param method: The HTTP method.
    :param path: The path, relative to the site.
    :param token: The JSON Web Token of the user.
    :param body: The JSON body of the request, if any.
    :returns: The JSON response, or an empty dictionary.
    """
    request = urllib.request.Request(  # noqa: S310
        f"{BACKEND}{path}",
        data=json.dumps(body).encode() if body is not None else None,
        method=method,
        headers={
            "Accept": "application/json",
            "Content-Type": "application/json",
            "Authorization": f"Bearer {token}",
        },
    )
    with urllib.request.urlopen(request) as response:  # noqa: S310
        data = response.read()
    return json.loads(data) if data else {}


def get_token() -> str:
    """Log in to the Plone site through the REST API.

    :returns: The JSON Web Token of the user.
    """
    request = urllib.request.Request(  # noqa: S310
        f"{BACKEND}/@login",
        data=json.dumps({"login": USERNAME, "password": PASSWORD}).encode(),
        headers={"Accept": "application/json", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request) as response:  # noqa: S310
        return json.load(response)["token"]


def prepare(token: str) -> None:
    """Create the example Profile, and move it through both workflows.

    An existing Profile of the same id is deleted first, so every run starts
    from the same history.

    :param token: The JSON Web Token of the user.
    """
    try:
        api("DELETE", f"/{CONTENT_ID}", token)
    except urllib.error.HTTPError as error:
        if error.code != 404:
            raise
    api(
        "POST",
        "/",
        token,
        {
            "@type": "Profile",
            "id": CONTENT_ID,
            "title": "Erica Ortegas",
            "email": "erica@example.org",
        },
    )
    # The membership workflow: activated, lapsed, then active again. The
    # publication workflow: published, retracted, then published again.
    for transition in ("activate", "publish", "lapse", "retract", "activate"):
        api("POST", f"/{CONTENT_ID}/@workflow/{transition}", token)
    api("POST", f"/{CONTENT_ID}/@workflow/publish", token)


def save(page: Page, name: str, element: Locator | None = None) -> None:
    """Take a screenshot, of the toolbar or of an element.

    :param page: The browser page.
    :param name: The file name, without extension.
    :param element: The element to photograph, or the toolbar.
    """
    path = OUTPUT / f"{name}.png"
    page.add_style_tag(content=STABILIZE)
    # Let a fade that started before the style above finish.
    page.wait_for_timeout(800)
    if element is None:
        # The toolbar shots are of its open menu: fail rather than save a
        # picture of a closed one.
        page.locator(".state-select").wait_for(state="visible", timeout=5_000)
        page.screenshot(path=path, clip=TOOLBAR)
    else:
        element.screenshot(path=path)
    with Image.open(path) as image:
        if image.width > WIDTH:
            height = round(image.height * WIDTH / image.width)
            image = image.resize((WIDTH, height), Image.Resampling.LANCZOS)
        image.save(path, optimize=True)
    print(f"Saved {path.name}")


def open_workflow_menu(page: Page) -> Locator:
    """Open the toolbar menu that holds the workflow control.

    :param page: The browser page, on the view of the example.
    :returns: The selector of the membership workflow.
    """
    menu = page.locator(".state-select")
    # Opening the menu fetches the workflows of the content, and the toolbar
    # can render again when they arrive, closing the menu: open it again then.
    for _attempt in range(3):
        if not menu.is_visible():
            page.locator("#toolbar-more").click()
        page.wait_for_load_state("networkidle")
        page.wait_for_timeout(500)
        if menu.is_visible():
            break
    membership = page.locator(f".field-wrapper-state-select-{MEMBERSHIP}")
    membership.get_by_text("Active").wait_for()
    page.locator(".field-wrapper-state-select").get_by_text("Published").wait_for()
    return membership


def volto(page: Page) -> None:
    """Photograph the workflow control and the history in Volto.

    :param page: The browser page.
    """
    page.goto(f"/{CONTENT_ID}", wait_until="networkidle")
    membership = open_workflow_menu(page)
    page.mouse.move(VIEWPORT["width"] - 1, VIEWPORT["height"] - 1)
    save(page, "workflow-menu")

    membership.locator(".react-select__control").click()
    membership.locator(".react-select__option").filter(has_text="Lapse").wait_for()
    save(page, "workflow-transitions")

    page.goto(f"/{CONTENT_ID}/historyview", wait_until="networkidle")
    history = page.locator("#page-history")
    history.locator("[data-workflow]").first.wait_for()
    page.mouse.move(VIEWPORT["width"] - 1, VIEWPORT["height"] - 1)
    save(page, "history", history.locator("table").first)
    # The newest entries only: the transitions of both workflows, above the
    # creation of the content.
    with Image.open(OUTPUT / "history.png") as image:
        rows = history.locator("table tr")
        table = history.locator("table").first.bounding_box()
        edited = rows.filter(has_text="Edited").first.bounding_box()
        if table and edited:
            scale = image.width / table["width"]
            bottom = round((edited["y"] - table["y"]) * scale)
            image.crop((0, 0, image.width, bottom)).save(
                OUTPUT / "history.png", optimize=True
            )


def main() -> None:
    """Prepare the example, then capture Volto."""
    OUTPUT.mkdir(parents=True, exist_ok=True)
    token = get_token()
    prepare(token)
    # The browser of the Playwright version this script runs with.
    subprocess.run(
        [sys.executable, "-m", "playwright", "install", "chromium"], check=True
    )
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        context = browser.new_context(viewport=VIEWPORT, base_url=VOLTO)
        context.set_default_timeout(TIMEOUT)
        context.add_cookies([{"name": "auth_token", "value": token, "url": VOLTO}])
        volto(context.new_page())
        browser.close()


if __name__ == "__main__":
    main()
