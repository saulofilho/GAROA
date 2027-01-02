# GAROA: uma cidade para desfazer

Um SimCity ao contrário. A cidade já está pronta, lotada, quente e alagando. Você ganha tirando coisas.

*São Paulo era a terra da garoa. No começo do jogo só cai tempestade. Se você desfizer a cidade direito, no fim a garoa volta.*

- **Nome:** GAROA, com o subtítulo *uma cidade para desfazer* (escolhido em 28/12/2026).
- **Plataforma:** navegador, desktop primeiro. Sem conta, sem servidor, GitHub Pages em `/docs`.
- **Idioma:** português primeiro, com botão para inglês. A piada e a raiva são daqui.
- **Preview:** porta **9643** (livre no `launch.json`).

## O que já existe

*Terra Nil* é chamado de "reverse city-builder", mas lá se restaura um ecossistema devastado, sem moradores. Aqui
**tem gente morando em cima do problema**. O jogo é desfazer a cidade sem expulsar ninguém. Numa busca rápida não
apareceu outro jogo de derrubar viaduto e abrir rio; vale repetir a busca antes de publicar.

## O mapa: inspirado, não literal

Uma cidade inventada, com a anatomia de São Paulo. O mapa real teria escala demais para um jogo, e o inventado pode
juntar os melhores problemas num lugar só. Quem é daqui reconhece cada canto; nenhuma marca ou pessoa real aparece.

| região | inspiração | problema | o que ela ensina |
|---|---|---|---|
| Várzea | as marginais | pista onde o rio deveria encher | a água sempre volta |
| Espigão | a Paulista | tudo impermeável, a água desce daqui | a enchente começa no alto |
| Centro | República, Sé | prédio vazio e gente na rua | reformar antes de derrubar |
| Elevado | o Minhocão | viaduto na janela do quarto | tirar pista sem parar a cidade |
| Jardins murados | bairros ricos | árvore sobrando, quase ninguém morando | a sombra é mal distribuída |
| Galpões | Mooca, Vila Leopoldina | terreno enorme, parado e asfaltado | espaço fácil, solo contaminado |
| Encosta | favelas em morro | calor, risco, pouco serviço | urbanizar, **nunca remover** |
| Fundão | extremo sul e leste | horas até o trabalho | transporte e emprego perto |
| Represa | Guarapiranga, Billings | cidade avançando no manancial | o que não construir |

## O ciclo: um ano por rodada

1. **Seca (abril a setembro): você age.** Tem verba e apoio para poucas obras.
2. **Chuva (outubro a março): a cidade responde.** A tempestade cai e a água corre de verdade pelo relevo. É o chefão
   de todo ano, e não dá para fazer mais nada, só olhar.
3. **Balanço:** uma tela curta. Onde alagou, quem perdeu a casa, quem chegou mais cedo, que bicho apareceu.

Uma partida tem 20 anos e cerca de 60 a 90 minutos. A cada 4 anos há eleição: com apoio baixo, acabou.

## Oito verbos

| verbo | faz | cobra |
|---|---|---|
| **Derrubar** | libera o terreno | entulho, e casa nova *antes* para quem mora ali |
| **Quebrar asfalto** | a chuva volta a entrar no solo | some vaga ou pista |
| **Abrir rio** | tira o córrego do cano | precisa de margem livre; se for raso ou poluído, fede |
| **Plantar** | sombra e água retida | leva anos para crescer; muda sem cuidado morre |
| **Faixa de ônibus** | muita gente em pouca pista, rápido e barato | motorista furioso no primeiro ano |
| **Trilho** | muda a cidade inteira | caro, 4 anos de obra |
| **Reformar** | prédio vazio vira moradia | caro por unidade, mas ninguém sai do bairro |
| **Misturar** | leva trabalho e comércio para perto de casa | efeito lento |

Não existe botão de construir avenida, túnel ou piscinão no menu. Eles chegam como **propostas** de terceiros: dinheiro
e apoio agora, problema depois. Recusar custa. O piscinão funciona, só que ocupa um quarteirão e não resolve a causa.

