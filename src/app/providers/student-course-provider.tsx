'use client'

import { createContext, useCallback, useContext, useMemo } from 'react'

// Query
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// Toast
import { toast } from 'sonner'

// i18n
import { useTranslation } from 'react-i18next'

// Types
import type { ReactNode } from 'react'
import type { Me, StudentCourse } from '#/shared/types/student-profile.types'

// Services
import studentProfileService from '#/shared/services/student-profile.service'

// Constants
import { COURSE_SCOPE_KEY, studentQueryKeys } from '#/shared/constants/student-query-keys.constant'

// Lib
import { getAPIErrorTranslationKey } from '#/shared/lib/api-error'

export interface StudentCourseContextValue {
  /** O aluno logado, ou `null` enquanto carrega. */
  me: Me | null
  /** Os cursos do aluno, na ordem em que ele entrou neles. */
  courses: StudentCourse[]
  /**
   * O id do curso ativo, de `GET /me`, ou `null` sem curso (regras de cursos e
   * recorte, §5.10). É o que as telas usam para recortar: logo depois de
   * escolher cursos, a lista chega depois do aluno, e a tela não pode passar
   * por "sem curso" nesse meio-tempo (ADR 0002, adendo do aluno sem curso).
   */
  activeCourseId: string | null
  /**
   * O curso ativo com o nome e o tamanho do conteúdo, ou `null` sem curso ou
   * enquanto a lista dos cursos ainda não o trouxe.
   */
  activeCourse: StudentCourse | null
  isLoading: boolean
  isError: boolean
  /**
   * A primeira carga do aluno ou dos cursos falhou, sem dado nenhum na mão.
   * Um erro de uma nova busca com os dados já carregados não conta (regras de
   * cursos e recorte, §5.16).
   */
  isLoadError: boolean
  /** O aluno ou os cursos estão sendo buscados (também numa nova tentativa). */
  isFetching: boolean
  /** Busca de novo o aluno e os cursos. */
  retry: () => void
  /** Troca o curso ativo (§5.2 e §5.6). */
  switchCourse: (courseId: string) => void
  isSwitching: boolean
}

const StudentCourseContext = createContext<StudentCourseContextValue | null>(null)

/**
 * O curso ativo do aluno e os cursos dele, para a área do aluno inteira
 * (ADR 0002, adendo de 2026-12-14).
 *
 * Fica dentro da guarda da área do aluno: só busca com uma sessão de aluno.
 */
export function StudentCourseProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { t } = useTranslation('common')

  const meQuery = useQuery({
    queryKey: studentQueryKeys.me,
    queryFn: () => studentProfileService.getMe(),
  })
  const coursesQuery = useQuery({
    queryKey: studentQueryKeys.myCourses,
    queryFn: () => studentProfileService.listMyCourses(),
  })

  const mutation = useMutation({
    mutationFn: (courseId: string) => studentProfileService.setActiveCourse(courseId),
    onSuccess: async (me) => {
      queryClient.setQueryData(studentQueryKeys.me, me)
      // Só o recorte muda: o que é global fica no cache (regras, §5.7).
      await queryClient.invalidateQueries({ queryKey: COURSE_SCOPE_KEY })
      const course = coursesQuery.data?.data.find((item) => item.id === me.activeCourseId)
      toast.success(t('course.switched', { course: course?.shortName ?? '' }))
    },
    onError: (error) => {
      toast.error(t(getAPIErrorTranslationKey(error)))
    },
  })

  const { mutate } = mutation
  const switchCourse = useCallback(
    (courseId: string) => {
      if (courseId === meQuery.data?.activeCourseId) return
      mutate(courseId)
    },
    [mutate, meQuery.data?.activeCourseId],
  )

  const { refetch: refetchMe } = meQuery
  const { refetch: refetchCourses } = coursesQuery
  const retry = useCallback(() => {
    void refetchMe()
    void refetchCourses()
  }, [refetchMe, refetchCourses])

  const value = useMemo<StudentCourseContextValue>(() => {
    const courses = coursesQuery.data?.data ?? []
    const activeId = meQuery.data?.activeCourseId ?? null
    return {
      me: meQuery.data ?? null,
      courses,
      activeCourseId: activeId,
      activeCourse: courses.find((course) => course.id === activeId) ?? null,
      isLoading: meQuery.isPending || coursesQuery.isPending,
      isError: meQuery.isError || coursesQuery.isError,
      isLoadError: meQuery.isLoadingError || coursesQuery.isLoadingError,
      isFetching: meQuery.isFetching || coursesQuery.isFetching,
      retry,
      switchCourse,
      isSwitching: mutation.isPending,
    }
  }, [
    meQuery.data,
    meQuery.isPending,
    meQuery.isError,
    meQuery.isLoadingError,
    meQuery.isFetching,
    coursesQuery.data,
    coursesQuery.isPending,
    coursesQuery.isError,
    coursesQuery.isLoadingError,
    coursesQuery.isFetching,
    retry,
    switchCourse,
    mutation.isPending,
  ])

  return <StudentCourseContext.Provider value={value}>{children}</StudentCourseContext.Provider>
}

/**
 * O curso ativo e os cursos do aluno.
 *
 * @returns O contexto do curso.
 * @throws Error fora do `StudentCourseProvider`.
 */
export function useStudentCourse(): StudentCourseContextValue {
  const context = useContext(StudentCourseContext)
  if (!context) throw new Error('useStudentCourse precisa do StudentCourseProvider.')
  return context
}

/**
 * O id do curso ativo para o que vive em `shared` e só precisa dele para os
 * nomes (a disciplina do edital, regras de cursos e recorte, §5.18): fora do
 * `StudentCourseProvider`, ou sem curso, `null`.
 *
 * @returns O id do curso ativo, ou `null`.
 */
export function useActiveCourseIdOrNull(): string | null {
  return useContext(StudentCourseContext)?.activeCourseId ?? null
}
