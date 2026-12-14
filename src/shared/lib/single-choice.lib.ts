/**
 * Padrão global dos controles de escolha do CRM.
 *
 * **Uma opção só não é escolha.** Mexer no controle devolve o mesmo recorte, e
 * deixá-lo ativo convida a um clique que não faz nada. Nesse caso ele fica
 * travado no valor único.
 *
 * A trava usa `disabled` de verdade, e não só um estilo: é o que impede o foco
 * pelo teclado e o que faz o leitor de tela anunciar o campo como indisponível.
 *
 * O que ela **não** usa é o esmaecimento padrão do `disabled`. Um campo
 * desabilitado por falta de permissão some de propósito; este aqui continua
 * sendo a única forma de ler qual é o recorte em vigor, e a 50% de opacidade o
 * nome da unidade fica difícil de ler. Daí `disabled:opacity-100` com um fundo
 * discreto: inerte ao toque, legível aos olhos.
 *
 * ## Travar exige que o estado exibido já seja verdadeiro
 *
 * É a parte que se perde ao copiar o padrão de um controle para outro, e ela
 * decide o que `isSingleChoice` pode responder em cada caso.
 *
 * Num **filtro**, nada selecionado significa "todos", então o controle travado
 * já diz a verdade sem escrever valor nenhum — e por isso `select-filter` e
 * `unit-multi-select` travam também com a lista vazia, mostrando o nome da
 * opção única quando ela existe.
 *
 * Num **campo de formulário**, o valor é submetido e vazio é inválido. Ali a
 * trava só é honesta depois de o valor único ser adotado, e com a lista vazia
 * não é honesta de jeito nenhum: não há o que adotar, e o campo bloqueado no
 * vazio nunca fica válido. `MultiSelect` trata os dois casos por conta própria
 * em vez de chamar `isSingleChoice`, porque a resposta dele é outra.
 *
 * ## Uma opção só nem sempre é o recorte inteiro
 *
 * A conta pressupõe que as opções cobrem todas as linhas, e aí "todos" e a
 * opção única dão o mesmo resultado. Nem todo filtro é assim. Na origem de
 * marketing (UTM) dos Contatos, o lead que chegou sem origem não cai em opção
 * nenhuma: com uma origem só cadastrada, escolhê-la ainda tira da tela os
 * leads sem origem. Travar ali mostraria a origem como recorte em vigor quando
 * não é, e tiraria a escolha. Esse filtro passa `lockSingleOption={false}` ao
 * `select-filter`.
 *
 * A unidade dos Contatos depende de quem olha. Quem é recortado pelas próprias
 * unidades só vê lead que tem unidade, e para ele a trava vale. O ADMIN vê a
 * empresa inteira, inclusive o lead que ainda não tem unidade, e para ele a
 * unidade única também recorta.
 */

/** Classes que travam o controle sem apagá-lo. */
export const SINGLE_CHOICE_CLASSES =
  'disabled:opacity-100 disabled:bg-muted/40 disabled:text-foreground'

/**
 * Diz se um **filtro** deve ficar travado por não haver escolha a fazer.
 *
 * Vale para controle cujo estado vazio já significa alguma coisa — "todos", nos
 * filtros do CRM. Campo de formulário não usa esta conta: ver a seção acima.
 *
 * @param optionCount Quantidade de opções oferecidas.
 * @returns `true` quando não há escolha a fazer.
 */
export function isSingleChoice(optionCount: number): boolean {
  return optionCount <= 1
}
