// Controller
import baseController from '#/shared/controller/base.controller'

// Schemas
import { meSchema } from '#/shared/schemas/student-profile.schema'
import { studentPreferencesSchema } from '#/shared/schemas/student-preferences.schema'
import { dataExportSchema, subscriptionSchema } from '../schemas/account.schema'

// Types
import type { StudentPreferences } from '#/shared/schemas/student-preferences.schema'
import type { Me } from '#/shared/types/student-profile.types'
import type { DataExport, Subscription } from '../types/account.types'

/**
 * Minha conta (regras de conta e privacidade; ADR 0006): perfil,
 * preferências, assinatura, exportar e excluir. Não conhece React.
 */
class AccountService {
  /**
   * Troca o nome (§3.1).
   *
   * @param name - O nome novo.
   * @returns O aluno, com o nome novo.
   */
  async updateProfile(name: string): Promise<Me> {
    return meSchema.parse(
      await baseController.makeRequest({ endpoint: '/me/profile', method: 'PUT', body: { name } }),
    )
  }

  /**
   * As preferências de estudo (§4).
   *
   * @returns A meta do dia e o lote de flashcards.
   */
  async getPreferences(): Promise<StudentPreferences> {
    return studentPreferencesSchema.parse(
      await baseController.makeRequest({ endpoint: '/me/preferences', method: 'GET' }),
    )
  }

  /**
   * Grava as preferências de estudo (§4.3).
   *
   * @param preferences - As duas preferências.
   * @returns As preferências gravadas.
   */
  async savePreferences(preferences: StudentPreferences): Promise<StudentPreferences> {
    return studentPreferencesSchema.parse(
      await baseController.makeRequest({
        endpoint: '/me/preferences',
        method: 'PUT',
        body: preferences,
      }),
    )
  }

  /**
   * A assinatura do plano único (§6).
   *
   * @returns A assinatura.
   */
  async getSubscription(): Promise<Subscription> {
    return subscriptionSchema.parse(
      await baseController.makeRequest({ endpoint: '/me/subscription', method: 'GET' }),
    )
  }

  /**
   * Cancela ou reativa a assinatura (§6.5).
   *
   * @param action - `cancel` ou `reactivate`.
   * @returns A assinatura depois da mudança.
   */
  async changeSubscription(action: 'cancel' | 'reactivate'): Promise<Subscription> {
    return subscriptionSchema.parse(
      await baseController.makeRequest({ endpoint: `/me/subscription/${action}`, method: 'POST' }),
    )
  }

  /**
   * Tudo o que o produto guarda do aluno (§7.1).
   *
   * @returns O arquivo, em objeto.
   */
  async exportData(): Promise<DataExport> {
    return dataExportSchema.parse(
      await baseController.makeRequest({ endpoint: '/me/data-export', method: 'GET' }),
    )
  }

  /** Exclui a conta (§7.2 e §7.3). */
  async deleteAccount(): Promise<void> {
    await baseController.makeRequest({ endpoint: '/me', method: 'DELETE' })
  }

  /** Restaura a demonstração, sem sair (§7.4). Só existe na sessão demo. */
  async resetDemo(): Promise<void> {
    await baseController.makeRequest({ endpoint: '/me/demo-reset', method: 'POST' })
  }
}

const accountService = new AccountService()

export default accountService
