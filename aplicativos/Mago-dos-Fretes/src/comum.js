import {VEICULOS,dinheiro} from "./regras.js";
import {recomecar} from "./dados.js";
export const $=id=>document.getElementById(id);
export const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
export const semana=(d,o)=>new Date(d).toLocaleDateString("pt-BR",{weekday:"short",...o}).replace(".","").replace(",","");
export const dataCurta=d=>semana(d+"T12:00",{day:"2-digit",month:"2-digit"});
// Por que este motorista foi indicado. Diz a distância, nunca onde ele está.
export function motivo(a,voce){
  const quando=a.quando&&a.quando>Date.now()?`, ${new Date(a.quando).toDateString()===new Date().toDateString()?"hoje":semana(a.quando)} às ${new Date(a.quando).getHours()}h`:"";
  return (a.km?`${voce?"Você fica":"Fica"} vazio a ${a.km.toLocaleString("pt-BR")} km da coleta`:`${voce?"Você fica":"Fica"} vazio na cidade da coleta`)+quando;
}
export const falta=(ate,agora=Date.now())=>{const s=Math.max(0,Math.ceil((ate-agora)/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`};
// Um frete em poucas linhas. O canhoto inteiro abre com um toque.
export const linha=(f,{nota="",selo="",botoes=""}={})=>`<article class="tira" data-id="${f.id}"><button class="linha" type="button" data-acao="abrir">${selo?`<b class="selo">${selo}</b>`:""}
  <span class="rota">${esc(f.origem)} <i aria-label="até">→</i> ${esc(f.destino)}</span><span class="preco">${dinheiro(f.valor)}</span>
  <span class="info">${VEICULOS[f.veiculo]} · ${esc(f.carga)} · ${dataCurta(f.data)}</span>${nota?`<span class="nota">${nota}</span>`:""}</button>${botoes?`<div class="botoes">${botoes}</div>`:""}</article>`;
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
