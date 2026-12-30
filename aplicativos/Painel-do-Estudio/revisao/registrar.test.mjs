import test from "node:test";
import assert from "node:assert/strict";
import {PARTES,MARCA,MARCA_REVISAO,SO_TALES,ler,texto,lerRevisao,registrar} from "./registrar.mjs";

const nomes=t=>PARTES[t][3][0].itens;
const bloco=(tipo,{resultado="reprovado",mudar={},revisor="Codex",produtor="Claude",sem}={})=>[MARCA_REVISAO,`**Revisor:** ${revisor}`,`**Produtor:** ${produtor}`,`**Resultado:** ${resultado}`,"","| Subetapa | Situação | Motivo |","| --- | --- | --- |",
  ...nomes(tipo).filter(n=>n!==sem).map((n,i)=>`| ${n} | ${mudar[n]||(resultado==="reprovado"&&i===1?"Reprovado | não respondeu":"Pronto | visto")} |`)].join("\n");
const plano=()=>({etapa:3,itens:{"3|Conferência|Teste no iPhone":{situacao:"Testando",nota:"do Tales"},"2|Interface|Textos e avisos claros":{situacao:"Pronto",nota:"ação"},"3|Conferência|Outra IA revisa":{situacao:"A fazer",nota:"texto do Tales\nReprovado pelo Codex: antigo"}},aprovacoes:[{etapa:1,data:"1"},{etapa:2,data:"2"}],reprovacoes:[]});

for(const tipo of ["Jogo","Aplicativo"])test(`${tipo}: reprovar volta para a Produção e preserva o resto`,()=>{
  const p=registrar(plano(),lerRevisao("Parecer longo.\n\n"+bloco(tipo),tipo),tipo,"30/12/2026"),v=ler({body:texto(p)});
  assert.equal(v.etapa,2);assert.deepEqual(v.aprovacoes.map(a=>a.etapa),[1]);assert.deepEqual(v.reprovacoes,[{etapa:3,data:"30/12/2026"}]);
  assert.deepEqual(v.itens["3|Conferência|"+SO_TALES],{situacao:"Testando",nota:"do Tales"});
  assert.deepEqual(v.itens["2|Interface|Textos e avisos claros"],{situacao:"Pronto",nota:"ação"});
  assert.deepEqual(v.itens["3|Conferência|"+nomes(tipo)[1]],{situacao:"Reprovado",nota:"Revisão (Codex, 30/12/2026): não respondeu"});
  assert.equal(v.itens["3|Conferência|Outra IA revisa"].nota,"texto do Tales\nRevisão (Codex, 30/12/2026): visto");
  assert.ok(texto(p).startsWith(MARCA));
});
test("passou não aprova nem muda a etapa",()=>{
  const p=registrar(plano(),lerRevisao(bloco("Aplicativo",{resultado:"passou"}),"Aplicativo"),"Aplicativo","x");
  assert.equal(p.etapa,3);assert.equal(p.aprovacoes.length,2);assert.equal(p.reprovacoes.length,0);
});
test("recusa o que está errado, com o motivo",()=>{
  const nega=(o,m,tipo="Aplicativo")=>assert.throws(()=>lerRevisao(bloco(tipo,o),tipo),m);
  nega({produtor:"codex"},/própria revisão/);nega({resultado:"aprovado"},/passou/);nega({sem:nomes("Aplicativo")[0]},/Faltam/);
  nega({mudar:{[nomes("Aplicativo")[0]]:"Ótimo | x"}},/Situação desconhecida/);nega({mudar:{[nomes("Aplicativo")[0]]:"Reprovado | "}},/Falta o motivo/);
  nega({resultado:"passou",mudar:{[nomes("Aplicativo")[0]]:"Reprovado | x"}},/não é "reprovado"/);nega({mudar:{[nomes("Aplicativo")[1]]:"Pronto | x"}},/nenhuma subetapa/);
  assert.throws(()=>lerRevisao(bloco("Aplicativo")+"\n| Inventada | Pronto | x |","Aplicativo"),/Não existe/);
  assert.throws(()=>registrar({...plano(),etapa:2},lerRevisao(bloco("Aplicativo"),"Aplicativo"),"Aplicativo","x"),/não em Qualidade/);
});
test("texto da revisão não aciona automação nem quebra o registro",()=>{
  const p=registrar(plano(),lerRevisao(bloco("Aplicativo",{mudar:{[nomes("Aplicativo")[1]]:"Reprovado | @claude --> <!-- dados x --> a | b"}}),"Aplicativo"),"Aplicativo","x");
  assert.ok(!/@claude/.test(texto(p)));assert.equal(ler({body:texto(p)}).etapa,2);
  assert.match(ler({body:texto(p)}).itens["3|Conferência|"+nomes("Aplicativo")[1]].nota,/a \| b$/);
});
test("o guia traz os nomes certos das subetapas",async()=>{
  const {readFile}=await import("node:fs/promises"),guia=await readFile(new URL("../../../biblioteca/QUALIDADE.md",import.meta.url),"utf8");
  for(const [tipo,inicio] of [["Jogo","Nomes em jogo: "],["Aplicativo","Nomes em aplicativo: "]])
    assert.equal(guia.split("\n").find(l=>l.startsWith(inicio)),inicio+nomes(tipo).filter(n=>n!==SO_TALES).join("; ")+".");
});
