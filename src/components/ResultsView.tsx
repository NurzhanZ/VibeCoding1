import { useState } from 'react'
import type { MeetingReport } from '../types'

type Tab = 'summary' | 'decisions' | 'todos'

function buildReportText(report: MeetingReport): string {
  const lines: string[] = []
  lines.push('РЕЗЮМЕ ВСТРЕЧИ', ...report.summary.map((s) => `- ${s}`), '')
  lines.push('ПРИНЯТЫЕ РЕШЕНИЯ', ...report.decisions.map((d) => `- ${d}`), '')
  lines.push(
    'ЗАДАЧИ (TODO)',
    ...report.todos.map(
      (t) =>
        `- ${t.task}${t.assignee ? ` [Ответственный: ${t.assignee}]` : ''}${
          t.deadline ? ` [Срок: ${t.deadline}]` : ''
        } (${t.status})`,
    ),
  )
  if (report.todos.length === 0) lines.push('- Задачи не обнаружены.')
  return lines.join('\n')
}

export default function ResultsView({ report }: { report: MeetingReport }) {
  const [tab, setTab] = useState<Tab>('summary')
  const [showTranscript, setShowTranscript] = useState(false)
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildReportText(report))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg bg-slate-100 p-1">
          {(
            [
              ['summary', 'Резюме'],
              ['decisions', 'Решения'],
              ['todos', `Задачи (${report.todos.length})`],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                tab === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          onClick={handleCopy}
        >
          {copied ? '✓ Скопировано' : 'Скопировать отчёт'}
        </button>
      </div>

      <div className="mt-5">
        {tab === 'summary' && (
          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
            {report.summary.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        )}
        {tab === 'decisions' && (
          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
            {report.decisions.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        )}
        {tab === 'todos' && (
          <div className="space-y-3">
            {report.todos.length === 0 && (
              <p className="text-sm text-slate-500">Задачи в тексте не обнаружены.</p>
            )}
            {report.todos.map((t, i) => (
              <div key={i} className="rounded-lg border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-800">{t.task}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                  <span className="rounded-full bg-slate-100 px-2 py-1">
                    Ответственный: {t.assignee ?? '—'}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-1">
                    Срок: {t.deadline ?? '—'}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-700">{t.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 border-t border-slate-100 pt-4">
        <button
          type="button"
          className="text-sm font-medium text-indigo-600"
          onClick={() => setShowTranscript((v) => !v)}
        >
          {showTranscript ? '▾ Скрыть исходный транскрипт' : '▸ Показать исходный транскрипт'}
        </button>
        {showTranscript && (
          <pre className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-xs text-slate-600">
            {report.transcript}
          </pre>
        )}
      </div>
    </div>
  )
}
