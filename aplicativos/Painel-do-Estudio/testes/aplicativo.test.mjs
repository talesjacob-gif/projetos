// O Painel inteiro num navegador de verdade, com GitHub simulado e dados fictícios. Nada aqui toca no GitHub real.
// Cada caso saiu de um parecer de Qualidade da issue 166. Precisa do Playwright com o Chromium.
// Uso: node --test aplicativos/Painel-do-Estudio/testes/aplicativo.test.mjs
// PAINEL_HTML=/caminho/index.html confere outra versão do aplicativo.
import {describe,it,before,after} from "node:test";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {ETAPAS,PARTES,item,ler,texto,registrarAndamento} from "../automacao/registrar.mjs";

const {chromium}=createRequire(import.meta.url)("playwright");
// A espera de conferência do GitHub é encurtada só aqui, para o teste não demorar.
const original=readFileSync(process.env.PAINEL_HTML||new URL("../index.html",import.meta.url),"utf8"),html=original.replace("const CONFERE=2000;","const CONFERE=60;");
assert.notEqual(html,original,"Não achei a espera de conferência no index.html.");
const TIPO="Aplicativo",A="a".repeat(40)+"/x/lua.png",B="b".repeat(40)+"/x/lua.png",C="c".repeat(40)+"/x/sol.png",D="d".repeat(40)+"/x/lua.png";
const IDENTIDADE=["Visual","Identidade aplicada em todas as telas"],PROGRAMAR=["Programação das funções e dados","Programar o que foi definido na Pré-produção"],CAMINHOS=["Telas e identidade visual","Três caminhos para o visual e o ícone, para o Tales escolher"];
const PIXEL=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==","base64");

let servidor,porta,navegador;
before(async()=>{
  servidor=createServer((q,r)=>{r.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});r.end(html)});
  await new Promise(r=>servidor.listen(0,r));porta=servidor.address().port;navegador=await chromium.launch();
});
after(async()=>{await navegador?.close();servidor?.close()});

