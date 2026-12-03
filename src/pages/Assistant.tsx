import { useRef, useState, type FormEvent } from "react"
import BottomNav from "../components/BottomNav"
import { api } from "../lib/api"

const NEAREST_LISTING_QUERY = /\b(?:nearest|closest|nearby|near me)\b/i

type ChatMessage = {
  id: string
  role: "assistant" | "user"
  text: string
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message.trim()) return error.message
  return "The assistant could not respond. Please try again."
}

function getCurrentLocation(): Promise<{ latitude: number; longitude: number }> {
  if (!navigator.geolocation) {
    return Promise.reject(
      new Error("This browser does not support location access."),
    )
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude,
        }),
      (error) => {
        const message =
          error.code === error.PERMISSION_DENIED
            ? "Allow location access in your browser to find the nearest listing, then try again."
            : error.code === error.POSITION_UNAVAILABLE
              ? "Your location could not be determined. Check your device location settings and try again."
              : "The location request timed out. Please try again."
        reject(new Error(message))
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 },
    )
  })
}

export default function Assistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I can summarize your bookings and current public listings, compare the lowest prices, and find the nearest listing when you ask and allow location access. I can’t change bookings or make rental decisions.",
    },
  ])
  const [question, setQuestion] = useState("")
  const [error, setError] = useState("")
  const [sending, setSending] = useState(false)
  const sendingRef = useRef(false)

  async function sendQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = question.trim()
    if (!text || sendingRef.current) return

    setError("")
    const userMessage = { id: crypto.randomUUID(), role: "user" as const, text }
    setMessages((current) => [...current, userMessage])
    sendingRef.current = true
    setSending(true)

    try {
      const location = NEAREST_LISTING_QUERY.test(text)
        ? await getCurrentLocation()
        : undefined
      const response = await api.chatWithAssistant(text, location)
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "assistant", text: response.reply },
      ])
      setQuestion("")
    } catch (requestError) {
      setMessages((current) =>
        current.filter((message) => message.id !== userMessage.id),
      )
      setError(getErrorMessage(requestError))
    } finally {
      sendingRef.current = false
      setSending(false)
    }
  }

  return (
    <>
      <BottomNav />
      <main className="min-h-dvh bg-[#f5f8fc] pb-24 md:pl-24 md:pb-8">
        <div className="mx-auto flex min-h-dvh max-w-4xl flex-col px-4 py-6 sm:px-6 md:py-10">
          <header className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              BoardMate support
            </p>
            <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
              Booking and listing assistant
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
              Ask about booking dates, properties, rent, fees, and status, or
              request a summary of current verified listings and their prices,
              including the lowest prices within each currency and billing
              period.
              For nearest-listing questions, your browser will ask to use your
              location.
            </p>
          </header>

          <section
            aria-label="Assistant conversation"
            className="flex min-h-[55dvh] flex-1 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
          >
            <div
              aria-live="polite"
              aria-relevant="additions"
              className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <p
                    className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "rounded-br-md bg-blue-600 text-white"
                        : "rounded-bl-md bg-gray-100 text-gray-800"
                    }`}
                  >
                    {message.text}
                  </p>
                </div>
              ))}
              {sending && (
                <p role="status" className="text-sm text-gray-500">
                  Reviewing your booking and listing details…
                </p>
              )}
              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}
            </div>

            <form
              onSubmit={sendQuestion}
              className="border-t border-gray-100 p-3 sm:p-4"
            >
              <label htmlFor="assistant-question" className="sr-only">
                Ask the booking and listing assistant
              </label>
              <div className="flex items-end gap-2">
                <textarea
                  id="assistant-question"
                  value={question}
                  disabled={sending}
                  onChange={(event) => setQuestion(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault()
                      event.currentTarget.form?.requestSubmit()
                    }
                  }}
                  maxLength={1000}
                  rows={2}
                  placeholder="For example: Summarize current listings and find the lowest prices"
                  className="min-h-12 flex-1 resize-y rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <button
                  type="submit"
                  disabled={sending || !question.trim()}
                  className="min-h-12 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                >
                  {sending ? "Sending…" : "Send"}
                </button>
              </div>
              <p className="mt-2 text-xs leading-5 text-gray-500">
                Each question sends Gemini all bookings on your account and
                verified public listing titles, locations, categories, prices,
                currency, billing period, and status/availability. Lowest-price
                comparisons use matching currency and period. Booking amounts
                are recorded terms, not proof of payment. For nearest-listing
                questions, your browser requests location access; exact
                coordinates go to the BoardMate API for a one-time straight-line
                distance calculation and are not saved or sent to Gemini. Gemini receives the
                nearest listing and rounded distance. Requests are stateless;
                BoardMate does not save this chat. Personal names, IDs,
                references, and notes are not sent. Don’t include passwords,
                bank/card details, or other sensitive information. Confirm
                booking details on your booking page.
              </p>
            </form>
          </section>
        </div>
      </main>
    </>
  )
}
