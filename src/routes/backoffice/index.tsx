import { createFileRoute } from '@tanstack/react-router'

// Components
import { UnderConstructionPage } from '#/shared/components'

/** O painel, página inicial do backoffice. Em construção até a fase do painel. */
export const Route = createFileRoute('/backoffice/')({
  component: () => <UnderConstructionPage page="backoffice-dashboard" />,
})
