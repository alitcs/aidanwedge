import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { confirmSignIn, signIn } from "aws-amplify/auth";
import type { SignInOutput } from "aws-amplify/auth";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import Header from "../components/Header";
import Seo from "../components/Seo";

function authError(error: unknown): string {
  const name = error instanceof Error ? error.name : "";
  if (name === "NotAuthorizedException" || name === "UserNotFoundException") {
    return "Unable to sign in. Check your email and password. Your temporary password may have expired.";
  }
  if (name === "InvalidPasswordException" || name === "PasswordHistoryPolicyViolationException") {
    return "Choose a new password that meets your account’s password requirements.";
  }
  if (name === "TooManyRequestsException" || name === "LimitExceededException") {
    return "Too many attempts. Please wait a few minutes before trying again.";
  }
  if (name === "NetworkError" || name === "TypeError") {
    return "Unable to reach the sign-in service. Check your connection and try again.";
  }
  return "Unable to complete sign-in. Try again, or contact the site administrator.";
}

export default function Admin() {
  const { status, isAdmin, refresh, logout } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [step, setStep] = useState<"login" | "newPassword" | "unsupported">("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const passwordField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === "newPassword") passwordField.current?.focus();
  }, [step]);

  const handleResult = async (result: SignInOutput) => {
    setPassword("");
    setConfirmation("");
    if (result.isSignedIn) {
      setStep("login");
      await refresh();
    } else if (result.nextStep.signInStep === "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED"
      && !result.nextStep.missingAttributes?.length) {
      setStep("newPassword");
    } else {
      setStep("unsupported");
      setError("Your account requires an additional sign-in step. Contact the site administrator to review its authentication settings.");
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError("");
    if (step === "newPassword" && password !== confirmation) {
      setError("The new passwords don’t match.");
      return;
    }
    setBusy(true);
    try {
      const result = step === "newPassword"
        ? await confirmSignIn({ challengeResponse: password })
        : await signIn({ username: email.trim(), password, options: { authFlowType: "USER_SRP_AUTH" } });
      await handleResult(result);
    } catch (failure) {
      setError(authError(failure));
    } finally {
      setPassword("");
      setConfirmation("");
      setBusy(false);
    }
  };

  const reset = async () => {
    setBusy(true);
    setError("");
    try {
      await logout();
      setStep("login");
      setPassword("");
      setConfirmation("");
    } catch {
      setError("Unable to clear this session. Please try signing out again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-page light-page">
      <Seo title="Owner access" />
      <Header theme="light" />
      <main id="main" className="admin-main">
        <span className="eyebrow">Owner access</span>
        <h1>{isAdmin ? "Welcome back." : step === "newPassword" ? "Make it yours." : "Behind the work."}</h1>
        <section className="admin-card" aria-label="Owner account">
          {status === "checking" ? <p role="status">Checking your session…</p>
            : status === "authenticated" ? <>
              <h2>{isAdmin ? "Admin mode is active" : "Admin access required"}</h2>
              <p>{isAdmin
                ? "Browse the website with your admin toolbar. Content editing will be added in a later step."
                : "You are signed in, but this account does not have permission to administer this website."}</p>
              {isAdmin && <Link className="admin-primary" to="/index">Browse the work</Link>}
              <button className="admin-secondary" disabled={busy} onClick={() => void reset()}>Sign out</button>
            </>
            : status === "error" ? <>
              <h2>Session could not be verified</h2>
              <p>Admin access is unavailable. Check your connection and retry, or sign out to start again.</p>
              <button className="admin-primary" onClick={() => void refresh()}>Retry verification</button>
              <button className="admin-secondary" disabled={busy} onClick={() => void reset()}>Sign out</button>
            </>
            : step === "unsupported" ? <>
              <h2>Additional account setup required</h2>
              <button className="admin-secondary" disabled={busy} onClick={() => void reset()}>Back to sign in</button>
            </> : <form onSubmit={submit}>
              <h2>{step === "newPassword" ? "Choose your new password" : "Sign in"}</h2>
              <p>{step === "newPassword"
                ? "Replace your temporary password with a unique password. Use at least 8 characters, including uppercase and lowercase letters, a number, and a symbol."
                : "Use your approved owner account. Registration is closed."}</p>
              {step === "login" && <>
                <label htmlFor="admin-email">Email address</label>
                <input id="admin-email" type="email" autoComplete="username" required
                  value={email} disabled={busy} onChange={(event) => setEmail(event.target.value)} />
              </>}
              <label htmlFor="admin-password">{step === "newPassword" ? "New password" : "Password"}</label>
              <input ref={passwordField} id="admin-password" type="password" required
                autoComplete={step === "newPassword" ? "new-password" : "current-password"}
                minLength={step === "newPassword" ? 8 : undefined} value={password} disabled={busy}
                onChange={(event) => setPassword(event.target.value)} />
              {step === "newPassword" && <>
                <label htmlFor="admin-confirmation">Confirm new password</label>
                <input id="admin-confirmation" type="password" autoComplete="new-password" required
                  minLength={8} value={confirmation} disabled={busy}
                  onChange={(event) => setConfirmation(event.target.value)} />
              </>}
              <button className="admin-primary" type="submit" disabled={busy}>
                {busy ? "Please wait…" : step === "newPassword" ? "Set password and sign in" : "Sign in"}
              </button>
              {step === "newPassword" && <button className="admin-secondary" type="button"
                disabled={busy} onClick={() => void reset()}>Back to sign in</button>}
            </form>}
          {error && <p className="admin-error" role="alert">{error}</p>}
        </section>
        <Link className="text-link" to="/">Return to the website</Link>
      </main>
    </div>
  );
}
