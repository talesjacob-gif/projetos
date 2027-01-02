import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PARTES,ETAPAS,MARCA,SO_TALES,ler,texto,acharBloco,doTales,lerRevisao,lerAndamento,registrarRevisao,registrarAndamento,lerFicha,preencherDaFicha} from "./registrar.mjs";

const nomes=(t,e=3)=>PARTES[t][e].flatMap(x=>x.itens),chave=(t,e,n)=>`${e}|${PARTES[t][e].find(x=>x.itens.includes(n)).nome}|${n}`;
const volta=p=>ler({body:texto(p)});
const bloco=(tipo,{resultado="reprovado",mudar={},revisor="Codex",produtor="Claude",sem}={})=>["### Painel: revisão",`**Revisor:** ${revisor}`,`**Produtor:** ${produtor}`,`**Resultado:** ${resultado}`,"","| Subetapa | Situação | Motivo |","| --- | --- | --- |",
  ...nomes(tipo).filter(n=>n!==sem).map((n,i)=>`| ${n} | ${mudar[n]||(resultado==="reprovado"&&i===1?"Reprovado | não respondeu":"Pronto | visto")} |`)].join("\n");
const revisao=(corpo,tipo="Aplicativo")=>lerRevisao(acharBloco(corpo).texto,tipo);
const andar=(linhas,{etapa="Produção",produtor="Codex",tipo="Jogo"}={})=>lerAndamento(acharBloco(["Terminei uma parte.","","### Painel: andamento",`**Produtor:** ${produtor}`,`**Etapa:** ${etapa}`,"","| Item | Situação | O que foi feito |","| --- | --- | --- |",...linhas,"","## Link","| Pronto | x |"].join("\n")).texto,tipo);
const plano=()=>({etapa:3,itens:{"3|Conferência|Teste no iPhone":{situacao:"Testando",nota:"do Tales"},"2|Interface|Textos e avisos claros":{situacao:"Pronto",nota:"ação"},"3|Conferência|Outra IA revisa":{situacao:"A fazer",nota:"texto do Tales",ia:"Codex, 1: antigo"}},aprovacoes:[{etapa:1,data:"1"},{etapa:2,data:"2"}],reprovacoes:[]});
const PROG="Programar o que foi definido na Pré-produção",FINO="O Tales faz o ajuste fino no final",BETA="Versão Beta";

