import { useState } from "react"
import { useNavigate } from "react-router"
import { api } from "../lib/api"

const STEPS = ["Account", "Personal info", "Role", "Verify email"]

const PROVINCES = [
  "Metro Manila",
  "Cebu",
  "Davao",
  "Rizal",
  "Laguna",
  "Bulacan",
  "Cavite",
  "Batangas",
  "Pampanga",
  "Iloilo",
]

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ]
  const score = checks.filter(Boolean).length
  const labels = ["", "Weak", "Fair", "Good", "Strong"]
  const colors = [
    "bg-gray-200",
    "bg-red-400",
    "bg-amber-400",
    "bg-blue-400",
    "bg-emerald-500",
  ]
  return (
    <div className="space-y-1.5">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`flex-1 h-1.5 rounded-full transition-colors ${
              i <= score ? colors[score] : "bg-gray-200"
            }`}
          />
        ))}
      </div>
      {password && (
        <p
          className={`text-xs font-medium ${
            score <= 1
              ? "text-red-500"
              : score === 2
                ? "text-amber-500"
                : score === 3
                  ? "text-blue-500"
                  : "text-emerald-600"
          }`}
        >
          {labels[score]}
        </p>
      )}
    </div>
  )
}

export default function Register() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)

  // Step 0 — account
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [showCf, setShowCf] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(false)

  // Step 1 — personal
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [phone, setPhone] = useState("")
  const [birthday, setBirthday] = useState("")
  const [province, setProvince] = useState("")
  const [gender, setGender] = useState("")

  // Step 2 — role
  const [role, setRole] = useState<"renter" | "landlord" | "">("")
  const [creatingAccount, setCreatingAccount] = useState(false)
  const [checkingEmail, setCheckingEmail] = useState(false)
  const [registrationError, setRegistrationError] = useState<string | null>(null)
  const [otpCode, setOtpCode] = useState("")
  const [otpChallenge, setOtpChallenge] = useState<{
    expiresInSeconds: number
    devCode?: string | null
  } | null>(null)
  const [sendingOtp, setSendingOtp] = useState(false)

  function canAdvance() {
    if (step === 0)
      return (
        /^\S+@\S+\.\S+$/.test(email.trim()) &&
        password.length >= 8 &&
        password === confirm &&
        agreeTerms
      )
    if (step === 1)
      return firstName.trim() && lastName.trim() && phone.trim() && birthday
    if (step === 2) return !!role
    if (step === 3) return /^\d{6}$/.test(otpCode)
    return true
  }

  async function handleNext() {
    if (step === 0) {
      setCheckingEmail(true)
      setRegistrationError(null)
      try {
        const result = await api.checkEmail(email.trim())
        if (!result.isAvailable) {
          setRegistrationError(
            "This email is already registered. Sign in or use another email.",
          )
          return
        }
      } catch (e) {
        setRegistrationError(
          e instanceof Error ? e.message : "Could not check this email.",
        )
        return
      } finally {
        setCheckingEmail(false)
      }
    }

    if (step === 2) {
      await sendRegistrationOtp()
      return
    }

    if (step === STEPS.length - 1) {
      await handleCreateAccount()
      return
    }
    setStep((s) => s + 1)
  }

  async function sendRegistrationOtp() {
    setSendingOtp(true)
    setRegistrationError(null)
    try {
      const challenge = await api.sendEmailOtp(email.trim(), "register")
      setOtpChallenge(challenge)
      setOtpCode("")
      setStep(STEPS.length - 1)
    } catch (e) {
      setRegistrationError(
        e instanceof Error ? e.message : "Could not send the verification code.",
      )
    } finally {
      setSendingOtp(false)
    }
  }

  async function handleCreateAccount() {
    setCreatingAccount(true)
    setRegistrationError(null)
    try {
      const res = await api.register({
        email: email.trim(),
        password,
        firstName,
        lastName,
        phone,
        birthday: birthday ? new Date(birthday).toISOString() : null,
        province,
        gender,
        role: role || "renter",
        otpCode,
      })
      localStorage.setItem("token", res.token)
      localStorage.setItem("user", JSON.stringify(res.user))
      window.dispatchEvent(new Event("boardmate:user-changed"))
      setDone(true)
    } catch (e) {
      setRegistrationError(
        e instanceof Error ? e.message : "Account registration failed",
      )
    } finally {
      setCreatingAccount(false)
    }
  }

  return (
    <div className="min-h-dvh bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-6">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2.5"
          >
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <svg
                viewBox="0 0 32 32"
                className="w-6 h-6 fill-white"
                aria-hidden="true"
              >
                <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
              </svg>
            </div>
            <span className="text-2xl font-bold text-white">BoardMate</span>
          </button>
          <p className="text-blue-200 text-sm mt-2">Create your free account</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Step indicator */}
          <div className="px-6 pt-6 pb-4 border-b border-gray-100">
            <div className="grid grid-cols-4">
              {STEPS.map((s, i) => (
                <div key={s} className="relative flex flex-col items-center">
                  {i < STEPS.length - 1 && (
                    <div
                      className={`absolute left-1/2 right-[-50%] top-3.5 h-0.5 transition-colors ${
                        i < step ? "bg-blue-600" : "bg-gray-200"
                      }`}
                    />
                  )}
                  <div
                    className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                      i < step
                        ? "bg-blue-600 text-white"
                        : i === step
                          ? "bg-blue-600 text-white ring-4 ring-blue-100"
                          : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {i < step ? (
                      <svg
                        viewBox="0 0 20 20"
                        className="w-4 h-4 fill-white"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 0 1 0 1.414l-8 8a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 1.414-1.414L8 12.586l7.293-7.293a1 1 0 0 1 1.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </div>
                  <span
                    className={`mt-2 w-full px-0.5 text-center text-[10px] font-medium leading-tight ${
                      i === step
                        ? "text-blue-600"
                        : i < step
                          ? "text-blue-400"
                          : "text-gray-400"
                    }`}
                  >
                    {s}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="px-6 py-6 space-y-5">
            {/* ── Step 0: Account ── */}
            {step === 0 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Create your account
                  </h2>
                  <p className="text-gray-500 text-sm mt-0.5">
                    Already have one?{" "}
                    <button
                      onClick={() => navigate("/login")}
                      className="text-blue-600 font-medium hover:underline"
                    >
                      Sign in
                    </button>
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                      Email address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setRegistrationError(null)
                      }}
                      disabled={checkingEmail}
                      placeholder="you@email.com"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPw ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min. 8 characters"
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw(!showPw)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPw ? (
                          <svg
                            viewBox="0 0 24 24"
                            className="w-4 h-4 fill-none stroke-current"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            className="w-4 h-4 fill-none stroke-current"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                    {password && (
                      <div className="mt-2">
                        <PasswordStrength password={password} />
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                      Confirm password
                    </label>
                    <div className="relative">
                      <input
                        type={showCf ? "text" : "password"}
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        placeholder="Re-enter password"
                        className={`w-full border rounded-xl px-4 py-3 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          confirm && confirm !== password
                            ? "border-red-300"
                            : "border-gray-200"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowCf(!showCf)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showCf ? (
                          <svg
                            viewBox="0 0 24 24"
                            className="w-4 h-4 fill-none stroke-current"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            className="w-4 h-4 fill-none stroke-current"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                    {confirm && confirm !== password && (
                      <p className="text-xs text-red-500 mt-1">
                        Passwords do not match
                      </p>
                    )}
                  </div>
                </div>

                <label className="flex items-start gap-3 cursor-pointer">
                  <div
                    onClick={() => setAgreeTerms(!agreeTerms)}
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      agreeTerms
                        ? "bg-blue-600 border-blue-600"
                        : "border-gray-300"
                    }`}
                  >
                    {agreeTerms && (
                      <svg
                        viewBox="0 0 12 12"
                        className="w-3 h-3 fill-none stroke-white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="2 6 5 9 10 3" />
                      </svg>
                    )}
                  </div>
                  <span className="text-xs text-gray-600 leading-relaxed">
                    I agree to the{" "}
                    <button className="text-blue-600 font-medium hover:underline">
                      Terms of Service
                    </button>{" "}
                    and{" "}
                    <button className="text-blue-600 font-medium hover:underline">
                      Privacy Policy
                    </button>
                  </span>
                </label>
              </div>
            )}

            {/* ── Step 1: Personal info ── */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Personal information
                  </h2>
                  <p className="text-gray-500 text-sm mt-0.5">
                    This stays private and helps verify your identity.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                      First name *
                    </label>
                    <input
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Juan"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                      Last name *
                    </label>
                    <input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="dela Cruz"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                    Mobile number *
                  </label>
                  <div className="flex gap-2">
                    <div className="border border-gray-200 rounded-xl px-3 flex items-center gap-1.5 text-sm text-gray-700 shrink-0">
                      🇵🇭 +63
                    </div>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9XX XXX XXXX"
                      className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                    Date of birth *
                  </label>
                  <input
                    type="date"
                    value={birthday}
                    onChange={(e) => setBirthday(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                    Province / Region
                  </label>
                  <select
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  >
                    <option value="">Select province…</option>
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                    Gender
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Male", "Female", "Prefer not to say"].map((g) => (
                      <button
                        key={g}
                        onClick={() => setGender(g)}
                        className={`py-2.5 rounded-xl border-2 text-sm font-medium transition-colors ${
                          gender === g
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-gray-200 text-gray-600 hover:border-blue-300"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 2: Role ── */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    How will you use BoardMate?
                  </h2>
                  <p className="text-gray-500 text-sm mt-0.5">
                    This choice is set when you create your account.
                  </p>
                </div>
                <div className="space-y-3">
                  {[
                    {
                      id: "renter" as const,
                      title: "I'm looking for a place",
                      desc: "Search listings, send booking requests, and message landlords.",
                      icon: "🔍",
                    },
                    {
                      id: "landlord" as const,
                      title: "I'm listing a property",
                      desc: "Post rooms, manage tenants, track payments and occupancy.",
                      icon: "🏠",
                    },
                  ].map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setRole(r.id)}
                      className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                        role === r.id
                          ? "border-blue-600 bg-blue-50"
                          : "border-gray-200 hover:border-blue-300"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <span className="text-3xl">{r.icon}</span>
                        <div className="flex-1">
                          <p
                            className={`font-semibold ${
                              role === r.id ? "text-blue-700" : "text-gray-900"
                            }`}
                          >
                            {r.title}
                          </p>
                          <p className="text-sm text-gray-500 mt-0.5">
                            {r.desc}
                          </p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 shrink-0 mt-1 flex items-center justify-center transition-colors ${
                            role === r.id
                              ? "border-blue-600 bg-blue-600"
                              : "border-gray-300"
                          }`}
                        >
                          {role === r.id && (
                            <div className="w-2 h-2 rounded-full bg-white" />
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Verify your email
                  </h2>
                  <p className="text-gray-500 text-sm mt-0.5">
                    Enter the 6-digit code sent to{" "}
                    <span className="font-medium text-gray-700">{email}</span>.
                    {otpChallenge && (
                      <> The code expires in {Math.ceil(otpChallenge.expiresInSeconds / 60)} minutes.</>
                    )}
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="registration-otp"
                    className="block text-xs font-semibold text-gray-500 mb-1.5"
                  >
                    Verification code
                  </label>
                  <input
                    id="registration-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) =>
                      setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-center text-lg tracking-[0.4em] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                {otpChallenge?.devCode && (
                  <p className="text-center text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    Dev OTP:{" "}
                    <span className="font-mono font-semibold">
                      {otpChallenge.devCode}
                    </span>
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => void sendRegistrationOtp()}
                  disabled={sendingOtp}
                  className="w-full text-sm text-blue-600 font-medium hover:underline disabled:text-gray-400"
                >
                  {sendingOtp ? "Sending code..." : "Resend verification code"}
                </button>
              </div>
            )}

            {registrationError && (
              <p
                role="alert"
                className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                {registrationError}
              </p>
            )}

            {/* Step navigation */}
            {step < STEPS.length && (
              <div className="flex gap-3 pt-1">
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors text-sm"
                  >
                    Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleNext()}
                  disabled={!canAdvance() || creatingAccount || checkingEmail || sendingOtp}
                  className="flex-1 bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  {checkingEmail
                    ? "Checking email..."
                    : creatingAccount
                    ? "Creating account..."
                    : sendingOtp
                      ? "Sending code..."
                      : step === STEPS.length - 1
                      ? "Create account"
                      : step === 2
                        ? "Send verification code"
                      : "Continue"}
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-blue-200 text-xs mt-5">
          Already have an account?{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-white font-semibold hover:underline"
          >
            Sign in
          </button>
        </p>
      </div>
      {done && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/60 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="registration-welcome-title"
            aria-describedby="registration-welcome-description"
            className="w-full max-w-sm space-y-6 rounded-3xl bg-white p-8 text-center shadow-2xl"
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
              <svg
                viewBox="0 0 24 24"
                className="h-10 w-10 fill-none stroke-emerald-500"
                strokeWidth="2.5"
                aria-hidden="true"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <div>
              <h2
                id="registration-welcome-title"
                className="text-2xl font-bold text-gray-900"
              >
                Welcome, {firstName}!
              </h2>
              <p
                id="registration-welcome-description"
                className="mt-2 text-sm text-gray-500"
              >
                Your BoardMate account is ready.{" "}
                {role === "landlord"
                  ? "Start listing your property today."
                  : "Find your next home now."}
              </p>
            </div>
            <button
              onClick={() =>
                navigate(role === "landlord" ? "/add-listing" : "/listings")
              }
              className="w-full rounded-xl bg-blue-600 py-3.5 font-bold text-white transition-colors hover:bg-blue-700"
            >
              {role === "landlord" ? "Add my first listing" : "Browse listings"}
            </button>
            {role === "landlord" && (
              <button
                onClick={() => navigate("/dashboard")}
                className="w-full text-sm text-gray-500 transition-colors hover:text-blue-600"
              >
                Go to Dashboard instead
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}