import { useRef, useState } from 'react'
import type { InputMode } from '../types'

const ACCEPTED_TYPES = ['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/m4a']
const ACCEPTED_EXTENSIONS = ['.mp3', '.m4a']
const MAX_FILE_SIZE_MB = 300

interface UploadPanelProps {
  mode: InputMode
  onModeChange: (mode: InputMode) => void
  text: string
  onTextChange: (text: string) => void
  file: File | null
  onFileChange: (file: File | null) => void
  onSubmit: () => void
  disabled: boolean
  error: string | null
}

function isAcceptedFile(file: File): boolean {
  const lowerName = file.name.toLowerCase()
  const hasExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
  const hasType = ACCEPTED_TYPES.includes(file.type) || file.type === ''
  return hasExt || hasType
}

export default function UploadPanel({
  mode,
  onModeChange,
  text,
  onTextChange,
  file,
  onFileChange,
  onSubmit,
  disabled,
  error,
}: UploadPanelProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function validateAndSet(candidate: File | null) {
    if (!candidate) {
      onFileChange(null)
      return
    }
    if (!isAcceptedFile(candidate)) {
      setLocalError('Неподдерживаемый формат файла. Загрузите файл в формате MP3 или M4A.')
      onFileChange(null)
      return
    }
    if (candidate.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setLocalError(`Файл слишком большой. Максимальный размер — ${MAX_FILE_SIZE_MB} МБ.`)
      onFileChange(null)
      return
    }
    setLocalError(null)
    onFileChange(candidate)
  }

  const canSubmit = mode === 'audio' ? !!file : text.trim().length > 0

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 inline-flex rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          className={`rounded-md px-4 py-2 text-sm font-medium transition ${
            mode === 'audio' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
          }`}
          onClick={() => onModeChange('audio')}
        >
          Загрузить аудио
        </button>
        <button
          type="button"
          className={`rounded-md px-4 py-2 text-sm font-medium transition ${
            mode === 'text' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
          }`}
          onClick={() => onModeChange('text')}
        >
          Вставить текст
        </button>
      </div>

      {mode === 'audio' ? (
        <div
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition ${
            isDragging ? 'border-indigo-400 bg-indigo-50' : 'border-slate-300'
          }`}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            validateAndSet(e.dataTransfer.files[0] ?? null)
          }}
        >
          <p className="text-slate-600">
            Перетащите сюда аудиофайл совещания (MP3, M4A) или
            {' '}
            <button
              type="button"
              className="font-semibold text-indigo-600 underline underline-offset-2"
              onClick={() => inputRef.current?.click()}
            >
              выберите файл
            </button>
          </p>
          <p className="mt-2 text-xs text-slate-400">Максимальный размер — {MAX_FILE_SIZE_MB} МБ</p>
          <input
            ref={inputRef}
            type="file"
            accept=".mp3,.m4a,audio/mpeg,audio/mp4,audio/x-m4a"
            className="hidden"
            onChange={(e) => validateAndSet(e.target.files?.[0] ?? null)}
          />
          {file && (
            <div className="mt-4 rounded-lg bg-slate-50 px-4 py-2 text-sm text-slate-700">
              📎 {file.name} ({(file.size / (1024 * 1024)).toFixed(1)} МБ)
            </div>
          )}
        </div>
      ) : (
        <textarea
          className="h-48 w-full resize-y rounded-xl border border-slate-300 p-4 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none"
          placeholder="Вставьте текстовую расшифровку совещания..."
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
        />
      )}

      {(localError || error) && (
        <p className="mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{localError || error}</p>
      )}

      <button
        type="button"
        className="mt-5 w-full rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        disabled={!canSubmit || disabled}
        onClick={onSubmit}
      >
        Проанализировать
      </button>
    </div>
  )
}
