# GAROA

**Uma cidade para desfazer.** Um SimCity ao contrário: a cidade já vem pronta, quente e alagando, e você ganha tirando coisas dela.

**[Jogar](https://saulofilho.github.io/GAROA/)** · no navegador, sem instalar nada · [README in English](README.en.md)

| Ano 1 | Ano 17 |
| --- | --- |
| ![A cidade no começo: quase toda cinza, com verde só num canto e um rio marrom e reto](img/antes.webp) | ![A mesma cidade depois: três rios abertos, jardins, faixas de ônibus vermelhas e prédios reformados em amarelo](img/depois.webp) |

A cidade é inventada, inspirada em São Paulo, e toda feita em pedra portuguesa vista de cima. São nove regiões e 1.753 famílias.

## Como se joga

![A tela do jogo: o mapa ocupa tudo, com as obras à esquerda, os quatro números em cima e a janela Cidade aberta](img/tela.jpg)

O mapa ocupa a tela inteira. **Cidade**, **Bichos**, **Bônus** e **Menu**, no alto à direita, abrem janelas que você pode arrastar. A tela é escura; o modo claro está no Menu.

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

**A garoa chega** quando, no mesmo ano, há até 5 casas alagadas, até 53 famílias fora, uma viagem diária mais curta que 2h48 e nenhuma região acima de 43,5°. Bairro melhor fica mais caro, então dá para acabar com a enchente e expulsar todo mundo. Esse é um dos oito finais.

No caminho há eleição a cada 4 anos, oito propostas de quem quer uma pista nova ou uma torre, e sete bichos que só voltam quando o mapa permite.

| Segure **espaço**: os rios enterrados | Segure **Q**: o calor |
| --- | --- |
| ![Os três córregos no cano e o leito antigo do rio grande, com curvas](img/chao.webp) | ![Mapa de calor: azul nos bairros ricos e no lago, laranja e vermelho no resto](img/calor.webp) |

## Bônus

No botão **Bônus**, no alto à direita. Um desastre por ano, se você quiser: invasão alienígena, furacão, terremoto, chuva de granizo, infestação de ratos e ataque de baratas. Ninguém perde a casa neles. Custam apoio e ficam anotados no balanço final.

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

O primeiro comando abre o jogo em `localhost:9643`. O segundo põe 15 robôs para jogar até 20 anos e confere que três estratégias diferentes ganham e que uma ideia só nunca basta. O terceiro confere que toda frase tem inglês.

Os números de chuva, calor e aluguel foram ajustados para o jogo. Não são medidas de São Paulo.

O caminho até aqui está no [plano](PLAN.md) e no [mood board](https://saulofilho.github.io/GAROA/moodboard/).

## Fonte

IBM Plex Sans, da IBM, sob a [SIL Open Font License 1.1](docs/moodboard/fonts/OFL.txt).
