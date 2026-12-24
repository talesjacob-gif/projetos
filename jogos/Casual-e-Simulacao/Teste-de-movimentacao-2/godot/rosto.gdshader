shader_type canvas_item;
render_mode unshaded;
uniform sampler2D pintura : source_color, filter_linear;
uniform sampler2D alegria : source_color, filter_linear;
uniform sampler2D iris : source_color, filter_linear;
uniform sampler2D pele : source_color, filter_linear;
uniform vec2 head;
uniform float turn;
uniform vec2 chest;
uniform vec2 tail;
uniform vec2 gaze;
uniform vec2 second;
uniform vec2 lids;
uniform float alert;
uniform float frown;
uniform float happy;
uniform float jaw;
uniform float clock_time;
varying vec2 pos;
varying float blush;

float bell(float v) { return exp(-v*v); }
vec2 rot(vec2 p,float a) {
 float c=cos(a),s=sin(a);
 return vec2(c*p.x-s*p.y,s*p.x+c*p.y);
}
void vertex(){
 vec2 p=VERTEX;
 pos=p;
 // Ancoragem no pescoço. O peso da cabeça se dissolve antes dos joelhos.
 float neck=1.-smoothstep(640.,835.,p.y+max(0.,p.x-562.)*.53);
 float h=neck*(1.-smoothstep(766.,887.,p.x+0.21*max(0.,p.y-450.))) * smoothstep(80.,245.,p.x)*smoothstep(0.,203.,p.y);
 vec2 pivot=vec2(550.,605.);
 vec2 d=(rot(p-pivot,turn)-(p-pivot)+head)*h;
 float body=(1.-smoothstep(737.,868.,p.y))*smoothstep(290.,438.,p.x)*(1.-smoothstep(786.,870.,p.x))*smoothstep(320.,565.,p.y);
 d+=vec2((p.x-611.)*.011*chest.x, chest.y+(p.y-684.)*.005*chest.x)*body*(1.-h);
 float k=smoothstep(794.,853.,p.x)*smoothstep(420.,505.,p.y)*(1.-smoothstep(636.,797.,p.y))*(1.-smoothstep(957.,1120.,p.x));
 vec2 base=vec2(862.,599.);
 d+=(rot(p-base,tail.x*(1.-smoothstep(48.,128.,length(p-base))))-(p-base)+vec2(tail.y*.24,tail.y))*k;
 float cheek=bell((p.x-546.)/200.)*bell((p.y-713.)/74.);
 d.y+=cheek*(jaw*17.-happy*3.);
 // Sorriso e sobrancelhas puxam a pele adjacente, sem troca de pose.
 float corner=bell((p.x-373.)/76.)*bell((p.y-630.)/56.)+bell((p.x-737.)/53.)*bell((p.y-552.)/36.);
 d.y+=(frown*10.-happy*17.)*corner;
 d.y+=(frown*16.-alert*7.)*(bell((p.x-505.)/74.)*bell((p.y-420.)/72.)+bell((p.x-663.)/51.)*bell((p.y-375.)/60.));
 blush=.052*frown*bell((p.x-510.)/210.)*bell((p.y-538.)/160.);
 VERTEX+=d;
}

