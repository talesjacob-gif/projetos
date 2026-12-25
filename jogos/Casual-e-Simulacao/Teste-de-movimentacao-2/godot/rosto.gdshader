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
uniform sampler2D antebracos : filter_linear, repeat_disable;
uniform sampler2D limite_patas : filter_linear, repeat_disable;
uniform int desenho;
uniform float passo;
uniform float batida;
uniform float volume_corpo;
uniform float rubor;
uniform vec2 gaze;
uniform vec2 second;
uniform vec2 lids;
uniform float alert;
uniform float frown;
uniform float happy;
uniform float jaw;
uniform float garganta;
uniform float clock_time;
varying vec2 pos;
varying float blush;

float bell(float v) { return exp(-v*v); }
vec2 rot(vec2 p,float a) {
 float c=cos(a),s=sin(a);
 return vec2(c*p.x-s*p.y,s*p.x+c*p.y);
}
// Pesos em coordenadas locais do recorte das poses.
float junta(vec2 p, vec2 centro, vec2 raio){
 vec2 q=(p-centro)/raio;
 return exp(-dot(q,q));
}

vec2 gargalhada(vec2 p){
 vec2 eixo=vec2(341.,378.);
 float rosto=(1.-smoothstep(390.,554.,p.y))*(1.-smoothstep(528.,618.,p.x));
 vec2 d=(rot(p-eixo,turn)-(p-eixo)+head)*rosto;
 float queixo=junta(p,vec2(342.,402.),vec2(154.,71.));
 float labio=junta(p,vec2(353.,311.),vec2(142.,53.));
 d.y+=(-20.*batida-33.*passo)*queixo+(8.*batida+15.*passo)*labio;
 // Os cotovelos abrem enquanto as mãos sobem e apertam a barriga.
 float esquerda=junta(p,vec2(320.,604.),vec2(79.,77.));
 float direita=junta(p,vec2(445.,578.),vec2(105.,83.));
 d+=esquerda*vec2(5.,4.)*batida;
 d+=direita*vec2(-6.,3.)*batida;
 d+=vec2(-6.,8.)*junta(p,vec2(570.,579.),vec2(59.,48.))*batida;
 d.y-=7.*batida*junta(p,vec2(412.,683.),vec2(152.,47.));
 float ponta=smoothstep(597.,654.,p.x)*(1.-smoothstep(551.,667.,p.y));
 vec2 braco=p-vec2(675.,559.);
 return mix(d,rot(braco,tail.x*.74)-braco+vec2(0.,tail.y*.64),ponta);
}

vec2 inflado(vec2 p){
 // Queixo baixo, postura de frente e pernas flexionadas, como na pintura.
 float h=(1.-smoothstep(509.,666.,p.y))*(1.-smoothstep(546.,686.,p.x));
 vec2 eixo=vec2(347.,509.);
 vec2 d=(rot(p-eixo,turn*.54)-(p-eixo)+head*vec2(.57,.52))*h;
 float ar=sin(clock_time*5.6)*.75+.25*sin(clock_time*8.3);
 float forca=volume_corpo-.95;
 float bochecha=junta(p,vec2(339.,487.),vec2(393.,188.));
 d+=vec2((p.x-337.)*.132,53.)*forca*bochecha;
 d+=vec2((p.x-332.)*.009,4.)*ar*bochecha;
 float entreolhos=junta(p,vec2(272.,265.),vec2(116.,77.));
 d.y+=(ar*3.+forca*11.)*entreolhos;
 d.y-=2.*ar*junta(p,vec2(332.,375.),vec2(168.,72.));
 vec2 braco=p-vec2(713.,504.);
 float ponta=smoothstep(656.,689.,p.x)*(1.-smoothstep(452.,554.,p.y));
 return mix(d,rot(braco,tail.x*.53)-braco+vec2(0.,tail.y*.51),ponta);
}

