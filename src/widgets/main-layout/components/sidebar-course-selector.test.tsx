import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import {
  SidebarChooseCourse,
  SidebarCourseCollapsed,
  SidebarCourseSelector,
} from './sidebar-course-selector'

import type { StudentCourse } from '#/shared/types/student-profile.types'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

function course(id: string, name: string, shortName: string): StudentCourse {
  return { id, name, shortName } as StudentCourse
}

const COURSES = [
  course('a', 'GCM de Angra dos Reis', 'GCM Angra'),
  course('b', 'GM de São Gonçalo', 'GM São Gonçalo'),
]

function renderSelector(overrides: Partial<Parameters<typeof SidebarCourseSelector>[0]> = {}) {
  const props = {
    courses: COURSES,
    activeCourseId: 'a',
    isSwitching: false,
    onSwitch: vi.fn(),
    onAddCourse: vi.fn(),
    ...overrides,
  }
  const view = render(<SidebarCourseSelector {...props} />)
  return { ...view, props }
}

describe('SidebarCourseSelector', () => {
  it('mostra o curso ativo fechado e lista os cursos ao abrir (regras, §5.6)', () => {
    renderSelector()

    expect(screen.getByText('GCM Angra')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'sidebar.course.switch' }))

    expect(screen.getByText('GCM de Angra dos Reis').closest('[aria-current="true"]')).toBeTruthy()
    expect(screen.getByRole('button', { name: /GM de São Gonçalo/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: /sidebar.course.add/ })).toBeTruthy()
  })

  it('troca para o curso escolhido e abre a escolha em "Adicionar curso"', () => {
    const { props } = renderSelector()
    fireEvent.click(screen.getByRole('button', { name: 'sidebar.course.switch' }))

    fireEvent.click(screen.getByRole('button', { name: /GM de São Gonçalo/ }))
    fireEvent.click(screen.getByRole('button', { name: /sidebar.course.add/ }))

    expect(props.onSwitch).toHaveBeenCalledWith('b')
    expect(props.onAddCourse).toHaveBeenCalledOnce()
  })

  it('bloqueia a lista durante a troca', () => {
    renderSelector({ isSwitching: true })
    fireEvent.click(screen.getByRole('button', { name: 'sidebar.course.switch' }))

    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: /GM de São Gonçalo/ }).disabled,
    ).toBe(true)
  })

  it('fecha a lista quando o curso ativo muda', () => {
    const { rerender, props } = renderSelector()
    fireEvent.click(screen.getByRole('button', { name: 'sidebar.course.switch' }))

    rerender(<SidebarCourseSelector {...props} activeCourseId="b" />)

    expect(screen.queryByRole('button', { name: /GCM de Angra dos Reis/ })).toBeNull()
  })
})

describe('SidebarCourseCollapsed', () => {
  it('mostra as iniciais e abre a barra no clique', () => {
    const onExpand = vi.fn()
    render(<SidebarCourseCollapsed shortName="GCM Angra" onExpand={onExpand} />)

    fireEvent.click(screen.getByRole('button', { name: 'sidebar.course.switch' }))

    expect(screen.getByText('GA')).toBeTruthy()
    expect(onExpand).toHaveBeenCalledOnce()
  })
})

describe('SidebarChooseCourse (regras, §5.12)', () => {
  it('sem curso, mostra "Escolher curso", que abre a escolha', () => {
    const onChoose = vi.fn()
    render(<SidebarChooseCourse collapsed={false} onChoose={onChoose} />)

    expect(screen.getByText('sidebar.course.choose')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'sidebar.course.choose-label' }))
    expect(onChoose).toHaveBeenCalledTimes(1)
  })

  it('com a barra recolhida, só o ícone, com o mesmo destino', () => {
    const onChoose = vi.fn()
    render(<SidebarChooseCourse collapsed onChoose={onChoose} />)

    expect(screen.queryByText('sidebar.course.choose')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'sidebar.course.choose-label' }))
    expect(onChoose).toHaveBeenCalledTimes(1)
  })
})
