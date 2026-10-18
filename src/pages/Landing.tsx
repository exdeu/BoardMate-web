import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";

const FEATURED = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1633505765486-e404bbbec654?w=500&h=340&fit=crop&auto=format",
    title: "Modern Studio Unit near BGC",
    location: "Taguig, Metro Manila",
    price: 18500,
    rating: 4.97,
    category: "Studio Unit",
    verified: true,
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1585128792103-0b591f96512e?w=500&h=340&fit=crop&auto=format",
    title: "Fully Furnished Executive Room",
    location: "Alabang, Muntinlupa",
    price: 22000,
    rating: 4.96,
    category: "Furnished Room",
    verified: true,
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1702014862053-946a122b920d?w=500&h=340&fit=crop&auto=format",
    title: "Spacious 2BR Condo in Ortigas",
    location: "Pasig, Metro Manila",
    price: 32000,
    rating: 4.94,
    category: "Condominium",
    verified: true,
  },
  {
    id: 4,
    image: "https://images.unsplash.com/photo-1785232244548-5cfe6fb60418?w=500&h=340&fit=crop&auto=format",
    title: "Cozy Studio with Blue Accent Decor",
    location: "Mandaluyong, Metro Manila",
    price: 12000,
    rating: 4.85,
    category: "Studio Unit",
    verified: false,
  },
];

const TESTIMONIALS = [
  {
    name: "Carlo Mendoza",
    role: "Software Engineer",
    location: "Taguig",
    avatar: "CM",
    color: "bg-blue-600",
    text: "Found my perfect BGC studio in under 3 days. The verified badge actually meant something — I moved in with zero surprises.",
    rating: 5,
  },
  {
    name: "Aisha Reyes",
    role: "Nursing Student",
    location: "Sampaloc, Manila",
    avatar: "AR",
    color: "bg-violet-500",
    text: "BoardMate had the most affordable and legit bed space listings near UST. Super helpful for students on a tight budget!",
    rating: 5,
  },
  {
    name: "Jerome Tan",
    role: "Call Center Agent",
    location: "Pasig",
    avatar: "JT",
    color: "bg-emerald-500",
    text: "I needed something near Ortigas ASAP. Messaged a landlord at 9pm, toured the next morning, signed the lease by Friday. Fast!",
    rating: 5,
  },
  {
    name: "Maria Santos",
    role: "Marketing Manager",
    location: "Makati",
    avatar: "MS",
    color: "bg-rose-500",
    text: "The map view made it so easy to compare units near my office. Ended up saving ₱4,000/month compared to my old place.",
    rating: 5,
  },
];

const STEPS = [
  {
    icon: "🔍",
    title: "Search your area",
    desc: "Filter by location, budget, room type, and amenities. Browse the map or the list — your call.",
  },
  {
    icon: "✅",
    title: "Pick a verified listing",
    desc: "Every listing is reviewed. Verified badges mean the unit exists, photos are real, and the landlord is responsive.",
  },
  {
    icon: "💬",
    title: "Message the landlord",
    desc: "Ask questions, schedule a viewing, and negotiate directly. No middleman, no hidden fees.",
  },
  {
    icon: "🏠",
    title: "Move in with confidence",
    desc: "Sign digitally, pay securely, and manage your lease — all from your BoardMate account.",
  },
];

const CITY_AREAS = [
  { name: "Makati", count: 1240, image: "https://images.unsplash.com/photo-1496116013258-67a0855f9f82?w=400&h=280&fit=crop&auto=format" },
  { name: "BGC, Taguig", count: 843, image: "https://images.unsplash.com/photo-1691349810548-50c3c3c2999a?w=400&h=280&fit=crop&auto=format" },
  { name: "Quezon City", count: 2105, image: "https://images.unsplash.com/photo-1717081918501-4f4b63429eda?w=400&h=280&fit=crop&auto=format" },
  { name: "Ortigas, Pasig", count: 671, image: "https://images.unsplash.com/photo-1702014859908-d48b9b844240?w=400&h=280&fit=crop&auto=format" },
];

