import { createFileRoute } from '@tanstack/react-router'

// Pages
import { HomePage } from '#/features/home/routes'

/** O Início do aluno (regras do Início). */
export const Route = createFileRoute('/_private/home')({
  component: HomePage,
})
