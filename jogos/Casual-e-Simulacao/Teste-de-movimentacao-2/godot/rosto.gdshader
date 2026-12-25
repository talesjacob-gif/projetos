shader_type canvas_item;
render_mode unshaded;
#include "pele.gdshaderinc"
uniform sampler2D tinta : source_color,filter_linear;
uniform sampler2D contorno : filter_linear_mipmap;
uniform sampler2D interior : source_color,filter_linear;
uniform sampler2D iris : source_color,filter_linear;
uniform sampler2D pele : source_color,filter_linear;
uniform vec2 head;
uniform float turn;
uniform float inchar;
uniform float riso;
uniform float pulso;
uniform vec2 gaze;
uniform vec2 second;
uniform vec2 lids;
uniform float alert;
uniform float frown;
uniform float happy;
uniform float jaw;
uniform float garganta;
varying vec2 local;

void vertex(){
 vec2 p=VERTEX;
 local=p;
 vec2 cheio=UV;
 vec2 sorriso=COLOR.rg*255.-128.;
 // Os mesmos vértices e a mesma textura atravessam todo o gesto.
 vec2 q=p+cheio*inchar+sorriso*riso;
 float canto=peso(p,vec2(184.,437.),vec2(72.,64.))+peso(p,vec2(562.,351.),vec2(45.,42.));
 q.y+=canto*(frown*(9.+12.*inchar)-happy*(15.-8.*riso));
 q.y+=inchar*47.*smoothstep(511.,582.,p.x)*sino((p.y-354.)/71.);
 float bico=peso(p,vec2(343.,227.),vec2(72.,69.))+peso(p,vec2(473.,194.),vec2(43.,55.));
 q.y+=(frown*(15.+4.*inchar)-alert*7.)*bico;
 q.x+=frown*inchar*17.*(peso(p,vec2(340.,238.),vec2(66.,72.))-peso(p,vec2(464.,198.),vec2(49.,60.)));
 q.y+=peso(p,vec2(352.,520.),vec2(182.,74.))*(jaw*17.-happy*3.-9.*pulso);
 q.x+=inchar*30.*peso(p,vec2(522.,475.),vec2(91.,84.));
 q.y+=garganta*12.*peso(p,vec2(376.,550.),vec2(90.,57.));
 vec2 eixo=vec2(370.,410.);
 VERTEX=eixo+gira(q-eixo,turn)+head;
}

vec3 olho(vec2 p,vec3 base,bool longe){
 vec2 centro=longe?vec2(529.,247.):vec2(256.,316.);
 vec2 raio=longe?vec2(51.,51.):vec2(83.,78.);
 vec2 q=(p-centro)/raio;
 float x=q.x;
 if(longe){
   x+=.135*inchar*smoothstep(.38,1.,x);
   q.x=x;
 }
 float v=q.y-x*(longe?-.31+.31*inchar:-.108);
 float esfera=x*x+v*v;
 float z=sqrt(max(0.,1.-x*x));
 float aberto=1.-(longe?lids.y:lids.x);
 float vinco=.20-.32*z+.105*x*x-.075*happy*z;
 float lado=longe?-x:x;
 float topo=(-.53-.29*alert)*z+(longe?.045:-.018)+.15*x*x;
 topo+=frown*(.27-.22*inchar+.38*lado);
 topo=mix(vinco,topo,aberto);
 float baixo=mix(vinco,(longe?.59:.69)*z+.085*x*x+inchar*(longe?.135:.022),aberto);
 float borda=min(min(v-topo,baixo-v)*raio.y,(1.-abs(x))*raio.x);
 vec2 g=longe?second:gaze;
 vec2 offset=vec2(g.x*(longe?.52:.48),g.y*.32);
 vec2 uv=q-offset;
 if(longe) {
    uv.x-=inchar*uv.y*.166;
    uv.y-=inchar*(.09-uv.x*.105);
 }
 uv/=vec2(longe?.439-.03*inchar:.53,longe?.785-.053*inchar:.657);
 vec3 cor=texture(iris,(vec2(205.,164.)+uv*vec2(39.5,48.))/vec2(292.,344.)).rgb;
 cor*=longe?vec3(.99,.91,.75):vec3(.76,.78,.79);
 vec3 branco=mix(vec3(.99,.892,.685),vec3(.73,.554,.319),clamp(.67*esfera-.1*x,0.,1.));
 vec3 globo=mix(cor,branco,smoothstep(.972,1.039,length(uv)));
 globo*=.65+.35*smoothstep(0.,14.,borda);
 globo*=1.-.12*max(0.,-v);
 vec3 tampa=texture(pele,(vec2(143.,144.)+vec2(x*100.,v*73.))/vec2(296.,312.)).rgb;
 tampa*=longe?vec3(1.17,1.08,.72):vec3(.775,.85,.68);
 tampa*=.76+.25*sqrt(max(.0,1.-esfera))+.09*x-.055*v;
 float e=abs(borda);
 tampa*=1.-.37*sino(e/2.6)-.12*sino(e/6.)+.1*sino((e-5.)/2.);
 vec3 resultado=mix(pigmento(tampa),globo,smoothstep(-.9,1.2,borda)*smoothstep(0.,.045,aberto));
 return mix(base,resultado,1.-smoothstep(.93,1.135,esfera));
}
float labio(float x){
 float t=clamp((x-180.)*.05,0.,18.999);
 float ys[20]=float[20](439.,435.,434.,434.,430.,425.,419.,413.,406.,400.,394.,388.,382.,377.,372.,368.,364.,362.,360.,355.);
 return mix(ys[int(t)],ys[int(t)+1],fract(t));
}

