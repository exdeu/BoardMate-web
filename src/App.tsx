import { useEffect } from "react"
import { RouterProvider } from "react-router"
import { getStoredUser } from "./lib/api"
import { syncMessagesHub } from "./lib/messagesHub"
import { router } from "./routes"

export default function App() {
  useEffect(() => {
    const sync = () => void syncMessagesHub(getStoredUser()?.id ?? null)
    sync()
    window.addEventListener("boardmate:user-changed", sync)
    window.addEventListener("focus", sync)
    return () => {
      window.removeEventListener("boardmate:user-changed", sync)
      window.removeEventListener("focus", sync)
      void syncMessagesHub(null)
    }
  }, [])

  return <RouterProvider router={router} />
}
