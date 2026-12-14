// React
import { memo, useCallback, useEffect, useState } from 'react'

// Providers
import { useAuth } from '#/app/providers/auth-provider'

// Components
import { AppSidebar } from './sidebar'
import { MobileNavbar } from './mobile-navbar'
import { StudyToolsFloating } from '#/widgets/study-tools/components/study-tools-floating'
import { DemoSessionBanner, ScrollRestorationSettler, SidebarProvider } from '#/shared/components'

// Shared hooks
import { useIsMobile } from '#/shared/hooks/use-mobile'

// Hooks
import { useContentOffset } from '../hooks/use-content-offset'
import { useLoginArrival } from '../hooks/use-login-arrival'

// Config
import { LOGIN_ARRIVAL_CLASSES } from '../config/login-arrival-classes'

// Lib
import { resolveInitialUserId } from '../lib/resolve-initial-user'
import { getSidebarPreference, setSidebarPreference } from '../lib/sidebar-preference'

/**
 * Layout da área do aluno.
 *
 * A preferência de barra lateral (expandida/retraída) é persistida em
 * `localStorage` vinculada ao usuário autenticado, restaurada ao entrar e
 * atualizada a cada alternância.
 */
function MainLayoutComponent({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const isMobile = useIsMobile()
  // Altura do chrome (navbar + Faixa global) que as páginas que se
  // dimensionam pela viewport precisam descontar. O hook a publica em
  // `--app-content-offset`, no `:root` — inclusive para os portais.
  const { bannerRef } = useContentOffset(isMobile)
  const isArrivingFromLogin = useLoginArrival()

  // Inicializa com a preferência do usuário resolvido de forma síncrona (storage),
  // caindo para o contexto quando disponível.
  const [open, setOpen] = useState<boolean>(
    () => getSidebarPreference(userId ?? resolveInitialUserId()) ?? true,
  )

  // Realinha a preferência quando o usuário do contexto muda (login/troca de conta).
  useEffect(() => {
    if (!userId) return
    setOpen(getSidebarPreference(userId) ?? true)
  }, [userId])

  const handleOpenChange = useCallback(
    (next: boolean) => {
      setOpen(next)
      setSidebarPreference(userId, next)
    },
    [userId],
  )

  return (
    <SidebarProvider
      open={open}
      onOpenChange={handleOpenChange}
      className={isArrivingFromLogin ? LOGIN_ARRIVAL_CLASSES : undefined}
    >
      {/* Termina a restauração de rolagem que o roteador começa antes de a
          página ter altura. Fica aqui, e não numa página: vale para todas. */}
      <ScrollRestorationSettler />

      <MobileNavbar />
      <AppSidebar />
      {/*
        `min-h-dvh` (viewport dinâmico), e não `min-h-screen` (viewport
        grande): com a barra do navegador à vista, o `100vh` do `min-h-screen`
        forçava o documento a ser mais alto que a tela e reintroduzia a rolagem
        que a conta de altura do conteúdo acabou de tirar.

        `overflow-x-clip`, e não `overflow-x-hidden`: o `hidden` faz o
        navegador calcular `overflow-y: auto`, e o `<main>` vira o contêiner
        de rolagem de tudo que é `sticky` lá dentro — mas quem rola é a janela,
        então nada gruda (nem a Faixa global nem o menu das Configurações).
        O `clip` corta igual sem criar contêiner de rolagem. Onde ele não
        existe (Safari 15), fica o `hidden`: sem o sticky, mas com o corte.

        `min-w-0` porque o `clip`, ao contrário do `hidden`, não zera a largura
        mínima de item de flex: uma tabela mais larga que a tela esticava o
        `<main>` e a página inteira ganhava rolagem lateral, em vez de a
        tabela rolar dentro do próprio contêiner.
      */}
      <main className="flex min-h-dvh min-w-0 flex-1 flex-col overflow-x-hidden pt-14 supports-[overflow:clip]:overflow-x-clip md:pt-0">
        {/*
          Sessão demo: faixa global, não fechável, em todas as telas (regras de
          acesso e contas, §4.2).
          No mobile ela entra no fluxo — quem gruda no topo é o desktop — e o
          layout mede a altura dela para publicar `--app-content-offset`, que
          as páginas descontam sem repetir número nenhum (a conta vive em
          `useContentOffset`).
        */}
        <DemoSessionBanner ref={bannerRef} />

        {children}
      </main>

      {/* O botão das ferramentas de estudo, em toda página da área do aluno (regras do Pomodoro, §2.1). */}
      <StudyToolsFloating />
    </SidebarProvider>
  )
}

export default memo(MainLayoutComponent)
