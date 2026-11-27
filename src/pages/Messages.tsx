import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import BottomNav from "../components/BottomNav"
import {
  api,
  getStoredUser,
  type Message,
  type MessageThread,
} from "../lib/api"

function initials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "U"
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
  const [error, setError] = useState("")
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!userId) {
      setLoadingThreads(false)
      return
    }
    let active = true
    setLoadingThreads(true)
    api
      .getThreads(userId)
      .then((data) => {
        if (!active) return
        setThreads(data)
        setActiveThreadId((prev) => prev ?? data[0]?.id ?? null)
        setError("")
      })
      .catch((e) => {
        if (active)
          setError(
            e instanceof Error ? e.message : "Failed to load conversations",
          )
      })
      .finally(() => {
        if (active) setLoadingThreads(false)
      })
    return () => {
      active = false
    }
  }, [userId])

  useEffect(() => {
    if (!activeThreadId) {
      setMessages([])
      return
    }
    let active = true
    setLoadingMessages(true)
    api
      .getMessages(activeThreadId)
      .then((data) => {
        if (active) setMessages(data)
      })
      .catch(() => {
        if (active) setMessages([])
      })
      .finally(() => {
        if (active) setLoadingMessages(false)
      })
    return () => {
      active = false
    }
  }, [activeThreadId])

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? null,
    [threads, activeThreadId],
  )

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || !activeThreadId || !userId) return
    const text = input.trim()
    setInput("")
    try {
      const msg = await api.sendMessage(activeThreadId, userId, text)
      setMessages((prev) => [...prev, msg])
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThreadId
            ? { ...t, lastMessagePreview: text, lastMessageAt: msg.sentAt }
            : t,
        ),
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message")
      setInput(text)
    }
  }

  function counterpartName(t: MessageThread) {
    if (!userId) return t.listingTitle
    return t.renterId === userId ? t.ownerName : t.renterName
  }

  return (
    <div className="h-dvh min-h-0 flex flex-col bg-white pb-16">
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
          <div className="px-4 py-3 border-b border-gray-100 font-semibold text-sm text-gray-900">
            Conversations
          </div>
          <div className="flex-1 overflow-y-auto">
            {loadingThreads ? (
              <div className="p-4 text-sm text-gray-500">
                Loading conversations…
              </div>
            ) : threads.length === 0 ? (
              <div className="p-4 text-sm text-gray-500">
                No conversations yet.
              </div>
            ) : (
              threads.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveThreadId(t.id)
                    setSidebarOpen(false)
                  }}
                  className={`w-full text-left px-4 py-3.5 flex items-start gap-3 border-b border-gray-50 hover:bg-blue-50/50 transition-colors ${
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
                      <p className="text-sm font-semibold truncate text-gray-900">
                        {counterpartName(t) || "Conversation"}
                      </p>
                      <span className="text-xs shrink-0 text-gray-400">
                        {new Date(t.lastMessageAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 truncate mt-0.5">
                      {t.listingTitle}
                    </p>
                    <p className="text-xs truncate mt-0.5 text-gray-500">
                      {t.lastMessagePreview}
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
              Select a conversation.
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
                ) : messages.length === 0 ? (
                  <div className="text-sm text-gray-500">No messages yet.</div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderId === userId
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${
                          isMe ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                            isMe
                              ? "bg-blue-600 text-white rounded-br-sm"
                              : "bg-gray-100 text-gray-900 rounded-bl-sm"
                          }`}
                        >
                          <p>{msg.text}</p>
                          <p
                            className={`text-[11px] mt-1 ${
                              isMe ? "text-blue-100" : "text-gray-400"
                            }`}
                          >
                            {new Date(msg.sentAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              {error && (
                <div className="px-4 py-2 text-xs text-red-600 border-t border-red-100">
                  {error}
                </div>
              )}
              <form
                onSubmit={sendMessage}
                className="shrink-0 px-4 py-3 border-t border-gray-100 flex items-end gap-2 bg-white"
              >
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      sendMessage(e as any)
                    }
                  }}
                  placeholder="Type a message…"
                  rows={1}
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-2.5 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="shrink-0 w-10 h-10 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 text-white rounded-full flex items-center justify-center transition-colors"
                  aria-label="Send message"
                >
                  ➤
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
