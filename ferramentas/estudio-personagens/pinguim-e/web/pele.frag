#version 300 es
precision highp float;
in vec3 local,n,tinta;
in float altura;
flat in int parte;
uniform vec2 olhar;
uniform vec4 feicoes, detalhes;
uniform sampler2D ruido;
out vec4 rgb;
float sat(float v){return clamp(v,0.,1.);}
float g(float a){return exp(-a*a);}
float g2(vec2 a){return exp(-dot(a,a));}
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
   if(parte==1){
     c+=tinta*.122*(1.-.55*k)*smoothstep(.25,.57,tinta.r);
     c*=1.-.32*g2(vec2(local.x/.26,(local.z-4.173)/.123))*sat(-local.y*2.);
     float face=g2(vec2((abs(local.x)-.565)/.153,(local.z-4.277)/.085))*sat(-local.y*2.);
     c=mix(c,c*vec3(1.14,.63,.57),face*feicoes.w);
   }
   if(parte==0){
     c*=1.-.24*g2(vec2((local.z-3.61)/.21,(local.y+.59)/.69))-.177*g2(vec2((abs(local.x)-1.19)/.27,(local.y+.28)/.41))*g((local.z-2.16)/1.06);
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
 }else{
   vec3 R=reflect(-camera,N);
   float a=R.z,b=R.x,d=-R.y;
   if(parte==4){
     float s=sign(local.x);
     vec3 rel=local-vec3(s*.484,-.853,4.49);
     vec2 uv=vec2(.891*rel.x+.454*s*rel.y,rel.z+.12*(-.454*s*rel.x+.89*rel.y))/vec2(.12,.10);
     vec2 pupil=uv-olhar*.65+vec2(s*.13,.045);
     float radius=length(pupil);
     vec3 iris=mix(vec3(.023,.019,.037),vec3(.184,.123,.105),smoothstep(.44,.68,radius)*(1.-smoothstep(.76,.98,radius))*(.64-.43*uv.y));
     c=mix(iris,vec3(.38,.355,.354),smoothstep(.87,1.15,radius));
     c=mix(c,vec3(.046,.032,.043),smoothstep(.79,1.04,length(uv)));
     c+=vec3(.079,.092,.126)*smoothstep(-.24,.83,a)+vec3(.066,.05,.041)*sat(-a)*sat(d+.55)+vec3(.095,.107,.133)*rim;
     c+=vec3(.082,.11,.135)*g2(vec2((b+.33)/.62,(a-.39-.22*b)/.125))*sat(d*1.6);
     c+=vec3(.67,.74,.79)*g2(vec2((b+.43)/.13,(a-.56)/.14))*sat(2.*d);
     c+=vec3(.87,.91,.96)*(1.-smoothstep(.052,.128,length(uv-vec2(-.16,.32))));
     // Na oferta, um reflexo em forma de coração segue a pupila.
     vec2 h=pupil*2.9; h.y-=.62*sqrt(abs(h.x));
     c+=detalhes.y*vec3(1.,.25,.29)*(1.-smoothstep(.78,1.,length(h)));
     if(detalhes.w>0.){
       float curva=sin(atan(pupil.y,pupil.x)+19.*radius);
       c+=detalhes.w*vec3(.47,.44,.38)*smoothstep(.22,.86,curva)*(1.-smoothstep(.55,.7,radius));
     }
   }else if(parte==5){
     float x=abs(local.x),y=-local.y;
     float alto=smoothstep(4.245,4.30,local.z);
     float narina=g2(vec2((x-.118+.33*(y-1.18))/.011,(y-1.18)/.044))*alto;
     float veio=texture(ruido,vec2(x*1.8,y*.19)).r-.5;
     float reflexo=g2(vec2((b-.52)/.62,(a-.68)/.34))+.67*g2(vec2((b+.55)/.43,(a-.59)/.38));
     float crista=g(x/.035)*alto*(1.-smoothstep(1.15,1.36,y));
     c+=vec3(.129,.135,.145)*(reflexo+.22*rim+.42*crista)+.043*veio;
     c*=1.-.72*narina;
   }else if(parte==10){
     c*=.54+.46*smoothstep(1.10,1.25,-local.y);
     c+=vec3(.11,.06,.05)*g2(vec2((b+.31)/.39,(a-.65)/.34));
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
