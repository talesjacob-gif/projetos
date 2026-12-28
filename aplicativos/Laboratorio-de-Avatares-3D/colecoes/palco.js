// Visor único para o catálogo, as miniaturas e a inspeção das peças.
import * as T from '../vendor/three.bundle.js'

const armas = /^(?:[12]H_|Knife|Throwable|Spellbook|Mug|.*_Shield$)/
const vivo = pacote => pacote==='aventureiros'||pacote==='esqueletos'
const limitar = (x,a,b)=>Math.max(a,Math.min(x,b))

export function criarPalco(canvas) {
  const render=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
  const cena=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,100)
  const ambiente=new T.Light(0xfffdf7,1.5)
  ambiente.isAmbientLight=true
  cena.add(ambiente)
  for(const [x,y,z,forca,cor] of [[4,7,5,2.05,0xfff6e7],[-4,1,2,.8,0xe3efff],[-2,4,-4,1.6,0xfff5d3]]){
    const l=new T.DirectionalLight(cor,forca)
    l.position.set(x,y,z)
    cena.add(l)
  }
  let modelo,animador,acao,raio,centro,horizontal,vertical,zoom,inicial,tempo=0
  const roupas=[]
  function liberar(){
    if(!modelo)return
    acao?.stop()
    animador.uncacheRoot(modelo)
    modelo.removeFromParent()
    const materiais=new Set(),geometrias=new Set(),texturas=new Set()
    modelo.traverse(o=>{
      if(o.geometry)geometrias.add(o.geometry)
      if(o.skeleton)o.skeleton.dispose()
      if(o.material)for(const m of [].concat(o.material))materiais.add(m)
    })
    for(const m of materiais){
      for(const valor of Object.values(m))if(valor?.isTexture)texturas.add(valor)
      m.dispose()
    }
    for(const g of geometrias)g.dispose()
    for(const t of texturas){t.dispose();t.image?.close?.()}
    modelo=null
    acao=null
    roupas.length=0
    render.clear()
  }

  function limites(){
    modelo.updateMatrixWorld(true)
    const min=new T.Vector3(Infinity,Infinity,Infinity),max=min.clone().multiplyScalar(-1)
    modelo.traverseVisible(o=>{
      if(!o.isMesh)return
      const base=o.isSkinnedMesh?o:o.geometry
      base.computeBoundingBox()
      const caixa=base.boundingBox.clone().applyMatrix4(o.matrixWorld)
      min.min(caixa.min)
      max.max(caixa.max)
    })
    if(!Number.isFinite(min.x))throw Error('Malha sem limites')
    return {min,max}
  }
  function enquadrar(){
    const {min,max}=limites()
    if(acao){
      // Uma só câmera por clipe. Inclui a trajetória de pulos, quedas e esquivas.
      const dur=acao.getClip().duration
      for(const fase of [.16,.33,.5,.67,.84,.99]){
        animador.setTime(fase*dur)
        const caixa=limites()
        min.min(caixa.min)
        max.max(caixa.max)
      }
      animador.setTime(0)
    }
    centro=min.clone().lerp(max,.5)
    const tam=max.clone().sub(min)
    raio=Math.max(.0001,tam.y,Math.hypot(tam.x,tam.z))*.61
    if(tam.y<raio*.25)raio*=.95
  }
  function clipe(clip){
    acao?.stop()
    acao=clip?animador.clipAction(clip).reset().play():null
    tempo=0
    animador.setTime(0)
    enquadrar()
  }
  function reiniciar(){
    horizontal=inicial.x;vertical=inicial.y;zoom=1
  }
  function montar(glb,pacote,id,animacao){
    liberar()
    modelo=glb.scene
    cena.add(modelo)
    animador=new T.AnimationMixer(modelo)
    const figura=vivo(pacote)&&glb.animations.length>0
    inicial=pacote==='fauna'?{x:-2.25,y:.24}:figura?{x:.44,y:.13}:
      {x:.63,y:pacote==='medieval' ? .55 : .36}
    modelo.traverse(o=>{
      if(!o.isMesh)return
      o.frustumCulled=false
      if(pacote==='aventureiros' && figura && armas.test(o.name)){
        roupas.push(o)
        o.visible=['1H_Sword','Badge_Shield','1H_Axe','Barbarian_Round_Shield','Knife','2H_Staff'].includes(o.name)
      }
    })
    reiniciar()
    clipe(animacao)
    return roupas.map(o=>({nome:o.name,ativo:o.visible}))
  }
  function acessorio(nome,ativo){
    const parte=roupas.find(o=>o.name===nome)
    if(parte){parte.visible=ativo;enquadrar()}
  }
  function desenhar(segundo=tempo){
    if(!modelo)return
    tempo=segundo
    if(acao)animador.setTime(Math.min(tempo,Math.max(0,acao.getClip().duration-1e-6)))
    const w=canvas.width,h=canvas.height
    const largura=raio/zoom*Math.max(1,w/h),altura=raio/zoom*Math.max(1,h/w)
    Object.assign(camera,{left:-largura,right:largura,top:altura,bottom:-altura,near:raio*.05,far:raio*20})
    camera.position.set(Math.sin(horizontal)*Math.cos(vertical),Math.sin(vertical),Math.cos(horizontal)*Math.cos(vertical))
      .multiplyScalar(raio*8).add(centro)
    camera.lookAt(centro)
    camera.updateProjectionMatrix()
    render.render(cena,camera)
  }
  function girar(x,y){horizontal+=x;vertical=limitar(vertical+y,-1.48,1.48);desenhar()}
  function ampliar(k){zoom=limitar(zoom*k,.44,4);desenhar()}
  function tamanho(w,h){if(w&&h){render.setSize(w,h,false);desenhar()}}
  return {montar,clipe,acessorio,desenhar,liberar,girar,ampliar,reiniciar,tamanho}
}

export function acaoInicial(glb,nome){
  const lista=glb.animations
  return lista.find(a=>a.name===nome) || lista.find(a=>a.name==='Idle') || lista.find(a=>a.name!=='Repouso') || lista[0]
}

export async function carregarModelo(url,signal){
  const r=await fetch(url,{signal})
  if(!r.ok)throw Error('HTTP '+r.status)
  const dados=await r.arrayBuffer()
  const glb=await new T.GLTFLoader().parseAsync(dados,'')
  return glb
}
