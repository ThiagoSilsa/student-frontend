import { defineConfig } from 'vitest/config'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  build: {
    rolldownOptions: {
      output: {
        /*
          As bibliotecas em blocos próprios, para nenhum bloco passar de 500 kB:
          mudam pouco, e o navegador guarda cada um em cache separado do código
          do app. Sem `includeDependenciesRecursively: false`, o Rolldown
          devolvia quase tudo ao bloco de entrada; com ele, a documentação do
          Rolldown pede `strictExecutionOrder` para os blocos não quebrarem a
          ordem de execução dos módulos.
        */
        strictExecutionOrder: true,
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'tanstack', test: /node_modules[\\/]@tanstack[\\/]/ },
            { name: 'radix', test: /node_modules[\\/](radix-ui|@radix-ui)[\\/]/ },
            {
              name: 'charts',
              test: /node_modules[\\/](recharts|victory-vendor|d3-[^\\/]+|internmap|es-toolkit|decimal\.js-light|@reduxjs|redux|reselect|immer)[\\/]/,
            },
            { name: 'vendor', test: /node_modules/ },
          ],
        },
      },
    },
  },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackStart({
      spa: {
        enabled: true,
        prerender: {
          outputPath: '/index.html',
          crawlLinks: false,
          retryCount: 0,
        },
      },
    }),
    viteReact(),
  ],
  test: {
    // happy-dom, e não jsdom: com o jsdom, montar o ambiente de cada arquivo
    // levava mais da metade da duração dos unitários (crm-frontend#1194). Ele
    // difere do navegador em detalhes que os testes não devem conferir: casa
    // `:empty` em elemento com texto, não converte a cor do `style` para
    // `rgb(...)` e não tem a propriedade `ariaPressed`. Ele também liga os
    // métodos do storage à instância no primeiro acesso, e a partir daí um
    // espião no `Storage.prototype` não é chamado. Para storage indisponível,
    // use `stubUnavailableStorage` (src/shared/mocks/storage.test-support.ts);
    // a regra do ESLint barra o espião no protótipo.
    environment: 'happy-dom',
    // Devolve depois de cada teste o que um `vi.stubGlobal` trocou, como o
    // storage dos helpers acima.
    unstubGlobals: true,
    setupFiles: ['./vitest.setup.ts'],
    css: false,
    globals: true,
    pool: 'threads',
  },
})

export default config