for(const tipo of ["Jogo","Aplicativo"])test(`${tipo}: reprovar volta para a Produção e preserva o resto`,()=>{
  const p=registrarRevisao(plano(),revisao("Parecer longo.\n\n"+bloco(tipo),tipo),tipo,"30/12/2026"),v=volta(p);
  assert.equal(v.etapa,2);assert.deepEqual(v.aprovacoes.map(a=>a.etapa),[1]);assert.deepEqual(v.reprovacoes,[{etapa:3,data:"30/12/2026"}]);
  assert.deepEqual(v.itens["3|Conferência|"+SO_TALES],{situacao:"Testando",nota:"do Tales"});
  assert.deepEqual(v.itens["2|Interface|Textos e avisos claros"],{situacao:"Pronto",nota:"ação"});
  assert.deepEqual(v.itens["3|Conferência|"+nomes(tipo)[1]],{situacao:"Reprovado",nota:"",ia:"Codex, 30/12/2026: não respondeu"});
  assert.deepEqual(v.itens["3|Conferência|Outra IA revisa"],{situacao:"Pronto",nota:"texto do Tales",ia:"Codex, 30/12/2026: visto"});
  assert.ok(texto(p).startsWith(MARCA));
});
test("revisão que passou não aprova nem muda a etapa",()=>{
  const p=registrarRevisao(plano(),revisao(bloco("Aplicativo",{resultado:"passou"})),"Aplicativo","x");
  assert.equal(p.etapa,3);assert.equal(p.aprovacoes.length,2);assert.equal(p.reprovacoes.length,0);
});
test("revisão recusa o que está errado, com o motivo",()=>{
  const nega=(o,m)=>assert.throws(()=>revisao(bloco("Aplicativo",o)),m),[um,dois]=nomes("Aplicativo");
  nega({produtor:"codex"},/própria revisão/);nega({resultado:"aprovado"},/passou/);nega({sem:um},/Faltam/);
  nega({mudar:{[um]:"Ótimo | x"}},/Situação desconhecida/);nega({mudar:{[um]:"Reprovado | "}},/Falta o motivo/);
  nega({resultado:"passou",mudar:{[um]:"Reprovado | x"}},/não é "reprovado"/);nega({mudar:{[dois]:"Pronto | x"}},/nenhuma subetapa/);
  assert.throws(()=>revisao(bloco("Aplicativo")+"\n| Inventada | Pronto | x |"),/Não existe/);
  assert.throws(()=>registrarRevisao({...plano(),etapa:2},revisao(bloco("Aplicativo")),"Aplicativo","x"),/não em Qualidade/);
});
test("texto publicado não aciona automação nem quebra o registro",()=>{
  const n=nomes("Aplicativo")[1],p=registrarRevisao(plano(),revisao(bloco("Aplicativo",{mudar:{[n]:"Reprovado | @claude --> <!-- dados x --> a | b"}})),"Aplicativo","x");
  assert.ok(!/@claude/.test(texto(p)));assert.equal(volta(p).etapa,2);assert.match(volta(p).itens["3|Conferência|"+n].ia,/a \| b$/);
});
test("andamento muda só o que está na tabela e nunca a etapa",()=>{
  const antes={...plano(),etapa:2,itens:{[chave("Jogo",2,PROG)]:{situacao:"Fazendo",nota:"Codex, 1: antigo. Tales: trocar a cor",ia:"Codex, 1: antigo"},[chave("Jogo",2,BETA)]:{situacao:"A fazer",nota:"beta"}}};
  const v=volta(registrarAndamento(antes,andar([`| ${PROG} | Pronto | tudo no PR |`,"| Menus, botões e informações na tela | fazendo | |"]),"Jogo","2"));
  assert.deepEqual(v.itens[chave("Jogo",2,PROG)],{situacao:"Pronto",nota:"Codex, 1: antigo. Tales: trocar a cor",ia:"Codex, 2: tudo no PR"});
  assert.equal(v.itens[chave("Jogo",2,"Menus, botões e informações na tela")].situacao,"Fazendo");
  assert.deepEqual(v.itens[chave("Jogo",2,BETA)],{situacao:"A fazer",nota:"beta"});
  assert.equal(v.etapa,2);assert.equal(v.aprovacoes.length,1);
  const tudo=andar(nomes("Jogo",2).map(n=>`| ${n} | Pronto | ok |`)),t=registrarAndamento(antes,tudo,"Jogo","2");
  assert.equal(t.etapa,2);assert.equal(t.aprovacoes.length,antes.aprovacoes.length);
});
test("item do Tales vai no máximo até Testando, e o Pronto dele fica",()=>{
  const k=chave("Jogo",2,FINO),a=andar([`| ${FINO} | Pronto | feito |`]);
  assert.equal(registrarAndamento({...plano(),etapa:2},a,"Jogo","x").itens[k].situacao,"Testando");
  assert.equal(registrarAndamento({...plano(),etapa:2},andar([`| ${FINO} | Não tem | sem personagem |`]),"Jogo","x").itens[k].situacao,"Testando");
  const dele={situacao:"Pronto",nota:"eu ajustei"};
  assert.deepEqual(registrarAndamento({...plano(),etapa:2,itens:{[k]:dele}},andar([`| ${FINO} | Fazendo | de novo |`]),"Jogo","x").itens[k],dele);
  assert.deepEqual(["Jogo","Aplicativo"].flatMap(t=>[1,2].flatMap(e=>nomes(t,e))).filter(doTales).length,9);
});
test("andamento recusa o que está errado, com o motivo",()=>{
  const l=[`| ${PROG} | Pronto | ok |`];
  assert.throws(()=>andar(l,{etapa:"Qualidade"}),/quem revisa/);assert.throws(()=>andar(l,{etapa:"Planejamento inicial"}),/é do Tales/);
  assert.throws(()=>andar(l,{etapa:"Outra"}),/Não existe a etapa/);assert.throws(()=>andar([]),/vazia/);
  assert.throws(()=>andar([`| ${PROG} | Pronto | |`]),/Falta dizer/);assert.throws(()=>andar([`| ${PROG} | Reprovado | x |`]),/só da revisão/);
  assert.throws(()=>andar(["| Fluxo | Pronto | x |"]),/Não existe "Fluxo" em Produção/);
  assert.throws(()=>registrarAndamento(plano(),andar(l),"Jogo","x"),/está em Qualidade, e não em Produção/);
  assert.throws(()=>lerAndamento(acharBloco("### Painel: andamento\n**Produtor:**\n**Etapa:** Produção").texto,"Jogo"),/Falta a linha "Produtor:"/);
});
const A="a".repeat(40),B="b".repeat(40),LINK=`https://github.com/talesjacob-gif/projetos/blob/${A}/jogos/Acao/X/som%20um.mp3`,CLIMA="Cria o clima",kc=chave("Jogo",2,CLIMA);
const pecasDe=(linhas,mais=[])=>andar([...mais,"","| Item | Material | Quando ou onde | Arquivo |","| --- | --- | --- | --- |",...linhas]);
const emProducao=itens=>({...plano(),etapa:2,itens});
test("material entra no item e volta igual do comentário",()=>{
  const a=pecasDe([`| ${CLIMA} | Vento | Na entrada | ${LINK} |`,`| ${CLIMA} | Chuva | | <https://raw.githubusercontent.com/talesjacob-gif/projetos/${A}/jogos/c.wav> |`],[`| ${CLIMA} | Pronto | dois sons |`]);
  const v=volta(registrarAndamento(emProducao({}),a,"Jogo","2"));
  assert.deepEqual(v.itens[kc],{situacao:"Testando",nota:"",ia:"Codex, 2: dois sons",material:[{nome:"Vento",quando:"Na entrada",arquivo:A+"/jogos/Acao/X/som um.mp3"},{nome:"Chuva",arquivo:A+"/jogos/c.wav"}]});
  assert.equal(pecasDe([`| ${CLIMA} | Vento | | ${LINK} |`]).material.length,1);
});
test("peça refeita volta a esperar, e a igual mantém a decisão",()=>{
  const velho={situacao:"Pronto",nota:"meu",material:[{nome:"Vento",quando:"x",arquivo:A+"/v.mp3",decisao:"mudar",pedido:"mais baixo"},{nome:"Chuva",arquivo:A+"/c.mp3",decisao:"gostei"}]};
  const url=(s,f)=>`https://github.com/talesjacob-gif/projetos/blob/${s}/${f}`,reg=l=>registrarAndamento(emProducao({[kc]:velho}),pecasDe(l),"Jogo","2").itens[kc];
  assert.deepEqual(reg([`| ${CLIMA} | vento | | ${url(B,"v.mp3")} |`]),{situacao:"Testando",nota:"meu",material:[{nome:"Vento",quando:"x",arquivo:B+"/v.mp3",pedido:"mais baixo"},velho.material[1]]});
  assert.deepEqual(reg([`| ${CLIMA} | Chuva | | ${url(A,"c.mp3")} |`]),velho);
  assert.deepEqual(reg([`| ${CLIMA} | Vento | | Retirar |`]),{situacao:"Pronto",nota:"meu",material:[velho.material[1]]});
  assert.equal("material" in reg([`| ${CLIMA} | Vento | | retirar |`,`| ${CLIMA} | Chuva | | retirar |`]),false);
  assert.deepEqual(velho.material[0].decisao,"mudar");
});
test("mudança pedida não fecha só porque a IA disse que está pronto",()=>{
  const com=(material,situacao="Fazendo")=>emProducao({[kc]:{situacao,nota:"",material}}),anda=p=>registrarAndamento(p,andar([`| ${CLIMA} | Pronto | feito |`]),"Jogo","x").itens[kc];
  const mudar={nome:"Vento",arquivo:A+"/v.mp3",decisao:"mudar",pedido:"mais baixo"},bom={nome:"Chuva",arquivo:A+"/c.mp3",decisao:"gostei"};
  let d=anda(com([mudar,bom]));assert.equal(d.situacao,"Fazendo");assert.equal(d.material[0].pedido,"mais baixo");
  assert.equal(anda(com([bom])).situacao,"Pronto");
  assert.equal(anda(com([mudar],"Pronto")).situacao,"Pronto");
});
test("opção escolhida que sai do projeto tira o Pronto do item",()=>{
  const nome=nomes("Aplicativo",1).find(n=>/para o Tales escolher$/.test(n)),k=chave("Aplicativo",1,nome),op=(n,decisao)=>({nome:n,arquivo:`${A}/${n}.png`,...decisao&&{decisao}});
  const tira=(quais,material,linhas=[])=>registrarAndamento({...plano(),etapa:1,itens:{[k]:{situacao:"Pronto",nota:"",material}}},andar([...linhas,"","| Item | Material | Quando ou onde | Arquivo |","| --- | --- | --- | --- |",...quais.map(q=>`| ${nome} | ${q} | | Retirar |`)],{etapa:"Pré-produção",tipo:"Aplicativo"}),"Aplicativo","x").itens[k];
  const tres=[op("Vento","gostei"),op("Lua"),op("Sol")];
  assert.equal(tira(["Vento"],tres).situacao,"Testando");assert.equal(tira(["Vento"],tres,[`| ${nome} | Pronto | troquei |`]).situacao,"Testando");
  assert.equal(tira(["Vento"],[tres[0]]).situacao,"Fazendo");assert.equal(tira(["Lua"],tres).situacao,"Pronto");
});
test("o que o Tales pediu aparece no texto que a IA lê",()=>{
  const t=texto({...emProducao({[kc]:{situacao:"Fazendo",nota:"",material:[{nome:"Vento",arquivo:A+"/v.mp3",decisao:"mudar",pedido:"mais baixo @claude"}]}}),tipo:"Jogo"});
  assert.match(t,/Mudança pedida em \*\*Vento\*\*: mais baixo @\u200bclaude/);
});
test("material errado é recusado, com o motivo",()=>{
  const nega=(l,m)=>assert.throws(()=>pecasDe([l]),m);
  nega(`| Trilha | Vento | | ${LINK} |`,/Não existe "Trilha"/);nega(`| ${CLIMA} | | | ${LINK} |`,/Falta o nome/);
  nega(`| ${CLIMA} | Vento | | https://github.com/talesjacob-gif/projetos/blob/main/v.mp3 |`,/número completo/);
  nega(`| ${CLIMA} | Vento | | https://outro.exemplo/${A}/v.mp3 |`,/deste repositório/);nega(`| ${CLIMA} | Vento | | |`,/deste repositório/);
  nega(`| ${CLIMA} | Vento | | ${LINK.replace(".mp3",".zip")} |`,/não abre o tipo/);nega(`| ${CLIMA} | Vento | | ${LINK.replace("jogos","..")} |`,/não está certo/);
  nega(`| ${CLIMA} | ${"x".repeat(61)} | | ${LINK} |`,/Encurte/);nega(`| ${CLIMA} | a | b | ${LINK} | c |`,/colunas demais/);
  assert.throws(()=>pecasDe([`| ${CLIMA} | Vento | | ${LINK} |`,`| ${CLIMA} | vento | | ${LINK} |`]),/duas vezes/);
});
test("item de escolha fecha com uma opção, e opção refeita volta a esperar",()=>{
  const n="Três caminhos para o visual e o ícone, para o Tales escolher",k=chave("Jogo",1,n),fim=t=>texto(t).split("<!-- dados")[0];
  const L=(s,a)=>`https://github.com/talesjacob-gif/projetos/blob/${s.repeat(40)}/jogos/x/${a}.png`,pre=()=>({...plano(),etapa:1});
  const manda=(p,...m)=>registrarAndamento(p,andar([`| ${n} | Pronto | três caminhos |`,"","| Item | Material | Quando ou onde | Arquivo |","| --- | --- | --- | --- |",...m.map(([nome,s])=>`| ${n} | ${nome} | | ${L(s,nome)} |`)],{etapa:"Pré-produção"}),"Jogo","x");
  const p=manda(pre(),["Forno","a"],["Neblina","a"],["Papel","a"]);assert.equal(p.itens[k].situacao,"Testando");assert.match(fim(p),/Opções: 3\. O Tales ainda não escolheu/);
  p.itens[k].material[1].decisao="gostei";p.itens[k].situacao="Pronto";assert.match(fim(p),/O Tales escolheu \*\*Neblina\*\*/);
  assert.equal(manda(p,["Forno","b"]).itens[k].situacao,"Pronto");
  const q=manda(p,["Neblina","b"]);assert.equal(q.itens[k].situacao,"Testando");assert.match(fim(q),/ainda não escolheu/);
});
test("só conta o título sozinho na linha, e um bloco por comentário",()=>{
  assert.equal(acharBloco("Publique `### Painel: andamento` depois."),null);
  assert.equal(acharBloco("x\r\n## Painel: Revisão\r\na").tipo,"revisao");
  assert.throws(()=>acharBloco("### Painel: andamento\na\n### Painel: revisão\nb"),/mais de um/);
});
test("os guias trazem os nomes certos e um exemplo que funciona",()=>{
  const guia=f=>readFileSync(new URL("../../../biblioteca/"+f,import.meta.url),"utf8"),q=guia("QUALIDADE.md"),a=guia("PAINEL.md");
  for(const [tipo,nome] of [["Jogo","jogo"],["Aplicativo","aplicativo"]]){
    const inicio=`Nomes em ${nome}: `;assert.equal(q.split("\n").find(l=>l.startsWith(inicio)),inicio+nomes(tipo).filter(n=>n!==SO_TALES).join("; ")+".");
    for(const e of [1,2])assert.deepEqual(a.split(`## Itens da ${ETAPAS[e]} de ${nome}\n`)[1].split("\n## ")[0].trim().split("\n"),nomes(tipo,e).map(n=>`- ${n}${doTales(n)?" **(do Tales)**":""}`));
  }
  const exemplo=s=>acharBloco(s.match(/```markdown\n([\s\S]*?)```/)[1]);
  const lido=lerAndamento(exemplo(a).texto,"Jogo");assert.equal(Object.keys(lido.itens).length,2);assert.equal(lido.material.length,2);assert.equal(exemplo(q).tipo,"revisao");
});
const FICHA=["> **Frase.**","### Categoria","Aplicativos","### Nome","Provisório.","### Três palavras","Clareza, confiança e agilidade.","### Direção criativa","- **Ideia central:** um canhoto.","- **Referências:** [Um](https://a.b/c), pela luz;","  outra linha","- **Não pode parecer:** planilha.","","Recado solto.",
  "### Usuário e problema (só aplicativo)","**Quem usa:** o agenciador.","**Precisa:** achar motorista.","**Hoje:** telefone.","### Fluxo principal","1. Publica.","2. Aceita.","","**Toques:** dois.","### Reprova se","1. Some o frete.","### Referências e orientações necessárias","- **Ideia central:** isto não entra."].join("\r\n");
