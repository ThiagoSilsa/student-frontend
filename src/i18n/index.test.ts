// Vitest
import { describe, expect, it } from 'vitest'

// Guardas de catálogo
import {
  findCallsWithoutParams,
  findDuplicateKeys,
  findPlaceholders,
  readTranslation,
} from './locale-guards.lib'

// i18n
import i18n from './index'

/**
 * Guarda de registro dos arquivos de tradução.
 *
 * Um namespace some do `index.ts` sem que nada acuse: o i18next devolve a
 * própria chave quando não encontra o namespace, então `tsc`, `lint` e os
 * testes de componente seguem verdes enquanto a tela mostra `page.title`.
 * Foi assim que a aba de Disparos ficou inteira em chaves cruas — as cinco
 * linhas do registro se perderam numa resolução de conflito.
 *
 * A conferência é por **conteúdo**, e não por caminho: o nome do namespace
 * não é derivável do diretório (`work-schedule-editor` → `workSchedule`,
 * `demo-session-banner` → `demoSession`), e uma regra de
 * nome seria mais frágil que o defeito que ela evita.
 */
describe('registro dos arquivos de tradução', () => {
  const files = import.meta.glob(['/src/**/i18n/*.json', '/src/**/i18n/*/*.json'], {
    eager: true,
    import: 'default',
  })

  /** Arquivos de um idioma, como pares `[caminho, conteúdo]`. */
  const filesOf = (language: string) =>
    Object.entries(files).filter(([path]) => path.endsWith(`/${language}.json`))

  /** Bundles que o i18next tem em memória para o idioma. */
  const bundlesOf = (language: string) =>
    Object.values(i18n.store.data[language] ?? {}) as Record<string, unknown>[]

  /**
   * O arquivo é o bundle de um namespace, ou uma parte dele: uma feature pode
   * dividir o catálogo em `i18n/<assunto>/` e juntar as partes no namespace.
   *
   * As regras da parte:
   * - Cada chave do arquivo tem de estar no bundle com o mesmo objeto, o que
   *   também acusa a chave que outro arquivo do namespace sobrescreveu.
   * - A seção juntada de duas partes (o `privacy` das Configurações) não é o
   *   objeto de nenhuma delas. Nela a comparação desce um nível: a seção da
   *   parte tem de ter ao menos uma subseção, e cada uma tem de ser um objeto,
   *   o mesmo do bundle.
   * - Nesse nível, um texto solto não conta. Assim uma cópia esquecida do
   *   catálogo, com textos iguais aos do bundle, não passa por registrada.
   * - Uma seção vazia (`{ "privacy": {} }`) também não passa.
   * - O arquivo tem de ter ao menos uma seção: um arquivo esquecido só com
   *   textos iguais aos de um bundle, ou o arquivo vazio, não passa por
   *   registrado.
   */
  const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null

  /**
   * A seção da parte é a do bundle, ou tem ao menos uma subseção e cada uma é
   * o mesmo objeto do bundle.
   */
  const isSectionOf = (section: unknown, value: unknown) => {
    if (section === value) return true
    if (!isObject(section) || !isObject(value)) return false

    const subsections = Object.entries(value)
    return (
      subsections.length > 0 &&
      subsections.every(([key, subsection]) => isObject(subsection) && section[key] === subsection)
    )
  }

  const isRegistered = (bundles: Record<string, unknown>[], content: unknown) => {
    const entries = Object.entries(content as Record<string, unknown>)
    const isPart = entries.length > 0 && entries.some(([, value]) => isObject(value))

    return bundles.some(
      (bundle) =>
        bundle === content ||
        (isPart && entries.every(([key, value]) => isSectionOf(bundle[key], value))),
    )
  }

  it.each(['pt', 'en'])('todo arquivo de tradução em %s está registrado', (language) => {
    const bundles = bundlesOf(language)

    const orphans = filesOf(language)
      .filter(([, content]) => !isRegistered(bundles, content))
      .map(([path]) => path)

    // O caminho do órfão vai na mensagem: sem ele o retorno é só "1 !== 0" e
    // quem lê tem de sair procurando qual arquivo ficou de fora.
    expect(
      orphans,
      `não registrados em src/i18n/index.ts nem em src/i18n/widgets.ts:\n${orphans.join('\n')}`,
    ).toEqual([])
  })

  it('pt e en registram exatamente os mesmos namespaces', () => {
    // Registrar num idioma só não quebra a tela — o `fallbackLng` cobre. Quebra
    // o outro idioma, em silêncio, pelo mesmo descuido do registro faltando.
    expect(Object.keys(i18n.store.data.pt ?? {}).sort()).toEqual(
      Object.keys(i18n.store.data.en ?? {}).sort(),
    )
  })
})