vec3 eye(vec2 p,vec3 base,bool far_eye){
 vec2 center=far_eye?vec2(709.,442.):vec2(436.,511.);
 vec2 rad=far_eye?vec2(51.,51.):vec2(83.,78.);
 float x=(p.x-center.x)/rad.x;
 float y=(p.y-center.y)/rad.y;
 float slope=far_eye?-.31:-.108;
 float v=y-slope*x;
 float sphere=x*x+v*v;
 float z=sqrt(max(0.,1.-x*x));
 float shut=far_eye?lids.y:lids.x;
 float power=1.-shut;
 float arch=0.19-0.32*z+0.12*x*x;
 float seam=mix(arch,0.045+0.23*z,happy*.35);
 float top=mix(seam,(-.53-.29*alert)*z+(far_eye?.045:-.018)+.15*x*x+frown*.29*(far_eye?1.-x:1.+x),power);
 float low=mix(seam,(far_eye?.59:.69)*z+.085*x*x,power);
 float rim=min(min(v-top,low-v)*rad.y,(1.-abs(x))*rad.x);
 vec2 g=far_eye?second:gaze;
 vec2 offset=vec2(g.x*(far_eye?.52:.48),g.y*.32);
 vec2 uv=(vec2(x,y)-offset)/vec2(far_eye?.439:.53, far_eye?.785:.657);
 float r=length(uv);
 vec3 color=texture(iris,(vec2(205.,164.)+uv*vec2(39.5,48.))/vec2(292.,344.)).rgb;
 color*=far_eye?vec3(.99,.91,.75):vec3(.76,.78,.79);
 vec3 white=mix(vec3(.99,.892,.685),vec3(.73,.554,.319),clamp(.67*sphere-.1*x,0.,1.));
 vec3 globe=mix(color,white,smoothstep(.972,1.039,r));
 globe*=.65+.35*smoothstep(0.,14.,rim);
 globe*=1.-.12*max(0.,-v);
 // Pele sobre uma superfície convexa, com sombra de contato e um único vinco.
 vec3 skin=texture(pele,(vec2(143.,144.)+vec2(x*100.,v*73.))/vec2(296.,312.)).rgb;
 skin*=far_eye?vec3(1.17,1.08,.72):vec3(.775,.85,.68);
 float volume=sqrt(max(.0,1.-sphere));
 skin*=.76+.25*volume+.09*x-.055*v;
 float edge=abs(rim);
 skin*=1.-.37*bell(edge/2.6)-.12*bell(edge/6.)+.10*bell((edge-5.)/2.);
 skin+=vec3(.06,.046,.005)*bell((edge-4.)/1.5)*smoothstep(.1,.8,shut);
 vec3 result=mix(skin,globe,smoothstep(-.9,1.2,rim)*smoothstep(0.,.045,power));
 float fade=1.-smoothstep(.93,1.135,sphere);
 return mix(base,result,fade);
}

float lip(float x){
 float t=clamp((x-360.)*.05,0.,18.999);
 float ys[20]=float[20](634.,630.,629.,629.,625.,620.,614.,608.,601.,595.,589.,583.,577.,572.,567.,563.,559.,557.,555.,550.);
 return mix(ys[int(t)],ys[int(t)+1],fract(t));
}
vec3 mouth(vec2 p,vec3 base){
 float u=clamp((p.x-370.)/369.,0.,1.);
 float span=pow(max(0.,4.*u*(1.-u)),.75);
 float dy=p.y-lip(p.x);
 if(dy < -32.) return base;
 float gap=jaw*65.*span;
 float up=gap*.21;
 float down=gap-up;
 float y=dy+up;
 float offset=dy<0. ? up*smoothstep(-31.,0.,dy) : -down*(1.-smoothstep(down,down+90.,dy));
 if (y>-1. && y<gap+1.) {
   float mapx=90.+318.*u;
   float i=u*10.;
   float a[11]=float[11](277.,279.,273.,263.,248.,235.,224.,213.,204.,194.,176.);
   float b[11]=float[11](279.,296.,303.,305.,302.,295.,286.,274.,257.,236.,202.);
   int j=min(9,int(i));
   float top=mix(a[j],a[j+1],fract(i));
   float bottom=mix(b[j],b[j+1],fract(i));
   vec2 q=vec2(mapx,mix(top,bottom,clamp(y/max(0.01,gap),0.,1.)));
   vec3 inside=texture(alegria,(vec2(290.,805.)+q)/vec2(1152.,2048.)).rgb;
   inside*=.46+.54*smoothstep(0.,6.,min(y,gap-y));
   vec3 lip_color=texture(pintura,vec2(p.x,510.+lip(p.x)+(y<gap*.5?-1.:1.))/vec2(1152.,2048.)).rgb;
   return mix(lip_color,inside,smoothstep(-1.,1.,min(y,gap-y))*smoothstep(.0,2.5,gap));
 }
 vec2 uv=(p+vec2(0.,510.+offset))/vec2(1152.,2048.);
 return texture(pintura,uv).rgb;
}

void fragment(){
 vec2 p=pos;
 vec3 c=texture(TEXTURE,UV).rgb;
 if(p.x>343. && p.x<529. && p.y>413. && p.y<605.) c=eye(p,c,false);
 if(p.x>650. && p.x<769. && p.y>381. && p.y<504.) c=eye(p,c,true);
 if(jaw>.001 && p.x>370. && p.x<739. && p.y>515. && p.y<782.) c=mix(c,mouth(p,c),smoothstep(0.,.075,jaw));
 c.r+=blush;
 float light=1.-smoothstep(-300.,240.,p.y);
 float beam=bell((p.x+.49*p.y-492.+18.*sin(clock_time*.54))/105.);
 c=mix(c,vec3(1.,.933,.64),(.22*beam+.14)*light);
 float edge=smoothstep(.7,1.47,length((p-vec2(580.,560.))/vec2(578.,1024.)));
 c*=1.-vec3(.16,.09,.08)*edge;
 COLOR=vec4(c,1.);
}
