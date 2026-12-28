shader_type canvas_item;
render_mode unshaded;
float brilho(vec2 p, vec2 centro, vec2 raio) {
    vec2 d=(p-centro)/raio;
    return exp(-dot(d,d));
}
void fragment() {
    vec2 p=UV;
    vec3 c=mix(vec3(.048,.24,.205),vec3(.54,.73,.39),smoothstep(-.03,.48,p.y));
    c+=vec3(.55,.41,.35)*brilho(p,vec2(.63,.35),vec2(.48,.34));
    float eixo=p.x+p.y*.58;
    c+=.06*cos(21.*eixo)+.026*cos(44.*eixo);
    for(int i=1;i<=25;i++) {
        float n=float(i)*74.23;
        vec2 d=(p-vec2(fract(sin(n)*14.),fract(sin(n*6.1)*35.)*.72))*vec2(1.,2.);
        c+=vec3(.12,.105,.062)*(1.-smoothstep(.02,.11+.052*cos(n),length(d)));
    }
    c=mix(c,vec3(.16,.36,.18),.67*smoothstep(.51,.86,p.y));
    float sol=brilho(p,vec2(.42,.836),vec2(.63,.077));
    c=mix(c,vec3(.89,.89,.49),sol);
    c=mix(c,vec3(.06,.22,.16),smoothstep(.87,1.01,p.y));
    c*=1.-.43*brilho(p,vec2(.48,.836),vec2(.32,.018))-.15*brilho(p,vec2(.49,.836),vec2(.37,.041));
    COLOR=vec4(c,1.);
}
