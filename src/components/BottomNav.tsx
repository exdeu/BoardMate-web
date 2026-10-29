import { useNavigate, useLocation } from "react-router";

const NAV_ITEMS = [
  {
    label: "Listings",
    path: "/listings",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    label: "My Listings",
    path: "/my-listings",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M9 21v-7h6v7" />
      </svg>
    ),
  },
  {
    label: "Map",
    path: "/map",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
        <line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" />
      </svg>
    ),
  },
  {
    label: "Messages",
    path: "/messages",
    badge: 5,
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" />
      </svg>
    ),
  },
  {
    label: "Profile",
    path: "/profile",
    avatar: "https://images.unsplash.com/photo-1699899657680-421c2c2d5064?w=48&h=48&fit=crop&auto=format",
  },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[2000] bg-white border-t border-gray-200 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-stretch h-16 min-w-0">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`min-w-0 flex-1 flex flex-col items-center justify-center gap-1 px-0.5 transition-colors group relative
                ${active ? "text-blue-600" : "text-gray-400 hover:text-blue-600"}`}
            >
              {item.avatar ? (
                <div className={`w-6 h-6 rounded-full overflow-hidden ring-1 transition-all ${active ? "ring-blue-500" : "ring-gray-200 group-hover:ring-blue-400"}`}>
                  <img src={item.avatar} alt="Profile" className="w-full h-full object-cover" />
                </div>
              ) : (
                <span className={active ? "stroke-blue-600" : "group-hover:stroke-blue-600"}>
                  {item.icon}
                </span>
              )}
              {item.badge && (
                <span className="absolute top-2 right-[calc(50%-18px)] w-4 h-4 bg-blue-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {item.badge}
                </span>
              )}
              <span className={`w-full truncate text-center text-[9px] sm:text-[10px] font-medium ${active ? "text-blue-600" : ""}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