function StarIcon({ filled = true }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={`w-3.5 h-3.5 ${filled ? "fill-blue-500" : "fill-gray-200"}`} aria-hidden="true">
      <path d="M15.094 1.579l-4.124 8.885-9.86 1.27a1 1 0 0 0-.542 1.736l7.293 6.565-1.965 9.852a1 1 0 0 0 1.483 1.061L16 25.951l8.625 4.997a1 1 0 0 0 1.483-1.061l-1.965-9.852 7.293-6.565a1 1 0 0 0-.542-1.736l-9.86-1.27-4.124-8.885a1 1 0 0 0-1.814 0z" />
    </svg>
  );
}

function useCountUp(target: number, duration = 1800, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf: number;
    const startTime = performance.now();
    function tick(now: number) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, target, duration]);
  return count;
}

function StatCounter({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const count = useCountUp(value, 1600, visible);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="text-center">
      <p className="text-4xl md:text-5xl font-bold text-white">
        {count.toLocaleString()}{suffix}
      </p>
      <p className="text-blue-200 text-sm mt-1.5">{label}</p>
    </div>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const [searchVal, setSearchVal] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden">

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <button onClick={() => navigate("/")} className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
              <svg viewBox="0 0 32 32" className="w-5 h-5 fill-white" aria-hidden="true">
                <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
              </svg>
            </div>
            <span className="font-bold text-xl text-blue-600 tracking-tight">BoardMate</span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <button onClick={() => navigate("/listings")} className="hover:text-blue-600 transition-colors">Browse</button>
            <button onClick={() => navigate("/map")} className="hover:text-blue-600 transition-colors">Map</button>
            <a href="#how-it-works" className="hover:text-blue-600 transition-colors">How it works</a>
            <a href="#cities" className="hover:text-blue-600 transition-colors">Locations</a>
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <button onClick={() => navigate("/login")} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
              Sign in
            </button>
            <button onClick={() => navigate("/login")} className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
              Get started
            </button>
          </div>

          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current text-gray-700" strokeWidth="2">
              {menuOpen
                ? <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>
                : <><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></>
              }
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-5 py-4 space-y-3 text-sm font-medium text-gray-700">
            <button onClick={() => { navigate("/listings"); setMenuOpen(false); }} className="block w-full text-left py-2 hover:text-blue-600">Browse listings</button>
            <button onClick={() => { navigate("/map"); setMenuOpen(false); }} className="block w-full text-left py-2 hover:text-blue-600">Map view</button>
            <div className="flex gap-2 pt-2">
              <button onClick={() => navigate("/login")} className="flex-1 py-2.5 border border-gray-300 rounded-xl text-center font-semibold hover:border-blue-400 transition-colors">Sign in</button>
              <button onClick={() => navigate("/login")} className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-center font-semibold hover:bg-blue-700 transition-colors">Get started</button>
            </div>
          </div>
        )}
      </header>

      {/* ── Hero ── */}
      <section className="relative bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1496116013258-67a0855f9f82?w=1400&h=800&fit=crop&auto=format"
            alt=""
            className="w-full h-full object-cover opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-blue-700/80 via-blue-600/70 to-blue-500/60" />
          {/* dot grid */}
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        </div>

        <div className="relative max-w-6xl mx-auto px-5 pt-20 pb-28 md:pt-28 md:pb-36 text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 text-white text-xs font-semibold px-4 py-2 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            12,000+ verified listings in Metro Manila
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-5 max-w-3xl mx-auto">
            Find your next home,<br />
            <span className="text-blue-200">not just a room.</span>
          </h1>
          <p className="text-blue-100 text-lg md:text-xl max-w-xl mx-auto mb-10 leading-relaxed">
            Browse verified boarding houses, studio units, and apartments across Metro Manila — safe, affordable, and ready to move in.
          </p>

          {/* Search bar */}
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl p-2 flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-gray-400 fill-none stroke-current shrink-0" strokeWidth="2" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
              </svg>
              <input
                type="text"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder="Search by area (e.g. Makati, BGC, QC...)"
                className="flex-1 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent"
              />
            </div>
            <button
              onClick={() => navigate("/listings")}
              className="sm:shrink-0 bg-blue-600 hover:bg-blue-700 transition-colors text-white font-semibold px-6 py-3 rounded-xl text-sm flex items-center justify-center gap-2"
            >
              <svg viewBox="0 0 32 32" className="w-4 h-4 fill-white" aria-hidden="true">
                <path d="M13 24a11 11 0 1 0 0-22 11 11 0 0 0 0 22zm16.071 3.515l-5.656-5.656a13 13 0 1 1 1.414-1.414l5.656 5.656a1 1 0 0 1-1.414 1.414z" />
              </svg>
              Search listings
            </button>
          </div>

          {/* Quick filters */}
          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {["Boarding House", "Studio Unit", "Condo", "Bed Space", "Near BGC", "Near Ortigas"].map((tag) => (
              <button
                key={tag}
                onClick={() => navigate("/listings")}
                className="text-xs font-medium bg-white/15 hover:bg-white/25 border border-white/25 text-white px-3 py-1.5 rounded-full transition-colors backdrop-blur-sm"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" className="w-full fill-white" preserveAspectRatio="none">
            <path d="M0,60 C360,0 1080,60 1440,20 L1440,60 Z" />
          </svg>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="bg-blue-600 py-14">
        <div className="max-w-4xl mx-auto px-5 grid grid-cols-2 md:grid-cols-4 gap-8">
          <StatCounter value={12000} suffix="+" label="Active listings" />
          <StatCounter value={98} suffix="%" label="Verified properties" />
          <StatCounter value={8500} suffix="+" label="Happy renters" />
          <StatCounter value={4} suffix=".9★" label="Average rating" />
        </div>
      </section>

      {/* ── City areas ── */}
      <section id="cities" className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center mb-12">
            <p className="text-blue-600 text-sm font-semibold uppercase tracking-widest mb-3">Browse by location</p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Popular areas in Metro Manila</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {CITY_AREAS.map((area) => (
              <button
                key={area.name}
                onClick={() => navigate("/listings")}
                className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-blue-100 shadow-sm hover:shadow-xl transition-shadow"
              >
                <img
                  src={area.image}
                  alt={area.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 via-blue-900/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-4 text-left">
                  <p className="text-white font-bold text-base leading-tight">{area.name}</p>
                  <p className="text-blue-200 text-xs mt-0.5">{area.count.toLocaleString()} listings</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured listings ── */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-5">
          <div className="flex items-end justify-between mb-10 gap-4 flex-wrap">
            <div>
              <p className="text-blue-600 text-sm font-semibold uppercase tracking-widest mb-2">Hand-picked for you</p>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Featured listings</h2>
            </div>
            <button
              onClick={() => navigate("/listings")}
              className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
            >
              View all listings
              <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
                <path fillRule="evenodd" d="M10.293 5.293a1 1 0 0 1 1.414 0l4 4a1 1 0 0 1 0 1.414l-4 4a1 1 0 0 1-1.414-1.414L12.586 11H5a1 1 0 1 1 0-2h7.586l-2.293-2.293a1 1 0 0 1 0-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURED.map((l) => (
              <button
                key={l.id}
                onClick={() => navigate("/listings")}
                className="group text-left bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all overflow-hidden"
              >
                <div className="relative aspect-[4/3] bg-blue-50 overflow-hidden">
                  <img src={l.image} alt={l.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400" />
                  {l.verified && (
                    <div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                      <svg viewBox="0 0 20 20" className="w-3 h-3 fill-white" aria-hidden="true">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 0 1 0 1.414l-8 8a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 1.414-1.414L8 12.586l7.293-7.293a1 1 0 0 1 1.414 0z" clipRule="evenodd" />
                      </svg>
                      Verified
                    </div>
                  )}
                </div>
                <div className="p-4 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-gray-900 text-sm line-clamp-2 leading-snug">{l.title}</p>
                    <span className="flex items-center gap-0.5 text-sm text-gray-700 shrink-0">
                      <StarIcon /> {l.rating}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{l.location}</p>
                  <p className="text-sm font-bold text-gray-900 pt-1">
                    ₱{l.price.toLocaleString()}<span className="text-gray-400 font-normal text-xs">/mo</span>
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="py-20 bg-blue-50">
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center mb-14">
            <p className="text-blue-600 text-sm font-semibold uppercase tracking-widest mb-3">Simple process</p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">How BoardMate works</h2>
            <p className="text-gray-500 mt-3 max-w-md mx-auto">From search to move-in in as little as 3 days. No middlemen, no hidden fees.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {/* Connector line */}
            <div className="hidden lg:block absolute top-10 left-[calc(12.5%+1rem)] right-[calc(12.5%+1rem)] h-px bg-blue-200" />

            {STEPS.map((step, i) => (
              <div key={i} className="relative bg-white rounded-2xl p-6 shadow-sm border border-blue-100 text-center flex flex-col items-center gap-3">
                <div className="relative z-10 w-16 h-16 bg-blue-50 border-2 border-blue-200 rounded-full flex items-center justify-center text-3xl">
                  {step.icon}
                </div>
                <span className="absolute top-6 right-6 text-xs font-bold text-blue-300">0{i + 1}</span>
                <h3 className="font-bold text-gray-900 text-base">{step.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <button onClick={() => navigate("/listings")} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors shadow-md">
              Start browsing now
              <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
                <path fillRule="evenodd" d="M10.293 5.293a1 1 0 0 1 1.414 0l4 4a1 1 0 0 1 0 1.414l-4 4a1 1 0 0 1-1.414-1.414L12.586 11H5a1 1 0 1 1 0-2h7.586l-2.293-2.293a1 1 0 0 1 0-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center mb-12">
            <p className="text-blue-600 text-sm font-semibold uppercase tracking-widest mb-3">Real renters, real stories</p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">What our community says</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="bg-gray-50 border border-gray-100 rounded-2xl p-5 space-y-4 flex flex-col">
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map((s) => <StarIcon key={s} />)}
                </div>
                <p className="text-sm text-gray-700 leading-relaxed flex-1">"{t.text}"</p>
                <div className="flex items-center gap-3 pt-2 border-t border-gray-200">
                  <div className={`w-9 h-9 rounded-full ${t.color} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.role} · {t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Moving CTA ── */}
      <section className="py-20 bg-gradient-to-br from-blue-700 to-blue-500 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
        <img
          src="https://images.unsplash.com/photo-1758523671285-9ff3f4e0ff38?w=1200&h=600&fit=crop&auto=format"
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-10"
        />
        <div className="relative max-w-3xl mx-auto px-5 text-center space-y-6">
          <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight">
            Ready to find your<br />perfect space?
          </h2>
          <p className="text-blue-100 text-lg">
            Join over 8,500 renters who found their home through BoardMate. It's free to browse, free to message, free to sign up.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button onClick={() => navigate("/login")} className="w-full sm:w-auto bg-white text-blue-700 font-bold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-colors shadow-md">
              Create free account
            </button>
            <button onClick={() => navigate("/listings")} className="w-full sm:w-auto border-2 border-white/40 text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/10 transition-colors">
              Browse listings
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-gray-900 text-gray-400 py-14">
        <div className="max-w-6xl mx-auto px-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center">
                <svg viewBox="0 0 32 32" className="w-4 h-4 fill-white" aria-hidden="true">
                  <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
                </svg>
              </div>
              <span className="font-bold text-white text-lg">BoardMate</span>
            </div>
            <p className="text-sm leading-relaxed">
              The Philippines' most trusted platform for finding verified boarding houses, studios, and apartments.
            </p>
            <div className="flex gap-3">
              {["facebook", "instagram", "tiktok"].map((s) => (
                <a key={s} href="#" className="w-8 h-8 rounded-full bg-gray-800 hover:bg-blue-600 flex items-center justify-center transition-colors">
                  <span className="text-xs font-bold text-white">{s[0].toUpperCase()}</span>
                </a>
              ))}
            </div>
          </div>

          {[
            {
              title: "Product",
              links: ["Browse listings", "Map view", "How it works", "Pricing"],
            },
            {
              title: "Renters",
              links: ["Create account", "Saved listings", "My bookings", "Reviews"],
            },
            {
              title: "Company",
              links: ["About us", "Blog", "Careers", "Contact"],
            },
          ].map((col) => (
            <div key={col.title} className="space-y-4">
              <h4 className="text-white font-semibold text-sm">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm hover:text-white transition-colors">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="max-w-6xl mx-auto px-5 mt-12 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>© 2026 BoardMate, Inc. · All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Cookies</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
