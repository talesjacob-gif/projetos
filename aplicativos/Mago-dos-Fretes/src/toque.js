// O toque da chamada. O navegador só libera som depois do primeiro toque na tela; a tela e a vibração não dependem disso.
let ctx,som,relogio;
const pedir=fetch(new URL("../sons/chamada.mp3",import.meta.url)).then(r=>r.arrayBuffer()).catch(()=>null);
addEventListener("pointerdown",async()=>{
  try{ctx=new AudioContext();ctx.resume();const d=await pedir;if(d)som=await ctx.decodeAudioData(d)}catch(e){}
},{once:true});
function uma(){
  navigator.vibrate?.([220,120,220]);
  if(som&&ctx.state==="running"){const f=ctx.createBufferSource();f.buffer=som;f.connect(ctx.destination);f.start()}
}
export function tocar(){parar();uma();relogio=setInterval(uma,2600)}
export function parar(){clearInterval(relogio);navigator.vibrate?.(0)}