// Um GitHub de mentira com um projeto, o 900. "muda" prepara o planejamento que já está salvo.
async function abrir(t,{etapa=2,muda=()=>{},chave=true,corpo="### Categoria\n\nAplicativos\n",largura=390,publicados=[]}={}){
  const plano={tipo:TIPO,etapa,itens:{},aprovacoes:[],reprovacoes:[]};
  for(let e=0;e<etapa;e++)plano.aprovacoes.push({etapa:e,data:"01/01/2027"});
  muda(plano);
  let relogio=Date.parse("2027-01-01T10:00:00Z");const agora=()=>new Date(relogio+=1000).toISOString().replace(".000","");
  const gh={escritas:[],antesDeGravar:null,
    comentario:{id:1,author_association:"OWNER",body:texto(plano),updated_at:agora()},
    lido:()=>ler(gh.comentario),
    peca:([parte,nome],n,e=2)=>gh.lido().itens[[e,parte,nome].join("|")]?.material?.find(m=>m.nome===n),
    item:([parte,nome],e=2)=>gh.lido().itens[[e,parte,nome].join("|")],
    gravar(body){gh.comentario={...gh.comentario,body,updated_at:agora()}},
    // O que uma IA publica passa pela automação de verdade.
    andamento({itens={},material=[]}){gh.gravar(texto(registrarAndamento({...gh.lido(),tipo:TIPO},{quem:"Claude",etapa:gh.lido().etapa,itens,material},TIPO,"02/01/2027")))}};
  const contexto=await navegador.newContext({viewport:{width:largura,height:844},hasTouch:true,isMobile:true,serviceWorkers:"block",reducedMotion:"reduce"});
  t.after(()=>contexto.close());
  const json=(rota,dado,status=200)=>rota.fulfill({status,contentType:"application/json",headers:{"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"*"},body:JSON.stringify(dado)});
  const issue={number:900,title:"Projeto-Teste",state:"open",author_association:"OWNER",html_url:"https://github.com/talesjacob-gif/projetos/issues/900",body:corpo};
  await contexto.route(u=>u.hostname!=="localhost",async rota=>{
    const q=rota.request(),u=new URL(q.url()),c=u.pathname.replace("/repos/talesjacob-gif/projetos","");
    if(q.method()==="OPTIONS")return json(rota,{});
    if(u.hostname==="raw.githubusercontent.com"||publicados.some(x=>u.pathname.endsWith("/Projeto-Teste/"+x)))return rota.fulfill({contentType:"image/png",body:PIXEL});
    if(u.hostname!=="api.github.com")return u.pathname.endsWith(".json")?json(rota,u.pathname.endsWith("previas.json")?{}:[]):rota.fulfill({status:404,headers:{"Access-Control-Allow-Origin":"*"}});
    if(u.pathname==="/user")return json(rota,{login:"talesjacob-gif"});
    if(c==="/issues")return json(rota,[issue]);
    if(c==="/issues/900")return json(rota,issue);
    if(c==="/issues/900/comments")return json(rota,[gh.comentario]);
    if(c==="/issues/comments/1"){
      if(q.method()!=="PATCH")return json(rota,gh.comentario);
      const body=JSON.parse(q.postData()).body,como=await gh.antesDeGravar?.();
      if(como==="recusar")return json(rota,{},403);
      gh.escritas.push(body);gh.gravar(body);
      return como==="perder a resposta"?rota.abort():json(rota,gh.comentario);
    }
    return json(rota,[]);
  });
  if(chave)await contexto.addInitScript(()=>localStorage.setItem("painel-estudio-chave","chave-ficticia"));
  const tela={gh,contexto};
  tela.carregar=async()=>{
    await tela.pagina?.close();const g=tela.pagina=await contexto.newPage();tela.perguntas=[];tela.responder=true;
    g.on("dialog",d=>{tela.perguntas.push(d.message());tela.responder?d.accept():d.dismiss()});
    g.setDefaultTimeout(15000);await g.goto(`http://localhost:${porta}/`);
    await g.locator('[data-foco="projeto i900"]').click();await tela.parado();
  };
  // Espera a conferência com o GitHub terminar.
  tela.parado=()=>tela.pagina.waitForFunction(()=>rodando===null&&!atual?.enviando);
  tela.sincronizar=async()=>{await tela.pagina.evaluate(()=>sincronizar());await tela.parado()};
  tela.ir=async([parte],e=2)=>{const k=PARTES[TIPO][e].findIndex(x=>x.nome===parte);await tela.pagina.evaluate(([e,parte])=>projeto(atual,e,{parte}),[e,parte]);tela.folha=tela.pagina.locator("#rolo > .folha").nth(k);await tela.folha.waitFor()};
  tela.item=([,nome])=>tela.folha.locator(".item").filter({has:tela.pagina.getByRole("textbox",{name:nome,exact:true})});
  tela.nota=onde=>tela.item(onde).getByRole("textbox",{name:onde[1],exact:true});
  tela.peca=(onde,nome)=>tela.item(onde).locator(".peca").filter({has:tela.pagina.locator("strong",{hasText:new RegExp(`^${nome}$`)})});
  tela.mostrar=async(onde,nome)=>{const c=tela.peca(onde,nome).locator("button.nomePeca");if(await c.getAttribute("aria-expanded")!=="true")await c.click()};
  tela.toque=(onde,nome,b)=>tela.peca(onde,nome).getByRole("button",{name:b,exact:true}).click();
  tela.oQueMudar=(onde,nome)=>tela.peca(onde,nome).getByLabel("O que mudar");
  tela.barra=()=>tela.pagina.locator("#avisoBarra");
  tela.diz=t=>tela.pagina.waitForFunction(t=>document.getElementById("avisoBarra").textContent.startsWith(t),t);
  tela.salvar=async(m="Salvo no GitHub.")=>{await tela.pagina.locator("#barra .salvar").click();await tela.diz(m)};
  tela.reabrir=async(onde,e)=>{await tela.carregar();await tela.ir(onde,e)};
  await tela.carregar();return tela;
}
// Prepara um item com as peças dadas: [nome, arquivo, decisão, pedido].
const com=([parte,nome],situacao,lista=[],nota="",e=2)=>p=>{Object.assign(item(p,e,parte,nome),{situacao,nota,...lista.length&&{material:lista.map(([nome,arquivo,decisao,pedido])=>({nome,arquivo,...decisao&&{decisao},...pedido&&{pedido}}))}})};
const juntos=(...l)=>p=>l.forEach(f=>f(p));
const tudoPronto=e=>p=>{for(const x of PARTES[TIPO][e])for(const n of x.itens){const d=item(p,e,x.nome,n);if(d.situacao==="A fazer")d.situacao="Pronto"}};
const testando=(onde,...m)=>({itens:{[onde[1]]:{parte:onde[0],situacao:"Testando",motivo:"Para ver."}},material:m.map(([nome,arquivo,quando=""])=>({parte:onde[0],item:onde[1],nome,arquivo,quando}))});
// Uma gravação que só continua quando o teste deixar.
const segurar=gh=>{let soltar,chegou;const espera=new Promise(r=>{soltar=r}),veio=new Promise(r=>{chegou=r});gh.antesDeGravar=async()=>{gh.antesDeGravar=null;chegou();return espera};return {soltar,veio}};
const semTexto=(gh,t)=>{for(const b of gh.escritas)for(const d of Object.values(ler({body:b}).itens))assert.ok(!JSON.stringify(d).includes(t),`"${t}" foi para a issue pública`)};

describe("Sexto parecer",{concurrency:4},()=>{
  for(const [caso,reabre] of [["com o Painel aberto",false],["fechando o Painel antes",true]])
  it("rascunho não vai junto com o Gostei quando a peça é refeita, "+caso,async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Rascunho A");
    gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();if(reabre)await a.reabrir(IDENTIDADE);
    assert.equal(gh.escritas.length,0);
    // O que ele escreveu não se perde, mas aparece como não enviado.
    await a.peca(IDENTIDADE,"Lua").getByText("Você escreveu para outra versão e não enviou: Rascunho A").waitFor();
    assert.equal(await a.peca(IDENTIDADE,"Lua").getByText("Você tinha pedido").isVisible(),false);
    await a.toque(IDENTIDADE,"Lua","Gostei");await a.salvar();
    assert.deepEqual([gh.peca(IDENTIDADE,"Lua").arquivo,gh.peca(IDENTIDADE,"Lua").decisao,gh.peca(IDENTIDADE,"Lua").pedido||""],[B,"gostei",""]);semTexto(gh,"Rascunho A");
    await a.reabrir(IDENTIDADE);assert.equal(await a.pagina.evaluate(()=>atual.pendente),false);
    assert.equal(await a.pagina.evaluate(()=>JSON.stringify(localStorage).includes("Rascunho A")),false);
  });
  it("o pedido já enviado continua no histórico da peça refeita, e o rascunho fica à parte",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Fazendo",[["Lua",A,"mudar","Mais luz"]])}),{gh}=a;await a.ir(IDENTIDADE);
    await a.oQueMudar(IDENTIDADE,"Lua").fill("Mais luz e cor");
    gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();
    await a.peca(IDENTIDADE,"Lua").getByText("Você tinha pedido: Mais luz",{exact:true}).waitFor();
    await a.toque(IDENTIDADE,"Lua","Gostei");await a.salvar();
    assert.equal(gh.peca(IDENTIDADE,"Lua").pedido,"Mais luz");semTexto(gh,"e cor");
  });
  it("o rascunho da versão anterior só é enviado se ele tocar em Usar este texto",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Rascunho A");
    gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();
    await a.toque(IDENTIDADE,"Lua","Usar este texto");assert.equal(await a.oQueMudar(IDENTIDADE,"Lua").inputValue(),"Rascunho A");
    await a.salvar();assert.deepEqual([gh.peca(IDENTIDADE,"Lua").decisao,gh.peca(IDENTIDADE,"Lua").pedido,gh.item(IDENTIDADE).situacao],["mudar","Rascunho A","Fazendo"]);
  });
  it("etapa aprovada: a situação e a decisão já tomada ficam presas, e só a peça por ver pode ser decidida",async t=>{
    const a=await abrir(t,{etapa:3,muda:juntos(com(IDENTIDADE,"Pronto",[["Lua",A,"gostei"],["Sol",C]]),tudoPronto(2))}),{gh}=a;await a.ir(IDENTIDADE);
    const i=a.item(IDENTIDADE),livre=(n,b)=>a.peca(IDENTIDADE,n).locator(b).isEnabled();
    assert.equal(await i.locator(".marcar").isEnabled(),false);assert.equal(await i.locator(".rotulo").isEnabled(),false);
    await a.mostrar(IDENTIDADE,"Lua");assert.equal(await livre("Lua",".sim"),false);assert.equal(await livre("Lua",".nao"),false);
    await a.mostrar(IDENTIDADE,"Sol");await a.toque(IDENTIDADE,"Sol","Gostei");assert.equal(await livre("Sol",".sim"),true,"ainda dá para corrigir o toque");
    await a.nota(IDENTIDADE).fill("Anotação livre");await a.salvar();
    assert.deepEqual([gh.item(IDENTIDADE).situacao,gh.item(IDENTIDADE).nota,gh.peca(IDENTIDADE,"Lua").decisao,gh.peca(IDENTIDADE,"Sol").decisao],["Pronto","Anotação livre","gostei","gostei"]);
    assert.equal(await livre("Sol",".sim"),false,"depois de gravada, a decisão fica presa");assert.equal(gh.lido().aprovacoes.length,3);
  });
  it("etapa aprovada: pedir mudança na peça por ver não muda a situação do item",async t=>{
    const a=await abrir(t,{etapa:3,muda:juntos(com(IDENTIDADE,"Pronto",[["Lua",A,"gostei"],["Sol",C]]),tudoPronto(2))}),{gh}=a;await a.ir(IDENTIDADE);
    await a.mostrar(IDENTIDADE,"Sol");await a.toque(IDENTIDADE,"Sol","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Sol").fill("Clarear");await a.salvar();
    assert.deepEqual([gh.item(IDENTIDADE).situacao,gh.peca(IDENTIDADE,"Sol").pedido,gh.lido().etapa],["Pronto","Clarear",3]);
  });
  it("Gostei durante o envio preserva a explicação que o GitHub aceitou",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Mais luz");
    const envio=segurar(gh);await a.pagina.locator("#barra .salvar").click();await envio.veio;
    await a.toque(IDENTIDADE,"Lua","Gostei");envio.soltar();await a.diz("Há mudanças");await a.salvar();
    assert.deepEqual([gh.escritas.length,gh.peca(IDENTIDADE,"Lua").decisao,gh.peca(IDENTIDADE,"Lua").pedido],[2,"gostei","Mais luz"]);
    await a.reabrir(IDENTIDADE);await a.toque(IDENTIDADE,"Lua","Pedir mudança");assert.equal(await a.oQueMudar(IDENTIDADE,"Lua").inputValue(),"Mais luz");
  });
  for(const reabre of [false,true])
  it("Gostei depois da resposta perdida preserva a explicação"+(reabre?", também reabrindo":""),async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Mais luz");
    gh.antesDeGravar=()=>{gh.antesDeGravar=null;return "perder a resposta"};await a.salvar("Não enviado");
    await a.toque(IDENTIDADE,"Lua","Gostei");if(reabre)await a.reabrir(IDENTIDADE);await a.salvar();
    assert.deepEqual([gh.peca(IDENTIDADE,"Lua").decisao,gh.peca(IDENTIDADE,"Lua").pedido],["gostei","Mais luz"]);
  });
  it("Gostei depois de um envio recusado mantém a explicação privada",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Mais luz");
    gh.antesDeGravar=()=>{gh.antesDeGravar=null;return "recusar"};await a.salvar("");await a.parado();assert.equal(gh.escritas.length,0);
    await a.toque(IDENTIDADE,"Lua","Gostei");await a.salvar();assert.equal(gh.peca(IDENTIDADE,"Lua").decisao,"gostei");semTexto(gh,"Mais luz");
  });
  it("mudar a legenda da peça não tira o foco nem o cursor",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");const c=a.oQueMudar(IDENTIDADE,"Lua");await c.fill("Tom");await c.evaluate(x=>x.setSelectionRange(2,2));
    gh.andamento({material:testando(IDENTIDADE,["Lua",A,"Agora"]).material});await a.sincronizar();
    await a.peca(IDENTIDADE,"Lua").getByText("Agora",{exact:true}).waitFor();
    assert.deepEqual(await c.evaluate(x=>[document.activeElement===x,x.selectionStart]),[true,2]);
    await a.pagina.keyboard.type("!");await a.salvar();assert.equal(gh.peca(IDENTIDADE,"Lua").pedido,"To!m");
  });
  it("o rascunho trocado por Gostei volta no mesmo arquivo, mas não na peça refeita",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Antigo");await a.toque(IDENTIDADE,"Lua","Gostei");await a.salvar();semTexto(gh,"Antigo");
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");assert.equal(await a.oQueMudar(IDENTIDADE,"Lua").inputValue(),"Antigo");await a.toque(IDENTIDADE,"Lua","Gostei");
    gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");assert.equal(await a.oQueMudar(IDENTIDADE,"Lua").inputValue(),"");
  });
  it("aprovar sem a escolha já diz para escolher",async t=>{
    const a=await abrir(t,{etapa:1,muda:juntos(com(CAMINHOS,"Testando",[["Lua",A],["Sol",C]],"",1),tudoPronto(1))});
    await a.pagina.locator('[data-foco="aba2"]').click();await a.pagina.locator('.folha[data-etapa="1"]').getByRole("button",{name:"Aprovar esta etapa"}).click();
    const aviso=a.pagina.locator(".item .faltando");await aviso.waitFor();assert.match(await aviso.textContent(),/Escolha uma das opções/);assert.doesNotMatch(await aviso.textContent(),/mude a situação/);
    assert.deepEqual([a.perguntas.length,a.gh.escritas.length],[0,0]);
  });
});

