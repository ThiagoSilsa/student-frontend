/**
 * Quanto a chegada do login leva inteira: a barra lateral desliza da esquerda
 * e os blocos da página sobem um depois do outro. Passado isso, as classes
 * saem, e o que montar depois (outra página, um bloco que carregou tarde)
 * entra sem animação.
 */
export const LOGIN_ARRIVAL_MS = 1400

/*
  Classes da chegada, aplicadas no contêiner do layout e mirando por seletor
  a barra lateral e os filhos diretos da `PageLayout`. Assim a página não
  precisa saber que veio do login, e qualquer uma que use a `PageLayout` sobe
  em cascata. Escritas por inteiro porque o Tailwind só gera a classe que
  encontra literal no código.

  O ponto de partida vem de `starting:` (`@starting-style`): o elemento nasce
  fora do lugar e a transição o traz. Vale também para o bloco que monta no
  meio da chegada, como o painel que substitui o esqueleto quando os dados
  chegam; sem isso ele apareceria pronto antes dos de cima. Transição, e não
  animação por quadros-chave, porque o CSS do projeto não tem os quadros-chave
  de entrada.

  Os blocos entram 80ms um depois do outro, a partir de 320ms, e do sexto em
  diante juntos: numa Home comprida, a cascata inteira passaria do segundo.

  A transição da barra repete as do próprio contêiner (`left`, `right` e
  `width`, em 200ms), porque a regra daqui vence a dele enquanto vale: sem
  elas, recolher a barra logo depois de entrar seria um salto.

  `motion-safe` deixa quem pediu menos movimento ao sistema com a troca
  simples.
*/
export const LOGIN_ARRIVAL_CLASSES = [
  'motion-safe:[&_[data-slot=sidebar-container]]:starting:-translate-x-full',
  'motion-safe:[&_[data-slot=sidebar-container]]:[transition:left_200ms_linear,right_200ms_linear,width_200ms_linear,translate_560ms_cubic-bezier(.2,.8,.2,1)_160ms]',
  'motion-safe:[&_[data-slot=page-layout]>*]:starting:translate-y-4',
  'motion-safe:[&_[data-slot=page-layout]>*]:starting:opacity-0',
  'motion-safe:[&_[data-slot=page-layout]>*]:[transition:opacity_420ms_ease,translate_560ms_cubic-bezier(.2,.8,.2,1)]',
  'motion-safe:[&_[data-slot=page-layout]>*:nth-child(1)]:delay-[320ms]',
  'motion-safe:[&_[data-slot=page-layout]>*:nth-child(2)]:delay-[400ms]',
  'motion-safe:[&_[data-slot=page-layout]>*:nth-child(3)]:delay-[480ms]',
  'motion-safe:[&_[data-slot=page-layout]>*:nth-child(4)]:delay-[560ms]',
  'motion-safe:[&_[data-slot=page-layout]>*:nth-child(5)]:delay-[640ms]',
  'motion-safe:[&_[data-slot=page-layout]>*:nth-child(n+6)]:delay-[720ms]',
].join(' ')
