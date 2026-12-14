// Types
import type { ReactNode } from 'react'

// Components
import { BackofficeMobileBar } from './backoffice-mobile-bar'
import { BackofficeSidebar } from './backoffice-sidebar'
import { DemoSessionBanner, SidebarProvider } from '#/shared/components'

/**
 * O layout do backoffice: a barra própria e o conteúdo. Fica fora do layout da
 * área do aluno, que traz o menu e a busca das páginas do aluno.
 */
export function BackofficeLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <BackofficeSidebar />
      <main className="flex min-h-dvh min-w-0 flex-1 flex-col overflow-x-hidden supports-[overflow:clip]:overflow-x-clip">
        <BackofficeMobileBar />
        {/* Sessão demo: a mesma faixa da área do aluno (regras de acesso e contas, §4.2). */}
        <DemoSessionBanner />
        {children}
      </main>
    </SidebarProvider>
  )
}
