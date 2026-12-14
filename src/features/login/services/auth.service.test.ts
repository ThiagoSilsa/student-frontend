import { beforeEach, describe, expect, it, vi } from 'vitest'
import authService from './auth.service'

import baseController from '#/shared/controller/base.controller'

// Mock do baseController
vi.mock('#/shared/controller/base.controller', () => ({
  default: {
    makeRequest: vi.fn(),
  },
}))

const mockedMakeRequest = vi.mocked(baseController.makeRequest)

// ---------------------------------------------------------------------------
// AuthService
// ---------------------------------------------------------------------------
describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('login', () => {
    it('should call makeRequest with POST /auth/login and body', async () => {
      const credentials = { email: 'user@co.com', password: '123456' }
      const mockResponse = {
        accessToken: 'token123',
        tokenType: 'Bearer',
        expiresIn: 3600,
        user: {
          id: 'u1',
          email: 'user@co.com',
          name: 'User',
          role: 'STUDENT',
          permissionCodes: [],
        },
      }
      mockedMakeRequest.mockResolvedValue(mockResponse)

      const result = await authService.login(credentials)

      expect(mockedMakeRequest).toHaveBeenCalledWith({
        endpoint: '/auth/login',
        method: 'POST',
        body: credentials,
        isPublic: true,
      })
      expect(result).toEqual(mockResponse)
    })
  })
})