## O que torna difícil

A graça está na ordem e nos efeitos colaterais, não em clicar em árvore.

- **Transporte antes, pista depois.** Tirar o viaduto com ônibus ruim trava tudo. Com ônibus bom, parte dos carros some.
- **Parque expulsa.** Bairro melhor fica mais caro. Sem moradia protegida por perto, quem sofria com a enchente vai
  morar mais longe, e a enchente vai junto. É o verdadeiro antagonista do jogo.
- **Entulho existe.** Cada demolição gera caçambas, que vão para aterro (caro) ou viram base de jardim de chuva (limite).
- **A água desce.** Consertar só a várzea adianta pouco; é preciso segurar a chuva no alto, onde ninguém reclama.
- **O tempo da árvore.** A muda do ano 1 dá sombra no ano 8. O fim da partida se decide no começo.

## Medidores: só quatro

| medidor | como aparece no mapa |
|---|---|
| **Água** | casas alagadas na última chuva; a mancha marrom fica na parede |
| **Calor** | o ar treme sobre o asfalto; as pessoas andam pela sombra |
| **Tempo** | horas por dia no transporte; fila no ponto |
| **Gente** | quem ficou, quem foi expulso; janelas acesas ou apagadas |

"Gente" é o limite moral: expulsão nunca vira ponto positivo. Uma cidade verde e vazia é um dos **finais ruins**.

**Finais:** garoa (os quatro bons) · condomínio-parque (lindo, e ninguém de antes mora lá) · cidade travada (derrubou
sem transporte) · mais do mesmo (aceitou todas as propostas) · cassado.

## Momentos que vendem o jogo

- **Escutar o chão:** segure uma tecla e o asfalto fica transparente. Aparecem todos os rios enterrados.
- **Derrubar o viaduto:** cai pilar por pilar, e a luz entra nos apartamentos um a um.
- **Abrir o primeiro rio:** ele acha o caminho antigo sozinho, porque o relevo ainda lembra.
- **Bichos como troféu:** sabiá, capivara, lontra. Cada um só volta com condições reais do mapa.
- **Antes e depois:** no fim, uma régua desliza entre o ano 0 e o ano 20. Exporta PNG e GIF.

## Visual

A paleta é o placar: a cidade começa em cinza-concreto, marrom-enchente e vermelho de lanterna de carro; o verde e o azul
**só entram quando você os devolve**. Som na mesma lógica: motor e buzina vão dando lugar a chuva, passarinho e conversa.

O mood board (`docs/moodboard/`) mostra o mesmo quarteirão no ano 0 e no ano 20 em duas direções, desenhadas a partir da
mesma planta (`planta.js`). **Escolhida: B, Calçada** (28/12/2026). A maquete saiu do jogo.

| | A. Maquete | B. Calçada |
|---|---|---|
| o que é | pixel art isométrica, com o subsolo cortado na lateral | planta vista de cima, em pedra portuguesa |
| ganha em | volume, gente, espetáculo de demolir | água legível, nada escondido, cara própria |
| perde em | prédio tapa a vista; muito desenho; gênero já tem esta cara | gente vira ponto; altura só pela sombra |


## Como funciona por dentro

```
docs/js/sim/   regras puras, sem tela, com semente fixa (roda igual no Node e no navegador)
  mapa.js      a cidade no ano 0: relevo, córregos, ruas e as nove regiões
  terreno.js   o estado da cidade e o que cada verbo faz
  agua.js      escoamento entre células vizinhas: chuva - infiltração - galeria
  calor.js     superfície + sombra + água, suavizado pela vizinhança
  viagem.js    rua por rua; carro, ônibus, trilho e a pé disputam por tempo
  gente.js     aluguel, mudança, expulsão, apoio, eleição e finais
  propostas.js quem bate na porta: o que oferece e o que faz no mapa
  bichos.js    a condição de cada bicho
  bonus.js     os seis desastres
docs/js/tela/  canvas 2D, sprites, camadas, painel
tools/         robôs que jogam e testes
```

