#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec4 normalTipo;
layout(location=2) in vec4 cor;
layout(location=3) in vec4 id;
layout(location=4) in vec4 peso;
layout(location=5) in vec4 sorte;
uniform mat4 ossos[25];
uniform mat3 vista;
uniform vec4 lente;
uniform bool fio;
uniform float espessura;
uniform vec4 feicoes, detalhes, efeitos, rosto, palpebras;
out vec2 olho;
float sino(vec2 d){return exp(-dot(d,d));}
out vec3 local, n, tinta;
out float altura;
flat out int parte;
void main(){
  ivec4 i=ivec4(id);
  mat4 m=ossos[i.x]*peso.x+ossos[i.y]*peso.y+ossos[i.z]*peso.z+ossos[i.w]*peso.w;
  parte=int(normalTipo.w);
  vec3 q=pos;
  vec3 N=normalize(normalTipo.xyz);
  float lado=sign(pos.x);
  float x=abs(pos.x);
  olho=vec2(4.);
  // A raiz e os cantos do bico compartilham a tração da face.
  if((parte==1 && pos.y<-.22) || parte==5 || parte==7 || parte==10){
    float canto=rosto.x+.73*lado*rosto.z;
    float sorrir=max(0.,-feicoes.z);
    float zona=sino(vec2((x-.222)/.17,(pos.z-4.21)/.143));
    float ponta=smoothstep(1.10,1.40,-pos.y);
    float base=parte==1 ? zona : smoothstep(.03,.26,x)*(1.-ponta);
    q.z+=base*(.049*canto+.032*sorrir-.045*max(0.,feicoes.z));
    q.x+=pos.x*base*(.148*sorrir-.139*feicoes.z);
    if(parte==1){
      float mandibula=sino(vec2(x/.355,(pos.z-3.988)/.19));
      q.z-=.13*rosto.y*mandibula;
      q.y-=.057*rosto.y*mandibula;
      // A máscara cede atrás das comissuras durante a gargalhada.
      q.y+=.041*rosto.y*sorrir*sino(vec2((x-.209)/.202,(pos.z-4.145)/.18));
      q.x-=x*.034*rosto.z*mandibula;
      // Córnea curva, dobra da pálpebra e volume das maçãs na mesma superfície.
      vec2 acao=lado<0.?palpebras.xy:palpebras.zw;
      olho=vec2(x-.432,pos.z-4.46)/(vec2(.171,.179)*vec2(1.+.49*acao.y,1.+.34*acao.y));
      float r=length(olho);
      float centro=1.-smoothstep(.04,1.06,r);
      float borda=exp(-32.*(r-1.04)*(r-1.04));
      float cornea=.087-.045*acao.x;
      // A prega cede quando as duas pálpebras se encontram.
      float arco=mix(-.23+.37*olho.x*olho.x,.36-.66*olho.x*olho.x,detalhes.z);
      float distancia=olho.y-arco-.41*feicoes.y*olho.x;
      float dobra=acao.x*sino(vec2(olho.x/.84,distancia/.23));
      q.y+=.034*dobra;
      N.z-=distancia*4.4*dobra;
      // Mudança da luz sobre a bochecha inflada e a testa franzida.
      vec2 maca=vec2((x-.53)/.37,(pos.z-4.12)/.237);
      N.xz+=sino(maca)*vec2(lado*maca.x,maca.y)*.71*rosto.w;
      N.z+=.66*feicoes.y*(olho.y-.95)*sino(vec2(olho.x,(olho.y-.95)/.73));
      q.y-=cornea*centro+.019*borda;
      float relevo=1.-smoothstep(.05,1.55,r);
      N.xz+=vec2(lado*olho.x,olho.y)*relevo*(1.1-.78*acao.x);
      N=normalize(N);
    }else{
      q.x*=1.-.11*feicoes.z;
      q.y-=.041*feicoes.z*ponta;
      // A mandíbula já gira com o osso Bico. A parte de cima se
      // ergue, a de baixo desce e o forro estica entre eles.
      float baixo=dot(peso,vec4(equal(i,ivec4(5))));
      float abrir=rosto.y*smoothstep(1.065,1.32,-pos.y);
      q.z+=.009*sorrir*ponta+abrir*mix(.061,-.033,baixo);
      q.y-=.060*abrir*baixo+.022*sorrir*rosto.y;
      q.x*=1.+.18*abrir;
      if(parte==7)q.x*=.958;
      if(parte==10){
        float lingua=efeitos.x*smoothstep(1.11,1.31,-pos.y);
        q.y-=.31*lingua;
        q.z+=.13*lingua;
        q.x*=1.+.38*lingua;
      }
    }
  }else if(parte==12){
    vec3 centro=vec3(0,-1.81,2.60);
    q=centro+(pos-centro)*detalhes.x;
    q.z-=.32*(1.-detalhes.x);
  }else if(parte==13 || parte==14){
    float j=round(pos.x);
    vec3 forma=pos-vec3(j,0.,5.6);
    float t=efeitos.z;
    if(parte==13){
      float a=3.77*t+j*2.094395;
      float b=t*4.+j;
      forma.xz=mat2(cos(b),sin(b),-sin(b),cos(b))*forma.xz;
      q=vec3(1.43*cos(a),1.34*sin(a),5.74+.15*sin(2.*a)) + forma*detalhes.w;
    }else{
      float u=clamp(t-1.2,0.,1.36);
      q=vec3(j*1.39+.093*sin(5.*t+j),-.69,4.81+.74*u+.31*j+(1.-abs(j))*.83)
         + forma*(1.+.21*cos(11.*t+j))*detalhes.y;
    }
  }else if(parte==15){
    q=vec3(.16,-1.36,4.17)+efeitos.y*(pos-vec3(-1,0.,5.6)+vec3(.11,-.067,.12));
  }
  vec3 p=(m*vec4(q,1)).xyz;
  local=pos;tinta=cor.rgb;
  n=normalize(vista*(mat3(m)*N));altura=p.z;
  vec3 v=vista*p;
  if(fio){
    if(n.y>.34){gl_Position=vec4(2,2,2,1);return;}
    float h=parte==0?.074:parte==1?.032:.017;
    if(parte==1){
      if(length(olho)<1.04){gl_Position=vec4(2,2,2,1);return;}
      h*=mix(.17,1.,smoothstep(1.04,1.52,length(olho)));
    }
    vec3 dir=parte==1?vec3(pos.x,-.14,-.43):vec3(.12*sin(15.*pos.z+6.*pos.x),.17,-.95);
    dir+=1.3*(sorte.xyz-.5);
    dir-=N*dot(N,dir);
    vec3 hair=vista*mat3(m)*(.67*N+.7*dir)*h*(.49+1.06*sorte.w);
    vec2 perp=vec2(-hair.z,hair.x)/(length(hair.xz)+.00001);
    int k=gl_VertexID%3;
    if(k==2){v+=hair;tinta*=1.+cor.a;}
    else v.xz+=perp*espessura*(k==0?1.:-1.);
  }
  gl_Position=vec4(v.xz*lente.xy+lente.zw,v.y*.1,1.);
}
