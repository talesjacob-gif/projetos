import {VEICULOS,MOTORISTAS,PASSOS,DURA,aceitar,avancar,abertosPara,tocando,passar,disponivel,livre,onda} from "./regras.js";
import {ler,mudar,aoMudar,lembrar,quemSou} from "./dados.js";
import {$,esc,linha,semana,motivo,falta,avisar,conectado,preparar,aoTocar} from "./comum.js";
import {canhotoDePapel,marca,carimbar} from "./papel.js";
import {tocar,parar} from "./toque.js";
let eu=MOTORISTAS.find(m=>m.id===quemSou())||MOTORISTAS[0],aberto=null,todos=false,batendo=false,chamada=null,vistos={};
const DIZ=["","Aceito. Agora o agenciador confere e aprova.","Aprovado. Pode ir carregar.","Boa viagem. Carimbe quando entregar.","Entregue. Obrigado!"],POUCOS=5;
const porque=f=>esc(motivo(f.ajuste,true))+(eu.gosta.includes(f.destino.slice(-2))?" · rota que você prefere":"");

function pintar(){
  if(batendo)return;
  const s=ler(),livres=abertosPara(s,eu),meus=s.fretes.filter(f=>f.motorista===eu.id).sort((a,b)=>b.id-a.id),anda=meus.filter(f=>f.passo<4),fim=meus.filter(f=>f.passo===4),f=aberto&&(livres.find(x=>x.id===aberto)||fim.find(x=>x.id===aberto));
  // O frete aberto sumiu porque outro aceitou: diz o motivo e volta para a lista.
  if(aberto&&!f){aberto=null;avisar("Este frete acabou de sair da lista. Veja os outros.",true)}
  const ligado=!s.fora.includes(eu.id),l=livre(s,eu),indo=l.quando>Date.now()+6e4;
  $("nome").textContent=eu.nome;$("veiculo").textContent=VEICULOS[eu.veiculo];
  $("ligado").setAttribute("aria-checked",ligado);$("estado").textContent=ligado?"Disponível":"Indisponível";
  $("onde").textContent=!ligado?"O celular não toca. A lista continua aqui.":indo?`Vazio em ${l.cidade}, ${semana(l.quando,{day:"2-digit",month:"2-digit"})} às ${new Date(l.quando).getHours()}h`:`Perto de ${l.cidade}, vazio agora`;
  $("detalhe").hidden=$("pe").hidden=!aberto;$("inicio").hidden=!!aberto;
  if(aberto){$("frete").innerHTML=canhotoDePapel(f);$("frete").dataset.id=f.id;$("porque").textContent="";if(f.ajuste)$("porque").innerHTML=porque(f);$("aceitar").hidden=f.passo!==0}
  $("andamento").hidden=!anda.length;
  $("anda").innerHTML=anda.map(x=>`<div class="meu" data-id="${x.id}">${canhotoDePapel(x)}<p class="diz">${DIZ[x.passo]}</p>${x.passo>1?`<button class="acao" type="button" data-acao="carimbar" data-passo="${x.passo+1}">Carimbar: ${PASSOS[x.passo+1]}</button>`:""}</div>`).join("");
  $("livres").innerHTML=livres.slice(0,todos?undefined:POUCOS).map(x=>linha(x,{nota:porque(x),selo:onda(x).n<2?"Chamado para você":""})).join("")
    +(!todos&&livres.length>POUCOS?`<button class="leve" type="button" data-acao="todos">Ver os outros ${livres.length-POUCOS}</button>`:"")
    ||`<p class="vazio">Nenhum frete de ${VEICULOS[eu.veiculo]} em que você chegue a tempo. Quando aparecer um bom para você, o celular toca.</p>`;
  const nao=s.fretes.filter(x=>x.recusados.includes(eu.id));
  $("feitos").hidden=!fim.length&&!nao.length;
  $("fim").innerHTML=nao.map(x=>`<p class="vazio">O agenciador não aprovou você no frete nº ${x.id}.</p>`).join("")+fim.map(x=>linha(x,{nota:"Entregue"})).join("");
  // O agenciador aprovou em outro aparelho: o carimbo bate aqui também.
  const novo=anda.find(x=>x.passo===2&&vistos[x.id]===1);vistos=Object.fromEntries(meus.map(x=>[x.id,x.passo]));
  if(novo&&!aberto&&!chamada){const b=$("anda").querySelector(`[data-id="${novo.id}"] .bilhete`);b.querySelector('[data-passo="2"]').outerHTML=marca(2,false);avisar(`Aprovado no frete nº ${novo.id}. Pode ir carregar.`);bater(b,2)}
}
async function bater(bilhete,n){batendo=true;try{await carimbar(bilhete,n);await new Promise(r=>setTimeout(r,500))}finally{batendo=false}}