describe("Sétimo parecer",{concurrency:4},()=>{
  const cair=gh=>{gh.antesDeGravar=()=>{gh.antesDeGravar=null;return "perder a resposta"}},recusar=gh=>{gh.antesDeGravar=()=>{gh.antesDeGravar=null;return "recusar"}};
  const retirar=nome=>({material:[{parte:IDENTIDADE[0],item:IDENTIDADE[1],nome,quando:"",arquivo:null}]}),guardado=a=>a.pagina.evaluate(()=>JSON.stringify(localStorage));
  const pedir=async(a,nome,t)=>{await a.mostrar(IDENTIDADE,nome);await a.toque(IDENTIDADE,nome,"Pedir mudança");await a.oQueMudar(IDENTIDADE,nome).fill(t)};
  it("duas trocas de arquivo: os dois textos não enviados continuam à vista, e cada um pode ser usado",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);await pedir(a,"Lua","Primeiro texto");
    gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();await a.reabrir(IDENTIDADE);await pedir(a,"Lua","Segundo texto");await a.reabrir(IDENTIDADE);
    gh.andamento(testando(IDENTIDADE,["Lua",D]));await a.sincronizar();await a.reabrir(IDENTIDADE);await a.mostrar(IDENTIDADE,"Lua");
    for(const x of ["Primeiro texto","Segundo texto"])await a.peca(IDENTIDADE,"Lua").getByText("não enviou: "+x).waitFor();
    assert.equal(gh.escritas.length,0);
    const usar=()=>a.peca(IDENTIDADE,"Lua").getByRole("button",{name:"Usar este texto"});await usar().first().click();await usar().first().click();
    assert.equal(await a.oQueMudar(IDENTIDADE,"Lua").inputValue(),"Primeiro texto\nSegundo texto");assert.equal(await usar().count(),0);
    await a.salvar();assert.equal(gh.peca(IDENTIDADE,"Lua").pedido,"Primeiro texto\nSegundo texto");
  });
  it("peça retirada depois da troca: o texto continua no item, mesmo salvando outra coisa e reabrindo",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);await pedir(a,"Lua","Primeiro texto");
    gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();gh.andamento(retirar("Lua"));await a.sincronizar();
    await a.nota(IDENTIDADE).fill("Nota");await a.salvar();await a.reabrir(IDENTIDADE);
    await a.item(IDENTIDADE).getByText('sobre "Lua", que saiu da lista, e não enviou: Primeiro texto').waitFor();semTexto(gh,"Primeiro texto");
    await a.item(IDENTIDADE).getByRole("button",{name:"Levar para a nota"}).click();assert.equal(await a.nota(IDENTIDADE).inputValue(),"Nota\nPrimeiro texto");
    await a.salvar();assert.equal(gh.item(IDENTIDADE).nota,"Nota\nPrimeiro texto");assert.equal(await a.item(IDENTIDADE).getByText("não enviou").count(),0);
  });
  it("apagar o texto não enviado pergunta antes e não deixa nada para salvar",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);await pedir(a,"Lua","Primeiro texto");
    gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();const s=a.peca(IDENTIDADE,"Lua").getByText("Primeiro texto");
    a.responder=false;await a.toque(IDENTIDADE,"Lua","Apagar");assert.equal(await s.count(),1);a.responder=true;await a.toque(IDENTIDADE,"Lua","Apagar");assert.equal(await s.count(),0);
    assert.equal(a.perguntas.length,2);assert.ok(!(await guardado(a)).includes("Primeiro texto"));assert.equal(await a.pagina.evaluate(()=>atual.pendente),false);
  });
  const PRONTA=juntos(com(IDENTIDADE,"Pronto",[["Lua",A,"gostei"]]),tudoPronto(2)),aprovar=async a=>{await a.pagina.locator('[data-foco="aba3"]').click();await a.pagina.locator('.folha[data-etapa="2"]').getByRole("button",{name:"Aprovar esta etapa"}).click()};
  it("aprovação sem resposta: a situação e a decisão esperam, a nota continua livre, e nada aprovado muda",async t=>{
    const a=await abrir(t,{muda:PRONTA}),{gh}=a;cair(gh);await aprovar(a);await a.diz("O sinal caiu no meio");assert.equal(gh.lido().etapa,3);
    await a.ir(IDENTIDADE);await a.mostrar(IDENTIDADE,"Lua");
    assert.equal(await a.item(IDENTIDADE).locator(".marcar").isEnabled(),false);for(const b of [".sim",".nao"])assert.equal(await a.peca(IDENTIDADE,"Lua").locator(b).isEnabled(),false);
    await a.nota(IDENTIDADE).fill("Nota livre");await a.pagina.locator("#barra").getByRole("button",{name:"Conferir etapa"}).click();await a.diz("Etapa conferida: Qualidade");await a.salvar();
    assert.deepEqual([gh.lido().etapa,gh.lido().aprovacoes.length,gh.item(IDENTIDADE).situacao,gh.item(IDENTIDADE).nota,gh.peca(IDENTIDADE,"Lua").decisao],[3,3,"Pronto","Nota livre","gostei"]);
  });
  for(const [caso,prepara,fica] of [["aceita",cair,"Qualidade"],["recusada",recusar,"Produção"]])
  it(`aprovação ${caso}: Conferir etapa só consulta, e a tela mostra ${fica}`,async t=>{
    const a=await abrir(t,{muda:PRONTA}),{gh}=a;prepara(gh);await aprovar(a);await a.parado();const conferir=a.pagina.locator("#barra").getByRole("button",{name:"Conferir etapa"}),antes=gh.escritas.length;
    if(caso==="aceita"){await a.diz("O sinal caiu no meio");await conferir.click();await a.diz("Etapa conferida: "+fica)}else await a.diz("O GitHub recusou");
    assert.equal(await conferir.count(),0);assert.deepEqual([gh.escritas.length,ETAPAS[await a.pagina.evaluate(()=>atual.etapa)]],[antes,fica]);
    await a.ir(IDENTIDADE);assert.equal(await a.item(IDENTIDADE).locator(".marcar").isEnabled(),caso==="recusada");
  });
  it("mudança feita sobre uma etapa que o GitHub já tinha aprovado não passa, e o texto é devolvido à parte",async t=>{
    const a=await abrir(t,{muda:PRONTA}),{gh}=a;await a.ir(IDENTIDADE);await pedir(a,"Lua","Nova ideia");
    const d=gh.lido();gh.gravar(texto({...d,tipo:TIPO,etapa:3,aprovacoes:[...d.aprovacoes,{etapa:2,data:"01/01/2027"}]}));
    await a.sincronizar();await a.ir(IDENTIDADE);assert.deepEqual([await a.pagina.evaluate(()=>atual.pendente),await a.item(IDENTIDADE).getAttribute("data-s")],[false,"Pronto"]);
    await a.mostrar(IDENTIDADE,"Lua");await a.peca(IDENTIDADE,"Lua").getByText("Nova ideia").waitFor();await a.nota(IDENTIDADE).fill("Nota");await a.salvar();
    assert.deepEqual([gh.item(IDENTIDADE).situacao,gh.peca(IDENTIDADE,"Lua").decisao,gh.item(IDENTIDADE).nota],["Pronto","gostei","Nota"]);semTexto(gh,"Nova ideia");
  });
  const APROVADA={etapa:3,muda:juntos(com(IDENTIDADE,"Pronto",[["Lua",A]]),tudoPronto(2))};
  for(const caso of ["durante o envio","depois da resposta perdida"])
  it("decisão enviada de etapa aprovada não muda "+caso+", e a nota não a apaga",async t=>{
    const a=await abrir(t,APROVADA),{gh}=a,sim=()=>a.peca(IDENTIDADE,"Lua").locator(".sim");await a.ir(IDENTIDADE);await a.mostrar(IDENTIDADE,"Lua");await sim().click();
    if(caso==="durante o envio"){const envio=segurar(gh);await a.pagina.locator("#barra .salvar").click();await envio.veio;assert.equal(await sim().isEnabled(),false);assert.equal(await sim().getAttribute("aria-pressed"),"true");envio.soltar();await a.diz("Salvo no GitHub")}
    else{cair(gh);await a.salvar("Não enviado");assert.equal(await sim().isEnabled(),false)}
    await a.nota(IDENTIDADE).fill("Nota");await a.salvar();await a.reabrir(IDENTIDADE);await a.mostrar(IDENTIDADE,"Lua");
    assert.deepEqual([gh.peca(IDENTIDADE,"Lua").decisao,gh.item(IDENTIDADE).nota,gh.item(IDENTIDADE).situacao,await sim().isEnabled()],["gostei","Nota","Pronto",false]);
  });
  it("decisão recusada de etapa aprovada volta a ficar livre",async t=>{
    const a=await abrir(t,APROVADA),{gh}=a;await a.ir(IDENTIDADE);await a.mostrar(IDENTIDADE,"Lua");await a.toque(IDENTIDADE,"Lua","Gostei");
    recusar(gh);await a.salvar("Não enviado");assert.equal(await a.peca(IDENTIDADE,"Lua").locator(".sim").isEnabled(),true);
    await pedir(a,"Lua","Clarear");await a.salvar();assert.deepEqual([gh.peca(IDENTIDADE,"Lua").decisao,gh.peca(IDENTIDADE,"Lua").pedido,gh.item(IDENTIDADE).situacao],["mudar","Clarear","Pronto"]);
  });
  it("gostar da peça refeita fecha o item, mesmo com texto não enviado sobre a anterior",async t=>{
    const a=await abrir(t,{muda:juntos(com(IDENTIDADE,"Testando",[["Lua",A]]),tudoPronto(2))}),{gh}=a;await a.ir(IDENTIDADE);await pedir(a,"Lua","Antigo");
    gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();assert.equal(await a.item(IDENTIDADE).getAttribute("data-s"),"Testando");
    await a.toque(IDENTIDADE,"Lua","Gostei");await a.salvar();await a.carregar();assert.equal(gh.item(IDENTIDADE).situacao,"Pronto");
    await aprovar(a);await a.diz("Salvo no GitHub");assert.equal(gh.lido().etapa,3);semTexto(gh,"Antigo");
  });
  it("retirar a única peça com mudança pedida fecha o item, se o resto já tem Gostei",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A],["Sol",C]])}),{gh}=a;await a.ir(IDENTIDADE);await pedir(a,"Lua","Tirar");await a.salvar();
    await a.mostrar(IDENTIDADE,"Sol");await a.toque(IDENTIDADE,"Sol","Gostei");gh.andamento(retirar("Lua"));await a.sincronizar();
    assert.equal(await a.item(IDENTIDADE).getAttribute("data-s"),"Pronto");await a.salvar();assert.deepEqual([gh.item(IDENTIDADE).situacao,gh.item(IDENTIDADE).antes],["Pronto",undefined]);
  });
  it("duas peças com o mesmo arquivo: o Gostei de uma não apaga o texto não enviado sobre a outra",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A],["Sol",B,"gostei"]])}),{gh}=a;await a.ir(IDENTIDADE);await pedir(a,"Lua","Antigo");
    gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();await a.toque(IDENTIDADE,"Lua","Gostei");
    await a.mostrar(IDENTIDADE,"Sol");await a.toque(IDENTIDADE,"Sol","Gostei");await a.toque(IDENTIDADE,"Sol","Gostei");
    recusar(gh);await a.salvar("Não enviado");assert.ok((await guardado(a)).includes("Antigo"));
    await a.mostrar(IDENTIDADE,"Lua");await a.toque(IDENTIDADE,"Lua","Gostei");await a.peca(IDENTIDADE,"Lua").getByText("não enviou: Antigo").waitFor();
    await a.toque(IDENTIDADE,"Lua","Gostei");await a.salvar();assert.ok(!(await guardado(a)).includes("Antigo"));semTexto(gh,"Antigo");
  });
  for(const [caso,prepara,volta] of [["a resposta se perdeu",cair,false],["o envio foi recusado",recusar,true]])
  it(`texto dispensado com Gostei, e ${caso}: ${volta?"continua guardado":"não volta na versão seguinte"}`,async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);await pedir(a,"Lua","Antigo");
    gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();await a.toque(IDENTIDADE,"Lua","Gostei");prepara(gh);await a.salvar("Não enviado");
    if(!volta){await a.reabrir(IDENTIDADE);assert.equal(gh.peca(IDENTIDADE,"Lua").decisao,"gostei");assert.ok(!(await guardado(a)).includes("Antigo"))}
    gh.andamento(testando(IDENTIDADE,["Lua",D]));await a.sincronizar();await a.mostrar(IDENTIDADE,"Lua");
    assert.equal(await a.peca(IDENTIDADE,"Lua").getByText("não enviou: Antigo").count(),volta?1:0);semTexto(gh,"Antigo");
  });
});

