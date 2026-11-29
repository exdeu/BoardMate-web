import { useEffect, useState, type FormEvent } from "react"
import { useNavigate } from "react-router"
import BottomNav from "../components/BottomNav"
import {
  api,
  getStoredUser,
  type UpdateProfilePayload,
  type User,
  type UserProfile,
} from "../lib/api"
import { getHomePath, normalizeRole } from "../lib/roles"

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

const GENDERS = ["Female", "Male", "Non-binary", "Prefer not to say"]

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
const labelClass = "block text-xs font-semibold text-gray-600 mb-1.5"

function toDateInput(value: string | null) {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return date.toISOString().slice(0, 10)
}

function formFromProfile(profile: UserProfile): UpdateProfilePayload {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    phone: profile.phone ?? "",
    birthday: toDateInput(profile.birthday),
    province: profile.province ?? "",
    gender: profile.gender ?? "",
  }
}

function storeSession(token: string, profile: UserProfile) {
  const user: User = {
    id: profile.id,
    email: profile.email,
    firstName: profile.firstName,
    lastName: profile.lastName,
    role: profile.role,
    phone: profile.phone ?? undefined,
    birthday: profile.birthday,
    province: profile.province,
    gender: profile.gender,
    createdAt: profile.createdAt,
    isVerified: profile.isVerified,
  }
  localStorage.setItem("token", token)
  localStorage.setItem("user", JSON.stringify(user))
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export default function Settings() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [form, setForm] = useState<UpdateProfilePayload>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    birthday: "",
    province: "",
    gender: "",
  })
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileError, setProfileError] = useState("")
  const [profileSaved, setProfileSaved] = useState(false)
  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  })
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState("")
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [pendingRole, setPendingRole] = useState<"renter" | "landlord" | null>(
    null,
  )
  const [switchingRole, setSwitchingRole] = useState(false)
  const [roleError, setRoleError] = useState("")

  function loadProfile() {
    setLoading(true)
    setLoadError("")
    api
      .getProfile()
      .then((data) => {
        setProfile(data)
        setForm(formFromProfile(data))
      })
      .catch((error) =>
        setLoadError(errorMessage(error, "Unable to load your settings.")),
      )
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadProfile()
  }, [])

  function updateField<K extends keyof UpdateProfilePayload>(
    field: K,
    value: UpdateProfilePayload[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }))
    setProfileSaved(false)
  }

  async function handleProfileSave(event: FormEvent) {
    event.preventDefault()
    setProfileError("")
    setProfileSaved(false)

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setProfileError("First name and last name are required.")
      return
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setProfileError("Enter a valid email address.")
      return
    }

    setSavingProfile(true)
    try {
      const result = await api.updateProfile({
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim().toLowerCase(),
      })
      storeSession(result.token, result.user)
      setProfile(result.user)
      setForm(formFromProfile(result.user))
      setProfileSaved(true)
    } catch (error) {
      setProfileError(errorMessage(error, "Unable to save your changes."))
    } finally {
      setSavingProfile(false)
    }
  }

  async function handlePasswordChange(event: FormEvent) {
    event.preventDefault()
    setPasswordError("")
    setPasswordSaved(false)

    if (passwords.next.length < 6) {
      setPasswordError("New password must be at least 6 characters.")
      return
    }
    if (passwords.next !== passwords.confirm) {
      setPasswordError("New passwords do not match.")
      return
    }

    setSavingPassword(true)
    try {
      await api.changePassword(passwords.current, passwords.next)
      setPasswords({ current: "", next: "", confirm: "" })
      setPasswordSaved(true)
    } catch (error) {
      setPasswordError(errorMessage(error, "Unable to change your password."))
    } finally {
      setSavingPassword(false)
    }
  }

  async function confirmRoleSwitch() {
    if (!pendingRole) return
    setSwitchingRole(true)
    setRoleError("")
    try {
      const result = await api.switchRole(pendingRole)
      storeSession(result.token, result.user)
      setProfile(result.user)
      setForm(formFromProfile(result.user))
      setPendingRole(null)
      navigate(getHomePath(normalizeRole(result.user.role)))
    } catch (error) {
      setRoleError(errorMessage(error, "Unable to switch account type."))
    } finally {
      setSwitchingRole(false)
    }
  }

  function signOut() {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    navigate("/login")
  }

  const currentRole = normalizeRole(profile?.role ?? getStoredUser()?.role)
  const initials = profile
    ? `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase()
    : ""

  return (
    <div className="min-h-dvh bg-gray-50 pb-24 md:pb-10">
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-sm font-medium text-gray-500 hover:text-blue-600"
          >
            ← Back
          </button>
          <h1 className="text-lg font-bold text-gray-900">Settings</h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-5 py-6 space-y-5">
        {loading ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-sm text-gray-500">
            Loading your settings…
          </div>
        ) : loadError || !profile ? (
          <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-6 space-y-3">
            <p className="text-sm text-red-600">
              {loadError || "Unable to load your settings."}
            </p>
            <button
              type="button"
              onClick={loadProfile}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg font-bold shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-base font-bold text-gray-900 truncate">
                  {profile.firstName} {profile.lastName}
                </p>
                <p className="text-sm text-gray-500 truncate">
                  {profile.email}
                </p>
              </div>
              <div className="hidden sm:flex flex-col items-end gap-1.5 shrink-0">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 capitalize">
                  {currentRole}
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    profile.isVerified
                      ? "bg-green-50 text-green-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {profile.isVerified ? "Verified" : "Unverified"}
                </span>
              </div>
            </section>

            <div className="grid gap-5 lg:grid-cols-2">
              <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 lg:col-span-2">
                <h2 className="font-semibold text-gray-900">
                  Account information
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Update the personal details shown on your account.
                </p>
                <form
                  onSubmit={handleProfileSave}
                  className="mt-5 grid gap-4 sm:grid-cols-2"
                >
                  <div>
                    <label className={labelClass} htmlFor="settings-first-name">
                      First name
                    </label>
                    <input
                      id="settings-first-name"
                      className={inputClass}
                      value={form.firstName}
                      onChange={(e) => updateField("firstName", e.target.value)}
                      autoComplete="given-name"
                    />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="settings-last-name">
                      Last name
                    </label>
                    <input
                      id="settings-last-name"
                      className={inputClass}
                      value={form.lastName}
                      onChange={(e) => updateField("lastName", e.target.value)}
                      autoComplete="family-name"
                    />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="settings-email">
                      Email address
                    </label>
                    <input
                      id="settings-email"
                      type="email"
                      className={inputClass}
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      autoComplete="email"
                    />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="settings-phone">
                      Phone number
                    </label>
                    <input
                      id="settings-phone"
                      type="tel"
                      className={inputClass}
                      value={form.phone ?? ""}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="09XXXXXXXXX"
                      autoComplete="tel"
                    />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="settings-birthday">
                      Birthday
                    </label>
                    <input
                      id="settings-birthday"
                      type="date"
                      className={inputClass}
                      value={form.birthday ?? ""}
                      onChange={(e) => updateField("birthday", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="settings-province">
                      Province
                    </label>
                    <select
                      id="settings-province"
                      className={inputClass}
                      value={form.province ?? ""}
                      onChange={(e) => updateField("province", e.target.value)}
                    >
                      <option value="">Select a province</option>
                      {PROVINCES.map((province) => (
                        <option key={province} value={province}>
                          {province}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <span className={labelClass}>Gender</span>
                    <div className="flex flex-wrap gap-2">
                      {GENDERS.map((gender) => (
                        <button
                          key={gender}
                          type="button"
                          onClick={() =>
                            updateField(
                              "gender",
                              form.gender === gender ? "" : gender,
                            )
                          }
                          className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                            form.gender === gender
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-gray-200 text-gray-600 hover:border-blue-300"
                          }`}
                        >
                          {gender}
                        </button>
                      ))}
                    </div>
                  </div>
                  {profileError && (
                    <p className="sm:col-span-2 text-sm text-red-600">
                      {profileError}
                    </p>
                  )}
                  {profileSaved && (
                    <p className="sm:col-span-2 text-sm text-green-600">
                      Your account information has been updated.
                    </p>
                  )}
                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                    >
                      {savingProfile ? "Saving…" : "Save changes"}
                    </button>
                  </div>
                </form>
              </section>

              <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
                <h2 className="font-semibold text-gray-900">Password</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Use at least 6 characters for your new password.
                </p>
                <form
                  onSubmit={handlePasswordChange}
                  className="mt-5 space-y-4"
                >
                  <div>
                    <label
                      className={labelClass}
                      htmlFor="settings-current-password"
                    >
                      Current password
                    </label>
                    <input
                      id="settings-current-password"
                      type="password"
                      className={inputClass}
                      value={passwords.current}
                      onChange={(e) =>
                        setPasswords({ ...passwords, current: e.target.value })
                      }
                      autoComplete="current-password"
                    />
                  </div>
                  <div>
                    <label
                      className={labelClass}
                      htmlFor="settings-new-password"
                    >
                      New password
                    </label>
                    <input
                      id="settings-new-password"
                      type="password"
                      className={inputClass}
                      value={passwords.next}
                      onChange={(e) =>
                        setPasswords({ ...passwords, next: e.target.value })
                      }
                      autoComplete="new-password"
                    />
                  </div>
                  <div>
                    <label
                      className={labelClass}
                      htmlFor="settings-confirm-password"
                    >
                      Confirm new password
                    </label>
                    <input
                      id="settings-confirm-password"
                      type="password"
                      className={inputClass}
                      value={passwords.confirm}
                      onChange={(e) =>
                        setPasswords({ ...passwords, confirm: e.target.value })
                      }
                      autoComplete="new-password"
                    />
                  </div>
                  {passwordError && (
                    <p className="text-sm text-red-600">{passwordError}</p>
                  )}
                  {passwordSaved && (
                    <p className="text-sm text-green-600">
                      Your password has been changed.
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                  >
                    {savingPassword ? "Updating…" : "Change password"}
                  </button>
                </form>
              </section>

              <div className="space-y-5">
                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
                  <h2 className="font-semibold text-gray-900">Account type</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Switch between finding a place and listing one.
                  </p>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    {(["renter", "landlord"] as const).map((option) => {
                      const active =
                        currentRole ===
                        (option === "renter" ? "customer" : "owner")
                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={active || switchingRole}
                          onClick={() => setPendingRole(option)}
                          className={`rounded-xl border px-3 py-3 text-left transition-colors ${
                            active
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-blue-300 disabled:opacity-60"
                          }`}
                        >
                          <span className="block text-sm font-semibold text-gray-900 capitalize">
                            {option}
                          </span>
                          <span className="block text-xs text-gray-500 mt-0.5">
                            {option === "renter"
                              ? "Browse and book listings"
                              : "Manage your listings"}
                          </span>
                          {active && (
                            <span className="inline-block mt-2 text-[11px] font-semibold text-blue-600">
                              Current
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                  {pendingRole && (
                    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-3">
                      <p className="text-xs text-amber-900">
                        Switch to a {pendingRole} account? Your details stay the
                        same, but you will be taken to the{" "}
                        {pendingRole === "renter" ? "bookings" : "dashboard"}{" "}
                        page.
                      </p>
                      {roleError && (
                        <p className="text-xs text-red-600">{roleError}</p>
                      )}
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setPendingRole(null)}
                          className="px-3 py-1.5 rounded-lg border border-amber-300 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={confirmRoleSwitch}
                          disabled={switchingRole}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60"
                        >
                          {switchingRole ? "Switching…" : "Confirm"}
                        </button>
                      </div>
                    </div>
                  )}
                </section>

                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
                  <h2 className="font-semibold text-gray-900">
                    Account details
                  </h2>
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    <dt className="text-gray-500">Phone</dt>
                    <dd className="text-gray-900 text-right">
                      {profile.phone || "—"}
                    </dd>
                    <dt className="text-gray-500">Birthday</dt>
                    <dd className="text-gray-900 text-right">
                      {toDateInput(profile.birthday) || "—"}
                    </dd>
                    <dt className="text-gray-500">Province</dt>
                    <dd className="text-gray-900 text-right">
                      {profile.province || "—"}
                    </dd>
                    <dt className="text-gray-500">Gender</dt>
                    <dd className="text-gray-900 text-right">
                      {profile.gender || "—"}
                    </dd>
                    <dt className="text-gray-500">Member since</dt>
                    <dd className="text-gray-900 text-right">
                      {new Date(profile.createdAt).toLocaleDateString(
                        undefined,
                        {
                          month: "long",
                          year: "numeric",
                        },
                      )}
                    </dd>
                  </dl>
                </section>

                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
                  <h2 className="font-semibold text-gray-900">Session</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Sign out of this device when you are done.
                  </p>
                  <button
                    type="button"
                    onClick={signOut}
                    className="mt-4 px-4 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50"
                  >
                    Sign out
                  </button>
                </section>
              </div>
            </div>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
