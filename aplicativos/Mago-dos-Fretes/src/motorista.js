import {VEICULOS,MOTORISTAS,PASSOS,aceitar,avancar,abertosPara} from "./regras.js";
import {ler,mudar,aoMudar,lembrar,quemSou} from "./dados.js";
import {$,canhoto,avisar,conectado,preparar,aoTocar} from "./comum.js";
let eu=MOTORISTAS.find(m=>m.id===quemSou())||MOTORISTAS[0],aberto=null;
const DIZ=["","Esperando o agenciador aprovar.","Aprovado. Pode ir carregar.","Boa viagem. Carimbe na entrega.","Entrega concluída."];

function pintar(){
  const s=ler(),livres=abertosPara(s,eu),meus=s.fretes.filter(f=>f.motorista===eu.id).sort((a,b)=>(a.passo===4)-(b.passo===4)||b.id-a.id),nao=s.fretes.filter(f=>f.recusados.includes(eu.id));
  const f=aberto&&s.fretes.find(x=>x.id===aberto);
  // O frete aberto sumiu porque outro aceitou: diz o motivo e volta para a lista.
  if(aberto&&(!f||f.motorista!==eu.id&&!livres.includes(f))){aberto=null;avisar("Este frete acabou de sair da lista. Veja os outros.",true)}
  $("detalhe").hidden=!aberto;$("inicio").hidden=!!aberto;
  if(aberto)$("frete").innerHTML=canhoto(f,{botoes:'<button class="cheio" data-acao="aceitar">Aceitar este frete</button>'});
  $("livres").innerHTML=livres.map(x=>canhoto(x,{abre:true})).join("")||`<p class="vazio">Nenhum frete para ${VEICULOS[eu.veiculo]} agora. Quando aparecer um, ele entra aqui.</p>`;
  $("meus").innerHTML=(meus.map(x=>canhoto(x,{quem:DIZ[x.passo],botoes:x.passo===2||x.passo===3?`<button class="cheio" data-acao="carimbar" data-passo="${x.passo+1}">Carimbar: ${PASSOS[x.passo+1]}</button>`:""})).join("")
    +nao.map(x=>`<p class="vazio">O agenciador não aprovou você no frete nº ${x.id}.</p>`).join(""))||'<p class="vazio">O frete que você aceitar fica guardado aqui.</p>';
}
$("eu").innerHTML=MOTORISTAS.map(m=>`<option value="${m.id}"${m===eu?" selected":""}>${m.nome} · ${VEICULOS[m.veiculo]}</option>`).join("");
$("eu").onchange=e=>{eu=MOTORISTAS.find(m=>m.id===e.target.value);lembrar("motorista",eu.id);quemSou(eu.id);aberto=null;pintar()};
const voltar=()=>{aberto=null;pintar()};$("voltar").onclick=voltar;
aoTocar(document.querySelector("main"),{
  abrir:id=>{aberto=id;pintar();scrollTo(0,0);$("voltar").focus({preventScroll:true})},
  aceitar:async id=>{if(!conectado())return;try{await mudar(s=>aceitar(s,id,eu));aberto=null;avisar("Frete aceito. Agora o agenciador confere e aprova.")}catch(e){aberto=null;throw e}finally{pintar();scrollTo(0,$("meus").offsetTop-90)}},
  carimbar:async(id,b)=>{if(!conectado())return;const p=+b.dataset.passo;try{await mudar(s=>avancar(s,id,eu,p));avisar(`Carimbado: ${PASSOS[p]}.`)}finally{pintar()}}
});
quemSou(eu.id);preparar();pintar();aoMudar(pintar);
