shader_type spatial;
render_mode cull_disabled, ambient_light_disabled, specular_disabled;

// Mesmas unidades locais e frequências de escamas.js, versão V9.1.
uniform float densidade = 0.0;
uniform float relevo = 0.0;
uniform bool rosto = false;
uniform bool olho = false;
uniform float rugosidade = 0.495;
uniform float reflexo = 0.34;
uniform vec3 pigmento = vec3(1.0);
uniform vec3 brilho = vec3(0.0);
varying vec3 local;
varying vec3 principal;

void vertex() {
    local = VERTEX;
}

vec3 ponto_celula(vec3 a) {
    vec3 p = fract(a * vec3(0.1031,0.1030,0.0973));
    p += dot(p,p.yzx+33.33);
    return fract((p.xxy+p.yxx)*p.zyx);
}

float altura_pele(vec3 p) {
    p += 0.23*sin(1.4*p.yzx+0.7*sin(p.zxy));
    vec3 base = floor(p), f = fract(p)-0.5;
    float d = 5.0, e = 5.0;
    for (int i=-1; i<=1; i++) {
        for (int j=-1; j<=1; j++) {
            for (int k=-1; k<=1; k++) {
                vec3 a = vec3(float(i),float(j),float(k));
                vec3 b = a-f+0.76*(ponto_celula(a+base)-0.5);
                float r = dot(b,b);
                e = min(e,max(r,d));
                d = min(d,r);
            }
        }
    }
    float vizinha = max(0.26-(sqrt(e)-sqrt(d)),0.0);
    return 1.0-smoothstep(0.22,0.67,sqrt(d)-vizinha*vizinha/1.04);
}

// O desvio acompanha a ponte nasal. Suavizar o relevo nos lábios e nos arcos.
float orientar(vec3 p, inout vec3 grade, inout float aspereza) {
    vec2 q = (p.xy-vec2(12.0,98.0))/vec2(81.0,106.0);
    float faixa = exp(-dot(q,q))*smoothstep(140.0,191.0,p.z)*smoothstep(-12.0,34.0,p.y);
    vec2 fluxo = vec2(0.39*(p.y-96.0)-0.14*p.x,0.18*(p.x-5.0)+0.08*(p.y-85.0));
    grade.xy += fluxo*(densidade/250.0)*faixa;
    vec2 encosta = vec2((p.x-14.0-0.29*p.y)/26.0,(p.y-62.0)/94.0);
    aspereza += 0.19*exp(-dot(encosta,encosta))*smoothstep(155.0,227.0,p.z);
    float raio = length(vec2(abs(p.x)-124.0,(p.y-80.0)*0.89));
    float d = (raio-93.0)/39.0;
    float arco = exp(-d*d)*smoothstep(25.0,102.0,p.y)*smoothstep(73.0,145.0,p.z);
    float eixo = (p.x+20.0-p.z*0.17)/75.0;
    float topo = smoothstep(164.0,254.0,p.y)*exp(-eixo*eixo);
    float linha = (p.y+19.0)/23.0;
    float labios = exp(-linha*linha)*smoothstep(125.0,196.0,p.z);
    float queixo = 1.0-smoothstep(-78.0,-29.0,p.y);
    return 1.0-0.71*max(max(0.88*arco,0.19*topo),max(labios,0.72*queixo));
}

vec3 srgb(vec3 c) {
    return mix(12.92*c,1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055,step(vec3(0.0031308),c));
}

// Difusão lambertiana e reflexão GGX em luz linear, inclusive na Web (GLES 3).
float especular(float nv, float nl, float nh, float vh, float r, float intensidade) {
    float a2 = r*r*r*r;
    float d = nh*nh*(a2-1.0)+1.0;
    float v = nl*sqrt(nv*nv*(1.0-a2)+a2)+nv*sqrt(nl*nl*(1.0-a2)+a2);
    float f = mix(0.04,1.0,exp2((-5.55473*vh-6.98316)*vh))*intensidade;
    return f*0.5*a2/(PI*d*d*max(v,0.00001));
}

