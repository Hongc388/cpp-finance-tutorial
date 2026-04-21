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

// Interactive: user fills in a blank region and runs the result
export type FillInBlankSection = {
  type: 'fill_in_blank'
  title: string
  instruction: string        // what the user should write
  codeBefore: string         // read-only code shown above the blank
  codeAfter: string          // read-only code shown below the blank
  placeholder: string        // hint text inside the textarea
  solution: string           // revealed when user clicks "Show Solution"
  expectedOutput?: string    // used for auto-check (substring match)
}

// Interactive: user predicts what the code prints, then reveals
export type TraceSection = {
  type: 'trace'
  title?: string
  code: string
  answer: string   // exact expected stdout
  hint?: string    // optional nudge before revealing
}

// Callout box: tip / common mistake / warning / info
export type CalloutSection = {
  type: 'callout'
  variant: 'tip' | 'mistake' | 'warning' | 'info'
  title: string
  content: string  // markdown-like text
}

export type Section =
  | TextSection
  | CodeSection
  | QuizSection
  | FillInBlankSection
  | TraceSection
  | CalloutSection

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
