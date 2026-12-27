#version 300 es
precision highp float;
in vec3 local,n,tinta;
in float altura;
flat in int parte;
uniform vec2 olhar;
// Pupila, inclinação da sobrancelha, desorientação e brilho do olhar.
// Esses sinais continuam ativos quando os símbolos estão desligados.
uniform vec4 expressao;
uniform vec4 feicoes, detalhes, efeitos, rosto, palpebras;
in vec2 olho;
uniform sampler2D ruido;
out vec4 rgb;
float sat(float v){return clamp(v,0.,1.);}
float g(float a){return exp(-a*a);}
float g2(vec2 a){return exp(-dot(a,a));}
// A cor se desdobra sobre a órbita esculpida. As duas bordas das
// pálpebras cobrem a íris sem encolher o desenho à medida que se fecham.
vec3 olhos(vec3 pele){
 float s=sign(local.x);
 vec2 acao=s<0.?palpebras.xy:palpebras.zw;
 float piscar=acao.x;
 float x=olho.x, y=olho.y, r=length(olho);
 float curva=1.-x*x;
 float arco=mix(-.23+.37*x*x,.36-.66*x*x,detalhes.z);
 float inclina=.41*feicoes.y*x;
 float linha=arco*piscar+inclina*(.12+.88*piscar);
 float cima=mix(1.14-.78*feicoes.y+.69*feicoes.y*x,linha,piscar);
 float baixo=mix(-.89+.26*rosto.x+.15*x*x,linha,piscar);
 // A transição suave evita uma quina no encontro das pálpebras.
 float corte=max(y-cima,baixo-y);
 float raioBorda=r-1.;
 float fator=max(.17-abs(corte-raioBorda),0.);
 float d=max(raioBorda,corte)+fator*fator/.68;
 float limite=smoothstep(.03,.48,curva);
 float luz=1.-smoothstep(-.034,.01,d);
 float traco=(.022+.105*piscar+.077*sat(y+.45))*(1.-.67*piscar*(1.-limite));
 float sombra=g((d-.035)/.155);
 pele*=1.-.36*sombra-.15*g((d-.12)/.29)*sat(y+.45);
 float prega=piscar*g2(vec2((x-.30)/.82,(y-linha-.23)/.084));
 pele*=1.-.18*prega;
 pele+=vec3(.064,.044,.027)*piscar*g2(vec2(x/.78,(y-linha+.25)/.14));
 pele+=vec3(.083,.067,.065)*g((d-.22)/.12)*sat(-y+.04);
 // Sobrancelha em penugem, solidária à testa e à contração da órbita.
 float arcoPena=1.18+.22*curva+feicoes.y*(.53*x-.58)-.19*rosto.z*s
                - .33*x*expressao.y+.16*detalhes.z*curva;
 float ponta=1.-smoothstep(.52,1.04,abs(x+.04));
 float pena=g((y-arcoPena)/(.057+.087*ponta+.041*feicoes.x))*ponta;
 pele=mix(pele,vec3(.129,.089,.094),pena*(.33+.66*feicoes.x));
 float borda=(1.-smoothstep(traco-.042,traco+.026,d))*(1.-smoothstep(.87,1.08,r)*piscar);
 pele=mix(pele,vec3(.108,.066,.074),borda);
 if(luz<=0.||piscar>=.985)return pele;
 vec2 uv=vec2(s*x,y*(1.+.38*max(0.,acao.y)));
 vec2 pupil=uv-olhar*.56+vec2(s*.112,.024+.19*feicoes.y);
 pupil+=expressao.z*vec2(.39*s,.29*s);
 float raio=length(pupil)*(.964+.071*efeitos.w-.75*expressao.x);
 vec3 iris=mix(vec3(.039,.027,.065),vec3(.515,.294,.149),smoothstep(.49,.64,raio)*(1.-smoothstep(.74,.90,raio))*(.64-.55*uv.y));
 vec3 c=mix(iris,vec3(.94,.889,.83),smoothstep(.871,.924,raio));
 c=mix(c,vec3(.081,.047,.051),smoothstep(.91,1.065,r));
 c+=vec3(.085,.115,.16)*smoothstep(-.17,.72,uv.y);
 c+=vec3(.091,.117,.174)*g((uv.y-.51-.15*uv.x)/.164);
 c+=vec3(.135,.088,.049)*g((raio-.68)/.079)*sat(-uv.y);
 c+=.16*g2((uv-vec2(-.21,.33))/vec2(.29,.24));
 c*=1.-.44*sat(y+.44)*smoothstep(-.37,.0,d);
 // Os reflexos acompanham parte da excursão da íris.
 vec2 luzOlho=uv-.21*(uv-pupil);
 float raioLuz=.169+.081*expressao.w-.036*expressao.z;
 c+=vec3(.95,.98,1.)*(1.-smoothstep(raioLuz-.024,raioLuz+.03,length(luzOlho-vec2(-.23,.32))));
 c+=expressao.w*(vec3(.99,.66,.44)*g2((uv-vec2(.38,-.4))/.121)
   +vec3(.44,.22,.09)*g((raio-.54)/.18)*sat(-uv.y));
 c+=vec3(.85,.87,.96)*(1.-smoothstep(.066,.091,length(uv-vec2(.19,.125))));
 c+=vec3(.121,.089,.058)*g2((uv-vec2(.10,-.65))/vec2(.34,.1));
 // Os adereços acompanham a pupila e somem atrás das pálpebras.
 vec2 h=(uv-olhar*.24)*1.78; h.y-=.70*sqrt(abs(h.x));
 c=mix(c,vec3(1.,.39+.14*uv.y,.49+.15*uv.y),.79*detalhes.y*(1.-smoothstep(.87,.99,length(h))));
 c+=detalhes.y*.82*g2((uv-vec2(-.29,.3))/.14);
 if(detalhes.w>0.){
   vec2 espiral=uv-.11*olhar;
   float giro=sin(atan(espiral.y,espiral.x)+17.*length(espiral)-5.*efeitos.z);
   c=mix(c,vec3(.99,.81,.48),detalhes.w*smoothstep(-.25,.58,giro)*(1.-smoothstep(.61,.82,r)));
 }
 return mix(pele,c,luz*(1.-smoothstep(.90,.985,piscar)));
}

