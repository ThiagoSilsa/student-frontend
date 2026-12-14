import { describe, expect, it } from 'vitest'

/*
  **Dois relógios, e só dois.**

  A **âncora** (`anchorDemoClock`/`demoNow`) data a semeadura: o mundo nasce fresco,
  datado pelo instante do carregamento. O **relógio real** (`realNowIso`) data a
  escrita da sessão: o que o apresentador acabou de fazer precisa aparecer como
  "agora", e não como a hora do carregamento.

  Duas regras caem nesta varredura de texto, como nas guardas irmãs:

  - nenhum mock cria o próprio `new Date().toISOString()` — a escrita tem um dono
    só, e é o que faz a separação dos relógios ser conferível;
  - só as **semeaduras** chamam `anchorDemoClock()`, e sempre sem argumento: uma
    tela que ancore por conta própria move o mundo por baixo das outras (a âncora é
    da semeadura, e só dela — glossário e ADR 0001 do CRM, §6).

  A lista de semeaduras é fechada de propósito: um `anchorDemoClock()` novo passa a
  ser uma decisão, não um detalhe.
*/

/** Um relógio local numa semente: quem cria o seu esconde a regra. */
const RELOGIO_LOCAL = /new Date\(\)\.toISOString\(\)/

/** O dono do helper — o único arquivo que pode criar o instante real. */
const DONO_DO_RELOGIO = '/src/shared/mocks/mock-date.lib.ts'

/**
 * Quem ancora o mundo: as semeaduras das features. Vazia até a primeira
 * semeadura (fase F2 do plano); cada uma entra aqui por decisão.
 */
const SEMEADURAS: string[] = []

/**
 * As sementes do mundo demo: libs e stores de mock de cada feature, do
 * mecanismo (com o catálogo e o aluno demo, em subpastas) e as rotas do app.
 */
const SEED_SOURCES = import.meta.glob(
  ['/src/features/**/{mock,lib}/*.ts', '/src/shared/mocks/**/*.ts', '/src/app/mocks/*.ts'],
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
)

/**
 * O código sem os comentários — **preservando as linhas**.
 *
 * A varredura é do que a semente **faz**: o docblock de quem separou os relógios
 * cita `new Date().toISOString()` de propósito, e a guarda não pode acusar a
 * própria lição. O comentário vira espaço (e não desaparece) para o número da linha
 * da acusação ser o **do arquivo** — uma falha que aponta para a linha errada custa
 * a mesma descoberta que uma falha genérica (ticket 21).
 *
 * @param source - O arquivo como está no disco.
 * @returns O mesmo arquivo, com os comentários em branco.
 */
function withoutComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, '')
}

/** Caminhos varridos, sem os arquivos de teste. */
function seedPaths(): string[] {
  return Object.keys(SEED_SOURCES).filter((path) => !path.includes('.test.'))
}

describe('o relógio do mundo demo', () => {
  it('o helper da escrita é o único lugar que cria o instante real', () => {
    const paths = seedPaths()

    // Um glob quebrado devolveria nada, e a guarda passaria vazia.
    expect(paths.length).toBeGreaterThan(5)

    const achados: string[] = []

    for (const path of paths) {
      if (path === DONO_DO_RELOGIO) continue

      const content = SEED_SOURCES[path]
      if (typeof content !== 'string') continue

      const line = withoutComments(content)
        .split('\n')
        .find((text) => RELOGIO_LOCAL.test(text))
      if (line) achados.push(`${path}: ${line.trim()}`)
    }

    expect(achados).toEqual([])
  })

  it('o dono do relógio é um só, e ele exporta o helper', () => {
    const dono = SEED_SOURCES[DONO_DO_RELOGIO]
    expect(typeof dono).toBe('string')

    const ocorrencias = withoutComments(dono)
      .split('\n')
      .filter((text) => RELOGIO_LOCAL.test(text))

    // Uma só: dentro do `realNowIso`.
    expect(ocorrencias).toHaveLength(1)
  })

  it('só a semeadura ancora o mundo', () => {
    const ancoradores = seedPaths()
      .filter((path) => {
        // O dono do helper é quem o **define** — a assinatura também casa aqui.
        if (path === DONO_DO_RELOGIO) return false

        const content = SEED_SOURCES[path]
        return typeof content === 'string' && withoutComments(content).includes('anchorDemoClock(')
      })
      .sort()

    expect(ancoradores).toEqual([...SEMEADURAS].sort())
  })
})
