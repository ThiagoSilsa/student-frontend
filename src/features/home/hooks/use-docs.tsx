// React
import { useQuery } from '@tanstack/react-query'

// Controller
import docsController from '../controller/docs.controller'

// Schemas && Types
import { teamSchema, type Team } from '../schema/team.schema'
import { techDocsSchema, type TechDocs } from '../schema/tech-doc.schema'

// Lib
import genericSafeArrayParsing from '#/shared/lib/generic-safe-array-parsing'

/**
 * Hook personalizado para buscar os dados da equipe de documentação.
 * Utiliza React Query para gerenciar o estado de carregamento e os dados.
 * Os dados são validados usando um esquema Zod, e em caso de erro, um alerta é exibido.
 */
export const useDocs = () => {
  const { data: team, isLoading } = useQuery({
    queryKey: ['team'],
    queryFn: async () => {
      const response = await docsController.getTeam()
      return genericSafeArrayParsing({ schema: teamSchema, data: response }) as Team
    },
  })

  const { data: techDocs, isLoading: isTechDocsLoading } = useQuery({
    queryKey: ['techDocs'],
    queryFn: async () => {
      const response = await docsController.getTechDocs()
      return genericSafeArrayParsing({ schema: techDocsSchema, data: response }) as TechDocs
    },
  })

  return {
    team,
    isLoading: isLoading,
    techDocs,
    isTechDocsLoading,
  }
}
