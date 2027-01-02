// Página dos três caminhos no celular simulado. Uso: node testes/caminhos.cjs http://127.0.0.1:8000/caminhos/ver.html
const {chromium}=require('playwright'),assert=require('node:assert'),url=process.argv[2]
;(async()=>{const nav=await chromium.launch()
  const abrir=async(tam={width:390,height:750})=>{const c=await nav.newContext({viewport:tam,hasTouch:true,isMobile:true}),p=await c.newPage();p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));await p.goto(url);return p}
  const e=p=>p.evaluate(()=>({...ver.e})),pronta=p=>p.waitForFunction(()=>window.ver?.pronto(),null,{timeout:50000})
  const casos={
    async 'trocar de caminho mantém momento, giro, aproximação e escolha'(){const p=await abrir();await pronta(p);await p.evaluate(()=>{ver.ir(6.3);Object.assign(ver.e,{giro:.4,zoom:1.5,escolha:1})});const a=await e(p)
      for(const c of [2,3,1]){await p.click(`nav [data-c="${c}"]`);await p.waitForTimeout(400);assert.deepEqual(await e(p),{...a,c})}return p},
    async 'toque escolhe a versão certa em cada caminho'(){const p=await abrir();await pronta(p);await p.evaluate(()=>ver.ir(5))
      for(const [c,pontos] of [[1,[[90,300],[300,300]]],[2,[[200,200],[200,480]]],[3,[[90,300],[300,300]]]]){await p.click(`nav [data-c="${c}"]`);for(const n of [0,1]){await p.touchscreen.tap(...pontos[n]);assert.equal((await e(p)).escolha,n,`caminho ${c}`)}}return p},
    async 'arrastar gira sem escolher, centralizar volta, pausa e recomeço'(){const p=await abrir();await pronta(p);await p.mouse.move(100,300);await p.mouse.down();await p.mouse.move(200,300,{steps:5});await p.mouse.up();let x=await e(p);assert(x.giro>.5&&x.escolha===null)
      await p.click('#centro');assert.equal((await e(p)).giro,0);await p.click('#pausar');const t=(await e(p)).t;await p.waitForTimeout(400);assert.equal((await e(p)).t,t);await p.click('#denovo');assert((await e(p)).t<2);return p},
    async 'nos Dois Refletores, girar move a câmera e o baú fica no lugar'(){const p=await abrir();await pronta(p);const r=await p.evaluate(()=>{ver.ir(6.3);return[0,1].map(n=>[0,1.5,3.1].map(g=>{ver.e.giro=g;return JSON.stringify(ver.bau(n))}))});for(const x of r)assert(x.every(v=>v===x[0]));return p},
    async 'cabe em tela pequena e deitada'(){let p;for(const t of [{width:320,height:568},{width:844,height:390}]){p=await abrir(t);await pronta(p);for(const c of [1,2,3]){await p.click(`nav [data-c="${c}"]`);await p.waitForTimeout(300);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('button')].every(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+.5&&r.height>=43.5})),`${t.width} caminho ${c}`)}assert.deepEqual(p.erros,[])}return p}}
  let ruins=0;await Promise.all(Object.entries(casos).map(async([n,f])=>{try{const p=await f();assert.deepEqual(p.erros,[]);console.log('ok   ',n)}catch(x){ruins++;console.log('FALHA',n,x.message.slice(0,400))}}));await nav.close();process.exit(ruins?1:0)})()