- Sem framework e sem build.
- O jogo salvo é a semente mais a lista de ações. Com isso vêm replay, desfazer na seca e partida por link.
- **A água precisa conservar volume:** o que chove é igual ao que infiltra, escoa, sai do mapa ou alaga. É um teste.
- **Robôs para equilibrar:** não fazer nada, só plantar e derrubar tudo têm que perder. Pelo menos três estratégias
  diferentes têm que ganhar.

## O protótipo do vale (fase 1)

Abre em `localhost:9643` (`docs/index.html`). Uma célula tem 10 m; o vale tem 32 x 32, desenhado com 160 x 160 pedras.

- **Obras:** 24 por ano, e o que sobra acumula. Quebrar asfalto custa 1, abrir rio 4, derrubar 5, reformar 6, levar entulho 1.
- **Casa com gente não se derruba.** Só galpão, garagem e prédio vazio.
- **A tempestade é a mesma todo ano**, para a diferença ser sempre obra sua. A mancha marrom marca até onde a água foi.
- **Dois limites que fazem o jogo:** o cano tem vazão máxima, e a foz também, porque rio abaixo há outra cidade.
- **Fim:** nenhuma casa alagada, e cai a garoa.

`node tools/teste.mjs` confere o volume de água e joga quinze robôs em paralelo (uns 5 segundos).

**Ainda simplificado:** os números de chuva, cano, solo e
aluguel foram ajustados para o jogo, não medidos em São Paulo. Jardim no alto rende pouco contra a enchente, ao
contrário do que este plano supunha: rever com o espigão de verdade.

## Gente e entulho (fase 2)

São 345 famílias: uma por casa, uma por andar nos prédios.

- **Aluguel:** sobe perto de rio aberto e de jardim. Casa que alaga fica mais barata, então **acabar com a enchente
  também encarece o bairro**.
- **Expulsão:** quando o aluguel passa do que a família pode pagar, aparece a placa de aluga-se. No ano seguinte ela
  sai, e um caminhão de mudança atravessa o mapa. A casa vira telhado preto.
- **Reformar (6 obras):** prédio vazio recebe uma família por andar; galpão recebe 4. O aluguel é protegido e segura
  um pouco o dos vizinhos. Quem foi embora volta quando sobra vaga.
- **Apoio:** cada 2 famílias que saem tiram 1 obra do ano seguinte, até o mínimo de 12.
- **Entulho:** derrubar e abrir rio deixam caçambas na rua, que entopem o cano (até 70%). O aterro leva 8 por obra.
  Cada jardim novo usa 2 como base.
- **Ver aluguel** (segurar o botão ou a tecla A): o mapa mostra quem tem folga e quem está no limite.

**Dois finais:** sem casa alagada e com até 10 famílias fora, cai a garoa. Com mais de 10, é o condomínio-parque: seco,
lindo e sem quem morava lá. Dá para sair dele reformando.

| robô | final | casas alagadas / famílias fora |
|---|---|---|
| derrubar tudo | perde | 27 / 0: o entulho piora a enchente |
| rio e jardim, sem moradia | condomínio | 0 / 20 no ano 9 |
| rio primeiro, jardim só no fim | garoa por pouco | 0 / 9 no ano 10 |
| moradia antes | garoa | 0 / 0 no ano 10 |
| moradia só quando sai o aviso | garoa | 0 / 0 no ano 10 |

**A observar jogando:** quem reforma cedo quase não sofre expulsão. Se ficar fácil, encarecer a reforma ou cortar vagas.

## Viagem (fase 3)

O Centro fica a leste, fora do mapa. Cada família escolhe carro ou transporte pelo tempo, e o tempo depende de quanta
gente escolheu o mesmo caminho. Outras 640 viagens só atravessam o vale.

