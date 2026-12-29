"""Gera a arte de um jogo e guarda a imagem que o Tales escolhe, sem chamar ninguém. Ver .github/workflows/arte.yml."""
import base64
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid

MODELO = "gpt-image-2.6-sunburst"
QUALIDADE = "high"
DEITADO, EM_PE = "1536x864", "864x1536"
# Dólares por milhão de tokens, conferidos em 24/12/2026. Servem só para a estimativa do comentário.
PRECO_TEXTO, PRECO_IMAGEM_ENTRADA, PRECO_IMAGEM_SAIDA = 5.0, 8.0, 30.0
PROPOSTAS = [
    "Proposta fiel: siga o pedido ao pé da letra.",
    "Proposta com clima: luz, cor e atmosfera mais fortes.",
    "Proposta limpa: poucas formas, silhuetas claras e leitura fácil na tela pequena.",
]
CATEGORIAS = {
    "Ação": "Acao", "Quebra-cabeça": "Quebra-cabeca", "Aventura e RPG": "Aventura-e-RPG",
    "Estratégia e Tabuleiro": "Estrategia-e-Tabuleiro", "Esporte e Corrida": "Esporte-e-Corrida",
    "Casual e Simulação": "Casual-e-Simulacao", "Testes": "Testes",
}
# Marca do aviso de protótipo, escrita pelo gerar-jogo-godot.yml.
PROTOTIPO = "<!-- prototipo -->"
GITHUB = os.environ.get("GITHUB_API_URL", "https://api.github.com")
OPENAI = os.environ.get("OPENAI_API_URL", "https://api.openai.com/v1")
REPO = os.environ.get("GITHUB_REPOSITORY", "")


class Aviso(Exception):
    """Problema explicado em português para o Tales."""


def pedir(metodo, url, corpo=None, cabecalhos=None, prazo=60):
    dados = corpo if isinstance(corpo, bytes) or corpo is None else json.dumps(corpo).encode()
    pedido = urllib.request.Request(url, dados, {"Content-Type": "application/json", **(cabecalhos or {})}, method=metodo)
    with urllib.request.urlopen(pedido, timeout=prazo) as resposta:
        texto = resposta.read()
    return json.loads(texto) if texto else None


def gh(metodo, caminho, corpo=None, falta_ok=False):
    cab = {"Authorization": "Bearer " + os.environ["GH_TOKEN"], "Accept": "application/vnd.github+json"}
    try:
        return pedir(metodo, f"{GITHUB}/repos/{REPO}/{caminho}", corpo, cab)
    except urllib.error.HTTPError as erro:
        if erro.code == 404 and falta_ok:
            return None
        raise


def comentar(issue, texto):
    gh("POST", f"issues/{issue}/comments", {"body": texto})


# ---------- Pedido ----------

def ler_comando(comentario):
    """Devolve (número da imagem ou None, texto). Só vale o que vem antes de uma linha '---'."""
    texto = re.split(r"\n\s*---", comentario.replace("\r", ""))[0].strip()
    achado = re.fullmatch(r"/arte(?:\s+([1-3])(?=\s|$))?(.*)", texto, re.S)
    if not achado:
        raise Aviso("Não entendi o comando. Use `/arte`, `/arte` com o que você quer ver, ou `/arte 2` para escolher.")
    if achado[2] and not achado[2][0].isspace():
        raise Aviso("Deixe um espaço depois de `/arte`. As imagens vão de 1 a 3.")
    resto = achado[2].strip()
    if achado[1] is None and re.fullmatch(r"\d+", resto):
        raise Aviso("As imagens vão de 1 a 3.")
    return (int(achado[1]) if achado[1] else None), resto[:2000]


def pasta_do_jogo(issue):
    nome = issue["title"].strip()
    if not re.fullmatch(r"[\w][\w .-]*", nome) or ".." in nome:
        raise Aviso("O título da issue vira o nome da pasta. Use só letras, números, espaço, ponto e hífen.")
    for categoria in CATEGORIAS.values():
        if gh("GET", "contents/" + urllib.parse.quote(f"jogos/{categoria}/{nome}"), falta_ok=True):
            return f"jogos/{categoria}/{nome}"
    achado = re.search(r"^#+\s*Categoria\s*\n+\s*(.+?)\s*$", (issue["body"] or "").replace("\r", ""), re.M)
    return f"jogos/{CATEGORIAS.get(achado[1] if achado else '', 'Testes')}/{nome}"


