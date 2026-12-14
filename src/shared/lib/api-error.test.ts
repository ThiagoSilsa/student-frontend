import { describe, expect, it, vi } from 'vitest'
import {
  ApiError,
  isApiError,
  translateApiCodeError,
  getAPIErrorTranslationKey,
  translateApiError,
  getKnownAPIErrorKey,
} from './api-error'
import { apiErrorKeyMap } from '../enum/api-error-key'
import type { ApiErrorPayload } from '../types/api-error.types'

import ptCommon from '#/i18n/locales/pt/common.json'
import enCommon from '#/i18n/locales/en/common.json'

// ---------------------------------------------------------------------------
// ApiError
// ---------------------------------------------------------------------------
describe('ApiError', () => {
  it('should create an error with default message', () => {
    const error = new ApiError()
    expect(error).toBeInstanceOf(Error)
    expect(error.message).toBe('Erro na requisicao')
    expect(error.name).toBe('ApiError')
  })

  it('should create an error with payload', () => {
    const payload: ApiErrorPayload = {
      code: 'FORBIDDEN',
      message: 'Acesso negado',
      statusCode: 403,
    }
    const error = new ApiError(payload)
    expect(error.message).toBe('Acesso negado')
    expect(error.code).toBe('FORBIDDEN')
    expect(error.statusCode).toBe(403)
  })
})

// ---------------------------------------------------------------------------
// isApiError
// ---------------------------------------------------------------------------
describe('isApiError', () => {
  it('should return true for ApiError instances', () => {
    expect(isApiError(new ApiError())).toBe(true)
  })

  it('should return false for regular Error', () => {
    expect(isApiError(new Error('common'))).toBe(false)
  })

  it('should return false for null', () => {
    expect(isApiError(null)).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// translateApiCodeError
// ---------------------------------------------------------------------------
describe('translateApiCodeError', () => {
  it('devolve a chave genérica sem payload', () => {
    expect(translateApiCodeError(null)).toBe('errors.generic')
  })

  it('devolve a chave genérica sem código', () => {
    expect(translateApiCodeError({ message: 'x' })).toBe('errors.generic')
  })

  it('traduz os códigos conhecidos', () => {
    expect(translateApiCodeError({ code: 'CREDENCIAIS_INVALIDAS' })).toBe(
      'errors.invalidCredentials',
    )
    expect(translateApiCodeError({ code: 'PERMISSOES_INSUFICIENTES' })).toBe(
      'errors.insufficientPermissions',
    )
  })

  it('devolve a chave genérica para código desconhecido', () => {
    expect(translateApiCodeError({ code: 'NAO_EXISTE' })).toBe('errors.generic')
  })
})

// ---------------------------------------------------------------------------
// getAPIErrorTranslationKey / getKnownAPIErrorKey
// ---------------------------------------------------------------------------
describe('getAPIErrorTranslationKey', () => {
  it('traduz o código do ApiError', () => {
    const error = new ApiError({ code: 'VALIDATION_ERROR' })
    expect(getAPIErrorTranslationKey(error)).toBe('errors.validation')
  })

  it('devolve a genérica para o que não é ApiError', () => {
    expect(getAPIErrorTranslationKey(new Error('x'))).toBe('errors.generic')
    expect(getAPIErrorTranslationKey('qualquer')).toBe('errors.generic')
  })
})

describe('getKnownAPIErrorKey', () => {
  it('devolve a chave do código conhecido', () => {
    expect(getKnownAPIErrorKey(new ApiError({ code: 'CREDENCIAIS_INVALIDAS' }))).toBe(
      'errors.invalidCredentials',
    )
  })

  it('devolve undefined sem código conhecido ou fora de ApiError', () => {
    expect(getKnownAPIErrorKey(new ApiError({ code: 'NAO_EXISTE' }))).toBeUndefined()
    expect(getKnownAPIErrorKey(new Error('x'))).toBeUndefined()
  })
})

describe('translateApiError', () => {
  it('passa a chave do erro ao t', () => {
    const t = vi.fn((key: string) => `traduzido:${key}`)
    expect(translateApiError(t, new ApiError({ code: 'CREDENCIAIS_INVALIDAS' }))).toBe(
      'traduzido:errors.invalidCredentials',
    )
  })
})

// ---------------------------------------------------------------------------
// Catálogo
// ---------------------------------------------------------------------------
describe('catálogo dos erros', () => {
  it('toda chave do mapa tem texto em pt e en', () => {
    const keys = [...new Set([...Object.values(apiErrorKeyMap), 'errors.generic'])]
    for (const key of keys) {
      const name = key.replace('errors.', '') as keyof typeof ptCommon.errors
      expect(ptCommon.errors[name], `pt de ${key}`).toBeTruthy()
      expect(enCommon.errors[name], `en de ${key}`).toBeTruthy()
    }
  })
})
