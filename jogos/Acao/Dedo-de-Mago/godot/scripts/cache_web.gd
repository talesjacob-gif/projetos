extends RefCounted

# Na primeira visita o worker do Godot é instalado depois do download do jogo.
# Completa somente o cache desta página, aproveitando a cópia HTTP já baixada.
static func preparar() -> void:
	JavaScriptBridge.eval("""
	(async () => {
		if (!navigator.serviceWorker || !window.caches || navigator.serviceWorker.controller) return;
		const registro = await navigator.serviceWorker.ready;
		if (registro.scope !== new URL('.', location.href).href) return;
		for (const nome of await caches.keys()) {
			if (!nome.startsWith('Dedo-de-Mago-sw-cache-')) continue;
			const cache = await caches.open(nome);
			if (!await cache.match('index.html')) continue;
			for (const arquivo of ['index.pck', 'index.wasm']) {
				if (!await cache.match(arquivo)) {
					await cache.add(new Request(arquivo, {cache: 'force-cache'}));
				}
			}
		}
	})().catch(() => console.warn('Cache offline incompleto. Reabra o jogo com conexão.'));
	""")
