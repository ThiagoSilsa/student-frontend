import { createFileRoute } from '@tanstack/react-router'
import { AboutPage } from '#/features/about-page/routes'

export const Route = createFileRoute('/about/')({ component: AboutPage })
