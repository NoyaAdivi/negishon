"""End to end tests: a real Chrome opens Negishon, scans pages and checks the report."""
import json
import os
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


def start_server(port, allow_local):
    env = {**os.environ, "PORT": str(port), "NEGISHON_ALLOW_LOCAL": "1" if allow_local else "0"}
    proc = subprocess.Popen(["node", "server.js"], cwd=ROOT, env=env, stdout=subprocess.DEVNULL)
    for _ in range(50):
        try:
            urllib.request.urlopen(f"http://localhost:{port}/", timeout=1)
            return proc
        except OSError:
            time.sleep(0.1)
    proc.kill()
    raise RuntimeError("server did not start")


@pytest.fixture(scope="session")
def site():
    proc = start_server(5199, allow_local=True)
    yield "http://localhost:5199"
    proc.kill()


@pytest.fixture(scope="session")
def public_api():
    proc = start_server(5198, allow_local=False)
    yield "http://localhost:5198/api/fetch?url="
    proc.kill()


@pytest.fixture(scope="session")
def page():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or None)
        pg = browser.new_page(viewport={"width": 1366, "height": 900})
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.errors = errors
        yield pg
        browser.close()


def latest_report(page):
    page.wait_for_selector(".rep-head", timeout=20000)
    return page.evaluate("JSON.parse(localStorage.getItem('negishon-history'))[0]")


def statuses(rep):
    return {r["id"]: r["status"] for r in rep["results"]}


def test_demo_finds_the_planted_problems(site, page):
    page.goto(site + "/")
    page.click("#demo")
    rep = latest_report(page)
    st = statuses(rep)
    for rule in ["statement", "img-alt", "form-label", "link-name", "contrast", "zoom", "title", "lang", "dir",
                 "heading-order", "tabindex", "focus", "iframe-title", "autoplay", "moving", "refresh", "dup-id", "tables"]:
        assert st[rule] == "fail", rule
    assert rep["verdict"]["key"] == "fail"
    assert rep["score"] < 30
    assert not page.errors


def test_url_scan_through_the_api(site, page):
    page.goto(site + "/")
    page.fill("#url", site + "/tests/fixtures/good.html")
    page.click("#p-url button")
    rep = latest_report(page)
    assert rep["verdict"]["key"] == "pass", [r["id"] for r in rep["results"] if r["status"] == "fail"]
    assert rep["score"] == 100


def test_show_on_page_highlights_the_element(site, page):
    page.goto(site + "/")
    page.click("#demo")
    latest_report(page)
    page.click("details.issue:nth-of-type(2) summary")
    page.click("details[open] [data-show]")
    marked = page.frame_locator("#pv").locator("[data-ngs-hl]")
    assert marked.count() == 1


def test_contrast_math(site, page):
    page.goto(site + "/")
    result = page.evaluate("""() => {
      const run = (color) => new Promise((ok) => {
        const f = document.createElement('iframe');
        f.style.cssText = 'position:fixed;left:-5000px;width:800px;height:400px';
        f.onload = () => { const r = Negishon.audit(f.contentDocument, f.contentWindow); f.remove(); ok(r.results.find((x) => x.id === 'contrast').status); };
        f.srcdoc = '<p style="color:' + color + ';background:#fff;font-size:16px">טקסט לבדיקה</p>';
        document.body.append(f);
      });
      return Promise.all([run('#777777'), run('#767676')]);
    }""")
    assert result == ["fail", "pass"]  # 4.48:1 fails, 4.54:1 passes


@pytest.mark.parametrize("target", ["http://127.0.0.1", "localhost:3000", "http://10.0.0.5", "http://[::1]", "http://169.254.169.254/latest", "file:///etc/passwd"])
def test_api_refuses_private_addresses(public_api, target):
    try:
        urllib.request.urlopen(public_api + urllib.parse.quote(target), timeout=5)
        raise AssertionError("should have been refused")
    except urllib.error.HTTPError as e:
        assert e.code in (400, 403)
        assert json.loads(e.read())["error"] in ("blocked", "bad-url")
