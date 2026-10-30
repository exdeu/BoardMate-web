import { useState } from "react";
import { useNavigate } from "react-router";
import BottomNav from "../components/BottomNav";

const THREADS = [
  {
    id: 6,
    name: "Ana Villanueva",
    avatar: "AV",
    color: "bg-amber-500",
    listing: "Clean Single Room — Boarding House",
    lastMessage: "I sent a request for the room. I'm hoping to move in on October 15.",
    time: "5m ago",
    unread: 1,
    online: true,
    type: "owner_inquiry",
  },
  {
    id: 1,
    name: "Marco Reyes",
    avatar: "MR",
    color: "bg-blue-600",
    listing: "Modern Studio Unit near BGC",
    lastMessage: "Sure! The unit is still available for December. Let me know your preferred move-in date.",
    time: "2m ago",
    unread: 2,
    online: true,
    type: "booking_request",
  },
  {
    id: 2,
    name: "Jessa Santos",
    avatar: "JS",
    color: "bg-violet-500",
    listing: "Furnished Room in Makati CBD",
    lastMessage: "Hi! I already sent the deposit. Please confirm receipt.",
    time: "1h ago",
    unread: 1,
    online: false,
    type: "payment",
  },
  {
    id: 3,
    name: "Ramon dela Cruz",
    avatar: "RC",
    color: "bg-emerald-500",
    listing: "Bed Space in Quezon City",
    lastMessage: "The room will be ready by November 1. Can you do an ocular on Oct 28?",
    time: "3h ago",
    unread: 0,
    online: true,
    type: "inquiry",
  },
  {
    id: 4,
    name: "BoardMate Support",
    avatar: "BM",
    color: "bg-blue-400",
    listing: "Your account",
    lastMessage: "Your ID verification has been approved. You can now send booking requests.",
    time: "Yesterday",
    unread: 0,
    online: true,
    type: "system",
  },
  {
    id: 5,
    name: "Liza Pangilinan",
    avatar: "LP",
    color: "bg-rose-500",
    listing: "1BR Apartment in Pasig",
    lastMessage: "Thank you for your interest. Unfortunately the unit is already taken.",
    time: "2d ago",
    unread: 0,
    online: false,
    type: "inquiry",
  },
];

const BOOKING_MESSAGES = [
  {
    id: 1,
    sender: "me",
    time: "Sep 7, 10:14 AM",
    text: "Hi Marco! I'm interested in the unit. Is it still available for December?",
    type: "text",
  },
  {
    id: 2,
    sender: "them",
    time: "Sep 7, 10:22 AM",
    text: "Hello! Yes, the unit is still available for December. When exactly are you planning to move in?",
    type: "text",
  },
  {
    id: 3,
    sender: "me",
    time: "Sep 7, 10:30 AM",
    text: "I'm looking at December 1. I'll be staying for at least 6 months. Is the ₱18,500/month rate still valid?",
    type: "text",
  },
  {
    id: 4,
    sender: "them",
    time: "Sep 7, 10:35 AM",
    text: "Yes, ₱18,500/month is still the rate — that already includes water, electricity up to 1,000 kWh, and building Wi-Fi. We require 2-month deposit + 1-month advance on move-in.",
    type: "text",
  },
  {
    id: 5,
    sender: "me",
    time: "Sep 7, 10:40 AM",
    text: null,
    type: "booking_request",
    request: {
      listing: "Modern Studio Unit near BGC",
      location: "Bonifacio Global City, Taguig",
      moveIn: "December 1, 2026",
      duration: "6 months",
      monthly: "₱18,500",
      deposit: "₱37,000",
      advance: "₱18,500",
      dueOnMoveIn: "₱55,500",
      status: "pending",
    },
  },
  {
    id: 6,
    sender: "them",
    time: "Sep 7, 10:58 AM",
    text: "Sure! The unit is still available for December. Let me know your preferred move-in date.",
    type: "text",
  },
];

const OWNER_INQUIRY_MESSAGES = [
  {
    id: 1,
    sender: "them",
    time: "Sep 8, 9:12 AM",
    text: "Hi Maria! I'm interested in your boarding house in Grace Park. Is the single room still available?",
    type: "text",
  },
  {
    id: 2,
    sender: "me",
    time: "Sep 8, 9:18 AM",
    text: "Hi Ana! Yes, the room is still available. The monthly rent is ₱4,500 and includes Wi-Fi and water.",
    type: "text",
  },
  {
    id: 3,
    sender: "them",
    time: "Sep 8, 9:23 AM",
    text: "That works for me. I'm employed in Monumento and would like to move in on October 15 for at least a year.",
    type: "text",
  },
  {
    id: 4,
    sender: "them",
    time: "Sep 8, 9:25 AM",
    text: null,
    type: "booking_request",
    request: {
      listing: "Clean Single Room — Boarding House",
      location: "Grace Park, Caloocan",
      moveIn: "October 15, 2026",
      duration: "12 months",
      monthly: "₱4,500",
      deposit: "₱9,000",
      advance: "₱4,500",
      dueOnMoveIn: "₱13,500",
      status: "pending",
    },
  },
  {
    id: 5,
    sender: "them",
    time: "Sep 8, 9:26 AM",
    text: "I sent a request for the room. I'm hoping to move in on October 15. Please let me know if you need any documents from me.",
    type: "text",
  },
];