/** Todo catálogo de tradução, como pares `[caminho, conteúdo cru]`. */
const rawLocales = import.meta.glob(
  ['/src/**/i18n/*.json', '/src/**/i18n/*/*.json', '/src/i18n/locales/*/*.json'],
  {
    eager: true,
    query: '?raw',
    import: 'default',
  },
)

/**
 * Guarda de chave repetida.
 *
 * O `JSON.parse` mantém a última e descarta a anterior **sem avisar**: um
 * segundo objeto `calendar` sombreou `dayTasks`/`noTasks` e o rótulo acessível
 * passou a renderizar a chave crua — com `tsc`, `lint` e os testes de
 * componente todos verdes. A conferência é sobre o texto, que é onde a
 * repetição ainda existe.
 */
describe('catálogo de tradução — chave repetida', () => {
  it('nenhum arquivo repete uma chave dentro do mesmo objeto', () => {
    const duplicates = Object.entries(rawLocales).flatMap(([path, text]) =>
      findDuplicateKeys(text).map((duplicate) => `${path}: ${duplicate}`),
    )

    expect(
      duplicates,
      `a última chave vence e a primeira vira chave morta:\n${duplicates.join('\n')}`,
    ).toEqual([])
  })
})

/** Todo o código da aplicação, como pares `[caminho, conteúdo cru]`. */
const rawSources = import.meta.glob('/src/**/*.{ts,tsx}', {
  eager: true,
  query: '?raw',
  import: 'default',
})

/**
 * Guarda de placeholder sem valor.
 *
 * Uma chave com `{{...}}` chamada sem parâmetros renderiza o **literal** na
 * tela: foi assim que o seletor de unidades da Home exibiu `{{count}} unidades`
 * por semanas, com o nome da chave nunca aparecendo em lugar nenhum. Os testes
 * de componente não pegam porque eles mockam o `t`.
 *
 * Arquivo de teste fica de fora: ali a chamada é asserção, não tela.
 */
describe('catálogo de tradução — placeholder sem valor', () => {
  it('nenhuma chamada sem parâmetros resolve para um texto com placeholder', () => {
    const violations: string[] = []

    for (const [path, text] of Object.entries(rawSources)) {
      /*
        `routeTree.gen.ts` é gerado e não vem como texto pelo glob; e arquivo de
        teste chama `t` como asserção, não como tela.
      */
      if (typeof text !== 'string' || /\/\.test\.tsx?$/.test(path)) continue

      for (const call of findCallsWithoutParams(text)) {
        const namespaces = call.namespaces.length > 0 ? call.namespaces : ['common']

        for (const language of ['pt', 'en']) {
          for (const namespace of namespaces) {
            const value = readTranslation(i18n.store.data[language]?.[namespace], call.key)

            if (value && findPlaceholders(value).length > 0) {
              violations.push(`${path}:${call.line}  ${language}/${namespace} → ${value}`)
            }
          }
        }
      }
    }

    expect(
      violations,
      `chamada sem parâmetros que renderiza o placeholder:\n${violations.join('\n')}`,
    ).toEqual([])
  })
})

/**
 * Tradução vazia de propósito renderiza vazio. O padrão do i18next 27 trata o
 * `""` como ausente e devolve a chave, que apareceria crua na tela.
 */
describe('tradução vazia', () => {
  it.each(['pt', 'en'])('em %s, a chave com valor vazio devolve texto vazio', (language) => {
    i18n.addResource(language, 'common', 'test-empty-value', '')
    const translate = i18n.getFixedT(language, 'common')

    expect(translate('test-empty-value')).toBe('')
  })
})
