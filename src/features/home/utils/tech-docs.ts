import featureBasedArchitecture from '#/shared/docs/feature-based-architecture.md?raw'
import tanstackStart from '#/shared/docs/tanstack-start.md?raw'
import zod from '#/shared/docs/zod.md?raw'
import typescript from '#/shared/docs/typescript.md?raw'
import tailwindcss from '#/shared/docs/tailwindcss.md?raw'
import vitestJest from '#/shared/docs/vitest-jest.md?raw'
import shadcnUi from '#/shared/docs/shadcn-ui.md?raw'
import eslint from '#/shared/docs/eslint.md?raw'
import prettier from '#/shared/docs/prettier.md?raw'

// Types
import type { TechDocs } from '../schema/tech-doc.schema'

export const techDocs: TechDocs = [
  {
    id: 'feature-based-architecture',
    title: 'Feature-Based Architecture',
    description: 'Arquitetura por dominio com coesao e baixo acoplamento.',
    content: featureBasedArchitecture,
  },
  {
    id: 'tanstack-start',
    title: 'TanStack Start',
    description: 'Base moderna com roteamento tipado e SSR.',
    content: tanstackStart,
  },
  {
    id: 'zod',
    title: 'Zod',
    description: 'Validacao de dados com tipagem inferida.',
    content: zod,
  },
  {
    id: 'typescript',
    title: 'TypeScript',
    description: 'Type safety para evolucao segura do codigo.',
    content: typescript,
  },
  {
    id: 'tailwindcss',
    title: 'TailwindCSS',
    description: 'UI rapida com utilitarios e design consistente.',
    content: tailwindcss,
  },
  {
    id: 'vitest-jest',
    title: 'Vitest/Jest',
    description: 'Base de testes veloz e previsivel.',
    content: vitestJest,
  },
  {
    id: 'shadcn-ui',
    title: 'Shadcn UI',
    description: 'Componentes acessiveis e customizaveis.',
    content: shadcnUi,
  },
  {
    id: 'eslint',
    title: 'ESLint',
    description: 'Qualidade e padroes de codigo consistentes.',
    content: eslint,
  },
  {
    id: 'prettier',
    title: 'Prettier',
    description: 'Formatacao automatica e confiavel.',
    content: prettier,
  },
]
