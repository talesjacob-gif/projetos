extends RefCounted
# Textos do jogo. Cada fala é uma lista: ["fala", texto], ["narra", texto],
# ["gesto", nome], ["som", nome] ou ["escolha", [[opção, falas, marca], ...]].

const OBJETOS := {
	"mala": {"nome": "Mala de couro", "texto": "Trancada. Etiqueta: \"Não reclamada\". Pesa como uma mudança."},
	"peixe": {"nome": "Peixe de vidro", "texto": "Dentro dele, uma bolha de ar que nunca sobe. Pesa quase nada. Pesa como uma ideia."},
	"frasco": {"nome": "Frasco com rolha", "texto": "Terra escura, ainda úmida. Uma casca de laranja enrolada por cima. Quando você abre, o balcão cheira a quintal depois da chuva."},
	"globo": {"nome": "Globo antigo", "texto": "Os países têm nomes que você não conhece. Alguém marcou um X no meio do oceano, a lápis."},
	"gaiola": {"nome": "Gaiola com lua", "texto": "Uma lua pequena dorme no poleiro. A portinhola está presa com arame. Ninguém quis soltar."},
	"esfera": {"nome": "Esfera de anéis", "texto": "Dizem que gira sozinha quando ninguém olha. Você olha. Ela não gira. Empate."},
	"livros": {"nome": "Livros sem título", "texto": "Todos começam no capítulo dois. O primeiro alguém levou."},
	"xicara": {"nome": "Xícara azul", "texto": "Chá frio. Cheira a chá frio. É exatamente o que parece, o que aqui é raro."},
	"tsuru": {"nome": "Pássaro de papel", "texto": "Dobrado com cuidado demais. Por dentro, nada escrito. Você conferiu duas vezes."},
	"ampulheta": {"nome": "Ampulheta", "texto": "A areia cai para cima. Mede quanto falta para uma coisa que já passou."},
	"guardachuvas": {"nome": "Guarda-chuvas", "texto": "Três. Todos secos. Nenhum foi aberto, nem na chuva em que foram esquecidos."},
	"relogio": {"nome": "Relógio de mesa", "texto": "Parado às 16h10. A lua do mostrador também parou, no meio do caminho."},
	"redoma": {"nome": "Flor na redoma", "texto": "Uma flor acesa por dentro. Não precisa de água. Precisa de alguém olhando."},
	"mascara": {"nome": "Máscara de baile", "texto": "Esconde metade de um rosto. A outra metade, quem perdeu levou."},
	"mapa": {"nome": "Mapa enrolado", "texto": "O mapa de uma casa: cozinha, corredor, sala. No meio da sala, alguém desenhou uma cabana."},
	"pote": {"nome": "Pote de vidro", "texto": "Pontinhos de luz batendo no vidro. Você tenta contar. Dá um número diferente a cada vez."},
	"camera": {"nome": "Câmera", "texto": "Um filme com uma foto só: uma parede amarela de sol. Ninguém na foto."},
	"xale": {"nome": "Xale bordado", "texto": "Estrelas bordadas à mão. Uma delas está fora do lugar. Parece de propósito."},
	"vaso": {"nome": "Vaso de flores", "texto": "Flores de pessegueiro em qualquer mês do ano. Ninguém troca a água. Não precisa."},
	"fosforos": {"nome": "Caixa de fósforos", "texto": "Vazia de fósforos. Por dentro da tampa, a lápis, com letra torta: BRUVO."},
	"chave": {"nome": "Chave pequena", "texto": "Abre alguma coisa pequena. Um diário, talvez. Ou uma caixa de música."},
	"bilhete": {"nome": "Bilhete de trem", "texto": "Só ida. Estação Nove. Sem data. Sem volta."},
	"botao": {"nome": "Botão de casaco", "texto": "Preto, quatro furos. Alguém está com frio por causa dele."},
}

