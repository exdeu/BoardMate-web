import type { ReactNode } from "react"
import { Link } from "react-router"

export default function UserProfileLink({
  userId,
  children,
  className,
}: {
  userId: number
  children: ReactNode
  className?: string
}) {
  return (
    <Link
      to={`/profile/${userId}`}
      className={className}
      onClick={(event) => event.stopPropagation()}
    >
      {children}
    </Link>
  )
}