describe("Oitavo parecer",{concurrency:4},()=>{
  const cair=gh=>{gh.antesDeGravar=()=>{gh.antesDeGravar=null;return "perder a resposta"}},retirar=(nome,onde=IDENTIDADE)=>({material:[{parte:onde[0],item:onde[1],nome,quando:"",arquivo:null}]});
  const guardado=a=>a.pagina.evaluate(()=>JSON.stringify(localStorage)),botaoBarra=(a,name)=>a.pagina.locator("#barra").getByRole("button",{name});
  for(const sai of [false,true])
  it(`escolher Sol não apaga o texto não enviado sobre Lua${sai?", nem com Lua retirada":""}`,async t=>{
    const a=await abrir(t,{etapa:1,muda:com(CAMINHOS,"Testando",[["Sol",C],["Lua",A]],"",1)}),{gh}=a;await a.ir(CAMINHOS,1);
    await a.toque(CAMINHOS,"Lua","Pedir mudança");await a.oQueMudar(CAMINHOS,"Lua").fill("Lua sem nuvens");gh.andamento(testando(CAMINHOS,["Lua",B]));await a.sincronizar();
    if(sai){gh.andamento(retirar("Lua",CAMINHOS));await a.sincronizar()}
    await a.carregar();await a.ir(CAMINHOS,1);await a.toque(CAMINHOS,"Sol","Escolher este");await a.salvar();await a.carregar();await a.ir(CAMINHOS,1);
    assert.deepEqual([gh.item(CAMINHOS,1).situacao,gh.peca(CAMINHOS,"Sol",1).decisao],["Pronto","gostei"]);
    await a.item(CAMINHOS).getByText("não enviou: Lua sem nuvens").waitFor();semTexto(gh,"Lua sem nuvens");
  });
  for(const [caso,prepara] of [["antes de salvar outra tela",()=>{}],["e a resposta do envio se perde",cair]])
  it(`peça retirada ${caso}: ela não volta, e o texto fica só no aparelho`,async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);await a.mostrar(IDENTIDADE,"Lua");await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Observação azul");
    await a.ir(PROGRAMAR);await a.nota(PROGRAMAR).fill("Outra tarefa");gh.andamento(retirar("Lua"));prepara(gh);await a.salvar(prepara===cair?"Não enviado":undefined);
    await a.pagina.getByText("a IA retirou uma peça com texto seu").waitFor();await a.reabrir(PROGRAMAR);if(prepara===cair)await a.sincronizar();
    assert.deepEqual([gh.item(PROGRAMAR).nota,gh.peca(IDENTIDADE,"Lua"),gh.item(IDENTIDADE).situacao],["Outra tarefa",undefined,"Testando"]);semTexto(gh,"Observação azul");
    await a.ir(IDENTIDADE);await a.item(IDENTIDADE).getByText('sobre "Lua", que saiu da lista, e não enviou: Observação azul').waitFor();
    await a.item(IDENTIDADE).getByRole("button",{name:"Levar para a nota"}).click();await a.salvar();assert.equal(gh.item(IDENTIDADE).nota,"Observação azul");
  });
  for(const aceita of [true,false])
  it(`aprovação ${aceita?"aceita":"que não chegou"}, sem resposta e com nota por salvar: Conferir etapa só consulta`,async t=>{
    const a=await abrir(t,{muda:tudoPronto(2)}),{gh}=a;await a.ir(PROGRAMAR);await a.nota(PROGRAMAR).fill("Nota por salvar");await a.carregar();
    if(aceita)cair(gh);else await a.contexto.route(u=>u.pathname.endsWith("/issues/comments/1"),r=>r.request().method()==="PATCH"?r.abort():r.fallback());
    await a.pagina.locator('[data-foco="aba3"]').click();await a.pagina.locator('.folha[data-etapa="2"]').getByRole("button",{name:"Aprovar esta etapa"}).click();await a.diz("O sinal caiu no meio. Toque em Conferir etapa");
    const n=gh.escritas.length;assert.equal(n,aceita?1:0);assert.equal(await botaoBarra(a,"Salvar").count(),0);
    await a.ir(IDENTIDADE);assert.doesNotMatch(await a.pagina.locator("#barra").innerText(),/Igual ao GitHub/);
    await botaoBarra(a,"Conferir etapa").click();await a.diz("Etapa conferida: "+(aceita?"Qualidade":"Produção"));assert.equal(gh.escritas.length,n);
    // A nota foi junto com a aprovação. Se ela não chegou, continua por salvar.
    assert.equal(await botaoBarra(a,"Salvar").isEnabled(),!aceita);assert.deepEqual([gh.lido().etapa,gh.item(PROGRAMAR).nota],aceita?[3,"Nota por salvar"]:[2,""]);
  });
  it("retirar a única peça do item, com mudança pedida, fecha o item, e a etapa pode ser aprovada",async t=>{
    const a=await abrir(t,{muda:juntos(com(IDENTIDADE,"Testando",[["Lua",A]]),tudoPronto(2))}),{gh}=a;await a.ir(IDENTIDADE);await a.mostrar(IDENTIDADE,"Lua");await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Retirar Lua");await a.salvar();
    gh.andamento(retirar("Lua"));await a.sincronizar();await a.reabrir(IDENTIDADE);assert.equal(await a.item(IDENTIDADE).getAttribute("data-s"),"Pronto");await a.carregar();
    await a.pagina.locator('[data-foco="aba3"]').click();await a.pagina.locator('.folha[data-etapa="2"]').getByRole("button",{name:"Aprovar esta etapa"}).click();await a.diz("Salvo no GitHub");assert.equal(gh.lido().etapa,3);
  });
  it("dois textos não enviados sobre a mesma peça: cada um mostra a versão dele",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);
    for(const [x,novo] of [["Um",B],["Dois",D]]){await a.mostrar(IDENTIDADE,"Lua");await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill(x);gh.andamento(testando(IDENTIDADE,["Lua",novo]));await a.sincronizar()}
    await a.mostrar(IDENTIDADE,"Lua");const l=a.peca(IDENTIDADE,"Lua").locator(".sobra");assert.equal(await l.count(),2);
    for(const [i,x,letra] of [[0,"Um","a"],[1,"Dois","b"]]){const s=l.nth(i);await s.getByText("não enviou: "+x).waitFor();await s.getByText(`Texto ${i+1} de 2`).waitFor();assert.match(await s.locator("img").getAttribute("src"),new RegExp(letra+"{40}"))}
  });
});

