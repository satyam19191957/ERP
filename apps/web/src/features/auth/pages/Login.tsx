import { useState, type FormEvent } from "react";
import { base, demoRoles, demoPassword } from "../../records/api";
import "../styles/Login.css";

type LoginProps = {
  onLogin: (rememberMe:boolean,email:string,password:string,companyCode:string) => Promise<void>;
};

function Login({ onLogin }: LoginProps) {
  const [companyCode, setCompanyCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim() || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    try {
      await onLogin(rememberMe,email.trim().toLowerCase(),password,companyCode.trim());
    } catch(error) {
      setMessage(error instanceof Error ? error.message : "Sign in failed.");
    }
  }
  return (
    <main className="login-page">
      {/* Left side: Login form */}
      <section className="login-section">
        <header className="login-header">
          <div className="brand">
            <span className="brand-icon">P</span>
            <span className="brand-name">peldrow</span>
          </div>

          <div className="help-link">
            Need help? <a href="mailto:support@peldrow.com">Contact support</a>
          </div>
        </header>

        <div className="login-content">
          <div className="login-form-container">
            <h1>Welcome back</h1>
            <p className="subtitle">
              Log in to your Peldrow workspace.
            </p>

            {!base && (
              <label className="demo-picker">
                Demo account
                <select
                  value=""
                  onChange={(event) => {
                    setEmail(event.target.value + "@peldrow.com");
                    setPassword(demoPassword);
                    setMessage("");
                  }}
                >
                  <option value="" disabled>Fill in demo credentials</option>
                  {demoRoles.map((role) => (
                    <option key={role} value={role}>
                      {role === "demo" ? "Administrator" : role[0].toUpperCase() + role.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <form onSubmit={handleLogin}>
              {base && (
                <div className="form-group">
                  <label htmlFor="companyCode">Company code</label>
                  <input id="companyCode" type="text" value={companyCode}
                    onChange={(event) => setCompanyCode(event.target.value)}
                    placeholder="Enter company code" required />
                </div>
              )}
              <div className="form-group">
                <label htmlFor="email">Work email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>

                <div className="password-wrapper">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />

                  <button
                    type="button"
                    className="show-password"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="form-options">
                <label className="remember-option">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                  />
                  <span>Remember me</span>
                </label>

                <a href="#" onClick={(event) => {
                  event.preventDefault();
                  setMessage("Please contact your administrator to reset your password.");
                }}>
                  Forgot password?
                </a>
              </div>

              <button type="submit" className="login-button">
                Log in <span>→</span>
              </button>

              {message && (
                <p className="form-message" role="status">
                  {message}
                </p>
              )}
            </form>

            <div className="separator">
              <span></span>
              <p>or</p>
              <span></span>
            </div>

            <button
              type="button"
              className="sso-button"
              onClick={() => setMessage("Single sign-on is not connected yet.")}
            >
              <span>◇</span> Continue with SSO
            </button>

            <p className="access-message">
              Need access? <a href="mailto:admin@peldrow.com">Contact your administrator</a>
            </p>
          </div>
        </div>

        <footer className="login-footer">
          <span>© 2026 Peldrow</span>
          <div>
            <a href="#privacy">Privacy policy</a>
            <a href="#terms">Terms</a>
            <span>English</span>
          </div>
        </footer>
      </section>

      {/* Right side: Product information */}
      <section className="info-section">
        <div className="connected-label">
          THE CONNECTED ERP
        </div>

        <div className="info-content">
          <h2>
            One business.
            <br />
            <span>One source of truth.</span>
          </h2>

          <p className="info-description">
            From day-to-day operations to the general ledger,
            <br className="desktop-break" />
            bring every part of your business together.
          </p>

          <div className="transaction-card">
            <h3>Every transaction, accounted for.</h3>

            <div className="transaction-flow">
              <div className="transaction-item">
                <span className="transaction-icon">▤</span>
                <div>
                  <strong>Sales invoice</strong>
                  <small>INV-2025-0148</small>
                </div>
              </div>

              <span className="flow-arrow">→</span>

              <div className="transaction-item">
                <span className="transaction-icon">▦</span>
                <div>
                  <strong>General ledger</strong>
                  <small>Automatically posted</small>
                </div>
              </div>
            </div>

            <div className="ledger-table">
              <div className="ledger-row ledger-heading">
                <span>ACCOUNT</span>
                <span>DEBIT</span>
                <span>CREDIT</span>
              </div>

              <div className="ledger-row">
                <span>Accounts receivable</span>
                <span>$12,600.00</span>
                <span>—</span>
              </div>

              <div className="ledger-row">
                <span>Sales revenue</span>
                <span>—</span>
                <span>$12,600.00</span>
              </div>
            </div>

            <div className="balanced-message">
              <span>✓</span> Balanced. Traceable. Connected.
              <small>USD</small>
            </div>
          </div>

          <div className="workspace-info">
            <small>ONE WORKSPACE FOR YOUR WHOLE BUSINESS</small>
            <p>Finance · Sales · Purchasing · Inventory</p>
            <p>Manufacturing · HR · Payroll · Projects</p>
          </div>
        </div>

        <div className="bottom-note">
          <span>◇</span> Multi-company. Company-scoped from the start.
        </div>
      </section>
    </main>
  );
}

export default Login;