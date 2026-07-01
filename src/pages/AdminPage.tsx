import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ADMIN_CREDENTIALS,
  clearAllSessions,
  deleteSession,
  isAdminAuthenticated,
  loadSessions,
  setAdminAuthenticated,
} from '../lib/storage'
import type { MeetingSession } from '../types'

function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (login === ADMIN_CREDENTIALS.login && password === ADMIN_CREDENTIALS.password) {
      setAdminAuthenticated(true)
      onSuccess()
    } else {
      setError('Неверный логин или пароль.')
    }
  }

  return (
    <div className="mx-auto mt-24 max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="mb-1 text-xl font-bold text-slate-900">Вход в админ-панель</h1>
      <p className="mb-6 text-sm text-slate-500">Демо-доступ: admin / admin123</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:border-indigo-400 focus:outline-none"
          placeholder="Логин"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
        />
        <input
          type="password"
          className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:border-indigo-400 focus:outline-none"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Войти
        </button>
      </form>
      <Link to="/" className="mt-6 block text-center text-sm text-slate-400 hover:text-slate-600">
        ← Вернуться на главную
      </Link>
    </div>
  )
}

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [sessions, setSessions] = useState<MeetingSession[]>([])

  useEffect(() => {
    setSessions(loadSessions())
  }, [])

  const total = sessions.length
  const errors = sessions.filter((s) => s.status === 'error').length
  const totalTasks = sessions.reduce((acc, s) => acc + (s.report?.todos.length ?? 0), 0)

  function handleDelete(id: string) {
    deleteSession(id)
    setSessions(loadSessions())
  }

  function handleClearAll() {
    if (!confirm('Удалить все записи истории? Это действие необратимо.')) return
    clearAllSessions()
    setSessions([])
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Административная панель</h1>
          <p className="text-sm text-slate-500">Мониторинг загрузок и управление данными</p>
        </div>
        <div className="flex gap-3">
          <Link to="/" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            На главную
          </Link>
          <button
            type="button"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            onClick={() => {
              setAdminAuthenticated(false)
              onLogout()
            }}
          >
            Выйти
          </button>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs uppercase tracking-wide text-slate-400">Всего загрузок</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{total}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs uppercase tracking-wide text-slate-400">Ошибок обработки</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{errors}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs uppercase tracking-wide text-slate-400">Извлечено задач</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{totalTasks}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">История сессий</h2>
          {sessions.length > 0 && (
            <button type="button" className="text-sm text-red-600 hover:underline" onClick={handleClearAll}>
              Очистить всё
            </button>
          )}
        </div>
        {sessions.length === 0 ? (
          <p className="text-sm text-slate-500">Пока нет обработанных сессий.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                <th className="py-2">Источник</th>
                <th className="py-2">Тип</th>
                <th className="py-2">Дата</th>
                <th className="py-2">Статус</th>
                <th className="py-2"></th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id} className="border-b border-slate-50">
                  <td className="py-2">{s.sourceName}</td>
                  <td className="py-2">{s.sourceType === 'audio' ? 'Аудио' : 'Текст'}</td>
                  <td className="py-2">{new Date(s.createdAt).toLocaleString('ru-RU')}</td>
                  <td className="py-2">
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        s.status === 'done' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {s.status === 'done' ? 'Готово' : 'Ошибка'}
                    </span>
                  </td>
                  <td className="py-2 text-right">
                    <button type="button" className="text-xs text-red-600 hover:underline" onClick={() => handleDelete(s.id)}>
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(isAdminAuthenticated())

  if (!authed) {
    return <LoginForm onSuccess={() => setAuthed(true)} />
  }

  return <Dashboard onLogout={() => setAuthed(false)} />
}
