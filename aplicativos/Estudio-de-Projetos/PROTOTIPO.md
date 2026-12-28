# Estúdio de Projetos · Protótipo B

[Experimentar na conta do Tales](https://estudio-tales-prototipo-b-152.butterybramble8.chatgpt.site) · [Pedido #152](https://github.com/talesjacob-gif/projetos/issues/152)

Aplicativo web independente, para comparar com a proposta A. O protótipo termina aqui para avaliação. Nenhuma versão de projeto é publicada pelo aplicativo.

## Experimente em três minutos

1. Toque na mesa ou no nome do projeto. Em Molho de Chaves, abra a revisão #125 e a versão publicada. Na sala de Interface, confira o gesto e o que o PR alterou. Na aba Pedidos, marque sua leitura local.
2. Na planta, toque em Testar e depois em Saltar a 100%. Mude o impulso, salte e acompanhe a troca com Cenários. Responda pelo setor e experimente aproximar a plataforma. Compare os resultados. É um ensaio independente do jogo selecionado.
3. Escolha Metalepsis. Visite Áudio, toque no efeito da impressora e compare com o encaixe. A ficha distingue o código do PR #136 da exportação jogável. A imagem do percurso contém respostas.
4. Selecione o Atlas de Reprodução Humana 3D. Confira uma ficha em Narrativa, ouça os propulsores em Áudio e teste o botão ampliado ou o gesto de deslizar na simulação de interface.
5. Em Personagens, compare o Pasqualin da ficha #86 e o modelo 3D da #150. O monitor do primeiro abre o editor original. O segundo dá acesso à versão 9.1 do Laboratório. A aba Biblioteca guarda um aprendizado do setor para qualquer projeto.

No iPhone, abra o link pelo Safari com a conta proprietária. Para instalar, use Compartilhar e Adicionar à Tela de Início. Aguarde a primeira carga com internet. No computador, use Tab, Enter, Esc e as setas laterais. No celular, deslize sobre a ilustração para trocar de sala.

## Limites e dados

- Base local de 28 fichas de projetos, ferramentas e pedidos do repositório público, em `e7bf697`, incluindo a integração do Laboratório #144. As cinco revisões abertas consultadas foram #125, #134, #136, #137 e #151. #137 também referencia a ferramenta #109. A lista distingue pedidos, arquivo, aplicativos, trabalhos integrados, jogos e versões de teste.
- Ao abrir com rede ou usar Ajustes, o aplicativo tenta consultar issues, PRs, commit principal, catálogos e prévias por GET público. Consulta até 100 itens recentes por lista, sem token. As mudanças ficam pendentes até confirmação. Limite da API, bloqueio de rede ou falha preservam a cópia local. A versão de trabalho é identificada pelo commit. Se não houver pacote dela, abra a revisão. Uma exportação anterior permanece identificada pelo seu próprio código.
- A sala combina resumos das fichas, referências do projeto e dados da revisão. Os três projetos de conferência têm conteúdo editorial por setor. O restante usa as informações disponíveis, aponta lacunas e pode exigir conferência manual. A identificação de setores em novas revisões é uma estimativa pelo texto do PR. As imagens e os resumos editoriais são referências do recorte entregue, sem regeneração automática.
- O navegador guarda o projeto, versão por projeto, respostas, tentativas, cadernos e rascunhos. O ensaio usa regras e interações locais. Não há agentes trabalhando em segundo plano, envio de issues, edição dos projetos, telemetria, credencial ou integração com a Central. Limpar os dados do site remove o histórico local.
- Ferramentas externas abrem em outra aba e dependem de rede. O editor 2D pode pedir a escolha do exemplo quando houver um rascunho. Não se garante o retorno de uma ferramenta externa ao mesmo ponto em todos os navegadores. Os modelos 3D ficam nas ferramentas de origem. A criação de projetos do zero e produção real pertencem à etapa posterior.

## Estrutura

- `index.html`, `estudio.css` e `app.js` implementam navegação e estado da direção.
- `acervo.json` e `catalogo.js` cuidam da leitura. `salas.js` associa trabalho, fontes e ferramentas a cada setor.
- `ensaio.js` calcula o salto a partir do tempo decorrido e controla o ensaio de interface.
- `sw.js` guarda a estrutura do aplicativo e materiais identificados dentro do seu próprio escopo. Mude a versão do cache ao lançar novos arquivos.
- [Roteiro de testes](testes/README.md) e [origem das artes e do áudio](CREDITOS.md).
