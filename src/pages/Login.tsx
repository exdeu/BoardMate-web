import { useState } from "react"
import { useNavigate } from "react-router"
import { api } from "../lib/api"
import { normalizeRole } from "../lib/roles"

export default function Login() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [phone, setPhone] = useState("")
  const [birthday, setBirthday] = useState("")
  const [province, setProvince] = useState("")
  const [gender, setGender] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [otpChallenge, setOtpChallenge] = useState<{
    requiresOtp: boolean
    expiresInSeconds: number
    devCode?: string | null
    email?: string
  } | null>(null)

  const [otp, setOtp] = useState(["", "", "", "", "", ""])

  // True when an email OTP challenge is active (email/password already validated).
  const otpRequired = otpChallenge?.requiresOtp === true && Boolean(otpChallenge?.email)
  const otpCode = otp.join("").trim()

  function otpChange(i: number, val: string) {
    const digits = val.replace(/\D/g, "")
    const next = [...otp]
    if (digits.length === 0) {
      // Clearing this cell.
      next[i] = ""
      setOtp(next)
      return
    }
    // Fill this cell and any following cells (supports typing + paste).
    for (let k = 0; k < digits.length && i + k < 6; k++) {
      next[i + k] = digits[k]
    }
    setOtp(next)
    // Auto-focus the next empty cell (or the last cell).
    const target = Math.min(5, i + digits.length)
    const el = document.getElementById(`otp-${target}`)
    if (el) (el as HTMLInputElement).focus()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (
      !email ||
      !password ||
      (mode === "signup" && (!firstName.trim() || !lastName.trim()))
    ) {
      setError("Please fill in all fields.")
      return
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address.")
      return
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }
    setLoading(true)
    let destination = "/listings"
    try {
      if (mode === "signup") {
        if (otpChallenge?.requiresOtp) {
          // Second step: finish registration with the OTP typed into the inputs.
          const code = otp.join("").trim()
          if (code.length < 6) throw new Error("Enter the 6-digit verification code.")
          const res = await api.register({
            email,
            password,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            phone: phone.trim() || null,
            birthday: birthday || null,
            province: province.trim() || null,
            gender: gender || null,
            role: "renter",
            otpCode: code,
          })
          localStorage.setItem("token", res.token)
          localStorage.setItem("user", JSON.stringify(res.user))
          window.dispatchEvent(new Event("boardmate:user-changed"))
          navigate("/listings")
          return
        }
        // First challenge: send OTP to email.
        const status = await api.sendEmailOtp(email, "register")
        setOtpChallenge({ requiresOtp: true, expiresInSeconds: status.expiresInSeconds, devCode: status.devCode, email })
        return
      }

      // Login path.
      if (otpChallenge?.requiresOtp) {
        // Second step: verify the OTP that was just sent.
        // Use the 6-digit code the user typed into the OTP inputs.
        const code = otp.join("").trim()
        if (code.length < 6) throw new Error("Enter the 6-digit verification code.")
        const otpEmail = otpChallenge.email ?? email
        // Login validates and consumes the code while returning the auth token.
        const res = await api.login(otpEmail, password, code)
        if (!res.token || !res.user) throw new Error("Login failed. Please try again.")
        localStorage.setItem("token", res.token)
        localStorage.setItem("user", JSON.stringify(res.user))
        window.dispatchEvent(new Event("boardmate:user-changed"))
        const role = normalizeRole(res.user.role)
        destination = role === "admin" ? "/admin" : role === "owner" ? "/dashboard" : "/listings"
        navigate(destination)
        return
      }

      // First step: initiate login with password OTP challenge.
      const challenge = await api.login(email, password)
      if (challenge.requiresOtp) {
        setOtpChallenge(challenge)
        return
      }

      // No OTP needed; login succeeded.
      if (!challenge.token || !challenge.user) throw new Error("Login failed. Please try again.")
      localStorage.setItem("token", challenge.token)
      localStorage.setItem("user", JSON.stringify(challenge.user))
      window.dispatchEvent(new Event("boardmate:user-changed"))
      const role = normalizeRole(challenge.user.role)
      destination = role === "admin" ? "/admin" : role === "owner" ? "/dashboard" : "/listings"
      navigate(destination)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh bg-gradient-to-br from-blue-50 via-white to-blue-100 flex flex-col items-center justify-center px-4 py-12">
      {/* Card */}
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-blue-100 px-8 py-10">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
            <svg
              viewBox="0 0 32 32"
              className="w-6 h-6 fill-white"
              aria-hidden="true"
            >
              <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
            </svg>
          </div>
          <span className="font-bold text-2xl text-blue-600 tracking-tight">
            BoardMate
          </span>
        </div>

        {/* Heading */}
        <div className="text-center mb-7">
          <h1 className="text-2xl font-bold text-gray-900">
            {mode === "login" ? "Welcome back" : "Create an account"}
          </h1>
          <p className="text-gray-500 text-sm mt-1.5">
            {mode === "login"
              ? "Sign in to access your saved listings and messages."
              : "Join thousands of renters finding their perfect space."}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* OTP Verification Step: Show 6-digit OTP input boxes when OTP is required */}
          {otpRequired ? (
            <div className="space-y-3">
              <p className="text-xs text-gray-500">
                We sent a 6-digit code to{" "}
                <span className="font-semibold text-gray-700">
                  {otpChallenge.email}
                </span>
              </p>
              <div className="flex gap-1.5 sm:gap-2 justify-center">
                {[...Array(6).keys()].map((i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={otp[i]}
                    onChange={(e) => otpChange(i, e.target.value)}
                    autoFocus={i === 0}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace") {
                        if (otp[i]) {
                          // Clear current cell; stay here.
                          const next = [...otp]; next[i] = ""; setOtp(next)
                        } else if (i > 0) {
                          // Move back to previous cell and clear it.
                          const next = [...otp]; next[i - 1] = ""; setOtp(next)
                          const el = document.getElementById(`otp-${i - 1}`)
                          if (el) (el as HTMLInputElement).focus()
                        }
                        e.preventDefault()
                      }
                    }}
                    className="w-9 h-12 sm:w-11 sm:h-14 text-center text-lg sm:text-xl font-bold border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors border-gray-200"
                  />
                ))}
              </div>
              {otpChallenge.devCode && (
                <p className="text-center text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  Dev OTP:{" "}
                  <span className="font-mono font-semibold">{otpChallenge.devCode}</span>
                </p>
              )}
              <button
                type="submit"
                disabled={otpCode.length < 6 || loading}
                className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors text-sm mt-2"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>{" "}
                    Verifying...
                  </>
                ) : (
                  "Verify"
                )}
              </button>
            </div>
          ) : (
            /* Normal Email & Password Form */
            <>
              {mode === "signup" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="firstName"
                        className="block text-sm font-medium text-gray-700 mb-1.5"
                      >
                        First name
                      </label>
                      <input
                        id="firstName"
                        type="text"
                        autoComplete="given-name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Maria"
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="lastName"
                        className="block text-sm font-medium text-gray-700 mb-1.5"
                      >
                        Last name
                      </label>
                      <input
                        id="lastName"
                        type="text"
                        autoComplete="family-name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Santos"
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-sm font-medium text-gray-700 mb-1.5"
                      >
                        Phone (optional)
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Phone number"
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="birthday"
                        className="block text-sm font-medium text-gray-700 mb-1.5"
                      >
                        Birthday (optional)
                      </label>
                      <input
                        id="birthday"
                        type="date"
                        autoComplete="bday"
                        value={birthday}
                        onChange={(e) => setBirthday(e.target.value)}
                        className="w-full border border-gray-300 rounded-xl px-3 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="province"
                        className="block text-sm font-medium text-gray-700 mb-1.5"
                      >
                        Province (optional)
                      </label>
                      <input
                        id="province"
                        type="text"
                        autoComplete="address-level1"
                        value={province}
                        onChange={(e) => setProvince(e.target.value)}
                        placeholder="Province"
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="gender"
                        className="block text-sm font-medium text-gray-700 mb-1.5"
                      >
                        Gender (optional)
                      </label>
                      <select
                        id="gender"
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full border border-gray-300 rounded-xl px-3 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow bg-white"
                      >
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="maria@example.com"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      className="text-xs text-blue-600 hover:underline font-medium"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-11 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 fill-none stroke-current"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 fill-none stroke-current"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Password strength (sign up) */}
          {mode === "signup" && password.length > 0 && !otpRequired && (
            <div className="space-y-1.5">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      password.length >= level * 2
                        ? password.length >= 8
                          ? "bg-blue-500"
                          : "bg-amber-400"
                        : "bg-gray-200"
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-gray-400">
                {password.length < 6
                  ? "Too short"
                  : password.length < 8
                    ? "Fair"
                    : "Strong password"}
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              <svg
                viewBox="0 0 20 20"
                className="w-4 h-4 fill-red-500 shrink-0"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-7 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-1-9a1 1 0 0 0-1 1v4a1 1 0 1 0 2 0V6a1 1 0 0 0-1-1z"
                  clipRule="evenodd"
                />
                <path fillRule="evenodd" d="M2 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Only the OTP "Verify" button is shown once OTP is required. */}
          {!otpRequired && (
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm mt-4"
            >
              {loading ? (
                <>
                  <svg
                    className="w-4 h-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  {mode === "login" ? "Signing in…" : "Creating account…"}
                </>
              ) : mode === "login" ? (
                "Sign in"
              ) : (
                "Create account"
              )}
            </button>
          )}
        </form>

        {!otpRequired && (
          <p className="mt-6 text-center text-sm text-gray-500">
            {mode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                if (mode === "login") {
                  navigate("/register")
                  return
                }
                setMode(mode === "login" ? "signup" : "login")
                setOtpChallenge(null)
                setOtp(["", "", "", "", "", ""])
                setError("")
              }}
              className="font-semibold text-blue-600 hover:underline"
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        )}
      </div>
    </div>
  )
}