"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function AuthContent() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode,
          email,
          password,
          name,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "An error occurred");
        return;
      }

      if (mode === "signup") {
        setSuccess("Account created! Please check your email to confirm, then sign in.");
        setMode("signin");
      } else {
        router.push(redirectTo);
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      background: "radial-gradient(ellipse at center, rgba(200,169,110,0.04) 0%, transparent 70%)",
    }}>
      <div style={{
        width: "100%",
        maxWidth: 420,
      }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>
            {mode === "signin" ? "Welcome back" : "Join Hivon Blog"}
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 15 }}>
            {mode === "signin"
              ? "Sign in to your account to continue"
              : "Create an account to start commenting and writing"}
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          padding: 32,
        }}>
          {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>}
          {success && <div className="alert alert-success" style={{ marginBottom: 20 }}>{success}</div>}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {mode === "signup" && (
              <div>
                <label style={{ display: "block", fontSize: 14, color: "var(--text-secondary)", marginBottom: 6 }}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your name"
                  required
                />
              </div>
            )}

            <div>
              <label style={{ display: "block", fontSize: 14, color: "var(--text-secondary)", marginBottom: 6 }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 14, color: "var(--text-secondary)", marginBottom: 6 }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                minLength={6}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: "100%", justifyContent: "center", marginTop: 8, padding: "12px" }}
            >
              {loading ? (
                <><div className="spinner" /> Processing...</>
              ) : (
                mode === "signin" ? "Sign in" : "Create account"
              )}
            </button>
          </form>

          <div style={{
            textAlign: "center",
            marginTop: 20,
            paddingTop: 20,
            borderTop: "1px solid var(--border)",
            fontSize: 14,
            color: "var(--text-secondary)",
          }}>
            {mode === "signin" ? (
              <>
                Don&apos;t have an account?{" "}
                <button
                  onClick={() => { setMode("signup"); setError(""); setSuccess(""); }}
                  style={{ color: "var(--accent)", background: "none", border: "none", cursor: "pointer", fontSize: 14 }}
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  onClick={() => { setMode("signin"); setError(""); setSuccess(""); }}
                  style={{ color: "var(--accent)", background: "none", border: "none", cursor: "pointer", fontSize: 14 }}
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>

        <p style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "var(--text-muted)" }}>
          New accounts receive the <strong style={{ color: "var(--text-secondary)" }}>Viewer</strong> role by default.
        </p>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}><div className="spinner" /></div>}>
      <AuthContent />
    </Suspense>
  );
}