void main(){
 vec3 N=normalize(n);vec3 camera=vec3(0,-1,0);
 float rim=pow(1.-sat(-N.y),2.);
 float k=sat((dot(N,normalize(vec3(.77,-.58,1.06)))+.26)*.79);
 float side=sat(dot(N,vec3(-.74,.48,.47)));
 float sky=smoothstep(0.,1.,(.04+N.z)*.83);
 vec3 c=tinta*(vec3(.66,.692,.74)*(.56+.44*sky)+vec3(.12,.106,.102)+vec3(.48,.446,.397)*k);
 if(parte<4){
   float glow=side*side*(.32+.68*rim)*(.30+.7*sat(tinta.r*1.28));
   c+=vec3(.414,.435,.476)*glow+vec3(.143,.162,.189)*(rim*(.5+k)*(.35+sky*.65));
   if(parte==1 && local.y<-.25){
     c+=tinta*.122*(1.-.55*k)*smoothstep(.25,.57,tinta.r);
     float d=abs(local.x);
     float canto=rosto.x+sign(local.x)*rosto.z*.73;
     float sombra=g2(vec2(local.x/.262,(local.z-4.14+.046*rosto.y)/.125));
     float vinco=g2(vec2((d-.268)/.057,(local.z-4.208-.20*(d-.25))/.074));
     c*=1.-.41*sombra-.20*max(canto,0.)*vinco;
     c+=.088*rosto.w*g2(vec2((d-.475)/.26,(local.z-4.119)/.17));
     float face=g2(vec2((abs(local.x)-.512)/(.208+.046*feicoes.w),(local.z-4.153)/(.104+.025*feicoes.w)))*sat(-local.y*2.);
     c=mix(c,vec3(1.,.415,.453),face*(.18+.46*feicoes.w));
   }
   if(parte==0){
     c*=1.-.24*g2(vec2((local.z-3.27)/.23,(local.y+.76)/.76))-.14*g2(vec2((abs(local.x)-1.565)/.244,(local.y+.38)/.50))*g((local.z-1.98)/.83);
   }
   vec2 uv=vec2(local.x+.91*local.y,local.z+.38*local.y);
   float grain=texture(ruido,uv*vec2(.78,.33)).r-.5;
   float var=texture(ruido,uv*vec2(.19,.083)).r-.5;
   c*=1.+.115*grain+.08*var;
   c+=.018*grain;
   // Comprimir o brilho preserva as pontas brancas contra a luz do ombro.
   vec3 altas=max(c-.82,0.);
   c-=altas*altas/(altas+.18);
   c*=1.-.37*g(altura/.36);
   if(parte==1 && local.y<-.35 && abs(olho.x)<1.8 && abs(olho.y)<2.3)c=olhos(c);
 }else{
   vec3 R=reflect(-camera,N);
   float a=R.z,b=R.x,d=-R.y;
   if(parte==5){
     float x=abs(local.x),y=-local.y;
     float alto=smoothstep(4.245,4.30,local.z);
     float narina=g2(vec2((x-.118+.33*(y-1.18))/.011,(y-1.18)/.044))*alto;
     float veio=texture(ruido,vec2(x*1.8,y*.19)).r-.5;
     float reflexo=g2(vec2((b-.52)/.62,(a-.68)/.34))+.67*g2(vec2((b+.55)/.43,(a-.59)/.38));
     float crista=g(x/.035)*alto*(1.-smoothstep(1.15,1.36,y));
     c+=vec3(.154,.164,.176)*(reflexo+.28*rim+.33*crista)+.017*veio;
     c*=1.-.53*narina;
   }else if(parte==7){
     c=tinta*(.49+.26*smoothstep(1.09,1.28,-local.y))*(1.-.39*smoothstep(.135,.248,abs(local.x)));
   }else if(parte==10){
     c*=.54+.46*smoothstep(1.10,1.25,-local.y);
     c+=vec3(.126,.092,.07)*g2(vec2((b+.31)/.39,(a-.65)/.34));
   }else if(parte>=13){
     c=mix(c,tinta,.68)+vec3(.42,.37,.32)*g2(vec2((b+.31)/.43,(a-.63)/.26))+.17*rim;
     if(parte==15)c=mix(vec3(.39,.62,.83),vec3(.97,.99,1.),sat(1.3*rim+.93*g2(vec2((b+.43)/.28,(a-.55)/.24))));
   }else if(parte==12){
     c+=vec3(.17,.26,.31)*g2(vec2((b+.35)/.55,(a-.52)/.35))+.12*rim;
     c*=.82+.28*texture(ruido,local.xz*.44).r;
     c+=vec3(.08,.10,.11)*g((local.z-2.68-.23*local.x-.024*sin(11.*local.x))/.013);
   }else{
     float spec=g2(vec2((b-.69)/.31,(a-.59)/.22))+.56*g2(vec2((b+.61)/.46,(a-.52)/.34));
     c+=vec3(1.,.98,.985)*(.135*spec+rim*.073);
     c*=.47+.53*smoothstep(0.,.17,altura);
   }
 }
 rgb=vec4(c,1.);
}
