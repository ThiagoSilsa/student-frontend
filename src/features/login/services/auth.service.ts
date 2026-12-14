// Types
import type { LoginRequest, LoginResponse } from '../types/login.types'

// Controller
import baseController from '#/shared/controller/base.controller'

/**
 * Service de autenticação: a comunicação com a API de autenticação.
 * Não conhece React — sem hooks, sem toast, sem navegação.
 */
class AuthService {
  /**
   * Realiza o login.
   *
   * @param body - E-mail e senha.
   * @returns A sessão aberta.
   */
  async login(body: LoginRequest): Promise<LoginResponse> {
    return baseController.makeRequest({
      endpoint: '/auth/login',
      method: 'POST',
      body,
      isPublic: true,
    })
  }
}

const authService = new AuthService()
export default authService