vec2 repouso(vec2 p){
 // Ancoragem no pescoço. O peso da cabeça se dissolve antes dos joelhos.
 float neck=1.-smoothstep(640.,835.,p.y+max(0.,p.x-562.)*.53);
 float h=neck*(1.-smoothstep(766.,887.,p.x+0.21*max(0.,p.y-450.))) * smoothstep(80.,245.,p.x)*smoothstep(0.,203.,p.y);
 vec2 pivot=vec2(550.,605.);
 vec2 d=(rot(p-pivot,turn)-(p-pivot)+head)*h;
 float body=(1.-smoothstep(737.,868.,p.y))*smoothstep(290.,438.,p.x)*(1.-smoothstep(786.,870.,p.x))*smoothstep(320.,565.,p.y);
 d+=vec2((p.x-611.)*.011*chest.x, chest.y+(p.y-684.)*.005*chest.x)*body*(1.-h);
 float cheek=bell((p.x-546.)/200.)*bell((p.y-713.)/74.);
 d.y+=cheek*(jaw*17.-happy*3.);
 d.y+=garganta*12.*bell((p.x-555.)/90.)*bell((p.y-752.)/55.);
 // Sorriso e sobrancelhas puxam a pele adjacente, sem troca de pose.
 float corner=bell((p.x-373.)/76.)*bell((p.y-630.)/56.)+bell((p.x-737.)/53.)*bell((p.y-552.)/36.);
 d.y+=(frown*10.-happy*17.)*corner;
 d.y+=(frown*16.-alert*7.)*(bell((p.x-505.)/74.)*bell((p.y-420.)/72.)+bell((p.x-663.)/51.)*bell((p.y-375.)/60.));
 // Os braços antecipam a contração do tronco.
 vec2 local=p-vec2(180.,195.);
 if(desenho==0){
   float mao=junta(local,vec2(492.,697.),vec2(106.,122.));
   d+=vec2(20.,-20.)*mao*passo;
   d.y+=passo*39.*junta(local,vec2(368.,577.),vec2(113.,100.));
   d.y-=passo*16.*junta(local,vec2(265.,711.),vec2(75.,79.));
 }else{
   float virar=smoothstep(.12,.51,passo);
   d*=1.-virar*.72;
   d.y-=virar*(26.*junta(local,vec2(248.,315.),vec2(152.,103.))
              +9.*junta(local,vec2(408.,304.),vec2(137.,77.)));
   d.y+=virar*(23.*junta(local,vec2(553.,351.),vec2(94.,120.))
              +19.*junta(local,vec2(518.,530.),vec2(116.,121.)));
   d.x-=virar*22.*junta(local,vec2(535.,351.),vec2(108.,146.));
 }
 // Uma rotação rígida em toda a espiral. Só a raiz flexiona.
 float ponta=smoothstep(748.,793.,p.x)*smoothstep(403.,490.,p.y)
     *(1.-smoothstep(672.,808.,p.y))*(1.-smoothstep(955.,1034.,p.x));
 vec2 braco=p-vec2(862.,696.);
 vec2 salto=vec2(-tail.y*.25,tail.y);
 d=mix(d,rot(braco,tail.x)-braco+salto,ponta);
 return d;
}

void vertex(){
 vec2 p=VERTEX;
 pos=p;
 vec2 local=p-vec2(180.,195.);
 vec2 delta=UV;
 UV=(p+vec2(0.,510.))/vec2(1152.,2048.);
 blush=.052*frown*bell((p.x-510.)/210.)*bell((p.y-538.)/160.);
 vec2 d;
 if(desenho==1) d=gargalhada(local);
 else if(desenho==3) d=inflado(local);
 else d=repouso(p);
 // A flexão da perna absorve a virada, com os dedos apoiados.
 float peso=smoothstep(638.,754.,local.y);
 if(desenho>=2){
   delta=mix(delta,vec2(delta.x*.81,0.),peso);
   float agacha=smoothstep(.19,.51,passo)*(1.-peso);
   d.y+=agacha*(535.-local.y)*.145;
   // O peso se transfere para as patas dianteiras antes de levantar a crista.
   float giro=junta(local,vec2(352.,393.),vec2(344.,281.));
   d.x+=giro*agacha*(desenho==2 ? -13. : 11.);
   if(desenho==2){
     d.y+=agacha*22.*junta(local,vec2(346.,508.),vec2(176.,133.));
   }
 }
 VERTEX+=d+passo*delta;
}

