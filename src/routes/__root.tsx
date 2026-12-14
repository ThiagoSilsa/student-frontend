import { createRootRouteWithContext } from '@tanstack/react-router'

import appCss from '#/styles/globals.css?url'

import type { QueryClient } from '@tanstack/react-query'
import { RootDocument } from '#/app/layouts/root-document'
import { NotFoundPage } from '#/features/not-found/routes'

import i18n from '../i18n'

interface MyRouterContext {
  queryClient: QueryClient
}
/**
 * A rota raiz: o documento HTML, o título do app (nome provisório no i18n) e
 * a página de endereço não encontrado.
 */
export const Route = createRootRouteWithContext<MyRouterContext>()({
  notFoundComponent: NotFoundPage,
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: i18n.t('common:app.name'),
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
})
