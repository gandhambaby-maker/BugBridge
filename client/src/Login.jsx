import { useState } from "react";
import "./Login.css";

function Login({ onLogin }) {
  const [register, setRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (register && password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    if (register && password.length < 6) {
      setError("Password must contain at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/${register ? "register" : "login"}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(
            register ? { name, email, password } : { email, password }
          )
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      onLogin(data);

    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <section className="auth-brand">
        <div className="auth-logo">
          <span>⌘</span> BugBridge
        </div>

        <div className="auth-intro">
          <span className="auth-tag">SMART BUG TRACKING</span>
          <h1>Better software.<br />Fewer bugs.<br />Stronger teams.</h1>
          <p>
            Track, manage and resolve software issues with clarity.
            Everything your team needs in one workspace.
          </p>

          <div className="auth-feature">✓ Track issues effortlessly</div>
          <div className="auth-feature">✓ Visualize team progress</div>
          <div className="auth-feature">✓ Resolve bugs faster</div>
        </div>

        <p className="auth-footer">
          BugBridge © 2026
        </p>
      </section>

      <section className="auth-form-side">
        <div className="auth-card">
          <span className="auth-small-label">
            YOUR WORKSPACE
          </span>

          <h2>{register ? "Create account" : "Welcome back"}</h2>

          <p className="auth-subtitle">
            {register
              ? "Start your smarter bug tracking journey."
              : "Enter your details to access your dashboard."}
          </p>

          <form onSubmit={submit}>
            {register && (
              <label>
                Full name
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label>
              Password
              <div className="auth-password">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>

            {register && (
              <label>
                Confirm password
                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                />
              </label>
            )}

            {error && <p className="auth-error">{error}</p>}

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : register
                ? "Create account →"
                : "Sign in →"}
            </button>
          </form>

          <p className="auth-switch">
            {register
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setRegister(!register);
                setError("");
              }}
            >
              {register ? "Sign in" : "Register now"}
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;


