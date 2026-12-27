import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { isLoggedIn, saveSession } from "../auth";

function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isLoggedIn()) {
    return <Navigate to="/kitchen" replace />;
  }

  async function submit(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(
          response.status === 401
            ? "Invalid username or password."
            : data?.message || "Something went wrong. Please try again."
        );
        setSubmitting(false);
        return;
      }

      saveSession(await response.json());
      navigate("/kitchen", { replace: true });
    } catch {
      setError("Can't reach the server. Check your connection.");
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-full border border-line bg-white/60 px-5 py-3 text-base outline-none transition-colors placeholder:text-muted focus:border-ink";

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 pb-16 motion-safe:animate-fade-up">
      <div className="text-center">
        <p className="font-display text-2xl italic text-muted">Staff</p>
        <h1 className="mt-1 font-display text-5xl leading-none">Sign in</h1>
        <div className="mx-auto mt-6 h-px w-12 bg-chilli" />
      </div>

      <form onSubmit={submit} className="mt-10 flex flex-col gap-3">
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          aria-label="Username"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          autoFocus
          required
          className={inputClass}
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          aria-label="Password"
          autoComplete="current-password"
          required
          className={inputClass}
        />

        {error && (
          <p role="alert" className="mt-1 text-center text-sm text-nonveg">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-3 w-full rounded-full bg-chilli py-4 text-lg font-medium text-cream transition active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100"
        >
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}

export default LoginPage;