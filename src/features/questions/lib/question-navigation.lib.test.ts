import { describe, expect, it } from 'vitest'

import {
  chunkOffsetOf,
  clampPosition,
  indexInChunk,
  nextChunkToPrefetch,
} from './question-navigation.lib'

describe('clampPosition', () => {
  it('mantém a posição entre 1 e o total (regras de Questões, §4.1)', () => {
    expect(clampPosition(5, 120)).toBe(5)
    expect(clampPosition(500, 120)).toBe(120)
    expect(clampPosition(undefined, 120)).toBe(1)
    expect(clampPosition(0, 120)).toBe(1)
    expect(clampPosition(2.5, 120)).toBe(1)
  })

  it('sem total, fica a pedida; com total zero, fica 1', () => {
    expect(clampPosition(42, undefined)).toBe(42)
    expect(clampPosition(42, 0)).toBe(1)
  })
})

describe('chunkOffsetOf / indexInChunk', () => {
  it('acha o bloco e o lugar dentro dele', () => {
    expect(chunkOffsetOf(1, 20)).toBe(0)
    expect(chunkOffsetOf(20, 20)).toBe(0)
    expect(chunkOffsetOf(21, 20)).toBe(20)
    expect(indexInChunk(1, 20)).toBe(0)
    expect(indexInChunk(20, 20)).toBe(19)
    expect(indexInChunk(21, 20)).toBe(0)
  })
})

describe('nextChunkToPrefetch', () => {
  it('pede o bloco seguinte na última posição do bloco, se houver mais', () => {
    expect(nextChunkToPrefetch(20, 20, 45)).toBe(20)
    expect(nextChunkToPrefetch(19, 20, 45)).toBeNull()
    expect(nextChunkToPrefetch(40, 20, 40)).toBeNull()
  })
})
