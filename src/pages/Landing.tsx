import { useState } from "react"
import { useNavigate } from "react-router"

export default function Landing() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-dvh bg-white font-sans overflow-x-hidden">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
              <svg
                viewBox="0 0 32 32"
                className="w-5 h-5 fill-white"
                aria-hidden="true"
              >
                <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
              </svg>
            </div>
            <span className="font-bold text-xl text-blue-600 tracking-tight">
              BoardMate
            </span>
          </button>
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => navigate("/login")}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
            >
              Sign in
            </button>
            <button
              onClick={() => navigate("/register")}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
            >
              Get started
            </button>
          </div>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 fill-none stroke-current text-gray-700"
              strokeWidth="2"
            >
              {menuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
        </div>
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-5 py-4 space-y-3 text-sm font-medium text-gray-700">
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => navigate("/login")}
                className="flex-1 py-2.5 border border-gray-300 rounded-xl text-center font-semibold hover:border-blue-400 transition-colors"
              >
                Sign in
              </button>
              <button
                onClick={() => navigate("/register")}
                className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-center font-semibold hover:bg-blue-700 transition-colors"
              >
                Get started
              </button>
            </div>
          </div>
        )}
      </header>

      <section className="relative bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 overflow-hidden">
        <div className="relative max-w-6xl mx-auto px-5 pt-20 pb-28 md:pt-28 md:pb-36 text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 text-white text-xs font-semibold px-4 py-2 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
            A better rental experience
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-5 max-w-3xl mx-auto">
            Find your next home,
            <br />
            <span className="text-blue-200">not just a room.</span>
          </h1>
          <p className="text-blue-100 text-lg md:text-xl max-w-xl mx-auto mb-10 leading-relaxed">
            Find a place, connect with property owners, and manage your rental
            journey with BoardMate.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="bg-white text-blue-700 font-bold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-colors shadow-md"
          >
            Sign in to browse listings
          </button>
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-3xl px-5 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-600">
            About BoardMate
          </p>
          <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">
            Renting, made easier for everyone
          </h2>
          <p className="mt-5 text-base leading-relaxed text-gray-600 md:text-lg">
            BoardMate brings renters and property owners together in one
            easy-to-use platform. Renters can discover a place, message owners,
            manage bookings, and share their experience. Owners can publish
            properties, respond to inquiries, and keep track of their rentals
            from one dashboard.
          </p>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-blue-700 to-blue-500 relative overflow-hidden">
        <div className="relative max-w-3xl mx-auto px-5 text-center space-y-6">
          <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight">
            Ready to find your
            <br />
            perfect space?
          </h2>
          <p className="text-blue-100 text-lg">
            Join a community that makes finding and managing a rental simpler.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => navigate("/register")}
              className="w-full sm:w-auto bg-white text-blue-700 font-bold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-colors shadow-md"
            >
              Create account
            </button>
            <button
              onClick={() => navigate("/listings")}
              className="w-full sm:w-auto border-2 border-white/40 text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/10 transition-colors"
            >
              Browse listings
            </button>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="max-w-6xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>© 2026 BoardMate, Inc.</p>
          <p>Find a place. Make it home.</p>
        </div>
      </footer>
    </div>
  )
}