const GAVETA := ["fosforos", "chave", "bilhete", "botao"]

const COISAS := {
	"luminaria": ["A luminária treme de vez em quando. Ninguém nunca veio consertar.", "Ninguém nunca veio, na verdade. Só quem perdeu alguma coisa."],
	"trem": ["Um trem parado na plataforma, com as janelas acesas. Você nunca viu um chegar.", "Às vezes você ouve um partir. Chegar, nunca."],
	"vidro": ["Você procura seu reflexo no vidro. Aparece a luminária. Aparecem as prateleiras. Você, não.", "Ainda não.", "O vidro é fosco. Deve ser isso."],
	"caixa": ["Uma caixa sem etiqueta, na prateleira dos não reclamados há mais tempo. A tampa não abre. Ainda não."],
	"sino_ocupado": ["O sino espera."],
	"cracha": ["Seu crachá. \"Balcão Nove — Atendente\". O espaço do nome está em branco. Você nunca tinha reparado.", "Continua em branco.", "Você tenta lembrar quem entregou esse crachá. Não lembra."],
}

const REGISTRO_ANTIGO := [
	"Guarda-chuva vermelho. Plataforma 2. Reclamado.",
	"Uma luva esquerda. Não reclamada.",
	"Um domingo inteiro. Não reclamado.",
	"Mala marrom, pesada. Não reclamada.",
	"Uma caixa sem etiqueta. Não reclamada.",
]

const INTRO := [
	["narra", "Estação Nove. Três e dois da manhã."],
	["narra", "Você cuida do balcão de achados e perdidos. Sozinho, como sempre."],
	["narra", "Ninguém perde nada a esta hora. Mesmo assim, de vez em quando, alguém aparece."],
	["narra", "Toque nas coisas para examinar. Quando quiser atender alguém, toque no sino."],
]

const DEPOIS := [
	[["som", "trem"], ["narra", "Lá fora, um trem parte. Você nunca viu nenhum chegar."]],
	[["narra", "O livro de registros ganhou mais uma linha. A letra é sua. Você acha."]],
	[["som", "trem"], ["narra", "Outro trem parte. Ou o mesmo, de novo."]],
	[],
]

