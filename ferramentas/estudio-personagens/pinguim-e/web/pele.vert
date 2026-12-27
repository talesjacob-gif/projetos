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
uniform vec4 feicoes, detalhes, efeitos;
out vec3 local, n, tinta;
out float altura;
flat out int parte;
void main(){
  ivec4 i=ivec4(id);
  mat4 m=ossos[i.x]*peso.x+ossos[i.y]*peso.y+ossos[i.z]*peso.z+ossos[i.w]*peso.w;
  parte=int(normalTipo.w);
  vec3 q=pos;
  if(parte==5 || parte==10){
    float ponta=smoothstep(1.01,1.4,-pos.y);
    // A ponta do sorriso precisa ficar abaixo dos olhos mesmo com o rosto inclinado.
    float sorriso=min(0.,feicoes.z)*efeitos.w;
    q.x*=1.-.28*feicoes.z+.97*sorriso;
    q.y-=.065*feicoes.z*ponta;
    q.z-=(.27*feicoes.z-.49*sorriso)*abs(pos.x)*(1.-ponta);
    if(parte==10){
      float lingua=efeitos.x*smoothstep(1.06,1.30,-pos.y);
      q.y-=.31*lingua;
      q.z+=.108*lingua;
      q.x*=1.+.69*lingua;
    }
  }else if(parte==11){
    float x=(abs(pos.x)-.45)/.162;
    float z=.081*feicoes.y*x-.138*feicoes.y+.038*feicoes.x+.079*efeitos.w;
    q.z+=z;
    q.y+=.49*z+.086-.157*feicoes.x;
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
    q=vec3(.16,-1.37,4.21)+efeitos.y*(pos-vec3(-1,0.,5.6)+vec3(.11,-.067,.12));
  }else if(parte==9 && (i.x==9 || i.x==12)){
    float x=(abs(pos.x)-.45)/.115;
    q.z+=.081*detalhes.z*(1.-x*x);
  }
  vec3 p=(m*vec4(q,1)).xyz;
  vec3 N=normalize(normalTipo.xyz);
  local=pos;tinta=cor.rgb;
  n=normalize(vista*(mat3(m)*N));altura=p.z;
  vec3 v=vista*p;
  if(fio){
    if(n.y>.34){gl_Position=vec4(2,2,2,1);return;}
    float h=parte==0?.074:parte==1?.032:.017;
    if(parte==1 && pos.y<-.48)h*=mix(.18,1.,smoothstep(.18,.28,length(vec2(abs(pos.x)-.45,pos.z-4.47))));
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
