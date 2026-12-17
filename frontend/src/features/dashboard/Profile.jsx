
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getMyEmployeeProfile } from "../../services/employeeService";

function Profile() {
  const user = useSelector((state) => state.auth.user);

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getMyEmployeeProfile();
        setProfile(data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load employee profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const fullName = profile?.full_name || user?.email || "User";

  const initials = fullName.charAt(0).toUpperCase();

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <h2>My Profile</h2>
          <p>View your personal account information.</p>
        </div>
        <span className="profile-page-label">MY ACCOUNT</span>
      </div>

      <section className="profile-card">
        {loading ? (
          <p>Loading profile...</p>
        ) : (
          <>
            {error && <p className="error-message">{error}</p>}

            <div className="profile-identity">
              <div className="profile-avatar">{initials}</div>

              <div>
                <h3>{fullName}</h3>
                <p>
                  {user?.roles?.join(", ") || "Employee"}
                </p>
              </div>

              <span
                className={`profile-status ${
                  user?.is_active ? "active" : "inactive"
                }`}
              >
                {user?.is_active
                  ? "Active Account"
                  : "Inactive Account"}
              </span>
            </div>

            <div className="profile-divider" />

            <h3 className="profile-section-title">
              Account Details
            </h3>

            <div className="profile-details-grid">
              <div className="profile-detail">
                <span>User ID</span>
                <strong>{user?.user_id ?? "—"}</strong>
              </div>

              <div className="profile-detail">
                <span>Employee ID</span>
                <strong>
                  {profile?.employee_code ||
                    profile?.employee_id ||
                    user?.employee_id ||
                    "Not assigned"}
                </strong>
              </div>

              <div className="profile-detail">
                <span>Full Name</span>
                <strong>{profile?.full_name || "—"}</strong>
              </div>

              <div className="profile-detail">
                <span>Email Address</span>
                <strong>
                  {profile?.email || user?.email || "—"}
                </strong>
              </div>

              <div className="profile-detail">
                <span>Assigned Roles</span>
                <strong>
                  {user?.roles?.join(", ") || "—"}
                </strong>
              </div>

              <div className="profile-detail">
                <span>Department</span>
                <strong>{profile?.department || "—"}</strong>
              </div>

              <div className="profile-detail">
                <span>Job Title</span>
                <strong>{profile?.job_title || "—"}</strong>
              </div>

              <div className="profile-detail">
                <span>Hire Date</span>
                <strong>{profile?.hire_date || "—"}</strong>
              </div>

              <div className="profile-detail">
                <span>Account Status</span>
                <strong>
                  {user?.is_active ? "Active" : "Inactive"}
                </strong>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default Profile;
