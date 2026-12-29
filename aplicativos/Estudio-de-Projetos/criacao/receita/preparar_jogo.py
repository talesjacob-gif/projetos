"""Gera jogo/jogo.pck: a Caça à Mosquinha do pull request 151 com as regras abertas para as salas.
python3 preparar_jogo.py PASTA_DO_JOGO SAIDA_TEMPORARIA [GODOT]
A pasta do jogo só é lida. Sem ajustes, o jogo se comporta como o original."""
import shutil, subprocess, sys
from pathlib import Path
origem, saida = Path(sys.argv[1]) / 'godot', Path(sys.argv[2]).resolve()
godot = sys.argv[3] if len(sys.argv) > 3 else 'godot'
if saida.exists(): sys.exit(f'{saida} já existe. Escolha uma pasta nova.')
shutil.copytree(origem, saida)

def trocar(arquivo, trocas):
    f = saida / arquivo; t = f.read_text()
    for de, para in trocas:
        assert t.count(de) == 1, (arquivo, t.count(de), de)
        t = t.replace(de, para)
    f.write_text(t)

trocar('jogo.gd', [
    ('const META := 5\nconst DURACAO := 30.0\nconst ALCANCE := 36.0\n', 'var META := 5\nvar DURACAO := 30.0\nvar ALCANCE := 36.0\n'),
    ('func _ready() -> void:\n', '''const TOM := {
    "tarde": [Color(1.0, 0.8, 0.62), Color(1.0, 0.88, 0.74)],
    "noite": [Color(0.42, 0.55, 0.72), Color(0.55, 0.66, 0.85)],
}
var ajustes := {}

# Valores escolhidos nas salas do Estúdio. Sem eles, vale o jogo como está.
func ajustar() -> void:
    var lido := ""
    if OS.has_feature("web"):
        lido = str(JavaScriptBridge.eval("JSON.stringify(window.AJUSTES || {})"))
    else:
        lido = OS.get_environment("AJUSTES")
    var dados: Variant = JSON.parse_string(lido) if lido != "" else null
    if dados is Dictionary:
        ajustes = dados
    META = int(ajustes.get("meta", META))
    DURACAO = float(ajustes.get("tempo", DURACAO))
    ALCANCE = float(ajustes.get("mira", ALCANCE))
    restante = DURACAO
    mosca.ritmo = float(ajustes.get("velocidade", 100)) / 100.0
    mosca.acelera = bool(ajustes.get("acelera", true))
    mosca.scale = Vector2.ONE * float(ajustes.get("tamanho", 100)) / 100.0
    mosca.pintar(str(ajustes.get("cor", "dourada")))
    avatar.caras = [str(ajustes.get("cara_caca", "desconfiado")), str(ajustes.get("cara_acerto", "sorriso")), str(ajustes.get("cara_erro", "desconfiado"))]
    var hora := str(ajustes.get("hora", "manha"))
    var luz: ShaderMaterial = $Fundo/Luz.material
    luz.set_shader_parameter("hora", ["manha", "tarde", "noite"].find(hora))
    luz.set_shader_parameter("raios", 1.0 if bool(ajustes.get("raios", true)) else 0.0)
    if TOM.has(hora):
        fundo.modulate = TOM[hora][0]
        $Palco.modulate = TOM[hora][1]

func _ready() -> void:
'''),
    ('    fundo.draw.connect(folhagem)\n', '    ajustar()\n    fundo.draw.connect(folhagem)\n'),
    ('avatar.reagir(alvo if lance > 0 else mosca.position, tempo, festa > 0.0 or estado == Estado.VITORIA, delta, mirando)',
     'var momento := 1 if festa > 0.0 or estado == Estado.VITORIA else (2 if lance > 0.0 and not acerto else 0)\n    avatar.reagir(alvo if lance > 0 else mosca.position, tempo, momento, delta, mirando)'),
    ('texto("Pegue 5 em 30 segundos", 741, 14, OURO)', 'texto("Pegue %d em %d segundos" % [META, int(DURACAO)], 741, 14, OURO)'),
    ('texto("%d / 5     ·     %02d s" % [pontos, ceili(restante)], 71, 21)', 'texto("%d / %d     ·     %02d s" % [pontos, META, ceili(restante)], 71, 21)'),
    ('    for lado in [0, 1]:\n        for i in 9:\n', '    for lado in [0, 1]:\n        for i in (9 if bool(ajustes.get("folhas_tras", true)) else 0):\n'),
    ('        for i in 6:\n', '        for i in (6 if bool(ajustes.get("folhas_chao", true)) else 0):\n'),
])
trocar('mosca.gd', [
    ('var voo := 0.0\n', '''const CORES := {
    "dourada": ["ed8a38", "ffd758"],
    "azul": ["3566ad", "86c9ff"],
    "vermelha": ["a82f2c", "ff8573"],
    "branca": ["b9b4a8", "fffaf0"],
}
var ritmo := 1.0
var acelera := true
var corpo := [Color("ed8a38"), Color("ffd758")]
var voo := 0.0
'''),
    ('func voar(', 'func pintar(nome: String) -> void:\n    var par: Array = CORES.get(nome, CORES["dourada"])\n    corpo = [Color(par[0]), Color(par[1])]\n\nfunc voar('),
    ('voo += delta * RITMOS[mini(pontos, RITMOS.size() - 1)]', 'voo += delta * ritmo * RITMOS[mini(pontos, RITMOS.size() - 1) if acelera else 0]'),
    ('draw_circle(Vector2(0, 2), 14, Color("ed8a38"))', 'draw_circle(Vector2(0, 2), 14, corpo[0])'),
    ('draw_circle(Vector2.ZERO, 13, Color("ffd758"))', 'draw_circle(Vector2.ZERO, 13, corpo[1])'),
])
trocar('pasqualin.gd', [
    ('var sorriso := 0.0\n', 'var sorriso := 0.0\nvar curioso := 0.0\n# Cara enquanto caça, quando pega e quando erra.\nvar caras := ["desconfiado", "sorriso", "desconfiado"]\n'),
    ('t: float, feliz: bool, delta', 't: float, momento: int, delta'),
    ('    sorriso = lerpf(sorriso, float(feliz), k)\n', '    sorriso = lerpf(sorriso, float(caras[momento] == "sorriso"), k)\n    curioso = lerpf(curioso, float(caras[momento] == "curioso"), k)\n'),
    ('expressao(sorriso, 0.0, fecho)', 'expressao(sorriso, curioso, fecho)'),
])
trocar('clareira.gdshader', [
    ('render_mode unshaded;\n', 'render_mode unshaded;\nuniform int hora = 0;\nuniform float raios = 1.0;\n'),
    ('c+=.06*cos(21.*eixo)+.026*cos(44.*eixo);', 'c+=raios*(.06*cos(21.*eixo)+.026*cos(44.*eixo));'),
    ('    COLOR=vec4(c,1.);', '    if(hora==1) c=c*vec3(1.12,.82,.55)+vec3(.09,.03,.02);\n    if(hora==2) c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.4)*vec3(.30,.45,.62);\n    COLOR=vec4(c,1.);'),
])
pck = Path(__file__).resolve().parents[1] / 'jogo/jogo.pck'
for passo in (['--import'], ['--export-pack', 'Web', str(pck)]):
    r = subprocess.run([godot, '--headless', '--path', str(saida), *passo], capture_output=True, text=True)
    fala = r.stdout + r.stderr
    if 'SCRIPT ERROR' in fala or 'Parse Error' in fala or r.returncode: sys.exit(fala[-3000:])
print(pck, pck.stat().st_size // 1024, 'KB')