vec3 iluminar(vec3 n, vec3 v, vec3 l, vec3 luz, vec3 cor, float r) {
    vec3 h = normalize(l+v);
    float nl = max(dot(n,l),0.0);
    float nv = max(dot(n,v),0.0);
    float nh = max(dot(n,h),0.0);
    float vh = max(dot(v,h),0.0);
    float s = especular(nv,nl,nh,vh,r,reflexo);
    if (olho) {
        s += 0.06*especular(nv,nl,nh,vh,0.36,1.0);
    }
    return luz*nl*(cor/PI+vec3(s));
}

void fragment() {
    // COLOR_0 vem do GLB em 16 bits. O Godot o trunca para 8 bits.
    // Usar o centro do intervalo evita perder o tom no fundo das pupilas.
    vec3 cor = min(vec3(1.0), COLOR.rgb + vec3(0.5/255.0))*pigmento;
    float r = rugosidade;
    vec3 n = FRONT_FACING ? NORMAL : -NORMAL;
    if (densidade>0.0) {
        vec3 grade = local*densidade;
        float peso = rosto ? orientar(local*250.0,grade,r) : 1.0;
        float pele = altura_pele(grade);
        vec3 dx = dFdx(VERTEX), dy = dFdy(VERTEX);
        vec3 a = cross(dy,n), b = cross(n,dx);
        float det = dot(dx,a);
        peso *= 1.0-smoothstep(0.3348,1.08,length(fwidth(grade)));
        vec3 inclinacao = dFdx(pele)*a+dFdy(pele)*b;
        n = normalize(n-peso*relevo/densidade*sign(det)*inclinacao/max(abs(det),1e-10));
        cor *= mix(1.0,0.93+0.12*pele,peso);
    }
    n = normalize(mat3(INV_VIEW_MATRIX)*n);
    vec3 v = INV_VIEW_MATRIX[2].xyz;
    vec3 p = (INV_VIEW_MATRIX*vec4(VERTEX,1.0)).xyz;
    vec3 fundo = cor*vec3(1.0,0.838799,0.491021)*(1.22/PI)+brilho;
    fundo += iluminar(n,v,normalize(vec3(-3.0,1.65,-4.7)),vec3(1.0,0.879622,0.520996)*2.34,cor,r);
    fundo += iluminar(n,v,normalize(vec3(-3.0,1.0,3.0)),vec3(1.0,0.921582,0.775822)*0.84,cor,r);
    // O GLB do jogo fica 1,38 unidade acima do pivô do visor.
    vec3 foco = vec3(0.45,1.89,2.79)-p;
    float d2 = dot(foco,foco);
    if (d2<1.42*1.42) {
        float q = d2/(1.42*1.42);
        float energia = 0.64*(1.0-q*q)*(1.0-q*q)/max(d2,0.01);
        fundo += iluminar(n,v,normalize(foco),vec3(1.0,0.846873,0.177888)*energia,cor,r);
    }
    vec3 chave = iluminar(n,v,normalize(vec3(4.0,3.65,1.8)),vec3(1.0,0.838799,0.278894)*3.84,cor,r);
    ALBEDO = vec3(1.0);
    EMISSION = srgb(fundo);
    principal = srgb(fundo+chave)-srgb(fundo);
}

void light() {
    // Um único mapa de sombra do Godot. Só a luz principal sofre oclusão.
    // O passe aditivo do renderizador de compatibilidade converte para sRGB.
    // Enviar apenas a contribuição incremental da chave em espaço linear.
    vec3 linear = mix(principal/12.92,pow((principal+0.055)/1.055,vec3(2.4)),step(vec3(0.04045),principal));
    DIFFUSE_LIGHT += linear*ATTENUATION;
}
