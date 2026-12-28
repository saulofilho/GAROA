// O tutorial acontece na cidade de verdade, na regiao do Elevado. Cada passo espera o jogador fazer.
// n: quantas obras do verbo; alvo: o botao que pisca; ok: quando o passo nao e uma obra
export const PASSOS = [
  { titulo: 'Primeira vez aqui?', texto: 'Esta cidade já vem pronta, quente e alagando. Você ganha tirando coisas dela.', sim: 'Aprender jogando' },
  { titulo: 'Por que alaga?', texto: 'Seis córregos correm dentro de canos, embaixo da rua. Segure O chão para ver.', alvo: '#escuta', ok: q => q.ouviu },
  { titulo: 'Chegue perto', texto: 'Clique no Elevado, no meio da cidade.', ok: q => q.noMeio },
  { titulo: 'Abra o córrego', texto: 'Escolha Abrir rio e clique em 3 pontos do pontilhado azul.', verbo: 'abrir', n: 3 },
  { titulo: 'Quebre o asfalto', texto: 'Escolha Quebrar e arraste sobre o cimento, perto do rio. Bastam 5 pedaços.', verbo: 'quebrar', n: 5 },
  { titulo: 'Plante sombra', texto: 'Escolha Plantar e ponha 3 mudas. Elas levam 8 anos para crescer, então comece cedo.', verbo: 'plantar', n: 3 },
  { titulo: 'Guarde lugar para quem mora aqui', texto: 'Bairro melhor fica mais caro. Escolha Reformar e clique no prédio que pisca: ele vira moradia de aluguel protegido.', verbo: 'reformar', n: 1 },
  { titulo: 'Dê espaço ao ônibus', texto: 'Escolha Faixa de ônibus e pinte 2 trechos de rua.', verbo: 'faixa', n: 2 },
  { titulo: 'Faça chover', texto: 'Cada chuva fecha um ano. Aperte Fazer chover e só olhe.', alvo: '#chove', ok: q => q.choveu },
  { titulo: 'Quatro números decidem', texto: 'A garoa chega com até 5 casas alagadas, até 71 famílias fora, viagem mais curta que 2h57 e nenhuma região acima de 43,5°. Você tem 20 anos e quatro eleições.', sim: 'Entendi' },
];
