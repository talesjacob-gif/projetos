// Tela de amostra: as regras são as do aplicativo; os fretes ficam só na memória e somem ao recarregar.
import {inicial,publicar,aceitar,decidir,avancar,abertosPara,MOTORISTAS,VEICULOS,PASSOS,dia} from "./regras.js";
import {canhotoDePapel,carimbar} from "./papel.js";
const $=id=>document.getElementById(id),eu=MOTORISTAS[0],DIZ=["","Aceito. Agora o agenciador aprova.","Aprovado. Pode ir carregar.","Carregado. Boa viagem.","Entregue. Obrigado!"];
let estado,meu,n;
function comecar(){
  estado={...inicial(),fretes:[],proximo:1};meu=null;n=0;
  publicar(estado,{origem:"Ribeirão Preto/SP",destino:"Goiânia/GO",km:"700",data:dia(3),carga:"Açúcar ensacado",veiculo:"carreta",valor:"5.200"});
  publicar(estado,{origem:"Londrina/PR",destino:"Cuiabá/MT",km:"1.000",data:dia(5),carga:"Peças",veiculo:"carreta",valor:"6.500"});
  publicar(estado,{origem:"São José do Rio Preto/SP",destino:"Vitória da Conquista/BA",km:"1.400",data:dia(7),carga:"Móveis",veiculo:"carreta",valor:"10.800"});for(const f of estado.fretes)f.inicio=0;pintar();
}
function pintar(lado){
  const l=meu?[meu]:abertosPara(estado,eu);n=Math.min(n,l.length-1);
  $("titulo").textContent="Fretes abertos";$("conta").textContent=`${VEICULOS[eu.veiculo]} · ${n+1} de ${l.length} no talão`;$("diz").hidden=true;
  $("antes").hidden=$("depois").hidden=!!meu;$("antes").disabled=n===0;$("depois").disabled=n===l.length-1;
  $("frete").innerHTML=canhotoDePapel(l[n]);botao();
  if(lado&&!matchMedia("(prefers-reduced-motion:reduce)").matches)$("frete").firstElementChild.animate([{transform:`translateX(${lado*60}%) rotate(${lado*6}deg)`,opacity:0},{transform:"none",opacity:1}],{duration:260,easing:"cubic-bezier(.2,.8,.3,1)"});
}
const botao=()=>{$("acao").textContent=!meu?"Aceitar este frete":meu.passo<4?"Ver o carimbo: "+PASSOS[meu.passo+1]:"Ver outros fretes"};
const ir=d=>{const l=abertosPara(estado,eu);if(!meu&&l[n+d]){n+=d;pintar(d)}};
$("antes").onclick=()=>ir(-1);$("depois").onclick=()=>ir(1);
let x0=null;$("frete").addEventListener("touchstart",e=>{x0=e.touches[0].clientX},{passive:true});$("frete").addEventListener("touchend",e=>{const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>60)ir(d<0?1:-1)});
$("acao").onclick=async()=>{
  const b=$("acao");if(b.disabled)return;if(meu?.passo===4)return comecar();
  b.disabled=true;
  try{
    if(!meu)meu=aceitar(estado,abertosPara(estado,eu)[n].id,eu);else if(meu.passo===1)decidir(estado,meu.id,true);else avancar(estado,meu.id,eu,meu.passo+1);
    await carimbar($("frete").firstElementChild,meu.passo);
    $("titulo").textContent="Seu frete";$("conta").textContent=eu.nome;$("diz").textContent=DIZ[meu.passo];$("diz").hidden=false;$("antes").hidden=$("depois").hidden=true;$("frete").querySelector(".marcas").setAttribute("aria-label","Carimbos até agora: "+PASSOS.slice(0,meu.passo+1).join(", "));botao();
  }finally{b.disabled=false}
};
$("recomecar").onclick=comecar;comecar();
