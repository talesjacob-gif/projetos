#version 300 es
precision highp float;
in vec3 local,n,tinta;
in float altura, contato, cobertura;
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
 float baixo=mix(-.832+.23*rosto.x+.08*x*x-.23*x,linha,piscar);
 // A transição suave evita uma quina no encontro das pálpebras.
 float corte=max(y-cima,baixo-y);
 float raioBorda=r-1.;
 float fator=max(.17-abs(corte-raioBorda),0.);
 float d=max(raioBorda,corte)+fator*fator/.68;
 float limite=smoothstep(.03,.48,curva);
 float luz=1.-smoothstep(-.034,.01,d);
 float traco=(.025+.126*piscar+.052*sat(y+.45))*(1.-.67*piscar*(1.-limite));
 float sombra=g((d-.035)/.155);
 pele*=1.-.39*sombra-.164*g((d-.12)/.31)*sat(y+.45);
 pele+=vec3(.102,.081,.073)*g((d-.201)/.118)*sat(y+.25);
 float prega=piscar*g2(vec2((x-.30)/.82,(y-linha-.23)/.084));
 pele*=1.-.18*prega;
 pele+=vec3(.064,.044,.027)*piscar*g2(vec2(x/.78,(y-linha+.25)/.14));
 pele+=vec3(.083,.067,.065)*g((d-.22)/.12)*sat(-y+.04);
 // Sobrancelha em penugem, solidária à testa e à contração da órbita.
 float arcoPena=1.18+.22*curva+feicoes.y*(.53*x-.58)-.19*rosto.z*s
                - .33*x*expressao.y+.16*detalhes.z*curva;
 float ponta=1.-smoothstep(.52,1.04,abs(x+.04));
 float pena=g((y-arcoPena)/(.057+.087*ponta+.041*feicoes.x))*ponta;
 pele=mix(pele,vec3(.129,.089,.094),pena*(.70*feicoes.x));
 float borda=(1.-smoothstep(traco-.042,traco+.026,d))*(1.-smoothstep(.87,1.08,r)*piscar);
 pele=mix(pele,vec3(.108,.066,.074),borda);
 if(luz<=0.||piscar>=.985)return pele;
 vec2 uv=vec2(s*x,y*(1.+.38*max(0.,acao.y)));
 vec2 pupil=uv-olhar*.56+vec2(s*.229,.105+.19*feicoes.y);
 pupil+=expressao.z*vec2(.39*s,.29*s);
 float raio=length(pupil)*(.964+.071*efeitos.w-.75*expressao.x);
 vec3 iris=mix(vec3(.036,.026,.035),vec3(.129,.084,.068),smoothstep(.49,.64,raio)*(1.-smoothstep(.74,.90,raio))*(.64-.55*uv.y));
 vec3 c=mix(iris,mix(vec3(.23,.174,.165),vec3(.653,.593,.565),sat(1.33*acao.y+expressao.z)),smoothstep(.88,1.025,raio));
 c=mix(c,vec3(.081,.047,.051),smoothstep(.91,1.065,r));
 c+=vec3(.061,.062,.080)*smoothstep(-.17,.72,uv.y);
 c+=vec3(.044,.05,.061)*g((uv.y-.51-.15*uv.x)/.164);
 c+=vec3(.031,.018,.014)*g((raio-.68)/.079)*sat(-uv.y);
 c+=.16*g2((uv-vec2(-.21,.33))/vec2(.29,.24));
 c*=1.-.44*sat(y+.44)*smoothstep(-.37,.0,d);
 // Os reflexos acompanham parte da excursão da íris.
 vec2 luzOlho=uv-.21*(uv-pupil);
 float raioLuz=.158+.081*expressao.w-.036*expressao.z;
 c+=vec3(.95,.96,1.)*(.64+.35*s)*(1.-smoothstep(raioLuz-.024,raioLuz+.03,length(luzOlho-vec2(-.30,.41))));
 c+=expressao.w*(vec3(.99,.66,.44)*g2((uv-vec2(.38,-.4))/.121)
   +vec3(.44,.22,.09)*g((raio-.54)/.18)*sat(-uv.y));
 c+=vec3(.09,.07,.06)*(1.-smoothstep(.066,.091,length(uv-vec2(.19,.125))));
 c+=vec3(.041,.029,.021)*g2((uv-vec2(.10,-.65))/vec2(.34,.1));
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
   float borda=pow(1.-sat(-N.y),2.6);
   float contra=sat(.68*N.z-.46*N.x+.27);
   float direita=smoothstep(-.71,.85,N.x);
   float glow=pow(side,1.25)*(.44+.56*rim)*(.45+.55*sat(tinta.r*1.28));
   c*=vec3(1.025,1.,.99)*(.74+.44*direita);
   c+=vec3(.421,.354,.310)*glow+vec3(.24,.207,.197)*(rim*(.5+k)*(.35+sky*.65));
   if(parte==1 || parte==3){
     c+=vec3(.349,.29,.278)*borda*(.4+.5*contra)*(.9+.46*sky);
     c+=vec3(.085,.079,.096)*borda*smoothstep(0.,1.,N.x);
     c+=vec3(.049,.039,.032)*pow(sat(N.z),3.);
   }
   if(parte==3){
      c+=vec3(.149,.13,.137)*pow(sat(dot(N,vec3(.62,-.66,.43))),3.);
      float raio=length(local.xz-vec2(.002,5.36));
      c*=.31+.69*smoothstep(5.209,5.351,local.z);
      c+=vec3(.041,.04,.044)*sin(raio*491.+local.y*30.);
   }
   if(parte==1 && local.y<-.25){
     c+=tinta*.122*(1.-.55*k)*smoothstep(.25,.57,tinta.r);
     float d=abs(local.x);
     float canto=rosto.x+sign(local.x)*rosto.z*.73;
     float sombra=g2(vec2(local.x/.262,(local.z-4.14+.046*rosto.y)/.125));
     float vinco=g2(vec2((d-.268)/.057,(local.z-4.208-.20*(d-.25))/.074));
     c*=1.-.41*sombra-.20*max(canto,0.)*vinco;
     c+=.088*rosto.w*g2(vec2((d-.475)/.26,(local.z-4.119)/.17));
     float face=g2(vec2((abs(local.x)-.512)/(.208+.046*feicoes.w),(local.z-4.153)/(.104+.025*feicoes.w)))*sat(-local.y*2.);
     c=mix(c,vec3(1.,.415,.453),face*(.35*feicoes.w));
   }
   if(parte==0){
     float d=abs(local.x);
     float dobra=g2(vec2((d-1.173+.355*(local.z-2.38))/.143,(local.y+.478)/.38))*g((local.z-2.28)/.732);
     c*=1.-.312*contato-.234*dobra;
     c+=vec3(.086,.073,.079)*smoothstep(.21,.81,N.x)*(.64+.36*sky);
     float lateral=smoothstep(.3,.98,abs(N.x));
     c+=vec3(.194,.173,.162)*lateral*(.64+.36*sky);
     c+=vec3(.069,.061,.06)*smoothstep(2.68,3.51,local.z);
     c+=vec3(.04,.036,.037)*smoothstep(1.5,3.1,local.z);
     c+=vec3(.046,.039,.037)*g2(vec2((d-1.49)/.144,(local.y+.505)/.17));
     c+=vec3(.17,.144,.137)*borda*(1.-.73*contato);
     c*=1.-.93*g((altura-.075)/.38);
   }
   vec2 uv=vec2(local.x+.91*local.y,local.z+.38*local.y);
   float grain=texture(ruido,uv*vec2(.78,.33)).r-.5;
   float var=texture(ruido,uv*vec2(.19,.083)).r-.5;
   float fluxo=local.x+.082*local.x*local.z+.068*local.y+.021*sin(4.1*local.x-5.4*local.z);
   vec2 raiz=vec2(fluxo,local.z+.3*local.y);
   float ondas=texture(ruido,raiz*vec2(.085,.039)).r-.5;
   float fina=texture(ruido,raiz*vec2(.52,.069)+vec2(.009*ondas,0.)).r-.5;
   float tufo=texture(ruido,vec2(.29,.047)*vec2(fluxo-.012*ondas +.051*sin(local.z*3.+local.x*5.),raiz.y)).r-.5;
   float frente=1.-smoothstep(.78,.995,abs(local.x));
   float pelagem=parte==1?.21+.081*frente:1.;
   c*=1.+.102*grain+.074*var+pelagem*(.169*fina+.129*tufo);
   if(parte==1){
     c+=.008*fina+.013*tufo;
     float base=1.-smoothstep(3.632,3.706,local.z);
     c*=1.-.29*base;
   }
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
     float veio=texture(ruido,vec2(x*1.43,y*.53)).r-.5;
     float reflexo=g2(vec2((b-.52)/.62,(a-.68)/.34))+.67*g2(vec2((b+.55)/.43,(a-.59)/.38));
     float crista=g(x/.035)*alto*(1.-smoothstep(1.15,1.36,y));
     float ponta=smoothstep(1.16,1.40,y);
     float lombo=g(x/(.113-.052*ponta));
     float ruga=texture(ruido,vec2(local.x+sin(y*33.)*.005,y)*vec2(.46,.25)).r-.5;
     float queixo=g2(vec2(x/.151,(local.z-4.115)/.052));
     c+=vec3(.313,.316,.334)*(reflexo+.39*rim+.29*crista+.65*lombo*ponta+.48*queixo)+.13*veio+.15*ruga;
     c*=.6+.4*(1.-smoothstep(.057,.29,x));
     float sulco=g2(vec2((x-.043)/.014,(y-1.31)/.086));
     c+=vec3(.336,.302,.285)*sulco;
     c*=vec3(1.028,.982,.947);
     c*=.86+.17*g(x/.037);
     c*=1.-.73*narina;
     float fenda=g((local.z-4.225+.029*ponta)/.011);
     c*=1.-.78*fenda*(1.-smoothstep(.04,.58,rosto.y));
     c+=vec3(.18,.145,.136)*g2(vec2((x-.081)/.04,(local.z-4.173)/.019));
     c+=vec3(.04,.038,.04)*g2(vec2(x/.18,(local.z-4.109)/.043));
   }else if(parte==7){
     c=mix(vec3(.055,.041,.043),tinta,smoothstep(0.,.42,rosto.y))*(.49+.26*smoothstep(1.09,1.28,-local.y))*(1.-.39*smoothstep(.135,.248,abs(local.x)));
   }else if(parte==10){
     c*=smoothstep(.07,.28,rosto.y)*(.445+.38*smoothstep(1.10,1.25,-local.y));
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
     float escama=texture(ruido,local.xy*vec2(.73,1.9)).r-.5;
     c*=(.41+.46*smoothstep(0.,.16,altura))*(.48+.37*smoothstep(.38,.98,-local.y)+.56*escama);
   }
 }
 rgb=vec4(c,cobertura);
}
