/**
 * Guardas de catálogo de tradução.
 *
 * Duas classes de defeito que passam por `tsc`, `lint` e por qualquer teste de
 * componente, porque nenhuma delas quebra a execução:
 *
 * 1. **Chave repetida dentro do mesmo objeto.** O `JSON.parse` mantém a última
 *    e descarta a anterior sem avisar; se a segunda tem o mesmo conteúdo, o
 *    arquivo fica com uma chave morta e ninguém vê. (Nasceu de um caso real: um
 *    segundo objeto `calendar` sombreou `dayTasks`/`noTasks`, e o rótulo
 *    acessível passou a renderizar a chave crua.)
 * 2. **Placeholder sem valor.** Uma chave com `{{...}}` chamada sem parâmetros
 *    renderiza o literal na tela. (Nasceu de um caso real: `{{count}} unidades`
 *    no seletor de unidades da Home.)
 *
 * A leitura é do **texto** dos arquivos: o `JSON.parse` não enxerga a chave
 * repetida, e é justamente ele que esconde o defeito.
 */

/**
 * Chaves repetidas dentro de um objeto do JSON, com a linha de cada repetição.
 *
 * Varredura com um tokenizador mínimo — strings e os caracteres estruturais —
 * porque a chave é a única string que aparece seguida de `:`. Uma pilha de
 * conjuntos acompanha o objeto em vigor; repetição **entre** objetos diferentes
 * é legítima (o mesmo `"title"` em dois cards) e não conta.
 *
 * @param text Conteúdo cru do arquivo JSON.
 * @returns Descrição de cada repetição; vazio quando não há nenhuma.
 */
export function findDuplicateKeys(text: string): string[] {
  const duplicates: string[] = []
  const frames: Array<Set<string> | null> = []
  let index = 0

  while (index < text.length) {
    const char = text[index]

    if (char === '{') {
      frames.push(new Set())
    } else if (char === '[') {
      // Array não tem chave; a moldura vazia só mantém a pilha balanceada.
      frames.push(null)
    } else if (char === '}' || char === ']') {
      frames.pop()
    } else if (char === '"') {
      const start = index
      index++

      while (index < text.length && text[index] !== '"') {
        index += text[index] === '\\' ? 2 : 1
      }

      const key = text.slice(start + 1, index)
      const frame = frames[frames.length - 1]

      let next = index + 1
      while (next < text.length && /\s/.test(text[next])) next++

      if (frame && text[next] === ':') {
        if (frame.has(key)) {
          duplicates.push(`"${key}" (linha ${text.slice(0, start).split('\n').length})`)
        }
        frame.add(key)
      }
    }

    index++
  }

  return duplicates
}

/**
 * Placeholders de **interpolação do i18next** num texto de tradução.
 *
 * A distinção importa, e por isso não é todo `{{...}}` que conta: o mesmo
 * catálogo guarda textos com variável de **modelo de mensagem** —
 * `{{UNIT}}`, `{{LEAD_NAME}}`, `{{NEXT_BUSINESS_DAY}}` —, que é conteúdo
 * literal, mostrado como está no preview e no editor de modelos. Interpolação
 * do i18next é minúscula/camelCase (`{{count}}`, `{{date}}`), e é só ela que
 * exige valor na chamada.
 *
 * @param value Texto do catálogo.
 * @returns Os nomes das interpolações; vazio quando não há nenhuma.
 */
export function findPlaceholders(value: string): string[] {
  return [...value.matchAll(/\{\{\s*([^}]+?)\s*\}\}/g)]
    .map((match) => match[1])
    .filter((name) => /^[a-z][a-zA-Z0-9]*$/.test(name))
}

/** Uma chamada de tradução sem parâmetros, achada no código. */
export interface PlaceholderCallSite {
  /** Chave pedida, como aparece no código. */
  key: string
  /** Namespaces declarados no arquivo da chamada (`useTranslation('ns')`). */
  namespaces: string[]
  /** Onde a chamada está, para o relatório. */
  file: string
  line: number
}

/**
 * Chamadas `t('chave')` **sem** segundo argumento.
 *
 * Só as de string literal: chave montada por template (`t(\`period.${option}\`)`)
 * não é resolvível na leitura, e inventar um valor aqui daria falso positivo.
 *
 * @param text Conteúdo cru do arquivo de código.
 * @returns As chamadas achadas, com o namespace declarado no arquivo.
 */
export function findCallsWithoutParams(text: string): PlaceholderCallSite[] {
  const namespaces = [...text.matchAll(/useTranslation\(\s*'([^']+)'/g)].map((match) => match[1])
  const calls: PlaceholderCallSite[] = []

  for (const match of text.matchAll(/\bt\(\s*'([^']+)'\s*\)/g)) {
    calls.push({
      key: match[1],
      namespaces,
      line: text.slice(0, match.index).split('\n').length,
      // Preenchido por quem chama, que conhece o caminho do arquivo.
      file: '',
    })
  }

  return calls
}

/**
 * Resolve o texto de uma chave no catálogo em memória.
 *
 * @param resource Conteúdo do namespace no idioma.
 * @param key Chave com pontos (`filters.selected-units`).
 * @returns O texto, quando a chave existe e é string; `null` fora disso.
 */
export function readTranslation(resource: unknown, key: string): string | null {
  const value = key
    .split('.')
    .reduce<unknown>(
      (current, part) =>
        typeof current === 'object' && current !== null
          ? (current as Record<string, unknown>)[part]
          : undefined,
      resource,
    )

  return typeof value === 'string' ? value : null
}
