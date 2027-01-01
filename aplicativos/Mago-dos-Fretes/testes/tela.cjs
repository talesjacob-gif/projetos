// O fluxo principal nos dois aplicativos, no mesmo navegador. node testes/tela.cjs [pasta das capturas]
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),path=require("path"),assert=require("assert/strict");
const raiz=path.join(__dirname,".."),fotos=process.argv[2],tipos={".html":"text/html",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".woff2":"font/woff2",".mp3":"audio/mpeg",".webmanifest":"application/manifest+json"};
const srv=http.createServer((q,r)=>fs.readFile(path.join(raiz,path.normalize(q.url.split("?")[0])),(e,d)=>{r.writeHead(e?404:200,{"content-type":tipos[path.extname(q.url)]||"text/plain"});r.end(d||"")}));
const ok=t=>console.log("ok  "+t),erros=[];let base,b;
async function mesa(largura=390,altura=844){
  const c=await b.newContext({viewport:{width:largura,height:altura},deviceScaleFactor:fotos?2:1,hasTouch:true,isMobile:true,locale:"pt-BR"});await c.clock.install({time:new Date(2027,0,4,9)});
  c.abrir=async(u,eu)=>{const p=await c.newPage();p.setDefaultTimeout(5000);p.on("pageerror",e=>erros.push(e.message));p.on("console",m=>m.type()==="error"&&erros.push(m.text()));p.on("response",r=>r.status()>399&&erros.push(r.status()+" "+r.url()));p.on("dialog",d=>d.accept());await p.goto(base+u);if(eu)await p.selectOption("#eu",eu);return p};
  c.publicar=async(a,m={})=>{await a.tap("#aba-novo");await a.tap("#exemplo");for(const k in m)await a.fill(`[name=${k}]`,m[k]);await a.tap("#publicar .acao")};
  return c;
}
const foto=(p,n,t=true)=>fotos&&p.screenshot({path:path.join(fotos,n+".png"),fullPage:t}),aviso=p=>p.locator("#aviso").textContent(),toca=p=>p.locator("#chamada[open]"),quieto=async p=>{await p.waitForTimeout(1300);assert.equal(await toca(p).count(),0)};