// A chamada: um frete por vez, com o tempo correndo.
function chamar(){
  if(batendo)return;
  const s=ler(),l=navigator.onLine?tocando(s,eu):[],f=chamada&&l.find(x=>x.id===chamada.id)||null;
  if(chamada&&!f){
    const x=s.fretes.find(y=>y.id===chamada.id);fechar();
    avisar(!x?"Este frete foi retirado.":x.passo?"Outro motorista aceitou primeiro.":"O tempo acabou. O frete continua na sua lista.",!x||x.passo>0);pintar();
  }
  if(!chamada&&l.length){
    chamada=l[0];$("ch-porque").innerHTML=porque(chamada);$("ch-frete").innerHTML=canhotoDePapel(chamada);$("chamada").dataset.id=chamada.id;
    if(!$("chamada").open)$("chamada").showModal();$("chamada").scrollTop=0;$("ch-aceitar").focus({preventScroll:true});tocar();
  }
  if(chamada){$("ch-tempo").textContent=falta(chamada.ate);$("ch-barra").style.transform=`scaleX(${Math.max(0,Math.min(1,(chamada.ate-Date.now())/DURA))})`}
}
function fechar(){parar();chamada=null;if($("chamada").open)$("chamada").close()}
async function aceite(id,bilhete){
  if(!conectado())return;parar();
  try{await mudar(s=>aceitar(s,id,eu));vistos[id]=1;await bater(bilhete,1);avisar("Frete aceito. Agora o agenciador confere e aprova.")}
  finally{fechar();aberto=null;pintar();scrollTo(0,0)}
}
aoTocar($("chamada"),{
  aceitar:id=>aceite(id,$("ch-frete").firstElementChild),
  passar:async id=>{await mudar(s=>passar(s,id,eu));fechar();avisar("Tudo bem. O frete continua na sua lista.");pintar();chamar()}
});
$("chamada").addEventListener("cancel",e=>e.preventDefault());

$("eu").innerHTML=MOTORISTAS.map(m=>`<option value="${m.id}"${m===eu?" selected":""}>${m.nome} · ${VEICULOS[m.veiculo]}</option>`).join("");
$("eu").onchange=e=>{eu=MOTORISTAS.find(m=>m.id===e.target.value);lembrar("motorista",eu.id);quemSou(eu.id);aberto=null;todos=false;vistos={};fechar();pintar();chamar()};
$("ligado").onclick=async()=>{const sim=$("ligado").getAttribute("aria-checked")!=="true";await mudar(s=>disponivel(s,eu,sim));pintar();chamar()};
$("voltar").onclick=()=>{aberto=null;pintar()};
$("aceitar").onclick=async e=>{const b=e.currentTarget;if(b.disabled)return;b.disabled=true;try{await aceite(aberto,$("frete").firstElementChild)}catch(x){avisar(x.message,true)}finally{b.disabled=false}};
aoTocar($("inicio"),{
  abrir:id=>{aberto=id;pintar();scrollTo(0,0);$("voltar").focus({preventScroll:true})},
  todos:()=>{todos=true;pintar()},
  carimbar:async(id,b)=>{if(!conectado())return;const n=+b.dataset.passo;try{await mudar(s=>avancar(s,id,eu,n));await bater(b.closest(".meu").querySelector(".bilhete"),n);if(n===4)avisar(DIZ[n])}finally{pintar()}}
});
quemSou(eu.id);preparar();pintar();chamar();
aoMudar(()=>{pintar();chamar()});
// As ondas andam com o relógio: confere a cada segundo e só redesenha a lista quando ela muda.
let foto="";setInterval(()=>{chamar();const nova=abertosPara(ler(),eu).map(f=>f.id+":"+onda(f).n).join();if(nova!==foto){if(foto)pintar();foto=nova}},1000);
