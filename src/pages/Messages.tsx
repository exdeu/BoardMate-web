import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate, useSearchParams } from "react-router"
import BottomNav from "../components/BottomNav"
import UserProfileLink from "../components/UserProfileLink"
import {
  api,
  getStoredUser,
  type Booking,
  type Message,
  type MessageThread,
} from "../lib/api"
import {
  joinThread,
  leaveThread,
  onMessageReceived,
  onThreadsChanged,
} from "../lib/messagesHub"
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

function UserAvatar({
  name,
  url,
  className,
}: {
  name: string
  url?: string | null
  className: string
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = Boolean(url && failedUrl !== url)

  return (
    <div
      role="img"
      aria-label={`${name || "User"} profile picture`}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-xs font-bold text-white ${className}`}
    >
      {showImage ? (
        <img
          src={url ?? ""}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover"
          onError={() => setFailedUrl(url ?? null)}
        />
      ) : (
        initials(name)
      )}
    </div>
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

function ContextCard({
  to,
  label,
  title,
  icon,
}: {
  to: string
  label: string
  title: string
  icon: "listing" | "booking"
}) {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      onClick={() => navigate(to)}
      className="inline-flex max-w-full items-center gap-2 rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-left shadow-sm transition-colors hover:border-blue-300 hover:bg-blue-50/60"
      aria-label={`${label}: ${title}`}
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-blue-50 text-xs">
        {icon === "booking" ? "📅" : "🏠"}
      </span>
      <span className="min-w-0">
        <span className="block text-[10px] font-semibold uppercase tracking-wide text-gray-400">
          {label}
        </span>
        <span className="block truncate text-xs font-semibold text-gray-800">
          {title}
        </span>
      </span>
      <span className="shrink-0 text-[11px] font-semibold text-blue-600">
        View →
      </span>
    </button>
  )
}

export default function Messages() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const bookingParam = Number(searchParams.get("booking"))
  const bookingId =
    Number.isFinite(bookingParam) && bookingParam > 0 ? bookingParam : null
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
  const [bookingContext, setBookingContext] = useState<Booking | null>(null)
  const bookingAppliedRef = useRef<number | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const atBottomRef = useRef(true)
  const lastThreadIdRef = useRef<number | null>(null)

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
        setActiveThreadId((prev) =>
          data.some((t) => t.id === prev) ? prev : (data[0]?.id ?? null),
        )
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
    if (!bookingId) {
      setBookingContext(null)
      return
    }
    let active = true
    api
      .getBooking(bookingId)
      .then((b) => {
        if (active) setBookingContext(b)
      })
      .catch(() => {
        if (active) setBookingContext(null)
      })
    return () => {
      active = false
    }
  }, [bookingId])

  useEffect(() => {
    if (!bookingContext || loadingThreads) return
    if (bookingAppliedRef.current === bookingContext.id) return
    bookingAppliedRef.current = bookingContext.id
    const match = threads.find((t) => t.listingId === bookingContext.listingId)
    if (match) setActiveThreadId(match.id)
  }, [bookingContext, loadingThreads, threads])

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
        const lastMessage = data[data.length - 1]
        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  unreadCount: 0,
                  lastMessagePreview: lastMessage?.text ?? "",
                  lastMessageAt: lastMessage?.sentAt ?? t.lastMessageAt,
                }
              : t,
          ),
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

  // Keep the open conversation in the SignalR thread group.
  useEffect(() => {
    if (!userId || !activeThreadId) return
    void joinThread(activeThreadId)
    return () => {
      void leaveThread(activeThreadId)
    }
  }, [userId, activeThreadId])

  // Refresh the conversation list when the other side sends a message.
  useEffect(
    () =>
      onThreadsChanged(() => {
        setThreadsReload((n) => n + 1)
      }),
    [],
  )

  // Append live messages to the open thread. Own sends arrive through both the
  // HTTP response and SignalR, so deduplicate by id.
  useEffect(
    () =>
      onMessageReceived((msg) => {
        if (msg.threadId !== activeThreadId) return
        setMessages((prev) =>
          prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
        )
        setThreads((prev) =>
          prev.map((t) =>
            t.id === msg.threadId
              ? {
                  ...t,
                  lastMessagePreview: msg.text,
                  lastMessageAt: msg.sentAt,
                  unreadCount: 0,
                }
              : t,
          ),
        )
        if (msg.senderId !== userId) {
          void api
            .markThreadRead(msg.threadId, userId)
            .then(() => refreshNavCounts(true))
            .catch(() => undefined)
        }
      }),
    [activeThreadId, userId],
  )

  // Keep the newest message visible only when the user is already at the
  // bottom (or just switched conversations). Never yank them back down while
  // they are reading older messages.
  useEffect(() => {
    const el = messagesContainerRef.current
    if (!el) return
    const threadChanged = lastThreadIdRef.current !== activeThreadId
    lastThreadIdRef.current = activeThreadId
    if (threadChanged || atBottomRef.current) el.scrollTop = el.scrollHeight
  }, [messages, activeThreadId])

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
      const msg = await api.sendMessage(
        activeThreadId,
        userId,
        text,
        bookingId ? { bookingId } : undefined,
      )
      setInput("")
      atBottomRef.current = true
      setMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
      )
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

  function counterpartAvatarUrl(t: MessageThread) {
    return t.renterId === userId ? t.ownerAvatarUrl : t.renterAvatarUrl
  }

  function counterpartUserId(t: MessageThread) {
    return t.renterId === userId ? t.ownerId : t.renterId
  }

  function selectThread(id: number) {
    // Re-selecting the open thread should retry its messages too.
    if (id === activeThreadId) setMessagesReload((n) => n + 1)
    setActiveThreadId(id)
    setSidebarOpen(false)
    if (bookingId) setSearchParams({}, { replace: true })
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
                <div
                  key={t.id}
                  className={`w-full text-left px-3 py-3.5 flex items-start gap-3 rounded-xl border-b border-gray-50 hover:bg-blue-50/50 transition-colors ${
                    activeThreadId === t.id
                      ? "bg-blue-50 border-l-2 border-l-blue-500"
                      : ""
                  }`}
                >
                  <UserAvatar
                    name={counterpartName(t)}
                    url={counterpartAvatarUrl(t)}
                    className="h-10 w-10"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline gap-2">
                      <p
                        className={`text-sm truncate text-gray-900 ${
                          t.unreadCount > 0 ? "font-bold" : "font-semibold"
                        }`}
                      >
                        <UserProfileLink
                          userId={counterpartUserId(t)}
                          className="hover:text-blue-600 hover:underline"
                        >
                          {counterpartName(t) || "Conversation"}
                        </UserProfileLink>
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
                    <button
                      type="button"
                      onClick={() => selectThread(t.id)}
                      className="w-full text-left"
                    >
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
                    </button>
                  </div>
                </div>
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
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-gray-500 p-6 text-center">
              <p>
                {threadsError
                  ? "Conversations could not be loaded."
                  : "Select a conversation."}
              </p>
              {bookingContext && (
                <ContextCard
                  to={`/booking/${bookingContext.id}`}
                  label="Booking"
                  title={`${bookingContext.reference} · ${bookingContext.listingTitle}`}
                  icon="booking"
                />
              )}
            </div>
          ) : (
            <>
              <div className="shrink-0 px-4 py-3 border-b border-gray-100 flex items-center gap-3 bg-white">
                <UserAvatar
                  name={counterpartName(activeThread)}
                  url={counterpartAvatarUrl(activeThread)}
                  className="h-9 w-9"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">
                    <UserProfileLink
                      userId={counterpartUserId(activeThread)}
                      className="hover:text-blue-600 hover:underline"
                    >
                      {counterpartName(activeThread)}
                    </UserProfileLink>
                  </p>
                  <p className="text-xs text-gray-400 truncate">
                    {activeThread.listingTitle}
                  </p>
                </div>
              </div>

              <div
                ref={messagesContainerRef}
                onScroll={(event) => {
                  const el = event.currentTarget
                  atBottomRef.current =
                    el.scrollHeight - el.scrollTop - el.clientHeight < 80
                }}
                className="flex-1 overflow-y-auto px-4 py-3 space-y-3"
              >
                {bookingContext &&
                  !messages.some((m) => m.bookingId === bookingContext.id) && (
                    <div className="flex justify-center">
                      <ContextCard
                        to={`/booking/${bookingContext.id}`}
                        label="Booking"
                        title={`${bookingContext.reference} · ${bookingContext.listingTitle}`}
                        icon="booking"
                      />
                    </div>
                  )}
                {loadingMessages && messages.length > 0 && (
                  <div className="text-center text-[11px] text-gray-400">
                    Refreshing…
                  </div>
                )}
                {loadingMessages && messages.length === 0 ? (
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
                    const senderName = isMe
                      ? `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() || "You"
                      : counterpartName(activeThread)
                    const senderAvatarUrl = isMe
                      ? user?.avatarUrl
                      : counterpartAvatarUrl(activeThread)
                    const listingLabel = msg.listingId
                      ? msg.listingId === activeThread.listingId
                        ? activeThread.listingTitle
                        : `Listing #${msg.listingId}`
                      : ""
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
                          className={`flex items-end gap-2 ${
                            isMe ? "justify-end" : "justify-start"
                          }`}
                        >
                          {!isMe && (
                            <UserAvatar
                              name={senderName}
                              url={senderAvatarUrl}
                              className="h-7 w-7 text-[10px]"
                            />
                          )}
                          <div
                            className={`max-w-[75%] sm:max-w-[70%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed [overflow-wrap:anywhere] ${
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
                          {isMe && (
                            <UserAvatar
                              name={senderName}
                              url={senderAvatarUrl}
                              className="h-7 w-7 text-[10px]"
                            />
                          )}
                        </div>
                        {(msg.listingId || msg.bookingId) && (
                          <div
                            className={`flex ${
                              isMe ? "justify-end" : "justify-start"
                            }`}
                          >
                            {msg.listingId ? (
                              <ContextCard
                                to={`/listing/${msg.listingId}`}
                                label="Listing"
                                title={listingLabel}
                                icon="listing"
                              />
                            ) : (
                              <ContextCard
                                to={`/booking/${msg.bookingId}`}
                                label="Booking"
                                title={
                                  bookingContext &&
                                  bookingContext.id === msg.bookingId
                                    ? `${bookingContext.reference} · ${bookingContext.listingTitle}`
                                    : `Booking #${msg.bookingId}`
                                }
                                icon="booking"
                              />
                            )}
                          </div>
                        )}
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
