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
    # O tempo de renderização em software pode superar um gesto inteiro.
    # Avançar o relógio do navegador mantém a pose estável entre os toques.
    pagina.clock.install(time="2026-01-01T00:00:00Z")
    pagina.clock.pause_at("2026-01-01T00:00:01Z")
    avancar = pagina.clock.fast_forward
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
        avancar(50)

    def arrastar():
        pagina.mouse.move(70, 338)
        pagina.mouse.down()
        pagina.mouse.move(278, 270)
        pagina.mouse.up()
        avancar(100)

    foto("frente")
    tocar("expressoes")
    assert pagina.locator("#emocoes button").count() == 8
    foto("expressoes")
    tocar("sequencia")
    # Mesmo ponto relativo do roteiro, com a câmera de corpo inteiro.
    avancar(1170)
    for i in range(8):
        if i:
            avancar(3750)
        assert pagina.locator(f"#gesto{i}").get_attribute("aria-pressed") == "true"
        foto(f"reacao-{i}")
    avancar(2600)
    assert pagina.locator("#sequencia").inner_text() == "Ver as 8 · 30 s"
    tocar("gesto0")
    pagina.wait_for_selector("#gesto0[aria-pressed=true]")
    tocar("pausa")
    tocar("frame")
    tocar("enquadrar")
    assert pagina.locator("#enquadrar").inner_text() == "Corpo inteiro"
    assert pagina.locator("#aderecos").get_attribute("aria-pressed") == "true"
    tocar("aderecos")
    assert pagina.locator("#aderecos").inner_text() == "Sem efeitos"
    assert pagina.locator("#frame").is_visible()
    tocar("gesto4")
    assert pagina.locator("#frame").is_hidden()
    pagina.wait_for_selector("#gesto4[aria-pressed=true]")
    arrastar()
    pagina.wait_for_selector("#frente:enabled")
    tocar("frente")
    tocar("voltarLivre")
    assert pagina.locator("#andar").is_visible()
    tocar("teste")
    foto("configuracao")
    tocar("medir")
    # Tempos sintéticos para testar a interface, sem inferir uma marcha real.
    pagina.set_input_files("#arquivo", BASE.parent / "validacao" / "pinguim-3d.mp4")
    pagina.wait_for_selector("#marcar:enabled")
    tocar("reproduzir")
    pagina.wait_for_function("!document.querySelector('video').paused")
    assert pagina.locator("#marcar").is_disabled()
    tocar("reproduzir")
    tocar("mais")
    tocar("menos")
    for instante in [0, 0.6, 1, 1.6, 2, 2.6, 3]:
        pagina.locator("#posicao").evaluate(
            "(el, t) => { el.value = t; el.dispatchEvent(new Event('input')) }",
            instante,
        )
        pagina.wait_for_selector("#marcar:enabled")
        tocar("marcar")
        assert pagina.locator("#marcar").is_disabled()
    assert "60,0% a 60,0%" in pagina.locator("#ciclos").inner_text()
    assert "120,0 passos/min" in pagina.locator("#ciclos").inner_text()
    foto("medicao")
    tocar("desfazer")
    assert "Simulação" not in pagina.locator("#ciclos").inner_text()
    assert pagina.locator("#soContatos").is_disabled()
    for _ in range(6):
        tocar("desfazer")
    tocar("soContatos")
    for instante in [0, 0.68, 1.32, 1.96]:
        pagina.locator("#posicao").evaluate(
            "(el, t) => { el.value = t; el.dispatchEvent(new Event('input')) }",
            instante,
        )
        pagina.wait_for_selector("#marcar:enabled")
        tocar("marcar")
    medicao = pagina.locator("#ciclos").inner_text()
    assert "183,7 passos/min" in medicao and "%" not in medicao
    assert "apoio indeterminado" in medicao
    foto("pousos")
    tocar("voltar")
    assert not pagina.locator("video").get_attribute("src")
    tocar("comparar")
    pagina.wait_for_selector("#progresso")
    assert pagina.locator("#etapa").inner_text() == "A · Atual"
    tocar("pararTeste")
    tocar("iniciar")
    pagina.wait_for_selector("#progresso")
    tocar("pararTeste")
    pagina.wait_for_selector("#aviso")
    assert "interrompido" in pagina.locator("#aviso").inner_text()
    tocar("iniciar")
    pagina.set_viewport_size({"width": 844, "height": 390})
    avancar(100)
    pagina.wait_for_selector("#aviso")
    assert "tamanho" in pagina.locator("#aviso").inner_text()
    pagina.set_viewport_size({"width": 390, "height": 844})
    tocar("fechar")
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
    avancar(100)
    foto("paisagem")
    tocar("pulo")
    pagina.wait_for_selector("#pulo[aria-pressed=true]")
    pagina.set_viewport_size({"width": 320, "height": 568})
    avancar(100)
    foto("compacto")
    assert pagina.locator("#teste").bounding_box()["width"] >= 44
    tocar("teste")
    foto("compacto-painel")
    assert pagina.locator("#laboratorio").evaluate(
        "el => el.scrollWidth <= el.clientWidth"
    )
    tocar("fechar")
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