const VISITAS := [
	{
		"tipo": "senhora", "quem": "Senhora", "pedido": "um cheiro", "certo": "frasco", "hora": "3h14",
		"chegada": [
			["som", "passos"], ["gesto", "bater"], ["som", "vidro"],
			["fala", "Boa noite. Ou bom dia. Na minha idade a gente arredonda."],
			["fala", "Eu perdi um cheiro."],
			["narra", "Ela diz isso como quem perdeu um guarda-chuva."],
		],
		"perguntas": [
			{"texto": "Um cheiro de quê?", "pista": "chuva caindo em terra", "falas": [
				["fala", "De chuva. Mas não chuva de cidade, no asfalto."],
				["fala", "Chuva caindo em terra. Terra de quintal."]]},
			{"texto": "Onde a senhora sentiu esse cheiro?", "pista": "casca de laranja", "falas": [
				["fala", "Num quintal. Eu era pequena e estava descascando uma fruta."], ["gesto", "ajeitar"],
				["fala", "Laranja. A fruta, não a cor. As mãos ficavam cheirando o dia inteiro."]]},
			{"texto": "Por que procurar agora?", "pista": "", "falas": [
				["fala", "Porque hoje eu acordei e não lembrava dele."],
				["fala", "E quando a gente esquece um cheiro, ele tem que ir pra algum lugar. Deve vir pra cá."]]},
		],
		"procurar": [["fala", "Eu espero. Esperar é a única coisa que eu faço bem hoje em dia."]],
		"acerto": [
			["narra", "Ela tira a rolha. O balcão inteiro cheira a quintal molhado."],
			["fala", "..."], ["fala", "Isso. É isso."], ["fala", "Obrigada, Bru."],
			["narra", "Bru."], ["narra", "Você não disse seu nome. Você nem tem certeza de que tem um."],
		],
		"erros": {
			"xicara": [["fala", "Chá frio? Não, moço. Eu era pequena demais pra chá."]],
			"redoma": [["fala", "Que bonita. Mas flor não cheira a chuva. Cheira a flor."]],
			"pote": [["fala", "Luzinhas. Bonito. Mas luz não tem cheiro."]],
		},
		"erro": [["fala", "Não é isso, moço."]],
		"erro_fim": [["fala", "Mas eu levo. Pra não voltar de mãos vazias."], ["narra", "Ela leva. Educada demais para devolver."]],
		"nada": [["fala", "Tudo bem, moço. Talvez ele volte sozinho, num dia de chuva."]],
		"saida": [["narra", "Antes de ir, ela inclina a cabeça para a esquerda, como quem escuta alguém chamar."]],
		"registro": "Senhora. Procurava um cheiro.",
	},
	{
		"tipo": "mulher", "quem": "Mulher com pressa", "pedido": "uma tarde de terça-feira", "certo": "relogio", "hora": "3h31",
		"chegada": [
			["som", "passos"], ["gesto", "relogio"],
			["fala", "Oi. Rápido, por favor. Tenho um trem."],
			["narra", "Nenhum trem chega a esta estação. Você não comenta."],
			["fala", "Perdi uma tarde. Uma terça-feira. À tarde, claro."],
		],
		"perguntas": [
			{"texto": "O que tinha nessa tarde?", "pista": "sol na parede", "falas": [
				["fala", "Sol na parede da sala. Aquele amarelo que dura dez minutos e some."]]},
			{"texto": "O que aconteceu nela?", "pista": "um telefone que ela não atendeu", "falas": [
				["gesto", "tamborilar"], ["fala", "O telefone tocou. Eu vi quem era."],
				["fala", "Não atendi. Tinha uma coisa mais importante pra fazer. Não lembro qual."]]},
			{"texto": "A senhora lembra que horas eram?", "pista": "ela ficou olhando as horas", "falas": [
				["fala", "Senhora não, por favor."],
				["fala", "Eu olhei, na hora. Fiquei olhando os ponteiros até o telefone parar."],
				["fala", "Depois disso, nunca mais olhei."]]},
		],
		"procurar": [["fala", "Pode procurar. Eu espero. Mas espero rápido."]],
		"acerto": [
			["narra", "Ela segura o relógio parado com as duas mãos."],
			["fala", "Quatro e dez."],
			["fala", "Era isso. O sol na parede, o telefone tocando, e eu olhando pra isto aqui."],
			["gesto", "parado"], ["fala", "...Obrigada. E desculpa a pressa."],
			["narra", "Pela primeira vez, ela não olha o pulso."],
		],
		"erros": {
			"camera": [["fala", "É a parede. É a luz. Mas não é a tarde."], ["fala", "Uma foto não lembra o que você deixou de fazer."]],
			"ampulheta": [["fala", "Areia caindo pra cima. Não, obrigada. Eu já tenho ansiedade."]],
		},
		"erro": [["fala", "Não é isso."]],
		"erro_fim": [["fala", "Tudo bem. Eu levo assim mesmo."], ["fala", "Já estou acostumada."]],
		"nada": [["fala", "Claro que não achou. Tudo bem. Já estou acostumada."]],
		"saida": [["narra", "Ela sai depressa. No meio do caminho, para e inclina a cabeça para a esquerda. Igual à senhora."]],
		"registro": "Mulher com pressa. Procurava uma tarde de terça.",
	},
	{
		"tipo": "jovem", "quem": "Moça", "pedido": "uma palavra", "certo": "fosforos", "hora": "3h50",
		"chegada": [
			["som", "passos"], ["gesto", "balancar"],
			["fala", "Que foi? Não me olha assim."],
			["narra", "Você está atrás de um vidro fosco. Ela não tem como saber como você olha."],
			["fala", "Tá. Eu perdi uma palavra. E não ri."],
		],
		"perguntas": [
			{"texto": "Que tipo de palavra?", "pista": "curta e inventada", "falas": [
				["fala", "Curta. Inventada. Não tem em dicionário nenhum."]]},
			{"texto": "Quem mais sabia?", "pista": "só duas pessoas sabiam", "falas": [
				["gesto", "olhar_lado"], ["fala", "Duas pessoas. Eu e... mais uma."],
				["fala", "Era isso que fazia ela ser boa."]]},
			{"texto": "Pra que ela servia?", "pista": "abria uma cabana de lençol", "falas": [
				["fala", "Pra entrar na cabana. De lençol, no meio da sala."],
				["fala", "Sem a palavra, ninguém entrava. Era a regra."],
				["fala", "Eu tinha sete anos, tá? Para de me julgar."]]},
		],
		"procurar": [["fala", "Tanto faz. Procura aí."]],
		"acerto": [
			["narra", "Ela abre a caixinha e lê por dentro da tampa. Fica quieta por muito tempo."],
			["fala", "..."], ["fala", "Que palavra ridícula."], ["gesto", "parado"], ["fala", "Obrigada."],
			["narra", "Ela diz baixinho. Como quem pede licença para entrar."],
		],
		"erros": {
			"mapa": [["fala", "Isso é um mapa. Eu pedi uma palavra."], ["fala", "...Peraí. Essa é a nossa sala?"]],
			"chave": [["fala", "Uma chave? Era uma senha, não uma fechadura."]],
			"tsuru": [["fala", "Um passarinho de papel. Fofo. Não."]],
		},
		"erro": [["fala", "Não é isso. Óbvio que não é isso."]],
		"erro_fim": [["fala", "Esquece. Me dá isso aí mesmo."], ["fala", "Eu já tô velha demais pra cabana."]],
		"nada": [["fala", "Sabia. Ninguém acha nada nesse lugar."]],
		"saida": [["narra", "Ela vai embora de braços cruzados. E também inclina a cabeça para a esquerda."]],
		"registro": "Moça brava. Procurava uma palavra.",
	},
	{
		"tipo": "menina", "quem": "Menina", "pedido": "as estrelas que sobraram", "certo": "pote", "hora": "4h07",
		"chegada": [
			["som", "passos"], ["gesto", "pular"],
			["fala", "Oi! Oi. Eu não perdi nada."],
			["fala", "Eu vim devolver."], ["som", "abrir"],
			["narra", "Pela fenda do guichê, ela empurra uma gaiola pequena. A portinha está aberta. Não tem nada dentro."],
			["fala", "Já soltei. Agora é sua."], ["gesto", "parado"],
			["fala", "Ei."], ["fala", "Você ainda conta as estrelas errado de propósito?"],
			["escolha", [
				["Conto. Senão acaba rápido.", [["gesto", "pular"], ["fala", "Eu sabia!"], ["narra", "Ela ri. Do outro lado do vidro, o riso também fica embaçado."]], "estrelas"],
				["Eu nunca contei estrelas.", [["fala", "Contou, sim. Você sempre pulava o sete."], ["fala", "Tudo bem. Você esquece as coisas. Eu também vou esquecer."]], ""],
				["Como você sabe disso?", [["fala", "Ué. Todo mundo sabe."], ["fala", "Você conta: uma, duas, sete, quatro... e fica rindo."]], "estrelas"],
			]],
			["fala", "Me empresta as estrelas que sobraram? Pra eu levar pra casa."],
		],
		"perguntas": [
			{"texto": "Onde ficam essas estrelas?", "pista": "ficam num vidro", "falas": [
				["fala", "Num vidro, bobo. Você que guardou lá."]]},
			{"texto": "Quantas são?", "pista": "nunca dá o mesmo número", "falas": [
				["fala", "Depende de quem conta."], ["fala", "Se for você, dá um número diferente toda vez."]]},
		],
		"procurar": [["fala", "Eu espero aqui. Eu sei esperar. Às vezes."]],
		"acerto": [
			["narra", "Ela encosta o pote no vidro. Os pontinhos de luz batem do lado de dentro."],
			["fala", "Uma, duas, sete, quatro..."], ["fala", "Viu? Ainda funciona."],
			["fala", "Tchau! Não esquece de mim, tá?"],
		],
		"erros": {
			"redoma": [["fala", "Isso é uma flor, bobo."]],
			"xale": [["fala", "Essas estrelas são de pano. Não vale."]],
		},
		"erro": [["fala", "Isso não é estrela."]],
		"erro_fim": [["fala", "Mas eu gostei. Vou levar mesmo assim."], ["fala", "Tchau! Não esquece de mim, tá?"]],
		"nada": [["fala", "Tudo bem. Eu conto as do céu, então."], ["fala", "Tchau! Não esquece de mim, tá?"]],
		"saida": [["narra", "Ela vai embora pulando. E inclina a cabeça para a esquerda, igualzinho às outras."], ["narra", "Todas inclinam a cabeça para o mesmo lado."]],
		"registro": "Menina. Veio devolver uma gaiola. Pediu estrelas.",
	},
]

