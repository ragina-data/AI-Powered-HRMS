
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api from "../services/api";
import { loginSuccess, setAuthError } from "../features/auth/authSlice";


function Login() {
  const dispatch = useDispatch();
  const error = useSelector((state) => state.auth.error);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Step 1: Authenticate and obtain tokens
      const tokenResponse = await api.post("/auth/login", {
        email,
        password,
      });

      const accessToken = tokenResponse.data.access_token;

      // Step 2: Retrieve the authenticated user's profile
      const userResponse = await api.get("/auth/me", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      // Step 3: Save authentication information in Redux
      dispatch(
        loginSuccess({
            user: userResponse.data,
            accessToken: tokenResponse.data.access_token,
            refreshToken: tokenResponse.data.refresh_token,
        })
      );
      console.log("Logged-in user:", userResponse.data);
    } catch (error) {
      dispatch(
        setAuthError(
          error.response?.data?.detail ||
            "Login failed. Please check your credentials."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <section className="login-brand-panel">
          <div className="login-brand">
            <div className="login-brand-icon">H</div>
            <span>AI-Powered HRMS</span>
          </div>

          <div className="login-brand-content">
            <h1>Smarter HR Management Starts Here.</h1>
            <p>
              Manage employee services, leave requests, documents,
              and HR assistance through one intelligent platform.
            </p>
          </div>

          <div className="login-brand-footer">
            Intelligent. Efficient. Connected.
          </div>
        </section>

        <section className="login-form-panel">
          <div className="login-form-content">
            <span className="login-eyebrow">EMPLOYEE PORTAL</span>
            <h2>Welcome back</h2>
            <p className="login-subtitle">
              Sign in to access your HRMS account.
            </p>

            <form onSubmit={handleLogin} className="login-form">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {error && (
                <p className="login-error">{error}</p>
              )}

              <button
                type="submit"
                className="login-submit-button"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign in to your account"}
              </button>
            </form>

            <p className="login-security-note">
              Secure access to your employee portal
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;
