# Verificação do protótipo B

Base `e7bf697`. Node 24.22.3, Playwright 1.62.1 e Chromium 156 em Linux. A automação usou emulação de toque. Não substitui o iPhone físico.

## Reproduzir

Na raiz do repositório, iniciar `python3 -m http.server 3843 --bind 127.0.0.1`. Em outro terminal, entrar em `aplicativos/Estudio-de-Projetos` e executar com Playwright disponível.

```sh
node testes/dados.mjs
node testes/mobile.cjs
python3 ../../central/icones.py . --verificar
```

A variável CHROME permite trocar o executável do Chromium. O primeiro argumento de mobile.cjs aceita uma URL da pasta servida com barra final. Defina CAPTURAS para guardar as imagens de conferência em uma pasta existente.

## Resultados

| Critério | Evidência observada |
| --- | --- |
| Acesso independente | Passou. 11 salas abertas em cada um dos três projetos, sem desbloqueio. Setas e deslizes com 30, 60 e 120 amostras do gesto chegaram à mesma vizinha. |
| Material correto | Passou nos três casos. As 33 combinações abriram conteúdo e recursos. Nenhuma caiu no aviso de falta de material ou exibiu o nome dos outros dois. O teste também conferiu a vitrine de materiais das 28 fichas e seus arquivos locais. |
| Revisão mesmo com pedido fechado | Passou. #99 exibe #125 e a publicação. Alternar entre ambos conserva o acesso à revisão. Uma resposta simulada da API também preservou o vínculo do PR com o pedido fechado. |
| Troca de informações | Passou na simulação. Aumentar o impulso gerou um pedido em Cenários. A resposta ficou no histórico da versão e o PR permaneceu independente. |
| Consequência verificável | Passou. A 100%, o ensaio inicial cai antes da borda. Com novo impulso, pousa com 15 cm de margem. Com a plataforma mais perto, pousa com 22 cm. Reduzir a velocidade para 82% muda o resultado. Na interface, o botão cresce de 24 para 52 px ou a linha passa a aceitar gesto lateral. O alvo inicial pequeno é intencional na simulação. |
| Retorno e rede | Passou localmente. A planta voltou após recarregar sem rede. Rascunhos ficaram separados, o caderno pôde ser consultado em outro projeto e o ensaio reapareceu no projeto de origem. Só foram observados GET. Erro 403 simulado manteve a base intacta. |
| Larguras | Passou a conferência de largura da planta e das placas em 320, 375, 390, 430, 768, 1280 e 1480 px. A 390 px, visita às salas, busca, material, simulação e respostas. |
| Ícone | Passou no verificador do repositório. Matriz RGB de 1024 e saídas de 512, 192, 180 e 144 px. |

## Pendente no aparelho

Conferir conforto, leitura, fluidez, som, autenticação e instalação via Safari, retomada offline no site hospedado, rede pública e links externos. O ambiente de teste restringiu os destinos GitHub Pages e GitHack. As versões e os arquivos foram conferidos no Git. O pacote .pck da prévia de Metalepsis tem o mesmo objeto Git da revisão #136. A integração da API foi exercitada com respostas de teste. A percepção de diversão e a comparação com a proposta A ficam com o Tales.
