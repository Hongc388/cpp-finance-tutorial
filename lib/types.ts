export type TextSection = {
  type: 'text'
  content: string // markdown
}

export type CodeSection = {
  type: 'code'
  title?: string
  language: string
  code: string
  runnable: boolean
}

export type QuizSection = {
  type: 'quiz'
  question: string
  options: string[]
  answer: number // 0-indexed correct option
  explanation: string
}

export type Section = TextSection | CodeSection | QuizSection

export type Lesson = {
  id: string
  slug: string
  title: string
  subtitle: string
  estimatedMinutes: number
  sections: Section[]
}

export type LessonMeta = {
  id: string
  slug: string
  title: string
  subtitle: string
  estimatedMinutes: number
}

export type RunResult = {
  stdout: string | null
  stderr: string | null
  compile_output: string | null
  status: { id: number; description: string }
  time: string | null
  memory: number | null
}
