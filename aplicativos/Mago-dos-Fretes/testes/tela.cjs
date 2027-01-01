// O fluxo principal nos dois aplicativos, no mesmo navegador. NODE: node testes/tela.cjs [pasta das capturas]
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),path=require("path"),assert=require("assert/strict");
const raiz=path.join(__dirname,".."),fotos=process.argv[2],tipos={".html":"text/html",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".webmanifest":"application/manifest+json"};
const srv=http.createServer((q,r)=>fs.readFile(path.join(raiz,path.normalize(q.url.split("?")[0])),(e,d)=>{r.writeHead(e?404:200,{"content-type":tipos[path.extname(q.url)]||"text/plain"});r.end(d||"")}));
(async()=>{
  await new Promise(r=>srv.listen(0,r));const base=`http://localhost:${srv.address().port}/`,b=await chromium.launch();
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}),erros=[];
  const abrir=async u=>{const p=await c.newPage();p.setDefaultTimeout(4000);p.on("pageerror",e=>erros.push(e.message));p.on("console",m=>m.type()==="error"&&erros.push(m.text()));p.on("response",r=>r.status()>399&&erros.push(r.status()+" "+r.url()));p.on("dialog",d=>d.accept());await p.goto(base+u);return p};
  const foto=(p,n)=>fotos&&p.screenshot({path:path.join(fotos,n+".png"),fullPage:true}),ok=t=>console.log("ok  "+t),aviso=p=>p.locator("#aviso").textContent();
  const a=await abrir("agenciador.html"),j=await abrir("motorista.html"),ana=await abrir("motorista.html");
  await ana.selectOption("#eu","ana");await foto(a,"1-agenciador");await foto(j,"2-motorista");
  // Mínimo e erro sem perder o que foi escrito.
  await a.tap("#aba-novo");await a.tap("#publicar .cheio");assert.equal(await a.locator("[aria-invalid=true]").count(),7);
  const dia=await a.evaluate(()=>document.querySelector("[name=data]").min);
  for(const [n,v] of Object.entries({origem:"Londrina/PR",destino:"Cuiabá/MT",km:"1.000",data:dia,carga:"Peças",valor:"5.999,99"}))await a.fill(`[name=${n}]`,v);
  await a.selectOption("[name=veiculo]","carreta");await a.tap("#publicar .cheio");
  assert.match(await a.locator("#erro-valor").textContent(),/R\$\s6\.000,00/);assert.equal(await j.locator("#livres .canhoto").count(),1);await foto(a,"3-abaixo-do-minimo");ok("frete abaixo do mínimo não é publicado");
  await a.reload();await a.tap("#aba-novo");assert.equal(await a.inputValue("[name=carga]"),"Peças");ok("fechar no meio não perde o que foi escrito");
  await a.fill("[name=valor]","6.500");await c.setOffline(true);await a.tap("#publicar .cheio");assert.match(await aviso(a),/Sem internet/);await c.setOffline(false);ok("sem internet: avisa e não publica");
  await a.evaluate(()=>{const f=document.getElementById("publicar");f.requestSubmit();f.requestSubmit()});
  await j.locator('#livres [data-id="4"]').waitFor();await ana.locator('#livres [data-id="4"]').waitFor();assert.equal(await a.locator("#lista .canhoto").count(),4);ok("publicou uma vez só e apareceu para os motoristas");
  // Aceite em dois toques, com o que ele precisa saber à vista; os dois ao mesmo tempo.
  await j.tap('#livres [data-id="4"] .abrir');const t=await j.locator("#frete").textContent();for(const x of ["Londrina/PR","Cuiabá/MT","6.500,00","Carreta","1.000 km","Peças","carrega"])assert.ok(t.includes(x),x);await foto(j,"4-frete-aberto");ok("valor, rota, veículo e data aparecem antes de aceitar");
  await ana.tap('#livres [data-id="4"] .abrir');
  await Promise.all((process.env.PRIMEIRO==="ana"?[ana,j]:[j,ana]).map(p=>p.evaluate(()=>document.querySelector("[data-acao=aceitar]").click())));await a.waitForTimeout(400);
  const ficou=await Promise.all([j,ana].map(p=>p.locator('#meus [data-id="4"]').count()));assert.equal(ficou[0]+ficou[1],1);const [dono,outro]=ficou[0]?[j,ana]:[ana,j];assert.match(await aviso(outro),/primeiro|sair da lista/);assert.equal(await outro.locator('#livres [data-id="4"]').count(),0);await foto(outro,"5-outro-aceitou");ok("dois aceites ao mesmo tempo: só um fica");
  // Decisão e carimbos nos dois lados.
  assert.equal(await a.locator("#conta").textContent(),"(1)");await foto(a,"6-decidir");await a.tap("[data-acao=aprovar]");
  for(const p of ["Carregado","Entregue"]){await dono.getByRole("button",{name:"Carimbar: "+p}).tap();await a.locator(`#lista [data-id="4"] .carimbos[aria-label="Situação: ${p}"]`).waitFor()}
  await foto(dono,"7-entregue");ok("aprovar e carimbar aparecem nos dois aplicativos");
  await dono.reload();await outro.reload();assert.notEqual(await j.inputValue("#eu"),await ana.inputValue("#eu"));assert.equal(await dono.locator('#meus [data-id="4"]').count(),1);ok("fechar e abrir não perde nem duplica");
  await dono.tap('#livres [data-id="1"] .abrir');await dono.tap("[data-acao=aceitar]");await a.tap("[data-acao=recusar]");await outro.locator('#livres [data-id="1"]').waitFor();assert.equal(await dono.locator('#livres [data-id="1"]').count(),0);ok("recusado: volta para os outros, não para o mesmo");
  // Telas: nada cortado, toque de 44 pontos.
  const i=await abrir("index.html");await foto(i,"0-escolha");
  for(const largura of [320,390,430])for(const p of [a,j,i]){
    await p.setViewportSize({width:largura,height:800});for(const aba of p===a?["fretes","novo","minimos"]:[""]){if(aba)await p.tap("#aba-"+aba);
    const r=await p.evaluate(()=>({passa:document.documentElement.scrollWidth-innerWidth,pequenos:[...document.querySelectorAll("button,a,input,select")].filter(e=>e.offsetParent&&(e.offsetHeight<44||e.offsetWidth<44)).map(e=>e.textContent||e.name)}));
    assert.ok(r.passa<=0,`${largura} ${aba} passa ${r.passa}`);assert.deepEqual(r.pequenos,[])}}
  await foto(a,"8-minimos");ok("320, 390 e 430 pontos: nada cortado, toques de 44");
  assert.deepEqual(erros,[]);await b.close();srv.close();
})().catch(e=>{console.error("FALHOU",e.message);process.exit(1)});
