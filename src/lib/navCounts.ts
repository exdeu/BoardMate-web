import { api, getStoredUser } from "./api"

export type NavCounts = {
  messages: number
  notifications: number
}

let snapshot: NavCounts = { messages: 0, notifications: 0 }
const listeners = new Set<() => void>()
let inFlight: Promise<void> | null = null

function emit(next: NavCounts) {
  if (
    next.messages === snapshot.messages &&
    next.notifications === snapshot.notifications
  )
    return
  snapshot = next
  listeners.forEach((listener) => listener())
}

export function subscribeNavCounts(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getNavCountsSnapshot() {
  return snapshot
}

/**
 * Loads the counts used by the nav badges from the API:
 * - messages: number of unread messages across the user's conversations
 * - notifications: number of notifications still marked as unread
 */
export function refreshNavCounts(force = false): Promise<void> {
  if (inFlight)
    return force ? inFlight.then(() => refreshNavCounts()) : inFlight

  const userId = getStoredUser()?.id ?? 0
  if (!userId) {
    emit({ messages: 0, notifications: 0 })
    return Promise.resolve()
  }

  inFlight = Promise.allSettled([
    api.getThreads(userId),
    api.getNotifications(userId),
  ])
    .then(([threads, notifications]) => {
      emit({
        messages:
          threads.status === "fulfilled"
            ? threads.value.reduce(
                (total, thread) => total + (thread.unreadCount ?? 0),
                0,
              )
            : 0,
        notifications:
          notifications.status === "fulfilled"
            ? notifications.value.filter((item) => !item.isRead).length
            : 0,
      })
    })
    .finally(() => {
      inFlight = null
    })

  return inFlight
}
