// O canhoto de papel, caminho visual escolhido. Só desenho: as regras ficam em regras.js.
import {VEICULOS,PASSOS,dinheiro} from "./regras.js";
import {esc} from "./comum.js";
const CHAPEU=await fetch(new URL("../icone/chapeu.svg",import.meta.url)).then(r=>r.text()).then(t=>t.match(/ d="([^"]+)"/)[1]).catch(()=>"");
// Uma forma por passo, para reconhecer sem depender da cor.
const FORMAS=[e=>`<circle r="${40-e}"/>`,e=>`<rect x="${e-46}" y="${e-28}" width="${92-2*e}" height="${56-2*e}" rx="7"/>`,e=>`<path transform="scale(${1-e/42})" d="M-45 0-25-35H25L45 0 25 35H-25Z"/>`,e=>`<ellipse rx="${48-e}" ry="${32-e}"/>`,e=>`<circle r="${40-e}"/>`];
const GIRO=[-11,7,-6,5,-9],CHEIO=[1,0,0,0,1];
export function marca(n,feito){
  const c=CHEIO[n]?"var(--papel)":"var(--tinta)";
  return `<svg class="marca ${feito?"feita":"vazia"}" data-passo="${n}" viewBox="-52 -44 104 88" aria-hidden="true">${feito?`<g transform="rotate(${GIRO[n]})" filter="url(#tinta)"><g fill="${CHEIO[n]?"var(--tinta)":"none"}" stroke="var(--tinta)" stroke-width="3.8">${FORMAS[n](0)}</g><g fill="none" stroke="${c}" stroke-width="1.4">${FORMAS[n](6)}</g><path transform="translate(-15 ${n===1||n===3?-20:-25}) scale(.041) translate(-389 -130)" fill="${c}" stroke="${c}" stroke-width="16" fill-rule="evenodd" d="${CHAPEU}"/><text y="${n===1||n===3?15:13}" fill="${c}" font-weight="850">${PASSOS[n]}</text></g>`:`<g fill="none" stroke="var(--apagada)" stroke-width="1.6" stroke-dasharray="4 5">${FORMAS[n](1)}</g><text y="5" fill="var(--rotulo)" font-weight="600">${PASSOS[n]}</text>`}</svg>`;
}
const dia=d=>new Date(d+"T12:00").toLocaleDateString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit"}).replace(".,","").replace(",","");
const cidade=s=>`style="--n:${s.length}">${esc(s)}`;
export const canhotoDePapel=(f,recebe="Você recebe")=>`<article class="bilhete" aria-label="Frete ${f.id}, ${PASSOS[f.passo]}"><div class="folha f3"></div><div class="folha f2"></div><div class="folha f1"><div class="corpo">
  <div class="topo"><h2>Canhoto de frete</h2><span class="maquina">nº ${String(f.id).padStart(4,"0")}</span></div>
  <p class="rotulo">Sai de</p><p class="maquina origem" ${cidade(f.origem)}</p>
  <p class="km"><svg viewBox="0 0 12 22" aria-hidden="true"><path d="M6 1v19M1.5 15 6 20.5 10.5 15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>${f.km.toLocaleString("pt-BR")} km</p>
  <p class="rotulo">Vai para</p><p class="maquina destino" ${cidade(f.destino)}</p>
  <div class="valor"><p class="rotulo">${recebe}</p><p class="maquina" style="--n:${dinheiro(f.valor).length}">${dinheiro(f.valor)}</p></div>
  <dl><div><dt>Carrega</dt><dd>${dia(f.data)}</dd></div><div><dt>Veículo</dt><dd>${VEICULOS[f.veiculo]}</dd></div><div><dt>Carga</dt><dd>${esc(f.carga)}</dd></div></dl>
  </div><div class="picote"></div><div class="marcas" role="img" aria-label="Carimbos até agora: ${PASSOS.slice(0,f.passo+1).join(", ")}">${PASSOS.map((_,n)=>marca(n,n<=f.passo)).join("")}</div></div></article>`;
// O carimbo desce, bate e sobe. Quem pediu menos movimento vê só a marca.
export async function carimbar(bilhete,n){
  const caixa=bilhete.querySelector(".marcas"),velha=caixa.querySelector(`[data-passo="${n}"]`);
  velha.scrollIntoView({block:"center",behavior:"instant"});
  const nova=()=>{velha.insertAdjacentHTML("afterend",marca(n,true));const m=velha.nextElementSibling;velha.remove();return m};
  if(matchMedia("(prefers-reduced-motion:reduce)").matches||!velha.animate)return nova();
  const c=document.createElement("div");c.className="carimbo";c.innerHTML='<svg viewBox="0 0 100 150" aria-hidden="true"><path fill="#5b2589" d="M50 4c17 0 27 11 27 25 0 15-13 20-15 35-1 10 3 20 6 27H32c3-7 7-17 6-27-2-15-15-20-15-35C23 15 33 4 50 4Z"/><path fill="#8a55b5" d="M43 12c-9 2-13 9-13 17 0 9 8 15 11 25 2-12-5-17-5-26 0-7 3-12 7-16Z"/><path fill="#2b0c43" d="M20 91h60q8 0 8 8v24H12V99q0-8 8-8Z"/><path fill="#1b0528" d="M8 123h84v13H8z"/></svg>';
  c.style.left=velha.offsetLeft+velha.offsetWidth/2+"px";c.style.top=velha.offsetTop+velha.offsetHeight/2+"px";caixa.append(c);
  await c.animate([{transform:"translate(-50%,-235%) rotate(-9deg)",opacity:0},{opacity:1,offset:.35},{transform:"translate(-50%,-78%) rotate(0)",opacity:1}],{duration:260,easing:"cubic-bezier(.6,0,.9,.4)",fill:"forwards"}).finished;
  const m=nova();navigator.vibrate?.(25);
  bilhete.querySelector(".f1").animate([{transform:"translateY(0)"},{transform:"translateY(4px) rotate(.25deg)"},{transform:"none"}],{duration:170,easing:"ease-out"});
  await new Promise(r=>setTimeout(r,110));
  c.animate([{transform:"translate(-50%,-78%)",opacity:1},{transform:"translate(-40%,-240%) rotate(11deg)",opacity:0}],{duration:330,easing:"cubic-bezier(.2,.6,.3,1)",fill:"forwards"}).finished.then(()=>c.remove());
  return m;
}
// O filtro que falha a tinta. Entra uma vez na página.
document.body.insertAdjacentHTML("afterbegin",'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="tinta" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="2.4" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 5.3" result="c"/><feComposite in="b" in2="c" operator="in"/></filter></svg>');
