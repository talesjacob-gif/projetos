"""Roda o estudo num servidor temporário e verifica o WebGL e os gestos."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import shutil
from threading import Thread
from playwright.sync_api import sync_playwright

BASE = Path(__file__).resolve().parent
DESTINO = BASE / "gerado" / "capturas"


class Arquivos(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def verificar(browser, url):
    pagina = browser.new_page(
        viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True
    )
    erros = []
    pagina.on("pageerror", lambda e: erros.append(str(e)))
    pagina.on(
        "console", lambda msg: erros.append(msg.text) if msg.type == "error" else None
    )
    pagina.on(
        "response",
        lambda r: erros.append(f"{r.status} {r.url}") if r.status >= 400 else None,
    )
    pagina.goto(url)
    pagina.wait_for_selector("#load", state="hidden", timeout=60000)

    def foto(nome):
        assert not pagina.locator("#erro").is_visible()
        pagina.screenshot(path=DESTINO / f"{nome}.png")
        assert (
            pagina.evaluate(
                "document.querySelector('canvas').getContext('webgl2').getError()"
            )
            == 0
        )
        assert not erros, erros

    def tocar(nome):
        pagina.locator("#" + nome).tap()

    def arrastar():
        pagina.mouse.move(70, 338)
        pagina.mouse.down()
        pagina.mouse.move(278, 270)
        pagina.mouse.up()

    foto("frente")
    pagina.touchscreen.tap(194, 267)
    arrastar()
    tocar("logo")
    assert pagina.locator("#fps").is_visible()
    tocar("andar")
    pagina.wait_for_selector("#andar[aria-pressed=true]")
    tocar("vel")
    assert pagina.locator("#vel").inner_text() == "0,5×"
    tocar("pausa")
    tocar("frame")
    assert pagina.locator("#frame").is_visible()
    foto("passo")
    tocar("girar")
    arrastar()
    pagina.wait_for_selector("#girar[aria-pressed=true]")
    foto("giro")
    tocar("girar")
    tocar("pausa")
    tocar("andar")
    pagina.wait_for_selector("#andar[aria-pressed=false]")
    tocar("asas")
    pagina.wait_for_selector("#asas[aria-pressed=true]")
    pagina.set_viewport_size({"width": 844, "height": 390})
    foto("paisagem")
    tocar("pulo")
    pagina.wait_for_selector("#pulo[aria-pressed=true]")
    pagina.set_viewport_size({"width": 320, "height": 568})
    foto("compacto")
    assert pagina.evaluate("document.documentElement.scrollWidth <= innerWidth")
    print("WebGL e controles OK. Capturas em", DESTINO)


def main():
    DESTINO.mkdir(exist_ok=True, parents=True)
    handler = partial(Arquivos, directory=str(BASE / "web"))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(
                    executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"),
                    args=["--enable-unsafe-swiftshader"],
                )
                try:
                    verificar(browser, f"http://127.0.0.1:{server.server_port}/")
                finally:
                    browser.close()
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
