import { useState } from "react";
import { useNavigate } from "react-router";
import BottomNav from "../components/BottomNav";

type Filter = "all" | "unread" | "bookings";
type NotificationType = "inquiry" | "booking" | "payment" | "listing" | "message" | "review";

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    type: "inquiry" as NotificationType,
    title: "New rental inquiry",
    message: "Ana Villanueva asked if your Clean Single Room in Grace Park is still available.",
    time: "5 minutes ago",
    unread: true,
    action: "Open conversation",
    path: "/messages",
  },
  {
    id: 2,
    type: "booking" as NotificationType,
    title: "Booking request received",
    message: "A renter requested a 12-month stay starting October 15 for your Caloocan listing.",
    time: "8 minutes ago",
    unread: true,
    action: "Review request",
    path: "/messages",
  },
  {
    id: 3,
    type: "payment" as NotificationType,
    title: "Payment needs confirmation",
    message: "Jessa Santos submitted proof of payment for Furnished Room in Makati CBD.",
    time: "1 hour ago",
    unread: true,
    action: "Review payment",
    path: "/booking-confirmation",
  },
  {
    id: 4,
    type: "listing" as NotificationType,
    title: "Listing approved",
    message: "Minimalist Studio with Nature View passed review and is now visible to renters.",
    time: "Yesterday",
    unread: false,
    action: "View listings",
    path: "/my-listings",
  },
  {
    id: 5,
    type: "message" as NotificationType,
    title: "New message from Marco",
    message: "The BGC studio is still available for December. Marco is waiting for your move-in date.",
    time: "Yesterday",
    unread: false,
    action: "Read message",
    path: "/messages",
  },
  {
    id: 6,
    type: "review" as NotificationType,
    title: "You received a new review",
    message: "A previous tenant rated Spacious 2BR Condo in Ortigas 5 stars.",
    time: "2 days ago",
    unread: false,
    action: "View profile",
    path: "/profile",
  },
];

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "bookings", label: "Bookings" },
];

function NotificationIcon({ type }: { type: NotificationType }) {
  const styles: Record<NotificationType, string> = {
    inquiry: "bg-violet-100 text-violet-600",
    booking: "bg-blue-100 text-blue-600",
    payment: "bg-emerald-100 text-emerald-600",
    listing: "bg-sky-100 text-sky-600",
    message: "bg-amber-100 text-amber-600",
    review: "bg-rose-100 text-rose-600",
  };

  return (
    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${styles[type]}`}>
      {type === "booking" || type === "payment" ? (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
          {type === "payment" && <path d="m9 16 2 2 4-4" />}
        </svg>
      ) : type === "listing" ? (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 11 12 3l9 8" />
          <path d="M5 10v11h14V10M9 21v-6h6v6" />
        </svg>
      ) : type === "review" ? (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10Z" />
        </svg>
      )}
    </div>
  );
}

export default function Notifications() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>("all");
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter((notification) => notification.unread).length;
  const visibleNotifications = notifications.filter((notification) => {
    if (filter === "unread") return notification.unread;
    if (filter === "bookings") return notification.type === "booking" || notification.type === "payment";
    return true;
  });

  function openNotification(id: number, path: string) {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, unread: false } : notification,
      ),
    );
    navigate(path);
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-3xl mx-auto h-16 px-3 sm:px-5 flex items-center justify-between gap-3">
          <button
            onClick={() => navigate(-1 as any)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 0 1-1.414 0l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L5.414 9H17a1 1 0 1 1 0 2H5.414l4.293 4.293a1 1 0 0 1 0 1.414Z" clipRule="evenodd" />
            </svg>
            <span className="hidden sm:inline">Back</span>
          </button>
          <div className="text-center">
            <h1 className="font-bold text-gray-900">Notifications</h1>
            <p className="text-xs text-gray-400">{unreadCount} unread</p>
          </div>
          <button
            onClick={() =>
              setNotifications((current) =>
                current.map((notification) => ({ ...notification, unread: false })),
              )
            }
            disabled={unreadCount === 0}
            className="text-xs sm:text-sm font-semibold text-blue-600 disabled:text-gray-300 hover:text-blue-700 transition-colors"
          >
            Mark all read
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-3 sm:px-5 py-5 sm:py-6 space-y-5">
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1 w-fit">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                filter === item.id
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {item.label}
              {item.id === "unread" && unreadCount > 0 && (
                <span className="ml-1.5 text-[10px] bg-blue-600 text-white rounded-full px-1.5 py-0.5">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {visibleNotifications.length > 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden divide-y divide-gray-100">
            {visibleNotifications.map((notification) => (
              <article
                key={notification.id}
                className={`relative p-4 sm:p-5 flex items-start gap-3 sm:gap-4 ${
                  notification.unread ? "bg-blue-50/45" : "bg-white"
                }`}
              >
                {notification.unread && (
                  <span className="absolute top-5 right-4 w-2 h-2 rounded-full bg-blue-600" aria-label="Unread" />
                )}
                <NotificationIcon type={notification.type} />
                <div className="min-w-0 flex-1 pr-3">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-3">
                    <h2 className="font-semibold text-gray-900 text-sm">{notification.title}</h2>
                    <span className="text-xs text-gray-400 shrink-0">{notification.time}</span>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed mt-1">{notification.message}</p>
                  <button
                    onClick={() => openNotification(notification.id, notification.path)}
                    className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    {notification.action}
                    <span aria-hidden="true"> →</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-2xl py-14 px-5 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M13.7 21a2 2 0 0 1-3.4 0" />
              </svg>
            </div>
            <h2 className="font-semibold text-gray-900 mt-4">You're all caught up</h2>
            <p className="text-sm text-gray-500 mt-1">There are no notifications in this view.</p>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
