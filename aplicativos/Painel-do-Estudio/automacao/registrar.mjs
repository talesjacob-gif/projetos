// Passa para o Painel o que uma IA publicou na issue: o resultado de uma revisão ou o andamento da
// etapa. Quem chama é .github/workflows/registrar-no-painel.yml ou, na resposta do Claude, claude.yml.
// Os formatos estão em biblioteca/QUALIDADE.md (revisão) e biblioteca/PAINEL.md (andamento).
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

// As mesmas regras do aplicativo: lidas do próprio index.html, para nunca ficarem diferentes.
const pagina=readFileSync(new URL("../index.html",import.meta.url),"utf8");
const nucleo=pagina.match(/\/\/ <nucleo>[\s\S]*?\/\/ <\/nucleo>/)[0];
export const {ETAPAS,SITUACOES,PARTES,MARCA,item,validas,ler,texto}=new Function(nucleo+"\nreturn {ETAPAS,SITUACOES,PARTES,MARCA,item,validas,ler,texto};")();

const PRE=1,PRODUCAO=2,QUALIDADE=3;
export const SO_TALES="Teste no iPhone";
// Itens que dependem do Tales ver, ajustar ou aprovar: a IA vai no máximo até Testando.
export const doTales=nome=>/\bTales\b|^Aprova|^Testar:/.test(nome);
// Contas de aplicativo que dá para reconhecer no comentário.
const APPS={"chatgpt-codex-connector":"codex","claude":"claude","meta-muse-ai":"muse"};
const simples=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[*_`]/g,"").replace(/\s+/g," ").trim();
const erro=m=>{throw new Error(m)};

// O bloco começa no título, sozinho na linha, e vai até o próximo título ou o fim.
const TITULO=/^#{1,6}[ \t]+painel:[ \t]*(revis[aã]o|andamento)[ \t*]*$/i;
export function acharBloco(corpo){
  const linhas=corpo.normalize("NFC").split(/\r?\n/),i=linhas.findIndex(l=>TITULO.test(l));if(i<0)return null;
  const resto=linhas.slice(i+1),fim=resto.findIndex(l=>/^#{1,6}\s/.test(l));
  if(resto.some(l=>TITULO.test(l)))erro("Há mais de um bloco do Painel no mesmo comentário. Publique um por vez.");
  return {tipo:/andamento/i.test(linhas[i])?"andamento":"revisao",texto:resto.slice(0,fim<0?undefined:fim).join("\n")};
}
const campo=(bloco,n)=>bloco.match(new RegExp(`^[^\\p{L}\\n]*${n}[^\\p{L}\\n]*:[^\\p{L}\\p{N}\\n]*([\\p{L}\\p{N}].*?)[\\s*_]*$`,"imu"))?.[1].trim()||erro(`Falta a linha "${n}:".`);
// Lê a tabela. Qualquer dúvida para tudo, com o motivo: nada é registrado pela metade.
function lerTabela(bloco,partes,etapa){
  const itens={},todos=partes.flatMap(x=>x.itens.map(nome=>({nome,parte:x.nome})));
  for(const linha of bloco.split("\n")){
    if(!linha.trim().startsWith("|"))continue;
    const [nome,situacao,...resto]=linha.trim().replace(/^\||\|$/g,"").split("|").map(s=>s.trim());
    if(/^[-: ]*$/.test(nome)||["subetapa","item"].includes(simples(nome)))continue;
    const certo=todos.find(i=>simples(i.nome)===simples(nome))||erro(`Não existe "${nome}" em ${ETAPAS[etapa]}. Os nomes são: ${todos.map(i=>i.nome).join("; ")}.`);
    const s=SITUACOES.find(x=>simples(x)===simples(situacao||""))||erro(`Situação desconhecida em "${certo.nome}": use ${SITUACOES.join(", ")}.`);
    if(itens[certo.nome])erro(`"${certo.nome}" aparece duas vezes.`);
    itens[certo.nome]={parte:certo.parte,situacao:s,motivo:resto.join(" | ").trim()};
  }
  return itens;
}

export function lerRevisao(bloco,tipo){
  const quem=campo(bloco,"Revisor"),produtor=campo(bloco,"Produtor"),resultado=simples(campo(bloco,"Resultado")).replace(/\W+$/,"");
  if(simples(quem)===simples(produtor))erro("Quem produziu não registra a própria revisão.");
  if(!["passou","reprovado"].includes(resultado))erro('O resultado precisa ser "passou" ou "reprovado".');
  const partes=PARTES[tipo][QUALIDADE],itens=lerTabela(bloco,partes,QUALIDADE);delete itens[SO_TALES];
  for(const [n,i] of Object.entries(itens))if(i.situacao==="Reprovado"&&!i.motivo)erro(`Falta o motivo da reprovação em "${n}".`);
  const faltam=partes.flatMap(x=>x.itens).filter(i=>i!==SO_TALES&&!itens[i]);if(faltam.length)erro(`Faltam subetapas: ${faltam.join("; ")}.`);
  const reprovou=Object.values(itens).some(i=>i.situacao==="Reprovado");
  if(reprovou!==(resultado==="reprovado"))erro(reprovou?'Há subetapa reprovada, mas o resultado não é "reprovado".':'O resultado é "reprovado", mas nenhuma subetapa está reprovada.');
  return {quem,resultado,itens};
}
export function lerAndamento(bloco,tipo){
  const quem=campo(bloco,"Produtor"),nome=campo(bloco,"Etapa"),etapa=ETAPAS.findIndex(e=>simples(nome).replace(/^\d\W*/,"").replace(/\W+$/,"")===simples(e));
  if(etapa<0)erro(`Não existe a etapa "${nome}".`);
  if(etapa!==PRE&&etapa!==PRODUCAO)erro(etapa===QUALIDADE?"Na Qualidade, quem registra é quem revisa, com o bloco de revisão.":"O Planejamento inicial é do Tales.");
  const itens=lerTabela(bloco,PARTES[tipo][etapa],etapa);
  if(!Object.keys(itens).length)erro("A tabela está vazia.");
  for(const [n,i] of Object.entries(itens)){
    if(i.situacao==="Reprovado")erro(`Reprovado é só da revisão, na Qualidade. Corrija "${n}".`);
    if(["Pronto","Não tem"].includes(i.situacao)&&!i.motivo)erro(`Falta dizer o que foi feito, ou por que não tem, em "${n}".`);
  }
  return {quem,etapa,itens};
}

const conferirEtapa=(plano,etapa)=>{if(plano.etapa!==etapa)erro(`No Painel, o projeto está em ${plano.etapa===null?"nenhuma etapa":plano.etapa>3?"pronto":ETAPAS[plano.etapa]}, e não em ${ETAPAS[etapa]}.`)};
// A anotação da IA tem campo próprio. O texto do Tales nunca é tocado.
const anotar=(d,quem,data,motivo)=>{if(motivo)d.ia=`${quem}, ${data}: ${motivo}`;else delete d.ia};
// Revisão: só mexe na Qualidade e só pode reprovar. Aprovar continua sendo do Tales.
export function registrarRevisao(plano,revisao,tipo,data){
  conferirEtapa(plano,QUALIDADE);const p={...structuredClone(plano),tipo};
  for(const [nome,{parte,situacao,motivo}] of Object.entries(revisao.itens)){
    const d=item(p,QUALIDADE,parte,nome);d.situacao=situacao;
    anotar(d,revisao.quem,data,motivo);
  }
  if(revisao.resultado==="reprovado"){
    p.etapa=PRODUCAO;p.aprovacoes=validas(PRODUCAO,p.aprovacoes);p.reprovacoes=[...p.reprovacoes,{etapa:QUALIDADE,data}];
  }
  return p;
}
// Andamento: só mexe nos itens listados, na etapa em que o projeto está. Nunca muda a etapa.
export function registrarAndamento(plano,andamento,tipo,data){
  conferirEtapa(plano,andamento.etapa);const p={...structuredClone(plano),tipo};
  for(const [nome,{parte,situacao,motivo}] of Object.entries(andamento.itens)){
    const d=item(p,andamento.etapa,parte,nome);
    const fechado=s=>["Pronto","Não tem"].includes(s);
    if(doTales(nome)){if(fechado(d.situacao))continue;d.situacao=fechado(situacao)?"Testando":situacao}
    else d.situacao=situacao;
    anotar(d,andamento.quem,data,motivo);
  }
  return p;
}

async function principal(){
  const {GITHUB_EVENT_PATH,GITHUB_REPOSITORY:repo,GH_TOKEN,RESPOSTA,ACEITA,ISSUE}=process.env,{issue,comment}=JSON.parse(readFileSync(GITHUB_EVENT_PATH,"utf8"));
  const numero=issue?.number||Number(ISSUE);
  const api=async(caminho,metodo="GET",corpo)=>{
    const r=await fetch(`https://api.github.com/repos/${repo}/${caminho}`,{method:metodo,headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+GH_TOKEN},body:corpo&&JSON.stringify(corpo)});
    if(!r.ok)throw new Error(`O GitHub respondeu com erro ${r.status}.`);return r.json();
  };
  const buscar=async()=>{for(let n=1;;n++){const l=await api(`issues/${numero}/comments?per_page=100&page=${n}`),c=l.find(c=>c.author_association==="OWNER"&&(c.body||"").startsWith(MARCA));if(c||l.length<100)return c}};
  // Com RESPOSTA, o texto é o que o Claude respondeu na própria automação, que já conferiu quem chamou.
  if(!RESPOSTA&&comment.author_association!=="OWNER")return;
  let bloco,aviso,tentou=false;
  try{
    bloco=acharBloco(RESPOSTA?readFileSync(RESPOSTA,"utf8"):comment.body);
    if(!bloco)return console.log("Sem bloco do Painel.");
    // Num parecer o Claude só revisa; numa produção, só diz o andamento.
    if(ACEITA&&ACEITA!==bloco.tipo)erro(ACEITA==="revisao"?"Num parecer, o Claude só registra a revisão.":"Quem produziu não registra a própria revisão.");
    const pedido=issue||await api("issues/"+numero),tipo=/### Categoria\s+Aplicativos/.test(pedido.body||"")?"Aplicativo":"Jogo";
    const lido=(bloco.tipo==="revisao"?lerRevisao:lerAndamento)(bloco.texto,tipo);
    const app=RESPOSTA?"claude":APPS[comment.performed_via_github_app?.slug];
    if(app&&!simples(lido.quem).includes(app))erro(`Quem publicou foi ${app[0].toUpperCase()+app.slice(1)}, mas o nome no bloco é ${lido.quem}.`);
    const c=await buscar()||erro("Este projeto ainda não tem planejamento salvo. O Tales precisa abrir o projeto no Painel e tocar em Salvar. Depois, publique o bloco de novo.");
    const data=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo"}).format(RESPOSTA?new Date():new Date(comment.created_at));
    const registrar=bloco.tipo==="revisao"?registrarRevisao:registrarAndamento;
    // Outro registro, ou o Tales, pode gravar ao mesmo tempo. Grava sobre a versão mais nova, confere e repete.
    for(let vez=1,la=c;;vez++){
      const antes=ler(la),novo=texto(registrar(antes,lido,tipo,data));
      const agora=await buscar();
      if(agora.updated_at===la.updated_at){
        tentou=true;await api("issues/comments/"+la.id,"PATCH",{body:novo});
        await new Promise(r=>setTimeout(r,1500+Math.random()*1500));
        la=await buscar();const d=ler(la);
        if(lido.resultado==="reprovado"?d.etapa===PRODUCAO&&d.reprovacoes.length>antes.reprovacoes.length:d.etapa!==antes.etapa||texto({...d,tipo})===texto(registrar(d,lido,tipo,data)))break;
      }else la=agora;
      if(vez===5)erro("O Painel estava sendo mudado ao mesmo tempo.");
    }
    if(bloco.tipo==="revisao")aviso=lido.resultado==="reprovado"
      ?`**Revisão registrada no Painel: reprovado.** O projeto voltou para a Produção. O motivo está em cada subetapa da Qualidade.`
      :`**Revisão registrada no Painel: passou.** O projeto continua na Qualidade. Falta o teste no iPhone e a aprovação do Tales.`;
    // O andamento é frequente: em vez de outro comentário, só um joinha no que foi publicado.
    else if(!RESPOSTA)await api(`issues/comments/${comment.id}/reactions`,"POST",{content:"+1"}).catch(()=>{});
  }catch(e){
    const guia=bloco?.tipo==="andamento"?"PAINEL.md":"QUALIDADE.md#registrar-a-revisão-no-painel";
    const oque=bloco?.tipo==="andamento"?"o andamento":"a revisão",motivo=e.message.replace(/@/g,"@\u200b");
    aviso=tentou?`**Não deu para confirmar se ${oque} foi para o Painel.** ${motivo}\n\nConfira o Painel antes de publicar de novo.`
      :`**${oque[0].toUpperCase()+oque.slice(1)} não foi para o Painel.** ${motivo}\n\nNada mudou. O formato está no [guia](https://github.com/${repo}/blob/main/biblioteca/${guia}).`;process.exitCode=1;
  }
  if(aviso)await api(`issues/${numero}/comments`,"POST",{body:aviso});
}
if(process.argv[1]===fileURLToPath(import.meta.url))await principal();
