# GAROA

**Uma cidade para desfazer.** Um SimCity ao contrário: a cidade já vem pronta, quente e alagando, e você ganha tirando coisas dela.

**[Jogar](https://saulofilho.github.io/GAROA/)** · no navegador, sem instalar nada · [README in English](README.en.md)

![A abertura em pixel art: noite de garoa, letreiros de neon refletidos no asfalto molhado, um fusca, a lua atrás dos prédios e a placa verde com o menu ao lado de um córrego aberto](img/abertura.webp)

| Ano 1 | Ano 15 |
| --- | --- |
| ![A cidade no começo: quase toda cinza, com verde só num canto e um rio marrom e reto](img/antes.webp) | ![A mesma cidade depois: seis rios abertos, jardins, faixas de ônibus vermelhas e prédios reformados em amarelo](img/depois.webp) |

A cidade é inventada, inspirada em São Paulo, feita em pedra portuguesa vista de cima, ou no mapa que você escolher. São doze regiões e 2.382 famílias, do Aeroporto ao Aterro.

## Como se joga

![A tela do jogo: o mapa ocupa tudo, com as obras à esquerda, os quatro números em cima e a janela Eleição aberta](img/tela.jpg)

O mapa ocupa a tela inteira. **Cidade**, **Bichos**, **Eleição**, **Trens**, **Bônus** e **Menu**, no alto à direita, abrem janelas que você pode arrastar. A tela é escura; o modo claro está no Menu.

Uma partida tem 20 anos. Na seca você tem obras para gastar. Depois você faz chover e só olha: a água desce pelo relevo, entope no cano, invade a rua, e os moradores sobem no telhado.

![Chuva: a enchente marrom corre pela avenida, em cima do córrego enterrado](img/chuva.webp)

| obra | o que faz |
| --- | --- |
| Quebrar | tira o asfalto; a chuva volta a entrar no chão |
| Abrir rio | tira um pedaço do córrego de dentro do cano |
| Plantar | uma muda; a sombra só chega inteira em 8 anos |
| Derrubar | galpão, garagem, prédio vazio e o Elevado. Casa com gente, nunca |
| Reformar | prédio vazio vira moradia de aluguel protegido |
| Levar entulho | o que você derruba entope o cano até alguém levar |
| Faixa de ônibus e Trilho | tiram gente do carro antes de você tirar a pista |

**A garoa chega** quando, no mesmo ano, há até 5 casas alagadas, até 71 famílias fora, uma viagem diária mais curta que 2h57 e nenhuma região acima de 43,5°. Bairro melhor fica mais caro, então dá para acabar com a enchente e expulsar todo mundo. Esse é um dos oito finais.

No caminho há oito propostas de quem quer uma pista nova ou uma torre, e nove bichos e insetos que só voltam quando o mapa permite.

## Eleição

Você começa escolhendo um partido. O **Chão Livre**, da Tia Enxurrada, joga com as regras de sempre. O **Concreto Já**, do Doutor Betoneira, dá 25 obras a mais por ano, mas cobra caro de quem recusa proposta.

A cada 4 anos a campanha abre: três comícios, uma promessa na TV e a apuração, região por região. Campanha ajuda quem está perto de ganhar, e não salva governo ruim. Promessa quebrada custa apoio.

| Segure **espaço**: os rios enterrados | Segure **Q**: o calor |
| --- | --- |
| ![Os seis córregos no cano e o leito antigo do rio grande, com curvas](img/chao.webp) | ![Mapa de calor: azul nos bairros ricos e no lago, laranja e vermelho no resto](img/calor.webp) |

## Trem e metrô

A cidade já vem com uma linha de trem e uma de metrô, e ninguém revisa nenhuma das duas há anos. Quanto mais tempo sem revisão, pior a falha: primeiro pane, depois fogo, depois descarrilamento. Ninguém se fere, mas a viagem de todo mundo demora mais e você perde apoio até consertar. Revisar custa 5 obras; consertar custa de 6 a 22.

![À esquerda, um vagão pegando fogo com dois caminhões de bombeiro; à direita, três vagões fora do trilho e uma grua](img/trens.webp)

## Bônus

O botão **Bônus**, no alto à direita, abre a Agência de Indesejáveis: Dona Cascuda (baratas), Tonico Ratazana (ratos), Fiscal Zorb (alienígenas), Zé Faísca (pane nos trilhos), furacão, terremoto e granizo. Escolha um por ano, mande e clique no mapa. A ideia de contratar gente indesejável vem do jogo *Constructor* (1997); os personagens são daqui. Ninguém perde a casa neles. Custam apoio e ficam anotados no balanço final.

![Retratos em pixel art de seis indesejáveis e dos nove bichos e insetos](img/personagens.webp)

![Dona Cascuda sai do córrego no cano, cercada de baratas, no meio da avenida](img/barata.webp)

![Um disco voador roxo leva um prédio vazio com um facho de luz](img/alien.webp)

## Teclas

| tecla | faz |
| --- | --- |
| clique ou arraste | aplica a obra |
| 1 a 8 | escolhe a obra |
| C / Z | faz chover / desfaz |
| M | cidade inteira ou de perto |
| F | tela cheia |
| segurar espaço, A, T, Q | o chão, aluguel, trânsito, calor |
| rolagem, setas, botão direito | anda pelo mapa |
| H | a mão, para arrastar o mapa; no celular, use dois dedos |
| Esc | fecha a janela |

O tutorial tem oito passos e acontece na cidade de verdade. O jogo está em português e inglês. A partida fica salva só no seu navegador.

## Por dentro

JavaScript puro, sem dependências nem etapa de build. As regras ficam em `docs/js/sim`, separadas da tela, e os testes jogam partidas inteiras com elas. Todo som é sintetizado na hora: a trilha é dark ambient e clareia conforme a cidade melhora.

```bash
python3 -m http.server 9643 --directory docs
```

```bash
node tools/teste.mjs
```

```bash
node tools/teste-idioma.mjs
```

O primeiro comando abre o jogo em `localhost:9643`. O segundo põe 18 robôs para jogar até 20 anos e confere que três estratégias diferentes ganham e que uma ideia só nunca basta. O terceiro confere que toda frase tem inglês.

Os números de chuva, calor e aluguel foram ajustados para o jogo. Não são medidas de São Paulo.

O caminho até aqui está no [plano](PLAN.md) e no [mood board](https://saulofilho.github.io/GAROA/moodboard/).

## Tipos de mapa

![A placa com os cinco mapas para escolher: Calçada, Disquete, Carta, Candeia e Guia de ruas](img/mapas.webp)

Escolha em **Tipo de mapa**, na abertura, ou no **Menu** durante o jogo. A partida é a mesma; só o desenho muda.

| mapa | como é |
| --- | --- |
| Calçada | pedra portuguesa, vista de cima |
| Disquete | 16 cores, no espírito dos jogos de cidade de 1989, com azulejos desenhados aqui |
| Carta | mapa antigo em papel, com os prédios de perfil |
| Candeia | noite; só há luz onde mora gente |
| Guia de ruas | o guia de papel que ficava no porta-luvas |

O [estudo do mapa](https://saulofilho.github.io/GAROA/estudo/) mostra a mesma cidade, no ano 1 e no ano 15, nos cinco desenhos, lado a lado. Carta e Candeia partem de dois trabalhos do MEK lab, [CarDOSgraphy](https://lab.mektxt.com/cardosgraphy/) e [Taperlight](https://lab.mektxt.com/taperlight/), com desenhos feitos aqui.

![A cidade em quatro dos desenhos: pedra portuguesa, mapa de papel, noite com janelas acesas e guia de ruas](img/estudo.webp)

## Fonte

IBM Plex Sans, da IBM, sob a [SIL Open Font License 1.1](docs/moodboard/fonts/OFL.txt).
