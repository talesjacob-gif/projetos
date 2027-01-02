// Protótipo do Teste de elenco no celular simulado. Uso: node testes/elenco.cjs http://127.0.0.1:8000/prototipo.html [pasta das telas]
const {chromium}=require('playwright'),assert=require('node:assert')
const [url,pasta,so='']=process.argv.slice(2) // o terceiro roda só os casos com esse texto
const pronta=p=>p.waitForFunction(()=>window.elenco?.cenas.every(Boolean),null,{timeout:60000})
const foto=async(p,n)=>{if(pasta){await p.waitForTimeout(250);await p.screenshot({path:`${pasta}/${n}.png`})}}
;(async()=>{
  const nav=await chromium.launch()
  const abrir=async(busca='',visto=true,tam={width:390,height:750},mais={})=>{const c=await nav.newContext({viewport:tam,deviceScaleFactor:pasta?2:1,hasTouch:true,isMobile:true,...mais}),p=await c.newPage()
    p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));if(visto)await p.addInitScript(()=>localStorage.setItem('elenco-guia','visto'));await p.goto(url+busca);return p}
  const casos={
    async 'guia abre na primeira vez, passa as telas e não volta sozinho'(){
      const p=await abrir('',false);await pronta(p);assert(await p.locator('#guia').isVisible());assert.equal(await p.evaluate(()=>elenco.estado.rodando),false)
      await foto(p,'guia');for(let i=0;i<4;i++)await p.click('#guiaSeguir');assert(!await p.locator('#guia').isVisible());await p.waitForFunction(()=>elenco.estado.rodando,null,{timeout:5000}) // o aviso de fechamento chega logo depois
      await p.reload();await pronta(p);assert(!await p.locator('#guia').isVisible());await p.click('#ajuda');assert(await p.locator('#guia').isVisible());return p},
    async 'as duas atuam diferente na mesma cena, e a mesma cena se repete igual'(){
      const p=await abrir();await pronta(p)
      const z=async t=>{await p.evaluate(t=>elenco.ir(t),t);await p.waitForTimeout(200);return p.evaluate(()=>elenco.cenas.map(c=>[+c.corpo.position.z.toFixed(4),+c.tampa.rotation.x.toFixed(3)]))}
      const ini=await z(.2),meio=await z(4.4);assert.deepEqual(ini[0],ini[1]);assert.notDeepEqual(meio[0],meio[1]);await foto(p,'cena')
      await z(6.3);await foto(p,'guarda');const fim=await z(11);assert.deepEqual(fim[0],fim[1]);await z(.2);assert.deepEqual(await z(4.4),meio);return p},
    async 'escolher, usar, desfazer'(){
      const p=await abrir();await pronta(p);await p.evaluate(()=>elenco.ir(5))
      assert(await p.locator('#usar').isDisabled());await p.touchscreen.tap(290,300);assert.equal(await p.evaluate(()=>elenco.estado.escolha),1)
      await p.click('.nome[data-lado="0"]');assert.equal(await p.evaluate(()=>elenco.estado.escolha),0);await foto(p,'escolhida')
      await p.click('#usar');assert.match(await p.textContent('#recado'),/versão 1 vai para o jogo/);await p.waitForTimeout(700);await foto(p,'usar')
      await p.touchscreen.tap(290,300);assert.equal(await p.evaluate(()=>elenco.estado.escolha),0)
      await p.click('#desfazer');assert(await p.locator('#usar').isEnabled());assert.equal(await p.evaluate(()=>elenco.estado.enviado),false);assert.equal(await p.evaluate(()=>elenco.estado.t),5);return p},
    async 'arrastar gira sem escolher, e centralizar volta'(){
      const p=await abrir();await pronta(p);await p.evaluate(()=>elenco.ir(5));const g=()=>p.evaluate(()=>elenco.estado.giro),a=await g()
      await p.mouse.move(100,300);await p.mouse.down();await p.mouse.move(200,310,{steps:6});await p.mouse.up()
      assert.notEqual(await g(),a);assert.equal(await p.evaluate(()=>elenco.estado.escolha),null);await foto(p,'girada');await p.click('#centro');assert.equal(await g(),a);return p},
    async 'a câmera acompanha cada personagem, em qualquer ângulo'(){
      const p=await abrir();await pronta(p);const r=await p.evaluate(async()=>{let pior=0;const q=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
        for(const giro of [.1,1.57,3.1])for(let t=0;t<=11;t+=.5){elenco.estado.giro=giro;elenco.ir(t);await q();for(const n of [0,1])pior=Math.max(pior,elenco.desvio(n))}return pior})
      assert(r<.35,'desvio '+r);await p.evaluate(()=>{elenco.estado.giro=1.57;elenco.ir(6.3)});await foto(p,'lado');return p},
    async 'dois dedos aproximam sem escolher'(){
      const p=await abrir();await pronta(p);const s=await p.context().newCDPSession(p),t=(type,x)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:x.map(([x,y],id)=>({x,y,id}))})
      await t('touchStart',[[150,300]]);await t('touchStart',[[150,300],[240,300]]);for(let i=1;i<6;i++)await t('touchMove',[[150-8*i,300],[240+8*i,300]]);await t('touchEnd',[])
      const e=await p.evaluate(()=>elenco.estado);assert(e.zoom>1.5,'zoom '+e.zoom);assert.equal(e.escolha,null);return p},
    async 'uma versão falha, a outra continua, e dá para tentar de novo'(){
      const p=await abrir('?falha=2');await p.waitForFunction(()=>elenco.cenas[0]);const b=p.locator('.lado[data-lado="1"] .repetir');await b.waitFor()
      assert(await p.locator('.nome[data-lado="1"]').isDisabled());await p.click('.nome[data-lado="0"]');assert(await p.locator('#usar').isEnabled());await foto(p,'falha');await b.click();await pronta(p);assert(await p.locator('.nome[data-lado="1"]').isEnabled());return p},
    async 'sem internet, as duas avisam'(){
      const p=await abrir('',true,undefined,{serviceWorkers:'block'});await p.route('**/*.glb',r=>r.abort());await p.reload();await p.waitForFunction(()=>document.querySelectorAll('.repetir:not([hidden])').length===2);assert(await p.locator('#usar').isDisabled());return p},
    async 'cabe em tela pequena e deitada'(){
      for(const t of [{width:320,height:568},{width:844,height:390}]){const p=await abrir('',true,t);await pronta(p)
        const f=await p.evaluate(()=>({l:document.documentElement.scrollWidth<=innerWidth,b:[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.closest('dialog')).every(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+.5&&r.height>=43.5}),palco:document.querySelector('#palco').clientHeight}))
        await foto(p,'tela-'+t.width);assert(f.l&&f.b,JSON.stringify(f));assert(f.palco>80,'palco '+f.palco);await p.context().close()}
      return abrir()},
    async 'com menos movimento, começa parado'(){const p=await abrir('',true,undefined,{reducedMotion:'reduce'});await pronta(p);assert.equal(await p.evaluate(()=>elenco.estado.t),0);return p}
  }
  let ruins=0
  const fila=Object.entries(casos).filter(([n])=>n.includes(so));await Promise.all([0,1,2].map(async()=>{for(let c;c=fila.shift();){try{const p=await c[1]();assert.deepEqual(p.erros,[]);await p.context().close();console.log('ok   ',c[0])}catch(e){ruins++;console.log('FALHA',c[0],'\n     ',e.message.split('\n').slice(0,6).join('\n      '))}}}))
  await nav.close();process.exit(ruins?1:0)
})()