describe("Nono parecer",{concurrency:4},()=>{
  const retirar=(onde,...nomes)=>({material:nomes.map(nome=>({parte:onde[0],item:onde[1],nome,quando:"",arquivo:null}))}),guardado=a=>a.pagina.evaluate(()=>JSON.stringify(localStorage));
  const quadrado=(a,onde)=>a.item(onde).locator(".marcar").click();
  for(const [caso,saem,salva,fica] of [["todas as opções saem",["Lua","Mar","Sol"],false,"Testando"],["só a escolhida sai",["Lua"],false,"Testando"],["a escolha já salva e todas saem",["Lua","Mar","Sol"],true,"Fazendo"]])
  it(`escolha: ${caso}, o item volta a ficar aberto e a etapa não pode ser aprovada`,async t=>{
    const a=await abrir(t,{etapa:1,muda:juntos(com(CAMINHOS,"Testando",[["Lua",A],["Mar",B],["Sol",C]],"",1),tudoPronto(1))}),{gh}=a;await a.ir(CAMINHOS,1);await a.toque(CAMINHOS,"Lua","Escolher este");
    assert.equal(await a.item(CAMINHOS).getAttribute("data-s"),"Pronto");if(salva)await a.salvar();
    gh.andamento(retirar(CAMINHOS,...saem));await a.sincronizar();assert.equal(await a.item(CAMINHOS).getAttribute("data-s"),fica);
    if(!salva)await a.pagina.getByText('"Lua" saiu ou mudou antes de a sua resposta ser salva').waitFor();
    await a.nota(CAMINHOS).fill("Nota");await a.salvar();await a.carregar();assert.equal(gh.item(CAMINHOS,1).situacao,fica);
    await a.pagina.locator('[data-foco="aba2"]').click();await a.pagina.locator('.folha[data-etapa="1"]').getByRole("button",{name:"Aprovar esta etapa"}).click();
    await a.pagina.getByText("Ainda não dá para aprovar").first().waitFor();assert.deepEqual([gh.lido().etapa,a.perguntas.length],[1,0]);
  });
  for(const [caso,chega] of [["retirada",retirar(CAMINHOS,"Lua")],["trocada",testando(CAMINHOS,["Lua",D])]])
  it(`escolha nova sem salvar e ${caso} pela IA: a escolha que já estava salva continua`,async t=>{
    const a=await abrir(t,{etapa:1,muda:com(CAMINHOS,"Pronto",[["Lua",A],["Sol",C,"gostei"]],"",1)}),{gh}=a;await a.ir(CAMINHOS,1);await a.toque(CAMINHOS,"Lua","Escolher este");
    gh.andamento(chega);await a.sincronizar();await a.nota(CAMINHOS).fill("Nota");await a.salvar();await a.reabrir(CAMINHOS,1);
    assert.deepEqual([gh.peca(CAMINHOS,"Sol",1).decisao,gh.item(CAMINHOS,1).situacao,gh.item(CAMINHOS,1).nota,gh.peca(CAMINHOS,"Lua",1)?.decisao||""],["gostei","Pronto","Nota",""]);
  });
  it("a opção escolhida sai e só resta uma com mudança pedida: o item não fica Pronto",async t=>{
    const a=await abrir(t,{etapa:1,muda:com(CAMINHOS,"Pronto",[["Lua",A],["Sol",C,"gostei"]],"",1)}),{gh}=a;await a.ir(CAMINHOS,1);
    await quadrado(a,CAMINHOS);await a.toque(CAMINHOS,"Lua","Pedir mudança");gh.andamento(retirar(CAMINHOS,"Sol"));await a.sincronizar();
    assert.notEqual(await a.item(CAMINHOS).getAttribute("data-s"),"Pronto");await a.salvar();assert.notEqual(gh.item(CAMINHOS,1).situacao,"Pronto");
  });
  it("a escolha salva sai antes de o fechamento do item ser salvo: ele não fica Pronto",async t=>{
    const a=await abrir(t,{etapa:1,muda:com(CAMINHOS,"Testando",[["Lua",A],["Sol",C,"gostei"]],"",1)}),{gh}=a;await a.ir(CAMINHOS,1);
    await quadrado(a,CAMINHOS);assert.equal(await a.item(CAMINHOS).getAttribute("data-s"),"Pronto");gh.andamento(retirar(CAMINHOS,"Sol"));await a.sincronizar();
    assert.equal(await a.item(CAMINHOS).getAttribute("data-s"),"Testando");await a.nota(CAMINHOS).fill("Nota");await a.salvar();assert.equal(gh.item(CAMINHOS,1).situacao,"Testando");
  });
  it("Gostei sem salvar na única peça, e a IA retira a peça: o item volta ao que está no GitHub",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);await a.mostrar(IDENTIDADE,"Lua");await a.toque(IDENTIDADE,"Lua","Gostei");
    gh.andamento(retirar(IDENTIDADE,"Lua"));await a.sincronizar();assert.equal(await a.item(IDENTIDADE).getAttribute("data-s"),"Testando");
    await a.nota(IDENTIDADE).fill("Nota");await a.salvar();assert.equal(gh.item(IDENTIDADE).situacao,"Testando");
  });
  it("miniatura que não abre avisa e pode ser tentada de novo",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;let fora=true;await a.contexto.route(u=>u.pathname.includes("a".repeat(40)),r=>fora?r.fulfill({status:404}):r.fallback());
    await a.ir(IDENTIDADE);await a.mostrar(IDENTIDADE,"Lua");await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Mais luz");
    gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();await a.reabrir(IDENTIDADE);await a.mostrar(IDENTIDADE,"Lua");
    const s=a.peca(IDENTIDADE,"Lua").locator(".sobra"),aviso=s.getByText("A imagem desta versão não abriu");await aviso.waitFor();
    const de=s.getByRole("button",{name:"Tentar de novo"});await de.click();await aviso.waitFor();
    fora=false;await de.click();await s.getByRole("button",{name:/^Ampliar a versão/}).waitFor();assert.equal(await aviso.isVisible(),false);assert.equal(await s.locator("img").isVisible(),true);
  });
  it("fechar o item pelo quadrado não apaga o texto não enviado, nem o da versão antiga nem o da atual",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A],["Sol",C,"gostei"]])}),{gh}=a;await a.ir(IDENTIDADE);await a.mostrar(IDENTIDADE,"Lua");
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Risco em A");gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();await a.mostrar(IDENTIDADE,"Lua");
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Alterar B");await a.salvar();await a.oQueMudar(IDENTIDADE,"Lua").fill("Alterar B e a cor");
    await a.reabrir(IDENTIDADE);await quadrado(a,IDENTIDADE);assert.match(a.perguntas.at(-1),/encerra o pedido.*continua guardado/s);await a.salvar();await a.reabrir(IDENTIDADE);
    assert.deepEqual([gh.item(IDENTIDADE).situacao,gh.peca(IDENTIDADE,"Lua").decisao,gh.peca(IDENTIDADE,"Lua").pedido],["Pronto","gostei","Alterar B"]);
    await a.mostrar(IDENTIDADE,"Lua");for(const x of ["Risco em A","Alterar B e a cor"])await a.peca(IDENTIDADE,"Lua").getByText("não enviou: "+x).waitFor();
    for(const x of ["Risco em A","e a cor"])semTexto(gh,x);assert.ok((await guardado(a)).includes("Risco em A"));
  });
});

