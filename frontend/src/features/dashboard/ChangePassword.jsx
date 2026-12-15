
import { useState } from "react";
import { changePassword } from "../../services/authService";
import { useDispatch } from "react-redux";
import { logout } from "../auth/authSlice";

function ChangePassword() {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    current_password: "",
    new_password: "",
    confirm_new_password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.new_password.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (
      formData.new_password !== formData.confirm_new_password
    ) {
      setError("New passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await changePassword(formData);

      setSuccess(response.message);

      setFormData({
        current_password: "",
        new_password: "",
        confirm_new_password: "",
      });

      // Backend revokes all sessions, including the current one.
      // Clear local authentication state after successful response.
      dispatch(logout());
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to change password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-section">
      <div className="section-header">
        <h2>Change Password</h2>
        <p>
          Update your account password to keep your account secure.
        </p>
      </div>

      <div className="form-card">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Current Password</label>
            <input
              type="password"
              name="current_password"
              value={formData.current_password}
              onChange={handleChange}
              placeholder="Enter current password"
              required
            />
          </div>

          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              name="new_password"
              value={formData.new_password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              minLength={8}
              maxLength={128}
              required
            />
          </div>

          <div className="form-group">
            <label>Confirm New Password</label>
            <input
              type="password"
              name="confirm_new_password"
              value={formData.confirm_new_password}
              onChange={handleChange}
              placeholder="Re-enter new password"
              minLength={8}
              maxLength={128}
              required
            />
          </div>

          <button
            type="submit"
            className="primary-button"
            disabled={loading}
          >
            {loading ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChangePassword;