// A paleta mantém os relevos, o brilho do lado direito e as sombras do desenho.
vec3 cor_raiva(vec3 pele_base, float intensidade){
 float luz=dot(pele_base,vec3(.25,.68,.07));
 float brilho=smoothstep(.69,1.,luz)*(.16+.84*pele_base.b);
 vec3 vermelho=vec3(min(1.,luz*1.18+.055),.085*luz+.275*luz*luz,.04+.13*luz);
 vermelho+=vec3(.12,.69,.65)*brilho;
 vec3 quente=mix(pele_base,vermelho,intensidade);
 quente.r+=.38*intensidade*(1.-intensidade);
 return quente;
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
 top+=volume_corpo*power*(far_eye?-.215*x:.215*x);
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
 skin=cor_raiva(skin,rubor);
 vec3 result=mix(skin,globe,smoothstep(-.9,1.2,rim)*smoothstep(0.,.045,power));
 float fade=1.-smoothstep(.93,1.135,sphere);
 return mix(base,result,fade);
}

float lip(float x){
 float t=clamp((x-360.)*.05,0.,18.999);
 float ys[20]=float[20](634.,630.,629.,629.,625.,620.,614.,608.,601.,595.,589.,583.,577.,572.,567.,563.,559.,557.,555.,550.);
 return mix(ys[int(t)],ys[int(t)+1],fract(t));
}
float cobertura_pele(vec3 cor){
 float sat=max(cor.r,cor.g)-cor.b;
 float sombra=1.-smoothstep(.20,.55,cor.g);
 return max(smoothstep(.229,.325,sat),sombra);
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
 if(dy>=down+90. || gap<.001) return base;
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
   return mix(cor_raiva(lip_color,rubor),inside,smoothstep(-1.,1.,min(y,gap-y))*smoothstep(.0,2.5,gap));
 }
 vec2 uv=(p+vec2(0.,510.+offset))/vec2(1152.,2048.);
 vec3 queixo=texture(pintura,uv).rgb;
 return cor_raiva(queixo,rubor*cobertura_pele(queixo));
}

vec2 mascara(vec2 p){
 vec4 m=texture(antebracos,(p-vec2(225.,490.))/vec2(380.,200.));
 return m.rb*m.a;
}

vec3 riso_original(vec2 q){
 return texture(alegria,(q+vec2(180.,705.))/vec2(1152.,2048.)).rgb;
}

vec3 mover_bracos(vec2 p,vec3 base){
 // Cada mão segue um arco próprio em torno do cotovelo. Os dedos conservam
 // a distância entre si até a palma encostar na barriga.
 float giro=smoothstep(.015,.56,passo);
 vec2 a=vec2(257.,603.);
 vec2 b=vec2(564.,579.);
 vec2 esq=a+rot(p-a,-giro*.96);
 vec2 dir=b+rot(p-b,giro*1.12);
 float e=mascara(esq).r;
 float d=mascara(dir).g;
 // Reconstrói a parte coberta pelas mãos a partir da pele da própria barriga.
 float topo=555.-30.*smoothstep(344.,445.,p.x)+33.*smoothstep(471.,536.,p.x);
 float fundo=675.-52.*smoothstep(380.,551.,p.x);
 float parte=smoothstep(topo-34.,topo,p.y)*(1.-smoothstep(fundo,fundo+15.,p.y));
 float lado=smoothstep(271.,300.,p.x)*(1.-smoothstep(546.,577.,p.x));
 float vazio=parte*lado;
 if(vazio>0.){
   vec2 q=vec2(449.+(p.x-407.)*.48,662.+(p.y-596.)*.27);
   vec3 barriga=riso_original(q);
   barriga*=.73+.27*smoothstep(527.,646.,p.y)+.14*bell((p.x-393.)/74.);
   barriga*=1.-.29*bell((p.x-295.)/39.);
   vec3 lateral=riso_original(vec2(259.+(p.x-258.)*.4,546.+(p.y-585.)*.36));
   barriga=mix(lateral,barriga,smoothstep(277.,305.,p.x));
   vec3 ombro=riso_original(vec2(543.+(p.x-548.)*.71,516.+(p.y-563.)*.47));
   barriga=mix(barriga,ombro,smoothstep(503.,543.,p.x));
   base=mix(base,barriga,vazio);
 }
 vec2 sombra=vec2(-1.,3.);
 float contato=mascara(esq-sombra).r+mascara(dir-sombra).g;
 float difusa=mascara(esq-sombra*1.7).r+mascara(dir-sombra*1.7).g;
 base*=1.-.11*min(1.,contato)-.065*min(1.,difusa);
 return mix(mix(base,riso_original(esq),e),riso_original(dir),d);
}