describe("Quinto parecer",{concurrency:4},()=>{
  for(const certo of ["Original",""])
  it(certo?"desfazer o texto depois da resposta perdida continua valendo":"apagar o texto depois da resposta perdida continua valendo",async t=>{
    const a=await abrir(t,{muda:com(PROGRAMAR,"Fazendo",[],"Original")}),{gh}=a;await a.ir(PROGRAMAR);
    await a.nota(PROGRAMAR).fill("Texto errado");gh.antesDeGravar=()=>{gh.antesDeGravar=null;return "perder a resposta"};await a.salvar("Não enviado");
    await a.nota(PROGRAMAR).fill(certo);gh.andamento(testando(IDENTIDADE,["Lua",A]));await a.salvar();
    assert.deepEqual([gh.item(PROGRAMAR).nota,gh.peca(IDENTIDADE,"Lua").arquivo],[certo,A]);
    await a.reabrir(PROGRAMAR);assert.equal(await a.nota(PROGRAMAR).inputValue(),certo);
  });
  it("pedido trocado por Gostei antes de salvar não vai para a issue",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])});await a.ir(IDENTIDADE);
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Mudar");await a.toque(IDENTIDADE,"Lua","Gostei");await a.salvar();semTexto(a.gh,"Mudar");
  });
  it("a escolha de uma etapa aprovada não muda, e a nota continua livre",async t=>{
    const a=await abrir(t,{muda:juntos(com(CAMINHOS,"Pronto",[["Lua",A,"gostei"],["Sol",C]],"",1),tudoPronto(1))});await a.ir(CAMINHOS,1);
    for(const n of ["Lua","Sol"])assert.equal(await a.peca(CAMINHOS,n).locator(".sim").isEnabled(),false);
    await a.nota(CAMINHOS).fill("Nota");await a.salvar();assert.deepEqual([a.gh.peca(CAMINHOS,"Lua",1).decisao,a.gh.item(CAMINHOS,1).nota],["gostei","Nota"]);
  });
  it("marcar Pronto com mudança pedida pergunta antes",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Fazendo",[["Lua",A,"mudar","Mais luz"]])});await a.ir(IDENTIDADE);
    a.responder=false;await a.item(IDENTIDADE).locator(".marcar").click();assert.match(a.perguntas[0],/"Lua"/);assert.equal(await a.item(IDENTIDADE).getAttribute("data-s"),"Fazendo");
    a.responder=true;await a.item(IDENTIDADE).locator(".marcar").click();await a.salvar();assert.deepEqual([a.gh.item(IDENTIDADE).situacao,a.gh.peca(IDENTIDADE,"Lua").decisao,a.gh.peca(IDENTIDADE,"Lua").pedido],["Pronto","gostei","Mais luz"]);
  });
  it("Gostei depois de sair e voltar também fecha o item",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])});await a.ir(IDENTIDADE);
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.ir(PROGRAMAR);await a.ir(IDENTIDADE);await a.toque(IDENTIDADE,"Lua","Gostei");
    assert.equal(await a.item(IDENTIDADE).getAttribute("data-s"),"Pronto");
  });
  it("peça nova não tira o foco de quem escreve",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])});await a.ir(IDENTIDADE);
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");const c=a.oQueMudar(IDENTIDADE,"Lua");await c.fill("Alterar");
    a.gh.andamento({material:testando(IDENTIDADE,["Sol",C]).material});await a.sincronizar();await a.peca(IDENTIDADE,"Sol").waitFor();
    assert.equal(await c.evaluate(x=>document.activeElement===x),true);
  });
  it("guardar a chave preenche a ficha, sem gravar sozinho",async t=>{
    const a=await abrir(t,{etapa:0,chave:false,corpo:"### Nome\n\nProvisório.\n\n### Categoria\n\nAplicativos\n\n### Direção criativa\n\n- **Ideia central:** uma corrida.\n"});
    await a.pagina.getByRole("button",{name:"Informar a chave"}).click();const c=a.pagina.locator("#chaveAqui");await c.getByLabel("Chave do GitHub").fill("chave-ficticia");await c.getByRole("button",{name:"Guardar neste aparelho"}).click();
    await a.pagina.waitForFunction(()=>Object.values(atual.itens).some(i=>i.ficha));assert.equal(a.gh.escritas.length,0);
  });
  for(const largura of [320,390,430])
  it(`campos e botões da peça têm 44 px ou mais em ${largura} px`,async t=>{
    const a=await abrir(t,{largura,muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Rascunho A");gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();
    for(const l of [a.nota(IDENTIDADE),a.item(IDENTIDADE).locator(".marcar"),...["Gostei","Pedir mudança","Usar este texto"].map(n=>a.peca(IDENTIDADE,"Lua").getByRole("button",{name:n}))]){const c=await l.boundingBox();assert.ok(c.height>=44&&c.width>=44&&c.x>=0&&c.x+c.width<=largura,JSON.stringify(c))}
  });
});

