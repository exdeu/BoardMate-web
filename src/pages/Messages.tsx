import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router"
import BottomNav from "../components/BottomNav"
import {
  api,
  getStoredUser,
  type Message,
  type MessageThread,
} from "../lib/api"
import { refreshNavCounts } from "../lib/navCounts"

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  )
}

function errorMessage(err: unknown, fallback: string) {
  const message = err instanceof Error ? err.message.trim() : ""
  return message || fallback
}

function parseDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function dayKey(value: string) {
  const date = parseDate(value)
  return date
    ? `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
    : ""
}

function dayLabel(value: string) {
  const date = parseDate(value)
  if (!date) return ""
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  if (sameDay(date, today)) return "Today"
  if (sameDay(date, yesterday)) return "Yesterday"
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    ...(date.getFullYear() === today.getFullYear() ? {} : { year: "numeric" }),
  })
}

function listDate(value: string) {
  const date = parseDate(value)
  if (!date) return ""
  if (sameDay(date, new Date())) {
    return date.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    })
  }
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    ...(date.getFullYear() === new Date().getFullYear()
      ? {}
      : { year: "2-digit" }),
  })
}

function messageTime(value: string) {
  const date = parseDate(value)
  if (!date) return ""
  const time = date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  })
  return sameDay(date, new Date())
    ? time
    : `${date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })} · ${time}`
}

function previewText(text: string) {
  return text?.trim().replace(/\s+/g, " ") || "No messages yet"
}

const URL_PATTERN = /(https?:\/\/[^\s]+)/g

function MessageText({ text }: { text: string }) {
  return (
    <>
      {text.split(URL_PATTERN).map((part, i) => {
        if (!/^https?:\/\//.test(part)) {
          return (
            <span key={i} className="whitespace-pre-wrap break-words">
              {part}
            </span>
          )
        }
        const href = part.replace(/[)\].,;!?]+$/, "")
        return (
          <a
            key={i}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:opacity-80"
          >
            {part}
          </a>
        )
      })}
    </>
  )
}

function ErrorNotice({
  message,
  onRetry,
  onDismiss,
}: {
  message: string
  onRetry?: () => void
  onDismiss?: () => void
}) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs text-red-700"
    >
      <div className="min-w-0 flex-1 leading-relaxed">
        <p className="font-semibold">Something went wrong</p>
        <p className="mt-0.5 break-words">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 font-semibold text-red-700 underline underline-offset-2 hover:text-red-800"
          >
            Try again
          </button>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="shrink-0 text-red-400 transition-colors hover:text-red-700"
        >
          ✕
        </button>
      )}
    </div>
  )
}

export default function Messages() {
  const navigate = useNavigate()
  const user = getStoredUser()
  const userId = user?.id ?? 0
  const [threads, setThreads] = useState<MessageThread[]>([])
  const [activeThreadId, setActiveThreadId] = useState<number | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loadingThreads, setLoadingThreads] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)
  const [threadsError, setThreadsError] = useState("")
  const [messagesError, setMessagesError] = useState("")
  const [sendError, setSendError] = useState("")
  const [threadsReload, setThreadsReload] = useState(0)
  const [messagesReload, setMessagesReload] = useState(0)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!userId) {
      setLoadingThreads(false)
      setThreads([])
      return
    }
    let active = true
    setLoadingThreads(true)
    setThreadsError("")
    api
      .getThreads(userId)
      .then((data) => {
        if (!active) return
        setThreads(data)
        setActiveThreadId((prev) => prev ?? data[0]?.id ?? null)
        setThreadsError("")
      })
      .catch((err) => {
        if (active)
          setThreadsError(errorMessage(err, "Failed to load conversations."))
      })
      .finally(() => {
        if (active) setLoadingThreads(false)
      })
    return () => {
      active = false
    }
  }, [userId, threadsReload])

  useEffect(() => {
    setMessagesError("")
    if (!activeThreadId) {
      setMessages([])
      setLoadingMessages(false)
      return
    }
    const threadId = activeThreadId
    let active = true
    setLoadingMessages(true)
    api
      .getMessages(threadId)
      .then(async (data) => {
        if (!active) return
        setMessages(data)
        setThreads((prev) =>
          prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t)),
        )
        try {
          await api.markThreadRead(threadId, userId)
          void refreshNavCounts(true)
        } catch {
          // Keep the current badge; it refreshes again on navigation.
        }
      })
      .catch((err) => {
        if (!active) return
        setMessages([])
        setMessagesError(errorMessage(err, "Failed to load messages."))
      })
      .finally(() => {
        if (active) setLoadingMessages(false)
      })
    return () => {
      active = false
    }
  }, [activeThreadId, messagesReload])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
  }, [input])

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? null,
    [threads, activeThreadId],
  )

  async function sendMessage() {
    if (sending || !input.trim() || !activeThreadId || !userId) return
    const text = input.trim()
    setSending(true)
    setSendError("")
    try {
      const msg = await api.sendMessage(activeThreadId, userId, text)
      setInput("")
      setMessages((prev) => [...prev, msg])
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThreadId
            ? { ...t, lastMessagePreview: text, lastMessageAt: msg.sentAt }
            : t,
        ),
      )
    } catch (err) {
      setSendError(errorMessage(err, "Failed to send message."))
    } finally {
      setSending(false)
    }
  }

  function counterpartName(t: MessageThread) {
    if (!userId) return t.listingTitle
    return t.renterId === userId ? t.ownerName : t.renterName
  }

  return (
    <div className="h-dvh min-h-0 flex flex-col bg-white pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <header className="shrink-0 border-b border-gray-100 bg-white/95 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate(-1 as any)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            <svg
              viewBox="0 0 20 20"
              className="w-4 h-4 fill-current"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 0 1-1.414 0l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L5.414 9H17a1 1 0 1 1 0 2H5.414l4.293 4.293a1 1 0 0 1 0 1.414z"
                clipRule="evenodd"
              />
            </svg>
            <span className="hidden sm:inline">Back</span>
          </button>
          <span className="font-bold text-blue-600">Messages</span>
          <button
            className="sm:hidden border border-gray-200 p-2 rounded-xl text-gray-500"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle conversations"
            aria-expanded={sidebarOpen}
          >
            ☰
          </button>
        </div>
      </header>

      <div className="relative flex flex-1 overflow-hidden max-w-6xl w-full mx-auto">
        <aside
          className={`w-full sm:w-80 shrink-0 border-r border-gray-100 flex flex-col ${
            sidebarOpen ? "absolute inset-0 z-30 bg-white" : "hidden sm:flex"
          }`}
        >
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between gap-2">
            <span className="font-semibold text-sm text-gray-900">
              Conversations
            </span>
            <button
              type="button"
              onClick={() => setThreadsReload((n) => n + 1)}
              disabled={loadingThreads}
              aria-label="Refresh conversations"
              title="Refresh conversations"
              className="text-gray-400 hover:text-blue-600 disabled:opacity-40 transition-colors"
            >
              <svg
                viewBox="0 0 20 20"
                className="w-4 h-4 fill-current"
                aria-hidden="true"
              >
                <path d="M10 2a8 8 0 1 0 7.75 6h-2.06A6 6 0 1 1 10 4c1.67 0 3.18.68 4.27 1.78L11 9h7V2l-2.3 2.3A7.96 7.96 0 0 0 10 2z" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {threadsError && !loadingThreads ? (
              <ErrorNotice
                message={threadsError}
                onRetry={() => setThreadsReload((n) => n + 1)}
              />
            ) : loadingThreads ? (
              <div className="p-1 text-sm text-gray-500">
                Loading conversations…
              </div>
            ) : threads.length === 0 ? (
              <div className="p-1 text-sm text-gray-500">
                No conversations yet.
              </div>
            ) : (
              threads.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveThreadId(t.id)
                    setSidebarOpen(false)
                  }}
                  className={`w-full text-left px-3 py-3.5 flex items-start gap-3 rounded-xl border-b border-gray-50 hover:bg-blue-50/50 transition-colors ${
                    activeThreadId === t.id
                      ? "bg-blue-50 border-l-2 border-l-blue-500"
                      : ""
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {initials(counterpartName(t))}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline gap-2">
                      <p
                        className={`text-sm truncate text-gray-900 ${
                          t.unreadCount > 0 ? "font-bold" : "font-semibold"
                        }`}
                      >
                        {counterpartName(t) || "Conversation"}
                      </p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-xs text-gray-400">
                          {listDate(t.lastMessageAt) || "—"}
                        </span>
                        {t.unreadCount > 0 && (
                          <span className="inline-flex min-w-4 h-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                            {t.unreadCount > 99 ? "99+" : t.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 truncate mt-0.5">
                      {t.listingTitle}
                    </p>
                    <p
                      className={`text-xs truncate mt-0.5 ${
                        t.unreadCount > 0
                          ? "font-medium text-gray-700"
                          : "text-gray-500"
                      }`}
                    >
                      {previewText(t.lastMessagePreview)}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        <div
          className={`min-w-0 flex-1 flex-col overflow-hidden ${
            sidebarOpen ? "hidden sm:flex" : "flex"
          }`}
        >
          {!userId ? (
            <div className="flex-1 flex items-center justify-center text-gray-500 p-6 text-center">
              Please sign in to view messages.
            </div>
          ) : !activeThread ? (
            <div className="flex-1 flex items-center justify-center text-gray-500 p-6 text-center">
              {threadsError
                ? "Conversations could not be loaded."
                : "Select a conversation."}
            </div>
          ) : (
            <>
              <div className="shrink-0 px-4 py-3 border-b border-gray-100 flex items-center gap-3 bg-white">
                <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                  {initials(counterpartName(activeThread))}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">
                    {counterpartName(activeThread)}
                  </p>
                  <p className="text-xs text-gray-400 truncate">
                    {activeThread.listingTitle}
                  </p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                {loadingMessages ? (
                  <div className="text-sm text-gray-500">Loading messages…</div>
                ) : messagesError ? (
                  <ErrorNotice
                    message={messagesError}
                    onRetry={() => setMessagesReload((n) => n + 1)}
                  />
                ) : messages.length === 0 ? (
                  <div className="text-sm text-gray-500">No messages yet.</div>
                ) : (
                  messages.map((msg, index) => {
                    const isMe = msg.senderId === userId
                    const previous = messages[index - 1]
                    const showDay =
                      !previous ||
                      dayKey(previous.sentAt) !== dayKey(msg.sentAt)
                    return (
                      <div key={msg.id} className="space-y-3">
                        {showDay && (
                          <div className="flex items-center gap-3 py-1">
                            <span className="h-px flex-1 bg-gray-100" />
                            <span className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                              {dayLabel(msg.sentAt) || "Unknown date"}
                            </span>
                            <span className="h-px flex-1 bg-gray-100" />
                          </div>
                        )}
                        <div
                          className={`flex ${
                            isMe ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[85%] sm:max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed [overflow-wrap:anywhere] ${
                              isMe
                                ? "bg-blue-600 text-white rounded-br-sm"
                                : "bg-gray-100 text-gray-900 rounded-bl-sm"
                            }`}
                          >
                            <MessageText text={msg.text ?? ""} />
                            <p
                              className={`text-[11px] mt-1 ${
                                isMe ? "text-blue-100" : "text-gray-400"
                              }`}
                            >
                              {messageTime(msg.sentAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              {sendError && (
                <div className="shrink-0 border-t border-red-100 bg-white px-4 py-2">
                  <ErrorNotice
                    message={sendError}
                    onRetry={() => void sendMessage()}
                    onDismiss={() => setSendError("")}
                  />
                </div>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  void sendMessage()
                }}
                className="shrink-0 px-4 py-3 border-t border-gray-100 flex items-end gap-2 bg-white"
              >
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      void sendMessage()
                    }
                  }}
                  placeholder="Type a message…"
                  aria-label="Type a message"
                  rows={1}
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-2.5 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none max-h-[120px] overflow-y-auto"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-busy={sending}
                  className="shrink-0 w-10 h-10 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 text-white rounded-full flex items-center justify-center transition-colors"
                  aria-label="Send message"
                >
                  {sending ? "…" : "➤"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