- **Faixa de ônibus (1 obra, 4 células):** tira o ônibus do congestionamento e uma pista do carro.
- **Trilho (24 obras, 3 anos):** uma rua horizontal inteira. Durante a obra a rua vira canteiro; depois é grama.
- **Elevado (4 trechos, 6 obras cada):** o primeiro trecho derrubado fecha a pista toda, e o resto vira passeio. Cada
  trecho que sai deixa 10 caçambas e devolve 1 obra por ano de manutenção.
- **Quebrar rua** agora pesa: a viagem fica mais longa.
- **Aluguel:** sobe perto do trilho e onde o Elevado saiu da janela.
- **Apoio:** acima de 3h por dia, cada 5 minutos tiram 1 obra do ano seguinte.
- **Ver trânsito** (segurar o botão ou a tecla T): verde anda, amarelo aperta, vermelho parou.

| cidade | tempo por dia |
|---|---|
| como está | 2h45 |
| sem Elevado, sem transporte | 3h07 |
| faixa na avenida, depois sem Elevado | 2h43 |
| trilho, depois sem Elevado | 2h30 |

**Finais:** a garoa agora pede também viagem mais curta que a do começo. Sem casa alagada mas com mais de 3h por dia, a
cidade travou; entre 2h45 e 3h, ninguém chega mais cedo.

**A observar jogando:** uma faixa inteira custa 8 obras, ganha 5 minutos e já basta para a garoa. Se ficar fácil, pedir
um ganho maior. Os minutos foram ajustados para o jogo, não medidos na rua.

## A cidade inteira (fase 4)

As nove regiões formam uma grade de 3 x 3, cada uma com 32 x 32 células. O vale das fases 1 a 3 virou a região do Elevado.

| | oeste | meio | leste |
|---|---|---|---|
| **norte** | Jardins murados | Centro | Galpões |
| **meio** | Espigão | Elevado | Várzea |
| **sul** | Fundão | Encosta | Represa |

- **Água:** três córregos enterrados descem para leste até o rio grande, reto entre as marginais, que sai da represa e corre
  para o norte. "Escutar o chão" mostra também o leito antigo, com as curvas.
- **Elevado:** agora corre de sul a norte, para o Centro. De oeste para leste ele não levava quase ninguém, e derrubar não
  fazia diferença.
- **Trilho:** cada trecho atravessa uma região, custa 24 e emenda no vizinho, em rua horizontal ou vertical.
- **Calor:** cada superfície tem sua temperatura; sombra e água refrescam em volta. O placar mostra a região mais quente.
- **Plantar (1 obra):** em rua, pátio, lote ou jardim. A sombra chega inteira em 8 anos; na calçada, cerca de uma muda em
  quatro morre cedo. Quebrar asfalto já traz uma muda em parte dos jardins.
- **Tela:** a cidade inteira ou uma janela de 32 x 32. Clique ou mapinha para ir, rolagem para andar, M para alternar.

**O que ficou igual:** o preço de cada obra e as regras de aluguel, expulsão e volta. **O que teve de crescer com a cidade:**
110 obras por ano em vez de 24, 1.753 famílias em vez de 345, a vazão dos canos e da foz, o limite de entulho e a
capacidade das ruas.

**A garoa agora pede:** até 5 casas alagadas, até 53 famílias fora (3%), viagem mais curta que 2h48 e a região mais quente em
até 43,5°. Se só faltar sombra, o final é **estufa**.

| robô, em 20 anos | final |
|---|---|
| faixa, moradia, água junto com árvore | garoa no ano 16 |
| moradia antes, trilho, resto | garoa no ano 16 |
| árvore primeiro, água depois | garoa no ano 19 |
| água primeiro, árvore só depois do ano 10 | estufa: a sombra não chega a tempo |
| sem transporte | ninguém chega mais cedo |
| só água | condomínio: 119 famílias fora |

**A observar jogando:** 110 obras por ano podem ser cliques demais; arrastar ajuda. Derrubar tudo não piora mais a enchente
como no vale, só não resolve. Solo contaminado, risco na Encosta e urbanizar ainda não existem. Os graus foram ajustados
para o jogo.

