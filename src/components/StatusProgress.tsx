import type { ProcessingStage } from '../types'

const STEPS: { key: ProcessingStage; label: string }[] = [
  { key: 'uploading', label: 'Загрузка' },
  { key: 'transcribing', label: 'Транскрибация' },
  { key: 'analyzing', label: 'Анализ' },
  { key: 'done', label: 'Готово' },
]

export default function StatusProgress({ stage }: { stage: ProcessingStage }) {
  const currentIndex = STEPS.findIndex((s) => s.key === stage)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        {STEPS.map((step, idx) => {
          const isDone = currentIndex > idx || stage === 'done'
          const isActive = currentIndex === idx && stage !== 'done'
          return (
            <div key={step.key} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition ${
                    isDone
                      ? 'bg-emerald-500 text-white'
                      : isActive
                        ? 'animate-pulse bg-indigo-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isDone ? '✓' : idx + 1}
                </div>
                <span className={`text-xs font-medium ${isActive ? 'text-indigo-600' : 'text-slate-500'}`}>
                  {step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div className={`mx-2 h-0.5 flex-1 ${currentIndex > idx ? 'bg-emerald-500' : 'bg-slate-200'}`} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
