const defaultApiBase = (() => {
  if (typeof window !== "undefined") {
    const { protocol, hostname } = window.location
    const host = hostname || "localhost"
    return `${protocol}//${host}:5280/api`
  }
  return "http://localhost:5280/api"
})()

// In dev/preview on port 8443, go through the Vite proxy so the browser only
// needs the port it loaded the app from. This avoids LAN firewall/host issues
// with 5280.
const useDevProxy = import.meta.env.DEV || window.location.port === "8443"
export const API_BASE =
  import.meta.env.VITE_API_URL ?? (useDevProxy ? "/api" : defaultApiBase)

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("token")
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  }
  if (token)
    (headers as Record<string, string>).Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    const text = await res.text()
    let message = text || `Request failed: ${res.status}`
    try {
      const data = JSON.parse(text)
      if (data && typeof data.message === "string") message = data.message
      else if (data && typeof data.title === "string") message = data.title
    } catch {
      /* not json */
    }
    throw new Error(message)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export type User = {
  id: number
  email: string
  firstName: string
  lastName: string
  role: string
  phone?: string
  birthday?: string | null
  province?: string | null
  gender?: string | null
  createdAt?: string
  isVerified: boolean
}

export type AuthResponse = {
  token: string
  user: User
}

export type UserProfile = {
  id: number
  email: string
  firstName: string
  lastName: string
  role: string
  phone: string | null
  birthday: string | null
  province: string | null
  gender: string | null
  isVerified: boolean
  createdAt: string
}

export type UpdateProfilePayload = {
  firstName: string
  lastName: string
  email: string
  phone: string | null
  birthday: string | null
  province: string | null
  gender: string | null
}

export type ProfileResponse = {
  user: UserProfile
  token: string
}

export type OtpVerificationResponse = {
  verified: boolean
  message?: string
}

type CreateThreadPayload = {
  listingId: number
  recipientId?: number
  initialMessage?: string
}

export type Listing = {
  id: number
  ownerId: number
  ownerName: string
  title: string
  description: string
  location: string
  latitude?: number | null
  longitude?: number | null
  category: string
  price: number
  currency: string
  period: string
  rating: number
  reviewsCount: number
  /** 0=pending, 1=verified, 2=revoked, 3=rejected. */
  verified: number
  status: string
  availability?: string
  currentTenantName?: string | null
  statusDetail?: string | null
  reference?: string | null
  tags: string[]
  photos: string[]
  amenities?: string[]
  rules?: string[]
  safetyConfirmations?: string[]
  safetyProofs?: string[]
  createdAt?: string
}

export type Booking = {
  id: number
  reference: string
  listingId: number
  listingTitle: string
  renterId: number
  renterName: string
  ownerId: number
  ownerName: string
  moveInDate: string
  durationMonths: number
  monthlyRent: number
  deposit: number
  advanceRent: number
  totalDue: number
  status: string
  createdAt: string
}

export type MessageThread = {
  id: number
  listingId: number
  listingTitle: string
  renterId: number
  renterName: string
  ownerId: number
  ownerName: string
  type: string
  lastMessageAt: string
  lastMessagePreview: string
  unreadCount: number
}

export type Message = {
  id: number
  threadId: number
  senderId: number
  senderName: string
  text: string
  type: string
  bookingId?: number | null
  listingId?: number | null
  sentAt: string
}

export type NotificationItem = {
  id: number
  userId: number
  title: string
  body: string
  type: string
  isRead: boolean
  link?: string | null
  createdAt: string
}

export type ListingReview = {
  id: number;
  listingId: number;
  listingTitle: string;
  reviewerId: number;
  reviewerName: string;
  bookingId: number;
  rating: number;
  comment: string | null;
  createdAt: string;
};

export type UserReview = {
  id: number;
  reviewedUserId: number;
  reviewedUserName: string;
  reviewerId: number;
  reviewerName: string;
  bookingId: number;
  rating: number;
  comment: string | null;
  createdAt: string;
};

export type DashboardSummary = {
  totalListings: number
  activeListings: number
  rentingListings: number
  pendingBookings: number
  unreadNotifications: number
  monthlyRevenue: number
}

