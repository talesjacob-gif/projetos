shader_type canvas_item;
render_mode unshaded;

// O reprodutor WebGL usa a mesma função do Godot.
uniform sampler2D arte : source_color, filter_linear;
uniform int n_olhos;
uniform vec4 olhos[4];
uniform vec4 olhares[4];
uniform int quantidade;
uniform vec4 pivos[24];
uniform vec4 giros[24];
uniform vec4 regioes[24];
uniform vec4 efeitos[24];

vec2 deformar(vec2 ponto) {
    vec2 resultado = ponto;
    for (int i = 0; i < quantidade; i++) {
        vec4 area = regioes[i];
        vec4 giro = giros[i];
        vec4 base = pivos[i];
        vec4 extra = efeitos[i];
        vec2 local = ponto - base.xy;
        vec2 uv = (ponto - area.xy) / max(vec2(1.0), area.zw);
        vec2 mascara = 1.0 - smoothstep(vec2(0.58), vec2(1.0), abs(uv));
        float peso = area.z == 0.0 ? 1.0 : mascara.x * mascara.y;
        vec2 delta = resultado - base.xy;
        float curva = extra.x * pow(min(abs(local.y) / max(area.w, 170.0), 1.0), 2.0);
        delta *= giro.zw;
        delta.x += curva;
        vec2 alvo = vec2(giro.x*delta.x-giro.y*delta.y, giro.y*delta.x+giro.x*delta.y);
        resultado = mix(resultado, base.xy + alvo + base.zw, peso);
    }
    return resultado;
}

void vertex() {
    VERTEX = deformar(VERTEX);
}

// A pálpebra percorre a abertura, sem achatar a malha ao redor do olho.
vec4 pintar(vec2 uv) {
    vec2 tamanho = vec2(750.,800.);
    for (int i = 0; i < n_olhos; i++) {
        vec4 o = olhos[i];
        vec4 g = olhares[i];
        vec2 q = (uv*tamanho-o.xy) / o.zw;
        q.y += q.x*g.w;
        if (dot(q,q) < 1.) {
            float peso = 1.-smoothstep(.25,1.,length(q));
            vec4 cor = texture(arte,uv-g.xy*peso/tamanho);
            float h = sqrt(1.-q.x*q.x);
            float vinco = .13*h;
            float d = q.y-vinco;
            float borda = (sign(d)*h-vinco);
            float tampa = abs(d)-abs(borda)*(1.-g.z);
            vec2 pele = vec2(q.x*.23, -1.22 - .065*q.y - q.x*g.w*.35);
            vec4 tom = texture(arte,(o.xy+pele*o.zw)/tamanho);
            tom.rgb *= .96-.18*dot(q,q)-.48*exp(-abs(tampa)*24.);
            return mix(cor,tom,smoothstep(-.02,.02,tampa)*smoothstep(0.,.09,g.z));
        }
    }
    return texture(arte,uv);
}

void fragment() {
    COLOR = pintar(UV);
}
