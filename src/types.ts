export type ProcessingStage = 'idle' | 'uploading' | 'transcribing' | 'analyzing' | 'done' | 'error'

export type InputMode = 'audio' | 'text'

export interface TodoItem {
  task: string
  assignee: string | null
  deadline: string | null
  status: 'Новая'
}

export interface MeetingReport {
  summary: string[]
  decisions: string[]
  todos: TodoItem[]
  transcript: string
}

export interface MeetingSession {
  id: string
  createdAt: string
  sourceType: InputMode
  sourceName: string
  durationLabel: string
  status: 'done' | 'error'
  report: MeetingReport | null
  error?: string
}
