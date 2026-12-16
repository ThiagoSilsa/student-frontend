import { z } from 'zod'

/*
  O escopo de um atalho para Questões (regras de Cadernos, §5.14, e de
  Desempenho, §4.21; decisão D70 do plano; ADR 0002, adendo dos atalhos). Fica
  em `shared` porque Cadernos e Desempenho recebem o mesmo campo do servidor,
  sem que uma feature importe Questões.
*/

/**
 * Onde o atalho abre Questões: `course`, em "Meu curso"; `all`, em "Todas as
 * questões" (regras de Questões, §2.4 e §3.16); `null` sem curso, quando
 * Questões já é o catálogo inteiro.
 */
export const questionsShortcutScopeSchema = z.enum(['course', 'all']).nullable()