# O que a última visitante lembra, conforme o que voltou para as mãos certas.
const LEMBRANCAS := [
	"um quintal com cheiro de chuva",
	"um relógio parado às quatro e dez",
	"uma palavra boba que abria uma cabana",
	"estrelas contadas errado",
]

const FINAL_ABRE := [
	["som", "lampada"], ["narra", "A luz treme. A estação inteira fica em silêncio."],
	["narra", "Até o trem que sempre parte não parte."],
	["narra", "Lá no alto, na prateleira dos não reclamados há mais tempo, a caixa sem etiqueta está acesa."],
]

const FINAL_DEPOIS_DESENHO := [
	["narra", "Seu crachá não está mais em branco."],
	["som", "sino"], ["narra", "O sino toca sozinho."],
]

const FINAL_CHEGADA := [
	["som", "passos"],
	["narra", "Pela primeira vez, o vidro fica transparente."],
	["fala", "Boa noite, moço. De novo."],
	["fala", "Eu vim buscar uma coisa. Não lembro o quê."],
	["fala", "Isso acontece muito agora."],
]

const FINAL_PERGUNTA := [
	["fala", "Você trabalha aqui faz tempo?"],
	["escolha", [
		["Desde sempre, eu acho.", [["fala", "Que bom. Alguém tinha que ficar."]], ""],
		["Desde que alguém parou de vir.", [["gesto", "olhar_lado"], ["fala", "Ah. Desculpa a demora, então."]], ""],
	]],
]

const FIM_FICAR := [
	["narra", "Você passa o desenho pela fenda do vidro."],
	["narra", "Ela olha o desenho por muito tempo."],
	["fala", "Oi, Bruvo."],
	["narra", "Ela sorri. Vai embora devagar, segurando o papel com as duas mãos."],
]

const FIM_FICAR_LUZ := [
	["narra", "O balcão se apaga devagar, prateleira por prateleira."],
	["narra", "A última luz é a do crachá."],
]

const FIM_SAIR := [
	["narra", "Você tira o crachá do peito e passa pela fenda do vidro."],
	["narra", "Ela lê o nome. Não diz nada. Estende a mão."],
	["narra", "Do outro lado do vidro, duas sombras vão embora juntas."],
]

const FIM_SAIR_TELEFONE := [
	["narra", "O guichê fica vazio."],
	["som", "telefone"], ["narra", "Em algum lugar, um telefone toca. São quatro e dez da tarde."],
	["narra", "Desta vez, alguém atende."],
	["fala", "Alô?"],
]
