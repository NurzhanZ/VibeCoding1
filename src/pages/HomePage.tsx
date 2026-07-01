import { useRef, useState } from 'react'
import UploadPanel from '../components/UploadPanel'
import StatusProgress from '../components/StatusProgress'
import ResultsView from '../components/ResultsView'
import { analyzeTranscript } from '../lib/analyzer'
import { DEMO_TRANSCRIPT } from '../lib/demoTranscript'
import { saveSession } from '../lib/storage'
import type { InputMode, MeetingReport, ProcessingStage } from '../types'

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export default function HomePage() {
  const [mode, setMode] = useState<InputMode>('text')
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [stage, setStage] = useState<ProcessingStage>('idle')
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<MeetingReport | null>(null)
  const [isDemoAudio, setIsDemoAudio] = useState(false)
  const resultsRef = useRef<HTMLDivElement>(null)

  async function handleSubmit() {
    setError(null)
    setReport(null)
    setIsDemoAudio(false)

    try {
      setStage('uploading')
      await wait(500)

      setStage('transcribing')
      await wait(mode === 'audio' ? 900 : 300)

      let transcript: string
      if (mode === 'audio') {
        transcript = DEMO_TRANSCRIPT
        setIsDemoAudio(true)
      } else {
        transcript = text.trim()
      }

      if (!transcript) {
        throw new Error('Не удалось получить текст для анализа. Проверьте введённые данные.')
      }

      setStage('analyzing')
      await wait(500)

      const analyzed = analyzeTranscript(transcript)
      setReport(analyzed)
      setStage('done')

      saveSession({
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        sourceType: mode,
        sourceName: mode === 'audio' ? (file?.name ?? 'audio') : 'Текстовый ввод',
        durationLabel: mode === 'audio' ? (file ? `${(file.size / (1024 * 1024)).toFixed(1)} МБ` : '—') : `${transcript.length} симв.`,
        status: 'done',
        report: analyzed,
      })

      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Произошла непредвиденная ошибка при обработке.'
      setError(message)
      setStage('error')
      saveSession({
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        sourceType: mode,
        sourceName: mode === 'audio' ? (file?.name ?? 'audio') : 'Текстовый ввод',
        durationLabel: '—',
        status: 'error',
        report: null,
        error: message,
      })
    }
  }

  const isProcessing = stage !== 'idle' && stage !== 'done' && stage !== 'error'

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Протокол.AI</h1>
        <p className="mt-2 text-slate-500">
          Загрузите аудиозапись или текст совещания — получите резюме, решения и список задач за пару минут.
        </p>
      </header>

      <div className="space-y-6">
        <UploadPanel
          mode={mode}
          onModeChange={(m) => {
            setMode(m)
            setError(null)
          }}
          text={text}
          onTextChange={setText}
          file={file}
          onFileChange={setFile}
          onSubmit={handleSubmit}
          disabled={isProcessing}
          error={error}
        />

        {stage !== 'idle' && <StatusProgress stage={stage} />}

        {isDemoAudio && report && (
          <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            ⚠️ Демо-режим: реальное распознавание речи требует подключения стороннего STT-сервиса (см. PRD, раздел 7).
            Ниже показан результат анализа на примере тестовой расшифровки, чтобы продемонстрировать полный пайплайн.
          </div>
        )}

        {report && (
          <div ref={resultsRef}>
            <ResultsView report={report} />
          </div>
        )}
      </div>
    </div>
  )
}
