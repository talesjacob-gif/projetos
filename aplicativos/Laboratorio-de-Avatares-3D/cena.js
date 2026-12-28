import { acabamento } from './escamas.js'

export function criarCena(T,canvas) {
  const render=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
  const cena=new T.Scene(), camera=new T.OrthographicCamera(-2,2,2,-2,.01,40)
  const luz=new T.Light(0xfffcee,.95)
  luz.isAmbientLight=true
  cena.add(luz)
  function sol(x,y,z,potencia,cor) {
    const l=new T.DirectionalLight(cor,potencia)
    l.position.set(x,y,z);cena.add(l)
    return l
  }
  const principal=sol(4,4,2,2.55,0xfff4cb)
  // Um único mapa de sombra para o relevo a partir da V6. A câmera da luz
  // envolve o personagem mesmo ao abrir as pálpebras.
  principal.shadow.mapSize.set(1024,1024)
  Object.assign(principal.shadow.camera,{left:-1.85,right:1.85,bottom:-1.85,top:1.85,near:2,far:9})
  principal.shadow.camera.updateProjectionMatrix()
  principal.shadow.normalBias=.009
  principal.shadow.bias=-.00035
  const recorteLuz=sol(-3,3,-3,2.3,0xfff1bf)
  const janela=sol(-3,1,3,.7,0xf2fcff)
  // No celular o recorte do focinho usa uma fonte pontual de curto alcance.
  // A sombra continua a cargo apenas da luz principal.
  const focinho=new T.Light(0xffed75,.76)
  Object.assign(focinho,{type:'PointLight',isPointLight:true,distance:1.13,decay:2,visible:false})
  focinho.position.set(.61,.45,2.12)
  cena.add(focinho)
  return {render,cena,camera,luz,principal,recorteLuz,janela,focinho,loader:new T.GLTFLoader()}
}

export function iluminar(motor,modelo,chave){
    const sombra=['v6','v7','v8','v9','v91'].includes(chave)
    const recorte=['v7','v8','v9','v91'].includes(chave)
    // Luz quente na lateral das escamas. Restaurar a iluminação de
    // cada versão inclusive ao reabrir uma cena que já está em memória.
    const luzQuente=chave==='v5'||sombra
    motor.focinho.visible=recorte
    // O foco da V9.1 é mais amplo e levemente acima do lábio.
    motor.focinho.intensity=chave==='v91' ? .64 : .76
    motor.focinho.distance=chave==='v91' ? 1.42 : 1.13
    motor.focinho.position.set(...(chave==='v91' ? [.45,.51,2.79] :
      chave==='v9' ? [.55,.46,2.65] : [.61,.45,2.12]))
    motor.render.shadowMap.enabled=sombra
    motor.principal.castShadow=sombra
    if(sombra)modelo.traverse(o=>{
      if(o.isMesh)o.receiveShadow=o.castShadow=true
    })
    motor.luz.color.setHex(sombra ? 0xffecba : 0xfffcee)
    motor.janela.color.setHex(sombra ? 0xfff6e4 : 0xf2fcff)
    motor.janela.intensity=sombra ? .84 : .7
    motor.principal.color.setHex(recorte ? 0xffec90 : sombra ? 0xffefad : 0xfff4cb)
    motor.recorteLuz.position.set(-3,sombra ? 1.65 : 3,sombra ? -4.7 : -3)
    motor.luz.intensity=chave==='v4' ? 1.13 : sombra ? 1.22 : luzQuente ? 1.02 : .95
    motor.principal.intensity=sombra ? 3.84 : luzQuente ? 3.58 : 2.55
    motor.principal.position.set(4,sombra ? 3.65 : luzQuente ? 3.15 : 4,sombra ? 1.8 : luzQuente ? 2.5 : 2)
    motor.recorteLuz.intensity=sombra ? 2.34 : luzQuente ? 3.05 : 2.3
    if(!['v1','v2'].includes(chave)) acabamento(modelo,chave)
}