void fragment(){
 vec2 p=pos;
 vec3 c=texture(TEXTURE,UV).rgb;
 if(desenho==1 && passo>.015){
   vec2 mao=p-vec2(180.,195.);
   if(mao.x>175. && mao.x<634. && mao.y>482. && mao.y<790.) c=mix(c,mover_bracos(mao,c),smoothstep(.015,.095,passo));
 }
 if(desenho==3){
   // No pico, mantém inclusive as sombras quentes e os reflexos da arte original.
   float vermelho=smoothstep(.045,.31,c.r-max(c.g,c.b));
   float frio=1.-smoothstep(.35,.94,rubor);
   c.g+=vermelho*frio*(c.r-c.g)*.32;
   c*=1.-.11*frio*vermelho;
   c.b+=vermelho*frio*.025;
 }else if(desenho!=1){
 if(rubor>0. && p.x>300. && p.x<950. && p.y>230. && p.y<963.){
   // A diferença em relação ao azul distingue a pele da parede esverdeada.
   float cobertura=cobertura_pele(c);
   if(p.y>=790.){
     vec2 coord=(p-vec2(330.,790.))/vec2(570.,165.);
     cobertura=texture(limite_patas,coord).a;
   }else{
     // O alto da crista e o focinho têm reflexos claros que também mudam de cor.
     cobertura=max(cobertura,1.-smoothstep(.87,1.,length((p-vec2(500.,495.))/vec2(169.,205.))));
   }
   c=cor_raiva(c, rubor*cobertura);
 }
 if(p.x>343. && p.x<529. && p.y>413. && p.y<605.) c=eye(p,c,false);
 if(p.x>650. && p.x<769. && p.y>381. && p.y<504.) c=eye(p,c,true);
 if(jaw>.001 && p.x>370. && p.x<739. && p.y>515. && p.y<782.) c=mix(c,mouth(p,c),smoothstep(0.,.075,jaw));
 c.r+=blush*(1.-rubor);
 }
 // Só o fundo distante usa as coordenadas originais da sala.
 if(desenho==1 || desenho==3){
   vec2 q=p-vec2(180.,195.);
   float interior=smoothstep(-22.,42.,q.x)*(1.-smoothstep(772.,833.,q.x))
                 *smoothstep(-61.,1.,q.y)*(1.-smoothstep(760.,850.,q.y));
   c=mix(texture(pintura,UV).rgb,c,interior);
 }
 float light=1.-smoothstep(-300.,240.,p.y);
 float beam=bell((p.x+.49*p.y-492.+18.*sin(clock_time*.54))/105.);
 c=mix(c,vec3(1.,.933,.64),(.22*beam+.14)*light);
 float edge=smoothstep(.7,1.47,length((p-vec2(580.,560.))/vec2(578.,1024.)));
 c*=1.-vec3(.16,.09,.08)*edge;
 COLOR=vec4(c,1.);
}
