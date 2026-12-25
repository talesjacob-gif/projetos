// A frase é descartada após a imitação. Só "Ensinar meu nome" persiste áudio.
(() => {
  const chave = "pinguim.112.nome";
  const progresso = "pinguim.112.cuidados";
  const sensor = "pinguim.112.inclinar";
  let cores, audio, gravador, fonte, prazo, tentativa = 0;
  let armado = true, ativo = false, ensinando = false;
  const painel = document.createElement("dialog");
  painel.id = "pinguim";
  painel.setAttribute("aria-labelledby", "titulo");
  document.body.append(painel);
  const estilo = document.createElement("style");
  estilo.textContent = `
    #pinguim{text-align:left;box-sizing:border-box;width:min(91vw,410px);max-height:87vh;max-height:87dvh;overflow:auto;
      padding:22px;border:1px solid #ffffff26;border-radius:30px;background:#06231c;color:white;
      box-shadow:0 24px 90px #021e25a6;font:16px/1.35 system-ui,sans-serif;touch-action:pan-y}
    #pinguim::backdrop{background:#03142991;backdrop-filter:blur(5px)}
    #pinguim h2{font-size:24px;font-weight:800;margin:0}
    #pinguim h3{font-size:18px;margin:18px 0 4px}
    #pinguim .linha,#pinguim label{display:flex;align-items:center;justify-content:space-between;gap:8px}
    #pinguim p{margin:8px 0 12px;font-size:15px;color:#c7e5db}
    #pinguim section{background:#11392f;border-radius:19px;padding:15px;margin-top:16px}
    #pinguim section h3{margin:0}
    #pinguim label{min-height:52px;border-bottom:1px solid #ffffff20;font-weight:600;cursor:pointer}
    #pinguim button{border:0;border-radius:16px;cursor:pointer;color:#eafff8;background:#205144;
      font:700 16px system-ui;min-width:44px;min-height:46px;padding:10px 14px;touch-action:manipulation}
    #pinguim #fechar{font-size:24px;line-height:1;padding:0;border-radius:50%;background:#11392f}
    #pinguim #ensinar{background:#3ee6a8;color:#06231c;flex:1}
    #pinguim input{appearance:none;width:46px;height:27px;border-radius:18px;background:#45655e;cursor:pointer}
    #pinguim input:checked{background:#0a7a55}
    #pinguim input:before{content:"";display:block;margin:3px;width:21px;height:21px;border-radius:50%;background:white}
    #pinguim input:checked:before{transform:translateX(19px);background:#3ee6a8}
    #pinguim .galeria{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 6px}
    #pinguim .galeria div{text-align:center;background:#11392f;border-radius:16px;padding:10px 0}
    #pinguim small{display:block;color:#c7e5db;font-size:13px}
    #pinguim .feito,#pinguim strong{color:#3ee6a8}
    #pinguim .marcas{display:flex;gap:6px;flex-wrap:wrap;font-size:14px;font-weight:bold}
    #pinguim .marcas span{padding:5px 8px;border-radius:12px;background:#06231c}
    #pinguim #aviso:empty{display:none}
  `;
  document.head.append(estilo);
  const el = id => painel.querySelector("#" + id);
  const ler = id => {
    try { return localStorage.getItem(id); } catch { return null; }
  };
  function aviso(msg) {
    if (el("aviso")) el("aviso").textContent = msg;
  }
  function botaoNome() {
    if (!el("ensinar")) return;
    el("ensinar").textContent = ensinando ? "Parar" : (ler(chave) ? "Gravar de novo" : "Ensinar meu nome");
    el("apagar").hidden = !ler(chave) || ensinando;
  }
  function ouvir(fala, atual) {
    fonte = audio.createBufferSource();
    fonte.buffer = fala;
    fonte.playbackRate.value = 1.38;
    fonte.connect(audio.destination);
    fonte.onended = () => {
      if (atual !== tentativa) return;
      fonte = null;
      voz.estado = "livre";
    };
    voz.estado = "imitando";
    fonte.start();
  }
  async function capturar(nome) {
    if (voz.estado === "ouvindo") {
      gravador.stop();
      voz.estado = "preparando";
      return;
    }
    if (voz.estado !== "livre") {
      voz.cancelar();
      return;
    }
    voz.saudacao = false;
    ensinando = nome;
    const atual = ++tentativa;
    function erro() {
      if (atual !== tentativa) return;
      voz.cancelar();
      if (nome) aviso("Confira a permissão do microfone e tente novamente.");
      else voz.estado = "erro";
    }
    voz.estado = "permissao";
    try {
      audio ??= new AudioContext();
      const inicio = audio.resume();
      const fluxo = await navigator.mediaDevices.getUserMedia({audio:true});
      if (atual !== tentativa) {
        fluxo.getTracks().forEach(t => t.stop());
        return;
      }
      try { gravador = new MediaRecorder(fluxo); }
      catch (e) {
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
        gravador = null;
        voz.estado = "preparando";
        try {
          const dados = await new Blob(partes).arrayBuffer();
          const fala = await audio.decodeAudioData(dados.slice(0));
          await inicio;
          if (atual !== tentativa) return;
          if (nome) {
            let binario = "";
            for (const n of new Uint8Array(dados)) binario += String.fromCharCode(n);
            try {
              localStorage.setItem(chave,btoa(binario));
              aviso("Aprendeu! Ele vai chamar você ao entrar.");
            } catch { aviso("O navegador não conseguiu guardar seu nome."); }
            ensinando = false;
            botaoNome();
          }
          if (voz.som) ouvir(fala,atual);
          else voz.estado = "livre";
        } catch { erro(); }
      };
      gravador.start();
      voz.estado = "ouvindo";
      if (nome) {
        aviso("Diga seu nome agora.");
        botaoNome();
      }
      prazo = setTimeout(() => {
        if (atual === tentativa && voz.estado === "ouvindo") capturar(nome);
      },nome ? 2000 : 4500);
    } catch { erro(); }
  }

  function inclinacao(e) {
    if (e.gamma == null || voz.aberto || document.hidden) return;
    if (Math.abs(e.gamma) < 11) armado = true;
    if (armado && Math.abs(e.gamma) > 31) {
      voz.inclinou = true;
      armado = false;
    }
  }
  function monitorar(valor) {
    ativo = valor;
    if (ativo) window.addEventListener("deviceorientation",inclinacao);
    else window.removeEventListener("deviceorientation",inclinacao);
    try { localStorage.setItem(sensor,ativo ? "1" : "0"); } catch {}
  }
  function ajustes() {
    const opcao = (id, titulo, valor) =>
      `<label>${titulo}<input id="${id}" type="checkbox" ${valor ? "checked" : ""}></label>`;
    painel.insertAdjacentHTML("beforeend",`
      ${opcao("musica","Música da aurora",voz.musica)}
      ${opcao("crescer","Troca de plumagem",voz.crescer)}
      ${opcao("inclinar","Brincar ao inclinar",ativo)}
      <p id="sensor">Incline para o lado ou deslize o dedo na tela.</p>
      <section><h3>Seu nome</h3>
      <p>Grave até 2 segundos. O nome fica só neste navegador e toca no primeiro toque ao abrir. As outras falas são descartadas.</p>
      <div class="linha"><button id="ensinar"></button><button id="apagar">Apagar</button></div>
      <p id="aviso" role="status"></p></section>
      <h3>Experimente</h3>
      <p>Faça carinho na cabeça, cócegas na barriga ou toque no bico e nas bochechas. Toque na neve para ver como ele anda.</p>`);
    botaoNome();
    el("ensinar").onclick = () => capturar(true);
    el("apagar").onclick = () => {
      voz.cancelar();
      try { localStorage.removeItem(chave); } catch {}
      botaoNome();
      aviso(ler(chave) ? "O navegador não conseguiu apagar o nome." : "Nome apagado.");
    };
    el("musica").onchange = e => { voz.musica = e.target.checked; };
    el("crescer").onchange = e => { voz.crescer = e.target.checked; };
    el("inclinar").onchange = async e => {
      const input = e.target;
      if (!input.checked) return monitorar(false);
      try {
        if (!window.DeviceOrientationEvent) throw Error();
        if (DeviceOrientationEvent.requestPermission &&
            await DeviceOrientationEvent.requestPermission() !== "granted") throw Error();
        monitorar(true);
      } catch {
        input.checked = false;
        if (el("sensor")) el("sensor").textContent = "Sensor indisponível. Deslize para brincar.";
      }
    };
  }

  function colecao(datas,feitos) {
    const cuidados = {peixe:"Peixe",banho:"Banho",dormir:"Sono",brincar:"Brincar"};
    const nomes = ["Mel","Maré","Jade","Aurora","Coral","Lua","Âmbar","Céu","Gelo"];
    const meta = [3,7,14].find(n => n > datas.length);
    const fase = ["Filhote","Primeiras penas","Juvenil","Plumagem adulta"][[3,7,14].filter(n=>n<=datas.length).length];
    painel.insertAdjacentHTML("beforeend",`<section>
      <h3>${feitos.length >= 3 ? "Presente de hoje recebido!" : "Três cuidados por dia"}</h3>
      <p>${feitos.length >= 3 ? "Amanhã tem outra pedrinha." : "Escolha três cuidados diferentes para ganhar uma pedrinha."}</p>
      <div class="marcas">${Object.entries(cuidados).map(([k,v]) =>
        feitos.includes(k) ? `<span class="feito">✓ ${v}</span>` : `<span>${v}</span>`).join("")}</div></section>
      <h3>${voz.crescer ? fase : "Troca de plumagem desativada"}</h3>
      <p>${voz.crescer && meta ? "Próxima mudança com "+meta+" pedrinhas. " : ""}Você pode voltar à plumagem de filhote nos ajustes.</p>
      <h3>Coleção · ${datas.length}</h3><div class="galeria"></div>`);
    const grade = painel.querySelector(".galeria");
    for (let i=datas.length-1;i>=0;i--) {
      const k = i%nomes.length;
      const pedra = document.createElement("div");
      pedra.innerHTML = `<svg width="58" height="47" viewBox="0 0 48 42" aria-hidden="true">
        <path fill="#${cores[k]}" d="M3 26L14 10L28 7L40 15L45 28L32 37L11 35Z"/>
        <path fill="#0003" d="M3 26L22 23L40 15L45 28L32 37L11 35Z"/>
        <path stroke="white" stroke-linecap="round" stroke-width="3" fill="none" d="M15 17L20 13L26 12"/></svg>
        <br><b>${nomes[k]}</b><small></small>`;
      pedra.querySelector("small").textContent = datas[i] ? datas[i].split("-").reverse().join("/") : "Primeiros dias";
      grade.append(pedra);
    }
  }

  const voz = window.vozPinguim = {
    estado:"livre",aberto:false,inclinou:false,saudacao:false,dormindo:false,
    lerProgresso() { return ler(progresso) ?? ""; },
    guardarProgresso(texto) {
      try { localStorage.setItem(progresso,texto); }
      catch { try { localStorage.removeItem(progresso); } catch {} }
    },
    iniciar(musica,crescer,som,paleta) {
      cores = JSON.parse(paleta);
      Object.assign(voz,{musica,crescer,som});
      if (ler(sensor) === "1" && window.DeviceOrientationEvent) {
        if (!DeviceOrientationEvent.requestPermission) monitorar(true);
        else {
          // Safari exige um gesto real para retomar o sensor autorizado.
          document.addEventListener("pointerup",async () => {
            if (ler(sensor) !== "1" || ativo) return;
            try { monitorar(await DeviceOrientationEvent.requestPermission() === "granted"); }
            catch { monitorar(false); }
            if (el("inclinar")) el("inclinar").checked = ativo;
          },{once:true,capture:true});
        }
      }
      if (!som || !ler(chave)) return;
      document.addEventListener("pointerup",async () => {
        try {
          audio ??= new AudioContext();
          await audio.resume();
          const bytes = Uint8Array.from(atob(ler(chave)),c=>c.charCodeAt(0));
          const fala = await audio.decodeAudioData(bytes.buffer);
          setTimeout(() => {
            if (voz.som && voz.estado === "livre" && !voz.aberto && !voz.dormindo && !document.hidden && ler(chave)) {
              voz.saudacao = true;
              ouvir(fala,++tentativa);
            }
          },720);
        } catch { /* O jogo continua se o Safari bloquear o áudio. */ }
      },{once:true,capture:true});
    },
    abrir(tipo,datas,feitos) {
      const opcoes = tipo === "ajustes";
      painel.innerHTML = `<div class="linha"><h2 id="titulo">${opcoes ? "Ajustes" : "Pedrinhas"}</h2>
        <button id="fechar" aria-label="Fechar">×</button></div>`;
      if (opcoes) ajustes();
      else colecao(JSON.parse(datas),JSON.parse(feitos));
      el("fechar").onclick = () => painel.close();
      voz.aberto = true;
      painel.showModal();
      painel.scrollTop = 0;
    },
    tocar() { capturar(false); },
    cancelar() {
      tentativa++;
      clearTimeout(prazo);
      if (gravador?.state === "recording") gravador.stop();
      gravador?.stream.getTracks().forEach(t => t.stop());
      gravador = null;
      fonte?.stop();
      fonte = null;
      ensinando = false;
      botaoNome();
      voz.estado = "livre";
    }
  };
  painel.onclose = () => {
    voz.cancelar();
    voz.aberto = false;
    document.querySelector("canvas")?.focus();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      voz.cancelar();
      aviso("");
    }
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