export const api = {
  getListings: (params?: {
    category?: string
    location?: string
    maxPrice?: number
    search?: string
  }) => {
    const qs = new URLSearchParams()
    if (params?.category) qs.set("category", params.category)
    if (params?.location) qs.set("location", params.location)
    if (params?.maxPrice) qs.set("maxPrice", String(params.maxPrice))
    if (params?.search) qs.set("search", params.search)
    const suffix = qs.toString() ? `?${qs}` : ""
    return request<Listing[]>(`/listings${suffix}`)
  },
  getListing: (id: number | string) => request<Listing>(`/listings/${id}`),
  getAdminListings: () => request<Listing[]>("/listings/admin/all"),
  getOwnerListings: (ownerId: number) => request<Listing[]>(`/listings/owner/${ownerId}`),
  createListing: (
    data: Partial<Listing> & {
      title: string
      description: string
      location: string
      category: string
      price: number
    },
  ) =>
    request<Listing>("/listings", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateListing: (
    id: number,
    data: Partial<Listing> & {
      title: string
      description: string
      location: string
      category: string
      price: number
    },
  ) =>
    request<void>(`/listings/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  setListingVerification: (id: number, verified: number, note?: string) =>
    request<Listing>(`/listings/${id}/verification`, {
      method: "PATCH",
      body: JSON.stringify({ verified, ...(note ? { note } : {}) }),
    }),

  getBookings: (userId?: number, role?: string) => {
    const qs = new URLSearchParams()
    if (userId) qs.set("userId", String(userId))
    if (role) qs.set("role", role)
    const suffix = qs.toString() ? `?${qs}` : ""
    return request<Booking[]>(`/bookings${suffix}`)
  },
  getBooking: (id: number | string) => request<Booking>(`/bookings/${id}`),
  createBooking: (
    renterId: number,
    data: {
      listingId: number
      moveInDate: string
      durationMonths: number
      note?: string
    },
  ) =>
    request<Booking>(`/bookings?renterId=${renterId}`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateBookingStatus: (id: number, status: string) =>
    request<Booking>(`/bookings/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  getThreads: (userId: number) =>
    request<MessageThread[]>(`/messages/threads?userId=${userId}`),
  getMessages: (threadId: number) =>
    request<Message[]>(`/messages/threads/${threadId}`),
  sendMessage: (
    threadId: number,
    senderId: number,
    text: string,
    context?: { listingId?: number; bookingId?: number },
  ) =>
    request<Message>(`/messages/threads/${threadId}?senderId=${senderId}`, {
      method: "POST",
      body: JSON.stringify({ text, ...context }),
    }),
  markThreadRead: (threadId: number, userId: number) =>
    request<void>(`/messages/threads/${threadId}/read?userId=${userId}`, {
      method: "POST",
    }),
  createThread: (userId: number, data: CreateThreadPayload) =>
    request<MessageThread>(`/messages/threads?userId=${userId}`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getListingReviews: (listingId: number | string) =>
    request<ListingReview[]>(`/ListingReviews?listingId=${listingId}`),
  getUserReviews: (params?: { reviewedUserId?: number; reviewerId?: number }) => {
    const qs = new URLSearchParams()
    if (params?.reviewedUserId) qs.set("reviewedUserId", String(params.reviewedUserId))
    if (params?.reviewerId) qs.set("reviewerId", String(params.reviewerId))
    const suffix = qs.toString() ? `?${qs}` : ""
    return request<UserReview[]>(`/UserReviews${suffix}`)
  },

  getNotifications: (userId: number) =>
    request<NotificationItem[]>(`/notifications?userId=${userId}`),
  markNotificationRead: (id: number) =>
    request<void>(`/notifications/${id}/read`, { method: "PATCH" }),
  markAllNotificationsRead: (userId: number) =>
    request<void>(`/notifications/read-all?userId=${userId}`, {
      method: "POST",
    }),

  getDashboardSummary: (ownerId?: number) =>
    request<DashboardSummary>(
      `/dashboard/summary${ownerId ? `?ownerId=${ownerId}` : ""}`,
    ),

  login: (email: string, password: string) =>
    request<AuthResponse>(`/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (data: any) =>
    request<AuthResponse>(`/auth/register`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getProfile: () => request<UserProfile>(`/users/me`),
  updateProfile: (data: UpdateProfilePayload) =>
    request<ProfileResponse>(`/users/me`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>(`/users/me/change-password`, {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  sendOtp: (phone: string, purpose = "register") =>
    request<{
      message: string
      phone: string
      expiresInSeconds: number
      devCode?: string
    }>(`/auth/send-otp`, {
      method: "POST",
      body: JSON.stringify({ phone, purpose }),
    }),
  verifyOtp: (phone: string, code: string, purpose = "register") =>
    request<OtpVerificationResponse>(`/auth/verify-otp`, {
      method: "POST",
      body: JSON.stringify({ phone, code, purpose }),
    }),
}

export function getStoredUser(): User | null {
  const raw = localStorage.getItem("user")
  if (!raw) return null
  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}
