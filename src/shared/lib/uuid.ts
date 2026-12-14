/**
 * Gera um UUID v4 usando o gerador criptográfico do navegador.
 *
 * Usa `crypto.randomUUID()` quando disponível. Ele exige contexto seguro
 * (HTTPS ou localhost), então em um ambiente servido por HTTP simples — um IP de
 * rede em testes, por exemplo — ele é `undefined`. O fallback monta o UUID v4 a
 * partir de `crypto.getRandomValues()`, que **não** exige contexto seguro,
 * preservando a mesma qualidade de aleatoriedade.
 *
 * @returns UUID v4 em formato canônico.
 */
export function randomUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)

  // Marca versão (4) e variante (RFC 4122), como manda a especificação.
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80

  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-')
}
