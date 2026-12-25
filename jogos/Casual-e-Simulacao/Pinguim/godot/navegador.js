// Somente na aba atual. Cada tentativa possui a própria captura e um prazo curto.
(() => {
  let audio, gravador, fonte, prazo, tentativa = 0;
  const voz = window.vozPinguim = {
    estado: "livre",
    cancelar() {
      tentativa++;
      clearTimeout(prazo);
      if (gravador?.state === "recording") gravador.stop();
      gravador?.stream.getTracks().forEach(t => t.stop());
      gravador = null;
      fonte?.stop();
      fonte = null;
      voz.estado = "livre";
    },
    async tocar() {
      if (voz.estado === "ouvindo") {
        gravador.stop();
        voz.estado = "preparando";
        return;
      }
      if (voz.estado !== "livre") {
        voz.cancelar();
        return;
      }
      const atual = ++tentativa;
      function erro() {
        if (atual !== tentativa) return;
        voz.cancelar();
        voz.estado = "erro";
      }
      voz.estado = "permissao";
      try {
        audio ??= new AudioContext();
        const inicio = audio.resume();
        const fluxo = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (atual !== tentativa) {
          fluxo.getTracks().forEach(t => t.stop());
          return;
        }
        try {
          gravador = new MediaRecorder(fluxo);
        } catch (e) {
          fluxo.getTracks().forEach(t => t.stop());
          throw e;
        }
        const partes = [];
        gravador.ondataavailable = e => partes.push(e.data);
        gravador.onerror = erro;
        gravador.onstop = async () => {
          fluxo.getTracks().forEach(t => t.stop());
          if (atual !== tentativa) return;
          clearTimeout(prazo);
          voz.estado = "preparando";
          try {
            const dados = await new Blob(partes).arrayBuffer();
            const fala = await audio.decodeAudioData(dados);
            await inicio;
            if (atual !== tentativa) return;
            fonte = audio.createBufferSource();
            fonte.buffer = fala;
            fonte.playbackRate.value = 1.38;
            fonte.connect(audio.destination);
            fonte.onended = () => {
              if (atual === tentativa) {
                fonte = null;
                gravador = null;
                voz.estado = "livre";
              }
            };
            voz.estado = "imitando";
            fonte.start();
          } catch { erro(); }
        };
        gravador.start();
        voz.estado = "ouvindo";
        prazo = setTimeout(() => {
          if (atual === tentativa && voz.estado === "ouvindo") voz.tocar();
        }, 4500);
      } catch { erro(); }
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) voz.cancelar();
  });
  window.addEventListener("pagehide", voz.cancelar);
})();

// O Godot instala o worker após baixar o jogo. Complete o cache já na primeira visita.
if ("serviceWorker" in navigator && "caches" in window) {
  navigator.serviceWorker.ready.then(async registro => {
    if (registro.scope !== new URL("./", location.href).href) return;
    for (const chave of await caches.keys()) {
      if (!chave.startsWith("Pinguim-sw-cache-")) continue;
      const cache = await caches.open(chave);
      if (!await cache.match("index.html")) continue;
      for (const nome of ["index.wasm", "index.pck"]) {
        if (!await cache.match(nome)) await cache.add(new Request(nome, { cache: "force-cache" }));
      }
    }
  }).catch(() => console.warn("A cópia offline de Pinguim não foi concluída."));
}
