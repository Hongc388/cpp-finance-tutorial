const STORAGE_KEY = 'cpp-finance-progress'

export function getCompleted(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function markComplete(lessonId: string): void {
  const completed = getCompleted()
  if (!completed.includes(lessonId)) {
    completed.push(lessonId)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completed))
  }
}

export function markIncomplete(lessonId: string): void {
  const completed = getCompleted().filter((id) => id !== lessonId)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(completed))
}

export function isComplete(lessonId: string): boolean {
  return getCompleted().includes(lessonId)
}

export function getTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark'
  return (localStorage.getItem('theme') as 'dark' | 'light') ?? 'dark'
}

export function saveTheme(theme: 'dark' | 'light'): void {
  localStorage.setItem('theme', theme)
}
