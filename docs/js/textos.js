// O jogo e escrito em portugues. Aqui mora o ingles e quem troca um pelo outro na tela.
// A chave e a frase em portugues com # no lugar de cada numero e @ no lugar de cada regiao.
const REG = { 'Jardins murados': 'Walled Gardens', Centro: 'Downtown', 'Galpões': 'Warehouses', 'Espigão': 'The Ridge', Elevado: 'Viaduct', 'Várzea': 'Floodplain', 'Fundão': 'Far South', Encosta: 'Hillside', Represa: 'Reservoir' };
const RR = new RegExp(Object.keys(REG).join('|'), 'g'), NUM = /\d+/g;
const chave = s => s.replace(RR, '@').replace(NUM, '#');
const PARES = `
Uma cidade para desfazer|A city to undo
GAROA: uma cidade para desfazer|GAROA: a city to undo
Continuar no ano #|Continue in year #
Nova cidade|New city
Apagar a cidade do ano #?|Erase the city in year #?
Tipo de mapa|Map style
Tela inicial|Title screen
Pronto|Done
GAROA|GAROA
uma cidade para desfazer|a city to undo
Calçada|Pavement
Pedra portuguesa, vista de cima.|Portuguese paving stone, seen from above.
Disquete|Floppy
16 cores, como em 1989.|16 colours, as in 1989.
Carta|Chart
Mapa antigo, em papel.|An old map, on paper.
Candeia|Oil lamp
Noite. Só há luz onde mora gente.|Night. The only lights are where people live.
Guia de ruas|Street atlas
O guia que ficava no porta-luvas.|The one that lived in the glove box.
Mapa da cidade. Setas movem, Enter aplica a obra, M mostra a cidade inteira.|City map. Arrows move, Enter does the work, M shows the whole city.
Mapa pequeno da cidade. Clique para ir até lá.|Small city map. Click to go there.
Ver a cidade inteira|See the whole city
Obras deste ano:|Works this year:
Desfazer|Undo
Recusar|Refuse
Ver onde|Show me
Quebrar|Break up
Abrir rio|Open river
Plantar|Plant
Derrubar|Demolish
Reformar|Convert
Levar entulho|Haul rubble
Faixa de ônibus|Bus lane
Trilho|Tram
Segure para ver|Hold to see
O chão|Ground
Aluguel|Rent
Trânsito|Traffic
Calor|Heat
Ou segure a barra de espaço|Or hold the space bar
Ou segure a tecla A|Or hold the A key
Ou segure a tecla T|Or hold the T key
Ou segure a tecla Q|Or hold the Q key
Casas alagadas e|Flooded homes and
famílias fora, por ano|families gone, per year
Para onde foi a última chuva|Where the last rain went
Rever a chuva|Replay the rain
Tudo ligado|All sound on
Tela cheia|Full screen
Sair da tela cheia|Exit full screen
Ou aperte a tecla F|Or press the F key
O navegador não deixou abrir em tela cheia.|The browser did not allow full screen.
Sem trilha|No music
Sem som|Sound off
Recomeçar|Start over
Tutorial|Tutorial
No começo|At the start
Agora|Now
Voltar 4 anos|Go back 4 years
Continuar a cidade|Keep the city going
Olhar a cidade|Look at the city
Salvar imagem|Save image
Começo e agora. Arraste para comparar.|Start and now. Drag to compare.
Voltar ao ano 1 e perder esta cidade?|Go back to year 1 and lose this city?
Bônus: um desastre por ano|Bonus: one disaster a year
Não machuca ninguém, custa 6 de apoio e fica anotado no balanço. De perto, acontece no meio da tela.|Nobody gets hurt. It costs 6 support and shows up in the final tally. Up close, it hits the middle of the screen.
Invasão alienígena|Alien invasion
Furacão|Hurricane
Terremoto|Earthquake
Chuva de granizo|Hailstorm
Infestação de ratos|Rat infestation
Ataque de baratas|Cockroach attack
Um bônus por ano.|One bonus a year.
A cidade precisa respirar.|The city needs to breathe.
Prédios vazios levados: 6.|Empty buildings taken: 6.
Nenhum entulho.|No rubble.
Ninguém acreditou em você.|Nobody believed you.
Olharam a cidade e foram embora.|They looked at the city and left.
Árvores derrubadas: 1.|Trees down: 1.
Galpões no chão: 1.|Warehouses down: 1.
As famílias estavam no abrigo.|The families were in the shelter.
Construções vazias no chão: 1.|Empty structures down: 1.
Rachaduras no cano: 1.|Cracks in the pipe: 1.
Ninguém se feriu, mas falta varrer.|Nobody was hurt, but someone has to sweep.
Mudas mortas: 1.|Saplings killed: 1.
As árvores grandes perderam folha e os bueiros entupiram.|The big trees lost leaves and the drains are clogged.
Saíram do entulho.|They came out of the rubble.
Vieram do lixo.|They came from the trash.
O aluguel em volta cai por 2 anos, e ninguém agradece.|Rent nearby drops for 2 years, and nobody says thanks.
Saíram dos bueiros de 1% do córrego.|They came out of the drains along 1% of the streams.
Rio aberto não tem barata.|An open river has no cockroaches.
Procuraram um cano e não acharam.|They looked for a pipe and found none.
O rio está aberto.|The river is open.
Primeira vez aqui?|First time here?
Esta cidade já vem pronta, quente e alagando.|This city comes finished, hot and flooding.
Você ganha tirando coisas dela.|You win by taking things away.
Aprender jogando|Learn by playing
Pular tutorial|Skip tutorial
Já sei jogar|I know how to play
Entendi|Got it
Passo 1 de 8|Step 1 of 8
Por que alaga?|Why does it flood?
Três córregos correm dentro de canos, embaixo da rua.|Three streams run inside pipes, under the street.
Segure O chão para ver.|Hold Ground to see them.
Chegue perto|Get closer
Clique no Elevado, no meio da cidade.|Click Viaduct, in the middle of the city.
Abra o córrego|Open the stream
Escolha Abrir rio e clique em 3 pontos do pontilhado azul.|Pick Open river and click 3 spots on the dotted blue line.
Quebre o asfalto|Break up the asphalt
Escolha Quebrar e arraste sobre o cimento, perto do rio.|Pick Break up and drag over the concrete, near the river.
Bastam 5 pedaços.|5 pieces will do.
Plante sombra|Plant shade
Escolha Plantar e ponha 3 mudas.|Pick Plant and set 3 saplings.
Elas levam 8 anos para crescer, então comece cedo.|They take 8 years to grow, so start early.
Guarde lugar para quem mora aqui|Save room for the people who live here
Bairro melhor fica mais caro.|A better neighborhood costs more.
Escolha Reformar e clique no prédio que pisca: ele vira moradia de aluguel protegido.|Pick Convert and click the blinking building: it becomes rent-protected housing.
Dê espaço ao ônibus|Make room for the bus
Escolha Faixa de ônibus e pinte 2 trechos de rua.|Pick Bus lane and paint 2 stretches of street.
Faça chover|Make it rain
Cada chuva fecha um ano.|Each rain closes a year.
Aperte Fazer chover e só olhe.|Press Make it rain and just watch.
Quatro números decidem|Four numbers decide
A garoa chega com até 5 casas alagadas, até 53 famílias fora, viagem mais curta que 2h48 e nenhuma região acima de 43,5°.|Garoa, a soft drizzle, comes with at most 5 flooded homes, at most 53 families gone, a trip shorter than 2h48 and no region above 43.5°.
Você tem 20 anos.|You have 20 years.
Ano 1 de 20|Year 1 of 20
Ano 21, sem prazo|Year 21, no deadline
Seca|Dry season
Chuva|Rain
Garoa|Garoa (soft drizzle)
Apoio 50%.|Support 50%.
Você perdeu a eleição.|You lost the election.
Não há mais eleição.|No more elections.
Eleição em 1 ano: precisa de 40%.|Election in 1 year: needs 40%.
Eleição em 2 anos: precisa de 40%.|Election in 2 years: needs 40%.
Eleição depois desta chuva: precisa de 40%.|Election after this rain: needs 40%.
Aceitar: 60 obras|Accept: 60 works
Você já aceitou 1.|You have accepted 1 so far.
Com 5, a cidade vira mais do mesmo.|At 5, the city becomes more of the same.
Aceitar agrada agora.|Accepting pleases people now.
Recusar custa apoio.|Refusing costs support.
Aeroporto|Airport
Conjuntos|Housing Blocks
Aterro|Landfill
Jataí|Jataí bee
Vaga-lume|Firefly
# de # jardins de # anos fora dos bairros que já tinham.|# of # gardens 2 years old, outside the districts that already had some.
# de # jardins de # anos longe da luz da avenida.|# of # gardens 5 years old, away from avenue lights.
Seis córregos correm dentro de canos, embaixo da rua.|Six streams run inside pipes, under the street.
Seis córregos no cano e o leito antigo do rio, antes de ser retificado.|Six piped streams and the river's old bed, before it was straightened.
Você tem # anos e quatro eleições.|You have # years and four elections.
Eleição|Election
Prometer na TV|Promise on TV
Agência de Indesejáveis|Undesirables Agency
Um por ano.|One a year.
Ninguém perde a casa, custa # de apoio e fica anotado no balanço.|Nobody loses their home, it costs # support and shows up in the final tally.
Escolha seu partido|Pick your party
Concorrer por este|Run for this one
Apuração|Vote count
Prometido.|Promised.
A cobrança vem na próxima eleição.|Payback comes at the next election.
Contando os votos.|Counting the votes.
Pular a apuração|Skip the count
Seguir|Go on
Clique no mapa|Click the map
Mandar para o mapa|Send to the map
Promessa cumprida: mais # de apoio.|Promise kept: # more support.
Promessa quebrada: menos # de apoio.|Promise broken: # less support.
Chão Livre|Free Ground
Concreto Já|Concrete Now
Tia Enxurrada|Auntie Flood
Doutor Betoneira|Doctor Mixer
Menos laje, mais quintal.|Less slab, more backyard.
Obra parada é obra prometida.|A stalled project is a promised project.
As regras de sempre.|The usual rules.
Recusar proposta custa # de apoio.|Refusing a proposal costs # support.
Mais # obras por ano.|# more works a year.
Recusar proposta custa # de apoio, porque foi o partido que mandou.|Refusing a proposal costs # support, because the party sent it.
# casas alagadas a menos|# fewer flooded homes
# minutos a menos de viagem por dia|# fewer minutes of travel a day
# árvores a mais na rua|# more trees on the street
Partido se escolhe no ano #.|You pick a party in year #.
A campanha só abre em ano de eleição.|The campaign only opens in an election year.
Acabou a voz.|You lost your voice.
São # comícios por campanha.|You get # rallies per campaign.
Teve som, palanque e pastel.|There was a stage, a sound truck and fried pastry.
Uma promessa por mandato.|One promise per term.
Campanha aberta.|The campaign is open.
Clique numa região para fazer comício: # de #, # obras cada.|Click a region to hold a rally: # of #, # works each.
Pesquisa de hoje.|Today's poll.
A campanha abre em # ano.|The campaign opens in # year.
A campanha abre em # anos.|The campaign opens in # years.
Uma promessa rende # pontos agora.|A promise earns # points now.
Cumprida, vale # de apoio; quebrada, tira #.|Kept, it is worth # support; broken, it costs #.
Tia Enxurrada venceu com #%.|Auntie Flood won with #%.
Doutor Betoneira venceu com #%.|Doctor Mixer won with #%.
Mais # anos.|# more years.
Eleição depois desta chuva.|Election after this rain.
Pesquisa: #%.|Poll: #%.
Eleição: você ficou, com #% dos votos.|Election: you stayed, with #% of the votes.
Mas a urna deu #%, e era preciso metade dos votos.|But the ballot gave you #%, and you needed half the votes.
Dona Cascuda|Mrs. Crusty
Síndica do esgoto|Sewer landlady
Moro aqui desde antes do asfalto.|I have lived here since before the asphalt.
Quem sobe à noite sou eu, quem paga condomínio é você.|I come up at night, you pay the fees.
Sai do córrego que ainda está no cano.|Comes out of any stream still in its pipe.
O aluguel em volta cai por # anos.|Rent nearby drops for # years.
Tonico Ratazana|Tony Ratso
Corretor de entulho|Rubble realtor
Caçamba na porta?|A skip at your door?
Vista privilegiada.|Prime view.
Em dois anos eu derrubo qualquer aluguel.|Give me two years and I bring any rent down.
Sai do entulho mais perto do alvo.|Comes out of the rubble closest to the target.
Fiscal Zorb|Inspector Zorb
Vistoria interplanetária|Interplanetary inspection
Prédio vazio com gente na rua.|Empty buildings and people on the street.
No meu planeta isso é crime.|On my planet that is a crime.
Vou recolher as provas.|I will collect the evidence.
Leva os # prédios vazios mais perto do alvo, sem deixar entulho.|Takes the # empty buildings closest to the target and leaves no rubble.
Ventania|Gale
Destelhadora autônoma|Freelance roof remover
Árvore, galpão, outdoor de candidato.|Trees, warehouses, campaign billboards.
Eu não escolho lado.|I don't take sides.
Cruza a cidade na altura do alvo.|Crosses the city level with the target.
Derruba árvores e galpões.|Knocks down trees and warehouses.
Seu Abalo|Mr. Tremor
Demolição sem alvará|Demolition, no permit
Trinco o cano, solto o rio e nem peço nota fiscal.|I crack the pipe, free the river and never ask for a receipt.
Racha o cano, abre trechos do córrego e derruba prédio vazio.|Cracks the pipe, opens parts of the stream and drops empty buildings.
Deixa muito entulho.|Leaves a lot of rubble.
Pedrita Gelada|Icy Pebbles
Terceirizada do clima|Weather subcontractor
Muda nova é a minha preferida.|Fresh saplings are my favorite.
Capô de carro também.|Car hoods too.
Mata mudas em volta do alvo e entope bueiros.|Kills saplings around the target and clogs drains.
Clique no mapa: onde Dona Cascuda deve agir?|Click the map: where should Mrs. Crusty strike?
Clique no mapa: onde Tonico Ratazana deve agir?|Click the map: where should Tony Ratso strike?
Clique no mapa: onde Fiscal Zorb deve agir?|Click the map: where should Inspector Zorb strike?
Clique no mapa: onde Ventania deve agir?|Click the map: where should Gale strike?
Clique no mapa: onde Seu Abalo deve agir?|Click the map: where should Mr. Tremor strike?
Clique no mapa: onde Pedrita Gelada deve agir?|Click the map: where should Icy Pebbles strike?
casa alagada|flooded home
casas alagadas|flooded homes
família fora|family gone
famílias fora|families gone
No começo: 2h48|At the start: 2h48
mais quente: Encosta|hottest: Hillside
Mão|Hand
Arraste para andar pela cidade.|Drag to move around the city.
Cidade|City
Bônus|Bonus
Menu|Menu
Fechar|Close
Números|Numbers
Modo claro|Light mode
Modo escuro|Dark mode
Obras|Works
casa debaixo d’água|home under water
casas debaixo d’água|homes under water
casa alagada na última chuva|home flooded in the last rain
casas alagadas na última chuva|homes flooded in the last rain
família foi embora|family has left
famílias foram embora|families have left
por dia em viagem|a day traveling
por dia em viagem (eram 2h48)|a day traveling (was 2h48)
na região mais quente: Encosta|in the hottest region: Hillside
Entulho na rua: 42.|Rubble on the street: 42.
O cano perde 28%.|The pipe loses 28%.
Sem entulho na rua.|No rubble on the street.
Aluga-se: 1 endereço no último aviso.|For rent: 1 address on final notice.
Aluga-se: 5 endereços no último aviso.|For rent: 5 addresses on final notice.
Ninguém está com aviso de aluguel.|Nobody has a rent notice.
1 vaga protegida.|1 protected home free.
6 vagas protegidas.|6 protected homes free.
1 família|1 family
2 famílias|2 families
1 casa alagada|1 flooded home
2 casas alagadas|2 flooded homes
1 família fora|1 family gone
2 famílias fora|2 families gone
2h48 por dia|2h48 a day
Ano 1: 1 casa alagada|Year 1: 1 flooded home
Ano 1: 2 casas alagadas|Year 1: 2 flooded homes
ano 1: 2 alagadas|year 1: 2 flooded
2 fora|2 gone
Sem chuvas ainda|No rain yet
Pular para o fim|Skip to the end
Ver o balanço|See the final tally
Responda à proposta antes|Answer the proposal first
Fazer chover|Make it rain
12% ficou na rua, no rio e na represa|12% stayed on the street, in the river and the reservoir
12% desceu pelo cano|12% went down the pipe
12% saiu pelo rio, sem passar no cano|12% left by the river, without the pipe
12% entrou no chão|12% soaked into the ground
Clique ou arraste sobre rua, pátio ou quintal cimentado.|Click or drag over street, yard or paved lot.
O pontilhado azul é o córrego no cano.|The dotted blue line is the stream in its pipe.
Abra um trecho.|Open a stretch.
Galpão, garagem e prédio vazio podem sair.|Warehouses, garages and empty buildings can go.
O Elevado sai em 4 trechos, 6 obras cada.|The Viaduct comes down in 4 pieces, 6 works each.
Rua, pátio, lote ou jardim.|Street, yard, lot or garden.
A sombra chega inteira em 8 anos.|Full shade takes 8 years.
Prédio com X ou galpão vira moradia de aluguel protegido.|A building with an X or a warehouse becomes rent-protected housing.
Clique ou arraste numa rua.|Click or drag along a street.
Cada obra pinta um trecho de quatro células.|Each work paints a stretch of four cells.
Cada trecho atravessa uma região e emenda no vizinho.|Each stretch crosses a region and joins the next.
Demora 3 anos.|It takes 3 years.
Entulho entope o cano.|Rubble clogs the pipe.
O aterro cobra; jardim novo usa 2 caçambas de base.|The landfill charges; a new garden uses 2 loads as its base.
Os lugares da proposta piscam no mapa.|The places in the proposal blink on the map.
Clique para chegar perto: Encosta.|Click to get closer: Hillside.
Esta é a cidade inteira.|This is the whole city.
Clique numa região para trabalhar nela.|Click a region to work on it.
Moradia protegida: 1 de 9 vagas ocupadas.|Protected housing: 1 of 9 homes taken.
1 família.|1 family.
2 famílias.|2 families.
Aluguel 100, vai a 110.|Rent 100, going to 110.
Podem pagar 120.|They can pay 120.
Pode pagar 120.|They can pay 120.
Quem morava aqui foi embora.|The people who lived here have left.
Custa 5.|Costs 5.
Sobram 3 este ano.|You have 3 left this year.
A última chuva, de novo.|The last rain, again.
Agora é só olhar.|Now just watch.
Foi assim.|That is how it went.
Nenhuma casa alagou.|No homes flooded.
Só 1 casa alagou.|Only 1 home flooded.
Só 2 casas alagaram.|Only 2 homes flooded.
1 casa alagada a menos.|1 fewer flooded home.
2 casas alagadas a menos.|2 fewer flooded homes.
1 casa alagada a mais.|1 more flooded home.
2 casas alagadas a mais.|2 more flooded homes.
A enchente foi igual.|The flood was the same.
Eleição: você ficou, com 60% de apoio.|Election: you stayed, with 60% support.
Voltou bicho novo.|A new animal is back.
Quase todo mundo ficou, chega mais cedo em casa e anda na sombra.|Almost everyone stayed, gets home earlier and walks in the shade.
Agora é só garoa.|Now it only drizzles.
Mas a eleição veio com 30% de apoio, e era preciso 40%.|But the election came with 30% support, and you needed 40%.
Mas você aceitou 5 propostas, e a cidade voltou a ser a de antes.|But you accepted 5 proposals, and the city is what it was before.
Mas a cidade travou: 3h01 por dia no transporte.|But the city is stuck: 3h01 a day in traffic.
Mas ninguém chega mais cedo: 2h50 por dia.|But nobody gets home earlier: 2h50 a day.
Falta transporte.|It needs transit.
Mas falta sombra: 44° em Encosta.|But it needs shade: 44° in Hillside.
Árvore leva 8 anos.|A tree takes 8 years.
Mas 60 famílias de antes não moram mais aqui.|But 60 families from before no longer live here.
Com vaga protegida, elas voltam.|With protected housing, they come back.
1 família não pôde pagar o aluguel e foi embora.|1 family could not pay the rent and left.
2 famílias não puderam pagar o aluguel e foram embora.|2 families could not pay the rent and left.
1 família voltou para o bairro.|1 family came back.
2 famílias voltaram para o bairro.|2 families came back.
1 família mudou para moradia protegida.|1 family moved into protected housing.
2 famílias mudaram para moradia protegida.|2 families moved into protected housing.
O bairro melhorou e 1 endereço recebeu aviso de aluguel.|The neighborhood got better and 1 address got a rent notice.
O bairro melhorou e 2 endereços receberam aviso de aluguel.|The neighborhood got better and 2 addresses got a rent notice.
Choveu a tarde inteira e ninguém subiu no telhado.|It rained all afternoon and nobody climbed onto a roof.
A água achou o caminho antigo, e quem morava aqui continua aqui.|The water found its old way, and the people who lived here still do.
É só garoa.|It is only garoa.
Condomínio-parque|Gated park
O rio corre limpo, o jardim está lindo e a portaria não conhece ninguém que morava aqui.|The river runs clean, the garden is lovely, and the front desk knows nobody who used to live here.
Cidade travada|Gridlock
A pista saiu antes de o ônibus chegar.|The road went before the bus came.
Tem fila até para ver o rio.|There is a line even to see the river.
O mesmo ônibus das cinco|The same five o'clock bus
Nada alaga mais.|Nothing floods anymore.
Todo mundo vê isso da janela do ônibus, por horas, igual a antes.|Everyone sees it from the bus window, for hours, same as before.
Estufa|Greenhouse
A água foi embora e a sombra não chegou.|The water left and the shade never came.
Árvore não aceita prazo de mandato.|Trees do not follow the election calendar.
Mais do mesmo|More of the same
Você disse sim para quase todo mundo.|You said yes to almost everyone.
Tem pista nova, vaga nova e torre nova.|There is a new road, new parking and a new tower.
É a cidade que você recebeu, com outra placa.|It is the city you were given, with a new sign.
A água voltou|The water came back
Vinte anos de obra e ainda tem sofá em cima da laje.|Twenty years of works and there is still a sofa up on the roof.
O rio não leu o projeto.|The river did not read the plan.
Sem mandato|Out of office
A apuração acabou cedo.|The count ended early.
Quem ganhou já mandou trocar a placa.|The winner has already had the sign changed.
Depois de 1 ano|After 1 year
Depois de 20 anos|After 20 years
Casas alagadas|Flooded homes
Famílias fora|Families gone
Tempo por dia|Time per day
Região mais quente|Hottest region
Bichos|Animals
Propostas aceitas|Proposals accepted
Bônus soltos|Bonuses set loose
Três córregos no cano e o leito antigo do rio, antes de ser retificado.|Three piped streams and the river's old bed, before it was straightened.
As linhas são a altura.|The lines show height.
Verde tem folga, amarelo está no limite, vermelho sai este ano.|Green can afford it, yellow is at the limit, red leaves this year.
Azul é protegida.|Blue is protected.
Branco já saiu.|White has already left.
O chão numa tarde de verão.|The ground on a summer afternoon.
Azul e verde são frescos; laranja e vermelho passam de 43°.|Blue and green are cool; orange and red are above 43°.
Verde anda, amarelo aperta, vermelho parou.|Green moves, yellow is tight, red is stopped.
Azul é faixa de ônibus, branco é trilho.|Blue is a bus lane, white is tram.
Bichos: 0 de 7 voltaram|Animals: 0 of 7 are back
voltou.|is back.
Vira-lata|Street dog
Sapo|Toad
Garça|Heron
Sabiá|Thrush
Maritaca|Parakeet
Capivara|Capybara
Lontra|Otter
3 de 25 famílias em moradia protegida.|3 of 25 families in protected housing.
3 de 60 jardins de 3 anos perto de um córrego aberto.|3 of 60 gardens 3 years old near an open stream.
3 de 30 células abertas num mesmo córrego.|3 of 30 open cells on the same stream.
3 de 100 árvores crescidas fora dos bairros que já tinham.|3 of 100 grown trees outside the districts that already had them.
1 de 3 regiões com 30 árvores crescidas, sem contar as que já tinham.|1 of 3 regions with 30 grown trees, not counting the ones that already had them.
3 de 40 jardins na beira do rio grande.|3 of 40 gardens along the big river.
50% de 70% de um córrego aberto, com menos de 20 caçambas na rua.|50% of the 70% of a stream open, with fewer than 20 loads of rubble on the street.
Construtora|Builder
Mais uma pista na marginal|One more lane by the river
Pista nova dos dois lados do rio.|A new lane on both sides of the river.
O trânsito melhora até a inauguração.|Traffic improves until opening day.
A pista atraiu mais carros.|The lane drew more cars.
Secretaria de Obras|Public Works
Um piscinão|A giant storm tank
Um buraco de concreto que segura a chuva.|A concrete hole that holds the rain.
Funciona.|It works.
Ocupa o quarteirão e não resolve a causa.|It takes up the block and does not fix the cause.
O piscinão ficou pronto.|The storm tank is finished.
Tem mosquito.|It has mosquitoes.
Incorporadora|Developer
Reserva do Parque, 4 suítes|Park Reserve, 4 suites
Uma torre ao lado do verde que você plantou.|A tower beside the green you planted.
O anúncio já agradece.|The ad already says thanks.
A torre encheu, e o aluguel em volta subiu.|The tower filled up, and rent around it rose.
Associação comercial|Chamber of commerce
Vagas no lugar do canteiro|Parking instead of flower beds
Vinte células de jardim viram estacionamento.|Twenty garden cells become parking.
Cliente não anda a pé.|Customers do not walk.
O estacionamento está vazio às terças.|The parking lot is empty on Tuesdays.
Empresa de entregas|Delivery company
Centro de distribuição|Distribution center
Três galpões e entrega em uma hora.|Three warehouses and delivery within the hour.
As vans passam pela sua rua.|The vans go down your street.
As vans chegaram antes do asfalto secar.|The vans arrived before the asphalt dried.
Companhia de luz|Power company
Poda preventiva|Preventive pruning
A copa encosta no fio.|The branches touch the wires.
Enterrar o fio custa caro, a serra já está paga.|Burying the wires is expensive; the saw is already paid for.
Sobraram os troncos.|Only the trunks are left.
Abaixo-assinado|Petition
Tampar o córrego|Cover the stream
O rio aberto cheira.|The open river smells.
O encanado também, mas ninguém vê.|So does the piped one, but nobody sees it.
O córrego voltou para o cano.|The stream went back into the pipe.
Fundo imobiliário|Property fund
Comprar os prédios vazios|Buy the empty buildings
Três prédios parados por um bom preço.|Three idle buildings for a good price.
Eles continuam parados, mas com dono novo.|They stay idle, under a new owner.
Os prédios seguem vazios, agora com tapume.|The buildings are still empty, now with hoarding.
Recusada.|Refused.
Alguém vai lembrar disso na eleição.|Someone will remember that at the election.
Trabalha gente aqui.|People work here.
Condomínio novo, vendido na planta.|New condo, sold off the plan.
Centro de distribuição.|Distribution center.
Tem contrato de 30 anos.|It has a 30-year lease.
Prédio vazio, vendido a um fundo.|Empty building, sold to a fund.
Não está mais à sua disposição.|It is no longer yours to use.
Faixa de ônibus só em rua ou avenida.|Bus lanes only go on streets or avenues.
Embaixo do Elevado só cabem os pilares.|Under the Viaduct there is only room for the pillars.
Use a rua do lado.|Use the next street.
O trilho passa aqui.|The tram runs here.
Aqui já tem faixa.|There is already a lane here.
O ônibus sai do congestionamento.|The bus gets out of the jam.
O carro perde uma pista.|Cars lose a lane.
O trilho corre em rua ou avenida.|The tram runs on streets or avenues.
Já tem trilho nesta rua.|This street already has a tram.
Os pilares do Elevado estão no caminho.|The Viaduct pillars are in the way.
Tem jardim no caminho do trilho.|There is a garden in the way of the tram.
Esta rua não atravessa a região inteira.|This street does not cross the whole region.
Atravessa a região e emenda com o trecho vizinho.|Crosses the region and joins the next stretch.
Pronto em 3 anos.|Ready in 3 years.
Um trecho do Elevado.|A piece of the Viaduct.
Sem ele, a pista toda fecha.|Without it, the whole road closes.
A pista já está fechada.|The road is already closed.
Embaixo do Elevado não bate sol.|No sun reaches under the Viaduct.
Nada cresce.|Nothing grows.
Mora gente aqui.|People live here.
A muda vai na calçada.|The sapling goes on the sidewalk.
Tem um prédio aqui.|There is a building here.
Árvore crescida.|A grown tree.
Dá sombra inteira.|It gives full shade.
Muda de 1 ano.|Sapling, 1 year old.
Muda de 2 anos.|Sapling, 2 years old.
Sombra inteira aos 8.|Full shade at 8.
O piscinão.|The storm tank.
Segura a chuva, e só.|It holds the rain, and that is all.
Aqui é água.|This is water.
Uma muda em terra boa.|A sapling in good soil.
Sombra inteira em 8 anos.|Full shade in 8 years.
Uma muda na calçada.|A sapling on the pavement.
Uma em cada quatro morre cedo.|One in four dies young.
9 caçambas aqui.|9 loads here.
O caminhão leva até 8.|The truck takes up to 8.
Não há entulho aqui.|There is no rubble here.
Não há prédio para reformar.|There is no building to convert.
Já é moradia protegida.|Already protected housing.
Já tem gente morando.|People already live here.
Garagem não tem janela.|A garage has no windows.
Só dá para derrubar.|It can only be demolished.
Galpão parado.|Idle warehouse.
Edifício-garagem.|Parking garage.
Prédio vazio.|Empty building.
Vira moradia para 9 famílias, com aluguel protegido.|Becomes homes for 9 families, with protected rent.
Não há prédio aqui.|There is no building here.
Casa com gente não se derruba.|You do not demolish a home with people in it.
Ninguém mora.|Nobody lives here.
Deixa 9 caçambas de entulho.|Leaves 9 loads of rubble.
Galpão parado no caminho.|An idle warehouse is in the way.
Edifício-garagem no caminho.|A parking garage is in the way.
Prédio vazio no caminho.|An empty building is in the way.
Dá para derrubar.|It can be demolished.
O rio grande, numa calha de concreto.|The big river, in a concrete channel.
Solte as margens dele.|Free its banks.
Aqui a chuva já entra no chão.|Rain already soaks in here.
A chuva passa a entrar no chão.|Rain will soak into the ground.
Aqui o rio já está aberto.|The river is already open here.
Este já corre a céu aberto.|This one already runs in the open.
Os enterrados são os córregos.|The buried ones are the streams.
O córrego não passa aqui embaixo.|The stream does not run under here.
O córrego está neste ponto, dentro do cano.|The stream is right here, inside the pipe.
Trem|Train
Metrô|Metro
Trens|Trains
Pane nos trilhos|Rail breakdown
Trem fora de serviço.|Train out of service.
Metrô fora de serviço.|Metro out of service.
Conserte na janela Trens.|Repair it in the Trains window.
O trem e o metrô já estão parados.|The train and the metro are already stopped.
Até ele ficou sem serviço.|Even he is out of work.
Zé Faísca|Joe Sparks
Maquinista de pane|Breakdown driver
Eu avisei na escala, avisei no rádio e avisei no grupo.|I warned the depot, I warned the radio and I warned the group chat.
Agora desce todo mundo.|Now everybody off.
Para a linha mais perto do alvo: uma vez é pane, na outra é fogo, depois descarrila.|Stops the line nearest the target: first a breakdown, next a fire, then a derailment.
Clique no mapa: onde Zé Faísca deve agir?|Click the map: where should Joe Sparks go?
Quanto mais tempo sem revisão, pior a falha: primeiro pane, depois fogo, depois descarrilamento.|The longer without an overhaul, the worse the failure: first a breakdown, then a fire, then a derailment.
A linha fica parada até você consertar.|The line stays shut until you repair it.
Parada, tira 2 de apoio por ano.|While shut, it costs 2 support a year.
Se falhar, é pane.|If it fails, it breaks down.
Se falhar, é fogo.|If it fails, it catches fire.
Se falhar, descarrila.|If it fails, it derails.
Pane.|Breakdown.
Os passageiros foram andando pela via.|The passengers walked along the track.
Pegou fogo.|It caught fire.
Todo mundo saiu a tempo.|Everyone got out in time.
Descarrilou.|It derailed.
Muito susto, nenhum ferido.|A big scare, nobody hurt.
O trem parou por pane.|The train broke down.
O trem pegou fogo.|The train caught fire.
O trem descarrilou.|The train derailed.
O metrô parou por pane.|The metro broke down.
O metrô pegou fogo.|The metro caught fire.
O metrô descarrilou.|The metro derailed.
Revisão em dia.|Overhaul up to date.
Sem risco este ano.|No risk this year.
Mais 3 minutos por dia para a cidade.|3 more minutes a day for the city.
4 anos sem revisão.|4 years without an overhaul.
1 ano sem revisão.|1 year without an overhaul.
Risco este ano: 48%.|Risk this year: 48%.
Consertar: 6 obras|Repair: 6 works
Revisar: 10 obras|Overhaul: 10 works
A revisão deste ano já foi feita.|This year's overhaul is done.
A linha voltou.|The line is back.
Ninguém agradeceu, mas todo mundo embarcou.|Nobody said thanks, but everybody got on.
Trilho trocado, fio trocado, freio testado.|New rails, new wire, brakes tested.
Falhas nos trilhos|Rail failures`;
const EN = new Map(PARES.trim().split('\n').map(l => { const i = l.indexOf('|'); return [chave(l.slice(0, i)), l.slice(i + 1).replace(new RegExp(Object.values(REG).join('|'), 'g'), '@').replace(NUM, '#')]; }));
export const faltam = new Set();
function uma(s) { const q = EN.get(chave(s)); if (q == null) return null; const n = s.match(NUM) || [], r = s.match(RR) || []; let i = 0, j = 0; return q.replace(/#/g, () => n[i++] ?? '').replace(/@/g, () => REG[r[j++]] ?? ''); }
export function traduz(t) {
  const m = /^(\s*)([^]*?)(\s*)$/.exec(t), s = m[2]; if (/^\d+,\d°$/.test(s)) return m[1] + s.replace(',', '.') + m[3]; if (!/[a-zà-ú]{2}/i.test(s) || s === 'GAROA' || /^\d+h\d+$/.test(s)) return t;
  if (REG[s]) return m[1] + REG[s] + m[3]; const q = uma(s); if (q != null) return m[1] + q + m[3];
  const frases = s.split(/(?<=[.?!]) (?=\S)/); const r = frases.map(f => uma(f) ?? (() => { const p = f.split(/, |; /), e = p.map(x => /[a-zà-ú]{2}/i.test(x) ? uma(x) : x); if (p.length > 1 && e.every(x => x != null)) return e.join(', '); faltam.add(f); return f; })());
  return m[1] + r.join(' ') + m[3];
}
// ---------- na tela ----------
const guardado = () => { try { return localStorage.getItem('garoa-idioma'); } catch { return null; } };
export const idioma = typeof document === 'undefined' ? 'pt' : (/[?&]lang=(pt|en)/.exec(location.search)?.[1] || guardado() || (/^pt/i.test(navigator.language) ? 'pt' : 'en'));
export const tr = s => idioma === 'en' ? traduz(s) : s;
export function troca() { try { localStorage.setItem('garoa-idioma', idioma === 'en' ? 'pt' : 'en'); } catch { /* fica so ate recarregar */ } location.href = location.pathname; }
// tudo que aparece na pagina passa por aqui: o jogo escreve em portugues e o vigia troca antes de pintar
export function vigia(raiz) {
  if (idioma !== 'en') return; document.documentElement.lang = 'en'; document.title = traduz(document.title);
  const feito = new WeakMap(), no = t => { if (feito.get(t) === t.data || t.parentElement?.closest('[data-fixo],script,style')) return; const n = traduz(t.data); feito.set(t, n); if (n !== t.data) t.data = n; };
  const at = e => { for (const a of ['title', 'aria-label']) { const s = e.getAttribute?.(a); if (!s) continue; const k = 'en' + a.replace('-', ''); if (e.dataset[k] === s) continue; const n = traduz(s); e.dataset[k] = n; if (n !== s) e.setAttribute(a, n); } };
  const tudo = e => { if (e.nodeType === 3) return no(e); if (e.nodeType !== 1) return; at(e); for (const c of e.childNodes) tudo(c); }; tudo(raiz);
  new MutationObserver(l => { for (const m of l) m.type === 'childList' ? m.addedNodes.forEach(tudo) : m.type === 'attributes' ? at(m.target) : no(m.target); }).observe(raiz, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['title', 'aria-label'] });
}
