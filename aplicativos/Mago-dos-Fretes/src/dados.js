// Protótipo: tudo fica neste navegador. No aplicativo de verdade, este arquivo conversa com o servidor.
import {inicial} from "./regras.js";
const CHAVE="mago-dos-fretes-prototipo-1";
let memoria=null;
export function ler(){
  try{const s=JSON.parse(localStorage.getItem(CHAVE));if(Array.isArray(s?.fretes)&&s.minimos)return s}catch(e){}
  if(!memoria){memoria=inicial();try{localStorage.setItem(CHAVE,JSON.stringify(memoria));}catch(e){}}
  return structuredClone(memoria);
}
// Uma mudança por vez, sempre sobre o que está gravado agora, mesmo com duas abas abertas.
export async function mudar(acao){
  const fazer=()=>{const e=ler(),r=acao(e);memoria=e;localStorage.setItem(CHAVE,JSON.stringify(e));return r};
  return navigator.locks?navigator.locks.request(CHAVE,fazer):fazer();
}
export const aoMudar=f=>{addEventListener("storage",e=>{if(e.key===CHAVE||e.key===null)f()});addEventListener("pageshow",f)};
export function recomecar(){memoria=null;for(const k of Object.keys(localStorage))if(k.startsWith("mago-dos-fretes-"))localStorage.removeItem(k)}
// Quem está testando vale por aba: dá para abrir dois motoristas lado a lado.
export const quemSou=v=>{try{if(v)sessionStorage.setItem("mago-dos-fretes-motorista",v);return sessionStorage.getItem("mago-dos-fretes-motorista")||lembrado("motorista")}catch(e){return null}};
const guarda=k=>"mago-dos-fretes-"+k;
export const lembrar=(k,v)=>{try{localStorage.setItem(guarda(k),JSON.stringify(v))}catch(e){}};
export const lembrado=k=>{try{return JSON.parse(localStorage.getItem(guarda(k)))}catch(e){return null}};