test("a ficha do pedido preenche todos os itens do Planejamento de aplicativo",()=>{
  const f=lerFicha(FICHA,"Aplicativo","App X"),v=n=>f[chave("Aplicativo",0,n)];
  assert.deepEqual(Object.keys(f).sort(),nomes("Aplicativo",0).map(n=>chave("Aplicativo",0,n)).sort());
  assert.equal(v("Nome do aplicativo (provisório ou definitivo)"),"App X\nProvisório.");assert.equal(v("Palavra 3"),"Agilidade");
  assert.equal(v("A ideia central, em uma frase"),"Um canhoto.");assert.equal(v("Referências e o que aproveitar de cada uma"),"Um (https://a.b/c), pela luz;\n  outra linha");
  assert.equal(v("O que não pode parecer"),"Planilha.");assert.equal(v("Os passos até o resultado"),"1. Publica.\n2. Aceita.");assert.equal(v("O menor número de toques possível"),"Dois.");
});
test("os rótulos do modelo preenchem todos os itens de jogo; ficha antiga não preenche nada",()=>{
  const l=(...r)=>r.map(x=>`- **${x}:** x`).join("\n"),f=lerFicha(`### Nome\nProvisório\n### Três palavras\n- Um\n- Dois\n- Três\n### Direção criativa\n${l("Ideia central","Referências","Não pode parecer")}\n### Flow\n| Fase | Exige |\n| --- | --- |\n| 1 | Assar |\n\n${l("Equilíbrio","Ansiedade e tédio","Objetivo e resposta","Três palavras")}\n### História\nUm robô.\n\n${l("Como aparece","Linear ou com escolhas","Caminhos","Três palavras")}\n### Reprova se\n1. x`,"Jogo","J");
  assert.deepEqual(Object.keys(f).sort(),nomes("Jogo",0).map(n=>chave("Jogo",0,n)).sort());
  assert.equal(f[chave("Jogo",0,"Em cada fase ou momento: o que o jogador já sabe e o que o jogo exige")],"Fase · Exige\n1 · Assar");
  assert.deepEqual(lerFicha("### Pilares\nx\n### História\nx\n### Reprova se\nx","Jogo","J"),{});
  assert.deepEqual(lerFicha("### Nome\nProvisório\n### Direção criativa\n_No response_","Jogo","J"),{});assert.deepEqual(lerFicha(null,"Jogo","J"),{});
});
test("a ficha só completa item intocado, nunca marca Pronto e não traz de volta o que foi apagado",()=>{
  const f=lerFicha(FICHA,"Aplicativo","App X"),[a,b,c,d]=Object.keys(f),p={etapa:0,tipo:"Aplicativo",aprovacoes:[],reprovacoes:[],itens:{[a]:{situacao:"Pronto",nota:"meu"},[b]:{situacao:"Não tem",nota:""},[c]:{situacao:"A fazer",nota:""}}};
  assert.equal(preencherDaFicha(p,f),Object.keys(f).length-2);
  assert.deepEqual([p.itens[a].nota,p.itens[b].nota,p.itens[c].situacao],["meu","","Testando"]);
  assert.ok(Object.values(p.itens).every(i=>!i.ficha||i.situacao==="Testando"));
  p.itens[d]={...p.itens[d],situacao:"A fazer",nota:""};const v=volta(p);assert.equal(preencherDaFicha(v,f),0);assert.equal(v.itens[d].nota,"");assert.equal(v.etapa,0);
});
test("retirar a última peça com mudança pedida devolve o item ao que era; com tudo do gosto do Tales, fica Pronto",()=>{
  const parte="Visual",nome="Identidade aplicada em todas as telas",arq=c=>c.repeat(40)+"/x/a.png",com=(antes,sol)=>({etapa:2,tipo:"Aplicativo",aprovacoes:[],reprovacoes:[],itens:{[chave("Aplicativo",2,nome)]:{situacao:"Fazendo",nota:"",...antes&&{antes},material:[{nome:"Lua",arquivo:arq("a"),decisao:"mudar",pedido:"Tirar"},{nome:"Sol",arquivo:arq("b"),...sol&&{decisao:sol}}]}}});
  const fica=(antes,sol,arquivo=null)=>{const d=Object.values(registrarAndamento(com(antes,sol),{quem:"Claude",etapa:2,itens:{},material:[{parte,item:nome,nome:"Lua",quando:"",arquivo}]},"Aplicativo","02/01/2027").itens)[0];return [d.situacao,"antes" in d]};
  assert.deepEqual(fica("Testando","gostei"),["Pronto",false]);assert.deepEqual(fica("Testando",""),["Testando",false]);assert.deepEqual(fica("Testando","gostei",arq("c")),["Testando",false]);
  assert.deepEqual(fica("Testando","mudar"),["Fazendo",true]);assert.deepEqual(fica("","gostei"),["Fazendo",false]);
});
test("retirar a única peça com mudança pedida fecha o item comum; o de escolha continua aberto",()=>{
  const fica=(etapa,parte,nome)=>Object.values(registrarAndamento({etapa,tipo:"Aplicativo",aprovacoes:[],reprovacoes:[],itens:{[chave("Aplicativo",etapa,nome)]:{situacao:"Fazendo",antes:"Testando",nota:"",material:[{nome:"Lua",arquivo:"a".repeat(40)+"/x/a.png",decisao:"mudar",pedido:"Retirar"}]}}},
    {quem:"Claude",etapa,itens:{},material:[{parte,item:nome,nome:"Lua",quando:"",arquivo:null}]},"Aplicativo","02/01/2027").itens)[0].situacao;
  assert.equal(fica(2,"Visual","Identidade aplicada em todas as telas"),"Pronto");
  assert.equal(fica(1,"Telas e identidade visual","Três caminhos para o visual e o ícone, para o Tales escolher"),"Fazendo");
});