def ler_caixinhas(texto):
    """Devolve (commit das imagens, números marcados), ou (None, []) se a escolha já foi feita."""
    marca = re.search(r"<!-- arte commit=(\w+) -->", texto)
    if not marca:
        return None, []
    return marca[1], [int(n) for n in re.findall(r"^- \[[xX]\] \*\*Quero a imagem ([1-3])\*\*", texto, re.M)]


def tamanho(issue, pedido, guia=""):
    """O comentário vale mais que a ficha. Quem não diz a posição do celular recebe imagem deitada."""
    for texto in (pedido, guia, issue["body"] or ""):
        achado = re.search(r"\b(?:celular|tela|imagem)\s+(?:(em pé|na vertical|vertical)|deitad[oa]|(?:na )?horizontal)\b", texto, re.I)
        if achado:
            return EM_PE if achado[1] else DEITADO
    return DEITADO


def montar_texto(issue, pedido, proposta, guia=""):
    posicao = "na vertical, com o celular em pé" if tamanho(issue, pedido, guia) == EM_PE else "na horizontal"
    partes = [
        f"Crie uma captura de tela de como este jogo de celular pode parecer durante a partida, {posicao}.",
        "Deve parecer um jogo pronto e bem acabado, feito por artistas, com um estilo visual único e coerente.",
        "Mostre só a tela do jogo: sem moldura de celular, sem mãos e sem marca d'água. Evite textos na imagem.",
        "Personagens, cenários e símbolos originais, sem copiar obras ou marcas existentes.",
        proposta,
    ]
    if pedido:
        partes.append(f"Direção de arte pedida, que vale mais que o resto: {pedido}")
    if guia:
        partes.append(f"Guia de arte deste jogo:\n{guia[:4000]}")
    corpo = re.split(r"\n\s*---", (issue["body"] or "").replace("\r", ""))[0]
    partes.append(f"Nome do jogo, só para contexto: {issue['title']}.\nPedido do jogo:\n{corpo[:6000]}")
    return "\n\n".join(partes)


# ---------- OpenAI ----------

def explicar_erro(erro):
    try:
        detalhe = json.loads(erro.read()).get("error") or {}
    except Exception:
        detalhe = {}
    mensagem, codigo = str(detalhe.get("message") or ""), str(detalhe.get("code") or "")
    if erro.code == 401:
        return "A OpenAI não aceitou a chave. Confira o segredo `OPENAI_API_KEY`."
    if "verif" in mensagem.lower():
        return ("A OpenAI pede para verificar a sua conta antes de gerar imagens. "
                "Faça isso em https://platform.openai.com/settings/organization/general, em **Verify Organization**.")
    if "quota" in codigo or "billing" in codigo or "billing" in mensagem.lower():
        return "O crédito da OpenAI acabou ou chegou no limite mensal da chave."
    if "moderation" in codigo or "safety" in mensagem.lower():
        return "A OpenAI recusou o pedido pelas regras de conteúdo dela. Descreva a cena de outro jeito."
    if erro.code == 429:
        return "A OpenAI está limitando os pedidos agora. Tente de novo em alguns minutos."
    return f"A OpenAI respondeu com erro {erro.code}" + (f" ({codigo})" if codigo else "") + "."


def openai(caminho, corpo, tipo="application/json"):
    cab = {"Authorization": "Bearer " + os.environ["OPENAI_API_KEY"], "Content-Type": tipo}
    try:
        resposta = pedir("POST", f"{OPENAI}/{caminho}", corpo, cab, prazo=300)
    except urllib.error.HTTPError as erro:
        raise Aviso(explicar_erro(erro)) from None
    except (urllib.error.URLError, TimeoutError):
        raise Aviso("A OpenAI não respondeu a tempo. Tente de novo.") from None
    return base64.b64decode(resposta["data"][0]["b64_json"]), custo(resposta.get("usage") or {})


