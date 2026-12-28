// O tutorial acontece na cidade de verdade, no Centro, com o tempo parado. Cada passo espera o jogador fazer.
// n: quantas obras do verbo; alvo: o botao que pisca; ok: quando o passo nao e uma obra; solta: o tempo corre
export const PASSOS = [
  { titulo: 'Primeira vez aqui?', texto: 'Você assumiu a prefeitura hoje. A cidade já alaga, já ferve e já tem rato. O tempo corre, e tudo piora sozinho.', sim: 'Aprender jogando' },
  { titulo: 'Por que alaga?', texto: 'Há córregos correndo dentro de canos, embaixo da rua. Segure O chão para ver.', alvo: '#escuta', ok: q => q.ouviu },
  { titulo: 'Chegue perto', texto: 'Clique no Centrão.', ok: q => q.noMeio },
  { titulo: 'Abra o córrego', texto: 'Escolha Abrir rio e clique em 2 pontos do pontilhado azul. Se não houver um por perto, arraste o mapa com a Mão.', verbo: 'abrir', n: 2 },
  { titulo: 'Quebre o asfalto', texto: 'Escolha Quebrar e clique em 2 pedaços de cimento. A chuva passa a entrar no chão.', verbo: 'quebrar', n: 2 },
  { titulo: 'Guarde lugar para quem mora aqui', texto: 'Bairro melhor fica mais caro. Escolha Reformar e clique no prédio que pisca: ele vira moradia de aluguel protegido.', verbo: 'reformar', n: 1 },
  { titulo: 'Acenda a rua', texto: 'Rua escura chama assalto. Escolha Iluminar e clique em 2 ruas sem ponto amarelo.', verbo: 'iluminar', n: 2 },
  { titulo: 'Solte o tempo', texto: 'Aperte 1× e deixe o mês passar. Vem chuva por aí. A barra de espaço para o tempo quando você quiser.', alvo: '[data-vel="1"]', ok: q => q.virou, solta: true },
  { titulo: 'Agora é com você', texto: 'A garoa volta se as cinco metas do alto estiverem verdes no fim de 8 anos. Até lá, os vereadores roubam, o dinheiro acaba e há uma eleição no meio. Quando aparecer uma moto num aro vermelho, clique nela.', sim: 'Entendi', solta: true },
];
