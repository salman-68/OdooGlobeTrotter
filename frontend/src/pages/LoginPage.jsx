import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Plane, Loader2, AlertCircle } from "lucide-react";
import Navbar from "../components/common/Navbar";


const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(formData) {
  const errors = {};
 


  const email = formData.email.trim();
  if (!email) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";

  if (!formData.password) errors.password = "Enter your password.";
  else if (formData.password.length < 8)
    errors.password = "Password must be at least 8 characters.";

  return errors;
}

function LoginPage() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

   const [showForgotModal, setShowForgotModal] = useState(false);
const [resetEmail, setResetEmail] = useState("");
const [resetMessage, setResetMessage] = useState("");
const [sendingReset, setSendingReset] = useState(false);

  // Honeypot field — invisible to real users, catches basic bots that
  // auto-fill every input on the page. Backend should reject any
  // submission where this field is non-empty.
  const honeypotRef = useRef(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear the field-level error as soon as the user starts fixing it
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (honeypotRef.current?.value) return; // silently drop bot submissions

    const nextErrors = validate(formData);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // credentials: "include" lets the backend set an httpOnly,
        // Secure, SameSite cookie for the session — never store the
        // auth token in localStorage/sessionStorage where any XSS
        // on the page could read it.
        credentials: "include",
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
          rememberMe,
        }),
      });

      if (!response.ok) {
        // Deliberately generic message: don't reveal whether the
        // email exists or the password was wrong (avoids user
        // enumeration attacks).
        setFormError("Incorrect email or password. Please try again.");
        return;
      }

      // Never log credentials. On success, the backend has already
      // set the session cookie — just move the user forward.
      window.location.assign("/dashboard");
    } catch (err) {
      setFormError("Something went wrong. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleForgotPassword = async (event) => {
  event.preventDefault();

  if (!resetEmail.trim()) {
    setResetMessage("Please enter your email address.");
    return;
  }

  setSendingReset(true);
  setResetMessage("");

  try {
    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: resetEmail.trim(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to send password reset link."
      );
    }

    setResetMessage(
      "If an account exists with this email, a reset link has been sent."
    );
  } catch (error) {
    setResetMessage(
      error.message || "Something went wrong. Please try again."
    );
  } finally {
    setSendingReset(false);
  }
};

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 sm:p-6">
      <div className="flex w-[550px] max-w-8xl overflow-hidden rounded-2xl bg-white shadow-xl">
        
        {/* ---------------- Brand panel (boarding-pass stub) ---------------- */}
        <div className="relative hidden w-2/5 flex-col justify-between bg-slate-900 p-10 text-white md:flex">
          {/* dotted flight-path decoration */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
            viewBox="0 0 300 500"
            fill="none"
          >
            <path
              d="M20 460 C 90 380, 60 260, 150 220 C 230 185, 210 90, 280 40"
              stroke="#FB923C"
              strokeWidth="2"
              strokeDasharray="1 10"
              strokeLinecap="round"
            />
            <circle cx="20" cy="460" r="4" fill="#FB923C" />
            <circle cx="280" cy="40" r="4" fill="#FB923C" />
          </svg>

          <div className="relative">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-600">
                <Plane size={18} className="-rotate-45" />
              </span>
              <span className="text-lg font-semibold tracking-tight">GlobeTrotter</span>
            </div>

            <h2 className="mt-12 text-3xl font-bold leading-tight tracking-tight">
              Your next trip starts with one sign in.
            </h2>
            <p className="mt-4 text-sm text-slate-300">
              Pick up your saved itineraries, boarding passes, and packing
              lists right where you left off.
            </p>
          </div>

          <div className="relative border-t border-white/10 pt-6 text-xs uppercase tracking-widest text-slate-400">
            Boarding · GlobeTrotter Member
          </div>

          {/* perforated ticket edge */}
          <div
            className="absolute -right-3 top-0 hidden h-full w-6 md:block"
            style={{
              backgroundImage:
                "radial-gradient(circle at center, #f1f5f9 5px, transparent 5.5px)",
              backgroundSize: "24px 24px",
              backgroundPosition: "center",
              backgroundRepeat: "repeat-y",
            }}
          />
        </div>

        {/* ---------------- Form panel ---------------- */}
        <div className="w-full p-8 sm:p-10 md:w-3/5">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">Welcome back</h1>
            <p className="mt-2 text-sm text-slate-500">
              Sign in to continue planning your next adventure.
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              aria-live="assertive"
              className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Honeypot — visually hidden, not display:none, so most bots still fill it */}
            <input
              ref={honeypotRef}
              type="text"
              name="company"
              tabIndex={-1}
              autoComplete="off"
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
              aria-hidden="true"
            />

            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                maxLength={254}
                required
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={`w-full rounded-lg border px-4 py-3 outline-none transition focus:ring-2 ${
                  errors.email
                    ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                    : "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
                }`}
              />
              {errors.email && (
                <p id="email-error" className="mt-1.5 text-xs text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
         <div className="w-full">
  <div
    className="mb-2 flex items-center justify-between"
    style={{ width: "100%" }}
  >
    <label
      htmlFor="password"
      className="text-sm font-medium text-slate-700"
    >
      Password
    </label>

    <button
  type="button"
  onClick={() => {
    setShowForgotModal(true);
    setResetEmail("");
    setResetMessage("");
  }}
  className="text-xs font-medium text-orange-600 transition hover:text-orange-700"
>
  Forgot password?
</button>
  </div>

  <div className="relative w-full">
    <input
      id="password"
      name="password"
      type={showPassword ? "text" : "password"}
      value={formData.password}
      onChange={handleChange}
      placeholder="Enter your password"
      autoComplete="current-password"
      maxLength={128}
      required
      aria-invalid={Boolean(errors.password)}
      aria-describedby={
        errors.password ? "password-error" : undefined
      }
      className={`w-full rounded-lg border px-4 py-3 pr-12 outline-none transition focus:ring-2 ${
        errors.password
          ? "border-red-400 focus:border-red-500 focus:ring-red-100"
          : "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
      }`}
    />

    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      aria-label={showPassword ? "Hide password" : "Show password"}
      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
    >
      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
    </button>
  </div>

  {errors.password && (
    <p
      id="password-error"
      className="mt-1.5 text-xs text-red-600"
    >
      {errors.password}
    </p>
  )}
</div>

            {/* Remember Me */}
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-orange-600"
              />
              Keep me signed in on this device
            </label>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 py-3 font-semibold text-white transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-200 disabled:cursor-not-allowed disabled:bg-orange-400"
            >
              {isSubmitting && <Loader2 size={18} className="animate-spin" />}
              {isSubmitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-500">
            New to GlobeTrotter?
            <Link to="/register" className="ml-1 font-semibold text-slate-700 transition hover:text-orange-600">
              Create an account
            </Link>
          </p>
        </div>
      </div>
      {showForgotModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

    {/* Blurred Background */}
    <div
      className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
      onClick={() => {
        setShowForgotModal(false);
        setResetEmail("");
        setResetMessage("");
      }}
    />

    {/* Forgot Password Form */}
    <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">

      {/* Close Button */}
      <button
        type="button"
        onClick={() => {
          setShowForgotModal(false);
          setResetEmail("");
          setResetMessage("");
        }}
        className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        aria-label="Close"
      >
        ×
      </button>

      {/* Heading */}
      <div className="mb-6 pr-8">
        <h2 className="text-2xl font-bold text-slate-900">
          Forgot Password?
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Enter your email address and we'll send you a link to reset your password.
        </p>
      </div>

      <form
        onSubmit={handleForgotPassword}
        className="space-y-5"
      >
        <div>
          <label
            htmlFor="resetEmail"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Email Address
          </label>

          <input
            id="resetEmail"
            type="email"
            value={resetEmail}
            onChange={(event) => {
              setResetEmail(event.target.value);
              setResetMessage("");
            }}
            placeholder="you@example.com"
            autoComplete="email"
            required
            autoFocus
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />
        </div>

        {/* Message */}
        {resetMessage && (
          <div
            className={`rounded-lg border px-4 py-3 text-sm ${
              resetMessage.includes("sent")
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-600"
            }`}
          >
            {resetMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={sendingReset}
          className="flex w-full items-center justify-center rounded-lg bg-orange-600 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-orange-400"
        >
          {sendingReset ? "Sending..." : "Send Reset Link"}
        </button>

      </form>
    </div>
  </div>
)}
    </div>
  );
}

export default LoginPage;