def custo(uso):
    entrada = uso.get("input_tokens_details") or {}
    return (entrada.get("text_tokens", 0) * PRECO_TEXTO + entrada.get("image_tokens", 0) * PRECO_IMAGEM_ENTRADA
            + uso.get("output_tokens", 0) * PRECO_IMAGEM_SAIDA) / 1e6


def opcoes(texto, medida):
    return {"model": MODELO, "prompt": texto, "size": medida, "quality": QUALIDADE,
            "output_format": "jpeg", "output_compression": 88, "n": 1}


def gerar(texto, medida):
    return openai("images/generations", opcoes(texto, medida))


def refazer(imagem, texto, medida):
    limite = uuid.uuid4().hex
    partes = [f'--{limite}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in opcoes(texto, medida).items()]
    partes.append(f'--{limite}\r\nContent-Disposition: form-data; name="image"; filename="base.jpg"\r\nContent-Type: image/jpeg\r\n\r\n'.encode())
    return openai("images/edits", b"".join(partes) + imagem + f"\r\n--{limite}--\r\n".encode(), f"multipart/form-data; boundary={limite}")


# ---------- Imagens no GitHub ----------

def guardar_propostas(numero, imagens):
    """As propostas ficam num ramo só de imagens, fora da versão principal. Devolve o commit."""
    arvore = [{"path": f"{i}.jpg", "mode": "100644", "type": "blob",
               "sha": gh("POST", "git/blobs", {"content": base64.b64encode(img).decode(), "encoding": "base64"})["sha"]}
              for i, img in enumerate(imagens, 1)]
    ramo = f"heads/arte/issue-{numero}"
    antes = gh("GET", f"git/ref/{ramo}", falta_ok=True)
    commit = gh("POST", "git/commits", {
        "message": f"Propostas de arte da issue {numero} [skip ci]", "tree": gh("POST", "git/trees", {"tree": arvore})["sha"],
        "parents": [antes["object"]["sha"]] if antes else []})["sha"]
    if antes:
        gh("PATCH", f"git/refs/{ramo}", {"sha": commit})
    else:
        gh("POST", "git/refs", {"ref": f"refs/{ramo}", "sha": commit})
    return commit


def buscar_proposta(numero, qual, commit=None):
    achado = gh("GET", f"contents/{qual}.jpg?ref={commit or f'arte/issue-{numero}'}", falta_ok=True)
    if not achado:
        raise Aviso(f"Não achei a imagem {qual} na última rodada. Peça novas com `/arte`.")
    return base64.b64decode(gh("GET", f"git/blobs/{achado['sha']}")["content"])


def ramo_do_jogo(numero, principal, criar=True):
    """O mesmo ponto de partida que o claude.yml usa: o pull request aberto ou a última cópia salva."""
    abertos = gh("GET", "pulls?state=open&per_page=100")
    for pr in abertos:
        if ((pr["head"].get("repo") or {}).get("full_name") == REPO
                and re.search(rf"\bcloses #{numero}\b", pr["body"] or "", re.I)):
            return pr["head"]["ref"]
    ramos = sorted(r["ref"].removeprefix("refs/heads/") for r in gh("GET", f"git/matching-refs/heads/claude/issue-{numero}-"))
    if ramos:
        ultimo = ramos[-1]
        dono = REPO.split("/")[0]
        if (not gh("GET", f"pulls?state=all&head={dono}:{ultimo}")
                and gh("GET", f"compare/{principal}...{ultimo}")["ahead_by"] > 0):
            return ultimo
    if not criar:
        return principal
    novo = f"claude/issue-{numero}-" + time.strftime("%Y%m%d-%H%M", time.gmtime())
    gh("POST", "git/refs", {"ref": f"refs/heads/{novo}", "sha": gh("GET", f"git/ref/heads/{principal}")["object"]["sha"]})
    return novo


def guia_de_arte(issue):
    """O arte.md da pasta do jogo, do mesmo ponto de partida da produção. Vazio se ainda não existir."""
    principal = "main"
    ramo = urllib.parse.quote(ramo_do_jogo(issue["number"], principal, criar=False))
    achado = gh("GET", "contents/" + urllib.parse.quote(pasta_do_jogo(issue) + "/arte.md") + f"?ref={ramo}", falta_ok=True)
    if not achado:
        return ""
    return base64.b64decode(achado["content"]).decode("utf-8", "replace")


def claude_trabalhando(issue):
    nomes = (issue["title"], f"Jogo da issue {issue['number']}")
    for estado in ("in_progress", "queued", "pending"):
        for r in gh("GET", f"actions/workflows/claude.yml/runs?status={estado}&per_page=50")["workflow_runs"]:
            if r["display_title"] in nomes:
                return True
    return False


# ---------- Ações ----------

def escolher(issue, principal, qual, commit=None):
    numero = issue["number"]
    if claude_trabalhando(issue):
        raise Aviso("O Claude está trabalhando neste jogo agora. Espere ele terminar e escolha de novo.")
    imagem = buscar_proposta(numero, qual, commit)
    caminho = pasta_do_jogo(issue) + "/arte/referencia.jpg"
    ramo = ramo_do_jogo(numero, principal)
    endereco = "contents/" + urllib.parse.quote(caminho)
    antes = gh("GET", f"{endereco}?ref={urllib.parse.quote(ramo)}", falta_ok=True)
    corpo = {"message": f"Arte escolhida: imagem {qual} [skip ci]", "branch": ramo, "content": base64.b64encode(imagem).decode()}
    if antes:
        corpo["sha"] = antes["sha"]
    gh("PUT", endereco, corpo)
    # Escolher só guarda a imagem. A produção começa quando o Tales mandar.
    return (f"✅ **Imagem {qual} escolhida e guardada.** Nada começou a ser produzido.\n\n"
            "Para iniciar, envie o pedido e a referência à IA que você escolheu para produzir.\n\n"
            f"Para quem for produzir: a imagem está em `{caminho}`, no ramo `{ramo}`.")


def aprovar_prototipo(issue, principal, comentario, texto):
    """O toque em aprovar no aviso do protótipo pede as três imagens. Devolve None quando não há nada a fazer."""
    caixa = r"^- \[[xX]\] (\*\*Aprovar o protótipo.*)$"
    if not re.search(caixa, texto, re.M):
        return None
    # Fecha a caixinha antes de gerar. Se algo falhar, ela volta para tentar de novo.
    fechado = re.sub(caixa, "✅ **Protótipo aprovado.** As três imagens chegam aqui em alguns minutos.", texto, flags=re.M)
    gh("PATCH", f"issues/comments/{comentario}", {"body": fechado.replace(PROTOTIPO + "\n", "")})
    try:
        if claude_trabalhando(issue):
            raise Aviso("O Claude está trabalhando neste jogo agora. Espere ele terminar e aprove de novo.")
        ramo = urllib.parse.quote(ramo_do_jogo(issue["number"], principal))
        if not gh("GET", "contents/" + urllib.parse.quote(pasta_do_jogo(issue) + "/PROTOTIPO.md") + f"?ref={ramo}", falta_ok=True):
            raise Aviso("Este jogo não está mais na fase de protótipo. Para ver imagens novas, comente `/arte`.")
        if not os.environ.get("OPENAI_API_KEY"):
            raise Aviso("Falta guardar a chave da OpenAI nos segredos, com o nome `OPENAI_API_KEY`.")
        return propor(issue, None, "")
    except Exception:
        gh("PATCH", f"issues/comments/{comentario}", {"body": re.sub(caixa, r"- [ ] \1", texto, flags=re.M)})
        raise


def escolher_tocando(evento):
    """Trata o toque na caixinha. Devolve None quando não há nada a fazer."""
    issue, numero = evento["issue"], evento["comment"]["id"]
    quem = gh("GET", f"collaborators/{evento['sender']['login']}/permission")["permission"]
    if quem not in ("admin", "write"):
        return None
    # Lê o comentário como está agora: um toque anterior pode já ter resolvido.
    texto = gh("GET", f"issues/comments/{numero}")["body"].replace("\r", "")
    if PROTOTIPO in texto:
        return aprovar_prototipo(issue, evento["repository"]["default_branch"], numero, texto)
    commit, marcadas = ler_caixinhas(texto)
    if not marcadas:
        return None
    limpo = re.sub(r"^- \[[xX]\] ", "- [ ] ", texto, flags=re.M)
    try:
        if len(marcadas) > 1:
            raise Aviso("Você marcou mais de uma imagem. Desmarquei todas: toque só na que você quer.")
        resposta = escolher(issue, evento["repository"]["default_branch"], marcadas[0], commit)
    except Exception:
        gh("PATCH", f"issues/comments/{numero}", {"body": limpo})
        raise
    fechado = re.sub(r"^- \[ \] \*\*Quero a imagem ([1-3])\*\*$",
                     lambda m: "✅ **Escolhida**" if int(m[1]) == marcadas[0] else "", limpo, flags=re.M)
    fechado = fechado.split("**O que fazer agora**")[0].replace(f"<!-- arte commit={commit} -->\n", "").rstrip()
    gh("PATCH", f"issues/comments/{numero}", {"body": fechado})
    return resposta


def propor(issue, qual, pedido):
    numero, gasto, imagens, falha = issue["number"], 0.0, [], None
    guia = guia_de_arte(issue)
    medida = tamanho(issue, pedido, guia)
    if qual:
        base = buscar_proposta(numero, qual)
        imagem, gasto = refazer(base, "Mantenha o mesmo jogo, o mesmo estilo e a mesma composição. Mude só isto: " + pedido, medida)
        imagens = [imagem]
    else:
        for proposta in PROPOSTAS:
            try:
                imagem, valor = gerar(montar_texto(issue, pedido, proposta, guia), medida)
            except Aviso as erro:
                falha = erro
                break
            imagens.append(imagem)
            gasto += valor
        if not imagens:
            raise falha
    commit = guardar_propostas(numero, imagens)
    linhas = ["🎨 **Como o jogo pode parecer**", "", f"<!-- arte commit={commit} -->", ""]
    for i in range(1, len(imagens) + 1):
        endereco = f"https://github.com/{REPO}/blob/{commit}/{i}.jpg"
        # Imagem em pé vai menor, para caber inteira na tela do celular.
        imagem = f'<img src="{endereco}" width="280" alt="Imagem {i}">' if medida == EM_PE else f"![Imagem {i}]({endereco})"
        linhas += [f"**Imagem {i}**", "", imagem, "",
                   f"- [ ] **Quero a imagem {i}**", ""]
    if falha:
        linhas += [f"⚠️ Parei antes de completar as três. {falha}", ""]
    linhas += ["**O que fazer agora**", "- Gostou de uma? Toque na caixinha dela. A imagem fica guardada, e nada começa até você mandar.",
               "- Quase? Comente o número e o que mudar, como `/arte 1 mais escuro e com chuva`.",
               "- Nenhuma? Comente `/arte` e descreva o que quer ver.", "",
               f"Gasto estimado: US$ {gasto:.2f}." if gasto else "A OpenAI não informou o gasto desta vez."]
    return "\n".join(linhas)


def main():
    with open(os.environ["GITHUB_EVENT_PATH"], encoding="utf-8") as arquivo:
        evento = json.load(arquivo)
    issue, dono = evento["issue"], evento["repository"]["owner"]["login"]
    try:
        if evento.get("action") == "edited":
            texto = escolher_tocando(evento)
            if texto:
                comentar(issue["number"], f"@{dono} {texto}")
            return
        if "comment" in evento:
            qual, pedido = ler_comando(evento["comment"]["body"])
        else:
            return
        if qual and not pedido:
            texto = escolher(issue, evento["repository"]["default_branch"], qual)
        else:
            if not os.environ.get("OPENAI_API_KEY"):
                raise Aviso("Falta guardar a chave da OpenAI nos segredos, com o nome `OPENAI_API_KEY`.")
            pasta_do_jogo(issue)
            texto = propor(issue, qual, pedido)
        comentar(issue["number"], f"@{dono} {texto}")
    except Aviso as aviso:
        comentar(issue["number"], f"@{dono} ❌ {aviso}")
        sys.exit(1)
    except Exception:
        comentar(issue["number"], f"@{dono} ❌ **A arte parou com erro.** Detalhes: {os.environ.get('REGISTRO', '')}")
        raise


if __name__ == "__main__":
    main()