## Propostas, eleições, bichos e finais (fase 5)

**Propostas.** Nos anos pares, até o 18, alguém bate na porta. Os lugares piscam no mapa e a chuva só sai depois da resposta.
Aceitar dá obras na hora e +5 de apoio; recusar custa 3.

| proposta | obras | o que deixa |
|---|---|---|
| Mais uma pista na marginal | 60 | asfalto na beira do rio e mais carros |
| Um piscinão | 10 | segura água, ocupa o quarteirão |
| Torre com 4 suítes | 55 | aluguel mais alto em volta |
| Vagas no lugar do canteiro | 35 | 20 jardins a menos |
| Centro de distribuição | 45 | três galpões e mais vans |
| Poda preventiva | 30 | árvores de rua perdem 6 anos |
| Tampar o córrego | 40 | 14 trechos voltam para o cano |
| Comprar os prédios vazios | 50 | três prédios que não dá mais para reformar |

**Eleição.** A cada 4 anos, até o 16, precisa de 40% de apoio. O apoio anda devagar para o que a cidade sente: enchente, viagem,
calor, bichos e famílias expulsas. Quem não faz nada, ou só derruba, cai na primeira.

**Bichos.** Não se compram, e vão embora se a condição deixar de valer.

| bicho | volta com |
|---|---|
| Vira-lata | 25 famílias em moradia protegida |
| Sapo | 60 jardins de 3 anos perto de córrego aberto |
| Garça | 30 células abertas num mesmo córrego |
| Sabiá | 100 árvores crescidas fora dos bairros que já tinham |
| Maritaca | três regiões com 30 árvores crescidas |
| Capivara | 40 jardins na beira do rio grande |
| Lontra | 70% de um córrego aberto e menos de 20 caçambas na rua |

**Finais.** São oito: garoa, condomínio-parque, cidade travada, o mesmo ônibus das cinco (ninguém chega mais cedo), estufa
(faltou sombra), mais do mesmo (5 propostas aceitas), a água voltou e sem mandato. A garoa pode vir antes do ano 20. No balanço
dá para continuar, voltar 4 anos ou recomeçar.

**Equilíbrio:** preços, água, aluguel e metas da garoa não mudaram. Com os robôs, as três estratégias que ganhavam continuam
ganhando, nos anos 16 e 19; aceitar duas propostas ganha no ano 15, e aceitar as oito dá mais do mesmo.

**A observar jogando:** a eleição só derruba quem quase não age. Aceitar duas propostas adianta a vitória em um ano; se
parecer sem custo, elas precisam deixar marca maior. Nenhum robô trouxe a lontra: o entulho segura.

## Som, tutorial, inglês e bônus (fase 6)

- **Som:** tudo sintetizado. A trilha é dark ambient (zumbido grave, sala enorme, metal ao longe) e clareia com a cidade. Por
  cima: motor e buzina, que somem com o trânsito; córrego aberto de perto; sapo, sabiá, trovão e pedra. O botão alterna entre tudo, sem
  trilha e sem som.
- **Tutorial:** oito passos na região do Elevado, na cidade de verdade. Aparece na primeira visita e pode ser pulado.
- **Inglês:** o jogo é escrito em português e `textos.js` troca cada frase na tela. Abre no idioma do navegador; `?lang=en` força.
- **Antes e depois:** no balanço, uma régua compara o ano 1 com agora e salva um PNG. GIF ficou de fora.
- **Tela:** o mapa ocupa a janela inteira, como no SimCity. Obras à esquerda, números em cima, mapinha e chuva à direita; Cidade,
  Bichos, Bônus e Menu abrem janelas que se arrastam. Modo escuro de saída, claro no Menu. O navegador entra em tela cheia com F.

**Bônus.** Um desastre por ano, só se o jogador quiser. Ninguém perde a casa, custa 6 de apoio e o balanço conta.