vec3 boca(vec2 p,vec3 base){
 float u=clamp((p.x-186.)/378.,0.,1.);
 float arco=pow(max(0.,4.*u*(1.-u)),.74);
 float altura=jaw*(65.+9.*riso)*arco;
 float linha=labio(p.x);
 float dy=p.y-linha;
 float sobe=altura*.19;
 float desce=altura-sobe;
 float y=dy+sobe;
 float borda=min(y,altura-y);
 float sombreamento=1.-inchar*.3*sino(dy/4.)*smoothstep(.0,.11,arco);
 vec3 cor=base*sombreamento;
 if(dy>-35. && dy<desce+96. && altura>.001){
    float desliza=dy<0.?sobe*smoothstep(-35.,0.,dy):-desce*(1.-smoothstep(desce,desce+96.,dy));
    vec2 queixo=foto(p+vec2(0.,desliza));
    cor=mix(cor,pigmento(texture(tinta,queixo).rgb),smoothstep(0.,1.8,altura));
    if(borda>-1.){
       // Apenas o interior da cavidade oral é amostrado da arte de risada.
       float i=u*10.;
       float a[11]=float[11](277.,279.,273.,263.,248.,235.,224.,213.,204.,194.,176.);
       float b[11]=float[11](279.,296.,303.,305.,302.,295.,286.,274.,257.,236.,202.);
       int j=min(9,int(i));
       float topo=mix(a[j],a[j+1],fract(i));
       float baixo=mix(b[j],b[j+1],fract(i));
       vec2 q=vec2(200.+318.*u,100.+mix(topo,baixo,clamp(y/altura,0.,1.)));
       vec3 dentro=texture(interior,foto(q)).rgb*(.49+.51*smoothstep(0.,6.,borda));
       cor=mix(cor,dentro,smoothstep(-1.,1.,borda)*smoothstep(0.,2.5,altura));
    }
 }
 return cor;
}
void fragment(){
 vec2 p=local;
 vec3 c=pigmento(texture(TEXTURE,foto(p)).rgb);
 c+=vec3(.19,.121,.047)*inchar*peso(p,vec2(322.,146.),vec2(192.,136.));
 c+=vec3(.084,.063,.019)*inchar*peso(p,vec2(296.,499.),vec2(207.,94.));
 if(p.x>161. && p.x<348. && p.y>221. && p.y<408.) c=olho(p,c,false);
 if(p.x>468. && p.x<590. && p.y>182. && p.y<318.) c=olho(p,c,true);
 if(p.x>500. && p.y>316. && p.y<400.) {
    float covinha=smoothstep(509.,552.,p.x)*peso(p,vec2(567.,353.),vec2(55.,23.));
    c=mix(c,pigmento(texture(tinta,foto(p+vec2(-24.,29.))).rgb),inchar*covinha);
 }
 if(p.x>186. && p.x<564. && p.y>312.) c=boca(p,c);
 c*=1.-.061*inchar*peso(p,vec2(373.,502.),vec2(186.,87.));
 float margem=texture(contorno,p/vec2(800.,820.)).a;
 if(p.y<170. && p.x<470.) margem*=smoothstep(.10,.28,c.g+c.r*.55-c.b*1.6+rubor*.41);
 COLOR=vec4(c,margem);
}