function BookingRequestCard({
  request,
  fromMe,
}: {
  request: NonNullable<(typeof BOOKING_MESSAGES)[0]["request"]>;
  fromMe: boolean;
}) {
  const [status, setStatus] = useState(request.status);

  return (
    <div className={`max-w-[340px] ${fromMe ? "ml-auto" : ""}`}>
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        {/* Header */}
        <div className="bg-blue-600 px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-white" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <div>
            <p className="text-white font-semibold text-sm">Booking Request</p>
            <p className="text-blue-100 text-xs">via BoardMate</p>
          </div>
          <div className="ml-auto">
            {status === "pending" && (
              <span className="bg-amber-400 text-amber-900 text-xs font-bold px-2.5 py-1 rounded-full">Pending</span>
            )}
            {status === "accepted" && (
              <span className="bg-emerald-400 text-emerald-900 text-xs font-bold px-2.5 py-1 rounded-full">Accepted</span>
            )}
            {status === "declined" && (
              <span className="bg-red-400 text-white text-xs font-bold px-2.5 py-1 rounded-full">Declined</span>
            )}
          </div>
        </div>

        {/* Listing info */}
        <div className="px-4 pt-4 pb-3 border-b border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Listing</p>
          <p className="font-semibold text-gray-900 text-sm">{request.listing}</p>
          <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
            <svg viewBox="0 0 24 24" className="w-3 h-3 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
            </svg>
            {request.location}
          </p>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-0 divide-x divide-y divide-gray-100">
          {[
            { label: "Move-in", value: request.moveIn },
            { label: "Duration", value: request.duration },
            { label: "Monthly rent", value: request.monthly },
            { label: "Due on move-in", value: request.dueOnMoveIn },
          ].map((item) => (
            <div key={item.label} className="px-4 py-3">
              <p className="text-xs text-gray-400 mb-0.5">{item.label}</p>
              <p className="text-sm font-semibold text-gray-900">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Fee breakdown */}
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 space-y-1.5 text-xs text-gray-500">
          <div className="flex justify-between">
            <span>2-month security deposit</span>
            <span className="font-medium text-gray-700">{request.deposit}</span>
          </div>
          <div className="flex justify-between">
            <span>1-month advance rent</span>
            <span className="font-medium text-gray-700">{request.advance}</span>
          </div>
          <div className="flex justify-between font-semibold text-gray-900 border-t border-gray-200 pt-2 mt-2">
            <span>Total due on move-in</span>
            <span>{request.dueOnMoveIn}</span>
          </div>
        </div>

        {/* Actions — only show to the recipient (landlord) */}
        {!fromMe && status === "pending" && (
          <div className="px-4 py-3 flex gap-2 border-t border-gray-100">
            <button
              onClick={() => setStatus("declined")}
              className="flex-1 border border-gray-300 text-gray-600 text-sm font-semibold py-2 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Decline
            </button>
            <button
              onClick={() => setStatus("accepted")}
              className="flex-1 bg-blue-600 text-white text-sm font-semibold py-2 rounded-xl hover:bg-blue-700 transition-colors"
            >
              Accept
            </button>
          </div>
        )}
        {!fromMe && status === "accepted" && (
          <div className="px-4 py-3 border-t border-gray-100">
            <div className="flex items-center gap-2 text-emerald-600 text-sm font-semibold">
              <svg viewBox="0 0 20 20" className="w-4 h-4 fill-emerald-600" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.707-9.293a1 1 0 0 0-1.414-1.414L9 10.586 7.707 9.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4z" clipRule="evenodd" />
              </svg>
              You accepted this request
            </div>
          </div>
        )}
        {fromMe && status === "pending" && (
          <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400 text-center">
            Waiting for landlord to respond…
          </div>
        )}
        {fromMe && status === "accepted" && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center gap-2 justify-center text-emerald-600 text-sm font-semibold">
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-emerald-600" aria-hidden="true">
              <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.707-9.293a1 1 0 0 0-1.414-1.414L9 10.586 7.707 9.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Booking accepted by landlord!
          </div>
        )}
        {fromMe && status === "declined" && (
          <div className="px-4 py-3 border-t border-gray-100 text-xs text-red-500 text-center font-medium">
            This request was declined.
          </div>
        )}
      </div>
    </div>
  );
}

export default function Messages() {
  const navigate = useNavigate();
  const [activeThread, setActiveThread] = useState(1);
  const [input, setInput] = useState("");
  const [messagesByThread, setMessagesByThread] = useState<Record<number, typeof BOOKING_MESSAGES>>({
    1: BOOKING_MESSAGES,
    6: OWNER_INQUIRY_MESSAGES,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const thread = THREADS.find((t) => t.id === activeThread)!;
  const messages = messagesByThread[activeThread] ?? BOOKING_MESSAGES;
  const ownerInquiry = thread.type === "owner_inquiry";

  function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    setMessagesByThread((previous) => {
      const currentMessages = previous[activeThread] ?? BOOKING_MESSAGES;
      return {
        ...previous,
        [activeThread]: [
          ...currentMessages,
          {
            id: currentMessages.length + 1,
            sender: "me",
            time: "Just now",
            text: input.trim(),
            type: "text",
            request: undefined,
          },
        ],
      };
    });
    setInput("");
  }

  return (
    <div className="h-dvh min-h-0 flex flex-col bg-white pb-16">

      {/* ── Top nav ── */}
      <header className="shrink-0 border-b border-gray-100 bg-white/95 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between gap-4">
          <button onClick={() => navigate(-1 as any)} className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 0 1-1.414 0l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L5.414 9H17a1 1 0 1 1 0 2H5.414l4.293 4.293a1 1 0 0 1 0 1.414z" clipRule="evenodd" />
            </svg>
            <span className="hidden sm:inline">Back</span>
          </button>

          <button onClick={() => navigate("/")} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
              <svg viewBox="0 0 32 32" className="w-4 h-4 fill-white" aria-hidden="true">
                <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
              </svg>
            </div>
            <span className="font-bold text-blue-600 hidden sm:block">BoardMate</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-900 hidden sm:block">Messages</span>
            <button
              className="sm:hidden border border-gray-200 p-2 rounded-xl text-gray-500 hover:text-blue-600 hover:border-blue-300 transition-colors"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle conversations"
            >
              <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
                <path fillRule="evenodd" d="M3 5a1 1 0 0 1 1-1h12a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1zm0 5a1 1 0 0 1 1-1h12a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1zm0 5a1 1 0 0 1 1-1h6a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* ── Body ── */}
      <div className="flex flex-1 overflow-hidden max-w-6xl w-full mx-auto">

        {/* Sidebar */}
        <aside className={`
          w-full sm:w-80 shrink-0 border-r border-gray-100 flex flex-col
          ${sidebarOpen ? "flex absolute inset-0 top-14 z-30 bg-white" : "hidden sm:flex"}
        `}>
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="relative">
              <svg viewBox="0 0 24 24" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 fill-none stroke-gray-400" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Search messages…"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {THREADS.map((t) => (
              <button
                key={t.id}
                onClick={() => { setActiveThread(t.id); setSidebarOpen(false); }}
                className={`w-full text-left px-4 py-3.5 flex items-start gap-3 border-b border-gray-50 hover:bg-blue-50/50 transition-colors ${activeThread === t.id ? "bg-blue-50 border-l-2 border-l-blue-500" : ""}`}
              >
                <div className="relative shrink-0">
                  <div className={`w-10 h-10 rounded-full ${t.color} flex items-center justify-center text-white text-xs font-bold`}>
                    {t.avatar}
                  </div>
                  {t.online && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline gap-2">
                    <p className={`text-sm font-semibold truncate ${t.unread ? "text-gray-900" : "text-gray-700"}`}>{t.name}</p>
                    <span className={`text-xs shrink-0 ${t.unread ? "text-blue-600 font-medium" : "text-gray-400"}`}>{t.time}</span>
                  </div>
                  <p className="text-xs text-gray-400 truncate mt-0.5">{t.listing}</p>
                  <p className={`text-xs truncate mt-0.5 ${t.unread ? "text-gray-800 font-medium" : "text-gray-500"}`}>{t.lastMessage}</p>
                </div>
                {t.unread > 0 && (
                  <span className="shrink-0 w-5 h-5 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {t.unread}
                  </span>
                )}
              </button>
            ))}
          </div>
        </aside>

        {/* Chat panel */}
        <div className="min-w-0 flex-1 flex flex-col overflow-hidden">

          {/* Chat header */}
          <div className="shrink-0 px-3 sm:px-5 py-3 border-b border-gray-100 flex items-center gap-2 sm:gap-3 bg-white">
            <div className="relative">
              <div className={`w-9 h-9 rounded-full ${thread.color} flex items-center justify-center text-white text-xs font-bold`}>
                {thread.avatar}
              </div>
              {thread.online && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 text-sm">{thread.name}</p>
              <p className="text-xs text-gray-400 truncate">{thread.listing}</p>
            </div>
            <div className="flex items-center gap-1">
              {thread.type === "payment" && (
                <button
                  onClick={() => navigate("/booking-confirmation")}
                  className="hidden sm:inline-flex items-center text-xs font-semibold text-white bg-blue-600 px-3 py-2 rounded-xl hover:bg-blue-700 transition-colors"
                >
                  Review payment
                </button>
              )}
              <button className="p-2 rounded-xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" aria-label="Call">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7a2 2 0 0 1 1.72 2.02z" />
                </svg>
              </button>
              <button className="p-2 rounded-xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" aria-label="View listing">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </button>
              <button className="p-2 rounded-xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" aria-label="More options">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
          </div>

          {/* Listing preview banner */}
          <div className="shrink-0 mx-3 sm:mx-4 my-2 sm:my-3 flex items-center gap-2 sm:gap-3 bg-blue-50 border border-blue-100 rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3">
            <img
              src={ownerInquiry
                ? "https://images.unsplash.com/photo-1721274505817-e3ccb4fc6390?w=80&h=60&fit=crop&auto=format"
                : "https://images.unsplash.com/photo-1633505765486-e404bbbec654?w=80&h=60&fit=crop&auto=format"}
              alt="Listing"
              className="w-12 h-10 rounded-lg object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{ownerInquiry ? "Rental inquiry" : "Discussing"}</p>
              <p className="text-sm font-semibold text-gray-900 truncate">{thread.listing}</p>
              <p className="text-xs text-blue-600 font-medium">{ownerInquiry ? "₱4,500" : "₱18,500"} / month</p>
            </div>
            <button
              onClick={() => navigate(thread.type === "payment" ? "/booking-confirmation" : `/listing/${ownerInquiry ? 6 : 1}`)}
              className="shrink-0 text-xs text-blue-600 font-semibold border border-blue-300 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors"
            >
              {thread.type === "payment" ? "Review payment" : "View"}
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4">

            {/* Date divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-100" />
              <span className="text-xs text-gray-400 font-medium shrink-0">{ownerInquiry ? "September 8, 2026" : "September 7, 2026"}</span>
              <div className="flex-1 h-px bg-gray-100" />
            </div>

            {messages.map((msg) => {
              const isMe = msg.sender === "me";

              if (msg.type === "booking_request" && msg.request) {
                return (
                  <div key={msg.id} className={`flex flex-col gap-1 ${isMe ? "items-end" : "items-start"}`}>
                    <BookingRequestCard request={msg.request} fromMe={isMe} />
                    <span className="text-[11px] text-gray-400 px-1">{msg.time}</span>
                  </div>
                );
              }

              return (
                <div key={msg.id} className={`flex items-end gap-2.5 ${isMe ? "flex-row-reverse" : ""}`}>
                  {!isMe && (
                    <div className={`w-7 h-7 rounded-full ${thread.color} flex items-center justify-center text-white text-[10px] font-bold shrink-0 mb-4`}>
                      {thread.avatar}
                    </div>
                  )}
                  <div className={`flex flex-col gap-1 max-w-[75%] ${isMe ? "items-end" : "items-start"}`}>
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isMe
                          ? "bg-blue-600 text-white rounded-br-sm"
                          : "bg-gray-100 text-gray-900 rounded-bl-sm"
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[11px] text-gray-400 px-1">{msg.time}</span>
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            <div className="flex items-end gap-2.5">
              <div className={`w-7 h-7 rounded-full ${thread.color} flex items-center justify-center text-white text-[10px] font-bold shrink-0`}>
                {thread.avatar}
              </div>
              <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1.5">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>

          {/* Input bar */}
          <form onSubmit={sendMessage} className="shrink-0 px-4 py-3 border-t border-gray-100 flex items-end gap-2 bg-white">
            <button type="button" className="p-2 text-gray-400 hover:text-blue-600 transition-colors shrink-0" aria-label="Attach file">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
              </svg>
            </button>
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(e as any); }}}
                placeholder="Type a message…"
                rows={1}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-2.5 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none max-h-32 overflow-y-auto"
                style={{ minHeight: "42px" }}
              />
            </div>
            <button
              type="submit"
              disabled={!input.trim()}
              className="shrink-0 w-10 h-10 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white rounded-full flex items-center justify-center transition-colors"
              aria-label="Send message"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2.5" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
