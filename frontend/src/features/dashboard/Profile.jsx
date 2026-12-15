import { useSelector } from "react-redux";

function Profile() {
  const user = useSelector((state) => state.auth.user);

  return (
    <div>
      <h2>My Profile</h2>

      <p><strong>User ID:</strong> {user?.user_id}</p>
      <p><strong>Employee ID:</strong> {user?.employee_id ?? "Not assigned"}</p>
      <p><strong>Email:</strong> {user?.email}</p>
      <p><strong>Roles:</strong> {user?.roles?.join(", ")}</p>
      <p><strong>Account Status:</strong> {user?.is_active ? "Active" : "Inactive"}</p>
    </div>
  );
}

export default Profile;