// Sem imagem do projeto, o Resumo mostra o ícone; sem ícone, o desenho do próximo passo. "publicados" são os arquivos da pasta dele.
describe("Resumo sem imagem e tela inicial",{concurrency:4},()=>{
  const ICONE=["Visual","Ícone e imagem do projeto"],recebido=com(ICONE,"Testando",[["Ícone do aplicativo",A]]);
  for(const [caso,opcoes,quer] of [
    ["ícone publicado",{publicados:["icone/icone-192.png"]},"img.oIcone"],
    ["ícone recebido e ainda não publicado",{muda:recebido},"img.oIcone"],
    ["sem ícone, o desenho do próximo passo",{},"svg"],
    ["com imagem do projeto, a imagem",{publicados:["icone/icone-192.png","fundo.jpg"]},"i"]])
  it("no lugar da imagem do Resumo: "+caso,async t=>{
    const a=await abrir(t,opcoes),foto=a.pagina.locator(".oResumo > .foto"),parte=foto.locator(":scope > "+quer);
    await a.pagina.waitForLoadState("networkidle");await parte.waitFor();assert.equal(await foto.locator(":scope > *").count(),1);
    const c=await parte.boundingBox();assert.ok(c.width>=44&&c.height>=44,JSON.stringify(c));
    if(quer==="img.oIcone"){const f=await foto.boundingBox();assert.ok(c.x>=0&&c.x+c.width<=390&&c.y>=f.y&&c.y+c.height<=f.y+f.height,JSON.stringify([c,f]))}
  });
  for(const largura of [320,390,430])
  it(`filtros da tela inicial: 48 px de largura e 44 px de altura ou mais em ${largura} px`,async t=>{
    const a=await abrir(t,{largura}),g=await a.contexto.newPage();await g.goto(`http://localhost:${porta}/`);await g.locator(".filtro button").first().waitFor();await g.waitForFunction(()=>rodando===null);
    const filtros=g.locator(".filtro button"),n=await filtros.count();assert.equal(n,3);
    // O filtro escolhido fica mais largo: cada um é escolhido uma vez.
    for(let k=0;k<n;k++){await filtros.nth(k).click();
      for(let i=0;i<n;i++){const c=await filtros.nth(i).boundingBox();assert.ok(c.width>=48&&c.height>=44&&c.x>=0&&c.x+c.width<=largura,`${k}/${i} ${JSON.stringify(c)}`)}}
    assert.equal(await g.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  });
});

// A IA mexe na peça, o Tales salva outra coisa, e a gravação demora: a tela não pode mostrar a peça antiga.
describe("Peça retirada ou trocada no meio do uso",{concurrency:4},()=>{
  const retirar=nome=>({material:[{parte:IDENTIDADE[0],item:IDENTIDADE[1],nome,quando:"",arquivo:null}]});
  async function salvando(t,lua,antes,chega){
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[lua,["Sol",C]])}),{gh}=a;a.erros=[];a.pagina.on("pageerror",e=>a.erros.push(e.message));
    await a.ir(IDENTIDADE);await a.mostrar(IDENTIDADE,"Lua");await antes(a);await a.nota(IDENTIDADE).fill("Nota");
    gh.andamento(chega);a.envio=segurar(gh);await a.pagina.locator("#barra .salvar").click();await a.envio.veio;return a;
  }
  it("peça retirada sai da tela sem esperar o fim do envio",async t=>{
    const a=await salvando(t,["Lua",A],async()=>{},retirar("Lua"));
    assert.equal(await a.peca(IDENTIDADE,"Lua").count(),0);assert.equal(await a.peca(IDENTIDADE,"Sol").count(),1);
    a.envio.soltar();await a.diz("Salvo no GitHub");assert.deepEqual([a.erros,a.gh.peca(IDENTIDADE,"Lua"),a.gh.item(IDENTIDADE).nota],[[],undefined,"Nota"]);
  });
  it("o que ele escreveu na peça retirada durante o envio fica à parte, e a peça não volta",async t=>{
    const a=await salvando(t,["Lua",A,"mudar","Mais luz"],a=>a.oQueMudar(IDENTIDADE,"Lua").fill("Mais luz e cor"),retirar("Lua"));
    const texto=a.item(IDENTIDADE).getByText("não enviou: Mais luz e cor");await texto.waitFor();assert.equal(await a.peca(IDENTIDADE,"Lua").count(),0);
    a.envio.soltar();await a.diz("Salvo no GitHub");await a.pagina.getByText("a IA retirou uma peça com texto seu").waitFor();assert.equal(await texto.count(),1);
    assert.deepEqual([a.erros,a.gh.peca(IDENTIDADE,"Lua"),a.gh.item(IDENTIDADE).nota],[[],undefined,"Nota"]);semTexto(a.gh,"e cor");
  });
  it("Gostei durante o envio vale para a peça que está na tela",async t=>{
    const a=await salvando(t,["Lua",A],async()=>{},testando(IDENTIDADE,["Lua",B]));
    assert.match(await a.peca(IDENTIDADE,"Lua").locator(".mini img").getAttribute("src"),/b{40}/);
    await a.toque(IDENTIDADE,"Lua","Gostei");a.envio.soltar();await a.diz("Há mudanças");await a.salvar();
    assert.deepEqual([a.erros,a.gh.peca(IDENTIDADE,"Lua").arquivo,a.gh.peca(IDENTIDADE,"Lua").decisao],[[],B,"gostei"]);
  });
});