| bônus | o que faz |
|---|---|
| Invasão alienígena | leva 6 prédios vazios, sem deixar entulho |
| Furacão | cruza a cidade, derruba árvores e galpões |
| Terremoto | racha o cano, abre trechos do córrego, derruba prédio vazio e, se for perto, o Elevado; muito entulho |
| Chuva de granizo | mata mudas, desfolha árvores, entope bueiros |
| Infestação de ratos | sai do entulho; o aluguel em volta cai por 2 anos |
| Ataque de baratas | sai do córrego que ainda está no cano; o aluguel em volta cai por 2 anos |

Um robô que só solta bônus perde a primeira eleição. As regras normais não mudaram.

## Cidade larga, dois partidos e personagens (depois da fase 6)

Pedido do usuário. Onde esta seção diverge das anteriores, vale esta.

- **Mapa:** 128 x 96 células, doze regiões em 4 x 3. As novas são Aeroporto, Conjuntos e Aterro. São seis córregos, três de cada lado do rio, e 2.382 famílias.
- **Metas:** até 5 casas alagadas, até 71 famílias fora, viagem mais curta que 2h57 e nenhuma região acima de 43,5°. São 146 obras por ano.
- **Partidos** (`sim/eleicao.js`): Chão Livre joga com as regras de sempre. Concreto Já tem 25 obras a mais por ano, e recusar proposta custa 9 de apoio em vez de 3.
- **Campanha:** só em ano de eleição. Até 3 comícios de 4 obras e uma promessa, cobrada na eleição seguinte. Ganha quem tem metade dos votos; sem campanha, isso equivale a 40% de apoio.
- **Personagens** (`tela/personagens.js`): retratos de 48 x 48 e bichos de 48 x 36, desenhados em código. O bônus virou a Agência de Indesejáveis, com o jeito dos painéis do *Constructor* (1997) e personagens próprios. O jogador escolhe onde cada um age.
- **Insetos:** jataí e vaga-lume, no total de nove bichos.
- **Robôs:** 17 partidas. Plantar antes de cuidar da água só ganha com campanha no ano 4.
- **Partidas salvas:** a chave agora é `garoa-cidade-3`; as antigas não continuam.

## Trem, metrô e estudo do mapa

Pedido do usuário.

- **Linhas** (`sim/trens.js`): o trem corre na marginal; o metrô sai dos Jardins no túnel, passa pelo Centro e fica elevado do Elevado para leste. "O chão" mostra o túnel. Já existem no ano 1 e não mudam casa nem água.
- **Desgaste:** 12% de risco por ano sem revisão. Até 4 anos é pane, até 7 é fogo, depois descarrila. Cada falha soma 3, 6 ou 10 minutos por dia, tira 2, 3 ou 5 de apoio, e mais 2 por ano parada.
- **Conserto:** 6, 14 ou 22 obras. Revisão, 5. Ninguém se fere.
- **Zé Faísca** é o sétimo da Agência: provoca as três falhas, uma por vez.
- **Robôs:** 18 partidas. Quem nunca revisa ainda ganha, com a viagem 9 minutos mais longa e 15 pontos de apoio a menos.
- **Partidas salvas:** a chave agora é `garoa-cidade-4`.
- **Estudo do mapa** (`docs/estudo/`): a mesma partida em Calçada, Carta, Candeia e Guia de ruas. `tools/estudo.mjs` refaz os dados. Virou escolha do jogador: ver abaixo.

## Abertura e tipos de mapa

Pedido do usuário, com SimCity de 1989 e Micropolis como referência. Só o espírito: nenhum desenho, código ou nome deles entra aqui.

- **Abertura** (`tela/capa.js`): placa de estrada numa noite de garoa. A cena é pintada por `tools/capa.mjs` (luz, reflexo no asfalto, 56 cores com pontilhado) e vira `docs/capa-noite.webp`; chuva, pingos, vaga-lumes e o neon que falha são animados na hora. Continuar, Nova cidade (pede confirmação se há partida), Tipo de mapa e idioma. Volta pelo Menu, em "Tela inicial".
- **Cinco mapas** (`tela/estilos.js`): Calçada (padrão), Disquete (novo), Carta, Candeia e Guia de ruas. A escolha fica em `garoa-mapa` e não muda regra nem partida salva.
- **Como pinta:** fora da Calçada, a cidade é uma folha de 16 pixels por célula, refeita só onde houve obra. Na chuva, a folha é refeita aos poucos com a água do momento.

