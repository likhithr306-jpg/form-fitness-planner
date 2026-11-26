import { useState } from "react";
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { authRequest } from "../auth";

export default function AuthScreen({ onAuthenticated, connectionError, onRetry }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isSignup = mode === "signup";

  const updateForm = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (isSignup && form.password !== form.confirmPassword) {
      setError("Those passwords don’t match yet.");
      return;
    }

    setBusy(true);
    try {
      const result = await authRequest(isSignup ? "/auth/signup" : "/auth/login", {
        method: "POST",
        body: { name: form.name, email: form.email, password: form.password },
      });
      onAuthenticated(result);
    } catch (requestError) {
      setError(requestError.message || "We couldn’t complete that request. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-story">
        <a className="auth-brand" href="/" aria-label="form. home">
          <span className="brand-mark"><Activity size={21} strokeWidth={2.6} /></span>
          <span>form<span className="brand-period">.</span></span>
        </a>
        <div className="auth-story-copy">
          <span className="auth-kicker"><Sparkles size={14} /> YOUR TRAINING, YOUR TERMS</span>
          <h1>Make room<br />for stronger.</h1>
          <p>A thoughtful plan for the body you have, the life you live, and the goals you care about.</p>
        </div>
        <div className="auth-story-art" aria-hidden="true">
          <div className="auth-art-sun" />
          <div className="auth-art-ring auth-art-ring-one" />
          <div className="auth-art-ring auth-art-ring-two" />
          <span className="auth-art-star">✳</span>
          <div className="auth-art-person"><i /><b /><em /><strong /></div>
          <span className="auth-art-caption">STEADY IS STRONG</span>
        </div>
        <div className="auth-story-foot"><ShieldCheck size={15} /> Built around your routine, never someone else’s.</div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand">
            <span className="brand-mark"><Activity size={20} /></span><strong>form<span className="brand-period">.</span></strong>
          </div>
          <p className="auth-overline">{isSignup ? "A GOOD PLACE TO BEGIN" : "WELCOME BACK"}</p>
          <h2>{isSignup ? "Create your account" : "Sign in to your space"}</h2>
          <p className="auth-subtitle">
            {isSignup ? "First, let’s get you set up. Your personal plan comes next." : "Sign in to return to your saved profile and personalized plan."}
          </p>

          <div className="auth-mode-tabs" role="tablist" aria-label="Account options">
            <button type="button" className={!isSignup ? "selected" : ""} onClick={() => { setMode("login"); setError(""); }}>Sign in</button>
            <button type="button" className={isSignup ? "selected" : ""} onClick={() => { setMode("signup"); setError(""); }}>Create account</button>
          </div>

          {(connectionError || error) && (
            <div className="auth-error" role="alert">
              <span>{error || connectionError}</span>
              {connectionError && <button type="button" onClick={onRetry}>Retry</button>}
            </div>
          )}

          <form className="auth-form" onSubmit={submit}>
            {isSignup && (
              <label className="auth-field">
                <span>Your name</span>
                <span className="auth-input-wrap"><UserRound size={17} /><input autoComplete="name" name="name" onChange={updateForm} placeholder="What should we call you?" required value={form.name} minLength={2} maxLength={80} /></span>
              </label>
            )}
            <label className="auth-field">
              <span>Email address</span>
              <span className="auth-input-wrap"><Mail size={17} /><input autoComplete="email" name="email" onChange={updateForm} placeholder="you@example.com" required type="email" value={form.email} /></span>
            </label>
            <label className="auth-field">
              <span>Password</span>
              <span className="auth-input-wrap"><LockKeyhole size={17} /><input autoComplete={isSignup ? "new-password" : "current-password"} minLength={isSignup ? 8 : undefined} name="password" onChange={updateForm} placeholder={isSignup ? "At least 8 characters" : "Enter your password"} required type={showPassword ? "text" : "password"} value={form.password} /><button className="password-visibility" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span>
              {isSignup && <small className="auth-field-note">Use at least 8 characters.</small>}
            </label>
            {isSignup && (
              <label className="auth-field">
                <span>Confirm password</span>
                <span className="auth-input-wrap"><LockKeyhole size={17} /><input autoComplete="new-password" name="confirmPassword" onChange={updateForm} placeholder="Type your password again" required type={showPassword ? "text" : "password"} value={form.confirmPassword} /></span>
              </label>
            )}
            <button className="auth-submit" disabled={busy} type="submit">
              {busy ? "One moment…" : isSignup ? "Create my account" : "Sign in"} {!busy && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="auth-privacy-note"><ShieldCheck size={15} /><span>Your password is protected. Your profile is only used to shape your plan.</span></div>
          <p className="auth-terms">By continuing, you agree to use this planner as a wellness guide—not a replacement for medical advice.</p>
        </div>
      </section>
    </main>
  );
}