describe("O que não pode quebrar",{concurrency:4},()=>{
  it("aprovar avança uma etapa só, e cancelar não avança",async t=>{
    const a=await abrir(t,{muda:tudoPronto(2)}),b=()=>a.pagina.locator('.folha[data-etapa="2"]').getByRole("button",{name:"Aprovar esta etapa"});
    await a.pagina.locator('[data-foco="aba3"]').click();a.responder=false;await b().click();await a.parado();assert.equal(a.gh.escritas.length,0);
    a.responder=true;await b().click();await a.diz("Salvo no GitHub");assert.deepEqual([a.gh.escritas.length,ETAPAS[a.gh.lido().etapa],a.gh.lido().aprovacoes.length],[1,"Qualidade",3]);
  });
  it("o que é escrito durante o envio espera outro Salvar e sobrevive ao fechar",async t=>{
    const a=await abrir(t,{muda:com(PROGRAMAR,"Fazendo",[],"Antes")}),{gh}=a;await a.ir(PROGRAMAR);await a.nota(PROGRAMAR).fill("Alfa");
    const envio=segurar(gh);await a.pagina.locator("#barra .salvar").click();await envio.veio;await a.nota(PROGRAMAR).fill("Beta");envio.soltar();await a.diz("Há mudanças");
    assert.equal(gh.item(PROGRAMAR).nota,"Alfa");await a.reabrir(PROGRAMAR);assert.equal(await a.nota(PROGRAMAR).inputValue(),"Beta");await a.salvar();assert.equal(gh.item(PROGRAMAR).nota,"Beta");
  });
  it("a mesma nota mudada nos dois lados fica com as duas versões",async t=>{
    const a=await abrir(t,{muda:com(PROGRAMAR,"Fazendo",[],"Antes")}),{gh}=a;await a.ir(PROGRAMAR);await a.nota(PROGRAMAR).fill("Daqui");
    const d=gh.lido();d.itens["2|"+PROGRAMAR.join("|")].nota="De lá";gh.gravar(texto({...d,tipo:TIPO}));await a.sincronizar();
    assert.equal(await a.nota(PROGRAMAR).inputValue(),"De lá\n\n[Outra versão]\nDaqui");
  });
  it("duas abas: o rascunho guardado aparece nas duas, e o que uma usou some da outra",async t=>{
    const a=await abrir(t,{muda:com(IDENTIDADE,"Testando",[["Lua",A]])}),{gh}=a;await a.ir(IDENTIDADE);
    const b=await a.contexto.newPage();await b.goto(`http://localhost:${porta}/`);await b.waitForFunction(()=>rodando===null);
    const sobras=()=>b.evaluate(()=>{const p=projetos.find(p=>numeroIssue(p)==="900");reler(p);return Object.values(p.sobras||{}).map(s=>s.texto)});
    await a.toque(IDENTIDADE,"Lua","Pedir mudança");await a.oQueMudar(IDENTIDADE,"Lua").fill("Rascunho A");
    gh.andamento(testando(IDENTIDADE,["Lua",B]));await a.sincronizar();assert.deepEqual(await sobras(),["Rascunho A"]);
    await a.toque(IDENTIDADE,"Lua","Usar este texto");assert.deepEqual(await sobras(),[]);
    assert.equal(await b.evaluate(()=>Object.values(projetos.find(p=>numeroIssue(p)==="900").itens).flatMap(pecas)[0].pedido),"Rascunho A");
  });
});
