import {VEICULOS,PASSOS,dinheiro} from "./regras.js";
import {recomecar} from "./dados.js";
export const $=id=>document.getElementById(id);
export const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
export const dataCurta=d=>new Date(d+"T12:00").toLocaleDateString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit"}).replace(".","");
// O canhoto: o frete inteiro, com um carimbo em cada passo que já aconteceu.
export function canhoto(f,{quem="",botoes="",abre=false}={}){
  const corpo=`<span class="rota">${esc(f.origem)} <i aria-label="até">→</i> ${esc(f.destino)}</span>
    <span class="valor">${dinheiro(f.valor)}</span>
    <span class="detalhes">${VEICULOS[f.veiculo]} · ${f.km.toLocaleString("pt-BR")} km<br>${esc(f.carga)} · carrega ${dataCurta(f.data)}</span>`;
  const passos=`<ol class="carimbos" aria-label="Situação: ${PASSOS[f.passo]}">${PASSOS.map((p,n)=>`<li class="${n<=f.passo?"feito":""}"><span aria-hidden="true">${n<=f.passo?"✓":""}</span>${p}</li>`).join("")}</ol>`;
  return `<article class="canhoto" data-id="${f.id}"><small>Frete nº ${f.id}${quem?" · "+esc(quem):""}</small>${abre?`<button class="abrir" data-acao="abrir">${corpo}<b class="ver">Ver frete ›</b></button>`:`<div class="abrir">${corpo}</div>`}${passos}${botoes?`<div class="botoes">${botoes}</div>`:""}</article>`;
}
let some;
export function avisar(texto,erro){const a=$("aviso");a.textContent=texto;a.className=erro?"erro":"";a.hidden=false;clearTimeout(some);some=setTimeout(()=>{a.hidden=true},6000)}
// Publicar, aceitar e decidir dependem de conexão. Sem ela, nada muda e nada do que foi escrito se perde.
export function conectado(){if(navigator.onLine)return true;avisar("Sem internet. Nada foi enviado; tente de novo quando a conexão voltar.",true);return false}
const rede=()=>{$("rede").hidden=navigator.onLine};
export function preparar(){
  addEventListener("online",rede);addEventListener("offline",rede);rede();
  $("recomecar").onclick=()=>{if(confirm("Apagar os testes e voltar aos fretes do começo?")){recomecar();location.reload()}};
}
// Toque repetido não repete a ação: o botão espera a resposta.
export function aoTocar(onde,acoes){
  onde.addEventListener("click",async e=>{
    const b=e.target.closest("[data-acao]");if(!b||b.disabled)return;
    b.disabled=true;try{await acoes[b.dataset.acao](+b.closest("[data-id]")?.dataset.id,b)}catch(x){avisar(x.message,true)}finally{b.disabled=false}
  });
}
