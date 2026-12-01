import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from "@microsoft/signalr"
import { API_BASE, type Message } from "./api"
import { refreshNavCounts } from "./navCounts"

type MessageListener = (message: Message) => void
type ThreadsListener = () => void
export type HubStatus = "connected" | "connecting" | "disconnected" | "offline"
type StatusListener = (status: HubStatus) => void

const messageListeners = new Set<MessageListener>()
const threadsListeners = new Set<ThreadsListener>()
const statusListeners = new Set<StatusListener>()

let connection: HubConnection | null = null
let connectionUserId: number | null = null
let joinedThreadId: number | null = null
let startPromise: Promise<void> | null = null
let status: HubStatus = "disconnected"

export function getHubStatus() {
  return status
}

export function onHubStatusChanged(listener: StatusListener) {
  statusListeners.add(listener)
  return () => {
    statusListeners.delete(listener)
  }
}

function setStatus(next: HubStatus) {
  if (status === next) return
  status = next
  statusListeners.forEach((listener) => listener(next))
}

function hubUrl(userId: number) {
  const base = API_BASE.replace(/\/api\/?$/, "")
  return `${base}/hubs/messages?userId=${encodeURIComponent(String(userId))}`
}

export function onMessageReceived(listener: MessageListener) {
  messageListeners.add(listener)
  return () => {
    messageListeners.delete(listener)
  }
}

export function onThreadsChanged(listener: ThreadsListener) {
  threadsListeners.add(listener)
  return () => {
    threadsListeners.delete(listener)
  }
}

export async function syncMessagesHub(userId: number | null) {
  if (connectionUserId === userId) {
    if (userId) await startConnection()
    return
  }

  await stopMessagesHub()
  if (!userId) {
    setStatus("offline")
    return
  }

  console.info("[messages] connecting to", hubUrl(userId))
  connection = new HubConnectionBuilder()
    .withUrl(hubUrl(userId))
    .withAutomaticReconnect()
    .configureLogging(LogLevel.Warning)
    .build()
  connectionUserId = userId

  connection.on("messageReceived", (message: Message) => {
    messageListeners.forEach((listener) => listener(message))
  })
  connection.on("threadsChanged", () => {
    void refreshNavCounts(true)
    threadsListeners.forEach((listener) => listener())
  })
  connection.onreconnecting(() => setStatus("connecting"))
  connection.onreconnected(() => {
    setStatus("connected")
    void refreshNavCounts(true)
    if (joinedThreadId !== null) void connection?.invoke("JoinThread", joinedThreadId)
  })
  connection.onclose(() => setStatus("disconnected"))

  await startConnection()
}

async function startConnection() {
  if (!connection) return
  if (connection.state === HubConnectionState.Connected) {
    setStatus("connected")
    return
  }
  if (connection.state !== HubConnectionState.Disconnected) return

  setStatus("connecting")
  if (!startPromise) {
    startPromise = connection
      .start()
      .then(() => setStatus("connected"))
      .catch((error) => {
        setStatus("disconnected")
        console.warn("Messages realtime connection failed", error)
      })
      .finally(() => {
        startPromise = null
      })
  }
  await startPromise
}

export async function joinThread(threadId: number | null) {
  if (!connection || threadId === null) return
  joinedThreadId = threadId
  await startConnection()
  if (connection?.state === HubConnectionState.Connected) {
    await connection.invoke("JoinThread", threadId)
  }
}

export async function leaveThread(threadId: number | null) {
  if (!connection || threadId === null) return
  if (joinedThreadId === threadId) joinedThreadId = null
  if (connection.state === HubConnectionState.Connected) {
    await connection.invoke("LeaveThread", threadId)
  }
}

export async function stopMessagesHub() {
  const current = connection
  connection = null
  connectionUserId = null
  joinedThreadId = null
  setStatus("disconnected")
  if (current) await current.stop()
}
