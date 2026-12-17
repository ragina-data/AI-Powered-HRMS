
import { useState } from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";
import Profile from "../features/dashboard/Profile";
import LeaveManagement from "../features/dashboard/LeaveManagement";
import HRPolicies from "../features/dashboard/HRPolicies";
import Documents from "../features/dashboard/Documents";
import Chat from "../features/chat/Chat";
import EmployeeManagement from "../features/dashboard/EmployeeManagement";
import ChangePassword from "../features/dashboard/ChangePassword";

function Dashboard() {
  const [activePage, setActivePage] = useState("dashboard");
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
};
  const { user } = useSelector((state) => state.auth);
  const userRoles = user?.roles || [];

  const canManagePolicies =
    userRoles.includes("admin") || userRoles.includes("hr");
  const canManageEmployees =
    userRoles.includes("admin") || userRoles.includes("hr");

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "⌂" },
    ...(canManageEmployees
    ? [{ id: "employees", label: "Employee Management", icon: "♙" }]
    : []),
      { id: "profile", label: "My Profile", icon: "◉" },
      {  id: "leave", label: "Leave Management", icon: "▣" },
    ...(canManagePolicies
      ? [{ id: "policies", label: "HR Policies", icon: "▤" }]
      : []),
    { id: "documents", label: "Documents", icon: "▧" },
    { id: "chat", label: "AI Assistant", icon: "✧" },
    { id: "change-password", label: "Change Password", icon: "⚿" },
  ];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">H</div>
          <div>
            <h2>HRMS</h2>
            <span>Management System</span>
          </div>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => setActivePage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span>AI-Powered HRMS</span>
          <small>Employee Portal</small>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <h3>
              {menuItems.find((item) => item.id === activePage)?.label}
            </h3>
            <p>Welcome to your HR Management System</p>
          </div>

          <div className="user-info">
          <div className="user-avatar">
            {user?.email?.charAt(0).toUpperCase() || "U"}
          </div>

          <span>{user?.email || "User"}</span>

          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
        </header>

        <main className="page-content">
          {activePage === "dashboard" && (
            <div className="welcome-card">
              <h2>Welcome to AI-Powered HRMS</h2>
              <p>
                Manage your employee services, leave requests,
                documents, and HR assistance from one place.
              </p>
            </div>
          )}

          {activePage === "profile" && <Profile />}
          {activePage === "employees" && canManageEmployees && (
            <EmployeeManagement />
          )}
          {activePage === "leave" && <LeaveManagement />}
          {activePage === "policies" && canManagePolicies && <HRPolicies />}
          {activePage === "documents" && <Documents />}
          {activePage === "chat" && <Chat />}
          {activePage === "change-password" && <ChangePassword />}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
