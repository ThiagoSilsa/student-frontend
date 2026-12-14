// Icons
import {
  BookOpen,
  ChartNoAxesCombined,
  CircleUserRound,
  FileCheck2,
  GalleryVerticalEnd,
  Home,
  ListChecks,
  NotebookPen,
  Puzzle,
  Trophy,
} from 'lucide-react'

// Types
import type { SidebarItem } from '../types/sidebar.type'

/**
 * O menu da área do aluno (plano/PRODUTO.md, seção 4), na ordem do estudo.
 * O aluno não tem permissões: o papel basta, e a guarda da área já confere
 * o papel (regras de acesso e contas, §2.1 e §2.3).
 */
export const sidebarItems: SidebarItem[] = [
  { label: 'sidebar.items.home', icon: Home, path: '/home' },
  { label: 'sidebar.items.questions', icon: ListChecks, path: '/questions' },
  { label: 'sidebar.items.notebooks', icon: NotebookPen, path: '/notebooks' },
  { label: 'sidebar.items.mock-exams', icon: FileCheck2, path: '/mock-exams' },
  { label: 'sidebar.items.flashcards', icon: GalleryVerticalEnd, path: '/flashcards' },
  { label: 'sidebar.items.learn', icon: BookOpen, path: '/learn' },
  // Some num curso sem quiz (regras de cursos e recorte, §5.8).
  { label: 'sidebar.items.quiz', icon: Puzzle, path: '/quiz', requiresContent: 'quizzes' },
  { label: 'sidebar.items.performance', icon: ChartNoAxesCombined, path: '/performance' },
  { label: 'sidebar.items.ranking', icon: Trophy, path: '/ranking' },
  { label: 'sidebar.items.account', icon: CircleUserRound, path: '/account' },
]
