"""Safari on macOS, or an explicit Firefox run to check the WebDriver scenario."""
import argparse
import base64
import hashlib
import io
import json
import platform
import socket
import subprocess
import threading
import time
import zipfile
import zlib
from release import verify
from contextlib import ExitStack
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import build_opener, ProxyHandler, Request
from urllib.error import HTTPError


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def wait(check, description, timeout=120):
    end = time.monotonic() + timeout
    while time.monotonic() < end:
        if check():
            return
        time.sleep(0.25)
    raise TimeoutError(description)


def require(condition, description):
    if not condition:
        raise AssertionError(description)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def run(args, stack):
    firefox = bool(args.firefox)
    if firefox:
        caps = {"browserName": "firefox", "moz:firefoxOptions": {"binary": str(args.firefox.resolve())}}
        driver = args.geckodriver
    else:
        require(platform.system() == "Darwin", "Native Safari requires macOS and safaridriver")
        caps = {"browserName": "safari"}
        driver = "/usr/bin/safaridriver"
    site = args.site.resolve(strict=True)
    fingerprint = verify(site)
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    process = stack.enter_context(subprocess.Popen([driver, "--port", str(port)]))
    stack.callback(process.terminate)
    opener = build_opener(ProxyHandler({}))
    path = ""

    def call(endpoint, body=None, method=None):
        data = None if body is None else json.dumps(body).encode()
        request = Request(f"http://127.0.0.1:{port}{path}{endpoint}", data,
                          {"Content-Type": "application/json"}, method=method)
        try:
            with opener.open(request, timeout=180) as response:
                return json.load(response)["value"]
        except HTTPError as error:
            raise RuntimeError(endpoint, error.read()[:512]) from error

    def listening():
        require(process.poll() is None, "WebDriver stopped during startup")
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=1):
                return True
        except OSError:
            return False

    wait(listening, "WebDriver startup", 30)
    session = call("/session", {"capabilities": {"alwaysMatch": caps}})
    path = "/session/" + session["sessionId"]
    stack.callback(call, "", method="DELETE")
    info = session["capabilities"]
    require(info["browserName"].lower() == caps["browserName"], "Wrong browser")
    if not firefox:
        require(info["platformName"].lower().startswith("mac"), "Expected macOS")
    print(info["browserName"], info["browserVersion"], info["platformName"], flush=True)
    call("/window/rect", {"width": 1440, "height": 900})
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Static, directory=str(site)))
    stack.callback(server.server_close)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    stack.callback(server.shutdown)
    url = f"http://127.0.0.1:{server.server_port}/"

    def js(script, *values):
        return call("/execute/sync", {"script": script, "args": values})

    def ready():
        wait(lambda: js("return document.body.classList.contains('ready') && !document.body.inert"),
             "Editor initialization")
        require(js("return !document.getElementById('solid').disabled"), "WebGL unavailable")

    def click(*ids):
        for name in ids:
            element = call("/element", {"using": "css selector", "value": "#" + name})
            key = element["element-6066-11e4-a52e-4f735466cecf"]
            call("/element/" + key + "/click", {})
            ready()

    def project():
        return js("return JSON.parse(localStorage.getItem('skin-v1'))")

    def load(filename, data):
        js("""
          const dt = new DataTransfer();
          const bytes = Uint8Array.from(atob(arguments[1]), c => c.charCodeAt(0));
          dt.items.add(new File([bytes], arguments[0]));
          const input = document.getElementById('file');
          input.files = dt.files;
          input.dispatchEvent(new Event('change', {bubbles:true}));
        """, filename, base64.b64encode(data).decode())
        ready()

    def export(button, suffix):
        # Read the actual export Blob before the browser's save dialog.
        js("""
          window.result = null;
          const original = URL.createObjectURL;
          const click = HTMLAnchorElement.prototype.click;
          let blob;
          URL.createObjectURL = function(value) {
            blob = value;
            return original.call(URL, value);
          };
          HTMLAnchorElement.prototype.click = function() {
            URL.createObjectURL = original;
            HTMLAnchorElement.prototype.click = click;
            const reader = new FileReader();
            reader.onload = () => window.result = [this.download, reader.result];
            reader.readAsDataURL(blob);
          };
        """)
        click("fileTab", button)
        wait(lambda: js("return !!window.result"), "Export " + button)
        filename, data = js("return window.result")
        require(filename.endswith(suffix), filename)
        return base64.b64decode(data.split(",")[1], validate=True)

    call("/url", {"url": url})
    ready()
    version = js("return document.querySelector('.version').textContent")
    require(version == "v" + json.loads(Path("package.json").read_text())["version"], version)
    original = json.loads(Path("examples/Signal-12.skinproj").read_text())
    legacy = {key: original[key] for key in ("stacks", "name", "archive")}
    legacy["stacks"][0].insert(0, dict(legacy["stacks"][1][0], opacity=35, visible=False))
    results = {}
    for mode in ("online", "offline"):
        if mode == "offline":
            click("toolsTab", "installOffline")
            wait(lambda: js("return !!navigator.serviceWorker.controller"), "Cache activation")
            server.shutdown()
            server.server_close()
            with socket.socket() as sock:
                require(sock.connect_ex(server.server_address) != 0, "Origin still responding")
            call("/url", {"url":"about:blank"})
            call("/url", {"url": url + "?offline"})
            ready()
            require(js("return !!navigator.serviceWorker.controller"), "Offline controller")
            require(project() == edited, "Restoration without server")
            print("Offline navigation OK", flush=True)
        load("legacy.skinproj", json.dumps(legacy).encode())
        before = project()
        layer = before["stacks"][0][0]
        require(before["name"] == "Signal-12" and before["version"] == 2, "Migration")
        require(not layer["visible"] and layer["opacity"] == 35, "Hidden layer")
        click("solid", "reset", "paintTab", "pen", "model")
        painted = project()
        require(painted["stacks"][0][1]["canvas"] != before["stacks"][0][1]["canvas"], "3D edit")
        click("undo")
        require(project() == before, "Undo")
        click("redo")
        require(project() == painted, "Redo")
        click("flat", "reset", "atlas")
        edited = project()
        require(edited["stacks"][0][1]["canvas"] != painted["stacks"][0][1]["canvas"], "2D edit")
        wait(lambda: js("return document.getElementById('sessionState').dataset.state === 'saved'"), "Autosave")
        call("/url", {"url":"about:blank"})
        call("/url", {"url": url + "?restore=" + mode})
        ready()
        require(project() == edited, "Restoration")
        # A normal page reload is distinct from a WebDriver force refresh.
        js("window.beforeReload = true; setTimeout(() => location.reload(), 0)")
        wait(lambda: js("return !window.beforeReload"), "Document replacement")
        ready()
        require(project() == edited, "Reload")
        if mode == "offline":
            require(js("return !!navigator.serviceWorker.controller"), "Reload without server")
        print(mode, "location.reload OK", flush=True)
        click("helpTab", "help")
        wait(lambda: js("return document.getElementById('illustration').naturalWidth > 0"), "Illustrated help")
        click("close")
        saved = export("save", ".skinproj")
        require(json.loads(saved) == edited, "Project export")
        archive = export("game", ".smskin")
        with zipfile.ZipFile(io.BytesIO(archive)) as skin:
            roles = ["skin_main_diff.png", "skin_main_em.png", "skin_helmet_diff.png", "skin_helmet_em.png"]
            require(sorted(skin.namelist()) == sorted(roles), "Archive entries")
            for name, layers in zip(roles, edited["stacks"]):
                png = skin.read(name)
                expected = base64.b64decode(layers[-1]["canvas"].split(",")[1])
                # Firefox's game export keeps deBG, while the project format omits it.
                # Verify its length, placement and checksum, then compare every byte.
                if firefox and png[-40:-32] == b"\0\0\0\x10deBG":
                    chunk = png[-40:-12]
                    require(zlib.crc32(chunk[4:-4]) == int.from_bytes(chunk[-4:], "big"), "deBG CRC")
                    expected = expected[:-12] + chunk + expected[-12:]
                    print(name, "Firefox deBG", digest(chunk), flush=True)
                require(png == expected, name)
        load("pilot.smskin", archive)
        require(project()["name"] == "pilot", "Game archive import")
        load("reopen.skinproj", saved)
        require(project() == edited, "Project import")
        results[mode] = {"project": digest(saved), "skin": digest(archive)}
        print(mode, results[mode], flush=True)
    require(results["online"] == results["offline"], "Online/offline parity")
    return {"browser": info["browserName"], "version": info["browserVersion"],
            "platform": info["platformName"], "editor": version,
            "app": digest((site / "app.js").read_bytes()), "site": fingerprint, "checks": results}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, default=Path("dist"))
    parser.add_argument("--firefox", type=Path)
    parser.add_argument("--geckodriver", default="geckodriver")
    options = parser.parse_args()
    with ExitStack() as cleanup:
        report = run(options, cleanup)
    Path(".tmp").mkdir(exist_ok=True)
    Path(".tmp/webdriver-" + report["browser"].lower() + ".json").write_text(
        json.dumps(report, indent=2) + "\n")
