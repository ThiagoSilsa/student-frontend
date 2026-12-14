import { afterAll } from 'vitest'

/**
 * O `setTimeout` de verdade, guardado antes de qualquer teste ligar os timers
 * falsos. Com eles ligados e esquecidos, a espera do `afterAll` nunca voltaria.
 */
const realSetTimeout = globalThis.setTimeout

/**
 * Deixa disparar os timers de atraso zero que o último teste do arquivo deixou
 * para trás, antes de o vitest desmontar o DOM do ambiente de teste.
 *
 * O TanStack Query entrega cada atualização de estado ao React num
 * `setTimeout(0)`, e dezenas de arquivos de teste terminam com um timer assim
 * ainda pendente. Nos testes do meio ele dispara durante o teste seguinte, com
 * o DOM ainda de pé. No último, num runner carregado, ele disparava depois da
 * desmontagem, o `react-dom` procurava o `window` que já não existia, e o
 * vitest reprovava a suíte com um erro não tratado, com todos os testes
 * passando (crm-frontend#753).
 *
 * Um timer de atraso zero criado agora dispara depois dos que já estavam na
 * fila, então uma volta cobre todos esses. Não cobre timer com atraso maior nem
 * a notificação de uma mutation que só termina depois desta volta: para isso, o
 * teste espera o estado final, como os de hooks de mutation. Não é uma espera
 * fixa: nenhum teste passa a depender de tempo.
 */
afterAll(async () => {
  await new Promise<void>((resolve) => realSetTimeout(resolve, 0))
})
