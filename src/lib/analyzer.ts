import type { MeetingReport, TodoItem } from '../types'

const DECISION_MARKERS = [
  'решили', 'решение', 'договорились', 'постановили', 'утвердили',
  'приняли решение', 'согласовали', 'решаем', 'принято решение',
]

const TASK_MARKERS = [
  'нужно', 'необходимо', 'должен', 'должна', 'должны', 'следует',
  'поручить', 'подготовить', 'сделать', 'взять на себя', 'займётся',
  'займется', 'к сроку', 'дедлайн', 'ответственный', 'задача',
]

const MONTHS = 'январ|феврал|март|апрел|ма[йя]|июн|июл|август|сентябр|октябр|ноябр|декабр'
const DEADLINE_RE = new RegExp(
  `(до\\s+\\d{1,2}[.,]?\\s*(?:${MONTHS})[а-я]*|` +
  `до\\s+(?:понедельника|вторника|среды|четверга|пятницы|субботы|воскресенья)|` +
  `к\\s+(?:понедельнику|вторнику|среде|четвергу|пятнице|субботе|воскресенью)|` +
  `\\d{1,2}\\.\\d{1,2}(?:\\.\\d{2,4})?|` +
  `до\\s+конца\\s+(?:недели|месяца|квартала|дня)|` +
  `к\\s+концу\\s+(?:недели|месяца|квартала|дня))`,
  'i',
)

const ASSIGNEE_RE = /([А-ЯЁ][а-яё]+(?:\s[А-ЯЁ][а-яё]+)?)\s+(?:подготовит|сделает|возьмёт|возьмет|отправит|свяжется|организует|проверит|напишет|созвонится|займётся|займется)/

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+(?=[А-ЯЁA-Z0-9])|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3)
}

function containsAny(sentence: string, markers: string[]): boolean {
  const lower = sentence.toLowerCase()
  return markers.some((m) => lower.includes(m))
}

function extractDeadline(sentence: string): string | null {
  const match = sentence.match(DEADLINE_RE)
  return match ? match[0] : null
}

function extractAssignee(sentence: string): string | null {
  const match = sentence.match(ASSIGNEE_RE)
  if (match) return match[1]
  const nameStart = sentence.match(/^([А-ЯЁ][а-яё]+)\s*[,:—-]/)
  if (nameStart) return nameStart[1]
  return null
}

function cleanTaskText(sentence: string): string {
  return sentence.replace(/\s+/g, ' ').trim()
}

function buildSummary(sentences: string[]): string[] {
  if (sentences.length === 0) return ['Недостаточно текста для формирования резюме.']

  const stopWords = new Set([
    'это', 'что', 'как', 'так', 'все', 'всё', 'для', 'его', 'она', 'они',
    'при', 'или', 'если', 'уже', 'еще', 'ещё', 'был', 'была', 'было', 'быть',
    'мы', 'вы', 'на', 'по', 'в', 'с', 'и', 'а', 'но', 'не', 'к', 'о', 'из', 'у',
  ])

  const freq = new Map<string, number>()
  for (const s of sentences) {
    const words = s.toLowerCase().match(/[а-яёa-z]{4,}/g) ?? []
    for (const w of words) {
      if (stopWords.has(w)) continue
      freq.set(w, (freq.get(w) ?? 0) + 1)
    }
  }

  const scored = sentences.map((s, idx) => {
    const words = s.toLowerCase().match(/[а-яёa-z]{4,}/g) ?? []
    const score = words.reduce((acc, w) => acc + (freq.get(w) ?? 0), 0) / Math.max(words.length, 1)
    return { s, idx, score }
  })

  const targetCount = Math.max(3, Math.min(10, Math.round(sentences.length / 4)))
  const top = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, targetCount)
    .sort((a, b) => a.idx - b.idx)

  return top.map((t) => cleanTaskText(t.s))
}

export function analyzeTranscript(transcript: string): MeetingReport {
  const sentences = splitSentences(transcript)

  const decisions: string[] = []
  const todos: TodoItem[] = []

  for (const sentence of sentences) {
    const isDecision = containsAny(sentence, DECISION_MARKERS)
    const isTask = containsAny(sentence, TASK_MARKERS)

    if (isDecision) {
      decisions.push(cleanTaskText(sentence))
    }
    if (isTask) {
      todos.push({
        task: cleanTaskText(sentence),
        assignee: extractAssignee(sentence),
        deadline: extractDeadline(sentence),
        status: 'Новая',
      })
    }
  }

  return {
    summary: buildSummary(sentences),
    decisions: decisions.length > 0 ? decisions : ['Явные решения в тексте не обнаружены.'],
    todos,
    transcript,
  }
}