async function fluxo(){
  const c=await mesa(),a=await c.abrir("agenciador.html"),j=await c.abrir("motorista.html","joao"),ana=await c.abrir("motorista.html","ana"),rui=await c.abrir("motorista.html","rui"),maria=await c.abrir("motorista.html","maria");
  await foto(a,"1-agenciador");await foto(j,"2-motorista");await a.tap("#aba-novo");await foto(a,"3-publicar");
  await c.publicar(a);for(const p of [j,ana])await toca(p).waitFor();await quieto(rui);await quieto(maria);
  const t=await j.locator("#chamada").textContent();for(const x of ["Ribeirão Preto/SP","Goiânia/GO","5.200,00","Carreta","Açúcar","Carrega","da coleta"])assert.ok(t.includes(x),x);
  const alto=await j.locator("#ch-aceitar").boundingBox();assert.ok(alto.height>=70&&alto.y+alto.height<844);
  assert.match(await a.locator("#fila").textContent(),/Ana Modelo.*João Teste.*Carlos Prova/s);await foto(j,"4-tocando",false);await foto(a,"5-chamando");ok("publicou: toca só nos 3 mais indicados, com valor, rota, veículo e data");
  // Os dois aceitam no mesmo instante.
  await Promise.all([j,ana].map(p=>p.evaluate(()=>document.getElementById("ch-aceitar").click())));await j.waitForTimeout(1900);
  const ficou=await Promise.all([j,ana].map(p=>p.locator('#anda [data-id="17"]').count()));assert.equal(ficou[0]+ficou[1],1);const [dono,outro]=ficou[0]?[j,ana]:[ana,j];assert.match(await aviso(outro),/primeiro/);await quieto(outro);await quieto(dono);ok("dois aceites ao mesmo tempo: só um fica, e o outro lê o motivo");
  assert.match(await a.locator("#situacao").textContent(),/aceitou/);await foto(a,"6-decidir");await a.tap("#detalhe [data-acao=aprovar]");await dono.locator('#anda [data-id="17"] [data-acao=carimbar]').waitFor();await dono.waitForTimeout(1300);
  for(const [n,p] of [[3,"Carregado"],[4,"Entregue"]]){await dono.getByRole("button",{name:"Carimbar: "+p}).tap();await dono.waitForTimeout(1500);await a.locator(`#frete .marca.feita[data-passo="${n}"]`).waitFor();if(n===3)await foto(dono,"7-carregado")}
  assert.equal(await dono.locator('#fim [data-id="17"]').count(),1);assert.match(await dono.locator("#onde").textContent(),/Goiânia/);ok("aprovar e carimbar aparecem nos dois; entregue, ele passa a estar no destino");
  await dono.reload();assert.equal(await dono.locator('#fim [data-id="17"]').count(),1);assert.equal(await a.evaluate(()=>JSON.parse(localStorage["mago-dos-fretes-demo-1"]).fretes.length),17);ok("fechar e abrir não perde nem duplica");await c.close();
}
async function ondas(){
  const c=await mesa(),a=await c.abrir("agenciador.html"),j=await c.abrir("motorista.html","joao"),rui=await c.abrir("motorista.html","rui"),ana=await c.abrir("motorista.html","ana");
  await ana.tap("#ligado");await ana.locator("#ligado[aria-checked=false]").waitFor();
  await c.publicar(a);await toca(j).waitFor();await quieto(ana);ok("indisponível não toca");
  await j.tap("[data-acao=passar]");await quieto(j);assert.equal(await j.locator('#livres [data-id="17"]').count(),1);await a.locator("#fila i").waitFor();await quieto(rui);ok("agora não: para de tocar e o frete continua na lista");
  await c.clock.fastForward(61000);await toca(rui).waitFor();await quieto(j);await c.clock.fastForward(61000);await rui.waitForFunction(()=>!document.getElementById("chamada").open);assert.match(await aviso(rui),/tempo acabou/);assert.match(await a.locator("#situacao").textContent(),/Aberto para todos/);ok("sem resposta: chama os próximos e depois abre para todos");
  // Aceite pela lista, recusa e nova chamada sem o recusado.
  await rui.tap('#livres [data-id="17"] .linha');await foto(rui,"8-frete-aberto");await rui.tap("#aceitar");await rui.locator('#anda [data-id="17"]').waitFor();
  await a.tap("#detalhe [data-acao=recusar]");await toca(j).waitFor();assert.equal(await rui.locator('#livres [data-id="17"]').count(),0);assert.match(await rui.locator("#fim").textContent(),/não aprovou/);ok("dois toques pela lista; recusado, chama os outros e não o mesmo");
  await a.tap("#detalhe [data-acao=retirar]");await j.waitForFunction(()=>!document.getElementById("chamada").open);assert.match(await aviso(j),/retirado/);ok("retirado: para de tocar e diz o motivo");await c.close();
}
async function formulario(){
  const c=await mesa(),a=await c.abrir("agenciador.html"),n=()=>a.evaluate(()=>JSON.parse(localStorage["mago-dos-fretes-demo-1"]).fretes.length);
  await a.tap("#aba-novo");await a.tap("#publicar .acao");assert.equal(await a.locator("[aria-invalid=true]").count(),7);await foto(a,"9-erros");
  await a.fill("[name=origem]","londrina");await a.fill("[name=destino]","Cuiabá");const km=await a.inputValue("[name=km]");assert.match(km,/^1\.\d{3}$/);
  await a.fill("[name=km]","1.000");await a.fill("[name=data]","2027-01-08");await a.fill("[name=carga]","Peças");await a.fill("[name=valor]","5.999,99");await a.selectOption("[name=veiculo]","carreta");await a.tap("#publicar .acao");
  assert.match(await a.locator("#erro-valor").textContent(),/R\$\s6\.000,00/);assert.equal(await n(),16);ok("frete abaixo do mínimo não é publicado; a distância entra sozinha");
  await a.reload();await a.tap("#aba-novo");assert.equal(await a.inputValue("[name=carga]"),"Peças");ok("fechar no meio não perde o que foi escrito");
  await a.fill("[name=valor]","6.500");await c.setOffline(true);await a.tap("#publicar .acao");assert.match(await aviso(a),/Sem internet/);assert.equal(await n(),16);await c.setOffline(false);ok("sem internet: avisa e não publica");
  await a.evaluate(()=>{const f=document.getElementById("publicar");f.requestSubmit();f.requestSubmit()});await a.locator("#detalhe .bilhete").waitFor();assert.equal(await n(),17);ok("toque repetido publica uma vez só");
  await a.tap("#detalhe [data-acao=repetir]");assert.equal(await a.inputValue("[name=origem]"),"Londrina/PR");assert.equal(await a.inputValue("[name=data]"),"");await a.fill("[name=data]","2027-01-09");await a.tap("#publicar .acao");await a.locator("#detalhe .bilhete").waitFor();assert.equal(await n(),18);ok("repetir frete só pede a data");
  await a.tap("#voltar");await a.fill("#busca","calcados");assert.equal(await a.locator("#lista .tira").count(),1);await a.fill("#busca","zzz");assert.match(await a.locator("#lista").textContent(),/Nada com esse nome/);await a.fill("#busca","");ok("procurar acha sem acento e explica quando não acha");await c.close();
}
async function medidas(largura){
  const c=await mesa(largura,largura===320?568:700),a=await c.abrir("agenciador.html"),j=await c.abrir("motorista.html","joao"),i=await c.abrir("index.html");if(largura===390)await foto(i,"0-escolha");
  const medir=async(p,q)=>{const r=await p.evaluate(()=>({passa:Math.max(document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll("dialog[open]")].map(d=>d.scrollWidth-innerWidth)),pequenos:[...document.querySelectorAll("button,a,input,select,summary")].filter(e=>e.offsetParent&&(e.offsetHeight<44||e.offsetWidth<44)).map(e=>e.textContent||e.name||e.id),cortados:[...document.querySelectorAll(".origem,.destino,.valor .maquina,.preco")].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)}));
    assert.ok(r.passa<=0,`${largura} ${q} passa ${r.passa}`);assert.deepEqual([q,r.pequenos,r.cortados],[q,[],[]])};
  await medir(i,"escolha");for(const aba of ["fretes","novo","minimos"]){await a.tap("#aba-"+aba);await medir(a,aba);if(aba==="minimos"&&largura===390)await foto(a,"10-minimos")}
  await medir(j,"lista");await j.tap("[data-acao=todos]");await medir(j,"lista inteira");
  await c.publicar(a,{origem:"São José do Rio Preto/SP",destino:"Vitória da Conquista/BA",km:"1.400",valor:"10.800",data:"2027-01-08"});await a.locator("#detalhe .bilhete").waitFor();await medir(a,"detalhe");
  const quem=await a.evaluate(()=>JSON.parse(localStorage["mago-dos-fretes-demo-1"]).fretes.at(-1).fila[0].id);await j.selectOption("#eu",quem);await toca(j).waitFor();await medir(j,"chamada");await foto(j,`chamada-${largura}`,false);
  const v=await j.evaluate(()=>{const p=document.querySelector("#chamada .pe").getBoundingClientRect(),x=document.querySelector("#ch-frete .valor").getBoundingClientRect();return [Math.round(x.bottom),Math.round(p.top)]});console.log("    "+largura,"valor termina em",v[0],"e os botões começam em",v[1]);if(largura>320)assert.ok(v[0]<=v[1]);
  await c.close();
}
(async()=>{
  await new Promise(r=>srv.listen(0,r));base=`http://localhost:${srv.address().port}/`;b=await chromium.launch();
  const r=await Promise.allSettled([fluxo(),ondas(),formulario(),...[320,390,430].map(medidas)]);await b.close();srv.close();
  const f=r.filter(x=>x.status==="rejected");for(const x of f)console.error("FALHOU",x.reason.stack.split("\n").slice(0,12).join("\n"));
  assert.deepEqual(erros,[]);if(f.length)process.exit(1);ok("320, 390 e 430 pontos: nada cortado, toques de 44");
})().catch(e=>{console.error("FALHOU",e.message);process.exit(1)});