## Fatos que calibram

Vieram de resumos de busca (28/12/2026). **Conferir cada um na fonte original antes de aparecer no jogo.**

| fato | uso | fonte |
|---|---|---|
| Rios escondidos: cerca de 3 mil km, segundo o Rios e Ruas | "escutar o chão" | [Câmara](https://www.saopaulo.sp.leg.br/blog/camara-promove-debate-sobre-os-rios-canalizados-de-sao-paulo/) |
| Outro estudo conta 998 km subterrâneos: o número varia com o critério | mostrar as duas contas | [LabVerde, USP](https://revistas.usp.br/revistalabverde/article/download/116662/118715/227624) |
| Superfície: Morumbi 30 °C de média, Paraisópolis até 45 °C (não é temperatura do ar) | calor | [Agência FAPESP](https://agencia.fapesp.br/diferenca-de-temperatura-em-favelas-e-bairros-vizinhos-da-capital-chega-a-15-c/56591) |
| 2h47 por dia para quem usa transporte público (2024) | tempo inicial | [Jovem Pan](https://jovempan.com.br/?p=38842) |
| 588 mil imóveis desocupados; o Censo não diz o motivo nem o estado deles | reformar | [Brasil 247](https://www.brasil247.com/regionais/sudeste/numero-de-imoveis-desocupados-em-sao-paulo-e-12-vezes-maior-que-a-populacao-de-rua-da-cidade-destaca-boulos) |
| Seul trocou uma via elevada por um riacho: 3 a 4 °C a menos no auge do verão, trânsito do centro sem mudança definida | Elevado e abrir rio | [Prefeitura de Seul](https://sisul.or.kr/grobal/cheonggye/eng/WebContent/sub_history.jsp?page=ceu050203_1) |

## Fases

| fase | o que | pronta quando |
|---|---|---|
| 0 (feita) | Mood board: um quarteirão no ano 0 e no ano 20, em 2 direções visuais | você escolhe nome e visual |
| **1 (construída, falta você jogar)** | **Protótipo de um vale:** 32 x 32, um córrego enterrado, chuva, e só derrubar, quebrar asfalto e abrir rio | dá vontade de fazer chover de novo |
| 2 (construída, falta você jogar) | Gente e apoio: moradia, aluguel, expulsão, verba, entulho | derrubar tudo perde |
| 3 (construída, falta você jogar) | Viagem: ônibus, trilho, carro, o Elevado | tirar pista funciona só na ordem certa |
| 4 (construída, falta você jogar) | Mapa inteiro 96 x 96, nove regiões, calor e árvores que crescem | uma partida de 20 anos fecha |
| 5 (construída, falta você jogar) | Propostas, eleições, bichos, finais, robôs de equilíbrio | três estratégias ganham |
| 6 (construída, falta você jogar e ligar o Pages) | Som, tutorial no primeiro vale, inglês, antes e depois, README, Pages | no ar |

A fase 1 decide tudo: se ver a água mudar de caminho não for gostoso, o resto não salva. Custa pouco descobrir.

**Fora da 1.0:** mapa real de São Paulo, outras cidades, editor, multijogador, celular.

## Para decidir

1. Tom: sério com humor seco (recomendado) ou sátira aberta, com vereador e construtora caricatos?

## CIDADE DA GAROA: a refatoração (2026-12-28)
Pedido: mapa real da capital, cidade que já começa no caos, prefeito em tempo corrido, crises esporádicas, dinheiro que acaba, vereadores e deputados corruptos, dois prefeitos sempre problemáticos, crime por região, assalto de moto, polícia corrupta, README novo com opção em inglês. As seções acima contam a versão anterior, por anos; o que vale agora está aqui.

- **Mapa:** `tools/mapa-sp.py` gera `docs/js/sim/sp.js` (104 x 160 células, 96 distritos, 12 regiões) a partir do IBGE e do OpenStreetMap. Os 13 MB baixados ficam em `tools/geo/`, fora do repositório.
- **Tempo:** 12 segundos por mês a 1x, com pausa. O temporal dura 20 segundos e segura o calendário. Eleição no mês 45, fim no mês 96.
- **Regras:** `gente.js` (mês, caixa, Câmara, cartas, fim), `crises.js`, `crime.js`, `prefeitos.js`.
- **Metas:** até 25 casas alagadas, 73 famílias fora, 2h36 de viagem, 43,2 graus e crime 40.
- **Equilíbrio medido com robôs (`tools/robo-mandato.mjs`):** com a Tia Enxurrada, 4 de 6 partidas chegaram à garoa. Com o Doutor Betoneira, 6 de 6 chegaram ao mês 96 e nenhuma à garoa: ele é o caminho difícil, e falta uma pessoa provar que dá para ganhar com ele. Quem não faz nada cai no mês 28 (Tia) ou 18 (Betoneira).

Para olhar depois de jogar: duração (8 anos a 1x dão cerca de 20 minutos, sem contar pausas e temporais), se a Câmara cobra demais, se dá tempo de clicar nas motos, e se o Betoneira precisa de ajuda.

Medido em 2026-12-28: quebrar uma rua só muda a viagem em até 1 minuto para melhor na maioria dos casos, e em até 33 para pior. A meta fica a 2 minutos do começo, então um clique de sorte já acende o verde; ela funciona mais como "não deixe piorar" até o mês 96. Se jogando parecer fácil, apertar `VIAGEM` em `gente.js` e rodar os robôs de novo.

Depois do lançamento, a pedido, em 2026-12-28:
- **Nomes das regiões:** inventados e bem-humorados, cada um lembrando o lugar (Peru Longe, Norte Perdido, Centrão, Solapa, Sem Pinheiros, Cobra Criada, Grito Rouco, Penhasco, Itaquase, Santo Amargo, Cadê o Campo, Graja-Uau). Os 96 distritos seguem com o nome real, porque definem o jeito de cada bairro.
- **Carros da abertura:** `tools/carros.mjs` modela cupê, cunha e sedã em 3D e traça raio a raio, com lataria que espelha o neon. Para refazer: `node tools/capa.mjs folha.png` e `cwebp -lossless`.
- **Subtítulo:** passou de *uma cidade para desfazer* para *governe se puder* (*govern it if you can*), porque o jogo agora é de prefeito e não mais de desmontar a cidade.
- **App instalável (2026-12-29):** `docs/app.webmanifest`, ícones de `tools/icone.mjs` e `docs/sw.js`, que usa sempre a versão do site quando há rede e a cópia guardada quando não há. Arquivo novo do jogo precisa entrar na lista do `sw.js`; `tools/teste-app.mjs` avisa quando falta.
- **Planeta (2026-12-29):** janela com globo de pixels e a conta de quem joga agora, por fuso horário. Servidor em `servidor/planeta.js` (Cloudflare Workers, sem gravar nada; o Netlify foi descartado porque, acabando os créditos do plano grátis, todos os sites da conta param). **Falta publicar o servidor** e pôr o endereço em `SERVIDOR`; até lá a janela avisa que está em implementação e mostra só o próprio jogador.
- **Epidemia de crack (2027-01-02):** `docs/js/sim/rua.js`, fora de `v.pragas` de propósito. Cuidar resolve, operação espalha. A primeira versão rendia apoio sem limite a quem só mandava a polícia, e esse robô ganhava mais; agora a TV cansa e a calçada cheia (120 ou mais) muda o final para "Garoa para alguns". Robôs `duro` e `parado` em `tools/robo-mandato.mjs` vigiam isso.
