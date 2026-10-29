import { useState } from "react";
import { useNavigate } from "react-router";
import BottomNav from "../components/BottomNav";

const PROPERTY_IMAGE = "https://images.unsplash.com/photo-1702014862053-946a122b920d?w=960&h=640&fit=crop&auto=format";

const VERIFICATION_ITEMS = [
  { id: "amount", label: "The amount received matches the booking total" },
  { id: "reference", label: "The payment reference matches the submitted proof" },
  { id: "account", label: "The funds are visible in my receiving account" },
];

type ReviewStatus = "pending" | "confirmed" | "issue";

export default function BookingConfirmation() {
  const navigate = useNavigate();
  const [checks, setChecks] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<ReviewStatus>("pending");

  const canConfirm = checks.length === VERIFICATION_ITEMS.length;

  function toggleCheck(id: string) {
    setChecks((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function confirmTransaction() {
    if (!canConfirm) return;
    setStatus("confirmed");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function flagIssue() {
    if (!note.trim()) return;
    setStatus("issue");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto h-16 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4">
          <button
            onClick={() => navigate(-1 as any)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 0 1-1.414 0l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L5.414 9H17a1 1 0 1 1 0 2H5.414l4.293 4.293a1 1 0 0 1 0 1.414z" clipRule="evenodd" />
            </svg>
            <span className="hidden sm:inline">Back</span>
          </button>
          <div className="text-center">
            <p className="font-bold text-gray-900">Transaction confirmation</p>
            <p className="text-xs text-gray-400">Owner review</p>
          </div>
          <button
            onClick={() => navigate("/messages")}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <span className="hidden sm:inline">Message tenant</span>
            <span className="sm:hidden">Message</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5 sm:py-6 space-y-5 sm:space-y-6">
        {status === "pending" && (
          <div className="rounded-2xl bg-blue-600 text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 shadow-lg shadow-blue-600/10">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold">Payment waiting for your confirmation</h1>
                <span className="rounded-full bg-amber-300 text-amber-950 text-xs font-bold px-2.5 py-1">Pending</span>
              </div>
              <p className="text-blue-100 text-sm mt-1">Review the tenant's proof and confirm that ₱55,500 reached your account.</p>
            </div>
            <p className="text-sm text-blue-100 shrink-0">Submitted Sep 7, 2026 · 11:42 AM</p>
          </div>
        )}

        {status === "confirmed" && (
          <div className="rounded-2xl bg-emerald-600 text-white p-6 flex flex-col sm:flex-row sm:items-center gap-4 shadow-lg shadow-emerald-600/10">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m5 12 4 4L19 6" />
              </svg>
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold">Payment confirmed</h1>
              <p className="text-emerald-100 text-sm mt-1">The booking is now active. The tenant has been notified and a receipt has been recorded.</p>
            </div>
            <button onClick={() => navigate("/dashboard")} className="bg-white text-emerald-700 text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-emerald-50 transition-colors">
              View dashboard
            </button>
          </div>
        )}

        {status === "issue" && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 9v4" />
                <path d="M12 17h.01" />
                <path d="M10.3 3.7 2.4 18a2 2 0 0 0 1.8 3h15.6a2 2 0 0 0 1.8-3L13.7 3.7a2 2 0 0 0-3.4 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h1 className="text-lg font-bold text-amber-950">Transaction flagged for review</h1>
              <p className="text-sm text-amber-800 mt-1">The booking remains pending while BoardMate support reviews your note and the tenant's payment proof.</p>
            </div>
            <button onClick={() => navigate("/messages")} className="bg-white border border-amber-300 text-amber-800 text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-amber-100 transition-colors">
              Open messages
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-[1fr_380px] gap-6 items-start">
          <div className="space-y-6">
            <section className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Transaction</p>
                  <h2 className="font-bold text-gray-900 mt-1">Payment details</h2>
                </div>
                <span className="text-xs font-mono text-gray-500 bg-gray-100 rounded-lg px-2.5 py-1.5">TXN-0092</span>
              </div>

              <div className="p-5">
                <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 text-white p-5 sm:p-6">
                  <p className="text-sm text-blue-100">Total submitted</p>
                  <p className="text-3xl sm:text-4xl font-bold mt-1">₱55,500.00</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-white/15">
                    <div>
                      <p className="text-xs text-blue-200">Method</p>
                      <p className="text-sm font-semibold mt-1">GCash</p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-200">Reference</p>
                      <p className="text-sm font-semibold mt-1">9876 5412 0031</p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-200">Paid on</p>
                      <p className="text-sm font-semibold mt-1">Sep 7, 11:40 AM</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-gray-200 overflow-hidden">
                  <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Tenant payment proof</p>
                      <p className="text-xs text-gray-400 mt-0.5">Uploaded by Jessa Santos</p>
                    </div>
                    <span className="text-xs font-semibold text-blue-700 bg-blue-50 rounded-full px-2.5 py-1">Receipt image</span>
                  </div>
                  <div className="p-5 bg-slate-100 flex justify-center">
                    <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                      <div className="bg-blue-600 text-white text-center px-5 py-4">
                        <p className="text-sm font-semibold">GCash payment receipt</p>
                        <p className="text-xs text-blue-100 mt-0.5">Transaction successful</p>
                      </div>
                      <div className="p-6 text-center">
                        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="m5 12 4 4L19 6" />
                          </svg>
                        </div>
                        <p className="text-xs text-gray-400 mt-4">Amount sent</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">₱55,500.00</p>
                        <div className="mt-5 pt-5 border-t border-dashed border-gray-200 text-left space-y-3 text-sm">
                          <div className="flex justify-between gap-4"><span className="text-gray-400">Recipient</span><span className="font-semibold text-gray-800">Rosa Lim</span></div>
                          <div className="flex justify-between gap-4"><span className="text-gray-400">Mobile</span><span className="font-semibold text-gray-800">09•• ••• 2718</span></div>
                          <div className="flex justify-between gap-4"><span className="text-gray-400">Reference no.</span><span className="font-semibold text-gray-800">9876 5412 0031</span></div>
                          <div className="flex justify-between gap-4"><span className="text-gray-400">Date</span><span className="font-semibold text-gray-800">Sep 7, 2026, 11:40 AM</span></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
              <h2 className="font-bold text-gray-900">Payment breakdown</h2>
              <div className="mt-4 divide-y divide-gray-100 text-sm">
                <div className="flex justify-between py-3"><span className="text-gray-500">Security deposit · 2 months</span><span className="font-semibold text-gray-900">₱37,000</span></div>
                <div className="flex justify-between py-3"><span className="text-gray-500">Advance rent · 1 month</span><span className="font-semibold text-gray-900">₱18,500</span></div>
                <div className="flex justify-between pt-4 text-base"><span className="font-bold text-gray-900">Total due</span><span className="font-bold text-blue-600">₱55,500</span></div>
              </div>
            </section>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-22">
            <section className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
              <img src={PROPERTY_IMAGE} alt="Modern studio unit kitchen and dining area" className="w-full h-40 object-cover" />
              <div className="p-4">
                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Booking BM-2026-1048</p>
                <h2 className="font-bold text-gray-900 mt-1">Modern Studio Unit near BGC</h2>
                <p className="text-sm text-gray-500 mt-1">Bonifacio Global City, Taguig</p>
                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-100">
                  <div><p className="text-xs text-gray-400">Move-in</p><p className="text-sm font-semibold text-gray-800 mt-0.5">Dec 1, 2026</p></div>
                  <div><p className="text-xs text-gray-400">Lease</p><p className="text-sm font-semibold text-gray-800 mt-0.5">6 months</p></div>
                  <div><p className="text-xs text-gray-400">Monthly rent</p><p className="text-sm font-semibold text-gray-800 mt-0.5">₱18,500</p></div>
                  <div><p className="text-xs text-gray-400">Tenant</p><p className="text-sm font-semibold text-gray-800 mt-0.5">Jessa Santos</p></div>
                </div>
              </div>
            </section>

            <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-violet-500 text-white flex items-center justify-center text-sm font-bold">JS</div>
                <div>
                  <p className="font-semibold text-gray-900">Jessa Santos</p>
                  <p className="text-xs text-emerald-600 font-medium">Identity verified</p>
                </div>
              </div>
              <button onClick={() => navigate("/messages")} className="w-full mt-4 border border-blue-200 text-blue-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-blue-50 transition-colors">
                Message tenant
              </button>
            </section>

            {status === "pending" && (
              <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
                <h2 className="font-bold text-gray-900">Confirm transaction</h2>
                <p className="text-sm text-gray-500 mt-1">Complete all checks before approving this payment.</p>

                <div className="space-y-3 mt-4">
                  {VERIFICATION_ITEMS.map((item) => {
                    const checked = checks.includes(item.id);
                    return (
                      <label key={item.id} className="flex items-start gap-3 cursor-pointer">
                        <input type="checkbox" checked={checked} onChange={() => toggleCheck(item.id)} className="sr-only" />
                        <span className={`w-5 h-5 mt-0.5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${checked ? "bg-blue-600 border-blue-600" : "border-gray-300"}`}>
                          {checked && (
                            <svg viewBox="0 0 12 12" className="w-3 h-3 fill-none stroke-white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="m2 6 2.5 2.5L10 3" />
                            </svg>
                          )}
                        </span>
                        <span className="text-sm text-gray-700 leading-snug">{item.label}</span>
                      </label>
                    );
                  })}
                </div>

                <div className="mt-5">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Owner note</label>
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    rows={3}
                    placeholder="Optional when confirming; required when reporting an issue."
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  onClick={confirmTransaction}
                  disabled={!canConfirm}
                  className="w-full mt-4 bg-blue-600 text-white font-bold text-sm py-3 rounded-xl hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  Confirm payment received
                </button>
                <button
                  onClick={flagIssue}
                  disabled={!note.trim()}
                  className="w-full mt-2 border border-red-200 text-red-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-red-50 disabled:border-gray-200 disabled:text-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Flag a payment issue
                </button>
                <p className="text-xs text-gray-400 text-center mt-3">Confirm only after checking your actual account balance.</p>
              </section>
            )}
          </aside>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
